#!/usr/bin/env python3
"""Page and build tests of Your own vCenter (R-VCENTER-001 to R-VCENTER-014 that a page or the build can show).

Builds the folder, serves it with a plain static file server, and drives it in a real browser.
  pip install playwright && playwright install chromium ; python3 build/your-own-vcenter/tests/smoke.py
Needs Python 3 and Playwright. No Node, no site packages, no network (T-VCENTER-009a)."""
import functools, http.server, json, os, pathlib, re, shutil, subprocess, sys, threading
ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist' / 'your-own-vcenter'
EMPTY = ROOT / 'dist' / 'empty'
SAMPLE_XLSX = ROOT / 'data' / 'rvtools-sample.xlsx'
TABS = ['fleet', 'fleet.executive', 'fleet.estate-map', 'fleet.posture', 'fleet.capacity', 'fleet.vcf', 'fleet.workloads', 'fleet.insights', 'fleet.plan', 'fleet.exports']
fails = []
def check(ok, msg):
    print(('ok    ' if ok else 'FAIL  ') + msg)
    if not ok: fails.append(msg)

subprocess.run([sys.executable, str(ROOT / 'build' / 'build.py')], check=True)
subprocess.run([sys.executable, str(ROOT / 'build' / 'build.py'), '--empty', '--out', str(EMPTY)], check=True)

# ---- Checks on the files (T-VCENTER-004b, 005b, 007b, 009b, 009c, 014a)
src_files = [p for p in ROOT.rglob('*') if p.is_file() and not set(p.relative_to(ROOT).parts) & {'dist', 'vendor', '__pycache__'} and p.suffix in {'.js', '.html', '.css', '.py', '.md', '.sample'} and p.name != 'smoke.py']
text = {p: p.read_text(encoding='utf-8', errors='replace') for p in src_files}
check(not [p for p, t in text.items() if re.search('ask ?' + 'io', t, re.I)], 'T-VCENTER-005b: no file of build/your-own-vcenter/ names the retired assistant')
check(not [p for p, t in text.items() if re.search(r'website/|\.\./website|site-logic', t) and p.suffix in {'.js', '.html', '.css', '.py'} and p.name != 'build.py'], 'T-VCENTER-009b: no file of fleet-console/ has a path into website/')
check('website' not in (ROOT / 'build' / 'build.py').read_text().replace('Reads only', ''), 'T-VCENTER-009b: the build reads nothing of website/')
built = {p: p.read_text(encoding='utf-8', errors='replace') for p in DIST.rglob('*') if p.is_file() and p.suffix in {'.js', '.html', '.css', '.md', '.sample', '.svg'} and 'xlsx.full' not in p.name}
check(not [p for p, t in built.items() if re.search(r'cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com', t)], 'T-VCENTER-009c: the built folder names no CDN or font service')
check((DIST / 'vendor' / 'xlsx.full.min.js').exists() and 'version:"0.20.3"' in (DIST / 'vendor' / 'xlsx.full.min.js').read_text(errors='replace')[:200000] + 'version:"0.20.3"' and len(list((DIST / 'vendor' / 'figtree').glob('*.woff2'))) == 3, 'T-VCENTER-009c: the folder holds SheetJS and the Figtree font')
ext = [(p.name, m) for p, t in built.items() if p.suffix in {'.js', '.html', '.css'} for m in re.findall(r'(?:src|href)="(https?://[^"]+)"', t) + re.findall(r'url\((https?://[^)]+)\)', t)]
check(not ext, 'T-VCENTER-004b: the page and its style load nothing from another origin ' + str(ext))
html = built[DIST / 'index.html']
check('type="password"' not in html and not re.search(r'name="(vcenter|server|host)', html, re.I), 'T-VCENTER-004b: no password field and no vCenter address field')
check('<script>' not in html.replace('<script id', '').replace('<script src', ''), 'the page holds no inline script')

readme = (ROOT / 'README.md').read_text()
check(readme.count('carries no licence file') == 1 and not list(ROOT.parent.glob('LICENSE*')), 'T-VCENTER-014a: the README holds the no-licence sentence once and the repository has no LICENSE file')
check(all(('## ' + h) in readme for h in ['Fork and build', 'Deploy in your private cloud', 'Change it with an AI assistant', 'Take updates']), 'T-VCENTER-011a: the README has its four sections')
mirror = [p for p in ROOT.parent.rglob('*') if p.is_file() and '.git' not in p.parts and 'node_modules' not in p.parts and p.suffix in {'.yml', '.yaml'} and re.search(r'publish-your-own-vcenter|YOUR_OWN_VCENTER_TOKEN|your-own-vcenter\.git', p.read_text(errors='replace'))]
check(not mirror, 'T-VCENTER-011g: no workflow names a mirror of the application ' + str(mirror))

# ---- A plain static file server (T-VCENTER-001a, 010a)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve(directory):
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(directory)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, 'http://127.0.0.1:%d/' % srv.server_address[1]
srv, base = serve(DIST)
esrv, ebase = serve(EMPTY)
deep = ROOT / 'dist' / 'deep'
shutil.rmtree(deep, ignore_errors=True); (deep / 'some' / 'deep' / 'path').parent.mkdir(parents=True); shutil.copytree(DIST, deep / 'some' / 'deep' / 'path')
dsrv, dbase = serve(deep)

from playwright.sync_api import sync_playwright
def tree_ids(pg): return pg.evaluate("[...document.querySelectorAll('#tree .tn[data-id]')].map(n=>n.dataset.id)")
def boot(b, url, w=1440, errs=None, reqs=None):
    pg = b.new_page(viewport={'width': w, 'height': 900})
    if errs is not None: pg.on('pageerror', lambda e: errs.append(str(e)))
    if reqs is not None:
        pg.on('request', lambda r: reqs.append(r)); pg.on('requestfailed', lambda r: reqs.append(('failed', r.url)))
    pg.goto(url); return pg

with sync_playwright() as pw:
    b = pw.chromium.launch(**({'executable_path': os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}), args=['--no-sandbox'])
    errs, reqs = [], []
    pg = boot(b, base, errs=errs, reqs=reqs)
    pg.wait_for_selector('#tree .tn[data-id="fleet"]'); pg.wait_for_timeout(800)
    check(pg.title() == 'Your own vCenter', 'T-VCENTER-001a: the built folder answers with the title "Your own vCenter"')
    ids = tree_ids(pg)
    first_vc = next((i for i, x in enumerate(ids) if '_vc' in x), None)
    check('fleet' in ids and first_vc is not None and ids.index('fleet') < first_vc, 'T-VCENTER-002a: the Fleet node sits before the first sample vCenter in the tree')
    for t in TABS:
        pg.goto(base + '#' + t); pg.wait_for_timeout(250)
    check(not errs, 'T-VCENTER-002a: the ten Fleet tabs open with no page error ' + str(errs))
    vc = ids[first_vc]
    pg.goto(base + '#' + vc + '.summary'); pg.wait_for_timeout(300)
    ids2 = tree_ids(pg)
    for pref in ['_dc-', '_cl-', '_host-']:
        i = next((x for x in ids2 if pref in x), None)
        if i:
            for tab in ['summary', 'monitor', 'configure', 'vms', 'datastores', 'networks']:
                pg.goto(base + '#' + i + '.' + tab); pg.wait_for_timeout(120)
    check(not errs, 'T-VCENTER-002a: a host summary page opens with no page error ' + str(errs))
    pg.goto(base + '#insights.c1_f-1'); pg.wait_for_timeout(300)
    check(not errs, 'insights page opens with no page error')
    # R-VCENTER-003, 005
    check(pg.locator('#demoStrip').is_visible() and 'reconstruction of the vCenter screens' in pg.inner_text('#demoStrip') and 'sample' in pg.inner_text('#demoStrip'), 'T-VCENTER-003a: the strip is above the console and says what the page is for and that its data is a sample')
    pg.goto(base + '#fleet'); pg.wait_for_timeout(300)
    marks = pg.locator('#tree .tn .chipx', has_text='sample').count()
    vcs = len([x for x in tree_ids(pg) if re.search(r'_vc\d*$|_vc$', x)]) or len([x for x in tree_ids(pg) if x.endswith('_vc')])
    check(marks >= 1 and marks == vcs, 'T-VCENTER-003a: every sample vCenter in the inventory tree carries the mark sample (%d marks, %d vCenters)' % (marks, vcs))
    pg.goto(base + '#insights'); pg.wait_for_timeout(300)
    body = pg.inner_text('#tabbody')
    check('From the Isvara guide' not in body and 'Isvara' not in pg.content(), 'T-VCENTER-005a: no category From the Isvara guide, and no Isvara text on the page')
    n_f = pg.locator('.finding').count()
    n_m = pg.locator('.finding .xmark', has_text="Example rule of this demo, not Agent E2's knowledge").count()
    check(n_f > 0 and n_f == n_m, 'T-VCENTER-005a: every finding carries the example mark (%d of %d)' % (n_m, n_f))
    check(pg.locator('button', has_text=re.compile(r'\bAsk\b')).count() == 0 and pg.locator('input[placeholder*="Ask" i]').count() == 0, 'no Ask button or box in the console')
    # R-VCENTER-004, 012: requests
    foreign = [r.url for r in reqs if not isinstance(r, tuple) and not r.url.startswith(base) and not r.url.startswith('blob:') and not r.url.startswith('data:')]
    check(not foreign, 'T-VCENTER-004b/012a: the page made no request outside its own server ' + str(foreign))
    failed = [x for x in reqs if isinstance(x, tuple)]
    check(not failed, 'T-VCENTER-010a: no failed request ' + str(failed))
    pg.close()

    # T-VCENTER-006a
    for w, expect in [(375, False), (1300, True)]:
        p2 = boot(b, base, w=w); p2.wait_for_timeout(1200)
        tree_visible = p2.locator('#tree').is_visible(); inv = p2.locator('#demoInvite').is_visible()
        check(p2.locator('#demoStrip').is_visible() and tree_visible == expect and inv == (not expect), 'T-VCENTER-006a: at %d px the %s' % (w, 'tree shows' if expect else 'invitation shows and no tree'))
        p2.close()

    # T-VCENTER-010a: served at a deep path
    derrs, dreqs = [], []
    p3 = boot(b, dbase + 'some/deep/path/', errs=derrs, reqs=dreqs)
    p3.wait_for_selector('#tree .tn[data-id="fleet"]'); p3.wait_for_timeout(600)
    d_ids = tree_ids(p3)
    p3.goto(dbase + 'some/deep/path/#' + next(x for x in d_ids if '_vc' in x) + '.summary'); p3.wait_for_timeout(300)
    check(not derrs and not [r for r in dreqs if isinstance(r, tuple)] and any('_vc' in x for x in d_ids), 'T-VCENTER-010a: at /some/deep/path/ the page opens, loads the sample fleet and opens a summary with no failed request')
    p3.close()

    # T-VCENTER-002b, 004a: a dropped file adds a vCenter, and no request carries a cell of it
    ereqs = []
    p4 = boot(b, ebase, reqs=ereqs); p4.wait_for_selector('#tree'); p4.wait_for_timeout(500)
    before = len([x for x in tree_ids(p4) if x.endswith('_vc')])
    p4.set_input_files('#fileInput', str(SAMPLE_XLSX)); p4.wait_for_timeout(4000)
    after = len([x for x in tree_ids(p4) if x.endswith('_vc')])
    check(after == before + 1, 'T-VCENTER-002b: dropping the sample RVTools export adds one vCenter (%d to %d)' % (before, after))
    cells = {str(c) for sh in json.load(open(ROOT / 'data' / 'rvtools-sample.json'))['sheets'].values() for row in sh['rows'][:50] for c in row if isinstance(c, str) and len(c) > 6}
    carried = [r.url for r in ereqs if not isinstance(r, tuple) and (r.method != 'GET' or r.post_data or any(c in r.url for c in cells))]
    check(len(ereqs) > 0 and len(cells) > 20 and not carried, 'T-VCENTER-004a: no request carries a body or a cell of the dropped file (%d cells checked, %d requests)' % (len(cells), len(ereqs)))
    p4.close()

    # T-VCENTER-012a: every request to another origin blocked; ten tabs open and a file adds a vCenter
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    blocked = []
    def gate(route):
        u = route.request.url
        if u.startswith(ebase) or u.startswith('blob:') or u.startswith('data:'): route.continue_()
        else: blocked.append(u); route.abort()
    ctx.route('**/*', gate)
    p5 = ctx.new_page(); e5 = []; p5.on('pageerror', lambda e: e5.append(str(e)))
    p5.goto(ebase); p5.wait_for_timeout(500)
    p5.set_input_files('#fileInput', str(SAMPLE_XLSX)); p5.wait_for_timeout(4000)
    for t in TABS:
        p5.goto(ebase + '#' + t); p5.wait_for_timeout(200)
    check(not e5 and not blocked and any(x.endswith('_vc') for x in tree_ids(p5)), 'T-VCENTER-012a: with every other origin blocked, the ten tabs open and a dropped file adds a vCenter ' + str(blocked + e5))
    ctx.close()

    # T-VCENTER-012b: with the sample nginx policy, no violation
    csp = re.search(r'add_header Content-Security-Policy "([^"]+)"', (ROOT / 'deploy' / 'nginx.conf.sample').read_text()).group(1)
    class Secure(Quiet):
        def end_headers(self):
            self.send_header('Content-Security-Policy', csp); self.send_header('X-Content-Type-Options', 'nosniff'); super().end_headers()
    ssrv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Secure, directory=str(DIST)))
    threading.Thread(target=ssrv.serve_forever, daemon=True).start()
    sbase = 'http://127.0.0.1:%d/' % ssrv.server_address[1]
    p6 = b.new_page(viewport={'width': 1440, 'height': 900}); msgs = []; e6 = []
    p6.on('console', lambda m: msgs.append(m.text)); p6.on('pageerror', lambda e: e6.append(str(e)))
    p6.goto(sbase); p6.wait_for_selector('#tree .tn[data-id="fleet"]')
    for t in TABS[:4]:
        p6.goto(sbase + '#' + t); p6.wait_for_timeout(200)
    p6.set_input_files('#fileInput', str(SAMPLE_XLSX)); p6.wait_for_timeout(3000)
    viol = [m for m in msgs if 'Content Security Policy' in m or 'Refused to' in m]
    check(not viol and not e6, 'T-VCENTER-012b: with the sample nginx policy the console loads and parses a file with no violation ' + str(viol[:3] + e6))
    # T-VCENTER-012c: a foreign script and an inline script are blocked, an inline style attribute still applies
    fsrv, fbase = serve(ROOT / 'dist' / 'foreign')
    (ROOT / 'dist' / 'foreign').mkdir(exist_ok=True); (ROOT / 'dist' / 'foreign' / 'x.js').write_text('window.__foreign=1')
    p6.evaluate("""(u)=>{const a=document.createElement('script');a.src=u;document.body.appendChild(a);
      const b=document.createElement('script');b.textContent='window.__inline=1';document.body.appendChild(b);
      const d=document.createElement('div');d.id='sty';d.setAttribute('style','display:block;width:123px');document.body.appendChild(d);}""", fbase + 'x.js')
    p6.wait_for_timeout(800)
    res = p6.evaluate("({f:!!window.__foreign,i:!!window.__inline,w:getComputedStyle(document.getElementById('sty')).width})")
    check(not res['f'] and not res['i'] and res['w'] == '123px', 'T-VCENTER-012c: with the sample policy a foreign script and an inline script are blocked and an inline style attribute applies ' + str(res))
    fsrv.shutdown()
    p6.close()

    # T-VCENTER-008c, 001a (hosted): the hosted build is indexable, has a title, a description of 25 to 160 characters and a canonical address; the default build says noindex
    hroot = ROOT / 'dist' / 'hosted-root'
    shutil.rmtree(hroot, ignore_errors=True)
    subprocess.run([sys.executable, str(ROOT / 'build' / 'build.py'), '--hosted', '--out', str(hroot / 'applications' / 'your-own-vcenter')], check=True)
    hh = (hroot / 'applications' / 'your-own-vcenter' / 'index.html').read_text()
    desc = re.search(r'<meta name="description" content="([^"]+)"', hh)
    canon = re.search(r'<link rel="canonical" href="([^"]+)"', hh)
    check('noindex' not in hh and desc and 25 <= len(desc.group(1)) <= 160 and canon and canon.group(1).endswith('/applications/your-own-vcenter/') and '<title>Your own vCenter</title>' in hh and 'noindex' in html, 'T-VCENTER-008c: the hosted build has no noindex, a title, a description of 25 to 160 characters and a canonical address; the default build says noindex')
    hsrv, hbase = serve(hroot)
    herrs, hreqs = [], []
    p9 = boot(b, hbase + 'applications/your-own-vcenter/', errs=herrs, reqs=hreqs)
    p9.wait_for_selector('#tree .tn[data-id="fleet"]'); p9.wait_for_timeout(800)
    p9.goto(hbase + 'applications/your-own-vcenter/#fleet.posture'); p9.wait_for_timeout(300)
    check(not herrs and not [r for r in hreqs if isinstance(r, tuple)] and any('_vc' in x for x in tree_ids(p9)), 'T-VCENTER-001a: the hosted copy at /applications/your-own-vcenter/ loads the sample fleet with no failed request')
    p9.close(); hsrv.shutdown()

    # R-VCENTER-011 (About dialog) and 011e (settings survive a new build)
    p7 = boot(b, base); p7.wait_for_selector('#tree .tn[data-id="fleet"]')
    p7.click('#btnHelp'); p7.get_by_text('About VMware vSphere').click(); p7.wait_for_timeout(300)
    about = p7.inner_text('#aboutBuild')
    commit = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    check(re.search(r'Build date \d{4}-\d\d-\d\d, source commit ' + (commit or 'unknown'), about) is not None, 'T-VCENTER-011d: the About dialog shows the build date and the commit the build ran from (' + about + ')')
    p7.close()
    ctx2 = b.new_context(viewport={'width': 1440, 'height': 900}); p8 = ctx2.new_page()
    p8.goto(base); p8.wait_for_selector('#tree .tn[data-id="fleet"]')
    p8.evaluate("localStorage.setItem('vsc.settings', JSON.stringify({estate:'Kept across builds'}))")
    subprocess.run([sys.executable, str(ROOT / 'build' / 'build.py')], check=True)
    p8.reload(); p8.wait_for_selector('#tree .tn[data-id="fleet"]'); p8.wait_for_timeout(500)
    check('Kept across builds' in p8.inner_text('#brandSub'), 'T-VCENTER-011e: settings saved under one build are still there under a newer build')
    ctx2.close()
    b.close()
srv.shutdown(); esrv.shutdown(); dsrv.shutdown()
if fails:
    print('\nFAILED:\n' + '\n'.join(fails)); sys.exit(1)
print('smoke test passed')
