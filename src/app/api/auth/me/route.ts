import { NextResponse } from 'next/server';
import { clearAuthCookie, getSessionFromRequest, toSafeUser } from '@/lib/auth';
import { findUserById } from '@/lib/store';

export async function GET(req: Request) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ success: true, authenticated: false, user: null });
  }
  const user = await findUserById(session.id);
  if (!user) {
    await clearAuthCookie();
    return NextResponse.json({ success: true, authenticated: false, user: null });
  }
  return NextResponse.json({ success: true, authenticated: true, user: toSafeUser(user) });
}
