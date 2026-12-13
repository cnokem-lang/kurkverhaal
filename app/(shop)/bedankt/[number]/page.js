import Link from 'next/link';
import { notFound } from 'next/navigation';
import { one } from '@/lib/db';
import { orderToken, syncPayment } from '@/lib/orders';
import { euro, siteUrl } from '@/lib/site';
import ClearCart from './ClearCart';

export const metadata = { title: 'Bedankt voor je bestelling', robots: { index: false } };

export default async function ThanksPage({ params, searchParams }) {
  const { number } = await params;
  const { t } = await searchParams;
  let order = await one(`SELECT * FROM orders WHERE number = $1`, [number]);
  if (!order || t !== orderToken(order)) notFound();

  // The webhook can be a few seconds behind the redirect; check Mollie once more.
  if (order.status === 'pending_payment' && order.mollie_payment_id) {
    await syncPayment(order.mollie_payment_id).catch(() => {});
    order = await one(`SELECT * FROM orders WHERE id = $1`, [order.id]);
  }
  const paid = !['pending_payment', 'cancelled'].includes(order.status);
  const share = encodeURIComponent(`Kijk, onze eigen kurkenbox van Kurkverhaal! ${siteUrl()}`);

  if (!paid) {
    return (
      <div className="wrap section" style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
        <h1 className="h2">{order.status === 'cancelled' ? 'Je betaling is niet gelukt' : 'We wachten nog op je betaling'}</h1>
        <p className="lead">Je ontwerp staat nog in je winkelmand. Probeer het opnieuw of kies een andere betaalmethode.</p>
        <Link href="/afrekenen" className="btn btn-primary">Opnieuw betalen</Link>
      </div>
    );
  }

  const steps = [
    ['1. Ontvangen', 'Betaald'],
    ['2. In de werkplaats', 'Met de hand gebeitst'],
    ['3. Verzonden', 'Met track-and-trace'],
    ['4. Aan de muur', 'Proost!'],
  ];
  const doneIdx = { paid: 0, in_production: 1, shipped: 2, completed: 3 }[order.status] ?? 0;

  return (
    <div style={{ maxWidth: 1080, margin: '0 auto', padding: '48px 18px 96px', display: 'flex', flexDirection: 'column', gap: 32 }}>
      <ClearCart />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--blue-ink)' }}>Bestelling {order.number} · {euro(order.total_cents)}</p>
        <h1 style={{ fontSize: 'clamp(40px, 6vw, 60px)' }}>Proost! Je box komt eraan.</h1>
        <p className="lead" style={{ maxWidth: 640 }}>We hebben je bestelling ontvangen en een bevestiging met factuur gestuurd naar {order.email}.</p>
      </div>

      <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        {steps.map(([a, b], i) => (
          <li key={a} style={{ background: i <= doneIdx ? 'var(--green)' : 'var(--cream)', color: i <= doneIdx ? 'var(--cream)' : 'var(--green)', borderRadius: 16, padding: 18 }}>
            <p style={{ fontWeight: 700 }}>{a}</p><p className="small" style={{ marginTop: 4, opacity: 0.85 }}>{b}</p>
          </li>
        ))}
      </ol>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        <div style={{ background: 'var(--blue)', borderRadius: 24, padding: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: 26, color: 'var(--green-deep)' }}>Laat het zien</h2>
          <p style={{ color: 'var(--green)', lineHeight: 1.55 }}>Deel Kurkverhaal met vrienden die ook een fles open hebben staan.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <a className="btn" style={{ background: '#fff', color: 'var(--green-deep)', minHeight: 44, fontSize: 14 }} href={`https://wa.me/?text=${share}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a className="btn" style={{ background: '#fff', color: 'var(--green-deep)', minHeight: 44, fontSize: 14 }} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(siteUrl())}`} target="_blank" rel="noopener noreferrer">Facebook</a>
            <a className="btn" style={{ background: '#fff', color: 'var(--green-deep)', minHeight: 44, fontSize: 14 }} href={`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(siteUrl())}`} target="_blank" rel="noopener noreferrer">Pinterest</a>
            <a className="btn" style={{ background: '#fff', color: 'var(--green-deep)', minHeight: 44, fontSize: 14 }} href={`mailto:?subject=Kurkverhaal&body=${share}`}>E-mail</a>
          </div>
        </div>
        <div className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: 26 }}>{order.anniversary_opt_in ? 'We herinneren je eraan' : 'Nooit meer een jubileum vergeten'}</h2>
          <p className="muted" style={{ lineHeight: 1.55 }}>
            {order.anniversary_opt_in
              ? `Elk jaar sturen we je een week voor ${new Date(order.anniversary_date).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })} een seintje, met een cadeautip.`
              : 'Zet een datum op je volgende box en vink de herinnering aan. Dan sturen we je elk jaar een seintje.'}
          </p>
        </div>
      </div>

      <div style={{ background: 'var(--green)', color: 'var(--cream)', borderRadius: 24, padding: 28, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 18 }}>
        <div style={{ flex: '1 1 360px', minWidth: 0 }}>
          <h2 style={{ fontSize: 26, color: 'var(--cream)' }}>Nog iemand blij maken?</h2>
          <p style={{ marginTop: 6, color: '#E4D8C6' }}>In je bevestigingsmail staat een code voor korting op een tweede box. Hij is maar kort geldig.</p>
        </div>
        <Link href="/kurkenbox/kurkenbox" className="btn btn-accent">Ontwerp nog een box</Link>
      </div>
    </div>
  );
}
