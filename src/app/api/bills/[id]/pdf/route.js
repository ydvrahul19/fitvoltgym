import { handle, HttpError } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { getBill } from '@/lib/bills';
import { billPdf, billFileName } from '@/lib/invoicePdf';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const GET = handle(async (req, { params }) => {
  requireUser(req);
  const bill = await getBill((await params).id);
  if (!bill) throw new HttpError(404, 'Bill not found.');
  const download = new URL(req.url).searchParams.get('download') === '1';
  return new Response(await billPdf(bill), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${billFileName(bill)}"`,
      'Cache-Control': 'no-store',
    },
  });
});
