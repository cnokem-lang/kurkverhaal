'use client';
import { useEffect, useRef, useState } from 'react';

// Horizontal product rail with snap scrolling and previous/next buttons.
// Children are the product cards; on touch screens people simply swipe.
export default function ProductSlider({ children, label }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { el.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);

  const go = (dir) => {
    const el = track.current;
    const card = el.querySelector('.ps-item');
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className="ps">
      <div className="ps-nav">
        <button type="button" className="ps-btn" onClick={() => go(-1)} disabled={edge.start} aria-label="Vorige">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button type="button" className="ps-btn" onClick={() => go(1)} disabled={edge.end} aria-label="Volgende">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
      <div className="ps-track" ref={track} role="list" aria-label={label} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}
