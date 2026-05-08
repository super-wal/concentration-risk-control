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

## Solution Overview

A modular NestJS REST API that enforces geographic concentration limits on a loan portfolio. The core business rule — no single Brazilian state may exceed 10% of the total portfolio value (20% for SP) — is isolated in a pure, dependency-free policy class that is independently testable and easy to evolve. Loan creation runs inside a PostgreSQL transaction protected by an advisory lock to guarantee correctness under concurrent requests. The project follows standard NestJS module conventions with two domain modules: `loans` (registration and persistence) and `concentration` (rules and validation).

## Assumptions

- **The first loan is always allowed.** An empty portfolio has no concentration by definition. Applying the percentage rule to a single loan would make it impossible to start lending at all.
- **Loan amounts are in a single currency.** No currency conversion is considered. All amounts are treated as the same unit.
- **Loans are immutable once created.** There is no concept of updating or cancelling a loan. The concentration calculation always reflects the full historical portfolio.
- **The concentration check is applied at creation time only.** If rules change after loans have been created, existing loans are not retroactively re-evaluated.
- **`amount` supports up to 2 decimal places.** Consistent with standard monetary precision.
- **Authentication and authorization are out of scope** as stated in the case spec.

## Technical Decisions

- **422 Unprocessable Entity over 400 Bad Request** for concentration limit violations. A 400 means the request was malformed or invalid. Here the input is perfectly valid — the business rule rejects it. 422 is the semantically correct status: the request was well-formed but could not be processed due to domain logic.

- **`ConcentrationLimitPolicy` is a pure class with no dependencies.** All business rules (10% default, 20% for SP) live in one place and receive portfolio data as input rather than querying the DB themselves. This makes the rules trivially unit-testable and easy to evolve — adding a new state-specific limit is a single entry in `STATE_CONCENTRATION_LIMITS`.

- **`numeric(15, 2)` over `float` for loan amounts.** Postgres `NUMERIC` is exact decimal arithmetic. Floating point types accumulate rounding errors that would make percentage calculations subtly incorrect — unacceptable when the output is a hard business limit.

- **`ConcentrationModule` encapsulates all concentration logic.** `LoansModule` depends on `ConcentrationService` only — it never touches the policy directly. This enforces the module boundary and means the internal implementation of concentration checking can change without affecting the rest of the application.

- **`ValidationPipe` with `whitelist: true` and `forbidNonWhitelisted: true`.** Unknown fields in request bodies are rejected with a 400 rather than silently stripped. This makes the API contract strict and surfaces integration bugs early.

## What I Would Improve With More Time

- **TypeORM migrations instead of `synchronize: true`.** The current setup auto-creates the schema on startup, which is convenient for development but unsafe for production. Migrations would make schema changes explicit, versioned, and reversible.
- **DB-backed concentration rules.** Currently limits are hardcoded in `concentration-limits.constant.ts`. For the optional exercise (rules that change over time, per product type, per region), the natural evolution is a `ConcentrationRule` entity with `scope_type`, `scope_value`, `limit_percent`, and `effective_from` columns. The `ConcentrationLimitPolicy` already receives rules as input, so the calling code would need minimal changes.
- **Request tracing and structured logging.** Adding a correlation ID per request and structured JSON logs would make the system observable in production.
- **Swagger / OpenAPI documentation.** Adding `@nestjs/swagger` would auto-generate interactive API docs from the existing DTOs and controllers with minimal effort. Decorating `CreateLoanDto` and `LoanResponseDto` with `@ApiProperty()` would make the contract immediately visible to any consumer without reading the source code.

## Notes

- `synchronize: true` is enabled in the TypeORM config. The database schema is created automatically on startup. This is intentional for assessment scope — a production system would use TypeORM migrations instead.

- Loan creation runs inside a transaction protected by a PostgreSQL advisory lock (`pg_advisory_xact_lock`). This serializes concurrent loan creations and ensures the portfolio snapshot and the insert are always atomic — no two requests can pass the concentration check simultaneously and both commit. The lock is transaction-scoped and released automatically on commit or rollback. A covering index on `(state, amount)` keeps the portfolio aggregate fast as the dataset grows.
