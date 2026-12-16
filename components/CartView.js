'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart, euro } from '@/lib/cart-client';
import { SecureCheckout } from '@/components/PaymentIcons';
import CartThumb from '@/components/CartThumb';

export default function CartView({ secondBoxPercent }) {
  const { items, ready, setItems } = useCart();
  const [totals, setTotals] = useState(null);

  useEffect(() => {
    if (!items.length) return setTotals(null);
    fetch('/api/price', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items }) })
      .then((r) => r.json()).then((d) => setTotals(d.error ? null : d)).catch(() => setTotals(null));
  }, [items]);

  const remove = (key) => setItems(items.filter((i) => i.key !== key));
  const setQty = (key, q) => setItems(items.map((i) => (i.key === key ? { ...i, quantity: Math.max(1, Math.min(10, q)) } : i)));

  if (!ready) return <div className="wrap section" />;
  if (!items.length) {
    return (
      <div className="wrap section" style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
        <h1 className="h2">Je winkelmand is leeg</h1>
        <p className="lead">Ontwerp je eigen kurkenbox en zie hem live voor je.</p>
        <Link href="/kurkenbox/kurkenbox" className="btn btn-primary">Ontwerp jouw box</Link>
      </div>
    );
  }

  return (
    <div className="wrap" style={{ paddingTop: 32, paddingBottom: 96, display: 'flex', flexWrap: 'wrap', gap: 40, alignItems: 'flex-start' }}>
      <div style={{ flex: '1 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <h1 style={{ fontSize: 'clamp(30px, 7vw, 40px)' }}>Jouw winkelmand</h1>
        {items.map((i) => (
          <div key={i.key} style={{ background: '#fff', borderRadius: 20, padding: 20, display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
            {i.slug ? (
              <Link href={`/kurkenbox/${i.slug}`} aria-label={`${i.productName || 'Kurkenbox'} bekijken`}><CartThumb item={i} className="cthumb--cart" /></Link>
            ) : <CartThumb item={i} className="cthumb--cart" />}
            <div style={{ flex: '1 1 200px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <p style={{ fontWeight: 700, fontSize: 17, color: 'var(--green)' }}>Kurkenbox {i.variantName}</p>
              {i.design?.text || i.design?.date ? <p className="small muted">{[i.design.text && `"${i.design.text}"`, i.design.date].filter(Boolean).join(' · ')}</p> : null}
              {i.design?.logo ? <p className="small muted">Met eigen logo</p> : null}
              {i.giftWrap ? <p className="small muted">Cadeauverpakking</p> : null}
              <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 6 }}>
                <label className="small muted" htmlFor={`q-${i.key}`}>Aantal</label>
                <input id={`q-${i.key}`} type="number" min={1} max={10} value={i.quantity || 1} onChange={(e) => setQty(i.key, parseInt(e.target.value, 10) || 1)} className="input" style={{ width: 72, minHeight: 40, padding: '6px 10px' }} />
                <button type="button" onClick={() => remove(i.key)} style={{ background: 'none', border: 0, color: 'var(--green)', textDecoration: 'underline', cursor: 'pointer', minHeight: 44 }}>Verwijderen</button>
              </div>
            </div>
            <p style={{ fontWeight: 700, fontSize: 17, color: 'var(--green)' }}>{euro(i.priceCents * (i.quantity || 1))}</p>
          </div>
        ))}

        {secondBoxPercent ? (
          <div style={{ background: 'var(--blue)', borderRadius: 20, padding: 22, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div style={{ flex: '1 1 300px', minWidth: 0 }}>
              <p style={{ fontWeight: 700, fontSize: 17, color: 'var(--green-deep)' }}>Nog een box voor iemand anders?</p>
              <p style={{ marginTop: 4, color: 'var(--green)' }}>Na je bestelling krijg je {secondBoxPercent}% korting op een tweede box. Perfect voor ouders, vrienden of het bruidspaar.</p>
            </div>
            <Link href="/kurkenbox/kurkenbox" className="btn" style={{ background: 'var(--green-deep)', color: 'var(--cream)' }}>Ontwerp nog een box</Link>
          </div>
        ) : null}
      </div>

      <aside className="card" style={{ flex: '1 1 300px', minWidth: 0, padding: 'clamp(20px, 5vw, 26px)', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ fontSize: 24 }}>Overzicht</h2>
        <Row label="Subtotaal" value={totals ? euro(totals.subtotal) : '…'} />
        <Row label="Verzending (Nederland)" value={totals ? (totals.shipping ? euro(totals.shipping) : 'Gratis') : '…'} strong />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 19, fontWeight: 800, color: 'var(--green)', borderTop: '1px solid #D8C7AC', paddingTop: 14 }}>
          <span>Totaal</span><span>{totals ? euro(totals.total) : '…'}</span>
        </div>
        <p className="small muted">Inclusief 21% btw. Kortingscode vul je in bij afrekenen.</p>
        <Link href="/afrekenen" className="btn btn-primary btn-block" style={{ fontSize: 17 }}>Veilig afrekenen</Link>
        <SecureCheckout />
      </aside>
    </div>
  );
}

function Row({ label, value, strong }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
      <span>{label}</span><span style={strong ? { fontWeight: 700, color: 'var(--green)' } : undefined}>{value}</span>
    </div>
  );
}
