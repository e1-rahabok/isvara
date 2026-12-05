import { NextResponse } from 'next/server';
import { healthReport } from '@/site-logic/answering/health.mjs';

// The health address that the outside check reads every 5 minutes (R-WS-028): no model call, no store write.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json(healthReport(), { headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}
