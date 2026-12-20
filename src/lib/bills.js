// Member bills. On Vercel: the same Neon Postgres database as the blog (DATABASE_URL).
// Locally without a database: .data/bills.json.
import { neon } from '@neondatabase/serverless';
import crypto from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { HttpError } from './http';
import { billing } from '@/config/billing';

const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
const sql = DB_URL ? neon(DB_URL) : null;

let ready = null;
const init = () => (ready ??= (sql ? initPg() : initFile()).catch(e => { ready = null; throw e; }));

async function initPg() {
  await sql`CREATE TABLE IF NOT EXISTS bills (
    id TEXT PRIMARY KEY, number INTEGER NOT NULL UNIQUE, token TEXT NOT NULL UNIQUE,
    member_id TEXT NOT NULL, data JSONB NOT NULL, created BIGINT NOT NULL, updated BIGINT NOT NULL)`;
  await sql`CREATE INDEX IF NOT EXISTS bills_member_idx ON bills (lower(member_id))`;
  await sql`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)`;
  await sql`INSERT INTO meta (k, v) VALUES ('bill_seq', ${String(billing.firstNumber - 1)}) ON CONFLICT (k) DO NOTHING`;
}

const FILE = path.join(process.cwd(), '.data', 'bills.json');
async function initFile() {
  if (process.env.VERCEL) throw new HttpError(503, 'Database not connected. In Vercel open Storage, connect a Neon Postgres database to this project, then redeploy.');
  try { await fs.access(FILE); } catch { await writeFile({ seq: billing.firstNumber - 1, bills: [] }); }
}
const readFile = async () => JSON.parse(await fs.readFile(FILE, 'utf8'));
async function writeFile(db) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE + '.tmp', JSON.stringify(db));
  await fs.rename(FILE + '.tmp', FILE);
}

// ---------- validation ----------
const str = (v, max = 200) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const money = v => {
  const n = Math.round(Number(String(v ?? '').replace(/[,₹\s]/g, '')) * 100) / 100;
  return Number.isFinite(n) && n >= 0 ? n : NaN;
};
const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export function cleanBill(b) {
  const bad = m => { throw new HttpError(400, m); };
  const memberId = str(b.memberId, 40);
  const name = str(b.name, 80);
  const phone = String(b.phone ?? '').replace(/[^\d+]/g, '').slice(0, 15);
  if (!memberId) bad('Please enter the member ID.');
  if (!name) bad('Please enter the member name.');
  if (phone && phone.replace(/\D/g, '').length < 10) bad('Please enter a valid 10-digit mobile number.');
  const invoiceDate = str(b.invoiceDate, 10);
  if (!isDate(invoiceDate)) bad('Please pick the bill date.');

  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 1).map(it => ({
    desc: str(it.desc, 120), start: str(it.start, 10), expiry: str(it.expiry, 10), amount: money(it.amount),
  })).filter(it => it.desc || it.amount);
  if (!items.length) bad('Please choose the membership plan.');
  items.forEach((it, i) => {
    if (!it.desc) bad(`Item ${i + 1}: please enter a description.`);
    if (Number.isNaN(it.amount)) bad(`Item ${i + 1}: please enter a valid amount.`);
    if (it.start && !isDate(it.start)) bad(`Item ${i + 1}: start date is not valid.`);
    if (it.expiry && !isDate(it.expiry)) bad(`Item ${i + 1}: expiry date is not valid.`);
    if (it.start && it.expiry && it.expiry < it.start) bad(`Item ${i + 1}: expiry date is before the start date.`);
  });

  const discount = money(b.discount || 0);
  if (Number.isNaN(discount)) bad('Discount must be a number.');
  const total = items.reduce((s, it) => s + it.amount, 0);
  if (discount > total) bad('Discount cannot be more than the total.');
  // Every member pays the full amount: paid always equals the bill amount.
  const paid = Math.round((total - discount) * 100) / 100;
  const method = billing.methods.includes(b.method) ? b.method : bad('Please choose Cash or Card.');
  const paidDate = str(b.paidDate, 10) || invoiceDate;
  if (!isDate(paidDate)) bad('Payment date is not valid.');

  return {
    memberId, name, phone, address: str(b.address, 160), invoiceDate, items, discount, paid, method, paidDate,
    notes: str(b.notes, 300),
  };
}

export function totals(b) {
  const total = b.items.reduce((s, it) => s + it.amount, 0);
  const subTotal = Math.max(0, total - b.discount);
  return { total, subTotal, due: Math.max(0, Math.round((subTotal - b.paid) * 100) / 100) };
}

const fromRow = r => r && { ...r.data, id: r.id, number: Number(r.number), token: r.token, created: Number(r.created), updated: Number(r.updated) };
const withNo = b => b && { ...b, invoiceNo: billing.invoicePrefix + b.number };

// ---------- queries ----------
export async function listBills() {
  await init();
  const list = sql
    ? (await sql`SELECT * FROM bills ORDER BY number DESC`).map(fromRow)
    : (await readFile()).bills.slice().sort((a, b) => b.number - a.number);
  return list.map(withNo);
}

export async function getBill(id) {
  await init();
  if (sql) return withNo(fromRow((await sql`SELECT * FROM bills WHERE id = ${id}`)[0]));
  return withNo((await readFile()).bills.find(b => b.id === id)) || null;
}

export async function getBillByToken(token) {
  if (!/^[\w-]{16,64}$/.test(token || '')) return null;
  await init();
  if (sql) return withNo(fromRow((await sql`SELECT * FROM bills WHERE token = ${token}`)[0]));
  return withNo((await readFile()).bills.find(b => b.token === token)) || null;
}

export async function createBill(input) {
  await init();
  const data = cleanBill(input);
  const now = Date.now();
  const id = crypto.randomUUID();
  const token = crypto.randomBytes(18).toString('base64url');
  if (sql) {
    const [{ v }] = await sql`UPDATE meta SET v = (v::int + 1)::text WHERE k = 'bill_seq' RETURNING v`;
    const number = Number(v);
    await sql`INSERT INTO bills (id, number, token, member_id, data, created, updated)
      VALUES (${id}, ${number}, ${token}, ${data.memberId}, ${JSON.stringify(data)}, ${now}, ${now})`;
    return withNo({ ...data, id, number, token, created: now, updated: now });
  }
  const db = await readFile();
  const number = ++db.seq;
  const rec = { ...data, id, number, token, created: now, updated: now };
  db.bills.push(rec);
  await writeFile(db);
  return withNo(rec);
}

export async function updateBill(id, input) {
  await init();
  const data = cleanBill(input);
  const now = Date.now();
  if (sql) {
    const r = await sql`UPDATE bills SET data = ${JSON.stringify(data)}, member_id = ${data.memberId}, updated = ${now}
      WHERE id = ${id} RETURNING *`;
    if (!r.length) throw new HttpError(404, 'Bill not found.');
    return withNo(fromRow(r[0]));
  }
  const db = await readFile();
  const i = db.bills.findIndex(b => b.id === id);
  if (i < 0) throw new HttpError(404, 'Bill not found.');
  db.bills[i] = { ...db.bills[i], ...data, updated: now };
  await writeFile(db);
  return withNo(db.bills[i]);
}

export async function deleteBill(id) {
  await init();
  if (sql) return (await sql`DELETE FROM bills WHERE id = ${id} RETURNING id`).length > 0;
  const db = await readFile();
  const n = db.bills.length;
  db.bills = db.bills.filter(b => b.id !== id);
  await writeFile(db);
  return db.bills.length !== n;
}
