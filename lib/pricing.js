import { FONT_IDS } from '@/lib/fonts';
import { query, one } from './db';
import { getSettings, vatOf } from './site';

const clean = (s, max) => String(s || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);

// Re-prices a cart sent by the browser. Never trust client prices.
// items: [{variantId, quantity, giftWrap, design: {text, date, font, logo}}]
export async function priceCart({ items, country = 'NL', code, email }) {
  const settings = await getSettings();
  const ship = settings.shipping?.[country];
  if (!ship?.enabled) throw new Error('We leveren nog niet in dit land.');
  if (!Array.isArray(items) || items.length === 0) throw new Error('Je winkelmand is leeg.');
  if (items.length > 20) throw new Error('Te veel producten in één bestelling.');

  const ids = items.map((i) => Number(i.variantId)).filter(Boolean);
  const variants = await query(
    `SELECT v.*, p.name AS product_name, p.personalizable, p.id AS pid
       FROM variants v JOIN products p ON p.id = v.product_id
      WHERE v.id = ANY($1) AND v.active AND p.active`,
    [ids]
  );

  const wrapPrice = settings.gift_wrap_cents || 0;
  const lines = items.map((i) => {
    const v = variants.find((x) => x.id === Number(i.variantId));
    if (!v) throw new Error('Een product in je winkelmand is niet meer beschikbaar.');
    const quantity = Math.min(10, Math.max(1, parseInt(i.quantity, 10) || 1));
    const giftWrap = Boolean(i.giftWrap) && wrapPrice > 0;
    const design = v.personalizable
      ? {
          text: clean(i.design?.text, 60),
          date: clean(i.design?.date, 30),
          font: FONT_IDS.includes(i.design?.font) ? i.design.font : 'modern',
          logo: /^\/api\/uploads\/[a-f0-9]{32}\.(png|jpg|jpeg|svg)$/.test(i.design?.logo || '') ? i.design.logo : '',
        }
      : {};
    const unit = v.price_cents + (giftWrap ? wrapPrice : 0);
    return {
      product_id: v.pid,
      variant_id: v.id,
      product_name: v.product_name,
      variant_name: v.name,
      quantity,
      unit_price_cents: unit,
      gift_wrap: giftWrap,
      design,
      line_cents: unit * quantity,
    };
  });

  const subtotal = lines.reduce((s, l) => s + l.line_cents, 0);
  let discount = 0;
  let appliedCode = null;
  if (code) {
    const d = await validateCode(code, subtotal, email);
    discount = d.kind === 'percent' ? Math.round((subtotal * d.value) / 100) : Math.min(d.value, subtotal);
    appliedCode = d.code;
  }
  const shipping = ship.price_cents || 0;
  const total = Math.max(0, subtotal - discount) + shipping;
  return { lines, subtotal, discount, shipping, total, vat: vatOf(total), code: appliedCode, country };
}

export async function validateCode(rawCode, subtotalCents, email) {
  const code = String(rawCode || '').trim().toUpperCase();
  const d = await one(`SELECT * FROM discount_codes WHERE code = $1`, [code]);
  const now = new Date();
  if (!d || !d.active) throw new Error('Deze kortingscode is niet geldig.');
  if (d.starts_at && new Date(d.starts_at) > now) throw new Error('Deze kortingscode is nog niet actief.');
  if (d.expires_at && new Date(d.expires_at) < now) throw new Error('Deze kortingscode is verlopen.');
  if (d.usage_limit !== null && d.used_count >= d.usage_limit) throw new Error('Deze kortingscode is al gebruikt.');
  if (subtotalCents < d.min_order_cents) throw new Error('Je bestelling is te laag voor deze kortingscode.');
  if (d.per_email_once && email) {
    const used = await one(
      `SELECT 1 FROM orders WHERE discount_code = $1 AND lower(email) = lower($2) AND status NOT IN ('pending_payment','cancelled')`,
      [code, email]
    );
    if (used) throw new Error('Je hebt deze kortingscode al gebruikt.');
  }
  return d;
}
