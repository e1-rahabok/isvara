import { tool } from 'ai';
import { z } from 'zod';
import { scoreFor, type Metric } from '../calculators/opsScore';

// The operations instruments, exposed as a tool the agent can call. The scoring maths itself lives
// in site-logic/calculators/opsScore.ts (pure, client-safe) so the interactive Tools page shares the same curve.
// The scoring curve is a faithful approximation.

export const computeOpsScore = tool({
  description:
    'Compute the four-band operations score (0-100) for a specific MEASURED value against the book thresholds (CPU ready time, memory latency, disk latency, or dropped packets). Use ONLY when the user supplies an actual measured value to evaluate, e.g. "CPU ready time is 5%". Do NOT call it for the threshold definitions themselves, for writing an SLA, or for general/conceptual questions with no measured value.',
  inputSchema: z.object({
    metric: z.enum(['cpu_ready', 'mem_latency', 'disk_latency', 'dropped_packets']),
    // Non-negative: these metrics cannot physically be negative, and the curve would otherwise
    // clamp a negative (typo'd) reading to a perfect green 100. A schema reject surfaces as a
    // tool-input error the model explains in text instead.
    value: z.number().min(0).describe('the measured value, in the metric unit (percent, ms, or count); never negative'),
  }),
  execute: async ({ metric, value }) => scoreFor(metric as Metric, value),
});

// Live lookup for anything the guide does not cover, via the TinyFish Search API. Two passes so an
// out-of-guide question rarely comes back empty-handed: first the official Broadcom documentation
// (site:techdocs.broadcom.com), then — only when that finds nothing — the wider web scoped to
// VMware/Broadcom. Each pass retries once on a network failure. Every result carries its EXACT page
// URL and source host so the model can cite it. Degrades to a clear guidance payload (never a bare
// failure) when TINYFISH_API_KEY is absent or the upstream is down.
type SearchResultItem = { title: string; url: string; source: string; snippet: string };
type RawResult = { title?: string; url?: string; snippet?: string };

async function tinyfish(query: string, key: string): Promise<RawResult[] | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const params = new URLSearchParams({
        query,
        purpose: 'Cite current official VMware Cloud Foundation / vSphere / Broadcom sources',
      });
      const res = await fetch(`https://api.search.tinyfish.ai/?${params.toString()}`, {
        headers: { 'X-API-Key': key },
        signal: AbortSignal.timeout(7000), // a hung upstream must not stall the streamed answer
      });
      if (!res.ok) continue; // upstream hiccup: one retry
      const data = (await res.json()) as { results?: RawResult[] };
      return data.results ?? [];
    } catch {
      /* timeout / network: one retry */
    }
  }
  return null; // both attempts failed
}

function toItems(raw: RawResult[], hostFilter?: string): SearchResultItem[] {
  const out: SearchResultItem[] = [];
  for (const r of raw) {
    if (typeof r.url !== 'string') continue;
    let host: string;
    try {
      host = new URL(r.url).hostname;
    } catch {
      continue; // malformed URL: never surface it as a citable source
    }
    if (hostFilter && host !== hostFilter) continue;
    out.push({ title: r.title ?? '', url: r.url, source: host, snippet: (r.snippet ?? '').slice(0, 300) });
    if (out.length >= 5) break;
  }
  return out;
}

export const searchTechDocs = tool({
  description:
    'Search for current VMware / Broadcom information the reference guide does not contain: newer product versions or features, changed defaults, products the guide does not cover (e.g. vDefend, VKS), or any term you cannot find in the guide. Searches the official docs (techdocs.broadcom.com) first and falls back to the wider web. Do NOT use it for topics the guide already explains, such as the SLI thresholds or the operations score. Returns up to 5 results, each with a title, the EXACT page URL, and its source site. You MUST cite the exact page URL of every result you use, never a bare homepage.',
  inputSchema: z.object({
    query: z.string().min(1).max(300).describe('a focused search query, e.g. "vSAN ESA disk requirements"'),
  }),
  execute: async ({ query }): Promise<{ scope: 'techdocs' | 'web' | 'none'; results: SearchResultItem[]; note?: string; error?: string }> => {
    const key = process.env.TINYFISH_API_KEY;
    if (!key) {
      return {
        scope: 'none', results: [],
        error: 'search unavailable',
        note: 'Live search is not configured. Say plainly that the guide does not cover this and that you could not verify externally; point the reader at https://techdocs.broadcom.com. Do not answer from memory as if verified.',
      };
    }
    // Pass 1: the official documentation.
    const official = await tinyfish(`site:techdocs.broadcom.com ${query}`, key);
    if (official) {
      const items = toItems(official, 'techdocs.broadcom.com');
      if (items.length) {
        return { scope: 'techdocs', results: items, note: 'Official Broadcom documentation. Cite the exact page URL of each result you use.' };
      }
    }
    // Pass 2: the wider web, scoped to the ecosystem — only when techdocs had nothing.
    const wide = await tinyfish(`VMware Broadcom ${query}`, key);
    if (wide) {
      const items = toItems(wide);
      if (items.length) {
        return {
          scope: 'web', results: items,
          note: 'These come from the wider web, NOT the reference guide or official docs. For anything you use, name the source site and cite its exact URL; present it as external information.',
        };
      }
    }
    return {
      scope: 'none', results: [],
      error: 'no results',
      note: 'Neither the official docs nor the wider web returned anything usable. Say the guide does not cover this and you could not verify externally; suggest https://techdocs.broadcom.com. Do not invent an answer.',
    };
  },
});
