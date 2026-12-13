import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { one } from './db';
import { SESSION_COOKIE, readSession } from './session';

// Which admin sections each role may open.
export const ROLE_ACCESS = {
  owner: ['dashboard', 'orders', 'products', 'discounts', 'shipping', 'content', 'reviews', 'customers', 'users', 'account'],
  admin: ['dashboard', 'orders', 'products', 'discounts', 'shipping', 'content', 'reviews', 'customers', 'account'],
  production: ['orders', 'account'],
};

export function can(role, section) {
  return (ROLE_ACCESS[role] || []).includes(section);
}

export async function currentAdmin() {
  const store = await cookies();
  const session = await readSession(store.get(SESSION_COOKIE)?.value);
  if (!session?.uid || session.stage !== 'full') return null;
  const user = await one(
    `SELECT id, email, name, role, totp_enabled FROM admin_users WHERE id = $1 AND active`,
    [session.uid]
  );
  return user;
}

// Use at the top of every admin page and server action.
export async function requireAdmin(section) {
  const user = await currentAdmin();
  if (!user) redirect('/admin/login');
  if (section && !can(user.role, section)) redirect(user.role === 'production' ? '/admin/orders' : '/admin');
  return user;
}

export async function clientIp() {
  const h = await headers();
  return (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || '';
}
