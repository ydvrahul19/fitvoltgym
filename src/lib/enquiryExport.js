// Excel (.xlsx) download that looks like the enquiry sheet: summary boxes, coloured dropdowns,
// filters and a live Follow-up Alert formula. Also a plain CSV.
import ExcelJS from 'exceljs';
import { columns, options, alertStyle, followUpAlert, staffNames } from '@/config/enquiries';

const NAVY = 'FF3D4A7A', LAV = 'FFDDE1F2', INK = 'FF14161A';
const argb = hex => 'FF' + hex.replace('#', '').toUpperCase().padStart(6, '0').slice(-6);
const LAST = 1000;                 // dropdowns and formulas ready down to this row
const FIRST = 8;                   // first data row
const col = i => String.fromCharCode(65 + i);
const C = Object.fromEntries(columns.map((c, i) => [c.key, col(i)]));
const optKey = { gender: 'gender', leadSource: 'leadSource', goal: 'goal', plan: 'plan', batch: 'batch', trial: 'trial', status: 'status' };
const todayIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const toDate = s => (s ? new Date(s + 'T00:00:00Z') : null);

export async function enquiriesXlsx(rows) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'FitVolt Gym';
  const ws = wb.addWorksheet('Enquiries', { views: [{ state: 'frozen', ySplit: 7, xSplit: 3, showGridLines: false }] });
  columns.forEach((c, i) => { ws.getColumn(i + 1).width = Math.round(c.w / 7.2); });
  ws.pageSetup = { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 } };
  ws.pageSetup.printTitlesRow = '7:7';

  ws.getCell('A1').value = 'FitVolt Gym — Enquiry Management';
  ws.getCell('A1').font = { name: 'Calibri', size: 20, bold: true, color: { argb: INK } };
  ws.getRow(1).height = 34;

  // ----- summary boxes (live formulas) -----
  const r = (k) => `${C[k]}${FIRST}:${C[k]}${LAST}`;
  const total = `COUNTA(${r('name')})`;
  const conv = `COUNTIF(${r('status')},"Converted")`;
  const boxes = [
    ['TOTAL ENQUIRIES', total, 'All logged leads', '0'],
    ['OPEN LEADS', `${total}-${conv}-COUNTIF(${r('status')},"Not Interested")`, 'Active pipeline', '0'],
    ['TRIALS BOOKED', `COUNTIF(${r('trial')},"Yes")+COUNTIF(${r('trial')},"Completed")`, 'Scheduled & completed', '0'],
    ['CONVERTED MEMBERS', conv, 'Joined FitVolt', '0'],
    ['CONVERSION RATE', `IF(${total}=0,0,${conv}/${total})`, 'Converted / Total', '0.0%'],
  ];
  const spans = [[0, 2], [3, 5], [6, 9], [10, 13], [14, columns.length - 1]];
  const t = rows.length, cv = rows.filter(x => x.status === 'Converted').length;
  const results = [t, rows.filter(x => !['Converted', 'Not Interested'].includes(x.status)).length,
    rows.filter(x => ['Yes', 'Completed'].includes(x.trial)).length, cv, t ? cv / t : 0];
  boxes.forEach(([label, f, sub, fmt], i) => {
    const [a, b] = spans[i];
    for (const [row, val] of [[3, label], [4, null], [5, sub]]) {
      ws.mergeCells(`${col(a)}${row}:${col(b)}${row}`);
      const cell = ws.getCell(`${col(a)}${row}`);
      if (row === 4) { cell.value = { formula: f, result: results[i] }; cell.numFmt = fmt; } else cell.value = val;
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.font = row === 3 ? { bold: true, size: 9, color: { argb: 'FF3D4A7A' } }
        : row === 4 ? { bold: true, size: 20, color: { argb: i === 4 ? 'FF2FB36B' : 'FF3D4A7A' } }
        : { italic: true, size: 8, color: { argb: 'FF777777' } };
      if (row === 3) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: LAV } };
      for (let x = a; x <= b; x++) {
        ws.getCell(`${col(x)}${row}`).border = { left: x === a ? { style: 'thin', color: { argb: 'FFC5CAE0' } } : undefined, right: x === b ? { style: 'thin', color: { argb: 'FFC5CAE0' } } : undefined, top: row === 3 ? { style: 'thin', color: { argb: 'FFC5CAE0' } } : undefined, bottom: row === 5 ? { style: 'thin', color: { argb: 'FFC5CAE0' } } : undefined };
      }
    }
  });
  ws.getRow(3).height = 20; ws.getRow(4).height = 34; ws.getRow(5).height = 16;

  // ----- header -----
  const head = ws.getRow(7);
  columns.forEach((c, i) => {
    const cell = head.getCell(i + 1);
    cell.value = c.label + (c.req ? ' *' : '');
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.border = { right: { style: 'thin', color: { argb: 'FF5A6696' } } };
  });
  head.height = 32;
  ws.autoFilter = { from: `A7`, to: `${col(columns.length - 1)}7` };

  // ----- data -----
  const today = todayIST();
  const thin = { style: 'thin', color: { argb: 'FFD9DCE6' } };
  for (let n = FIRST; n <= Math.max(FIRST + rows.length + 40, FIRST + 60); n++) {
    const e = rows[n - FIRST];
    const row = ws.getRow(n);
    row.height = 22;
    columns.forEach((c, i) => {
      const cell = row.getCell(i + 1);
      cell.border = { top: thin, bottom: thin, left: thin, right: thin };
      cell.alignment = { vertical: 'middle', horizontal: ['id', 'date', 'number', 'select', 'alert'].includes(c.type) ? 'center' : 'left' };
      if (c.type === 'date') cell.numFmt = 'dd-mm-yyyy';
      if (c.key === 'alert') {
        const s = C.status, d = C.nextFollowUp;
        cell.value = { formula: `IF(${C.name}${n}="","",IF(OR(${s}${n}="Converted",${s}${n}="Not Interested"),"Closed",IF(${d}${n}="","",IF(${d}${n}<TODAY(),"Overdue",IF(${d}${n}=TODAY(),"Due Today","Upcoming")))))`,
          result: e ? followUpAlert(e, today) : '' };
        cell.font = { bold: true };
        return;
      }
      if (!e) return;
      const v = e[c.key];
      cell.value = c.type === 'date' ? toDate(v) : c.key === 'age' ? (v === '' ? null : Number(v)) : (v ?? '');
      if (c.key === 'phone') cell.numFmt = '@';
    });
  }

  // ----- dropdowns + colours (also for empty rows, so new rows work the same) -----
  for (const [key, ok] of Object.entries(optKey)) {
    const ref = `${C[key]}${FIRST}:${C[key]}${LAST}`;
    ws.dataValidations.add(ref, { type: 'list', allowBlank: true, showErrorMessage: true, errorTitle: 'Choose from the list', error: 'Please pick one of the options.', formulae: [`"${options[ok].map(o => o[0]).join(',')}"`] });
    ws.addConditionalFormatting({ ref, rules: options[ok].map(([v, fg, bg], i) => ({ type: 'cellIs', operator: 'equal', priority: i + 1, formulae: [`"${v}"`],
      style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: argb(bg) } }, font: { color: { argb: argb(fg) }, bold: true } } })) });
  }
  ws.dataValidations.add(`${C.staff}${FIRST}:${C.staff}${LAST}`, { type: 'list', allowBlank: true, showErrorMessage: false, formulae: [`"${[...new Set(rows.map(r => r.staff).filter(Boolean).concat(staffNames))].join(',').slice(0, 250)}"`] });
  for (const k of ['date', 'nextFollowUp']) ws.dataValidations.add(`${C[k]}${FIRST}:${C[k]}${LAST}`, { type: 'date', operator: 'greaterThan', allowBlank: true, showErrorMessage: true, error: 'Please enter a date.', formulae: [new Date('2020-01-01')] });
  const aref = `${C.alert}${FIRST}:${C.alert}${LAST}`;
  ws.addConditionalFormatting({ ref: aref, rules: Object.entries(alertStyle).filter(([k]) => k).map(([v, [fg, bg]], i) => ({ type: 'cellIs', operator: 'equal', priority: 20 + i, formulae: [`"${v}"`],
    style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: argb(bg) } }, font: { color: { argb: argb(fg) }, bold: true } } })) });

  return Buffer.from(await wb.xlsx.writeBuffer());
}

const dmy = s => (s ? s.split('-').reverse().join('-') : '');
export function enquiriesCsv(rows) {
  const today = todayIST();
  const esc = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const lines = [columns.map(c => c.label)];
  for (const e of rows) lines.push(columns.map(c => c.key === 'alert' ? followUpAlert(e, today) : c.type === 'date' ? dmy(e[c.key]) : e[c.key]));
  return '\ufeff' + lines.map(l => l.map(esc).join(',')).join('\r\n');
}
