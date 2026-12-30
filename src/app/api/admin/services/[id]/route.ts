import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromRequest } from '@/lib/auth';
import { deleteService, updateService } from '@/lib/store';

const patchServiceSchema = z.object({
  name: z.string().trim().min(3).optional(),
  category: z.enum(['Hair', 'Men & Kids', 'Skin & Facial', 'Bridal & Makeup', 'Nails', 'Spa & Rituals']).optional(),
  durationMin: z.coerce.number().int().min(15).max(360).optional(),
  price: z.coerce.number().positive().optional(),
  description: z.string().trim().min(6).optional(),
  image: z.string().url().optional()
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: 'Invalid service update' }, { status: 400 });
  }

  const updated = await updateService(id, parsed.data);
  if (!updated) return NextResponse.json({ success: false, message: 'Service not found' }, { status: 404 });
  return NextResponse.json({ success: true, service: updated });
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });

  const { id } = await context.params;
  const removed = await deleteService(id);
  if (!removed) return NextResponse.json({ success: false, message: 'Service not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
