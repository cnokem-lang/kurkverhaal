import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { euro } from '@/lib/site';

/* 7. Customers and newsletter, with CSV export */
export default async function Customers({ searchParams }) {
  await requireAdmin('customers');
  const q = String((await searchParams)?.q || '').slice(0, 80);
  const customers = await query(
    `SELECT c.id, c.email, c.first_name, c.last_name, c.marketing_opt_in,
            COUNT(o.id) FILTER (WHERE o.paid_at IS NOT NULL)::int AS orders,
            COALESCE(SUM(o.total_cents - o.refunded_cents) FILTER (WHERE o.paid_at IS NOT NULL), 0)::int AS spent,
            MAX(o.paid_at) AS last_order
       FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
      WHERE $1 = '' OR c.email ILIKE '%' || $1 || '%' OR (c.first_name || ' ' || c.last_name) ILIKE '%' || $1 || '%'
      GROUP BY c.id ORDER BY spent DESC, c.created_at DESC LIMIT 300`,
    [q]
  );
  const subs = await query(`SELECT COUNT(*)::int AS n, COUNT(*) FILTER (WHERE created_at > now() - interval '30 days')::int AS recent FROM newsletter_subscribers WHERE NOT unsubscribed`);
  return (
    <>
      <h1>Klanten en nieuwsbrief</h1>
      <div className="stats">
        <div className="stat">Klanten<b>{customers.length}</b></div>
        <div className="stat">Nieuwsbriefleden<b>{subs[0].n}</b><span className="small muted">{subs[0].recent} in de laatste 30 dagen</span></div>
      </div>
      <div className="panel row">
        <form method="get" className="row" style={{ flex: 1 }}>
          <div className="field"><label htmlFor="q">Zoeken</label><input id="q" name="q" className="input" defaultValue={q} placeholder="Naam of e-mail" /></div>
          <button className="btn btn-primary btn-sm">Zoeken</button>
        </form>
        <a className="btn btn-ghost btn-sm" href="/api/admin/export/customers">Klanten exporteren (CSV)</a>
        <a className="btn btn-ghost btn-sm" href="/api/admin/export/newsletter">Nieuwsbrief exporteren (CSV)</a>
      </div>
      <div className="panel tbl-wrap">
        <table className="tbl">
          <thead><tr><th>Naam</th><th>E-mail</th><th>Bestellingen</th><th>Besteed</th><th>Laatste bestelling</th><th>Nieuws</th></tr></thead>
          <tbody>{customers.map((c) => (
            <tr key={c.id}><td>{c.first_name} {c.last_name}</td><td>{c.email}</td><td>{c.orders}</td><td>{euro(c.spent)}</td>
              <td>{c.last_order ? new Date(c.last_order).toLocaleDateString('nl-NL') : '—'}</td><td>{c.marketing_opt_in ? 'Ja' : 'Nee'}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
