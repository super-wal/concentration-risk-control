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

## Notes

- `synchronize: true` is enabled in the TypeORM config. The database schema is created automatically on startup. This is intentional for assessment scope — a production system would use TypeORM migrations instead.
