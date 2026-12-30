import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromRequest } from '@/lib/auth';
import { findBookingById, updateBooking } from '@/lib/store';
import { TIME_SLOTS } from '@/lib/seedData';
import { sendBookingEmail } from '@/lib/mailer';

const patchSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('cancel') }),
  z.object({
    action: z.literal('reschedule'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date.'),
    timeSlot: z.string().refine((v) => TIME_SLOTS.includes(v), 'Invalid time slot.')
  })
]);

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ success: false, message: 'Authentication required.' }, { status: 401 });
  }

  const { id } = await context.params;
  const booking = await findBookingById(id);
  if (!booking) {
    return NextResponse.json({ success: false, message: 'Appointment not found.' }, { status: 404 });
  }
  if (booking.userId !== session.id && session.role !== 'admin') {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }
  if (['Completed', 'Cancelled'].includes(booking.status)) {
    return NextResponse.json(
      { success: false, message: `Cannot modify a ${booking.status.toLowerCase()} appointment.` },
      { status: 400 }
    );
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message || 'Invalid request.' },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();

  if (parsed.data.action === 'cancel') {
    const res = await updateBooking(id, {
      status: 'Cancelled',
      updatedAt: nowIso,
      statusHistory: [
        ...booking.statusHistory,
        {
          status: 'Cancelled',
          note: 'Cancelled by guest.',
          updatedAt: nowIso,
          updatedBy: session.name
        }
      ]
    });
    if (!res.ok) {
      return NextResponse.json({ success: false, message: 'Could not cancel appointment.' }, { status: 500 });
    }
    await sendBookingEmail(res.booking, 'Appointment Cancelled');
    return NextResponse.json({ success: true, booking: res.booking });
  }

  const res = await updateBooking(id, {
    date: parsed.data.date,
    timeSlot: parsed.data.timeSlot,
    status: 'Confirmed',
    updatedAt: nowIso,
    statusHistory: [
      ...booking.statusHistory,
      {
        status: 'Confirmed',
        note: `Rescheduled to ${parsed.data.date} at ${parsed.data.timeSlot}.`,
        updatedAt: nowIso,
        updatedBy: session.name
      }
    ]
  });

  if (!res.ok) {
    if (res.conflict) {
      return NextResponse.json(
        { success: false, message: 'That time slot is already booked. Please choose another.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, message: 'Could not reschedule.' }, { status: 500 });
  }

  await sendBookingEmail(res.booking, 'Appointment Rescheduled');
  return NextResponse.json({ success: true, booking: res.booking });
}
