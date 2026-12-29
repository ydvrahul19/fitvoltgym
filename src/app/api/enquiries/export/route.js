import { handle } from '@/lib/http';
import { requireSession } from '@/lib/auth';
import { listEnquiries } from '@/lib/enquiries';
import { enquiriesXlsx, enquiriesCsv } from '@/lib/enquiryExport';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const GET = handle(async req => {
  requireSession(req);
  const rows = await listEnquiries();
  const csv = new URL(req.url).searchParams.get('format') === 'csv';
  const d = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const body = csv ? enquiriesCsv(rows) : await enquiriesXlsx(rows);
  return new Response(body, {
    headers: {
      'Content-Type': csv ? 'text/csv; charset=utf-8' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="FitVolt-Enquiries-${d}.${csv ? 'csv' : 'xlsx'}"`,
      'Cache-Control': 'no-store',
    },
  });
});
