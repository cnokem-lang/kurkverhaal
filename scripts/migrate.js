// Applies db/schema.sql. Safe to run more than once.
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  await client.query(sql);
  await client.end();
  console.log('Database schema is up to date.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
