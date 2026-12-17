'use client';
import { useEffect, useRef } from 'react';
import Cork from '@/components/Cork';

// A few corks lie spilled on the table under the hero text.
// Move the mouse close and they roll out of the way; tap one and it pops up and falls back.
const CORKS = [
  { seed: 11, kind: 'side', x: 0, y: 18, rot: -8, w: 64 },
  { seed: 23, kind: 'side', x: 58, y: 6, rot: 14, w: 60 },
  { seed: 31, kind: 'end', x: 118, y: 22, rot: 0, w: 30 },
  { seed: 47, kind: 'side', x: 150, y: 10, rot: -24, w: 62 },
  { seed: 52, kind: 'side', x: 214, y: 24, rot: 6, w: 58 },
  { seed: 68, kind: 'end', x: 272, y: 8, rot: 0, w: 28 },
  { seed: 74, kind: 'side', x: 306, y: 20, rot: 32, w: 60 },
];

export default function HeroCorks() {
  const root = useRef(null);
  const els = useRef([]);
  const state = useRef(CORKS.map(() => ({ x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0 })));
  const pointer = useRef(null);
  const raf = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const step = () => {
      raf.current = 0;
      let moving = false;
      const box = root.current?.getBoundingClientRect();
      state.current.forEach((s, i) => {
        const c = CORKS[i];
        let fx = -s.x * 0.06; let fy = -s.y * 0.08; let fa = -s.a * 0.05;
        if (pointer.current && box) {
          const cx = box.left + c.x + c.w / 2 + s.x; const cy = box.top + c.y + 12 + s.y;
          const dx = cx - pointer.current.x; const dy = cy - pointer.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 0.1) {
            const k = (110 - dist) / 110;
            fx += (dx / dist) * k * 3.2; fy += (dy / dist) * k * 1.6 - k * 0.4; fa += (dx / dist) * k * 4;
          }
        }
        s.vx = (s.vx + fx) * 0.84; s.vy = (s.vy + fy) * 0.84; s.va = (s.va + fa) * 0.86;
        s.x += s.vx; s.y += s.vy; s.a += s.va;
        if (Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.va) > 0.02 || Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.a) > 0.2) moving = true;
        const el = els.current[i];
        if (el) el.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${c.rot + s.a}deg)`;
      });
      if (moving || pointer.current) raf.current = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf.current) raf.current = requestAnimationFrame(step); };
    const hero = root.current?.closest('.hero2');
    const onMove = (e) => { pointer.current = { x: e.clientX, y: e.clientY }; wake(); };
    const onLeave = () => { pointer.current = null; wake(); };
    hero?.addEventListener('pointermove', onMove);
    hero?.addEventListener('pointerleave', onLeave);
    root.current.wake = wake;
    return () => { hero?.removeEventListener('pointermove', onMove); hero?.removeEventListener('pointerleave', onLeave); cancelAnimationFrame(raf.current); };
  }, []);

  const pop = (i) => {
    const s = state.current[i];
    s.vy = -14 - Math.random() * 4; s.va = (Math.random() > 0.5 ? 1 : -1) * (18 + Math.random() * 10); s.vx = (Math.random() - 0.5) * 6;
    root.current?.wake?.();
  };

  return (
    <div className="hcorks" ref={root} aria-hidden="true">
      {CORKS.map((c, i) => (
        <span key={c.seed} ref={(el) => { els.current[i] = el; }} className="hcork" onPointerDown={() => pop(i)}
          style={{ left: c.x, top: c.y, width: c.w, transform: `rotate(${c.rot}deg)` }}>
          <Cork seed={c.seed} kind={c.kind} />
        </span>
      ))}
    </div>
  );
}
