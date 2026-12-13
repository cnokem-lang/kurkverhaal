import PDFDocument from 'pdfkit';
import { one, query } from './db';
import { euro, getSettings } from './site';

// Gives an order its invoice number once (on payment) and returns the invoice row.
export async function ensureInvoice(orderId) {
  const existing = await one(`SELECT * FROM invoices WHERE order_id = $1`, [orderId]);
  if (existing) return existing;
  const year = new Date().getFullYear();
  const seq = await one(`SELECT nextval('invoice_number_seq') AS n`);
  const number = `KV${year}-${String(seq.n).padStart(5, '0')}`;
  return one(
    `INSERT INTO invoices (order_id, number) VALUES ($1, $2)
     ON CONFLICT (order_id) DO UPDATE SET order_id = EXCLUDED.order_id RETURNING *`,
    [orderId, number]
  );
}

export async function invoicePdf(orderId) {
  const order = await one(`SELECT * FROM orders WHERE id = $1`, [orderId]);
  if (!order) throw new Error('Order not found');
  const items = await query(`SELECT * FROM order_items WHERE order_id = $1 ORDER BY id`, [orderId]);
  const invoice = await ensureInvoice(orderId);
  const { company } = await getSettings();
  const a = order.shipping_address || {};

  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  const chunks = [];
  doc.on('data', (c) => chunks.push(c));
  const done = new Promise((resolve) => doc.on('end', () => resolve(Buffer.concat(chunks))));

  doc.fillColor('#1F3A2C').fontSize(22).text('kurkverhaal', { continued: false });
  doc.moveDown(0.3).fontSize(9).fillColor('#444')
    .text(company.name).text(company.address)
    .text(`KvK ${company.kvk} · btw ${company.vat}`).text(company.email);

  doc.moveDown(1.5).fillColor('#000').fontSize(16).text('Factuur');
  doc.fontSize(10).moveDown(0.5)
    .text(`Factuurnummer: ${invoice.number}`)
    .text(`Bestelnummer: ${order.number}`)
    .text(`Datum: ${new Date(invoice.issued_at).toLocaleDateString('nl-NL')}`);

  doc.moveDown(1).text(`${a.firstName || ''} ${a.lastName || ''}`)
    .text(`${a.street || ''} ${a.houseNumber || ''}`)
    .text(`${a.postcode || ''} ${a.city || ''}`)
    .text(order.country === 'BE' ? 'België' : 'Nederland');

  doc.moveDown(1.5).fontSize(10);
  const line = (left, right, bold) => {
    const y = doc.y;
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').text(left, 50, y, { width: 380 });
    doc.text(right, 430, y, { width: 115, align: 'right' });
    doc.moveDown(0.4);
  };
  line('Omschrijving', 'Bedrag', true);
  for (const i of items) {
    const label = `${i.quantity} × ${i.product_name} ${i.variant_name}${i.design?.text ? ` ("${i.design.text}")` : ''}${i.gift_wrap ? ', cadeauverpakking' : ''}`;
    line(label, euro(i.unit_price_cents * i.quantity));
  }
  if (order.discount_cents) line(`Korting${order.discount_code ? ` (${order.discount_code})` : ''}`, `- ${euro(order.discount_cents)}`);
  line('Verzending', order.shipping_cents ? euro(order.shipping_cents) : 'Gratis');
  doc.moveDown(0.5);
  line('Totaal (incl. btw)', euro(order.total_cents), true);
  line('Waarvan 21% btw', euro(order.vat_cents));
  line('Totaal excl. btw', euro(order.total_cents - order.vat_cents));
  if (order.refunded_cents) line('Terugbetaald', `- ${euro(order.refunded_cents)}`);

  doc.moveDown(2).font('Helvetica').fontSize(9).fillColor('#444')
    .text(`Betaald via ${order.payment_method || 'Mollie'}. Bedankt voor je bestelling!`);
  doc.end();
  return { buffer: await done, number: invoice.number };
}
