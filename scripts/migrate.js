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
    instagram: 'https://www.instagram.com/kurkverhaal/',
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
  if (company) {
    const fill = { email: EMAIL, address: 'Landweerstraat-Zuid 147, 5349 AK Oss', kvk: '71584811', vat: 'NL858772693B01' };
    const blank = (v) => !v || /^\[.*\]$/.test(v);
    let changed = false;
    for (const [k, v] of Object.entries(fill)) if (blank(company[k])) { company[k] = v; changed = true; }
    if (changed) await put('settings', 'company', company);
  }
  // No welcome pop-up or welcome code (decided Dec 23, 2026).
  const popups = await get('settings', 'popups');
  if (popups?.welcome?.enabled) { popups.welcome.enabled = false; await put('settings', 'popups', popups); }
  await client.query(`DELETE FROM discount_codes WHERE code = 'WELKOM' AND used_count = 0 AND NOT EXISTS (SELECT 1 FROM orders WHERE discount_code = 'WELKOM')`);
  const nl = await get('content', 'newsletter');
  if (nl?.text?.includes('[welkomstcadeau]')) { nl.text = 'Schrijf je in voor nieuwe ontwerpen, tips en cadeau-ideeën.'; await put('content', 'newsletter', nl); }
  const footer = await get('content', 'footer');
  if (footer && (!footer.legal || footer.legal.includes('[nummer]'))) { footer.legal = 'Kurkverhaal · Landweerstraat-Zuid 147, 5349 AK Oss · KvK 71584811 · btw NL858772693B01'; await put('content', 'footer', footer); }
  const faq = await get('content', 'faq');
  if (faq && JSON.stringify(faq).includes('[e-mailadres]')) await put('content', 'faq', JSON.parse(JSON.stringify(faq).split('[e-mailadres]').join(EMAIL)));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
