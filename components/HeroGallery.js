'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

// Scroll-driven gallery: the photos travel along a semicircular arc AROUND the
// title, like a carousel orbiting the text, so they never cover it.
// Respects "reduce motion" (static arc, no scroll stage).
export default function HeroGallery({ hero, frames, fromPrice }) {
  const ref = useRef(null);
  const [p, setP] = useState(0);
  const [size, setSize] = useState({ w: 1280, h: 800 });
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      setSize({ w: window.innerWidth, h: window.innerHeight });
      const r = el.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      setP(Math.min(1, Math.max(0, -r.top / span)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const progress = reduced ? 0.3 : p;
  // Ellipse the frames travel on, sized so it clears the title on any screen.
  const mobile = size.w <= 720;
  const Rx = mobile ? size.w * 0.36 : Math.max(250, Math.min(size.w * 0.42, 580));
  const Ry = mobile ? Math.min(size.h * 0.17, 150) : Math.max(160, Math.min(size.h * 0.3, 300));

  return (
    <section className="hero" ref={ref} aria-label="Introductie">
      <div className="hero-stage">
        <div className="hero-anchor" aria-hidden="true">
          {frames.map((f, i) => {
            // Each frame enters at the right horizon, arcs over the title and
            // leaves at the left horizon as you scroll.
            const a = 24 + i * 34 - progress * 170;
            const rad = (a * Math.PI) / 180;
            const x = Rx * Math.cos(rad);
            const y = -Ry * Math.sin(rad);
            const lift = Math.max(0, Math.sin(rad));
            const o = Math.max(0, Math.min((a + 10) / 25, (190 - a) / 25, 1));
            const light = ['#F2E8DA', '#BBD7EC', '#D9B98A'].includes(f.color);
            return (
              <div key={i} className="hero-frame"
                style={{
                  transform: `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${((90 - a) / 6).toFixed(2)}deg) scale(${(0.82 + 0.22 * lift).toFixed(3)})`,
                  opacity: o.toFixed(3),
                  zIndex: 10 + Math.round(10 * lift),
                  background: f.color || '#5A3A24',
                  color: light ? '#1F3A2C' : '#F2E8DA',
                }}>
                {f.src ? <img src={f.src} alt="" loading={i < 4 ? 'eager' : 'lazy'} /> : f.label}
              </div>
            );
          })}
        </div>
        <h1 className="hero-title">
          {hero.title.split(' ').length > 2 ? (
            <>{hero.title.split(' ').slice(0, 2).join(' ')}<br />{hero.title.split(' ').slice(2).join(' ')}</>
          ) : hero.title}
        </h1>
        <div className="hero-foot">
          <p className="lead" style={{ maxWidth: 560 }}>{hero.subtitle}</p>
          <Link href="/kurkenbox/kurkenbox" className="btn btn-accent" style={{ fontSize: 17, padding: '16px 30px' }}>
            {hero.button} · vanaf {fromPrice}
          </Link>
          <p className="small" style={{ color: '#A9B8AE' }}>{hero.microcopy}</p>
        </div>
      </div>
    </section>
  );
}
