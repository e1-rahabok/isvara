// R-MCP-013, T-MCP-013a: the list the /mcp page draws is the list of the server's source. The build fails when a tool,
// resource or prompt is registered and not on the list, or is on the list and not registered, and names it.
import fs from 'node:fs';
import path from 'node:path';
import { LIST, OFFERED, compare, forbiddenWord } from '../build/website/site-logic/mcp/serverList.mjs';

/** The names registered in the source texts: tools, prompts, resources and resource templates. */
export function registered(sources) {
  const names = { tool: [], prompt: [], resource: [], template: [] };
  for (const src of sources) {
    for (const m of src.matchAll(/registerTool\(\s*'([a-z_]+)'/g)) names.tool.push(m[1]);
    for (const m of src.matchAll(/registerPrompt\(\s*'([a-z_]+)'/g)) names.prompt.push(m[1]);
    for (const m of src.matchAll(/registerResource\(\s*'[a-z-]+',\s*'(isvara:\/\/[^']+)'/g)) names.resource.push(m[1]);
    for (const m of src.matchAll(/registerResource\(\s*'[a-z-]+',\s*new ResourceTemplate\('(isvara:\/\/[^']+)'/g)) names.template.push(m[1]);
  }
  return names;
}

/** The problems between registered names and a list. */
export function problems(sources, list) {
  const reg = registered(sources);
  const out = [];
  for (const kind of ['tool', 'prompt', 'resource', 'template']) {
    const d = compare(reg[kind], list.filter((e) => e.kind === kind).map((e) => e.name));
    for (const n of d.extra) out.push(`${kind} ${n} is registered on the server and missing from the page's list`);
    for (const n of d.missing) out.push(`${kind} ${n} is on the page's list and not registered on the server`);
  }
  // T-MCP-010a: a name the server keeps out fails, in the server's source and in the list alike, whatever the list says.
  for (const n of [...Object.values(reg).flat(), ...list.map((e) => e.name)]) {
    const w = forbiddenWord(n);
    if (w) out.push(`${n} holds "${w}", a name the server keeps out`);
  }
  return [...new Set(out)];
}

const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(here, '../build/website');
const files = ['app/api/[transport]/route.ts', ...fs.readdirSync(path.join(root, 'site-logic/mcp')).filter((f) => f.endsWith('.ts')).map((f) => `site-logic/mcp/${f}`)];
const sources = files.map((f) => fs.readFileSync(path.join(root, f), 'utf8'));

let failed = 0;
const expect = (ok, what) => { if (!ok) { failed++; console.error(`FAIL ${what}`); } else console.log(`  ok   ${what}`); };

// The real server against the list.
const real = problems(sources, OFFERED);
expect(real.length === 0, `the page's list equals the server's${real.length ? `: ${real.join('; ')}` : ''}`);

// The fixtures run on a small list that is known good, so one fault shows as one row.
const good = [{ name: 'one_tool', kind: 'tool' }, { name: 'one_prompt', kind: 'prompt' }, { name: 'isvara://one', kind: 'resource' }, { name: 'isvara://one/{id}', kind: 'template' }];
const goodSrc = ["server.registerTool(\n 'one_tool',", "server.registerPrompt(\n 'one_prompt',", "server.registerResource(\n 'one',\n 'isvara://one',", "server.registerResource(\n 'two',\n new ResourceTemplate('isvara://one/{id}',"];
expect(problems(goodSrc, good).length === 0, 'the fixture list and sources agree');
const planted = problems([...goodSrc, "server.registerTool(\n 'fixture_tool',"], good);
expect(planted.length === 1 && planted[0].includes('fixture_tool'), 'T-MCP-013a: a fixture tool on the server and not on the page fails and is named');
const gone = problems(goodSrc, [...good, { name: 'fixture_gone', kind: 'tool' }]);
expect(gone.length === 1 && gone[0].includes('fixture_gone'), 'T-MCP-013a: a tool on the page and not on the server fails and is named');
// T-MCP-010a: quiz_key planted in the server and in the list at once still fails, and is named.
const quizKey = problems([...goodSrc, "server.registerTool(\n 'quiz_key',"], [...good, { name: 'quiz_key', kind: 'tool' }]);
expect(quizKey.length === 1 && quizKey[0].includes('quiz_key') && quizKey[0].includes('quiz'), 'T-MCP-010a: quiz_key on the server and on the list fails and is named');
const tpl = problems([...goodSrc, "server.registerResource(\n 'q',\n new ResourceTemplate('isvara://quiz/{id}',"], [...good, { name: 'isvara://quiz/{id}', kind: 'template' }]);
expect(tpl.length === 1 && tpl[0].includes('quiz'), 'T-MCP-010a: a resource template named quiz fails and is named');

// T-MCP-010a: fixtures that carry a quiz or a score board fail; the table's own names pass.
expect(['quiz_answer', 'get_score_board', 'quiz_key', 'admin_digest', 'send_feedback', 'usage_counts'].every((n) => forbiddenWord(n)), 'the fixture names quiz_answer, get_score_board and quiz_key are refused');
expect(LIST.every((e) => !forbiddenWord(e.name)), 'every name of the list is allowed');

// The page draws its groups from the list, and every group of the list is drawn.
const page = fs.readFileSync(path.join(root, 'user-interface/screens/Mcp.tsx'), 'utf8');
expect(/serverList\.mjs/.test(page) && /OFFERED\.filter/.test(page) && /GROUPS\.map/.test(page), 'the page draws every group and entry of the list');
expect(LIST.every((e) => e.call && e.sample && e.group), 'every entry has a group, a sample call and a sample answer');

if (failed) process.exit(1);
console.log('MCP page list: ok');
