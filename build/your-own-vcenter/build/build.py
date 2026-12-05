#!/usr/bin/env python3
"""Build Your own vCenter into one folder of static files.

  python3 build/build.py                 -> dist/your-own-vcenter/ (index.html, app.js, style.css, vendor/, data/, deploy files)
  python3 build/build.py --out some/dir  -> another folder
  python3 build/build.py --empty         -> the same, with no sample fleet (opens on the Exports page)
  python3 build/build.py --data my.json  -> another sample fleet (an array of {meta, sheets})
  python3 build/build.py --hosted        -> the copy isvara.io hosts at /applications/your-own-vcenter: indexable, with a description,
                                            a canonical address and addresses from the site's root (the page opens with or without a closing slash)

Needs Python 3 only. Reads only build/your-own-vcenter/ and the git commit it sits in. Every address in the output is relative.
"""
import argparse, datetime, os, pathlib, shutil, subprocess
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
ORDER = ['model.js', 'analysis.js', 'views1.js', 'views2.js', 'views3.js', 'fleet.js', 'enterprise.js', 'vcf.js', 'app.js']
FONTS = [(400, 'figtree-latin-400-normal.woff2'), (500, 'figtree-latin-500-normal.woff2'), (600, 'figtree-latin-600-normal.woff2')]
TITLE = 'Your own vCenter'
HOSTED_PATH = '/applications/your-own-vcenter/'
HOSTED_URL = 'https://isvara.io' + HOSTED_PATH
DESCRIPTION = 'A rebuilt vCenter screen with a Fleet level above it, on sample data. Fork the source, change it with an AI assistant and deploy it in your private cloud.'

ap = argparse.ArgumentParser()
ap.add_argument('--out')
ap.add_argument('--empty', action='store_true')
ap.add_argument('--data')
ap.add_argument('--hosted', action='store_true')
a = ap.parse_args()

out = pathlib.Path(a.out) if a.out else ROOT / 'dist' / 'your-own-vcenter'
if out.exists():
    shutil.rmtree(out)
(out / 'vendor' / 'figtree').mkdir(parents=True)
(out / 'data').mkdir()

def commit():
    try:
        return subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
    except Exception:
        return 'unknown'

date = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d')
BASE = HOSTED_PATH if a.hosted else ''
build = "const BUILD={date:'%s',commit:'%s'};\nconst BASE='%s';\n" % (date, commit(), BASE)
js = "(function(){\n'use strict';\n" + build + '\n'.join((SRC / f).read_text(encoding='utf-8') for f in ORDER) + "\n})();\n"
(out / 'app.js').write_text(js, encoding='utf-8')

faces = ''.join(
    "@font-face{font-family:'Figtree';font-style:normal;font-weight:%d;font-display:swap;src:url(vendor/figtree/%s) format('woff2')}\n" % (w, f)
    for w, f in FONTS)
(out / 'style.css').write_text(faces + (SRC / 'style.css').read_text(encoding='utf-8'), encoding='utf-8')

shutil.copy(ROOT / 'vendor' / 'xlsx.full.min.js', out / 'vendor' / 'xlsx.full.min.js')
for _, f in FONTS + [(0, 'OFL.txt')]:
    shutil.copy(ROOT / 'vendor' / 'figtree' / f, out / 'vendor' / 'figtree' / f)

sample = '[]' if a.empty else pathlib.Path(a.data or ROOT / 'data' / 'fleet-sample.json').read_text(encoding='utf-8')
(out / 'data' / 'fleet-sample.json').write_text(sample, encoding='utf-8')

shutil.copy(ROOT / 'deploy' / 'nginx.conf.sample', out / 'nginx.conf.sample')
shutil.copy(ROOT / 'deploy' / 'DEPLOY.md', out / 'README.md')

icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="2" fill="#1B2A32"/><circle cx="8" cy="8" r="2.2" fill="#fff"/><circle cx="3.5" cy="4" r="1.5" fill="#4AA3DF"/><circle cx="12.5" cy="4" r="1.5" fill="#4AA3DF"/><circle cx="8" cy="13" r="1.5" fill="#4AA3DF"/></svg>\n'
(out / 'icon.svg').write_text(icon, encoding='utf-8')

shell = (SRC / 'shell.html').read_text(encoding='utf-8')
if a.hosted:
    head = f'<meta name="description" content="{DESCRIPTION}">\n<link rel="canonical" href="{HOSTED_URL}">\n'
else:
    head = '<meta name="robots" content="noindex">\n'
page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark">
{head}<title>{TITLE}</title>
<link rel="icon" href="{BASE}icon.svg">
<link rel="stylesheet" href="{BASE}style.css">
</head>
<body>
{shell}
<script id="xlsxlib" src="{BASE}vendor/xlsx.full.min.js"></script>
<script src="{BASE}app.js"></script>
</body>
</html>
'''
(out / 'index.html').write_text(page, encoding='utf-8')
size = sum(f.stat().st_size for f in out.rglob('*') if f.is_file())
print(out, round(size / 1e6, 2), 'MB')
