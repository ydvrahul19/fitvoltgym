import { revalidatePath } from 'next/cache';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { currentUser, requireUser } from '@/lib/auth';
import { getPost, savePost, deletePost } from '@/lib/db';
import { validatePost } from '@/lib/validate';

async function idOf(ctx) {
  const { id } = await ctx.params;
  if (!/^[\w-]{1,64}$/.test(id || '')) throw new HttpError(400, 'Invalid post id.');
  return id;
}

export const GET = handle(async (req, ctx) => {
  const post = await getPost(await idOf(ctx));
  if (!post || (post.status !== 'published' && !currentUser(req))) throw new HttpError(404, 'Post not found.');
  return json({ post });
});

export const PUT = handle(async (req, ctx) => {
  const user = requireUser(req);
  const id = await idOf(ctx);
  if (!(await getPost(id))) throw new HttpError(404, 'Post not found.');
  const post = await savePost(validatePost(await readJson(req), { id, user }));
  revalidatePath('/', 'layout');
  return json({ post });
});

export const DELETE = handle(async (req, ctx) => {
  requireUser(req);
  if (!(await deletePost(await idOf(ctx)))) throw new HttpError(404, 'Post not found.');
  revalidatePath('/', 'layout');
  return json({ ok: true });
});
