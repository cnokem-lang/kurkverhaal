import { currentAdmin, can } from '@/lib/auth';
import { query } from '@/lib/db';

const csv = (rows, cols) => {
  const cell = (v) => {
    let s = v === null || v === undefined ? '' : v instanceof Date ? v.toISOString() : String(v);
    if (/^[=+\-@]/.test(s)) s = `'${s}`; // block formula injection in Excel
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n');
};

export async function GET(_req, { params }) {
  const admin = await currentAdmin();
  if (!admin || !can(admin.role, 'customers')) return new Response('Forbidden', { status: 403 });
  const { kind } = await params;
  let body;
  if (kind === 'customers') {
    const rows = await query(
      `SELECT c.email, c.first_name, c.last_name, c.marketing_opt_in, COUNT(o.id) FILTER (WHERE o.paid_at IS NOT NULL) AS orders,
              COALESCE(SUM(o.total_cents - o.refunded_cents) FILTER (WHERE o.paid_at IS NOT NULL), 0) / 100.0 AS spent_eur,
              MAX(o.paid_at) AS last_order, c.created_at
         FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id ORDER BY c.created_at DESC`
    );
    body = csv(rows, ['email', 'first_name', 'last_name', 'marketing_opt_in', 'orders', 'spent_eur', 'last_order', 'created_at']);
  } else if (kind === 'newsletter') {
    const rows = await query(`SELECT email, source, created_at FROM newsletter_subscribers WHERE NOT unsubscribed ORDER BY created_at DESC`);
    body = csv(rows, ['email', 'source', 'created_at']);
  } else {
    return new Response('Not found', { status: 404 });
  }
  return new Response(body, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="kurkverhaal-${kind}.csv"` },
  });
}
