import nodemailer from 'nodemailer';
import { euro, siteUrl } from './site';

let transport;
function getTransport() {
  if (transport) return transport;
  if (!process.env.SMTP_HOST) {
    // No SMTP configured (local development): log mails instead of sending.
    transport = { sendMail: async (m) => console.log('[mail]', m.to, '|', m.subject) };
    return transport;
  }
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transport;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function layout(title, bodyHtml) {
  return `<!doctype html><html lang="nl"><body style="margin:0;background:#FAF5EC;font-family:Arial,sans-serif;color:#2A241F">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:22px;font-weight:800;color:#1F3A2C;margin:0 0 24px">kurkverhaal</p>
<h1 style="font-size:24px;color:#1F3A2C;margin:0 0 16px">${esc(title)}</h1>
${bodyHtml}
<p style="margin-top:32px;font-size:12px;color:#6B5E52">Kurkverhaal · Met de hand gemaakt in Brabant</p>
</div></body></html>`;
}

export async function sendMail({ to, subject, title, html, attachments }) {
  return getTransport().sendMail({
    from: process.env.MAIL_FROM || 'Kurkverhaal <hallo@kurkverhaal.nl>',
    to,
    subject,
    html: layout(title || subject, html),
    attachments,
  });
}

export async function mailOrderConfirmation(order, items, invoicePdf, secondBoxCode) {
  const rows = items
    .map((i) => `<li>${esc(i.product_name)} ${esc(i.variant_name)}${i.design?.text ? `, "${esc(i.design.text)}"` : ''} × ${i.quantity}: ${euro(i.unit_price_cents * i.quantity)}</li>`)
    .join('');
  const extra = secondBoxCode
    ? `<p style="background:#BBD7EC;padding:14px;border-radius:10px">Nog iemand blij maken? Met code <b>${esc(secondBoxCode.code)}</b> krijg je ${secondBoxCode.value}% korting op een tweede box, geldig tot ${new Date(secondBoxCode.expires_at).toLocaleString('nl-NL')}.</p>`
    : '';
  await sendMail({
    to: order.email,
    subject: `Bedankt voor je bestelling ${order.number}`,
    title: 'Proost! Je box komt eraan.',
    html: `<p>We hebben je bestelling ontvangen en beginnen met maken.</p><ul>${rows}</ul><p><b>Totaal: ${euro(order.total_cents)}</b> (incl. btw)</p>${extra}<p>Je factuur zit in de bijlage.</p>`,
    attachments: invoicePdf ? [{ filename: `factuur-${order.number}.pdf`, content: invoicePdf }] : undefined,
  });
}

export async function mailInProduction(order) {
  await sendMail({
    to: order.email,
    subject: `Je box ligt in de werkplaats (${order.number})`,
    title: 'We zijn begonnen',
    html: `<p>Je kurkenbox wordt nu gemaakt en met de hand gebeitst. Zodra hij onderweg is, krijg je een track-and-trace-code.</p>`,
  });
}

export async function mailShipped(order) {
  const link = order.tracking_url ? `<p><a href="${esc(order.tracking_url)}" style="color:#1F3A2C;font-weight:bold">Volg je pakket</a></p>` : '';
  await sendMail({
    to: order.email,
    subject: `Je kurkenbox is onderweg (${order.number})`,
    title: 'Je box is onderweg',
    html: `<p>Je pakket is verzonden. Track-and-trace: <b>${esc(order.tracking_code || '')}</b></p>${link}
<p>Hangt hij aan de muur? Deel een foto met #kurkverhaal.</p>`,
  });
}

export async function mailWelcome(email, code) {
  await sendMail({
    to: email,
    subject: 'Je welkomstcadeau van Kurkverhaal',
    title: 'Plop! Proost!',
    html: code
      ? `<p>Gebruik code <b>${esc(code)}</b> bij je eerste kurkenbox.</p><p><a href="${siteUrl()}/kurkenbox/kurkenbox" style="color:#1F3A2C;font-weight:bold">Ontwerp jouw box</a></p>`
      : `<p>Bedankt voor je inschrijving. Je hoort als eerste over nieuwe boxen en acties.</p>`,
  });
}

export async function mailAnniversary(order) {
  await sendMail({
    to: order.email,
    subject: 'Over een week is het jullie dag',
    title: 'Bijna jullie dag',
    html: `<p>Op je kurkenbox staat ${esc(order.anniversary_label || '')}. Over een week is het weer zover.</p>
<p>Een cadeautip: een tweede box voor jullie ouders, vrienden of het bruidspaar van dit jaar.</p>
<p><a href="${siteUrl()}/kurkenbox/kurkenbox" style="color:#1F3A2C;font-weight:bold">Ontwerp een box</a></p>`,
  });
}
