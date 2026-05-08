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

# test coverage
npm run test:cov
```

## Technical Decisions

- **422 Unprocessable Entity over 400 Bad Request** for concentration limit violations. A 400 means the request was malformed or invalid. Here the input is perfectly valid — the business rule rejects it. 422 is the semantically correct status: the request was well-formed but could not be processed due to domain logic.

## Notes

- `synchronize: true` is enabled in the TypeORM config. The database schema is created automatically on startup. This is intentional for assessment scope — a production system would use TypeORM migrations instead.

- The concentration check runs a live SQL aggregate inside a transaction with `SELECT FOR UPDATE`, guaranteeing correctness under concurrent writes. A covering index on `(state, amount)` makes this efficient at large portfolio sizes. If write throughput scaled to thousands of concurrent loan creations per second, the natural next step would be a Postgres materialized view for the read path (reports, dashboards) while keeping the write path transactional.
