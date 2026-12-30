import { NextResponse } from 'next/server';
import { getBookedSlots } from '@/lib/store';
import { TIME_SLOTS } from '@/lib/seedData';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const stylistId = searchParams.get('stylistId') || '';
  const date = searchParams.get('date') || '';
  const excludeId = searchParams.get('excludeId') || undefined;

  if (!stylistId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { success: false, message: 'Valid stylistId and date (YYYY-MM-DD) are required.' },
      { status: 400 }
    );
  }

  const bookedSlots = await getBookedSlots(stylistId, date, excludeId);
  const bookedSet = new Set(bookedSlots);

  const slots = TIME_SLOTS.map((time) => ({
    time,
    available: !bookedSet.has(time)
  }));

  return NextResponse.json({ success: true, stylistId, date, bookedSlots, slots });
}
