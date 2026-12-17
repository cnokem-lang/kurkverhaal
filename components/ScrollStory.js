'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import BoxFront from '@/components/BoxFront';

// A short story told while you scroll: every moment drops corks into the box,
// until it is full at the end. The box stays in view while the moments change.
const MOMENTS = [
  { title: 'De eerste fles', text: 'Een kleine fles op een gewone avond. Je bewaart de kurk, zonder te weten waarom.' },
  { title: 'Het aanzoek', text: 'Die ene fles die je nooit vergeet. De kurk gaat erbij.' },
  { title: 'Jullie trouwdag', text: 'Vrienden en familie proosten mee. De box vult zich in één avond.' },
  { title: 'Elk jaar weer', text: 'Jubilea, verjaardagen, gewone vrijdagen. Elke kurk een moment.' },
  { title: 'Elke kurk een verhaal', text: 'Eén box met jullie namen erop, en alles wat jullie samen gevierd hebben erin.' },
];
const FULL = 15;

export default function ScrollStory() {
  const ref = useRef(null);
  const [p, setP] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setStill(true); return undefined; }
    let raf = 0;
    const measure = () => {
      raf = 0;
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setP(Math.max(0, Math.min(1, -r.top / (total || 1))));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);

  if (still) {
    return (
      <section className="story3 story3--still" aria-label="Elke kurk een verhaal">
        <div className="wrap story3-still">
          <BoxFront corks={FULL} big drop={false} className="story3-box" />
          <ol className="story3-list">{MOMENTS.map((m) => <li key={m.title}><h3>{m.title}</h3><p>{m.text}</p></li>)}</ol>
        </div>
      </section>
    );
  }

  const step = Math.min(MOMENTS.length - 1, Math.floor(p * MOMENTS.length * 0.999));
  const corks = Math.round(Math.min(1, p / 0.92) * FULL);
  const m = MOMENTS[step];
  return (
    <section ref={ref} className="story3" aria-label="Elke kurk een verhaal">
      <div className="story3-stage">
        <div className="wrap story3-grid">
          <div className="story3-copy">
            <p className="story3-count" aria-hidden="true">{String(corks).padStart(2, '0')} <span>kurken</span></p>
            <div className="story3-moment" key={step} aria-live="polite">
              <h2>{m.title}</h2>
              <p>{m.text}</p>
            </div>
            <div className={`story3-cta${step === MOMENTS.length - 1 ? ' is-on' : ''}`}>
              <Link href="/kurkenbox/kurkenbox" className="btn btn-primary btn-lg"><span>Begin jullie box</span></Link>
            </div>
            <div className="story3-dots" aria-hidden="true">
              {MOMENTS.map((x, i) => <span key={x.title} className={i <= step ? 'is-on' : ''} />)}
            </div>
          </div>
          <BoxFront corks={corks} big className="story3-box" />
        </div>
      </div>
    </section>
  );
}
