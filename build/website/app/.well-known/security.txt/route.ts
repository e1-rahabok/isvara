// /.well-known/security.txt (R-PROTECT-011, RFC 9116): where a researcher reports a fault.
// Expires is drawn at each request, 180 days ahead, so the date stays in the future and under one year ahead.
export const dynamic = 'force-dynamic';

const SITE = 'https://isvara.io';
const DAYS = 180;

export function GET() {
  const expires = new Date(Date.now() + DAYS * 86_400_000).toISOString();
  const body = [
    `Contact: ${SITE}/team#write-to-us`,
    `Expires: ${expires}`,
    `Canonical: ${SITE}/.well-known/security.txt`,
    `Preferred-Languages: en`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
