'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addToCart, euro } from '@/lib/cart-client';
import { SecureCheckout } from '@/components/PaymentIcons';
import Box3D from '@/components/Box3D';
import ShareWhatsApp from '@/components/ShareWhatsApp';
import { flyToCart } from '@/lib/fly-to-cart';

import { PRINT_FONTS as FONTS, fontById } from '@/lib/fonts';


export default function Configurator({ product, initialSize, initialText = '', initialDate = '', giftWrapCents, tabs = [] }) {
  const router = useRouter();
  const preset = product.preset || {};
  const start = product.variants.find((v) => v.name.toLowerCase() === initialSize) || product.variants[0];
  const [variantId, setVariantId] = useState(start?.id);
  const [text, setText] = useState(initialText.slice(0, 60));
  const [date, setDate] = useState(initialDate.slice(0, 30));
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
  const slides = product.personalizable ? ['preview', '3d', ...images] : images;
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
      previewText: preset.text || '',
      previewDate: preset.date || '',
      slug: product.slug,
    });
    flyToCart(document.querySelector('.pdp-main'), () => {
      if (!window.matchMedia('(hover: hover) and (min-width: 961px)').matches) router.push('/winkelmand');
    });
  }

  const edit = (setter) => (e) => { setter(e.target.value); setSlide((sl) => (slides[sl] === '3d' ? sl : 0)); };

  return (
    <div className="pdp">
      <div className="pdp-gallery no-sticky-mobile">
        <div className="pdp-main">
          {current === 'preview' ? (
            <div className="pdp-preview" aria-label="Live voorbeeld van je kurkenbox">
              <img src="/photos/box-leeg.jpg" alt="" className="pdp-preview-bg" />
              <div className="pdp-print" style={{ fontFamily: fontCss }}>
                {logo ? <img src={logo} alt="Jouw logo" /> : null}
                <p className="pdp-print-main" style={{ fontFamily: fontById(font).family, fontWeight: fontById(font).weight }}>{text || preset.text || 'Jullie namen'}</p>
                <p className="pdp-print-sub">{date || preset.date || '14 · 06 · 2025'}</p>
              </div>
              <span className="pdp-live">Live voorbeeld, {variant?.name?.toLowerCase()} formaat</span>
            </div>
          ) : current === '3d' ? (
            <Box3D text={text || preset.text || 'Jullie namen'} date={date || preset.date || ''} font={font} logo={logo} startCorks={isLarge ? 26 : 14} />
          ) : current ? (
            <img src={current} alt={`${product.name}, foto ${slide}`} />
          ) : null}
        </div>
        {slides.length > 1 ? (
          <div className="pdp-thumbs" role="list" aria-label="Foto’s">
            {slides.map((s, i) => (
              <button key={i} type="button" role="listitem" className="pdp-thumb" aria-pressed={i === slide} onClick={() => setSlide(i)} aria-label={s === 'preview' ? 'Live voorbeeld' : s === '3d' ? 'Bekijk in 3D' : `Foto ${i}`}>
                {s === 'preview' ? <span>Jouw ontwerp</span> : s === '3d' ? <span className="pdp-thumb-3d"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true"><path d="M12 2 3 7v10l9 5 9-5V7l-9-5z" /><path d="M3 7l9 5 9-5M12 12v10" /></svg>3D</span> : <img src={s} alt="" loading="lazy" />}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="pdp-info">
        <p className="pdp-vendor">Met de hand gemaakt in Brabant</p>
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
            <div className="field"><span id="cfg-font-label" style={{ fontSize: 14, color: 'var(--muted)' }}>Lettertype: <strong style={{ color: 'var(--ink)' }}>{fontById(font).label}</strong></span>
              <div className="fontgrid" role="radiogroup" aria-labelledby="cfg-font-label">
                {FONTS.map((f) => (
                  <button key={f.id} type="button" role="radio" aria-checked={font === f.id} aria-label={f.label} title={f.label}
                    className={`fonttile${font === f.id ? ' is-on' : ''}`} onClick={() => { setFont(f.id); setSlide((sl) => (slides[sl] === '3d' ? sl : 0)); }}
                    style={{ fontFamily: f.family, fontWeight: f.weight }}>Abc</button>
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
        {product.personalizable ? (
          <ShareWhatsApp text={text || preset.text || ''} date={date || preset.date || ''} font={font} logo={logo} slug={product.slug} productName={product.name} />
        ) : null}
        {error ? <p className="error" role="alert">{error}</p> : null}

        <ul className="pdp-trust">
          <li>Met de hand gemaakt in Brabant</li>
          <li>Gratis verzending in Nederland</li>
          <li>Beschadigd aangekomen? Wij vervangen hem</li>
        </ul>
        <SecureCheckout />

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
