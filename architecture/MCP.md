# Isvara MCP server

Isvara exposes a [Model Context Protocol](https://modelcontextprotocol.io) server so any MCP client
(claude.ai connectors, Claude Desktop, Claude Code, other agents) can use its grounded advisor and
its instruments. It is a thin adapter over the same backend modules the web app uses, so nothing can
drift: the books loader, the system prompt (with the hardened Rule 4 injection guard), the model
router, and the ops-score maths.

- **Endpoint (remote, Streamable HTTP):** `https://isvara.io/api/mcp`
- **Code:** `app/api/[transport]/route.ts` (Vercel `mcp-handler`, Node runtime).

## Tools

- **`search_book(query, kind?, regex?)`** — the site's own search over the Book's sections, technical notes, figures,
  glossary, misreadings and metric names. At most 10 results with a snippet of at most 300 characters, each with its
  section ID and address, and the number of the rest. No model.
- **`read_section(id, next?)`** — one section (`part-3/cpu#cpu-vs-vcpu`), note (`notes/<note>`) or figure
  (`<section ID>/figure-<n>`) as the Book has it, in parts of at most 24,000 characters; `next` continues. No model.
- **`ask_isvara(question, chapter?)`** — Agent E2, the operations advisor. The question passes the injection guard, goes
  to Agent E2 as a job and is read every few seconds until it ends. The answer lists its sources as links to the knowledge
  files at isvara.io/knowledge/. An answer can take minutes. Same public exposure as the Ask page (authless by design).
- **`ops_score(metric, value)`** — the four-band 0-100 operations score for one measured SLI
  (`cpu_ready` %, `mem_latency` %, `disk_latency` ms, `dropped_packets` count). Pure maths, no model cost.
- **`health_check(vms, period?, source?)`** — the health check's live input ("VCF Operations · MCP,
  connect live data" on /health-check). The caller's agent reads the four counters per VM from VCF Operations
  (with its own VCF Operations MCP server or the suite-api, on its own network and credentials) and sends
  `{ vm, cluster, host?, cpu_ready?, mem_latency?, disk_latency?, dropped_packets? }` per VM (the 99th
  percentile of its 5-minute averages over the period, a month by the guide's advice, not the single worst
  interval; a counter it could not read is left out and not scored). `isvara://thresholds` carries the
  guide's method with chapters (`METHOD` in the route). The tool scores every cluster with
  the site's engine (`site-logic/health-check`), returns the findings with their chapters, and a link,
  `https://isvara.io/health-check#live=...`, that opens the full report on the health check, where an RVTools
  export can be added. Pure maths, no model cost, **nothing stored**: the link carries only the
  per-cluster summary, deflated in its fragment, which browsers never send to a server.
- **`fleet_view(vms, hosts?, clusters?, datastores?, vcenters?, period?, source?)`** — the fleet view
  from VCF Operations: the estate (vCenters, clusters with HA/DRS, hosts with cores, memory and usage,
  VMs with size, power and the four counters, datastores with capacity and free space) as the agent
  read it. `site-logic/health-check/fleet.ts` turns it into RVTools-shaped tables, one export per vCenter, scored
  by the same engine (contention included) and opened in **Fleet Console** at `/fleet`, just as an
  RVTools export opens there. The link (`https://isvara.io/fleet#fleet=...`) carries the payload in its
  fragment when it is under 32k characters; for a larger estate the reply tells the agent to save the
  JSON it sent as a `.json` file and drop it on `/fleet`. Nothing stored either way.

## Resources

- **`isvara://index`** — every cite-able chapter of the Book (the Executive Summary and Parts 1 to 4), each with its section ID and a link to the section.
- **`isvara://thresholds`** — the SLI thresholds and how the 0-100 score is derived.
- **`isvara://book/{id}`** — the outline of a Part (each section's ID, title and word count; read the text with `read_section`). Ids: `exec-summary`, `part-1`, `part-2`,
  `part-3`, `part-4`.
- **`isvara://edition`**, **`isvara://catalog`** and **`isvara://catalog/{page}`** — the edition this site was built from, and the catalog rows of Agent E2, 40 to a page.

## Prompts

- **`score_my_estate(period?)`** — steps for an agent: read the four counters from VCF Operations the way `isvara://thresholds` states, then call `health_check`.
- **`answer_with_citations(question)`** — steps for an agent: search the Book, read the sections, then answer with the address of each section used.

## Adding it

**Remote (recommended, no install).** In claude.ai or Claude Desktop, add a custom connector with the
URL `https://isvara.io/api/mcp`.

**Local (stdio, via the mcp-remote bridge).** In `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "isvara": { "command": "npx", "args": ["-y", "mcp-remote", "https://isvara.io/api/mcp"] }
  }
}
```

## Developing

```bash
npm run dev            # serves /api/mcp locally
npm run mcp:smoke      # MCP client handshake test: compares the server with its list (tools, resources, prompts), then calls each one
npm run check:mcp-page # the /mcp page lists what the server registers, no more and no less
```

`ask_isvara` needs `AGENT_E2_URL` and `AGENT_E2_SECRET` (Agent E2) and the AI Gateway for its guard model to answer; the smoke test skips it, so it runs without them.

## Scope

Deliberately scoped to the grounded advisor, the ops-score instrument, the health check (added on
2026-10-06 at the product owner's request, so the design's live VCF Operations connection works without
Isvara ever holding a customer's credentials), and the book resources. The other Tools-page calculators
(cluster KPI, super-metric composer, SLA builder, failover capacity, capacity planner, cost calculator,
dashboard blueprint) are not exposed; their maths already lives in pure `site-logic/calculators/` modules, so exposing
one is a thin wrapper, but ask first.
