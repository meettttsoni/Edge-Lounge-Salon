import { NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { listAllBookings } from '@/lib/store';

export async function GET(req: Request) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });

  const bookings = await listAllBookings();
  return NextResponse.json({ success: true, count: bookings.length, bookings });
}
