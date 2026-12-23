'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Three gentle pop-ups, each switchable in Admin > Verzending en instellingen:
//   welcome  a code for the first box, after the visitor has scrolled part of the page
//   quiz     "who is it for?" buttons on the collection page
//   helper   a tip on the product page when nothing has been typed yet
// Rules: never in the cart or checkout, at most one of welcome/quiz per visit,
// a closed pop-up stays away for 7 days, and nobody who subscribed sees the welcome again.

const WEEK = 7 * 24 * 3600 * 1000;
const NO_POPUPS = ['/winkelmand', '/afrekenen', '/bedankt', '/admin'];

const store = {
  get(k, session) { try { return (session ? sessionStorage : localStorage).getItem(k); } catch { return null; } },
  set(k, v, session) { try { (session ? sessionStorage : localStorage).setItem(k, v); } catch { /* storage unavailable */ } },
};
const restedFor = (k) => { const t = Number(store.get(k)); return !t || Date.now() - t > WEEK; };

function Close({ onClick }) {
  return (
    <button type="button" className="pop-x" onClick={onClick} aria-label="Sluiten">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 3l10 10M13 3L3 13" /></svg>
    </button>
  );
}

export default function Popups({ config = {}, occasions = [] }) {
  const path = usePathname() || '/';
  const [open, setOpen] = useState(null); // 'quiz' | 'helper' | null
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ status: 'idle' });
  const firstField = useRef(null);

  const blocked = NO_POPUPS.some((p) => path.startsWith(p));
  const isProduct = path.startsWith('/kurkenbox/');
  const isCollection = path === '/kurkenboxen';

  // "Who is it for?" on the collection page, after a short look around
  useEffect(() => {
    const q = config.quiz;
    if (!isCollection || !q?.enabled || !occasions.length) return undefined;
    if (store.get('kv_pop_used', true) || !restedFor('kv_pop_quiz')) return undefined;
    if (new URLSearchParams(window.location.search).get('gelegenheid')) return undefined;
    const id = setTimeout(() => { store.set('kv_pop_used', '1', true); setOpen('quiz'); }, 6000);
    return () => clearTimeout(id);
  }, [path, isCollection, config.quiz, occasions.length]);

  // Product page tip when nothing has been typed after a while
  useEffect(() => {
    const h = config.helper;
    if (!isProduct || !h?.enabled || store.get('kv_pop_helper', true)) return undefined;
    const id = setTimeout(() => {
      const input = document.getElementById('cfg-text');
      if (input && !input.value) { store.set('kv_pop_helper', '1', true); setOpen('helper'); }
    }, (h.seconds || 25) * 1000);
    const typed = (e) => { if (e.target?.id === 'cfg-text') clearTimeout(id); };
    document.addEventListener('input', typed);
    return () => { clearTimeout(id); document.removeEventListener('input', typed); };
  }, [path, isProduct, config.helper]);

  // Close on route change and on Escape
  useEffect(() => { setOpen(null); }, [path]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') dismiss(); };
    window.addEventListener('keydown', onKey);
    if (open === 'welcome') setTimeout(() => firstField.current?.focus({ preventScroll: true }), 450);
    return () => window.removeEventListener('keydown', onKey);
  });

  function dismiss() {
    if (open === 'welcome' && state.status !== 'done') store.set('kv_pop_welcome', String(Date.now()));
    if (open === 'quiz') store.set('kv_pop_quiz', String(Date.now()));
    setOpen(null);
  }

  async function subscribe(e) {
    e.preventDefault();
    setState({ status: 'busy' });
    const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, source: 'popup' }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setState({ status: 'idle', error: data.error || 'Inschrijven lukt nu niet. Probeer het later nog eens.' });
    store.set('kv_subscribed', '1');
    setState({ status: 'done', code: data.code });
  }

  function tryIt() {
    const input = document.getElementById('cfg-text');
    setOpen(null);
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => input.focus({ preventScroll: true }), 400);
    }
  }

  if (!open) return null;

  if (open === 'helper') {
    return (
      <div className="pop pop-tip" role="status">
        <Close onClick={dismiss} />
        <p className="pop-tip-title">Zie hem meteen voor je</p>
        <p>Typ jullie namen of een tekst, dan zie je direct hoe jullie box eruitziet.</p>
        <button type="button" className="btn btn-primary btn-sm" onClick={tryIt}><span>Probeer het</span></button>
      </div>
    );
  }

  if (open === 'quiz') {
    return (
      <div className="pop" role="dialog" aria-labelledby="pop-quiz-title">
        <Close onClick={dismiss} />
        <h2 id="pop-quiz-title" className="pop-title">{config.quiz?.title || 'Voor wie is de box?'}</h2>
        <p>Kies een gelegenheid, dan laten we de passende ontwerpen zien.</p>
        <div className="pop-chips">
          {occasions.map((o) => (
            <Link key={o.slug} href={`/kurkenboxen?gelegenheid=${o.slug}`} className="chip" onClick={() => setOpen(null)}>{o.name}</Link>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
