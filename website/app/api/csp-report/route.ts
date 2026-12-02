import { reportLine } from '@/site-logic/common/cspReport.mjs';

// Where the browser reports a violation of the script policy (R-PROTECT-009). One log line for each report:
// the directive and the blocked address without its query. Nothing is stored, and the page's text and the
// visitor's address are never read into the line. Always 204, so a report never shows an error to anyone.
export const runtime = 'nodejs';

const MAX_BYTES = 16_384;

export async function POST(req: Request) {
  try {
    const text = await req.text();
    if (text.length <= MAX_BYTES) {
      const line = reportLine(JSON.parse(text));
      if (line) console.log(line);
    }
  } catch {
    /* a body that is no JSON is no report */
  }
  return new Response(null, { status: 204 });
}
