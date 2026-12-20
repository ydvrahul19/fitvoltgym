// Share link for a member: /bill/<secret-token> opens their bill as a PDF. No login needed,
// but the token is long and random, so bills cannot be guessed.
import { getBillByToken } from '@/lib/bills';
import { billPdf, billFileName } from '@/lib/invoicePdf';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req, { params }) {
  try {
    const bill = await getBillByToken((await params).token);
    if (!bill) return new Response('This bill link is not valid. Please ask FitVolt Gym for a new link.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    return new Response(await billPdf(bill), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${billFileName(bill)}"`,
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  } catch (e) {
    console.error(e);
    return new Response('Could not open the bill right now. Please try again in a minute.', { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}
