'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

// Calm crossfade of lifestyle photos in the hero. Each slide links to its occasion.
// Stops on hover or focus, and stays on the first photo for people who prefer less motion.
export default function HeroSlides({ slides }) {
  const [active, setActive] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    if (slides.length < 2) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => {
      if (!paused.current && !document.hidden) setActive((a) => (a + 1) % slides.length);
    }, 5200);
    return () => clearInterval(id);
  }, [slides.length]);

  const hold = (v) => () => { paused.current = v; };

  return (
    <div className="hs" onMouseEnter={hold(true)} onMouseLeave={hold(false)} onFocus={hold(true)} onBlur={hold(false)}>
      {slides.map((s, i) => (
        <img key={s.src} src={s.src} alt={s.alt} className="hs-img" data-on={i === active ? 'true' : 'false'}
          loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : undefined} aria-hidden={i !== active} />
      ))}
      <div className="hs-bar">
        <Link href={slides[active].href} className="hs-caption">{slides[active].label}</Link>
        <div className="hs-dots" role="tablist" aria-label="Foto’s">
          {slides.map((s, i) => (
            <button key={s.src} type="button" role="tab" aria-selected={i === active} aria-label={s.label}
              className="hs-dot" onClick={() => setActive(i)}>
              <span key={i === active ? `on-${active}` : 'off'} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
