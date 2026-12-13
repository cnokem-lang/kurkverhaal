import { query, one } from './db';
import { defaultContent, defaultSettings } from './defaults';

export const euro = (cents) =>
  new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format((cents || 0) / 100);

export const VAT_RATE = 0.21;
// VAT included in a gross amount (Dutch 21%).
export const vatOf = (grossCents) => Math.round(grossCents - grossCents / (1 + VAT_RATE));

export async function getContent() {
  const rows = await query('SELECT key, value FROM content');
  const out = { ...defaultContent };
  for (const r of rows) out[r.key] = r.value;
  return out;
}

export async function getSettings() {
  const rows = await query('SELECT key, value FROM settings');
  const out = { ...defaultSettings };
  for (const r of rows) out[r.key] = r.value;
  return out;
}

export async function setContent(key, value) {
  await query(
    `INSERT INTO content (key, value, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, JSON.stringify(value)]
  );
}

export async function setSetting(key, value) {
  await query(
    `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, JSON.stringify(value)]
  );
}

export async function getCatalog() {
  const products = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.active AND (c.id IS NULL OR c.active)
      ORDER BY c.sort_order NULLS LAST, p.sort_order, p.id`
  );
  const variants = await query(`SELECT * FROM variants WHERE active ORDER BY sort_order, id`);
  return products.map((p) => ({ ...p, variants: variants.filter((v) => v.product_id === p.id) }));
}

export async function getProduct(slug) {
  const p = await one(`SELECT * FROM products WHERE slug = $1 AND active`, [slug]);
  if (!p) return null;
  p.variants = await query(`SELECT * FROM variants WHERE product_id = $1 AND active ORDER BY sort_order, id`, [p.id]);
  return p;
}

export async function getApprovedReviews(limit = 6) {
  return query(`SELECT name, rating, body, photo, created_at FROM reviews WHERE approved ORDER BY created_at DESC LIMIT $1`, [limit]);
}

export function siteUrl() {
  return (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
}

export const tagSlug = (name) => String(name).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Occasions come from the "Cadeaus" list in the admin; each one shows the products tagged with it.
export function occasions(gifts, catalog) {
  const used = new Set();
  return (gifts || []).map((name) => {
    const slug = tagSlug(name);
    const items = catalog.filter((p) => (p.tags || []).includes(slug));
    const pick = items.find((p) => p.slug !== 'kurkenbox' && (p.tags || [])[0] === slug && !used.has(p.id))
      || items.find((p) => p.slug !== 'kurkenbox' && !used.has(p.id))
      || items[0];
    if (pick) used.add(pick.id);
    return { name, slug, count: items.length, image: pick?.images?.[0] || '' };
  });
}
