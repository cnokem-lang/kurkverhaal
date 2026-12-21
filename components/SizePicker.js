'use client';
import { useState } from 'react';
import Link from 'next/link';
import BoxFront from '@/components/BoxFront';

// Choose the size: the box changes size and fill to match, and the button opens
// the designer with that size already selected.
const ADJ = { klein: 'kleine', groot: 'grote' };

export default function SizePicker({ sizes }) {
  const [pick, setPick] = useState(0);
  if (!sizes.length) return null;
  const s = sizes[pick];
  return (
    <section className="sizes wrap section" id="formaten" aria-labelledby="sizes-title">
      <div className="sizes-copy">
        <h2 className="h2" id="sizes-title">Hoeveel kurken bewaren jullie?</h2>
        <p className="sizes-intro">Beide formaten zijn van grenen, walnoot gebeitst en bedrukt met jullie namen. Bovenin zit een gleuf, dus de kurken gaan erin terwijl de box aan de muur hangt.</p>
        <div className="sizes-options" role="radiogroup" aria-label="Formaat">
          {sizes.map((o, i) => (
            <button key={o.name} type="button" role="radio" aria-checked={i === pick} className={`sizes-opt${i === pick ? ' is-on' : ''}`} onClick={() => setPick(i)}>
              <span className="sizes-name">{o.name}</span>
              <span className="sizes-cap">{o.capacity}</span>
              <span className="sizes-price">{o.price}</span>
            </button>
          ))}
        </div>
        <Link href={`/kurkenbox/kurkenbox?maat=${encodeURIComponent(s.name.toLowerCase())}`} className="btn btn-primary btn-lg"><span>Ontwerp jullie {ADJ[s.name.toLowerCase()] || s.name.toLowerCase()} box</span></Link>
      </div>
      <div className="sizes-stage" aria-hidden="true">
        <BoxFront corks={s.corks} big={s.big} drop={false} className={`sizes-box sizes-box--${i2(pick)}`} />
      </div>
    </section>
  );
}
function i2(n) { return n === 0 ? 'small' : 'large'; }
