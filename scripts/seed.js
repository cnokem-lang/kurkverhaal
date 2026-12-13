// Seeds the first owner account, the cork box product, default content and settings.
// Run once after `npm run db:migrate`. Existing rows are left alone.
const bcrypt = require('bcryptjs');
const { Client } = require('pg');
const { defaultContent, defaultSettings, designProducts } = require('../lib/defaults');

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || password.length < 12) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in .env before seeding.');
  }

  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();

  const hash = await bcrypt.hash(password, 12);
  await db.query(
    `INSERT INTO admin_users (email, name, password_hash, role) VALUES ($1, $2, $3, 'owner')
     ON CONFLICT (email) DO NOTHING`,
    [email, 'Eigenaar', hash]
  );

  const cat = await db.query(
    `INSERT INTO categories (slug, name, sort_order) VALUES ('kurkenboxen', 'Kurkenboxen', 1)
     ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name RETURNING id`
  );
  const description = 'Een stevige houten box om je wijnkurken in te bewaren en op te hangen. Gemaakt van FSC-grenenhout, met de hand gebeitst in de kleur Noten en afgewerkt met een zijdeglans lak. Jullie ontwerp drukken we in volle kleur.';
  for (const d of designProducts) {
    const product = await db.query(
      `INSERT INTO products (category_id, slug, name, subtitle, description, personalizable, images, tags, badge, preset, sort_order)
       VALUES ($1, $2, $3, $4, $5, TRUE, $6, $7, $8, $9, $10)
       ON CONFLICT (slug) DO NOTHING RETURNING id`,
      [cat.rows[0].id, d.slug, d.name, d.subtitle, description, JSON.stringify(d.images), JSON.stringify(d.tags), d.badge, JSON.stringify(d.preset), d.sort_order]
    );
    if (product.rows[0]) {
      await db.query(
        `INSERT INTO variants (product_id, name, capacity, price_cents, sort_order) VALUES
         ($1, 'Klein', 'zo’n 60 tot 80 kurken', 6495, 1),
         ($1, 'Groot', 'zo’n 300 kurken', 9995, 2)`,
        [product.rows[0].id]
      );
    }
  }

  for (const [key, value] of Object.entries(defaultContent)) {
    await db.query(`INSERT INTO content (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`, [key, JSON.stringify(value)]);
  }
  for (const [key, value] of Object.entries(defaultSettings)) {
    await db.query(`INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`, [key, JSON.stringify(value)]);
  }

  // Welcome code for the "Trek de kurk eruit" reveal. Inactive until the gift is decided in the admin.
  await db.query(
    `INSERT INTO discount_codes (code, kind, value, purpose, per_email_once, active)
     VALUES ('WELKOM', 'percent', 10, 'welcome', TRUE, FALSE) ON CONFLICT (code) DO NOTHING`
  );

  await db.end();
  console.log(`Seed done. Log in at /admin with ${email}.`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
