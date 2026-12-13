import crypto from 'crypto';
import { one, query, tx } from './db';
import { getSettings, siteUrl } from './site';
import { mollie, toMollieAmount } from './mollie';
import { invoicePdf } from './invoice';
import { mailOrderConfirmation, mailInProduction, mailShipped } from './mail';

export const STATUS_LABELS = {
  pending_payment: 'Wacht op betaling',
  paid: 'Nieuw (betaald)',
  in_production: 'In productie',
  shipped: 'Verzonden',
  completed: 'Afgerond',
  cancelled: 'Geannuleerd',
  refunded: 'Terugbetaald',
};

export async function addEvent(orderId, message, adminId = null) {
  await query(`INSERT INTO order_events (order_id, message, admin_id) VALUES ($1, $2, $3)`, [orderId, message, adminId]);
}

// Parses "14 · 06 · 2025", "14-06-2025", "14/6/2025" or "2025-06-14" into YYYY-MM-DD.
export function parseDesignDate(s) {
  const str = String(s || '');
  let m = /(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(str);
  if (m) return valid(m[1], m[2], m[3]);
  m = /(\d{1,2})\D+(\d{1,2})\D+(\d{4})/.exec(str);
  if (m) return valid(m[3], m[2], m[1]);
  return null;
  function valid(y, mo, d) {
    const dt = new Date(Date.UTC(+y, +mo - 1, +d));
    if (dt.getUTCMonth() !== +mo - 1) return null;
    return dt.toISOString().slice(0, 10);
  }
}

export async function createOrder({ priced, email, address, isGift, giftNote, marketingOptIn, anniversaryOptIn }) {
  return tx(async (c) => {
    const cust = await c.query(
      `INSERT INTO customers (email, first_name, last_name, phone, marketing_opt_in)
       VALUES (lower($1), $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE SET first_name = EXCLUDED.first_name, last_name = EXCLUDED.last_name,
         phone = EXCLUDED.phone, marketing_opt_in = customers.marketing_opt_in OR EXCLUDED.marketing_opt_in
       RETURNING id`,
      [email, address.firstName, address.lastName, address.phone || '', Boolean(marketingOptIn)]
    );
    const seq = await c.query(`SELECT nextval('order_number_seq') AS n`);
    const number = `KV-${seq.rows[0].n}`;
    const anniversary = priced.lines.map((l) => parseDesignDate(l.design?.date)).find(Boolean) || null;

    const o = await c.query(
      `INSERT INTO orders (number, customer_id, email, shipping_address, country, is_gift, gift_note,
         subtotal_cents, discount_cents, shipping_cents, total_cents, vat_cents, discount_code,
         anniversary_date, anniversary_opt_in)
       VALUES ($1,$2,lower($3),$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
      [number, cust.rows[0].id, email, JSON.stringify(address), priced.country, Boolean(isGift), giftNote || '',
       priced.subtotal, priced.discount, priced.shipping, priced.total, priced.vat, priced.code,
       anniversary, Boolean(anniversaryOptIn) && Boolean(anniversary)]
    );
    const order = o.rows[0];
    for (const l of priced.lines) {
      await c.query(
        `INSERT INTO order_items (order_id, product_id, variant_id, product_name, variant_name, quantity, unit_price_cents, gift_wrap, design)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [order.id, l.product_id, l.variant_id, l.product_name, l.variant_name, l.quantity, l.unit_price_cents, l.gift_wrap, JSON.stringify(l.design)]
      );
    }
    await c.query(`INSERT INTO order_events (order_id, message) VALUES ($1, 'Bestelling aangemaakt, wacht op betaling')`, [order.id]);
    return order;
  });
}

export async function createPayment(order) {
  const payment = await mollie().payments.create({
    amount: toMollieAmount(order.total_cents),
    description: `Kurkverhaal ${order.number}`,
    redirectUrl: `${siteUrl()}/bedankt/${order.number}?t=${orderToken(order)}`,
    webhookUrl: process.env.MOLLIE_WEBHOOK_URL || `${siteUrl()}/api/webhooks/mollie`,
    metadata: { orderId: order.id, number: order.number },
    locale: 'nl_NL',
  });
  await query(`UPDATE orders SET mollie_payment_id = $1 WHERE id = $2`, [payment.id, order.id]);
  return payment.getCheckoutUrl();
}

// Lets the customer open their own thank-you page without an account.
export function orderToken(order) {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET || 'dev').update(`${order.id}:${order.number}`).digest('hex').slice(0, 24);
}

// Called from the Mollie webhook. Mollie is the source of truth for payment status.
export async function syncPayment(paymentId) {
  const payment = await mollie().payments.get(paymentId);
  const order = await one(`SELECT * FROM orders WHERE mollie_payment_id = $1`, [paymentId]);
  if (!order) return;

  if (payment.status === 'paid' && order.status === 'pending_payment') {
    const updated = await one(
      `UPDATE orders SET status = 'paid', paid_at = now(), payment_method = $2 WHERE id = $1 AND status = 'pending_payment' RETURNING *`,
      [order.id, payment.method || null]
    );
    if (!updated) return; // another webhook call got here first
    if (updated.discount_code) {
      await query(`UPDATE discount_codes SET used_count = used_count + 1 WHERE code = $1`, [updated.discount_code]);
    }
    await addEvent(order.id, `Betaald via ${payment.method || 'Mollie'}`);
    const items = await query(`SELECT * FROM order_items WHERE order_id = $1`, [order.id]);
    const secondBox = await createSecondBoxCode(updated);
    let pdf = null;
    try { pdf = (await invoicePdf(order.id)).buffer; } catch (e) { console.error('invoice', e); }
    await mailOrderConfirmation(updated, items, pdf, secondBox).catch((e) => console.error('mail', e));
  } else if (['canceled', 'expired', 'failed'].includes(payment.status) && order.status === 'pending_payment') {
    await query(`UPDATE orders SET status = 'cancelled' WHERE id = $1`, [order.id]);
    await addEvent(order.id, `Betaling ${payment.status}`);
  }
}

// LTV: a one-off code for a second box, valid for a limited time after the order.
async function createSecondBoxCode(order) {
  const { second_box: cfg } = await getSettings();
  if (!cfg?.enabled || !cfg.percent) return null;
  const code = `TWEEDE-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  return one(
    `INSERT INTO discount_codes (code, kind, value, usage_limit, expires_at, purpose, active)
     VALUES ($1, 'percent', $2, 1, now() + ($3 || ' hours')::interval, 'second_box', TRUE) RETURNING *`,
    [code, cfg.percent, String(cfg.hours || 48)]
  );
}

export async function setStatus(orderId, status, adminId, extra = {}) {
  if (!STATUS_LABELS[status]) throw new Error('Onbekende status');
  const order = await one(
    `UPDATE orders SET status = $2,
       tracking_code = COALESCE($3, tracking_code),
       tracking_url = COALESCE($4, tracking_url),
       shipped_at = CASE WHEN $2 = 'shipped' THEN now() ELSE shipped_at END
     WHERE id = $1 RETURNING *`,
    [orderId, status, extra.trackingCode || null, extra.trackingUrl || null]
  );
  await addEvent(orderId, `Status: ${STATUS_LABELS[status]}${extra.trackingCode ? ` (track-and-trace ${extra.trackingCode})` : ''}`, adminId);
  if (status === 'in_production') await mailInProduction(order).catch(() => {});
  if (status === 'shipped') await mailShipped(order).catch(() => {});
  return order;
}

export async function refundOrder(orderId, amountCents, adminId) {
  const order = await one(`SELECT * FROM orders WHERE id = $1`, [orderId]);
  if (!order?.mollie_payment_id) throw new Error('Geen betaling gevonden voor deze bestelling.');
  const left = order.total_cents - order.refunded_cents;
  const amount = Math.min(left, Math.max(1, Math.round(amountCents)));
  if (left <= 0) throw new Error('Deze bestelling is al volledig terugbetaald.');
  await mollie().paymentRefunds.create({ paymentId: order.mollie_payment_id, amount: toMollieAmount(amount) });
  const full = order.refunded_cents + amount >= order.total_cents;
  await query(
    `UPDATE orders SET refunded_cents = refunded_cents + $2, status = CASE WHEN $3 THEN 'refunded' ELSE status END WHERE id = $1`,
    [orderId, amount, full]
  );
  await addEvent(orderId, `Terugbetaling van €${(amount / 100).toFixed(2)} via Mollie`, adminId);
}
