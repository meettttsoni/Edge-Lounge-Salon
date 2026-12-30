import { NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { countCustomers, listAllBookings, listServices, listStylists } from '@/lib/store';

export async function GET(req: Request) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });

  const [bookings, services, stylists, customers] = await Promise.all([
    listAllBookings(),
    listServices(),
    listStylists(),
    countCustomers()
  ]);

  const todayIso = new Date().toISOString().slice(0, 10);
  const validBookings = bookings.filter((b) => b.status !== 'Cancelled');
  const totalRevenue = validBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const todayCount = validBookings.filter((b) => b.date === todayIso).length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;

  return NextResponse.json({
    success: true,
    stats: {
      totalRevenue,
      totalBookings: bookings.length,
      todayCount,
      completedCount,
      activeServices: services.length,
      activeStylists: stylists.length,
      totalCustomers: customers
    }
  });
}
