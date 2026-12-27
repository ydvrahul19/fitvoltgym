// Admin login for the blog editor. Credentials live in environment variables.
import crypto from 'node:crypto';
import { HttpError } from './http';

export const COOKIE = 'ink_session';
const MAX_AGE = 7 * 24 * 60 * 60;
const USER = process.env.ADMIN_USER || 'Demo@123';
const PASS = process.env.ADMIN_PASSWORD || 'Demo@123';

function secret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.VERCEL) throw new HttpError(500, 'SESSION_SECRET is missing. Add it in Vercel → Settings → Environment Variables, then redeploy.');
  return 'local-dev-secret-not-for-production';
}

const sign = v => crypto.createHmac('sha256', secret()).update(v).digest('base64url');
const same = (a, b) => crypto.timingSafeEqual(
  crypto.createHash('sha256').update(String(a)).digest(),
  crypto.createHash('sha256').update(String(b)).digest());

export function checkLogin(u, p) {
  const a = same(u, USER), b = same(p, PASS); // compare both, always
  return a && b;
}

export function makeSession(username) {
  const payload = `${Buffer.from(username).toString('base64url')}.${Date.now() + MAX_AGE * 1000}`;
  return { name: COOKIE, value: `${payload}.${sign(payload)}`, options: { httpOnly: true, sameSite: 'lax', secure: !!process.env.VERCEL, path: '/', maxAge: MAX_AGE } };
}

// Clears the sign-in cookie using the same settings it was created with (needed by some browsers, e.g. Safari).
export const clearSession = () => ({ name: COOKIE, value: '', options: { httpOnly: true, sameSite: 'lax', secure: !!process.env.VERCEL, path: '/', maxAge: 0, expires: new Date(0) } });

export function userFromToken(token) {
  if (!token) return null;
  const i = token.lastIndexOf('.');
  if (i < 0) return null;
  const payload = token.slice(0, i);
  if (!same(token.slice(i + 1), sign(payload))) return null;
  const [user, exp] = payload.split('.');
  if (!exp || Date.now() > Number(exp)) return null;
  return Buffer.from(user, 'base64url').toString();
}

export const currentUser = req => userFromToken(req.cookies.get(COOKIE)?.value);

export function requireUser(req) {
  const u = currentUser(req);
  if (!u) throw new HttpError(401, 'Please sign in again.');
  return u;
}
