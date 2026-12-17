'use client';
import { useEffect } from 'react';

// Main buttons lean a little towards the mouse as it comes near, like a magnet.
// Only with a real mouse; touch screens and reduced motion get still buttons.
export default function Magnetic() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0; let last = null; const moved = new Set();
    const run = () => {
      raf = 0;
      const p = last; if (!p) return;
      document.querySelectorAll('.btn-primary, .btn-lg, .ps-btn').forEach((b) => {
        const r = b.getBoundingClientRect();
        if (!r.width) return;
        const cx = r.left + r.width / 2; const cy = r.top + r.height / 2;
        const dx = p.x - cx; const dy = p.y - cy;
        const reach = Math.max(r.width, r.height) / 2 + 60;
        const d = Math.hypot(dx, dy);
        if (d < reach) {
          const k = 1 - d / reach;
          b.style.translate = `${dx * 0.18 * k}px ${dy * 0.28 * k}px`;
          moved.add(b);
        } else if (moved.has(b)) { b.style.translate = ''; moved.delete(b); }
      });
    };
    const onMove = (e) => { last = { x: e.clientX, y: e.clientY }; if (!raf) raf = requestAnimationFrame(run); };
    const onLeave = () => { moved.forEach((b) => { b.style.translate = ''; }); moved.clear(); last = null; };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => { window.removeEventListener('pointermove', onMove); document.removeEventListener('mouseleave', onLeave); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
