import { NextResponse, type NextRequest } from 'next/server';
import { policy, REPORT_ONLY } from '@/site-logic/common/csp.mjs';
import { noFlash } from '@/site-logic/common/noFlash';

// The script policy of the pages drawn per request (R-PROTECT-009): a nonce in the policy, and the same nonce on
// the request so Next puts it on the scripts it adds. The pages built once carry hashes instead
// (scripts/csp-hashes.mjs), so the matcher names only the pages drawn per request (the admin pages, the hidden Fleet Console and the tutorial's contents page, which reads what the deployment has connected), and the static pages stay static (R-PERF-001).
async function hash(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return `'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`;
}

export async function middleware(request: NextRequest) {
  // The Fleet Console is hidden until its checks come from the catalog (R-TOOL-007): the page and its static files answer 404.
  const { pathname } = request.nextUrl;
  if (pathname === '/fleet' || pathname.startsWith('/fleet/') || pathname === '/fleet-console' || pathname.startsWith('/fleet-console/')) {
    return NextResponse.rewrite(new URL('/not-found-fleet-hidden', request.url), { status: 404 });
  }
  const nonce = btoa(crypto.randomUUID());
  // The layout's pre-paint theme script carries no nonce; its text is fixed, so its hash is named.
  const value = policy({ nonce, scripts: [await hash(noFlash)] });
  const headers = new Headers(request.headers);
  headers.set('x-nonce', nonce);
  headers.set(REPORT_ONLY, value);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set(REPORT_ONLY, value);
  return response;
}

export const config = { matcher: ['/admin/:path*', '/how-its-built', '/fleet', '/fleet/:path*', '/fleet-console', '/fleet-console/:path*'] };
