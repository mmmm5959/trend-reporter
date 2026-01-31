import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import crypto from 'crypto';

function hash(pw: string) {
  return crypto.createHash('sha256').update(pw).digest('hex');
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow Next internals + login.
  if (pathname.startsWith('/_next') || pathname.startsWith('/api') || pathname === '/login') {
    return NextResponse.next();
  }

  const adminPw = process.env.ADMIN_PASSWORD;
  if (!adminPw) {
    // If misconfigured, allow access so user can see error page.
    return NextResponse.next();
  }

  const c = req.cookies.get('trb_auth')?.value;
  if (c && c === hash(adminPw)) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.searchParams.set('next', pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
