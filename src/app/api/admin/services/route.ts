import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromRequest } from '@/lib/auth';
import { createService } from '@/lib/store';

const serviceSchema = z.object({
  name: z.string().trim().min(3),
  category: z.enum(['Hair', 'Men & Kids', 'Skin & Facial', 'Bridal & Makeup', 'Nails', 'Spa & Rituals']),
  durationMin: z.coerce.number().int().min(15).max(360),
  price: z.coerce.number().positive(),
  description: z.string().trim().min(6),
  image: z.string().url()
});

export async function POST(req: Request) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });

  const body = await req.json();
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message || 'Invalid service data' },
      { status: 400 }
    );
  }

  const service = await createService({
    id: `srv_${Date.now()}`,
    ...parsed.data,
    featured: false
  });
  return NextResponse.json({ success: true, service }, { status: 201 });
}
