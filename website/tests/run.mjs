// The citation eval (R-ASK-004, T-ASK-004b): each of the 20 reader questions of tests/queries.json goes to a running site on a
// test Agent E2, and every answer must list at least one source that opens at /knowledge/<id>. Exits 1 on any miss.
// Usage: start the site with AGENT_E2_URL and AGENT_E2_SECRET set, then `npm run eval` (BASE_URL=... for another host).
// Each answer takes up to a few minutes: the run is slow by nature, and it spends the gateway budget (CLAUDE-PROJECT.md, Spending).
import queries from './queries.json' with { type: 'json' };
import { askAndWait, BASE } from './lib/ask-client.mjs';

let misses = 0;
for (const { q } of queries) {
  process.stdout.write(`\n— ${q}\n`);
  const a = await askAndWait({ question: q, history: [] });
  if (a.kind === 'error' || a.kind === 'refused') { misses++; process.stdout.write(`  MISS: ${a.kind} ${a.note ?? a.text.slice(0, 80)}\n`); continue; }
  let opens = 0;
  for (const s of a.sources) if ((await fetch(`${BASE}/knowledge/${s.id}`, { redirect: 'manual' })).status === 200) opens++;
  const ok = opens > 0;
  if (!ok) misses++;
  process.stdout.write(`  ${ok ? 'ok  ' : 'MISS'} ${a.sources.length} sources, ${opens} open\n  reply: ${a.text.slice(0, 200).replace(/\n/g, ' ')}...\n`);
}
process.stdout.write(`\nDone. ${queries.length} questions, ${misses} without a source that opens.\n`);
process.exit(misses ? 1 : 0);
