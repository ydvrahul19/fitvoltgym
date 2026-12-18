import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { handle, json, readJson } from '@/lib/http';
import { currentUser, requireUser } from '@/lib/auth';
import { listPosts, savePost } from '@/lib/db';
import { validatePost } from '@/lib/validate';

export const GET = handle(async req => json({ posts: await listPosts({ includeDrafts: !!currentUser(req) }) }));

export const POST = handle(async req => {
  const user = requireUser(req);
  const id = Date.now().toString(36) + crypto.randomBytes(4).toString('hex');
  const post = await savePost(validatePost(await readJson(req), { id, user }));
  revalidatePath('/', 'layout');
  return json({ post }, 201);
});
