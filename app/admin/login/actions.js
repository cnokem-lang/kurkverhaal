'use server';
import bcrypt from 'bcryptjs';
import { verifySync } from 'otplib';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { one, query } from '@/lib/db';
import { clientIp } from '@/lib/auth';
import { SESSION_COOKIE, PENDING_COOKIE, signSession, readSession, cookieOptions, SESSION_MAX_AGE } from '@/lib/session';

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);
const MAX_FAILS = 5;
const WINDOW_MIN = 15;

async function tooManyAttempts(email, ip) {
  const r = await one(
    `SELECT COUNT(*)::int AS n FROM login_attempts
      WHERE NOT success AND created_at > now() - ($3 || ' minutes')::interval AND (email = $1 OR (ip <> '' AND ip = $2))`,
    [email, ip, String(WINDOW_MIN)]
  );
  return r.n >= MAX_FAILS;
}

async function finish(user) {
  const store = await cookies();
  store.delete(PENDING_COOKIE);
  store.set(SESSION_COOKIE, await signSession({ uid: user.id, role: user.role, stage: 'full' }), cookieOptions(SESSION_MAX_AGE));
  await query(`UPDATE admin_users SET last_login_at = now() WHERE id = $1`, [user.id]);
}

export async function loginAction(_prev, formData) {
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  const ip = await clientIp();
  if (await tooManyAttempts(email, ip)) return { email, error: `Te veel pogingen. Probeer het over ${WINDOW_MIN} minuten opnieuw.` };

  const user = await one(`SELECT * FROM admin_users WHERE email = $1 AND active`, [email]);
  // Always run bcrypt so response time does not reveal whether the email exists.
  const ok = await bcrypt.compare(password, user?.password_hash || DUMMY_HASH);
  await query(`INSERT INTO login_attempts (email, ip, success) VALUES ($1, $2, $3)`, [email, ip, Boolean(user && ok && !user.totp_enabled)]);
  if (!user || !ok) return { email, error: 'E-mailadres of wachtwoord klopt niet.' };

  if (user.totp_enabled) {
    const store = await cookies();
    store.set(PENDING_COOKIE, await signSession({ uid: user.id, stage: '2fa' }, 1), cookieOptions(600));
    return { step: '2fa' };
  }
  await finish(user);
  redirect(user.role === 'production' ? '/admin/orders' : '/admin');
}

export async function verifyTotpAction(_prev, formData) {
  const store = await cookies();
  const pending = await readSession(store.get(PENDING_COOKIE)?.value);
  if (!pending?.uid || pending.stage !== '2fa') return { error: 'Je sessie is verlopen. Log opnieuw in.' };
  const user = await one(`SELECT * FROM admin_users WHERE id = $1 AND active`, [pending.uid]);
  const ip = await clientIp();
  if (!user || (await tooManyAttempts(user.email, ip))) return { step: '2fa', error: 'Te veel pogingen. Probeer het later opnieuw.' };

  const token = String(formData.get('code') || '').replace(/\s/g, '');
  const valid = /^\d{6}$/.test(token) && verifySync({ secret: user.totp_secret, token, epochTolerance: 30 })?.valid;
  await query(`INSERT INTO login_attempts (email, ip, success) VALUES ($1, $2, $3)`, [user.email, ip, Boolean(valid)]);
  if (!valid) return { step: '2fa', error: 'Deze code klopt niet.' };
  await finish(user);
  redirect(user.role === 'production' ? '/admin/orders' : '/admin');
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(PENDING_COOKIE);
  redirect('/admin/login');
}
