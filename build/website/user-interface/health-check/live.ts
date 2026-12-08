// Opening a link from the MCP server: health_check hands the agent /health-check#live=<payload> (the
// per-cluster summary, site-logic/health-check/counters.ts) and fleet_view hands it /fleet#fleet=<payload> (the
// estate, site-logic/health-check/fleet.ts), each JSON deflated and base64url-encoded. The fragment never reaches
// the server; it is decoded here, in the browser, and parsed strictly, since anyone can craft a link.
import { LIVE_PREFIX, parseLive, type LivePayload } from '@/site-logic/health-check/counters';
import type { Wording } from '@/site-logic/wording/WordingProvider';

export const isLiveHash = (hash: string) => hash.startsWith(LIVE_PREFIX);
// The MCP tools never write a link over 60k characters; a crafted one is refused before it is
// decoded, and what it inflates to is capped, so a deflate bomb cannot exhaust the tab.
const MAX_LINK = 100_000;
const MAX_JSON = 8 * 1024 * 1024;

/** The JSON a link's fragment carries after `prefix`; `what` names it in the errors ("live link"). */
export async function readDeflatedHash(hash: string, prefix: string, what: string, wording: Wording): Promise<unknown> {
  if (hash.length > MAX_LINK) throw new Error(wording('health-check', 'link-too-long', { what }));
  const damaged = wording('health-check', 'link-damaged', { what });
  const b64 = hash.slice(prefix.length).replace(/-/g, '+').replace(/_/g, '/');
  let bytes: Uint8Array<ArrayBuffer>;
  try {
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  } catch {
    throw new Error(damaged);
  }
  if (typeof DecompressionStream === 'undefined') throw new Error(wording('health-check', 'link-no-inflate', { what }));
  let text = '';
  let tooBig = false;
  try {
    const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    const decoder = new TextDecoder();
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_JSON) { tooBig = true; await reader.cancel(); break; }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } catch {
    throw new Error(damaged);
  }
  if (tooBig) throw new Error(wording('health-check', 'link-too-large', { what }));
  try { return JSON.parse(text); } catch { throw new Error(damaged); }
}

export async function readLiveHash(hash: string, wording: Wording): Promise<LivePayload> {
  return parseLive(await readDeflatedHash(hash, LIVE_PREFIX, wording('health-check', 'link-name-live'), wording), wording);
}
