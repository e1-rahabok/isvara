import { NextResponse } from 'next/server';

// A route that makes no model call, for the burst test of R-PROTECT-001: the firewall answers 429 before this code
// runs, so `ran` counts the requests that got through, and the test expects it never to pass the rate.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

let ran = 0;

export function GET() {
  ran += 1;
  return NextResponse.json({ open: true, ran }, { headers: { 'cache-control': 'no-store' } });
}
