'use client';
import { useEffect, useRef, useState } from 'react';
import BoxFront from '@/components/BoxFront';

// The customer's box in 3D: drag to turn it, let corks fall in.
// Built from six CSS faces, so it stays light and sharp on any screen.
export default function Box3D({ text, date, font, logo, startCorks = 14 }) {
  const wrap = useRef(null);
  const box = useRef(null);
  const st = useRef({ ry: -24, rx: -8, vy: 0, vx: 0, drag: false, lx: 0, ly: 0, idle: true, t: 0 });
  const [corks, setCorks] = useState(startCorks);
  const [size, setSize] = useState({ w: 300 });

  useEffect(() => {
    const el = wrap.current; if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.min(e.contentRect.width * 0.62, e.contentRect.height * 0.62 * 0.75);
      setSize({ w: Math.round(w) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const s = st.current;
    const apply = () => { if (box.current) box.current.style.transform = `rotateX(${s.rx}deg) rotateY(${s.ry}deg)`; };
    const tick = () => {
      if (!s.drag) {
        s.ry += s.vy; s.rx += s.vx; s.vy *= 0.94; s.vx *= 0.9;
        s.rx += (-8 - s.rx) * 0.04;
        if (s.idle && !reduce) { s.t += 0.012; s.ry += Math.sin(s.t) * 0.06; }
      }
      s.rx = Math.max(-28, Math.min(22, s.rx));
      apply();
      raf = requestAnimationFrame(tick);
    };
    apply();
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const down = (e) => {
    const s = st.current; s.drag = true; s.idle = false; s.lx = e.clientX; s.ly = e.clientY; s.vx = 0; s.vy = 0;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    const s = st.current; if (!s.drag) return;
    const dx = e.clientX - s.lx; const dy = e.clientY - s.ly; s.lx = e.clientX; s.ly = e.clientY;
    s.ry += dx * 0.45; s.rx -= dy * 0.3; s.vy = dx * 0.45; s.vx = -dy * 0.3;
  };
  const up = () => { st.current.drag = false; };
  const key = (e) => {
    const s = st.current;
    if (e.key === 'ArrowLeft') { s.vy = -4; s.idle = false; e.preventDefault(); }
    if (e.key === 'ArrowRight') { s.vy = 4; s.idle = false; e.preventDefault(); }
  };
  const front = () => { const s = st.current; s.idle = false; s.vy = 0; s.ry = ((s.ry % 360) + 540) % 360 - 180; const anim = () => { s.ry += (0 - s.ry) * 0.14; if (Math.abs(s.ry) > 0.3) requestAnimationFrame(anim); }; anim(); };

  const w = size.w; const h = Math.round(w * 4 / 3); const d = Math.round(w * 0.2);
  return (
    <div className="b3d" ref={wrap}>
      <div className="b3d-scene" style={{ '--w': `${w}px`, '--h': `${h}px`, '--d': `${d}px` }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        tabIndex={0} role="img" aria-label="Jouw kurkenbox in 3D. Sleep of gebruik de pijltjestoetsen om hem te draaien." onKeyDown={key}>
        <div className="b3d-box" ref={box}>
          <div className="b3d-face b3d-front"><BoxFront text={text} date={date} font={font} logo={logo} corks={corks} /></div>
          <div className="b3d-face b3d-back" />
          <div className="b3d-face b3d-right" />
          <div className="b3d-face b3d-left" />
          <div className="b3d-face b3d-top"><span className="b3d-slot" /></div>
          <div className="b3d-face b3d-bottom" />
        </div>
        <div className="b3d-shadow" />
      </div>
      <div className="b3d-tools">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCorks((c) => Math.min(70, c + 1))}><span>Laat een kurk vallen</span></button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={front}><span>Naar voren</span></button>
      </div>
      <span className="pdp-live">Sleep om te draaien</span>
    </div>
  );
}
