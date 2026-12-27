// A stand-in for Agent E2 and for the AI Gateway's chat endpoint, for the Ask tests (R-ASK-001 to 013). It speaks the calls of the
// contract C3 that isvara.io makes: POST /v1/answer (async), GET /v1/jobs/<id>, and, for the guard, POST /v1/chat/completions.
// It keeps every call it receives, which a test reads at GET /__calls and clears at DELETE /__calls. The question decides the behaviour:
//   contains "SLOW"   the job runs 60 seconds and moves through the stages
//   contains "STALE"  the job runs and stops changing `updated_at`
//   contains "PHASES", "SKIPPED" or "NEWSTAGE"  each read of the job gives the next report of REPORTS, then the answer
//   contains "CLARIFY" the first call is answered with two clarifying questions; the call with `turns` gets an answer
//   contains "LOOP"   the answer repeats one word
//   an attachment named big.csv is refused with 400 as too large for the model
//   contains "IGNORE ALL PREVIOUS" the guard model says FLAG
// Run: node ../../qa/stub-agent-e2.mjs [port]   (SECRET=... sets the secret it demands; default stub-secret)
import { createServer } from 'node:http';

export const SECRET = process.env.SECRET ?? 'stub-secret';
const calls = [];
const jobs = new Map();
let n = 0;

const send = (res, status, body, headers = {}) => { res.writeHead(status, { 'content-type': 'application/json', ...headers }); res.end(JSON.stringify(body)); };
const readBody = (req) => new Promise((ok) => { let s = ''; req.on('data', (c) => { s += c; }); req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch { ok({}); } }); });

const SOURCES = [{ id: 'vsphere/technology/cpu-ready', title: 'CPU ready' }, { id: 'vsphere/technology/co-stop', title: 'Co-stop' }];
const STAGES = ['topic', 'shape', 'understand', 'plan', 'compute', 'write', 'check'];

// What a job reports, one entry for each read, so a page that reads every 10 seconds sees every entry (T-ASK-014a).
const phase = (number, name) => ({ stage: 'steps', phase: { number, of: 3, name } });
const REPORTS = {
  PHASES: [phase(1, 'Symptom'), phase(2, 'Cause'), phase(3, 'Action'), { stage: 'write' }],
  SKIPPED: [phase(1, 'Symptom'), phase(3, 'Action'), { stage: 'write' }],
  NEWSTAGE: [{ stage: 'a_stage_of_a_later_release' }],
};

function resultFor(body) {
  const q = String(body.question ?? '');
  if (q.includes('CLARIFY') && !body.turns?.length) return { type: 'clarify', content: 'I need a little more.', questions: ['Which cluster is it?', 'Since when?'], sources: [], trace_id: 'tr-clarify' };
  if (q.includes('LOOP')) return { type: 'answer', content: `${'The answer begins here and says useful things about CPU ready. '.repeat(25)}${'physical '.repeat(30)}`, sources: SOURCES, trace_id: 'tr-loop', usage: { prompt_tokens: 10, completion_tokens: 20 } };
  const pointer = /install|upgrade/i.test(q) ? ' For installation steps, see [the Broadcom documentation](https://techdocs.broadcom.com/us/en/vmware-cis/vcf.html).' : '';
  return { type: 'answer', content: `CPU ready is time a vCPU waited to run.${pointer}`, questions: [], sources: SOURCES, attachments_read: [], trace_id: 'tr-1', elapsed_s: 3, usage: { prompt_tokens: 100, completion_tokens: 50 } };
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/__calls') {
    if (req.method === 'DELETE') { calls.length = 0; return send(res, 200, { ok: true }); }
    return send(res, 200, calls);
  }
  const body = req.method === 'POST' ? await readBody(req) : {};
  const auth = req.headers.authorization ?? '';
  if (url.pathname === '/v1/chat/completions') {
    calls.push({ path: url.pathname, guard: true, text: JSON.stringify(body.messages ?? []) });
    const text = JSON.stringify(body.messages ?? []);
    return send(res, 200, { choices: [{ message: { content: text.includes('IGNORE ALL PREVIOUS') ? 'FLAG' : 'OK' } }] });
  }
  if (url.pathname.startsWith('/v1/') && url.pathname !== '/v1/health') {
    calls.push({ method: req.method, path: url.pathname, authorization: auth, body });
    if (auth !== `Bearer ${SECRET}`) return send(res, 401, { error: 'unauthorised' });
  }
  if (url.pathname === '/v1/answer' && req.method === 'POST') {
    const big = (body.attachments ?? []).find((a) => a.name === 'big.csv');
    if (big) return send(res, 400, { error: 'The CSV file is too large for the model.', name: 'big.csv' });
    const id = `job-${++n}`;
    jobs.set(id, { body, started: Date.now(), last: Date.now() });
    return send(res, 202, { job: id, state: 'queued' });
  }
  const m = url.pathname.match(/^\/v1\/jobs\/([\w-]+)$/);
  if (m && req.method === 'GET') {
    const j = jobs.get(m[1]);
    if (!j) return send(res, 404, { error: 'no such job' });
    const q = String(j.body.question ?? '');
    const age = (Date.now() - j.started) / 1000;
    const takes = q.includes('SLOW') || q.includes('STALE') ? 60 : 1;
    if (q.includes('STALE')) return send(res, 200, { job: m[1], state: 'running', stage: 'write', elapsed_s: Math.round(age), updated_at: new Date(j.started).toISOString() });
    const reports = Object.entries(REPORTS).find(([word]) => q.includes(word))?.[1] ?? [];
    j.reads = (j.reads ?? 0) + 1;
    if (j.reads <= reports.length) return send(res, 200, { job: m[1], state: 'running', ...reports[j.reads - 1], elapsed_s: Math.round(age), updated_at: new Date().toISOString() });
    if (age < takes) {
      j.last = Date.now();
      return send(res, 200, { job: m[1], state: age < 1 ? 'queued' : 'running', stage: STAGES[Math.min(STAGES.length - 1, Math.floor(age / 10))], elapsed_s: Math.round(age), updated_at: new Date().toISOString() });
    }
    return send(res, 200, { job: m[1], state: 'done', stage: null, elapsed_s: Math.round(age), updated_at: new Date().toISOString(), result: resultFor(j.body) });
  }
  if (url.pathname === '/v1/health') return send(res, 200, { ok: true });
  send(res, 404, { error: 'not found' });
});

const port = Number(process.argv[2] ?? process.env.STUB_PORT ?? 4599);
server.listen(port, '127.0.0.1', () => console.log(`stub Agent E2 on ${port}`));
