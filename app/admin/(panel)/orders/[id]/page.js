import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { one, query } from '@/lib/db';
import { euro } from '@/lib/site';
import { STATUS_LABELS } from '@/lib/orders';
import { updateOrderStatus, saveOrderNote, refundAction } from '../../actions';

export default async function OrderDetail({ params }) {
  const admin = await requireAdmin('orders');
  const { id } = await params;
  if (id !== 'new' && !/^\d+$/.test(id)) notFound();
  const order = await one(`SELECT * FROM orders WHERE id = $1`, [Number(id)]);
  if (!order) notFound();
  const isProd = admin.role === 'production';
  if (isProd && !['paid', 'in_production', 'shipped'].includes(order.status)) notFound();
  const items = await query(`SELECT * FROM order_items WHERE order_id = $1 ORDER BY id`, [order.id]);
  const events = isProd ? [] : await query(
    `SELECT e.*, a.email AS admin_email FROM order_events e LEFT JOIN admin_users a ON a.id = e.admin_id WHERE order_id = $1 ORDER BY e.created_at DESC`, [order.id]);
  const a = order.shipping_address || {};
  const next = isProd ? ['in_production', 'shipped'] : Object.keys(STATUS_LABELS).filter((s) => s !== 'pending_payment' && s !== 'refunded');

  return (
    <>
      <p className="small"><Link href="/admin/orders">← Alle bestellingen</Link></p>
      <h1>{order.number} <span className={`badge ${order.status}`} style={{ fontSize: 14, verticalAlign: 'middle' }}>{STATUS_LABELS[order.status]}</span></h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        <div className="panel">
          <h2>Producten en printbestanden</h2>
          {items.map((i) => (
            <div key={i.id} style={{ borderBottom: '1px solid #F1E9DC', padding: '10px 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <b>{i.quantity} × {i.product_name} {i.variant_name}</b>
              {i.design?.text ? <span>Tekst: “{i.design.text}”</span> : null}
              {i.design?.date ? <span>Datum: {i.design.date}</span> : null}
              {i.design?.font ? <span>Lettertype: {i.design.font}</span> : null}
              {i.gift_wrap ? <span>Cadeauverpakking</span> : null}
              <div className="row" style={{ marginTop: 6 }}>
                {Object.keys(i.design || {}).length ? <a className="btn btn-primary btn-sm" href={`/api/admin/orders/${order.id}/print/${i.id}`}>Printbestand (SVG)</a> : null}
                {i.design?.logo ? <a className="btn btn-ghost btn-sm" href={i.design.logo} target="_blank" rel="noopener noreferrer">Origineel logo</a> : null}
              </div>
            </div>
          ))}
        </div>

        <div className="panel">
          <h2>Bezorging</h2>
          <p>{a.firstName} {a.lastName}<br />{a.street} {a.houseNumber}<br />{a.postcode} {a.city}<br />{order.country === 'BE' ? 'België' : 'Nederland'}</p>
          {order.is_gift ? <p style={{ marginTop: 8 }}><b>Cadeau</b>, zonder prijs op de pakbon.{order.gift_note ? <><br />Kaartje: “{order.gift_note}”</> : null}</p> : null}
          {order.tracking_code ? <p style={{ marginTop: 8 }}>Track-and-trace: {order.tracking_url ? <a href={order.tracking_url} target="_blank" rel="noopener noreferrer">{order.tracking_code}</a> : order.tracking_code}</p> : null}

          <form action={updateOrderStatus} style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input type="hidden" name="id" value={order.id} />
            <div className="field"><label htmlFor="st">Nieuwe status</label>
              <select id="st" name="status" className="input" defaultValue={order.status}>{next.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select></div>
            <div className="field"><label htmlFor="tc">Track-and-trace-code (bij verzonden)</label><input id="tc" name="tracking_code" className="input" defaultValue={order.tracking_code || ''} /></div>
            <div className="field"><label htmlFor="tu">Track-and-trace-link</label><input id="tu" name="tracking_url" type="url" className="input" defaultValue={order.tracking_url || ''} /></div>
            <p className="small muted">Bij “In productie” en “Verzonden” krijgt de klant automatisch een e-mail.</p>
            <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>Status opslaan</button>
          </form>
        </div>

        {!isProd ? (
          <div className="panel">
            <h2>Betaling en factuur</h2>
            <p>Klant: {order.email}</p>
            <p>Subtotaal {euro(order.subtotal_cents)}{order.discount_cents ? ` · korting ${euro(order.discount_cents)} (${order.discount_code})` : ''} · verzending {order.shipping_cents ? euro(order.shipping_cents) : 'gratis'}</p>
            <p><b>Totaal {euro(order.total_cents)}</b> (waarvan btw {euro(order.vat_cents)}) · {order.payment_method || 'Mollie'}</p>
            {order.refunded_cents ? <p>Terugbetaald: {euro(order.refunded_cents)}</p> : null}
            <a className="btn btn-ghost btn-sm" href={`/api/admin/orders/${order.id}/invoice`} style={{ marginTop: 12 }}>Factuur (PDF)</a>
            {order.paid_at && order.refunded_cents < order.total_cents ? (
              <form action={refundAction} className="row" style={{ marginTop: 16 }}>
                <input type="hidden" name="id" value={order.id} />
                <div className="field"><label htmlFor="amt">Terugbetalen (€)</label><input id="amt" name="amount" className="input" inputMode="decimal" defaultValue={((order.total_cents - order.refunded_cents) / 100).toFixed(2)} /></div>
                <button className="btn btn-danger btn-sm">Terugbetalen via Mollie</button>
              </form>
            ) : null}
          </div>
        ) : null}

        {!isProd ? (
          <div className="panel">
            <h2>Notitie en geschiedenis</h2>
            <form action={saveOrderNote} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input type="hidden" name="id" value={order.id} />
              <label htmlFor="note" className="sr-only">Interne notitie</label>
              <textarea id="note" name="note" rows={3} className="input" defaultValue={order.internal_note} placeholder="Alleen zichtbaar voor beheerders" />
              <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>Notitie opslaan</button>
            </form>
            <ul style={{ listStyle: 'none', padding: 0, marginTop: 16, fontSize: 14 }}>
              {events.map((e) => <li key={e.id} style={{ padding: '6px 0', borderBottom: '1px solid #F1E9DC' }}>{new Date(e.created_at).toLocaleString('nl-NL')} · {e.message}{e.admin_email ? ` (${e.admin_email})` : ''}</li>)}
            </ul>
          </div>
        ) : null}
      </div>
    </>
  );
}
