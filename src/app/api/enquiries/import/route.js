import { handle, json, HttpError } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { importEnquiries } from '@/lib/enquiries';
import { readEnquirySheet } from '@/lib/enquiryImport';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Admin only: add many enquiries from an Excel or CSV file. The file itself is not stored.
export const POST = handle(async req => {
  const by = requireAdmin(req);
  let form;
  try { form = await req.formData(); } catch { throw new HttpError(400, 'Please choose a file.'); }
  const file = form.get('file');
  if (!file || typeof file === 'string') throw new HttpError(400, 'Please choose a file.');
  const rows = await readEnquirySheet(file);
  if (!rows.length) throw new HttpError(400, 'No enquiries found in this file.');
  return json(await importEnquiries(rows.slice(0, 2000), by));
});
