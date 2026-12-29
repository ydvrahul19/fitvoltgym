// Logins. Credentials live in environment variables.
//  - Admin (ADMIN_USER / ADMIN_PASSWORD): blog editor, billing, and can edit enquiries.
//  - Staff (STAFF_USER / STAFF_PASSWORD): can only VIEW the enquiry list. Staff login is off until both are set.
import crypto from 'node:crypto';
import { HttpError } from './http';

export const COOKIE = 'ink_session';
const MAX_AGE = 7 * 24 * 60 * 60;
const USER = process.env.ADMIN_USER || 'Demo@123';
const PASS = process.env.ADMIN_PASSWORD || 'Demo@123';
const STAFF_USER = process.env.STAFF_USER || '';
const STAFF_PASS = process.env.STAFF_PASSWORD || '';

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

// Returns 'admin', 'staff' or null.
export function checkLogin(u, p) {
  const a = same(u, USER), b = same(p, PASS); // compare both, always
  if (a && b) return 'admin';
  if (STAFF_USER && STAFF_PASS) {
    const c = same(u, STAFF_USER), d = same(p, STAFF_PASS);
    if (c && d) return 'staff';
  }
  return null;
}

export function makeSession(username, role = 'admin') {
  const payload = `${Buffer.from(username).toString('base64url')}.${Date.now() + MAX_AGE * 1000}${role === 'staff' ? '.s' : ''}`;
  return { name: COOKIE, value: `${payload}.${sign(payload)}`, options: { httpOnly: true, sameSite: 'lax', secure: !!process.env.VERCEL, path: '/', maxAge: MAX_AGE } };
}

// Clears the sign-in cookie using the same settings it was created with (needed by some browsers, e.g. Safari).
export const clearSession = () => ({ name: COOKIE, value: '', options: { httpOnly: true, sameSite: 'lax', secure: !!process.env.VERCEL, path: '/', maxAge: 0, expires: new Date(0) } });

export function sessionFromToken(token) {
  if (!token) return null;
  const i = token.lastIndexOf('.');
  if (i < 0) return null;
  const payload = token.slice(0, i);
  if (!same(token.slice(i + 1), sign(payload))) return null;
  const [user, exp, r] = payload.split('.');
  if (!exp || Date.now() > Number(exp)) return null;
  return { user: Buffer.from(user, 'base64url').toString(), role: r === 's' ? 'staff' : 'admin' };
}

export const currentSession = req => sessionFromToken(req.cookies.get(COOKIE)?.value);
// The signed-in ADMIN (null for staff or signed out). Used by blog and billing.
export const currentUser = req => { const s = currentSession(req); return s?.role === 'admin' ? s.user : null; };

// Admin or staff — for read-only enquiry views.
export function requireSession(req) {
  const s = currentSession(req);
  if (!s) throw new HttpError(401, 'Please sign in again.');
  return s;
}

export function requireUser(req) {
  const u = currentUser(req);
  if (!u) throw new HttpError(401, 'Please sign in again.');
  return u;
}

// Admin only, with a clear message for staff (used by enquiry edits).
export function requireAdmin(req) {
  const s = requireSession(req);
  if (s.role !== 'admin') throw new HttpError(403, 'Only the admin can add or change enquiries.');
  return s.user;
}
