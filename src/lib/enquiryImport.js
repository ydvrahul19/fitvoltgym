// Reads an enquiry sheet (.xlsx or .csv) into rows. Finds the header row by its column names,
// so the FitVolt Excel download (or any sheet with the same headings) works.
import ExcelJS from 'exceljs';
import { HttpError } from './http';
import { columns } from '@/config/enquiries';

const norm = s => String(s ?? '').replace(/\*/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const byLabel = Object.fromEntries(columns.filter(c => !['enquiryId', 'alert'].includes(c.key)).map(c => [norm(c.label), c]));
const pad = n => String(n).padStart(2, '0');

function toIso(v) {
  if (v == null || v === '') return '';
  if (v instanceof Date && !isNaN(v)) return `${v.getUTCFullYear()}-${pad(v.getUTCMonth() + 1)}-${pad(v.getUTCDate())}`;
  if (typeof v === 'number') { const d = new Date(Math.round((v - 25569) * 864e5)); return toIso(d); } // Excel serial
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/); if (m) return `${m[3]}-${pad(m[2])}-${pad(m[1])}`; // dd-mm-yyyy (India)
  return s;
}
function cellText(v) {
  if (v == null) return '';
  if (typeof v === 'object' && !(v instanceof Date)) {
    if ('result' in v) return v.result ?? '';
    if ('text' in v) return v.text;
    if (Array.isArray(v.richText)) return v.richText.map(t => t.text).join('');
    if ('hyperlink' in v) return v.text || v.hyperlink.replace(/^mailto:/, '');
  }
  return v;
}

function rowsFromGrid(grid) {
  const hi = grid.findIndex(r => r && r.some(c => norm(c) === 'full name'));
  if (hi < 0) throw new HttpError(400, 'Could not find the heading row. The sheet needs a "Full Name" column.');
  const map = grid[hi].map(h => byLabel[norm(h)] || null);
  const out = [];
  for (let i = hi + 1; i < grid.length; i++) {
    const r = grid[i] || [];
    const data = {};
    map.forEach((c, j) => { if (c) { const v = cellText(r[j]); data[c.key] = c.type === 'date' ? toIso(v) : String(v ?? '').trim(); } });
    if (!data.name && !data.phone) continue;          // empty row
    out.push({ line: i + 1, data });
  }
  return out;
}

function parseCsv(text) {
  const rows = []; let row = [], f = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(f); f = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += ch;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}

export async function readEnquirySheet(file) {
  const name = (file.name || '').toLowerCase();
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > 5 * 1024 * 1024) throw new HttpError(400, 'File is too large (max 5 MB).');
  if (name.endsWith('.csv')) return rowsFromGrid(parseCsv(buf.toString('utf8')));
  if (!name.endsWith('.xlsx')) throw new HttpError(400, 'Please upload an Excel (.xlsx) or CSV file.');
  const wb = new ExcelJS.Workbook();
  try { await wb.xlsx.load(buf); } catch { throw new HttpError(400, 'Could not read this Excel file.'); }
  const ws = wb.worksheets[0];
  if (!ws) throw new HttpError(400, 'The Excel file is empty.');
  const grid = [];
  ws.eachRow({ includeEmpty: true }, (row, n) => { grid[n - 1] = row.values.slice(1); });
  return rowsFromGrid(grid);
}
