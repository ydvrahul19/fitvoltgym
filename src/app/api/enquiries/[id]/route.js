import { handle, json, readJson, HttpError } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { updateEnquiry, deleteEnquiry } from '@/lib/enquiries';

export const dynamic = 'force-dynamic';

// Only admin can edit or delete
export const PUT = handle(async (req, { params }) => {
  const by = requireAdmin(req);
  return json({ enquiry: await updateEnquiry((await params).id, await readJson(req), by) });
});

export const DELETE = handle(async (req, { params }) => {
  requireAdmin(req);
  if (!(await deleteEnquiry((await params).id))) throw new HttpError(404, 'Enquiry not found.');
  return json({ ok: true });
});
