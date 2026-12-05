# Your own vCenter

A rebuilt vCenter screen with a Fleet level above it, for VMware administrators who want to learn vibe coding: fork the source, change it with an AI assistant and deploy it in your own private cloud. The data is a sample, the page runs in the browser and nothing is sent anywhere.

This repository carries no licence file, by the author's decision. GitHub allows viewing and forking it. The author has not granted the right to copy or run it elsewhere.

Your own vCenter is a static website: a folder of files, with no database, no server code and no sign-in. Nothing is published to install: no zip, no installer, no package.

## Fork and build

1. Fork the isvara repository on GitHub, then clone your fork.
2. Go to the folder `build/your-own-vcenter/`.
3. Build: `python3 build/build.py`. It needs Python 3 only: no Node, no packages, no network.
4. Find the folder `dist/your-own-vcenter/`. It holds the page, its script and style, the workbook reader, the font, the sample data, a sample nginx file and a short README.
5. Test: `pip install playwright`, `playwright install chromium`, then `python3 tests/smoke.py`. It builds the folder, serves it, opens every tab in a real browser and checks that nothing leaves the server.

To look at it at once: `python3 -m http.server 8080 --directory dist/your-own-vcenter`, then open `http://localhost:8080/` on a desktop browser.

## Deploy in your private cloud

1. Copy the folder `dist/your-own-vcenter/` to any web server that serves static files, under any path.
2. For nginx, start from `deploy/nginx.conf.sample` (it is also in the built folder). It sets a Content-Security-Policy that limits the page to its own server, and the headers X-Content-Type-Options, Referrer-Policy and X-Frame-Options. The page also works without it.
3. Open the address in a desktop browser. The sample fleet loads. Drop RVTools exports on the page to add vCenters. Remove IP addresses and host names from a file before you drop it. A file is read in the browser and sent nowhere.

The page works with the network cut: the workbook reader and the font are in the folder.

## Change it with an AI assistant

The source is in `src/`: `model.js` reads the RVTools tables, `views1.js` to `views3.js` draw the pages, `app.js` routes and boots. `CLAUDE.md` in this folder describes the layout and the rules for the code.

One worked change, a new column in the host list:

1. Open the folder in an AI coding assistant. Ask: "In the host list of the Hosts and Clusters inventory, add a column with the ESXi build number. Read `src/model.js` for where hosts are built and `src/views2.js` for the host grid. Keep the style rules of `CLAUDE.md`."
2. Run `python3 build/build.py` and open the result. The new column shows in the host list.
3. Prove it: `python3 tests/smoke.py`. A change that breaks a page fails the test.
4. Copy the folder to your web server again.

Your settings, tags and plan live in the browser's local storage, so they survive a new build.

## Take updates

Your fork does not follow the original by itself. To take later changes:

1. Add the original: `git remote add upstream https://github.com/e1-rahabok/isvara.git`.
2. Fetch and merge: `git fetch upstream`, then `git merge upstream/main`.
3. Rebuild and rerun the tests: `python3 build/build.py`, then `python3 tests/smoke.py`.
4. When the merge conflicts: open each file git marks, keep your change and the upstream change together, and ask your assistant to resolve it. Then rebuild and rerun the tests before you copy the folder.

The About dialog (Help menu, About) shows the build date and the source commit, so you see which upstream commit your fork is based on.

## Sample data

`data/rvtools-sample.xlsx` is a synthetic single-vCenter export (500 VMs, 20 hosts). `data/gen_fleet.py` derives two more vCenters from it (renamed, re-versioned, re-dated, with usage columns) plus an older export of one of them to show change tracking. Everything derived is marked `sample` in the page.

## Findings are examples

The console's rules are examples of what an administrator can build. They are not the knowledge of Agent E2, the assistant on isvara.io, and the page says so on each finding.
