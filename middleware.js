import { NextResponse } from 'next/server';
import { SESSION_COOKIE, readSession } from './lib/session';

// Every /admin page (except login) and every /api/admin route needs a full admin session.
export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const isLogin = pathname === '/admin/login' || pathname.startsWith('/admin/login/');
  if (isLogin) return NextResponse.next();

  const session = await readSession(req.cookies.get(SESSION_COOKIE)?.value);
  if (session?.uid && session.stage === 'full') return NextResponse.next();

  if (pathname.startsWith('/api/admin')) {
    return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = '/admin/login';
  url.search = '';
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
