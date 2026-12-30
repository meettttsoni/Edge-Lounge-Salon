import { NextResponse } from 'next/server';
import { hasMongo } from '@/lib/db';

export async function GET() {
  return NextResponse.json({
    success: true,
    service: 'EDGE Salon API',
    status: 'running',
    storage: hasMongo() ? 'mongodb' : 'memory',
    timestamp: new Date().toISOString()
  });
}
