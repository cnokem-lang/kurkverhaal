'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart, euro } from '@/lib/cart-client';

export default function CheckoutForm({ countries }) {
  const { items, ready } = useCart();
  const [f, setF] = useState({ email: '', firstName: '', lastName: '', postcode: '', houseNumber: '', street: '', city: '', phone: '', country: 'NL', code: '', isGift: false, giftNote: '', marketingOptIn: false, acceptCustom: false });
  const [totals, setTotals] = useState(null);
  const [codeMsg, setCodeMsg] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const personalised = items.some((i) => i.design?.text || i.design?.logo);

  async function price(code) {
    const r = await fetch('/api/price', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items, country: f.country, code, email: f.email }) });
    return r.json();
  }

  useEffect(() => {
    if (!items.length) return;
    price(appliedCode).then((d) => { if (!d.error) setTotals(d); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, f.country, appliedCode]);

  // Fill street and city from postcode + house number (Netherlands).
  useEffect(() => {
    if (f.country !== 'NL' || !/^\d{4}\s?[A-Za-z]{2}$/.test(f.postcode) || !/\d/.test(f.houseNumber)) return;
    const t = setTimeout(async () => {
      const r = await fetch(`/api/postcode?postcode=${encodeURIComponent(f.postcode)}&nr=${encodeURIComponent(f.houseNumber)}`);
      const d = await r.json().catch(() => ({}));
      if (d.street) setF((s) => ({ ...s, street: d.street, city: d.city }));
    }, 350);
    return () => clearTimeout(t);
  }, [f.postcode, f.houseNumber, f.country]);

  async function applyCode() {
    setCodeMsg('');
    const d = await price(f.code);
    if (d.error) return setCodeMsg(d.error);
    setAppliedCode(d.code);
    setTotals(d);
    setCodeMsg(`Code ${d.code} toegepast.`);
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (personalised && !f.acceptCustom) return setError('Bevestig dat je je ontwerp hebt gecontroleerd.');
    setBusy(true);
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map(({ variantId, quantity, giftWrap, design }) => ({ variantId, quantity, giftWrap, design })),
        email: f.email,
        address: { firstName: f.firstName, lastName: f.lastName, street: f.street, houseNumber: f.houseNumber, postcode: f.postcode, city: f.city, phone: f.phone },
        country: f.country,
        code: appliedCode || undefined,
        isGift: f.isGift,
        giftNote: f.giftNote,
        marketingOptIn: f.marketingOptIn,
        anniversaryOptIn: items.some((i) => i.anniversaryReminder),
        acceptCustom: personalised ? f.acceptCustom : true,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.checkoutUrl) {
      setBusy(false);
      return setError(data.error || 'Er ging iets mis. Probeer het opnieuw.');
    }
    window.location.href = data.checkoutUrl; // Mollie: iDEAL, Bancontact, kaart, Apple Pay, Google Pay, Klarna
  }

  if (!ready) return <div className="wrap section" />;
  if (!items.length) {
    return (
      <div className="wrap section"><h1 className="h2">Je winkelmand is leeg</h1>
        <Link href="/kurkenbox/kurkenbox" className="btn btn-primary" style={{ marginTop: 20 }}>Ontwerp jouw box</Link></div>
    );
  }

  return (
    <form onSubmit={submit} className="wrap" style={{ paddingTop: 32, paddingBottom: 96, display: 'flex', flexWrap: 'wrap', gap: 40, alignItems: 'flex-start' }}>
      <div style={{ flex: '1 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <h1 style={{ fontSize: 'clamp(30px, 7vw, 40px)' }}>Afrekenen</h1>
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ fontSize: 22 }}>Contact</h2>
          <div className="field"><label htmlFor="co-email">E-mailadres</label><input id="co-email" type="email" required autoComplete="email" className="input" value={f.email} onChange={set('email')} /></div>
          <label className="check"><input type="checkbox" checked={f.marketingOptIn} onChange={set('marketingOptIn')} />Ja, stuur me nieuws en aanbiedingen</label>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ fontSize: 22 }}>Bezorgadres</h2>
          {countries.length > 1 ? (
            <div className="field"><label htmlFor="co-country">Land</label>
              <select id="co-country" className="input" value={f.country} onChange={set('country')}>{countries.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}</select></div>
          ) : null}
          <div className="grid-2">
            <div className="field"><label htmlFor="co-fn">Voornaam</label><input id="co-fn" required autoComplete="given-name" className="input" value={f.firstName} onChange={set('firstName')} /></div>
            <div className="field"><label htmlFor="co-ln">Achternaam</label><input id="co-ln" required autoComplete="family-name" className="input" value={f.lastName} onChange={set('lastName')} /></div>
            <div className="field"><label htmlFor="co-pc">Postcode</label><input id="co-pc" required autoComplete="postal-code" className="input" value={f.postcode} onChange={set('postcode')} /></div>
            <div className="field"><label htmlFor="co-hn">Huisnummer</label><input id="co-hn" required className="input" value={f.houseNumber} onChange={set('houseNumber')} /></div>
            <div className="field"><label htmlFor="co-st">Straat</label><input id="co-st" required autoComplete="address-line1" className="input" value={f.street} onChange={set('street')} /></div>
            <div className="field"><label htmlFor="co-city">Plaats</label><input id="co-city" required autoComplete="address-level2" className="input" value={f.city} onChange={set('city')} /></div>
          </div>
          <label className="check"><input type="checkbox" checked={f.isGift} onChange={set('isGift')} />Dit is een cadeau, verstuur zonder prijs op de pakbon</label>
          {f.isGift ? <div className="field"><label htmlFor="co-note">Kaartje (optioneel)</label><textarea id="co-note" maxLength={300} className="input" rows={3} value={f.giftNote} onChange={set('giftNote')} /></div> : null}
        </section>

        {personalised ? (
          <label className="check"><input type="checkbox" checked={f.acceptCustom} onChange={set('acceptCustom')} />Ik heb mijn ontwerp gecontroleerd. Een gepersonaliseerde box kan niet worden geretourneerd.</label>
        ) : null}
        {error ? <p className="error" role="alert">{error}</p> : null}
        <button className="btn btn-primary btn-block" disabled={busy} style={{ fontSize: 18, minHeight: 56 }}>
          {busy ? 'Even geduld…' : `Betalen${totals ? ` · ${euro(totals.total)}` : ''}`}
        </button>
        <p className="small muted" style={{ textAlign: 'center' }}>Je betaalt veilig via Mollie met iDEAL, Bancontact, kaart, Apple Pay, Google Pay of Klarna.</p>
      </div>

      <aside className="card" style={{ flex: '1 1 300px', minWidth: 0, padding: 'clamp(20px, 5vw, 26px)', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ fontSize: 22 }}>Je bestelling</h2>
        {items.map((i) => (
          <div key={i.key} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 15 }}>
            <span>{i.quantity || 1} × Kurkenbox {i.variantName}{i.design?.text ? `, "${i.design.text}"` : ''}</span><span>{euro(i.priceCents * (i.quantity || 1))}</span>
          </div>
        ))}
        <div className="field">
          <label htmlFor="co-code">Kortingscode</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input id="co-code" className="input" value={f.code} onChange={set('code')} style={{ flex: 1 }} />
            <button type="button" className="btn btn-ghost" style={{ minHeight: 46, padding: '0 16px', borderRadius: 12 }} onClick={applyCode}>Toepassen</button>
          </div>
          {codeMsg ? <p className="small" role="status">{codeMsg}</p> : null}
        </div>
        {totals?.discount ? <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Korting</span><span>- {euro(totals.discount)}</span></div> : null}
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Verzending</span><span style={{ fontWeight: 700 }}>{totals ? (totals.shipping ? euro(totals.shipping) : 'Gratis') : '…'}</span></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 19, fontWeight: 800, color: 'var(--green)', borderTop: '1px solid #D8C7AC', paddingTop: 14 }}>
          <span>Totaal</span><span>{totals ? euro(totals.total) : '…'}</span>
        </div>
        <p className="small muted">Inclusief 21% btw · levering [levertijd]</p>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: 'var(--green)', borderTop: '1px solid #D8C7AC', paddingTop: 14 }}>
          <li>✓ Met de hand gemaakt in Brabant</li>
          <li>✓ Beschadigd? Wij vervangen hem</li>
        </ul>
      </aside>
    </form>
  );
}
