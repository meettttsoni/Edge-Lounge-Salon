import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromRequest } from '@/lib/auth';
import { findBookingById, updateBooking } from '@/lib/store';
import { sendBookingEmail } from '@/lib/mailer';

const statusSchema = z.object({
  status: z.enum(['Confirmed', 'Checked In', 'In Progress', 'Completed', 'Cancelled']),
  note: z.string().max(300).optional().default('')
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });

  const { id } = await context.params;
  const booking = await findBookingById(id);
  if (!booking) return NextResponse.json({ success: false, message: 'Booking not found' }, { status: 404 });

  const body = await req.json();
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const note = parsed.data.note || `Marked as ${parsed.data.status} by salon desk.`;
  const res = await updateBooking(id, {
    status: parsed.data.status,
    updatedAt: nowIso,
    statusHistory: [
      ...booking.statusHistory,
      {
        status: parsed.data.status,
        note,
        updatedAt: nowIso,
        updatedBy: session.name
      }
    ]
  });

  if (!res.ok) {
    return NextResponse.json({ success: false, message: 'Could not update booking' }, { status: 500 });
  }

  await sendBookingEmail(res.booking, `Appointment ${parsed.data.status}`, note);
  return NextResponse.json({ success: true, booking: res.booking });
}
