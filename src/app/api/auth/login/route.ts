import { NextResponse } from 'next/server';
import { z } from 'zod';
import { findUserByEmail } from '@/lib/store';
import { comparePassword, setAuthCookie, signToken, toSafeUser } from '@/lib/auth';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.')
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid credentials.' },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(parsed.data.email.toLowerCase());
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const valid = await comparePassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const token = signToken(user);
    await setAuthCookie(token);

    return NextResponse.json({ success: true, token, user: toSafeUser(user) });
  } catch (err) {
    console.error('[Login Error]', err);
    return NextResponse.json({ success: false, message: 'Sign in failed.' }, { status: 500 });
  }
}
