// Fails when the tree is not the one R-REPO-014 sets: the top level holds exactly five folders, `requirements/`,
// `architecture/`, `design/`, `qa/` and `build/`, and only the files a tool or a reader looks for there; `build/` holds
// exactly `website/` and `your-own-vcenter/`; `build/website/` holds exactly its seven folders; README.md holds no table of folders. It reads the
// folders git tracks, so node_modules, .next and the author's local folders are ignored. It also fails
// on a folder, at any depth, named after a part the roadmap removes (REMOVED below; R-REPO-010).
//
//   npm run check:folders      (from build/website/)
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOP_FOLDERS = ['requirements', 'architecture', 'design', 'qa', 'build'];
const BUILD_FOLDERS = ['website', 'your-own-vcenter'];
const TOP_FILES = ['README.md', 'CLAUDE.md', 'CLAUDE-PROJECT.md', 'CLAUDE-ARCHITECTURE.md', 'OPEN-QUESTIONS.md', 'SECURITY.md', 'CONTRIBUTING.md', 'THIRD-PARTY-NOTICES.md', 'style-baseline.yaml', '.gitignore'];
const WEBSITE_FOLDERS = ['app', 'public', 'user-interface', 'site-logic', 'book', 'scripts', 'wording'];
// Parts that are gone or going: Ask, which Agent E2 replaces (DESIGN-1), and Homelabs (R-REPO-011).
// A folder named after one stops being true, so the name is refused.
const REMOVED = [/ask-?io/i, /homelab/i];

const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
const problems = [];

const topFolders = new Set(tracked.filter((f) => f.includes('/') && !f.startsWith('.')).map((f) => f.split('/')[0]));
const topFiles = new Set(tracked.filter((f) => !f.includes('/')));
for (const d of topFolders) if (!TOP_FOLDERS.includes(d)) problems.push(`${d}/ is at the top level: only ${TOP_FOLDERS.join(', ')} belong there (R-REPO-013)`);
for (const d of TOP_FOLDERS) if (!topFolders.has(d)) problems.push(`${d}/ is missing from the top level`);
for (const f of topFiles) if (!TOP_FILES.includes(f)) problems.push(`${f} is at the top level: only ${TOP_FILES.join(', ')} belong there (R-REPO-013)`);

const buildFolders = new Set(tracked.filter((f) => f.startsWith('build/') && f.split('/').length > 2).map((f) => f.split('/')[1]));
for (const d of buildFolders) if (!BUILD_FOLDERS.includes(d)) problems.push(`build/${d}/ is not one of the folders of build/: ${BUILD_FOLDERS.join(', ')} (R-REPO-014)`);
for (const d of BUILD_FOLDERS) if (!buildFolders.has(d)) problems.push(`build/${d}/ is missing`);

const websiteFolders = new Set(tracked.filter((f) => f.startsWith('build/website/') && f.split('/').length > 3).map((f) => f.split('/')[2]));
for (const d of websiteFolders) if (!WEBSITE_FOLDERS.includes(d)) problems.push(`build/website/${d}/ is not one of the seven folders of build/website/: ${WEBSITE_FOLDERS.join(', ')} (R-REPO-014)`);
for (const d of WEBSITE_FOLDERS) if (!websiteFolders.has(d)) problems.push(`build/website/${d}/ is missing`);

const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
if (/^\|\s*\[?`[^`|]+\/`/m.test(readme)) problems.push('README.md has a table row that lists a folder: it holds no table of folders (R-REPO-013)');

const folders = new Set(tracked.flatMap((f) => f.split('/').slice(0, -1).map((_, i, a) => a.slice(0, i + 1).join('/'))));
for (const d of folders) if (REMOVED.some((r) => r.test(d.split('/').pop()))) problems.push(`${d}/ is named after a removed part; name it for what it holds`);

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`folders match R-REPO-013: ${topFolders.size} top-level folders, ${websiteFolders.size} inside build/website/, no folder table in README.md`);
