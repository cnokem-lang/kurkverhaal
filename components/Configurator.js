'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addToCart, euro } from '@/lib/cart-client';

const FONTS = [
  { id: 'modern', label: 'Modern', css: 'var(--display)' },
  { id: 'klassiek', label: 'Klassiek', css: 'Georgia, serif' },
  { id: 'speels', label: 'Speels', css: '"Trebuchet MS", sans-serif' },
];

const PAY = ['iDEAL', 'Klarna', 'Bancontact', 'Visa', 'Mastercard', 'Apple Pay'];

export default function Configurator({ product, initialSize, giftWrapCents, tabs = [] }) {
  const router = useRouter();
  const preset = product.preset || {};
  const start = product.variants.find((v) => v.name.toLowerCase() === initialSize) || product.variants[0];
  const [variantId, setVariantId] = useState(start?.id);
  const [text, setText] = useState('');
  const [date, setDate] = useState('');
  const [font, setFont] = useState(FONTS.some((f) => f.id === preset.font) ? preset.font : 'modern');
  const [logo, setLogo] = useState('');
  const [giftWrap, setGiftWrap] = useState(false);
  const [reminder, setReminder] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [slide, setSlide] = useState(0);

  const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];
  const price = (variant?.price_cents || 0) + (giftWrap ? giftWrapCents : 0);
  const fontCss = FONTS.find((f) => f.id === font)?.css;
  const isLarge = product.variants.indexOf(variant) > 0;
  const images = product.images || [];
  const slides = product.personalizable ? ['preview', ...images] : images;
  const current = slides[slide] || slides[0];

  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/uploads', { method: 'POST', body: fd });
    const data = await res.json().catch(() => ({}));
    setUploading(false);
    if (!res.ok) return setError(data.error || 'Uploaden is niet gelukt.');
    setLogo(data.url);
    setSlide(0);
  }

  function add() {
    if (product.personalizable && !text.trim() && !logo) {
      setError('Zet een naam, tekst of logo op je box.');
      setSlide(0);
      return;
    }
    addToCart({
      variantId: variant.id,
      productName: product.name,
      variantName: variant.name,
      priceCents: variant.price_cents,
      giftWrap,
      quantity: 1,
      design: { text: text.trim(), date: date.trim(), font, logo },
      anniversaryReminder: reminder,
    });
    router.push('/winkelmand');
  }

  const edit = (setter) => (e) => { setter(e.target.value); setSlide(0); };

  return (
    <div className="pdp">
      <div className="pdp-gallery no-sticky-mobile">
        <div className="pdp-main">
          {current === 'preview' ? (
            <div className="pdp-preview" aria-label="Live voorbeeld van je kurkenbox">
              <div className="box" style={{ width: isLarge ? '74%' : '56%' }}>
                <div className="box-plate">
                  {logo ? <img src={logo} alt="Jouw logo" /> : null}
                  <p style={{ fontFamily: fontCss, fontStretch: font === 'modern' ? '115%' : undefined, fontWeight: 800, fontSize: 'clamp(18px, 3vw, 26px)', color: 'var(--green)', overflowWrap: 'anywhere' }}>{text || preset.text || 'Jullie namen'}</p>
                  <p style={{ fontSize: 12, letterSpacing: '.14em', color: 'var(--tan-dark)', fontWeight: 700 }}>{date || preset.date || '14 · 06 · 2025'}</p>
                </div>
                <div className="box-inner" />
              </div>
              <span className="pdp-live">Live voorbeeld · {variant?.name}</span>
            </div>
          ) : current ? (
            <img src={current} alt={`${product.name}, foto ${slide}`} />
          ) : null}
        </div>
        {slides.length > 1 ? (
          <div className="pdp-thumbs" role="list" aria-label="Foto’s">
            {slides.map((s, i) => (
              <button key={i} type="button" role="listitem" className="pdp-thumb" aria-pressed={i === slide} onClick={() => setSlide(i)} aria-label={s === 'preview' ? 'Live voorbeeld' : `Foto ${i}`}>
                {s === 'preview' ? <span>Jouw ontwerp</span> : <img src={s} alt="" loading="lazy" />}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="pdp-info">
        <p className="pdp-vendor">Kurkverhaal</p>
        <h1 className="h1-product pdp-title">{product.name}</h1>
        <p className="pdp-price">{euro(price)}</p>
        <p className="small muted" style={{ marginTop: -10 }}>Inclusief btw en gratis verzending</p>
        {product.description ? <p className="muted" style={{ lineHeight: 1.6 }}>{product.description}</p> : null}

        <fieldset className="pdp-field">
          <legend>Formaat: <strong>{variant?.name}</strong></legend>
          <div className="grid-2">
            {product.variants.map((v) => (
              <button key={v.id} type="button" className="option" aria-pressed={v.id === variant?.id} onClick={() => setVariantId(v.id)}>
                <span style={{ fontWeight: 700, color: 'var(--green)' }}>{v.name}</span>
                <span className="small muted">{v.capacity}</span>
                <span style={{ fontWeight: 700, color: 'var(--green)' }}>{euro(v.price_cents)}</span>
              </button>
            ))}
          </div>
        </fieldset>

        {product.personalizable ? (
          <div className="pdp-field" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className="pdp-label">Jullie ontwerp</p>
            <div className="field"><label htmlFor="cfg-text">Namen of tekst</label>
              <input id="cfg-text" className="input" maxLength={60} value={text} onChange={edit(setText)} placeholder={preset.text || 'Sanne & Daan'} /></div>
            <div className="field"><label htmlFor="cfg-date">Datum of tweede regel</label>
              <input id="cfg-date" className="input" maxLength={30} value={date} onChange={edit(setDate)} placeholder={preset.date || '14 · 06 · 2025'} /></div>
            <div className="field"><span style={{ fontSize: 14, color: 'var(--muted)' }}>Lettertype</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {FONTS.map((f) => (
                  <button key={f.id} type="button" className="pill" aria-pressed={font === f.id} onClick={() => { setFont(f.id); setSlide(0); }} style={{ fontFamily: f.css }}>{f.label}</button>
                ))}
              </div></div>
            <div className="field">
              <label htmlFor="cfg-logo">Logo of afbeelding (PNG, JPG of SVG, max. 5 MB)</label>
              <input id="cfg-logo" type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={upload} className="input" style={{ borderStyle: 'dashed' }} />
              {uploading ? <p className="small muted">Uploaden…</p> : null}
              {logo ? <button type="button" className="small linkish" onClick={() => setLogo('')}>Logo verwijderen</button> : null}
            </div>
          </div>
        ) : null}

        {giftWrapCents > 0 || product.personalizable ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {giftWrapCents > 0 ? (
              <label className="check"><input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} />Cadeauverpakking met handgeschreven kaartje (+ {euro(giftWrapCents)})</label>
            ) : null}
            {product.personalizable ? (
              <label className="check"><input type="checkbox" checked={reminder} onChange={(e) => setReminder(e.target.checked)} />Stuur me elk jaar een herinnering een week voor deze datum</label>
            ) : null}
          </div>
        ) : null}

        <button type="button" className="btn btn-primary btn-block pdp-add" onClick={add} disabled={uploading}>
          In winkelmand · {euro(price)}
        </button>
        {error ? <p className="error" role="alert">{error}</p> : null}

        <ul className="pdp-trust">
          <li>Met de hand gemaakt in Brabant</li>
          <li>Gratis verzending in Nederland</li>
          <li>Beschadigd aangekomen? Wij vervangen hem</li>
        </ul>
        <div className="pay-row" aria-label="Betaalmethoden">{PAY.map((p) => <span key={p} className="pay">{p}</span>)}</div>

        <div className="pdp-tabs">
          {tabs.map((t, i) => (
            <details key={t.title} open={i === 0}>
              <summary>{t.title}</summary>
              <p>{t.body}</p>
            </details>
          ))}
        </div>
        {product.personalizable ? <p className="small muted">Een gepersonaliseerde box maken we speciaal voor jou en kun je daarom niet retourneren.</p> : null}
      </div>
    </div>
  );
}
