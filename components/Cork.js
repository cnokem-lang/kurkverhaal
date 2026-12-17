import { useId } from 'react';

// A wine cork drawn in SVG, seen from the side or from its end.
// Each seed gives its own pores, and some corks carry a wine stain or a printed stamp,
// so a pile of them looks like real corks collected over the years.

export function rng(seed) {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

export default function Cork({ seed = 1, kind = 'side', className = '', style }) {
  const uid = useId().replace(/:/g, '');
  const r = rng(seed + 7);
  const wine = r() < (kind === 'end' ? 0.5 : 0.4);
  const stamp = kind === 'side' && r() < 0.4;
  const tone = r();
  const light = tone < 0.33 ? '#E6C597' : tone < 0.66 ? '#DDB884' : '#D2A970';
  const dark = tone < 0.33 ? '#A77B47' : tone < 0.66 ? '#9C703E' : '#8E6334';

  if (kind === 'end') {
    const pores = Array.from({ length: 9 }, () => [4 + r() * 18, 4 + r() * 18, 0.5 + r() * 1.1]);
    return (
      <svg viewBox="0 0 26 26" className={`cork cork--end ${className}`} style={style} aria-hidden="true">
        <defs>
          <radialGradient id={`ce${uid}`} cx="42%" cy="38%" r="65%">
            <stop offset="0" stopColor={light} /><stop offset=".7" stopColor="#C8995F" /><stop offset="1" stopColor={dark} />
          </radialGradient>
          <radialGradient id={`cw${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#6E1626" stopOpacity=".9" /><stop offset=".8" stopColor="#8A2433" stopOpacity=".7" /><stop offset="1" stopColor="#8A2433" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="13" cy="13" r="12" fill={`url(#ce${uid})`} />
        {wine ? <circle cx="13" cy="13" r={8 + r() * 3} fill={`url(#cw${uid})`} /> : null}
        {pores.map(([x, y, s], i) => <ellipse key={i} cx={x} cy={y} rx={s} ry={s * 0.7} fill="#6B4724" opacity=".45" />)}
        <circle cx="13" cy="13" r="11.6" fill="none" stroke="#6B4724" strokeOpacity=".35" strokeWidth=".8" />
      </svg>
    );
  }

  const pores = Array.from({ length: 11 }, () => [5 + r() * 38, 4 + r() * 16, 0.5 + r() * 1.2]);
  return (
    <svg viewBox="0 0 48 24" className={`cork cork--side ${className}`} style={style} aria-hidden="true">
      <defs>
        <linearGradient id={`cs${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dark} /><stop offset=".28" stopColor={light} /><stop offset=".5" stopColor={light} />
          <stop offset=".78" stopColor="#C39258" /><stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`cx${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5E3D1E" stopOpacity=".35" /><stop offset=".08" stopColor="#5E3D1E" stopOpacity="0" />
          <stop offset=".92" stopColor="#5E3D1E" stopOpacity="0" /><stop offset="1" stopColor="#5E3D1E" stopOpacity=".35" />
        </linearGradient>
        <linearGradient id={`cw${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6E1626" stopOpacity=".9" /><stop offset="1" stopColor="#8A2433" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="22" rx="3.5" fill={`url(#cs${uid})`} />
      {pores.map(([x, y, s], i) => <ellipse key={i} cx={x} cy={y} rx={s * 1.4} ry={s * 0.6} fill="#6B4724" opacity=".4" />)}
      {stamp ? (
        <g fill="#5C3417" opacity=".38">
          <rect x="17" y="8" width="14" height="1" rx=".5" /><rect x="15" y="11.3" width="18" height="1.4" rx=".7" /><rect x="18" y="15" width="12" height="1" rx=".5" />
        </g>
      ) : null}
      {wine ? <rect x="1" y="1" width="9" height="22" rx="3.5" fill={`url(#cw${uid})`} /> : null}
      <rect x="1" y="1" width="46" height="22" rx="3.5" fill={`url(#cx${uid})`} />
    </svg>
  );
}

// Where corks land in a box: rows from the bottom up, slightly turned, some showing their end.
export function pileLayout(count, seed = 3, perRow = 5) {
  const r = rng(seed);
  const out = [];
  const k = 5 / perRow;
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const end = r() < 0.2;
    const w = (end ? 11 : 19 + r() * 2) * k; // % of box width
    const x = (col + (row % 2 ? 0.5 : 0.1)) * (100 / (perRow + 0.6)) + (r() - 0.5) * 5;
    const y = row * 6.2 * k + (r() - 0.5) * 2.5; // % from the bottom
    const rot = end ? 0 : (r() - 0.5) * 70;
    out.push({ seed: seed * 100 + i, kind: end ? 'end' : 'side', x: Math.max(-2, Math.min(100 - w + 2, x)), y, w, rot });
  }
  return out;
}
