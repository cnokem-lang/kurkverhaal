import { NextResponse } from 'next/server';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { UPLOAD_DIR } from '@/lib/print';

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/svg+xml': 'svg' };

// Customer logo upload from the configurator.
export async function POST(req) {
  const form = await req.formData();
  const file = form.get('file');
  if (!file || typeof file === 'string') return NextResponse.json({ error: 'Geen bestand ontvangen.' }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: 'Gebruik een PNG, JPG of SVG.' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'Je bestand is groter dan 5 MB.' }, { status: 400 });

  const buf = Buffer.from(await file.arrayBuffer());
  if (ext === 'svg') {
    const text = buf.toString('utf8');
    if (/<script|on\w+\s*=|javascript:|<foreignObject/i.test(text)) {
      return NextResponse.json({ error: 'Dit SVG-bestand kunnen we niet gebruiken. Probeer een PNG.' }, { status: 400 });
    }
  }
  const name = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  return NextResponse.json({ url: `/api/uploads/${name}` });
}
