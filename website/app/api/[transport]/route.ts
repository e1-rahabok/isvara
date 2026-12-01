import { createMcpHandler } from 'mcp-handler';
import { ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { generateText, stepCountIs, type ToolSet } from 'ai';
import booksManifest from '@/book/books.json';
import { loadBooksContext } from '@/site-logic/book-reading/books';
import { systemPrompt } from '@/site-logic/answering/prompt';
import { chapterListForPrompt } from '@/site-logic/book-reading/chapterIndex';
import { pickModel, MODEL_PRIMARY, GENERATION } from '@/site-logic/answering/model';
import { computeOpsScore, searchTechDocs } from '@/site-logic/answering/tools';
import { scanInjection } from '@/site-logic/answering/injectionScan';
import { cutDegenerate } from '@/site-logic/answering/loopGuard';
import { scoreFor, THRESHOLDS, type Metric } from '@/site-logic/calculators/opsScore';
import { analyse } from '@/site-logic/health-check/analyse';
import { LIVE_PREFIX, MAX_LIVE_CLUSTERS, METRICS, summariseByCluster, type LivePayload, type VmReading } from '@/site-logic/health-check/counters';
import { parseInventory } from '@/site-logic/health-check/parse';
import { FLEET_LIMITS, FLEET_LINK_MAX, FLEET_PREFIX, fleetExports, parseFleet } from '@/site-logic/health-check/fleet';
import { after } from 'next/server';
import { recordUse } from '@/site-logic/telemetry/usageLog';
import { NOT_OFFICIAL } from '@/site-logic/common/notOfficial';
import { ownOrigin } from '@/site-logic/common/deployment.mjs';

// Isvara's Model Context Protocol server. It exposes the site's grounded advisor and its pure
// instruments to any MCP client (claude.ai connectors, Claude Desktop, Claude Code, other agents),
// reusing the SAME backend modules as the web app so nothing can drift: the books loader, the system
// prompt (with the hardened Rule 4 injection guard), the model router, and the ops-score maths.
//
// The route is served over Streamable HTTP by Vercel's mcp-handler at /api/mcp (the [transport]
// segment resolves to "mcp"). Node runtime, because the tools and resources read the book Markdown
// from disk. maxDuration is generous: ask_isvara runs a full-corpus model call.
//
// ask_isvara is the same public, AI-Gateway-capped exposure as /api/chat (authless by
// design); the deterministic tools and resources cost nothing.
//
// health_check is the health check's live input (the design's "VCF Operations · MCP, connect live
// data"): the caller's own agent reads the four counters from VCF Operations, on its own network
// with its own credentials, and sends them here; the tool scores them with the site's engine
// (site-logic/health-check) and hands back a link that opens the report on /health-check. Nothing is stored: the link
// carries the per-cluster summary in its fragment, which browsers never send to a server.

export const runtime = 'nodejs';
export const maxDuration = 300;

type Book = { id: string; title: string; altitude: string; byline: string; file: string; words: number };
const BOOKS = booksManifest as Book[];

function readBook(id: string): string | null {
  const b = BOOKS.find((x) => x.id === id);
  if (!b) return null;
  try {
    return fs.readFileSync(path.join(process.cwd(), b.file), 'utf-8');
  } catch {
    return null;
  }
}

// Links the tools hand out open on this deployment, so a link from the parallel site opens the
// parallel site (R-DEPLOY-003).
const SITE = ownOrigin();
// Count each tool call for the admin digest (site-logic/telemetry/usageLog.ts), after the response and best-effort.
const counted = (tool: string) => {
  try {
    after(() => recordUse('mcp', tool));
  } catch {
    void recordUse('mcp', tool);
  }
};
// What to send per counter, as the guide measures a VM: its 5-minute averages over a month, summed up
// by the 99th percentile. The single worst interval is an outlier, not a verdict (an agent scoring
// 24-hour peaks found 11 of 14 VMs red on one-off disk spikes).
const COUNTER = (what: string) => z.number().min(0).optional().describe(`${what}: the 99th percentile of the VM's 5-minute averages over the period (the guide's measure; not the single worst interval, which is an outlier). Leave it out if you could not read it.`);
/** How the guide measures and judges these indicators, for any agent scoring a VM (each claim cites
 *  its chapter). Served with the thresholds and quoted in the scoring tools' descriptions. */
const METHOD = {
  measure: 'Each indicator is a 5-minute average per VM (disk latency at VM level, read and write averaged; not the datastore).',
  judge: 'SLA standing is the share of 5-minute intervals within the threshold over a calendar month. To sum a VM up in one value, take the 99th percentile of its 5-minute averages over a month (a day or a week is too short: it misses the month-end cycle). A peak, or a 20-second value, is an early warning, not a breach verdict.',
  classes: 'One threshold serves every class of service; classes differ only in the nines (Performance SLA: Gold 99.9%, Silver 99.8%, Bronze 99.6%). Too strict? Lower the SLA, not the threshold.',
  memory: 'Memory latency is the counter VCF Operations calls Memory|Contention (%), the 5-minute one, not Peak Memory Contention.',
  network: 'Transmit dropped packets only: the guide leaves receive drops out of the SLA because of false positives.',
  notThese: 'The 4/8/16% (CPU ready, memory) and 25/50/100 ms (disk) buckets in the guide are for profiling charts of VMs\' 99th-percentile values, not SLA thresholds.',
  cites: {
    thresholds: 'https://isvara.io/read/exec-summary/service-level-agreements#performance-sla',
    judging: 'https://isvara.io/read/part-1/service-level-agreement#the-metrics-of-slas',
    classes: 'https://isvara.io/read/part-1/service-level-agreement#class-of-service',
    percentile: 'https://isvara.io/read/part-1/performance-management#methodology',
    profilingBuckets: 'https://isvara.io/read/part-2/performance#vm-perspective',
    memory: 'https://isvara.io/read/part-3/memory#contention-metrics',
    network: 'https://isvara.io/read/part-3/cpu#contention-metrics',
    disk: 'https://isvara.io/read/part-3/consumer-objects#performance-guest-os--vm',
  },
};

/** The link that opens a live result on the health check, or null when even the slimmest summary
 *  would make an unwieldy URL (thousands of clusters). */
function liveLink(p: LivePayload): string | null {
  const enc = (x: LivePayload) => `${SITE}/health-check${LIVE_PREFIX}${zlib.deflateRawSync(Buffer.from(JSON.stringify(x))).toString('base64url')}`;
  let link = enc(p);
  if (link.length > 60000) {
    link = enc({ ...p, clusters: p.clusters.map((c) => ({ ...c, metrics: Object.fromEntries(Object.entries(c.metrics).map(([m, s]) => [m, { ...s, examples: [] }])) })) });
  }
  return link.length > 60000 ? null : link;
}

const curveNote =
  'Ops-score curve: 100 at value 0, 75 at the SLI threshold (top of green), 0 at four times the threshold. ' +
  'Bands are one threshold wide each: green 0..1x, yellow 1..2x, orange 2..3x, red 3..4x. ' +
  'Transmit-dropped packets are zero-tolerance (100 at 0, else 0).';

const handler = createMcpHandler(
  (server) => {
    // ---- Tool: grounded advisor over the Book ----------------------------------------------------
    server.registerTool(
      'ask_isvara',
      {
        title: 'Ask Isvara (iO)',
        description:
          'Ask the Isvara operations advisor a question about running a VMware Cloud Foundation / vSphere private cloud. ' +
          'Answers are grounded in the Isvara private-cloud field guide and cite the relevant sections as /read/... links ' +
          '(resolvable at https://isvara.io). Use for concepts, SLIs and thresholds, the operations score, SLAs, dashboards, ' +
          'capacity, cost, and any vSphere metric. It may also consult the current Broadcom tech docs when the guide lags. ' +
          // An agent asked this tool how to score VMs and took "the worst value in the window" from the guide's
          // daily triage list; the scoring method lives in the thresholds resource, stated once, with chapters.
          'To score VMs against the indicators (which value, which period), follow the method in the isvara://thresholds ' +
          'resource (the 99th percentile of 5-minute averages over a month) and use health_check, rather than asking here.',
        inputSchema: {
          question: z.string().min(1).describe('The operations question to answer.'),
          chapter: z
            .string()
            .optional()
            .describe('Optional reading-context hint (a book/section title) to prefer sections from.'),
        },
      },
      async ({ question, chapter }) => {
        counted('ask_isvara');
        // Reuse the site's injection pre-scan: a flagged question is forced onto the sturdy model,
        // which follows the hardened Rule 4 guard far better than the cheap tier.
        const scan = scanInjection(`${question}\n${chapter ?? ''}`);
        const model = scan.flagged ? MODEL_PRIMARY : pickModel(question);
        const tools: ToolSet = { computeOpsScore };
        if (process.env.TINYFISH_API_KEY) tools.searchTechDocs = searchTechDocs;

        const { text } = await generateText({
          model,
          system: systemPrompt(loadBooksContext(), chapterListForPrompt(), chapter),
          prompt: question,
          tools,
          stopWhen: stepCountIs(5),
          temperature: GENERATION.temperature,
          frequencyPenalty: GENERATION.frequencyPenalty,
          maxOutputTokens: GENERATION.maxOutputTokens,
        });

        // Same degeneration guard as the web chat stream, post-hoc (this call is not streamed):
        // if the model fell into a repetition loop, hand back only the sound part plus a notice
        // instead of up to 4096 tokens of noise.
        const cut = cutDegenerate(text);
        const answer = cut.tripped
          ? `${cut.text}\n\n[Answer cut short: the model began repeating itself. Please ask again.]`
          : text;

        return { content: [{ type: 'text', text: answer || 'No answer was produced. Please rephrase the question.' }] };
      },
    );

    // ---- Tool: the four-band operations score (pure maths, zero model cost) -----------------------
    server.registerTool(
      'ops_score',
      {
        title: 'Operations score',
        description:
          "Compute the book's four-band 0-100 operations score for a single measured service-level indicator. " +
          'Give the metric and its measured value (for example CPU ready 5%, disk latency 12 ms). To score a VM over ' +
          "time, give the 99th percentile of its 5-minute averages over a month, not its single worst interval (an " +
          "outlier). These thresholds are the guide's SLA indicators, one for every class of service; its 4/8/16% and " +
          '25/50/100 ms buckets are for profiling charts, not scoring. Method and chapters: the isvara://thresholds resource.',
        inputSchema: {
          metric: z
            .enum(['cpu_ready', 'mem_latency', 'disk_latency', 'dropped_packets'])
            .describe('Which SLI: cpu_ready (%), mem_latency (%), disk_latency (ms), dropped_packets (count).'),
          // .min(0) matches site-logic/answering/tools.ts: without it a negative value scored a perfect 100/green,
          // since the curve only clamps at the top end.
          value: z.number().min(0).describe('The measured value, in the metric’s unit; never negative.'),
        },
      },
      async ({ metric, value }) => {
        counted('ops_score');
        const r = scoreFor(metric as Metric, value);
        const text =
          `${r.note}\n` +
          `Score: ${r.score}/100 (${r.band} band). Threshold: ${r.threshold}${r.unit}. Breached: ${r.breach ? 'yes' : 'no'}.\n` +
          `${NOT_OFFICIAL} Say so when you pass the score on.`;
        return { content: [{ type: 'text', text }] };
      },
    );

    // ---- Tool: the estate health check on live contention counters (pure maths, zero model cost) ---
    server.registerTool(
      'health_check',
      {
        title: 'Estate health check (live)',
        description:
          'Score every cluster of a VMware Cloud Foundation / vSphere estate on the guide\'s four contention indicators, ' +
          'from per-VM counters you have read live from VCF Operations (for example through a VCF Operations MCP server, ' +
          'or its suite-api). For each VM send its name, its cluster, and over the period (the guide recommends a month, ' +
          'so the month-end cycle is in it) the 99th percentile of its 5-minute averages of: CPU ready (%), memory latency ' +
          '(%; VCF Operations calls it Memory|Contention), virtual disk latency (ms, the VM\'s, not the datastore\'s) and ' +
          'transmit dropped packets (count; receive drops are left out, as the guide does). Not the single worst interval: ' +
          'the guide treats that as an outlier. ' +
          'Returns each cluster scored on the Operations Score curve (depth = the guide\'s average of worsts, the mean of its worst 5% of VMs; breadth = VMs over the threshold), ' +
          'the findings worst first with the guide chapter for each, and a link that opens the full report on the ' +
          'isvara.io health check, where an RVTools export can be added. Nothing is stored; give the user the link.',
        inputSchema: {
          vms: z
            .array(
              z.object({
                vm: z.string().min(1).max(200).describe('The VM name.'),
                cluster: z.string().min(1).max(200).describe('The cluster the VM runs in.'),
                host: z.string().max(200).optional().describe('The ESXi host, if known.'),
                cpu_ready: COUNTER('CPU ready, %'),
                mem_latency: COUNTER('Memory latency (contention), %'),
                disk_latency: COUNTER('Virtual disk latency, ms'),
                dropped_packets: COUNTER('Transmit dropped packets, count'),
              }),
            )
            .min(1)
            .max(20000)
            .describe('One entry per VM.'),
          period: z.string().max(80).optional().describe('What the readings cover, e.g. "last 30 days".'),
          source: z.string().max(80).optional().describe('Where the counters came from. Defaults to "VCF Operations".'),
        },
      },
      async ({ vms, period, source }) => {
        counted('health_check');
        const readings: VmReading[] = vms.map((v) => ({
          vm: v.vm, cluster: v.cluster, host: v.host ?? '',
          cpu_ready: v.cpu_ready ?? NaN, mem_latency: v.mem_latency ?? NaN, disk_latency: v.disk_latency ?? NaN, dropped_packets: v.dropped_packets ?? NaN,
        }));
        if (!readings.some((r) => METRICS.some((m) => Number.isFinite(r[m])))) {
          return { content: [{ type: 'text', text: 'No counters to score: every VM is missing all four (cpu_ready, mem_latency, disk_latency, dropped_packets).' }], isError: true };
        }
        // The page opens at most this many clusters from a link, and more would only cost compute.
        const named = new Set(readings.map((r) => r.cluster)).size;
        if (named > MAX_LIVE_CLUSTERS) {
          return { content: [{ type: 'text', text: `Too many clusters (${named.toLocaleString('en-GB')}): send at most ${MAX_LIVE_CLUSTERS.toLocaleString('en-GB')} per call.` }], isError: true };
        }
        const at = new Date().toISOString();
        const from = source?.trim() || 'VCF Operations';
        // A cluster none of whose VMs carries a counter has nothing to score; the page drops it too.
        const clusters = summariseByCluster(readings).filter((c) => Object.keys(c.metrics).length);
        // The same path the page takes when it opens the link, so the scores cannot differ.
        const r = analyse(parseInventory([]), { contention: clusters, live: { at, source: from } });
        const link = liveLink({ v: 1, at, source: from, clusters });

        const lines = [
          `Isvara health check: ${r.clusters.length} ${r.clusters.length === 1 ? 'cluster' : 'clusters'}, ${r.totals.vms.toLocaleString('en-GB')} VMs, contention from ${from}${period ? ` (${period})` : ''}.`,
          `Estate score ${r.estateScore}/100 (${r.estateBand}), weighted by VMs.`,
          '',
          'Clusters, worst first:',
          ...r.clusters.map((c) => `- ${c.name}: ${c.score}/100 (${c.band})${c.worst && c.worst.score != null && c.worst.score < 75 ? `. ${c.worst.title}` : ''}`),
          '',
          r.findings.length ? 'Fix first:' : 'No findings: every cluster is inside the four indicators.',
          ...r.findings.slice(0, 10).map((f, i) => `${i + 1}. ${f.cluster}: ${f.title} (${f.score}/100). ${f.detail} Read: ${SITE}${f.cite.href}`),
          ...(r.findings.length > 10 ? [`...and ${r.findings.length - 10} more in the full report.`] : []),
          '',
          link
            ? `Open the full report on the health check (add an RVTools export there to check configuration and capacity too): ${link}`
            : 'Too many clusters for a link; the scores above are the full result.',
          'Isvara stores nothing: the link carries this summary in its fragment, which the browser never sends to the server.',
          `${NOT_OFFICIAL} Say so when you pass these scores on.`,
        ];
        return { content: [{ type: 'text', text: lines.join('\n') }] };
      },
    );

    // ---- Tool: the fleet view (the estate in Fleet Console, from VCF Operations; zero model cost) -------
    const where = {
      vcenter: z.string().max(200).optional().describe('The vCenter it belongs to (VCF Operations knows each object\'s vCenter).'),
      datacenter: z.string().max(200).optional(),
    };
    server.registerTool(
      'fleet_view',
      {
        title: 'Fleet view (live estate)',
        description:
          'Open a VMware Cloud Foundation / vSphere estate read from VCF Operations in Isvara\'s Fleet Console (a vSphere ' +
          'Client-style view of every vCenter, cluster, host, VM and datastore, with an executive scorecard, capacity, VCF ' +
          'readiness and findings), just as an RVTools export opens there, and score every cluster with Isvara\'s ' +
          'guide-grounded health check, contention included. Read the inventory with your VCF Operations tools (its own ' +
          'MCP server or the suite-api), for each VM also the four counters (the 99th percentile of its 5-minute averages ' +
          'over the period, a month by the guide\'s advice), and send it. Leave out what you could not read; never guess a ' +
          'value. Returns the scores, the findings with the guide chapter for each, and a link that opens the fleet view. ' +
          'Nothing is stored: the link carries the data in its fragment; for an estate too large for a link, the reply ' +
          'says to save the same JSON you sent as a .json file and drop it on https://isvara.io/fleet.',
        inputSchema: {
          vcenters: z.array(z.object({ name: z.string().min(1).max(200), version: z.string().max(40).optional(), build: z.string().max(40).optional() }))
            .max(FLEET_LIMITS.vcenters).optional().describe('The vCenters, with their version and build where known.'),
          clusters: z.array(z.object({
            name: z.string().min(1).max(200), ...where,
            ha_enabled: z.boolean().optional(), admission_control: z.boolean().optional(), failover_level: z.number().min(0).optional(),
            drs_enabled: z.boolean().optional(), drs_behaviour: z.string().max(40).optional().describe('e.g. fullyAutomated, partiallyAutomated, manual.'),
          })).max(FLEET_LIMITS.clusters).optional(),
          hosts: z.array(z.object({
            name: z.string().min(1).max(200), ...where, cluster: z.string().max(200).optional(),
            cpu_model: z.string().max(200).optional(), cpu_mhz: z.number().min(0).optional(), sockets: z.number().min(0).optional(),
            cores: z.number().min(0).optional().describe('Physical cores in all.'), ht_active: z.boolean().optional(),
            memory_gb: z.number().min(0).optional(), cpu_usage_pct: z.number().min(0).optional(), memory_usage_pct: z.number().min(0).optional(),
            esxi_version: z.string().max(40).optional().describe('e.g. 8.0.3'), esxi_build: z.string().max(40).optional(),
            vendor: z.string().max(200).optional(), model: z.string().max(200).optional(), maintenance: z.boolean().optional(),
          })).max(FLEET_LIMITS.hosts).optional(),
          vms: z.array(z.object({
            name: z.string().min(1).max(200), ...where, cluster: z.string().max(200).optional(), host: z.string().max(200).optional(),
            powered_on: z.boolean().optional(), template: z.boolean().optional(), vcpus: z.number().min(0).optional(),
            memory_gb: z.number().min(0).optional(), provisioned_gb: z.number().min(0).optional(), used_gb: z.number().min(0).optional(),
            guest_os: z.string().max(200).optional(), hw_version: z.string().max(40).optional().describe('e.g. vmx-19'),
            cpu_ready: COUNTER('CPU ready, %'), mem_latency: COUNTER('Memory latency (VCF Operations: Memory|Contention), %'),
            disk_latency: COUNTER('Virtual disk latency, ms'), dropped_packets: COUNTER('Transmit dropped packets, count'),
          })).min(1).max(FLEET_LIMITS.vms).describe('Every VM, with its cluster and host.'),
          datastores: z.array(z.object({
            name: z.string().min(1).max(200), ...where, cluster: z.string().max(200).optional(), type: z.string().max(40).optional(),
            capacity_gb: z.number().min(0).optional(), free_gb: z.number().min(0).optional(), provisioned_gb: z.number().min(0).optional(),
            hosts: z.array(z.string().max(200)).max(200).optional(),
          })).max(FLEET_LIMITS.datastores).optional(),
          period: z.string().max(80).optional().describe('What the counters cover, e.g. "last 30 days".'),
          source: z.string().max(80).optional().describe('Where the data came from. Defaults to "VCF Operations".'),
        },
      },
      async (args) => {
        counted('fleet_view');
        const input = parseFleet({ ...args, at: new Date().toISOString() });
        const exports = fleetExports(input);
        const readings = exports.flatMap((x) => x.readings);
        const r = analyse(parseInventory(exports.flatMap((x) => x.tables)), { readings });
        const enc = `${SITE}/fleet${FLEET_PREFIX}${zlib.deflateRawSync(Buffer.from(JSON.stringify(input))).toString('base64url')}`;
        const link = enc.length <= FLEET_LINK_MAX ? enc : null;
        const lines = [
          `Isvara fleet view: ${exports.length} ${exports.length === 1 ? 'vCenter' : 'vCenters'}, ${r.totals.clusters} clusters, ${r.totals.hosts} hosts, ${r.totals.vms.toLocaleString('en-GB')} VMs, from ${input.source || 'VCF Operations'}${input.period ? ` (${input.period})` : ''}.`,
          `Estate score ${r.estateScore}/100 (${r.estateBand}), weighted by VMs${r.contention ? `; contention from ${r.contention.vms.toLocaleString('en-GB')} VMs` : '; no counters were sent, so contention is not scored'}.`,
          '',
          'Clusters, worst first:',
          ...r.clusters.map((c) => `- ${c.name}: ${c.scored ? `${c.score}/100 (${c.band})` : 'not scored'}${c.worst && c.worst.score != null && c.worst.score < 75 ? `. ${c.worst.title}` : ''}`),
          '',
          r.findings.length ? 'Fix first:' : 'No findings: every cluster is inside the guide\'s rules.',
          ...r.findings.slice(0, 10).map((f, i) => `${i + 1}. ${f.cluster}: ${f.title} (${f.score}/100). ${f.detail} Read: ${SITE}${f.cite.href}`),
          ...(r.findings.length > 10 ? [`...and ${r.findings.length - 10} more in the fleet view.`] : []),
          ...(r.skipped.length ? ['', `Not checked (not sent): ${r.skipped.join('; ')}.`] : []),
          '',
          link
            ? `Open the fleet view (every vCenter in Fleet Console, with these checks on each cluster): ${link}`
            : 'This estate is too large for a link. Save the same JSON you sent to this tool (the vcenters, clusters, hosts, vms and datastores) as a .json file, then open https://isvara.io/fleet and drop the file on it.',
          'Isvara stores nothing: the link carries the data in its fragment, which the browser never sends to the server.',
          `${NOT_OFFICIAL} Say so when you pass these scores on.`,
        ];
        return { content: [{ type: 'text', text: lines.join('\n') }] };
      },
    );

    // ---- Resource: the cite-able chapter index (discovery) ----------------------------------------
    server.registerResource(
      'chapter-index',
      'isvara://index',
      {
        title: 'Isvara chapter index',
        description: 'Every cite-able chapter of the Book (the Executive Summary and Parts 1 to 4), each with its /read deep-link.',
        mimeType: 'text/plain',
      },
      async (uri) => ({ contents: [{ uri: uri.href, text: chapterListForPrompt() }] }),
    );

    // ---- Resource: the SLI thresholds and the ops-score curve -------------------------------------
    server.registerResource(
      'thresholds',
      'isvara://thresholds',
      {
        title: 'SLI thresholds and ops-score curve',
        description: "The book's service-level indicators, their thresholds, how the 0-100 score is derived, and how the guide measures and judges a VM against them (with chapters).",
        mimeType: 'application/json',
      },
      async (uri) => ({
        contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify({ thresholds: THRESHOLDS, curve: curveNote, method: METHOD }, null, 2) }],
      }),
    );

    // ---- Resource: the source Markdown of a book, by id ------------------------------------------
    server.registerResource(
      'book',
      new ResourceTemplate('isvara://book/{id}', {
        list: async () => ({
          resources: BOOKS.map((b) => ({
            uri: `isvara://book/${b.id}`,
            name: `${b.title} (${b.altitude})`,
            description: `${b.byline}. ~${b.words.toLocaleString('en-GB')} words.`,
            mimeType: 'text/markdown',
          })),
        }),
      }),
      {
        title: 'Book source (Markdown)',
        description: 'The full Markdown of one book. Ids: ' + BOOKS.map((b) => b.id).join(', ') + '.',
        mimeType: 'text/markdown',
      },
      async (uri, { id }) => {
        const md = readBook(String(id));
        if (md == null) {
          return { contents: [{ uri: uri.href, text: `Unknown book id "${String(id)}". Valid ids: ${BOOKS.map((b) => b.id).join(', ')}.` }] };
        }
        return { contents: [{ uri: uri.href, mimeType: 'text/markdown', text: md }] };
      },
    );
  },
  {
    serverInfo: { name: 'isvara', version: '1.0.0' },
    // Advertise the primitives we register so clients enumerate them.
    capabilities: { tools: {}, resources: {} },
  },
  {
    basePath: '/api', // the [transport] segment lives at /api/[transport]; clients connect to /api/mcp
    maxDuration: 300,
    verboseLogs: false,
    // The legacy SSE transport needs a redis:// connection we don't run. Without this flag a hit on
    // /api/sse or /api/message throws "redisUrl is required" as an unhandledRejection and the
    // request hangs to maxDuration; with it, both paths return a clean 404.
    disableSse: true,
  },
);

// mcp-handler leaves an unparseable JSON body unanswered: the promise never settles, so the request
// hangs to maxDuration (300s) and pins a serverless invocation. A malformed or empty POST body is
// something any scanner sends, so validate the body ourselves first and answer with the JSON-RPC
// parse error the spec defines (-32700). Only POST carries a body; GET/DELETE pass straight through.
async function guardedPost(req: Request): Promise<Response> {
  const ct = req.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    const body = await req.text();
    try {
      if (body.trim() === '') throw new Error('empty body');
      JSON.parse(body);
    } catch {
      return Response.json(
        { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } },
        { status: 400 },
      );
    }
    // the body stream is spent, so hand the handler a fresh request carrying the same bytes
    return handler(new Request(req.url, { method: 'POST', headers: req.headers, body }));
  }
  return handler(req);
}

export { handler as GET, handler as DELETE };
export { guardedPost as POST };
