import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BrazilianState } from '../common/enums/brazilian-state.enum';
import { ConcentrationService } from '../concentration/concentration.service';
import { PortfolioSnapshot } from '../concentration/portfolio-snapshot.interface';
import { CreateLoanDto } from './dto/create-loan.dto';
import { Loan } from './entities/loan.entity';

// Stable key for the transaction-scoped advisory lock.
// All loan creation requests compete for this lock, ensuring
// the portfolio snapshot and the insert are always atomic.
const LOAN_CREATION_LOCK_KEY = 1;

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan)
    private readonly loanRepository: Repository<Loan>,
    private readonly dataSource: DataSource,
    private readonly concentrationService: ConcentrationService,
  ) {}

  async findAll(): Promise<Loan[]> {
    return this.loanRepository.find({ order: { createdAt: 'DESC' } });
  }

  async create(dto: CreateLoanDto): Promise<Loan> {
    return this.dataSource.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock($1)', [
        LOAN_CREATION_LOCK_KEY,
      ]);

      const portfolio = await this.buildPortfolioSnapshot(manager);

      this.concentrationService.assertWithinLimits(
        dto.state,
        dto.amount,
        portfolio,
      );

      const loan = manager.create(Loan, dto);
      return manager.save(loan);
    });
  }

  private async buildPortfolioSnapshot(
    manager: EntityManager,
  ): Promise<PortfolioSnapshot> {
    const rows: { state: BrazilianState; total: string }[] = await manager
      .createQueryBuilder(Loan, 'loan')
      .select('loan.state', 'state')
      .addSelect('SUM(loan.amount)', 'total')
      .groupBy('loan.state')
      .getRawMany();

    const stateAmounts: Partial<Record<BrazilianState, number>> = {};
    let totalAmount = 0;

    for (const { state, total } of rows) {
      const amount = Number.parseFloat(total);
      stateAmounts[state] = amount;
      totalAmount += amount;
    }

    return { totalAmount, stateAmounts };
  }
}
