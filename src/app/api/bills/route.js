import { handle, json, readJson } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { listBills, createBill } from '@/lib/bills';

export const dynamic = 'force-dynamic';

export const GET = handle(async req => {
  requireUser(req);
  return json({ bills: await listBills() });
});

export const POST = handle(async req => {
  requireUser(req);
  return json({ bill: await createBill(await readJson(req)) }, 201);
});
