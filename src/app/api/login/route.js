import { NextResponse } from 'next/server';
import { handle, readJson, HttpError } from '@/lib/http';
import { checkLogin, makeSession } from '@/lib/auth';

export const POST = handle(async req => {
  const { username = '', password = '' } = await readJson(req);
  const u = String(username).trim();
  if (!u || !password) throw new HttpError(400, 'Please enter your login ID and password.');
  if (!checkLogin(u, String(password))) {
    await new Promise(r => setTimeout(r, 400));
    throw new HttpError(401, 'Incorrect login ID or password.');
  }
  const s = makeSession(u);
  const res = NextResponse.json({ user: u });
  res.cookies.set(s.name, s.value, s.options);
  return res;
});
