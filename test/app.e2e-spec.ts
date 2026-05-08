import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { BrazilianState } from '../src/common/enums/brazilian-state.enum';
import { Loan } from '../src/loans/entities/loan.entity';

type LoanBody = {
  id: string;
  amount: number;
  state: BrazilianState;
  createdAt: string;
};
type ErrorBody = { message: string };

describe('Loans API (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );

    await app.init();
    dataSource = moduleFixture.get(DataSource);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await dataSource.getRepository(Loan).clear();
  });

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  const seedLoan = (state: BrazilianState, amount: number) =>
    dataSource
      .getRepository(Loan)
      .save(dataSource.getRepository(Loan).create({ state, amount }));

  const postLoan = (body: object) =>
    request(app.getHttpServer()).post('/loans').send(body);

  // ---------------------------------------------------------------------------

  describe('GET /loans', () => {
    it('returns 200 with an empty array when no loans exist', async () => {
      const res = await request(app.getHttpServer()).get('/loans');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('returns all loans ordered by createdAt DESC', async () => {
      await seedLoan(BrazilianState.SP, 500);
      await seedLoan(BrazilianState.RJ, 300);

      const res = await request(app.getHttpServer()).get('/loans');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      const body = res.body as LoanBody[];
      // most recently created first
      expect(body[0].state).toBe(BrazilianState.RJ);
      expect(body[1].state).toBe(BrazilianState.SP);
    });
  });

  // ---------------------------------------------------------------------------

  describe('POST /loans — input validation', () => {
    it('returns 400 when amount is missing', async () => {
      const res = await postLoan({ state: BrazilianState.SP });
      expect(res.status).toBe(400);
    });

    it('returns 400 when state is missing', async () => {
      const res = await postLoan({ amount: 100 });
      expect(res.status).toBe(400);
    });

    it('returns 400 when amount is negative', async () => {
      const res = await postLoan({ amount: -100, state: BrazilianState.SP });
      expect(res.status).toBe(400);
    });

    it('returns 400 when amount is zero', async () => {
      const res = await postLoan({ amount: 0, state: BrazilianState.SP });
      expect(res.status).toBe(400);
    });

    it('returns 400 when amount has more than 2 decimal places', async () => {
      const res = await postLoan({ amount: 100.999, state: BrazilianState.SP });
      expect(res.status).toBe(400);
    });

    it('returns 400 when state is not a valid UF code', async () => {
      const res = await postLoan({ amount: 100, state: 'XX' });
      expect(res.status).toBe(400);
    });

    it('returns 400 when unknown extra fields are present', async () => {
      const res = await postLoan({
        amount: 100,
        state: BrazilianState.SP,
        unknownField: 'value',
      });
      expect(res.status).toBe(400);
    });
  });

  // ---------------------------------------------------------------------------

  describe('POST /loans — successful creation', () => {
    it('returns 201 with the correct response shape', async () => {
      const res = await postLoan({ amount: 500, state: BrazilianState.SP });

      const body = res.body as LoanBody;
      expect(res.status).toBe(201);
      expect(body).toMatchObject({
        state: BrazilianState.SP,
        amount: 500,
      });
      expect(body.id).toBeDefined();
      expect(body.createdAt).toBeDefined();
    });

    it('always allows the first loan regardless of amount (empty portfolio guard)', async () => {
      const res = await postLoan({ amount: 999_999, state: BrazilianState.MG });
      expect(res.status).toBe(201);
    });
  });

  // ---------------------------------------------------------------------------

  describe('POST /loans — concentration limit enforcement', () => {
    describe('default 10% limit', () => {
      it('allows a loan that brings a state to exactly 10% concentration', async () => {
        // Portfolio: $900 in RJ. Adding MG $100 → 100/1000 = 10.00%
        await seedLoan(BrazilianState.RJ, 900);

        const res = await postLoan({ amount: 100, state: BrazilianState.MG });
        expect(res.status).toBe(201);
      });

      it('rejects a loan that would push a state over the 10% limit', async () => {
        // Portfolio: $900 RJ + $95 MG. Adding MG $6 → 101/1001 ≈ 10.09%
        await seedLoan(BrazilianState.RJ, 900);
        await seedLoan(BrazilianState.MG, 95);

        const res = await postLoan({ amount: 6, state: BrazilianState.MG });
        expect(res.status).toBe(422);
      });

      it('includes the state and applicable limit in the 422 error message', async () => {
        await seedLoan(BrazilianState.RJ, 900);
        await seedLoan(BrazilianState.MG, 95);

        const res = await postLoan({ amount: 6, state: BrazilianState.MG });
        const body = res.body as ErrorBody;
        expect(body.message).toContain('MG');
        expect(body.message).toContain('10.00%');
      });
    });

    describe('SP 20% exception', () => {
      it('allows a loan that brings SP to exactly 20% concentration', async () => {
        // Portfolio: $800 in RJ. Adding SP $200 → 200/1000 = 20.00%
        await seedLoan(BrazilianState.RJ, 800);

        const res = await postLoan({ amount: 200, state: BrazilianState.SP });
        expect(res.status).toBe(201);
      });

      it('rejects a loan that would push SP over the 20% limit', async () => {
        // Portfolio: $800 RJ + $195 SP. Adding SP $6 → 201/1001 ≈ 20.08%
        await seedLoan(BrazilianState.RJ, 800);
        await seedLoan(BrazilianState.SP, 195);

        const res = await postLoan({ amount: 6, state: BrazilianState.SP });
        expect(res.status).toBe(422);
      });

      it('includes SP and the 20% limit in the 422 error message', async () => {
        await seedLoan(BrazilianState.RJ, 800);
        await seedLoan(BrazilianState.SP, 195);

        const res = await postLoan({ amount: 6, state: BrazilianState.SP });
        const body = res.body as ErrorBody;
        expect(body.message).toContain('SP');
        expect(body.message).toContain('20.00%');
      });
    });
  });
});
