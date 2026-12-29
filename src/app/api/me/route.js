import { handle, json } from '@/lib/http';
import { currentUser, currentSession } from '@/lib/auth';

export const GET = handle(async req => json({ user: currentUser(req), session: currentSession(req) }));
