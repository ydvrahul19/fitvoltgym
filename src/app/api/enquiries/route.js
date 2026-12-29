import { handle, json, readJson } from '@/lib/http';
import { requireSession, requireAdmin } from '@/lib/auth';
import { listEnquiries, createEnquiry } from '@/lib/enquiries';

export const dynamic = 'force-dynamic';

// Admin and staff can view
export const GET = handle(async req => {
  const s = requireSession(req);
  return json({ enquiries: await listEnquiries(), session: s });
});

// Only admin can add
export const POST = handle(async req => {
  const by = requireAdmin(req);
  return json({ enquiry: await createEnquiry(await readJson(req), by) }, 201);
});
