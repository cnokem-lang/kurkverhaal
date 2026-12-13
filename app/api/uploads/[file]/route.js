import fs from 'fs/promises';
import path from 'path';
import { UPLOAD_DIR } from '@/lib/print';

const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml' };

export async function GET(_req, { params }) {
  const { file } = await params;
  const m = /^([a-f0-9]{32})\.(png|jpg|jpeg|svg)$/.exec(file || '');
  if (!m) return new Response('Not found', { status: 404 });
  const data = await fs.readFile(path.join(UPLOAD_DIR, file)).catch(() => null);
  if (!data) return new Response('Not found', { status: 404 });
  return new Response(data, {
    headers: {
      'Content-Type': MIME[m[2]],
      'Cache-Control': 'private, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
    },
  });
}
