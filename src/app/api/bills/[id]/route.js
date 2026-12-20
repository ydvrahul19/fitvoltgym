import { handle, json, readJson, HttpError } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { getBill, updateBill, deleteBill } from '@/lib/bills';

export const dynamic = 'force-dynamic';

export const GET = handle(async (req, { params }) => {
  requireUser(req);
  const bill = await getBill((await params).id);
  if (!bill) throw new HttpError(404, 'Bill not found.');
  return json({ bill });
});

export const PUT = handle(async (req, { params }) => {
  requireUser(req);
  return json({ bill: await updateBill((await params).id, await readJson(req)) });
});

export const DELETE = handle(async (req, { params }) => {
  requireUser(req);
  if (!(await deleteBill((await params).id))) throw new HttpError(404, 'Bill not found.');
  return json({ ok: true });
});
