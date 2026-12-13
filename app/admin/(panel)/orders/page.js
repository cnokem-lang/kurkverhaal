import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { euro } from '@/lib/site';
import { STATUS_LABELS } from '@/lib/orders';

/* 1. Orders list. The production role sees only paid orders to make and ship. */
export default async function Orders({ searchParams }) {
  const admin = await requireAdmin('orders');
  const sp = await searchParams;
  const status = STATUS_LABELS[sp?.status] ? sp.status : '';
  const q = String(sp?.q || '').slice(0, 80);
  const isProd = admin.role === 'production';

  const where = [];
  const params = [];
  if (isProd) where.push(`status IN ('paid','in_production','shipped')`);
  else where.push(`status <> 'pending_payment'`);
  if (status) { params.push(status); where.push(`status = $${params.length}`); }
  if (q && !isProd) { params.push(`%${q}%`); where.push(`(number ILIKE $${params.length} OR email ILIKE $${params.length})`); }
  const rows = await query(
    `SELECT o.id, o.number, o.email, o.status, o.total_cents, o.created_at, o.country,
            (SELECT string_agg(i.quantity || '× ' || i.variant_name || COALESCE(' "' || NULLIF(i.design->>'text','') || '"', ''), ', ') FROM order_items i WHERE i.order_id = o.id) AS items
       FROM orders o WHERE ${where.join(' AND ')} ORDER BY o.created_at DESC LIMIT 200`,
    params
  );
  const statuses = isProd ? ['paid', 'in_production', 'shipped'] : Object.keys(STATUS_LABELS).filter((s) => s !== 'pending_payment');

  return (
    <>
      <h1>Bestellingen</h1>
      <form className="panel row" method="get">
        <div className="field"><label htmlFor="status">Status</label>
          <select id="status" name="status" className="input" defaultValue={status}>
            <option value="">Alle</option>
            {statuses.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select></div>
        {!isProd ? <div className="field"><label htmlFor="q">Zoeken</label><input id="q" name="q" className="input" defaultValue={q} placeholder="Bestelnummer of e-mail" /></div> : null}
        <button className="btn btn-primary btn-sm">Filteren</button>
      </form>
      <div className="panel tbl-wrap">
        <table className="tbl">
          <thead><tr><th>Nr.</th><th>Producten</th>{!isProd ? <th>Klant</th> : null}<th>Status</th>{!isProd ? <th>Totaal</th> : null}<th>Datum</th></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`}>{o.number}</Link></td>
                <td>{o.items}</td>
                {!isProd ? <td>{o.email}</td> : null}
                <td><span className={`badge ${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
                {!isProd ? <td>{euro(o.total_cents)}</td> : null}
                <td>{new Date(o.created_at).toLocaleDateString('nl-NL')}</td>
              </tr>
            ))}
            {!rows.length ? <tr><td colSpan={6} className="muted">Geen bestellingen gevonden.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
