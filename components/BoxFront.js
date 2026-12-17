'use client';
import Cork, { pileLayout } from '@/components/Cork';

const FONTS = { modern: 'var(--body)', klassiek: 'var(--display)', speels: '"Trebuchet MS", sans-serif' };
const PILE = pileLayout(72, 5);
const BIG = pileLayout(24, 9, 3);

// The front of a Kurkverhaal box, drawn: stained pine frame, wooden back, the customer's print,
// a glass pane and corks piled up inside. `corks` sets how many corks are in it.
export default function BoxFront({ text = 'Sanne & Daan', date = '14 · 06 · 2025', font = 'modern', logo = '', corks = 0, className = '', drop = true, big = false }) {
  const pile = big ? BIG : PILE;
  return (
    <div className={`kbox ${className}`}>
      <div className="kbox-inner">
        <div className="kbox-print" style={{ fontFamily: FONTS[font] || FONTS.modern }}>
          {logo ? <img src={logo} alt="" /> : null}
          <p className="kbox-main" style={{ fontWeight: font === 'klassiek' ? 500 : 700 }}>{text}</p>
          {date ? <p className="kbox-sub">{date}</p> : null}
        </div>
        <div className="kbox-corks">
          {pile.slice(0, Math.max(0, Math.min(pile.length, corks))).map((c, i) => (
            <span key={c.seed} className={`kbox-cork${drop ? ' is-drop' : ''}`}
              style={{ left: `${c.x}%`, bottom: `${c.y}%`, width: `${c.w}%`, '--rot': `${c.rot}deg`, '--fall': `${110 - c.y}cqh`, '--d': `${(i % 3) * 40}ms` }}>
              <Cork seed={c.seed} kind={c.kind} />
            </span>
          ))}
        </div>
        <div className="kbox-glass" aria-hidden="true" />
      </div>
      <span className="kbox-bar kbox-bar--t" aria-hidden="true" />
      <span className="kbox-bar kbox-bar--b" aria-hidden="true" />
      <span className="kbox-bar kbox-bar--l" aria-hidden="true" />
      <span className="kbox-bar kbox-bar--r" aria-hidden="true" />
    </div>
  );
}
