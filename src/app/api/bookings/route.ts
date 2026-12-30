import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromRequest } from '@/lib/auth';
import { findUserById, insertBooking, listServices, listStylists, listUserBookings } from '@/lib/store';
import { TIME_SLOTS } from '@/lib/seedData';
import { sendBookingEmail } from '@/lib/mailer';
import { validateFullPhoneString } from '@/lib/phoneCountries';
import type { Booking } from '@/lib/types';

const createBookingSchema = z.object({
  serviceIds: z.array(z.string()).min(1, 'Please select at least one service.'),
  stylistId: z.string().min(1, 'Please select a stylist.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Please choose a valid date.'),
  timeSlot: z.string().refine((val) => TIME_SLOTS.includes(val), 'Invalid time slot.'),
  notes: z.string().max(400).optional().default(''),
  customerPhone: z.string().trim().min(7).max(24).optional()
});

export async function GET(req: Request) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ success: false, message: 'Authentication required.' }, { status: 401 });
  }
  const bookings = await listUserBookings(session.id);
  return NextResponse.json({ success: true, count: bookings.length, bookings });
}

export async function POST(req: Request) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ success: false, message: 'Please sign in to confirm your booking.' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid booking details.' },
        { status: 400 }
      );
    }

    const [allServices, allStylists, user] = await Promise.all([
      listServices(),
      listStylists(),
      findUserById(session.id)
    ]);

    const selectedServices = allServices.filter((s) => parsed.data.serviceIds.includes(s.id));
    if (selectedServices.length === 0) {
      return NextResponse.json({ success: false, message: 'Selected services were not found.' }, { status: 400 });
    }

    const stylist = allStylists.find((st) => st.id === parsed.data.stylistId);
    if (!stylist) {
      return NextResponse.json({ success: false, message: 'Selected stylist was not found.' }, { status: 400 });
    }

    const rawPhone = parsed.data.customerPhone || user?.phone || '';
    const phoneCheck = validateFullPhoneString(rawPhone);
    if (!phoneCheck.ok) {
      return NextResponse.json({ success: false, message: phoneCheck.message }, { status: 400 });
    }

    // Server-side price, duration & 18% GST calculation (never trust client totals)
    const subtotal = selectedServices.reduce((sum, s) => sum + s.price, 0);
    const gstAmount = Math.round(subtotal * 0.18);
    const totalAmount = subtotal + gstAmount;
    const totalDurationMin = selectedServices.reduce((sum, s) => sum + s.durationMin, 0);

    const nowIso = new Date().toISOString();
    const codeSuffix = Date.now().toString().slice(-6);
    const booking: Booking = {
      id: `bk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      bookingCode: `EDGE${codeSuffix}`,
      userId: session.id,
      customerName: user?.name || session.name,
      customerEmail: user?.email || session.email,
      customerPhone: phoneCheck.formatted,
      serviceIds: selectedServices.map((s) => s.id),
      services: selectedServices.map((s) => ({
        id: s.id,
        name: s.name,
        durationMin: s.durationMin,
        price: s.price
      })),
      stylistId: stylist.id,
      stylistName: stylist.name,
      date: parsed.data.date,
      timeSlot: parsed.data.timeSlot,
      totalDurationMin,
      subtotal,
      gstAmount,
      totalAmount,
      notes: parsed.data.notes || '',
      status: 'Confirmed',
      statusHistory: [
        {
          status: 'Confirmed',
          note: `Appointment confirmed with ${stylist.name}.`,
          updatedAt: nowIso,
          updatedBy: 'EDGE Booking Engine'
        }
      ],
      createdAt: nowIso,
      updatedAt: nowIso
    };

    const result = await insertBooking(booking);
    if (!result.ok) {
      return NextResponse.json(
        {
          success: false,
          code: 'SLOT_TAKEN',
          message: `Sorry, ${stylist.name} is already booked at ${parsed.data.timeSlot} on ${parsed.data.date}. Please choose another slot.`
        },
        { status: 409 }
      );
    }

    const email = await sendBookingEmail(result.booking, 'Appointment Confirmed');
    return NextResponse.json(
      { success: true, booking: result.booking, email },
      { status: 201 }
    );
  } catch (err) {
    console.error('[Create Booking Error]', err);
    return NextResponse.json({ success: false, message: 'Could not confirm booking.' }, { status: 500 });
  }
}
