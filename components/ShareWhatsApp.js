'use client';
import { useState } from 'react';

// Makes a picture of the customer's own box (the box photo with their print on it)
// and shares it to WhatsApp, with a link that opens the same design.
// On phones the share sheet sends the picture itself; on a computer the picture is
// downloaded and WhatsApp opens with the link, so it can be added to the group chat.
const FAMILY = { modern: '"Figtree Variable", sans-serif', klassiek: '"Bodoni Moda Variable", serif', speels: '"Trebuchet MS", sans-serif' };

function loadImage(src) {
  return new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
}

function fitLines(ctx, text, maxW) {
  const words = text.split(/\s+/); const lines = []; let line = '';
  words.forEach((w) => { const t = line ? `${line} ${w}` : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
  if (line) lines.push(line);
  return lines;
}

async function drawBox({ text, date, font, logo }) {
  const bg = await loadImage('/photos/box-leeg.jpg');
  const W = bg.naturalWidth; const H = bg.naturalHeight;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.drawImage(bg, 0, 0, W, H);
  const fam = FAMILY[font] || FAMILY.modern; const weight = font === 'klassiek' ? 500 : 700;
  const size = Math.round(W * 0.068);
  try { await document.fonts.load(`${weight} ${size}px ${fam}`); await document.fonts.load(`500 ${Math.round(W * 0.02)}px ${FAMILY.modern}`); } catch (e) { /* use fallback */ }
  ctx.fillStyle = '#F2E8DA'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 2; ctx.shadowOffsetY = 1;
  const width = W * 0.44; const cx = W / 2;
  let y = H * 0.27;
  if (logo) {
    try { const l = await loadImage(logo); const h = Math.min(W * 0.12, l.naturalHeight); const w = Math.min(width * 0.7, (l.naturalWidth * h) / l.naturalHeight); ctx.drawImage(l, cx - w / 2, y, w, (l.naturalHeight * w) / l.naturalWidth); y += (l.naturalHeight * w) / l.naturalWidth + size * 0.3; } catch (e) { /* skip logo */ }
  }
  ctx.font = `${weight} ${size}px ${fam}`;
  fitLines(ctx, text, width).slice(0, 3).forEach((ln) => { ctx.fillText(ln, cx, y); y += size * 1.05; });
  if (date) {
    y += size * 0.35;
    const ds = Math.round(W * 0.02);
    ctx.font = `500 ${ds}px ${FAMILY.modern}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(ds * 0.28)}px`;
    ctx.fillText(date.toUpperCase(), cx, y);
  }
  return new Promise((ok) => c.toBlob((b) => ok(b), 'image/jpeg', 0.9));
}

export default function ShareWhatsApp({ text, date, font, logo, slug, productName }) {
  const [busy, setBusy] = useState(false);
  const share = async () => {
    setBusy(true);
    try {
      const q = new URLSearchParams(); if (text) q.set('tekst', text); if (date) q.set('datum', date);
      const url = `${window.location.origin}/kurkenbox/${slug}${q.toString() ? `?${q}` : ''}`;
      const msg = `Kijk, zo kan onze kurkenbox eruitzien${text ? ` voor ${text}` : ''}! Zullen we hem samen geven? ${url}`;
      const blob = await drawBox({ text: text || 'Jullie namen', date, font, logo });
      const file = new File([blob], 'kurkenbox-ontwerp.jpg', { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: msg, title: productName });
      } else {
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kurkenbox-ontwerp.jpg'; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      }
    } catch (e) { /* the customer closed the share sheet */ }
    setBusy(false);
  };
  return (
    <button type="button" className="btn btn-block btn-wa" onClick={share} disabled={busy}>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 12 12 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z" /></svg>
      <span>{busy ? 'Afbeelding maken…' : 'Deel dit ontwerp via WhatsApp'}</span>
    </button>
  );
}
