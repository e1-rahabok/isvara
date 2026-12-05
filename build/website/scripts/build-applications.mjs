// Builds the hosted copy of the application Your own vCenter (build/your-own-vcenter/, a standalone static site)
// into public/applications/your-own-vcenter/, which the site serves at /applications/your-own-vcenter
// (R-VCENTER-013). The build needs Python 3 only and reads nothing of this site. The output is committed,
// so Vercel's build does not run Python. Run after any change under build/your-own-vcenter/:   npm run build:applications
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'public', 'applications', 'your-own-vcenter');
const args = ['../your-own-vcenter/build/build.py', '--hosted', '--out', OUT];
let ran = false;
for (const py of ['python3', 'python']) {
  try {
    execFileSync(py, args, { stdio: 'inherit' });
    ran = true;
    break;
  } catch (e) {
    if (e.code !== 'ENOENT' && !/not found|not recognized/i.test(String(e.message))) throw e;
  }
}
if (!ran) throw new Error('Python 3 is needed to build Your own vCenter (../your-own-vcenter/build/build.py).');
