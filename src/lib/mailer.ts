import nodemailer from 'nodemailer';
import type { Booking } from './types';

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export async function sendBookingEmail(booking: Booking, headline: string, note?: string) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 587;
  const from = process.env.MAIL_FROM || user || 'no-reply@edgeloungesalon.in';

  if (!user || !pass || !booking.customerEmail) {
    return { status: 'skipped' as const };
  }

  const serviceRows = booking.services
    .map(
      (s) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #ede5d8;">${s.name}</td><td style="padding:8px 0;border-bottom:1px solid #ede5d8;text-align:right;">${formatINR(s.price)}</td></tr>`
    )
    .join('');

  const html = `
    <div style="font-family:Georgia,serif;background:#faf7f2;padding:28px;color:#231914;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5dccb;">
        <div style="background:#231914;color:#faf7f2;padding:24px 28px;">
          <div style="font-size:11px;letter-spacing:2.4px;text-transform:uppercase;color:#c9a96e;">EDGE — The Lounge Salon</div>
          <h1 style="margin:8px 0 0;font-size:24px;font-weight:400;">${headline}</h1>
        </div>
        <div style="padding:26px 28px;font-family:Arial,sans-serif;font-size:14px;line-height:1.6;">
          <p style="margin:0 0 12px;">Dear ${booking.customerName},</p>
          <p style="margin:0 0 14px;">Booking <strong>#${booking.bookingCode}</strong> is currently <strong>${booking.status}</strong>.</p>
          <p style="margin:0 0 6px;"><strong>Date:</strong> ${booking.date} · <strong>Time:</strong> ${booking.timeSlot}</p>
          <p style="margin:0 0 16px;"><strong>Stylist:</strong> ${booking.stylistName}</p>
          <table style="width:100%;border-collapse:collapse;margin-bottom:14px;">${serviceRows}</table>
          <p style="margin:0;text-align:right;font-size:16px;"><strong>Total (incl. 18% GST): ${formatINR(booking.totalAmount)}</strong></p>
          ${note ? `<p style="margin:16px 0 0;padding:12px 14px;background:#f3ece1;border-left:3px solid #c9a96e;">${note}</p>` : ''}
          <p style="margin:22px 0 0;font-size:12px;color:#6e6055;">Bodakdev · Nehrunagar · C.G. Road, Ahmedabad · Est. 2009</p>
        </div>
      </div>
    </div>
  `;

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });
    await transporter.sendMail({
      from,
      to: booking.customerEmail,
      subject: `${headline} — #${booking.bookingCode}`,
      html
    });
    return { status: 'sent' as const };
  } catch (err) {
    console.error('[EDGE Mail Error]', (err as Error).message);
    return { status: 'failed' as const };
  }
}
