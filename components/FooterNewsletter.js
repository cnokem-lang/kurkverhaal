'use client';
import { useState } from 'react';

export default function FooterNewsletter() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle');
  const submit = async (e) => {
    e.preventDefault();
    if (!email.includes('@')) { setState('error'); return; }
    setState('busy');
    try {
      const r = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, source: 'footer' }) });
      setState(r.ok ? 'done' : 'error');
      if (r.ok) { try { localStorage.setItem('kv_subscribed', '1'); } catch (x) { /* private mode */ } }
    } catch (x) { setState('error'); }
  };
  if (state === 'done') return <p className="fnl-done">Proost, je bent ingeschreven.</p>;
  return (
    <form className="fnl" onSubmit={submit} noValidate>
      <label className="sr-only" htmlFor="fnl-email">Je e-mailadres</label>
      <input id="fnl-email" type="email" placeholder="Je e-mailadres" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      <button type="submit" disabled={state === 'busy'}>Inschrijven <span aria-hidden="true">→</span></button>
      {state === 'error' ? <p className="fnl-err" role="alert">Vul een geldig e-mailadres in.</p> : null}
    </form>
  );
}
