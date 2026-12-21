// Takes the result table of Build Your AI from Agent E2's benchmark report at the commit of the pinned export
// (R-CONTENT-033, T-CONTENT-033b). The export holds no benchmark figures, so this reads the report itself.
//
//   node scripts/take-benchmark.mjs <path to a clone of agent-e2>
//
// Writes book/build-your-ai/result.json. No figure is typed by hand: qa/check-build-your-ai.mjs compares the file with the report.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const REPORT = 'benchmark/results/README.md';

/** The rows of the report's "Final score" table: [{ model, mode, final, margin }]. */
export function parseFinal(markdown) {
  const section = markdown.split(/^## /m).find((s) => s.startsWith('Final score'));
  if (!section) throw new Error('the report has no section "Final score"');
  const rows = [];
  for (const line of section.split('\n')) {
    const c = line.split('|').slice(1, -1).map((x) => x.trim());
    if (c.length < 4 || c[0] === 'Model' || /^-+$/.test(c[0])) continue;
    const final = /\*\*(\d+)%\*\*/.exec(c[2]);
    if (!final) continue;
    rows.push({ model: c[0], mode: c[1], final: Number(final[1]), margin: Number(c[3]) });
  }
  if (!rows.length) throw new Error('the Final score table has no row');
  return rows;
}

/** The title line of the report, as "Benchmark results: round of 2026-11-16". */
export const roundOf = (markdown) => (/^# Benchmark results: round of (\d{4}-\d{2}-\d{2})/m.exec(markdown) || [])[1];

if (process.argv[1] && process.argv[1].endsWith('take-benchmark.mjs')) {
  const [source] = process.argv.slice(2);
  if (!source) { console.error('usage: node scripts/take-benchmark.mjs <agent-e2 clone>'); process.exit(2); }
  const { agent_e2_commit: commit } = JSON.parse(readFileSync('book/export-pin.json', 'utf8'));
  const text = execFileSync('git', ['-C', source, 'show', `${commit}:${REPORT}`], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const out = { agent_e2_commit: commit, report: REPORT, round: roundOf(text), rows: parseFinal(text) };
  writeFileSync('book/build-your-ai/result.json', JSON.stringify(out, null, 2) + '\n');
  console.log(`${out.rows.length} rows of the round of ${out.round} at ${commit.slice(0, 7)}`);
}
