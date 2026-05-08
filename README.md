# Concentration Risk Control

A NestJS REST API that enforces geographic concentration limits on a loan portfolio.

## Requirements

- Node.js 20+
- Docker and Docker Compose

## Getting started

**1. Start the database**

```bash
docker compose up -d
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment**

```bash
cp .env.example .env
```

The default values in `.env.example` match the Docker Compose setup and work out of the box.

**4. Start the application**

```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`.

## Running tests

```bash
# unit tests
npm run test

# unit test coverage
npm run test:cov

# e2e tests (requires the Docker DB to be running)
npm run test:e2e
```

The e2e test suite connects to a dedicated `concentration_risk_test` database on the same Postgres container. The database is created automatically on the first run — no manual setup required.

## Technical Decisions

- **422 Unprocessable Entity over 400 Bad Request** for concentration limit violations. A 400 means the request was malformed or invalid. Here the input is perfectly valid — the business rule rejects it. 422 is the semantically correct status: the request was well-formed but could not be processed due to domain logic.

- **`ConcentrationLimitPolicy` is a pure class with no dependencies.** All business rules (10% default, 20% for SP) live in one place and receive portfolio data as input rather than querying the DB themselves. This makes the rules trivially unit-testable and easy to evolve — adding a new state-specific limit is a single entry in `STATE_CONCENTRATION_LIMITS`.

- **`numeric(15, 2)` over `float` for loan amounts.** Postgres `NUMERIC` is exact decimal arithmetic. Floating point types accumulate rounding errors that would make percentage calculations subtly incorrect — unacceptable when the output is a hard business limit.

- **`ConcentrationModule` encapsulates all concentration logic.** `LoansModule` depends on `ConcentrationService` only — it never touches the policy directly. This enforces the module boundary and means the internal implementation of concentration checking can change without affecting the rest of the application.

- **`ValidationPipe` with `whitelist: true` and `forbidNonWhitelisted: true`.** Unknown fields in request bodies are rejected with a 400 rather than silently stripped. This makes the API contract strict and surfaces integration bugs early.

## Notes

- `synchronize: true` is enabled in the TypeORM config. The database schema is created automatically on startup. This is intentional for assessment scope — a production system would use TypeORM migrations instead.

- Loan creation runs inside a transaction protected by a PostgreSQL advisory lock (`pg_advisory_xact_lock`). This serializes concurrent loan creations and ensures the portfolio snapshot and the insert are always atomic — no two requests can pass the concentration check simultaneously and both commit. The lock is transaction-scoped and released automatically on commit or rollback. A covering index on `(state, amount)` keeps the portfolio aggregate fast as the dataset grows.
