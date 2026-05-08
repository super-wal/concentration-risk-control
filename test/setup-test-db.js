// Runs once before the E2E test suite via Jest globalSetup.
// Creates the test database on the single Postgres instance if it does not
// already exist. Safe to run multiple times (idempotent).

const { Client } = require('pg');
require('dotenv').config({ path: '.env.test' });

const TEST_DB = process.env.DB_NAME ?? 'concentration_risk_test';

module.exports = async function setupTestDatabase() {
  // Connect to the default 'postgres' DB so we can create our test DB.
  const client = new Client({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5433),
    user: process.env.DB_USERNAME ?? 'app',
    password: process.env.DB_PASSWORD ?? 'app',
    database: 'postgres',
  });

  await client.connect();

  const { rowCount } = await client.query(
    'SELECT 1 FROM pg_database WHERE datname = $1',
    [TEST_DB],
  );

  if (!rowCount) {
    await client.query(`CREATE DATABASE "${TEST_DB}"`);
    console.log(`\nTest database "${TEST_DB}" created.`);
  }

  await client.end();
};
