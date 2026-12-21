'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// Hero where visitors start their own box straight away: they type their names and date,
// see them appear on the box, and carry them into the designer.
export default function HeroDesigner({ title, subtitle, fromPrice }) {
  const router = useRouter();
  const [text, setText] = useState('');
  const [date, setDate] = useState('');
  const shownText = text.trim() || 'Sanne & Daan';
  const shownDate = text.trim() ? date.trim() : (date.trim() || '14 · 06 · 2025');

  const go = (e) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (text.trim()) q.set('tekst', text.trim());
    if (date.trim()) q.set('datum', date.trim());
    router.push(`/kurkenbox/kurkenbox${q.toString() ? `?${q}` : ''}`);
  };

  return (
    <section className="hero3">
      <div className="hero3-copy">
        <p className="hero3-eyebrow">Handgemaakt in Brabant</p>
        <h1 className="hero3-title">{title}</h1>
        <p className="hero3-sub">{subtitle}</p>
        <form className="hero3-form" onSubmit={go}>
          <label className="hero3-field">
            <span>Namen of tekst</span>
            <input value={text} onChange={(e) => setText(e.target.value.slice(0, 60))} placeholder="Sanne & Daan" autoComplete="off" />
          </label>
          <label className="hero3-field">
            <span>Datum (optioneel)</span>
            <input value={date} onChange={(e) => setDate(e.target.value.slice(0, 30))} placeholder="14 · 06 · 2025" autoComplete="off" />
          </label>
          <button type="submit" className="btn btn-primary hero3-cta">
            <span>Ontwerp je box</span>
            <span className="hero3-cta-price">vanaf {fromPrice} <span aria-hidden="true">→</span></span>
          </button>
        </form>
        <Link href="/kurkenboxen" className="tlink hero3-all">Bekijk alle ontwerpen</Link>
      </div>
      <div className="hero3-media">
        <img src="/photos/box-leeg.jpg" alt="Houten kurkenbox met kurken in een lichte woonkamer, met jullie namen erop" fetchPriority="high" />
        <div className="hero3-print" aria-live="polite">
          <p className="hero3-print-main">{shownText}</p>
          {shownDate ? <p className="hero3-print-sub">{shownDate}</p> : null}
        </div>
      </div>
    </section>
  );
}
