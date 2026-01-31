import crypto from 'crypto';
import { cookies } from 'next/headers';
import { env } from './env';

const COOKIE_NAME = 'trb_auth';

export function passwordHash(pw: string) {
  return crypto.createHash('sha256').update(pw).digest('hex');
}

export function isAuthed(): boolean {
  const c = cookies().get(COOKIE_NAME)?.value;
  if (!c) return false;
  return c === passwordHash(env.ADMIN_PASSWORD);
}

export function setAuthCookie() {
  cookies().set(COOKIE_NAME, passwordHash(env.ADMIN_PASSWORD), {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
    maxAge: 60 * 60 * 24 * 30 // 30d
  });
}

export function clearAuthCookie() {
  cookies().delete(COOKIE_NAME);
}
