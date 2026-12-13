// Signed admin session cookie. Edge-safe (used by middleware.js too).
import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE = 'kv_admin';
export const PENDING_COOKIE = 'kv_admin_2fa';
const SESSION_HOURS = 8;

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters.');
  return new TextEncoder().encode(secret);
}

export async function signSession(payload, hours = SESSION_HOURS) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${hours}h`)
    .sign(key());
}

export async function readSession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return payload;
  } catch {
    return null;
  }
}

export const cookieOptions = (maxAgeSeconds) => ({
  httpOnly: true,
  secure: (process.env.SITE_URL || '').startsWith('https://'),
  sameSite: 'lax',
  path: '/',
  maxAge: maxAgeSeconds,
});

export const SESSION_MAX_AGE = SESSION_HOURS * 3600;
