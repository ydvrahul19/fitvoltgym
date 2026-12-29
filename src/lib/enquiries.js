// Enquiries. On Vercel: the same Neon Postgres database (DATABASE_URL). Locally: .data/enquiries.json.
import { neon } from '@neondatabase/serverless';
import crypto from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { HttpError } from './http';
import { options, enquiryIdPrefix } from '@/config/enquiries';

const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
const sql = DB_URL ? neon(DB_URL) : null;

let ready = null;
const init = () => (ready ??= (sql ? initPg() : initFile()).catch(e => { ready = null; throw e; }));

async function initPg() {
  await sql`CREATE TABLE IF NOT EXISTS enquiries (
    id TEXT PRIMARY KEY, number INTEGER NOT NULL UNIQUE, data JSONB NOT NULL,
    created BIGINT NOT NULL, updated BIGINT NOT NULL, updated_by TEXT)`;
  await sql`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)`;
  await sql`INSERT INTO meta (k, v) VALUES ('enquiry_seq', '0') ON CONFLICT (k) DO NOTHING`;
}

const FILE = path.join(process.cwd(), '.data', 'enquiries.json');
async function initFile() {
  if (process.env.VERCEL) throw new HttpError(503, 'Database not connected. In Vercel open Storage, connect a Neon Postgres database, then redeploy.');
  try { await fs.access(FILE); } catch { await writeFile({ seq: 0, rows: [] }); }
}
const readFile = async () => JSON.parse(await fs.readFile(FILE, 'utf8'));
async function writeFile(db) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE + '.tmp', JSON.stringify(db));
  await fs.rename(FILE + '.tmp', FILE);
}

// ---------- validation ----------
const str = (v, max = 200) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const pick = (key, v) => { const s = str(v, 60); return options[key].some(o => o[0] === s) ? s : ''; };

export function cleanEnquiry(e) {
  const bad = m => { throw new HttpError(400, m); };
  const out = {
    date: str(e.date, 10),
    name: str(e.name, 80),
    phone: String(e.phone ?? '').replace(/[^\d+]/g, '').slice(0, 15),
    email: str(e.email, 120).toLowerCase(),
    gender: pick('gender', e.gender),
    age: e.age === '' || e.age == null ? '' : Math.round(Number(e.age)),
    leadSource: pick('leadSource', e.leadSource),
    goal: pick('goal', e.goal),
    plan: pick('plan', e.plan),
    batch: pick('batch', e.batch),
    staff: str(e.staff, 40),
    trial: pick('trial', e.trial) || 'No',
    nextFollowUp: str(e.nextFollowUp, 10),
    status: pick('status', e.status) || 'New',
    notes: str(e.notes, 500),
  };
  if (!isDate(out.date)) bad('Please pick the enquiry date.');
  if (!out.name) bad('Please enter the full name.');
  if (out.phone.replace(/\D/g, '').length < 10) bad('Please enter a valid 10-digit phone number.');
  if (out.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) bad('Please enter a valid email or leave it empty.');
  if (out.age !== '' && (!Number.isFinite(out.age) || out.age < 5 || out.age > 100)) bad('Please enter a valid age.');
  if (!out.leadSource) bad('Please choose the lead source.');
  if (!out.goal) bad('Please choose the fitness goal.');
  if (!out.plan) bad('Please choose the interested plan.');
  if (out.nextFollowUp && !isDate(out.nextFollowUp)) bad('Next follow-up date is not valid.');
  return out;
}

const fromRow = r => r && { ...r.data, id: r.id, number: Number(r.number), created: Number(r.created), updated: Number(r.updated), updatedBy: r.updated_by || r.updatedBy || '' };
const withId = e => e && { ...e, enquiryId: enquiryIdPrefix + String(e.number).padStart(3, '0') };

export async function listEnquiries() {
  await init();
  const list = sql
    ? (await sql`SELECT * FROM enquiries ORDER BY number ASC`).map(fromRow)
    : (await readFile()).rows.slice().sort((a, b) => a.number - b.number);
  return list.map(withId);
}

export async function createEnquiry(input, by) {
  await init();
  const data = cleanEnquiry(input);
  const now = Date.now(), id = crypto.randomUUID();
  if (sql) {
    const [{ v }] = await sql`UPDATE meta SET v = (v::int + 1)::text WHERE k = 'enquiry_seq' RETURNING v`;
    const number = Number(v);
    await sql`INSERT INTO enquiries (id, number, data, created, updated, updated_by)
      VALUES (${id}, ${number}, ${JSON.stringify(data)}, ${now}, ${now}, ${by})`;
    return withId({ ...data, id, number, created: now, updated: now, updatedBy: by });
  }
  const db = await readFile();
  const rec = { ...data, id, number: ++db.seq, created: now, updated: now, updatedBy: by };
  db.rows.push(rec); await writeFile(db);
  return withId(rec);
}

export async function updateEnquiry(id, input, by) {
  await init();
  const data = cleanEnquiry(input);
  const now = Date.now();
  if (sql) {
    const r = await sql`UPDATE enquiries SET data = ${JSON.stringify(data)}, updated = ${now}, updated_by = ${by} WHERE id = ${id} RETURNING *`;
    if (!r.length) throw new HttpError(404, 'Enquiry not found. It may have been deleted.');
    return withId(fromRow(r[0]));
  }
  const db = await readFile();
  const i = db.rows.findIndex(x => x.id === id);
  if (i < 0) throw new HttpError(404, 'Enquiry not found. It may have been deleted.');
  db.rows[i] = { ...db.rows[i], ...data, updated: now, updatedBy: by };
  await writeFile(db);
  return withId(db.rows[i]);
}

export async function deleteEnquiry(id) {
  await init();
  if (sql) return (await sql`DELETE FROM enquiries WHERE id = ${id} RETURNING id`).length > 0;
  const db = await readFile();
  const n = db.rows.length;
  db.rows = db.rows.filter(x => x.id !== id);
  await writeFile(db);
  return db.rows.length !== n;
}

// ---------- import (Excel / CSV) ----------
// rows: array of objects keyed by our field names. Skips rows already in the list (same phone + name).
export async function importEnquiries(rows, by) {
  const existing = await listEnquiries();
  const seen = new Set(existing.map(e => `${e.phone.replace(/\D/g, '').slice(-10)}|${e.name.toLowerCase()}`));
  const result = { added: 0, skipped: 0, errors: [] };
  for (const { line, data } of rows) {
    try {
      const clean = cleanEnquiry(data);
      const key = `${clean.phone.replace(/\D/g, '').slice(-10)}|${clean.name.toLowerCase()}`;
      if (seen.has(key)) { result.skipped++; continue; }
      await createEnquiry(clean, by);
      seen.add(key); result.added++;
    } catch (e) {
      if (!e.status) throw e;
      result.errors.push(`Row ${line}: ${e.message}`);
    }
  }
  return result;
}
