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
    <section className="wrap" style={{ paddingBottom: 96 }} id="nieuwsbrief">
      <div style={{ background: 'var(--brown)', color: 'var(--cream)', borderRadius: 28, padding: 'clamp(28px, 6vw, 52px) clamp(22px, 5vw, 44px)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 36 }}>
        <div style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="h2" style={{ color: 'var(--cream)' }}>{state.status === 'done' ? 'Plop! Proost!' : title}</h2>
          <p className="lead" style={{ color: '#E4D8C6' }}>
            {state.status === 'done'
              ? state.code ? `Je code is ${state.code}. We hebben hem ook naar je gemaild.` : 'Bedankt! Je hoort als eerste van ons.'
              : text}
          </p>
        </div>
        {state.status !== 'done' ? (
          <form onSubmit={submit} style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <label htmlFor="nl-email" className="sr-only">Je e-mailadres</label>
            <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Je e-mailadres"
              className="input" style={{ flex: '1 1 220px', borderRadius: 999, border: 0, background: 'var(--cream)', minHeight: 50 }} />
            <button className="btn btn-accent" disabled={state.status === 'busy'}>Stuur mijn code</button>
            {state.error ? <p className="error" style={{ color: '#FFD3D3', flexBasis: '100%' }}>{state.error}</p> : null}
          </form>
        ) : null}
      </div>
    </section>
  );
}
