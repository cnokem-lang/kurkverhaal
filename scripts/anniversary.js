// Daily job: emails customers a week before the date printed on their box (LTV).
// Run once a day, e.g. cron "0 9 * * *  cd /app && npm run cron:anniversary".
const { Client } = require('pg');
const nodemailer = require('nodemailer');

async function main() {
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  const cfg = (await db.query(`SELECT value FROM settings WHERE key = 'anniversary'`)).rows[0]?.value || { enabled: true, days_before: 7 };
  if (!cfg.enabled) return db.end();

  // Orders whose day and month fall exactly `days_before` days from today, one mail per email per year.
  const { rows } = await db.query(
    `SELECT DISTINCT ON (lower(email)) id, email, anniversary_date
       FROM orders
      WHERE anniversary_opt_in AND paid_at IS NOT NULL AND status NOT IN ('cancelled','refunded')
        AND to_char(anniversary_date, 'MM-DD') = to_char(current_date + $1::int, 'MM-DD')
        AND NOT EXISTS (SELECT 1 FROM order_events e WHERE e.order_id = orders.id AND e.message = 'Jubileummail ' || extract(year FROM current_date))
      ORDER BY lower(email), paid_at DESC`,
    [cfg.days_before || 7]
  );

  const site = (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const transport = process.env.SMTP_HOST
    ? nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_SECURE === 'true', auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined })
    : { sendMail: async (m) => console.log('[mail]', m.to, m.subject) };

  for (const o of rows) {
    const label = new Date(o.anniversary_date).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' });
    await transport.sendMail({
      from: process.env.MAIL_FROM || 'Kurkverhaal <hallo@kurkverhaal.nl>',
      to: o.email,
      subject: 'Over een week is het jullie dag',
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#2A241F">
<p style="font-size:22px;font-weight:800;color:#1F3A2C">kurkverhaal</p>
<h1 style="color:#1F3A2C;font-size:24px">Bijna jullie dag</h1>
<p>Op ${label} is het weer zover. Proost alvast!</p>
<p>Een cadeautip: een kurkenbox voor jullie ouders, vrienden of het bruidspaar van dit jaar.</p>
<p><a href="${site}/kurkenbox/kurkenbox" style="color:#1F3A2C;font-weight:bold">Ontwerp een box</a></p>
<p style="font-size:12px;color:#6B5E52">Je krijgt deze mail omdat je een jaarlijkse herinnering aanzette bij je bestelling.</p></div>`,
    });
    await db.query(`INSERT INTO order_events (order_id, message) VALUES ($1, 'Jubileummail ' || extract(year FROM current_date))`, [o.id]);
  }
  console.log(`Anniversary mails sent: ${rows.length}`);
  await db.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
