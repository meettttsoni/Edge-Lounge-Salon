import { NextResponse } from 'next/server';
import { listServices } from '@/lib/store';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const q = (searchParams.get('search') || '').trim().toLowerCase();

  let services = await listServices();
  if (category && category !== 'All') {
    services = services.filter((s) => s.category === category);
  }
  if (q) {
    services = services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({ success: true, count: services.length, services });
}
