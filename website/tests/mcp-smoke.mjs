// MCP handshake smoke test. Connects the official MCP client to a running Isvara MCP server over
// Streamable HTTP and exercises everything that does NOT need the model: tools/list, resources/list,
// ops_score, and the index/thresholds/book resources. Start `npm run dev`, then `npm run mcp:smoke`
// (or MCP_URL=https://isvara.io/api/mcp npm run mcp:smoke against production).
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const url = new URL(process.env.MCP_URL || 'http://localhost:3000/api/mcp');
const client = new Client({ name: 'isvara-smoke', version: '1.0.0' });

try {
  await client.connect(new StreamableHTTPClientTransport(url));
  console.log('connected to', url.href);

  const tools = await client.listTools();
  console.log('\ntools:', tools.tools.map((t) => t.name).join(', '));

  const resources = await client.listResources();
  console.log('resources:', resources.resources.map((r) => r.uri).join(', '));
  const templates = await client.listResourceTemplates().catch(() => ({ resourceTemplates: [] }));
  console.log('resource templates:', (templates.resourceTemplates || []).map((r) => r.uriTemplate).join(', '));

  const score = await client.callTool({ name: 'ops_score', arguments: { metric: 'disk_latency', value: 40 } });
  console.log('\nops_score(disk_latency, 40) ->', JSON.stringify(score.content?.[0]?.text));

  const hc = await client.callTool({
    name: 'health_check',
    arguments: {
      vms: [
        { vm: 'app-01', cluster: 'prod', cpu_ready: 6.2, mem_latency: 0.1, disk_latency: 4, dropped_packets: 0 },
        { vm: 'app-02', cluster: 'prod', cpu_ready: 1.0, disk_latency: 31 },
        { vm: 'ci-01', cluster: 'dev', cpu_ready: 0.4, mem_latency: 0, disk_latency: 3, dropped_packets: 0 },
      ],
      period: 'smoke test',
    },
  });
  const hcText = hc.content?.[0]?.text || '';
  if (!/Estate score \d+\/100/.test(hcText) || !hcText.includes('/health-check#live=')) throw new Error(`health_check returned no score or link: ${hcText.slice(0, 200)}`);
  // A link opens on the deployment that gave it (R-DEPLOY-003, T-DEPLOY-003b): EXPECT_ORIGIN names that address.
  if (process.env.EXPECT_ORIGIN && !hcText.includes(`${process.env.EXPECT_ORIGIN}/health-check#live=`)) throw new Error(`health_check link is not on ${process.env.EXPECT_ORIGIN}: ${hcText.slice(0, 200)}`);
  console.log('health_check(3 VMs) ->', hcText.split('\n')[1]);

  // The fleet view: a tiny estate, scored (contention included) and handed back as a /fleet link.
  const fv = await client.callTool({
    name: 'fleet_view',
    arguments: {
      vcenters: [{ name: 'vc-smoke.local', version: '8.0.3' }],
      clusters: [{ name: 'prod', ha_enabled: true, drs_enabled: true }],
      hosts: [{ name: 'esx-01', cluster: 'prod', cores: 32, memory_gb: 512, memory_usage_pct: 60 }, { name: 'esx-02', cluster: 'prod', cores: 32, memory_gb: 512, memory_usage_pct: 55 }],
      vms: [
        { name: 'app-01', cluster: 'prod', host: 'esx-01', powered_on: true, vcpus: 4, memory_gb: 16, cpu_ready: 6.2, disk_latency: 4 },
        { name: 'app-02', cluster: 'prod', host: 'esx-02', powered_on: true, vcpus: 8, memory_gb: 32, cpu_ready: 1.0, disk_latency: 31 },
      ],
      datastores: [{ name: 'ds-prod', cluster: 'prod', capacity_gb: 4096, free_gb: 800 }],
      period: 'smoke test',
    },
  });
  const fvText = fv.content?.[0]?.text || '';
  if (!/Estate score \d+\/100/.test(fvText) || !fvText.includes('/fleet#fleet=') || !/contention from 2 VMs/.test(fvText)) throw new Error(`fleet_view returned no score, contention or link: ${fvText.slice(0, 300)}`);
  console.log('fleet_view(2 VMs) ->', fvText.split('\n')[1]);

  const idx = await client.readResource({ uri: 'isvara://index' });
  const idxText = idx.contents?.[0]?.text || '';
  console.log('\nisvara://index -> length', idxText.length, '| first line:', idxText.split('\n')[0]);

  const thr = await client.readResource({ uri: 'isvara://thresholds' });
  console.log('isvara://thresholds -> ', (thr.contents?.[0]?.text || '').slice(0, 90).replace(/\n/g, ' '), '...');

  const book = await client.readResource({ uri: 'isvara://book/exec-summary' });
  console.log('isvara://book/exec-summary -> length', (book.contents?.[0]?.text || '').length);

  // Regression: the /mcp docs page must render the literal endpoint in its copyable config, never a
  // Next.js client-reference proxy (the "Attempted to call MCP_ENDPOINT() from the server" defect,
  // caused by importing the constant from a 'use client' module into the Server Component).
  const pageUrl = new URL('/mcp', url.origin);
  const html = await (await fetch(pageUrl)).text();
  if (!html.includes('https://isvara.io/api/mcp')) throw new Error(`/mcp page is missing the literal endpoint URL`);
  if (html.includes('Attempted to call') || html.includes('function(){throw')) {
    throw new Error('/mcp page renders a client-function proxy instead of the endpoint URL');
  }
  console.log('\n/mcp page -> copyable config intact');

  console.log('\nSMOKE OK');
  await client.close();
  process.exit(0);
} catch (e) {
  console.error('SMOKE FAILED:', e?.message || e);
  process.exit(1);
}
