import { NextResponse } from 'next/server';
import { handle, readJson, HttpError } from '@/lib/http';
import { checkLogin, makeSession } from '@/lib/auth';

// area 'enquiries' also accepts the staff login. Every other page (blog, billing) is admin only.
export const POST = handle(async req => {
  const { username = '', password = '', area = '' } = await readJson(req);
  const u = String(username).trim();
  if (!u || !password) throw new HttpError(400, 'Please enter your login ID and password.');
  const role = checkLogin(u, String(password));
  if (!role || (role === 'staff' && area !== 'enquiries')) {
    await new Promise(r => setTimeout(r, 400));
    throw new HttpError(401, 'Incorrect login ID or password.');
  }
  const s = makeSession(u, role);
  const res = NextResponse.json({ user: role === 'admin' ? u : null, session: { user: u, role } });
  res.cookies.set(s.name, s.value, s.options);
  return res;
});
