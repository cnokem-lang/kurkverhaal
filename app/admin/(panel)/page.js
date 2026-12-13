import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { query, one } from '@/lib/db';
import { euro } from '@/lib/site';
import { STATUS_LABELS } from '@/lib/orders';

/* 10. Dashboard */
export default async function Dashboard() {
  await requireAdmin('dashboard');
  const week = await one(
    `SELECT COUNT(*)::int AS orders, COALESCE(SUM(total_cents - refunded_cents), 0)::int AS revenue
       FROM orders WHERE paid_at >= date_trunc('week', now())`
  );
  const month = await one(
    `SELECT COUNT(*)::int AS orders, COALESCE(SUM(total_cents - refunded_cents), 0)::int AS revenue
       FROM orders WHERE paid_at >= date_trunc('month', now())`
  );
  const open = await one(`SELECT COUNT(*) FILTER (WHERE status = 'paid')::int AS new, COUNT(*) FILTER (WHERE status = 'in_production')::int AS prod FROM orders`);
  const subs = await one(`SELECT COUNT(*)::int AS n FROM newsletter_subscribers WHERE NOT unsubscribed`);
  const repeat = await one(
    `SELECT COUNT(*) FILTER (WHERE n > 1)::int AS repeaters, COUNT(*)::int AS buyers
       FROM (SELECT customer_id, COUNT(*) AS n FROM orders WHERE paid_at IS NOT NULL GROUP BY customer_id) t`
  );
  const days = await query(
    `SELECT to_char(d, 'DD-MM') AS day, COALESCE(SUM(o.total_cents - o.refunded_cents), 0)::int AS revenue
       FROM generate_series(date_trunc('day', now()) - interval '13 days', date_trunc('day', now()), interval '1 day') d
       LEFT JOIN orders o ON date_trunc('day', o.paid_at) = d
      GROUP BY d ORDER BY d`
  );
  const latest = await query(`SELECT id, number, email, status, total_cents, created_at FROM orders WHERE status <> 'pending_payment' ORDER BY created_at DESC LIMIT 8`);
  const max = Math.max(1, ...days.map((d) => d.revenue));
  const aov = month.orders ? Math.round(month.revenue / month.orders) : 0;

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="stat">Omzet deze week<b>{euro(week.revenue)}</b><span className="small muted">{week.orders} bestellingen</span></div>
        <div className="stat">Omzet deze maand<b>{euro(month.revenue)}</b><span className="small muted">gem. {euro(aov)} per bestelling</span></div>
        <div className="stat">Te maken<b>{open.new + open.prod}</b><span className="small muted">{open.new} nieuw · {open.prod} in productie</span></div>
        <div className="stat">Terugkerende klanten<b>{repeat.buyers ? Math.round((repeat.repeaters / repeat.buyers) * 100) : 0}%</b><span className="small muted">{subs.n} nieuwsbriefleden</span></div>
      </div>
      <div className="panel">
        <h2>Omzet laatste 14 dagen</h2>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 160 }} role="img" aria-label="Omzet per dag, laatste 14 dagen">
          {days.map((d) => (
            <div key={d.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }} title={`${d.day}: ${euro(d.revenue)}`}>
              <div style={{ width: '100%', height: `${Math.max(2, (d.revenue / max) * 130)}px`, background: d.revenue ? 'var(--green)' : '#EADFCC', borderRadius: 4 }} />
              <span style={{ fontSize: 10, color: '#6B5E52' }}>{d.day}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        <h2>Laatste bestellingen</h2>
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Nr.</th><th>Klant</th><th>Status</th><th>Totaal</th><th>Datum</th></tr></thead>
          <tbody>{latest.map((o) => (
            <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`}>{o.number}</Link></td><td>{o.email}</td>
              <td><span className={`badge ${o.status}`}>{STATUS_LABELS[o.status]}</span></td><td>{euro(o.total_cents)}</td>
              <td>{new Date(o.created_at).toLocaleString('nl-NL')}</td></tr>
          ))}</tbody>
        </table></div>
      </div>
    </>
  );
}
