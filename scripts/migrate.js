// Applies db/schema.sql. Safe to run more than once.
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  await client.query(sql);
  await fillKnownDetails(client);
  await client.end();
  console.log('Database schema is up to date.');
}

// Fills in details the client has given, only where the saved value is still empty or a placeholder,
// so anything edited in the admin is never overwritten.
async function fillKnownDetails(client) {
  const EMAIL = 'info@kurkverhaal.nl';
  const SOCIAL = {
    facebook: 'https://www.facebook.com/profile.php?id=61597774686804',
    linkedin: 'https://www.linkedin.com/company/kurkverhaal/',
  };
  const get = async (table, key) => (await client.query(`SELECT value FROM ${table} WHERE key = $1`, [key])).rows[0]?.value;
  const put = (table, key, value) => client.query(`UPDATE ${table} SET value = $2 WHERE key = $1`, [key, JSON.stringify(value)]);

  const social = await get('content', 'social');
  if (social) {
    let changed = false;
    for (const [k, v] of Object.entries(SOCIAL)) if (!social[k]) { social[k] = v; changed = true; }
    if (changed) await put('content', 'social', social);
  }
  const company = await get('settings', 'company');
  if (company && (!company.email || company.email === '[e-mailadres]')) { company.email = EMAIL; await put('settings', 'company', company); }
  const faq = await get('content', 'faq');
  if (faq && JSON.stringify(faq).includes('[e-mailadres]')) await put('content', 'faq', JSON.parse(JSON.stringify(faq).split('[e-mailadres]').join(EMAIL)));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
