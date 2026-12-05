// T-ASK-008b (the code half): no module that makes an answer calls Broadcom's documentation or a search service (R-ASK-008).
// The answer is made by the Ask routes, the MCP tool and the modules they import from site-logic/answering. The telemetry that reads old
// records keeps its field names, so only calls and keys are searched for: a URL of techdocs.broadcom.com, the search key and the old tool.
import { execFileSync } from 'node:child_process';
const FILES = ['app/api/ask', 'app/api/[transport]', 'site-logic/answering', 'site-logic/book-reading', 'user-interface/ask'];
const PATTERNS = ['techdocs\\.broadcom\\.com', 'tinyfish', 'searchTechDocs', 'api\\.tavily|api\\.serper|api\\.bing\\.com|google\\.com/search|duckduckgo'];
const hits = [];
for (const pat of PATTERNS) {
  let out = '';
  try { out = execFileSync('git', ['grep', '-n', '-i', '-E', pat, '--', ...FILES], { encoding: 'utf8' }); } catch { /* no match */ }
  for (const l of out.split('\n').filter(Boolean)) hits.push(`${pat}: ${l}`);
}
if (hits.length) { console.error(`FAIL 008b: ${hits.length} places in the answer's code reach Broadcom's documentation or a search service:\n${hits.join('\n')}`); process.exit(1); }
console.log('check:answer-calls: no module that makes an answer calls Broadcom\'s documentation or a search service');
