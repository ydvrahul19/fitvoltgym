// Blog storage. On Vercel: Neon Postgres (DATABASE_URL). Locally without a database: .data/posts.json.
import { neon } from '@neondatabase/serverless';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { SAMPLES, OLD_SAMPLES } from './seed';
import { HttpError } from './http';

const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
const sql = DB_URL ? neon(DB_URL) : null;
const FIELDS = ['id', 'title', 'excerpt', 'category', 'author', 'cover', 'content', 'status', 'date', 'updated'];

let ready = null;
const init = () => (ready ??= (sql ? initPg() : initFile()).catch(e => { ready = null; throw e; }));

async function initPg() {
  await sql`CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, excerpt TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'General', author TEXT NOT NULL DEFAULT '',
    cover TEXT NOT NULL DEFAULT '', content TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft', date TEXT NOT NULL, updated BIGINT NOT NULL)`;
  await sql`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)`;
  const first = await sql`INSERT INTO meta (k, v) VALUES ('seeded_gym', '1') ON CONFLICT (k) DO NOTHING RETURNING k`;
  if (first.length) {
    // Remove the old blog's sample posts, but only if nobody edited them.
    for (const o of OLD_SAMPLES) await sql`DELETE FROM posts WHERE id = ${o.id} AND updated = ${o.updated}`;
    for (const p of SAMPLES) await upsertPg(p);
  }
}
const row = r => r && { ...r, updated: Number(r.updated) };
const upsertPg = p => sql`INSERT INTO posts (id, title, excerpt, category, author, cover, content, status, date, updated)
  VALUES (${p.id}, ${p.title}, ${p.excerpt}, ${p.category}, ${p.author}, ${p.cover}, ${p.content}, ${p.status}, ${p.date}, ${p.updated})
  ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, excerpt = EXCLUDED.excerpt, category = EXCLUDED.category,
    author = EXCLUDED.author, cover = EXCLUDED.cover, content = EXCLUDED.content, status = EXCLUDED.status,
    date = EXCLUDED.date, updated = EXCLUDED.updated`;

const FILE = path.join(process.cwd(), '.data', 'posts.json');
async function initFile() {
  if (process.env.VERCEL) throw new HttpError(503, 'Blog database not connected. In Vercel open Storage, connect a Neon Postgres database to this project, then redeploy.');
  try { await fs.access(FILE); } catch { await writeFile(SAMPLES); }
}
const readFile = async () => JSON.parse(await fs.readFile(FILE, 'utf8'));
async function writeFile(list) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE + '.tmp', JSON.stringify(list));
  await fs.rename(FILE + '.tmp', FILE);
}

const order = (a, b) => b.date.localeCompare(a.date) || b.updated - a.updated;

export async function listPosts({ includeDrafts = false, limit } = {}) {
  await init();
  let list;
  if (sql) {
    list = (includeDrafts
      ? await sql`SELECT * FROM posts ORDER BY date DESC, updated DESC`
      : await sql`SELECT * FROM posts WHERE status = 'published' ORDER BY date DESC, updated DESC`).map(row);
  } else {
    list = (await readFile()).filter(p => includeDrafts || p.status === 'published').sort(order);
  }
  return limit ? list.slice(0, limit) : list;
}

export async function getPost(id) {
  await init();
  if (sql) return row((await sql`SELECT * FROM posts WHERE id = ${id}`)[0]) || null;
  return (await readFile()).find(p => p.id === id) || null;
}

export async function savePost(p) {
  await init();
  const rec = Object.fromEntries(FIELDS.map(k => [k, p[k]]));
  if (sql) { await upsertPg(rec); return rec; }
  const list = await readFile();
  const i = list.findIndex(x => x.id === rec.id);
  if (i >= 0) list[i] = rec; else list.unshift(rec);
  await writeFile(list);
  return rec;
}

export async function deletePost(id) {
  await init();
  if (sql) return (await sql`DELETE FROM posts WHERE id = ${id} RETURNING id`).length > 0;
  const list = await readFile();
  const next = list.filter(p => p.id !== id);
  await writeFile(next);
  return next.length !== list.length;
}

// For pages: never crash the site if the database is unavailable.
export async function safeListPosts(opts) {
  try { return { posts: await listPosts(opts), error: null }; }
  catch (e) { console.error(e); return { posts: [], error: e.status ? e.message : 'The blog is temporarily unavailable.' }; }
}
