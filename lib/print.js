import fs from 'fs/promises';
import path from 'path';

// Builds the full-colour print file (SVG, real size in mm) for one personalised order item.
// The workshop downloads it from the admin. The customer's own logo is embedded.
import { fontById } from '@/lib/fonts';

// The chosen font is embedded in the print file, so it prints the same on any machine.
async function fontFace(f) {
  const file = await fs.readFile(path.join(process.cwd(), 'node_modules', f.file)).catch(() => null);
  if (!file) return '';
  return `<style>@font-face{font-family:'${f.name}';src:url(data:font/woff2;base64,${file.toString('base64')}) format('woff2');font-weight:${f.weight};}</style>`;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');

async function logoDataUri(logoUrl) {
  const m = /^\/api\/uploads\/([a-f0-9]{32}\.(png|jpg|jpeg|svg))$/.exec(logoUrl || '');
  if (!m) return null;
  const file = await fs.readFile(path.join(UPLOAD_DIR, m[1])).catch(() => null);
  if (!file) return null;
  const mime = m[2] === 'svg' ? 'image/svg+xml' : m[2] === 'png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${file.toString('base64')}`;
}

export async function printSvg(item, variant) {
  const w = variant?.print_width_mm || 200;
  const h = variant?.print_height_mm || 60;
  const d = item.design || {};
  const logo = await logoDataUri(d.logo);
  const f = fontById(d.font);
  const face = await fontFace(f);
  const textY = logo ? h * 0.42 : h * 0.5;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}">
  ${face}
  <rect width="${w}" height="${h}" fill="#F2E8DA"/>
  ${logo ? `<image href="${logo}" x="${w / 2 - h * 0.2}" y="${h * 0.06}" width="${h * 0.4}" height="${h * 0.22}" preserveAspectRatio="xMidYMid meet"/>` : ''}
  <text x="${w / 2}" y="${textY + (logo ? h * 0.12 : 0)}" text-anchor="middle" dominant-baseline="middle" font-family="'${f.name}', sans-serif" font-weight="${f.weight}" font-size="${h * 0.26}" fill="#1F3A2C">${esc(d.text)}</text>
  <text x="${w / 2}" y="${h * 0.82}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="${h * 0.1}" letter-spacing="${h * 0.015}" fill="#B8854A">${esc(d.date)}</text>
</svg>`;
}
