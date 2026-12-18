import { NextResponse } from 'next/server';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const json = (data, status = 200) =>
  NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

// Wraps a route handler with consistent error responses.
export const handle = fn => async (req, ctx) => {
  try {
    return await fn(req, ctx);
  } catch (e) {
    const status = e.status || 500;
    if (!e.status) console.error(e);
    return json({ error: e.status ? e.message : 'Server error. Please try again.' }, status);
  }
};

export async function readJson(req) {
  try { return (await req.json()) || {}; } catch { return {}; }
}
