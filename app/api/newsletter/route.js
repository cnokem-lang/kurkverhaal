import { NextResponse } from 'next/server';
import { z } from 'zod';
import { one } from '@/lib/db';
import { mailWelcome } from '@/lib/mail';

export async function POST(req) {
  const parsed = z.object({ email: z.string().email().max(200), source: z.string().max(30).optional() }).safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'Vul een geldig e-mailadres in.' }, { status: 400 });
  const email = parsed.data.email.toLowerCase();

  // Everyone gets the same fixed welcome code (no random prizes).
  const welcome = await one(`SELECT code FROM discount_codes WHERE purpose = 'welcome' AND active ORDER BY id LIMIT 1`);
  const row = await one(
    `INSERT INTO newsletter_subscribers (email, source, welcome_code) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET unsubscribed = FALSE RETURNING (xmax = 0) AS inserted`,
    [email, parsed.data.source || 'site', welcome?.code || null]
  );
  if (row?.inserted) await mailWelcome(email, welcome?.code).catch((e) => console.error('mail', e));
  return NextResponse.json({ ok: true, code: welcome?.code || null });
}
