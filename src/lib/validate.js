import { HttpError } from './http';
import { cleanHtml } from './sanitize';

const str = (v, max, name) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (s.length > max) throw new HttpError(413, `${name} is too long.`);
  return s;
};

const today = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10); // India date

export function validatePost(b, { id, user }) {
  const status = b.status === 'published' ? 'published' : 'draft';
  const title = str(b.title, 200, 'Title');
  if (status === 'published' && !title) throw new HttpError(400, 'Add a title before publishing.');
  const cover = str(b.cover, 3_000_000, 'Cover image');
  if (cover && !/^(https:\/\/|data:image\/)/i.test(cover)) throw new HttpError(400, 'Invalid cover image.');
  return {
    id,
    title: title || 'Untitled draft',
    excerpt: str(b.excerpt, 400, 'Summary'),
    category: str(b.category, 40, 'Category') || 'General',
    author: str(b.author, 80, 'Author') || user,
    cover,
    content: cleanHtml(str(b.content, 3_000_000, 'Post body')),
    status,
    date: today(),
    updated: Date.now(),
  };
}
