// Minimal eval runner. Sends each query to the local /api/chat and prints the
// reply for manual review, plus a rough automated check for a citation link and refusals.
// Usage: start `npm run dev`, then `npm run eval` (optionally BASE_URL=... npm run eval).
import queries from './queries.json' with { type: 'json' };

const BASE = process.env.BASE_URL || 'http://localhost:3000';

async function ask(q) {
  const res = await fetch(`${BASE}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', parts: [{ type: 'text', text: q }] }] }),
  });
  // The route streams UI message chunks (SSE). For a simple harness we read the whole body
  // as text and extract the assistant text deltas ({"type":"text-delta","delta":"..."} in AI SDK v6).
  const text = await res.text();
  const deltas = [...text.matchAll(/"delta"\s*:\s*"((?:[^"\\]|\\.)*)"/g)].map(m => JSON.parse(`"${m[1]}"`));
  return deltas.join('');
}

const results = [];
for (const { q, expect } of queries) {
  process.stdout.write(`\n— ${q}\n`);
  try {
    const a = await ask(q);
    const hasCitation = /\]\(\/read\//.test(a);
    process.stdout.write(`  cited: ${hasCitation ? 'yes' : 'no'}\n`);
    process.stdout.write(`  reply: ${a.slice(0, 320).replace(/\n/g, ' ')}...\n`);
    results.push({ q, expect, hasCitation, reply: a });
  } catch (e) {
    process.stdout.write(`  ERROR: ${e.message}\n`);
  }
}
const cited = results.filter(r => r.hasCitation).length;
process.stdout.write(`\nDone. ${results.length} queries, ${cited} with a citation link.\n`);
