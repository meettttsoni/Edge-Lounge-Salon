import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createUser, findUserByEmail } from '@/lib/store';
import { hashPassword, setAuthCookie, signToken, toSafeUser } from '@/lib/auth';
import { validateFullPhoneString } from '@/lib/phoneCountries';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z.string().trim().min(7, 'Please enter a valid phone number.').max(24),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
    .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character.')
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }

    const phoneCheck = validateFullPhoneString(parsed.data.phone);
    if (!phoneCheck.ok) {
      return NextResponse.json({ success: false, message: phoneCheck.message }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { success: false, message: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const user = await createUser({
      id: `usr_${Date.now()}`,
      name: parsed.data.name,
      email,
      phone: phoneCheck.formatted,
      role: 'user', // Always hardcoded server-side
      passwordHash: await hashPassword(parsed.data.password),
      createdAt: new Date().toISOString()
    });

    const token = signToken(user);
    await setAuthCookie(token);

    return NextResponse.json(
      { success: true, token, user: toSafeUser(user) },
      { status: 201 }
    );
  } catch (err) {
    console.error('[Register Error]', err);
    return NextResponse.json({ success: false, message: 'Could not create account.' }, { status: 500 });
  }
}
