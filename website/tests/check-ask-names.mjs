// T-ASK-001b: no page, label, file, folder or name in the code keeps the old name of the assistant (R-ASK-001). The specification keeps the
// history of the name; fleet-console's smoke test is the check that its own folder never names it.
import { execFileSync } from 'node:child_process';
const OLD = ['ask', ' ?', 'io'].join('');
const out = (() => { try { return execFileSync('git', ['grep', '-n', '-i', '-E', OLD, '--', '..', ':!../spec', ':!../fleet-console/tests/smoke.py'], { encoding: 'utf8' }); } catch { return ''; } })();
const hits = out.split('\n').filter(Boolean);
if (hits.length) { console.error(`FAIL 001b: ${hits.length} lines keep the old name:\n${hits.join('\n')}`); process.exit(1); }
console.log('check:ask-names: nothing outside spec/ keeps the old name of the assistant');
