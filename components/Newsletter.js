'use client';
import { useState } from 'react';

// "Trek de kurk eruit": a calm, opt-in welcome reveal. Everyone gets the same fixed code.
export default function Newsletter({ title, text }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ status: 'idle', code: null, error: '' });

  async function submit(e) {
    e.preventDefault();
    setState({ status: 'busy', code: null, error: '' });
    const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, source: 'reveal' }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setState({ status: 'idle', code: null, error: data.error || 'Er ging iets mis.' });
    setState({ status: 'done', code: data.code, error: '' });
  }

  return (
    <section className="nl" id="nieuwsbrief">
      <div className="wrap nl-in">
        <div className="nl-copy">
          <h2 className="h2">{state.status === 'done' ? 'Plop! Proost!' : title}</h2>
          <p>
            {state.status === 'done'
              ? state.code ? `Je code is ${state.code}. We hebben hem ook naar je gemaild.` : 'Bedankt! Je hoort als eerste van ons.'
              : text}
          </p>
        </div>
        {state.status !== 'done' ? (
          <form onSubmit={submit} className="nl-form">
            <label htmlFor="nl-email" className="sr-only">Je e-mailadres</label>
            <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Je e-mailadres" className="nl-input" />
            <button className="btn btn-light" disabled={state.status === 'busy'}><span>Stuur mijn code</span></button>
            {state.error ? <p className="error nl-error">{state.error}</p> : null}
          </form>
        ) : null}
      </div>
    </section>
  );
}
