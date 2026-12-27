import { NextResponse } from 'next/server';
import { clearSession } from '@/lib/auth';

function signOut() {
  const res = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  const c = clearSession();
  res.cookies.set(c.name, c.value, c.options);
  return res;
}
export const POST = signOut;
export const GET = signOut;
