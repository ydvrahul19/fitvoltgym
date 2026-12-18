// Photo upload: the browser resizes the image first, then sends it here as base64.
import crypto from 'node:crypto';
import { put } from '@vercel/blob';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { requireUser } from '@/lib/auth';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };

export const POST = handle(async req => {
  requireUser(req);
  const { data = '' } = await readJson(req);
  const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(String(data));
  if (!m) throw new HttpError(400, 'Please upload a JPG, PNG, WebP or GIF image.');
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 4 * 1024 * 1024) throw new HttpError(413, 'Image is too large after resizing (max 4 MB).');
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    if (process.env.VERCEL) throw new HttpError(503, 'Photo storage not connected. In Vercel open Storage, connect a Blob store to this project, then redeploy.');
    return json({ url: data }); // local development: keep the image inline
  }
  const name = `blog/${new Date().toISOString().slice(0, 7)}/${crypto.randomBytes(8).toString('hex')}.${TYPES[m[1]]}`;
  const blob = await put(name, buf, { access: 'public', contentType: m[1] });
  return json({ url: blob.url });
});
