import { handle, json } from '@/lib/http';
import { currentUser } from '@/lib/auth';

export const GET = handle(async req => json({ user: currentUser(req) }));
