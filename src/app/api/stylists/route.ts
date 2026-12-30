import { NextResponse } from 'next/server';
import { listStylists } from '@/lib/store';

export async function GET() {
  const stylists = await listStylists();
  return NextResponse.json({ success: true, stylists });
}
