# Fleet Console: brief for Claude Code

Fleet Console is a browser-only reconstruction of the vSphere Client with a federated "Fleet" tier above it. Every RVTools .xlsx export becomes one vCenter Server in the inventory; the Fleet pages aggregate across them (executive scorecard, estate map, posture drift, capacity runway, VCF 9 readiness, workload map, insights matrix, remediation plan, export register). It ships as a folder of static files. No backend, no build toolchain beyond Python 3.

Audience: VMware administrators in enterprise infrastructure teams. Treat every screen as something a customer's platform lead will scrutinise.

## Repository layout

```
your-own-vcenter/
  src/            modular source; concatenated in a fixed order by the build
    shell.html    SVG symbol sheet, header, inventory pane, content pane, dialogs
    style.css     tokens (light and dark), vSphere Client chrome, fleet and enterprise styles
    model.js      buildModel(raw, prefix): RVTools sheets -> vCenter inventory model
    analysis.js   runAnalysis(): rule engine -> M.findings (Estate Insights)
    views1.js     formatting, icons, cards, per-object Summary pages
    views2.js     datagrid, list tabs, Monitor, Configure, Permissions, Home, lists
    views3.js     Estate Insights page, Insights card, findings panel
    fleet.js      FLEET registry, fleet pages (overview, estate map, posture, insights, exports)
    enterprise.js settings, tags, executive scorecard, data quality, change tracking, plan, capacity, workloads, worker parsing
    vcf.js        VCF 9 readiness checks, fleet tab, cluster card, executive card
    app.js        routing, inventory tree, object header, menus, search, strip, file loading, boot
  build/build.py  assembles dist/your-own-vcenter/ (see the docstring)
  vendor/         SheetJS 0.20.3 and the Figtree font, copied into the build
  deploy/         the sample nginx file and the short README of the built folder
  data/           sample export (xlsx + extracted json), generator for the derived sample fleet
  dist/           the built folder (git-ignored)
  tests/smoke.py  headless smoke test (Playwright); run it before every commit
```

Load order matters: `model.js` first (it also defines `store`), `app.js` last (it boots). Everything lives inside one IIFE in strict mode; files share scope by concatenation, not by modules.

## How it works

- `fleetAdd(raw, fileName)` builds a model per export with an id prefix (`c1_`, `c2_`...) so two vCenters can hold a VM with the same name. `FLEET.byId` resolves any id to `{m, o}`. The global `M` is the model of the object being viewed; `withM(m, fn)` swaps it temporarily. Keep that pattern: views call `M.byId` freely.
- The vCenter identity comes from vMetaData `Server`, then vSource `Name`. A newer export of the same vCenter supersedes the older one and keeps it as `m.previous` for change tracking.
- Routing is hash-based with `.` as the separator: `#<objectId>.<tab>.<sub>`, `#fleet.<tab>.<sub>`, `#insights.<findingId>`, `#home`, `#lists.<category>`. Keep ids to letters, digits, `_`, `-`, `.`.
- Findings carry `rule`, `cat`, `sev` (crit, warn, opp, info), `title`, `obs`, `why`, `action`, `objs`, `impact`. Add new rules in `runAnalysis()` with a unique `rule` key; the fleet matrix groups by it. Rules must only fire when the columns they need exist in the export; never assume a default.
- Persistence is `localStorage` only (`vsc.*` keys): settings, tags, plan, last view. There is no shared state yet.
- Large files are parsed in a Web Worker (`parseWorkbook`), falling back to the main thread.

## Your own vCenter

The console is the application Your own vCenter (R-VCENTER-001 to R-VCENTER-014 in isvara's `requirements/your-own-vcenter.md`). It is a standalone static website: `python3 build/build.py` writes `dist/your-own-vcenter/` (page, `app.js`, `style.css`, `vendor/` with SheetJS 0.20.3 and the Figtree font, `data/fleet-sample.json`, a sample nginx file, a short README). `python3 tests/smoke.py` builds, serves the folder and tests it in a real browser. Neither needs Node, the site's packages or a network.

- The page has no inline script, loads nothing from another origin, and sends no request that carries an export. The sample fleet is a file read from the same server (`data/fleet-sample.json`), not embedded in the page.
- The console holds no guide checks and no link to the guide: every finding and rule is marked "Example rule of this demo, not Agent E2's knowledge".
- The build date and source commit come from `build/build.py` into the About dialog (`BUILD` in `app.js`).
- The site's hosted copy is a copy of the built folder, placed by the site's build (R-VCENTER-013). This folder reads nothing of `build/website/`.
- The README of this folder is for administrators who fork the repository; keep its four sections true when the build, the tests or the layout change.

## Style rules (non-negotiable, from the owner)

- No em-dashes anywhere, in UI copy or code comments. Use commas, colons or full stops.
- British English in product copy: utilisation, licence (noun), datacentre in prose. vSphere's own object labels (Datacenter, Virtual Machines) stay as the product spells them.
- No phrase from the workspace's list of flagged phrases of generated text ([flagged-phrases.yaml](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/writing/flagged-phrases.yaml)), each with its plain replacement.
- No decorative colour bars or badge stripes on cards. Status colours only carry meaning with an icon and a label beside them.
- Figures must be traceable: every number on screen comes from a column in the export or a stated formula. If a value is not in the export, show "--" or say which tab is missing. Never fabricate a plausible value.
- Visual identity is the vSphere Client (Clarity): dark header, white inventory pane, 3px tab underline, uppercase outline ACTIONS button. Keep new pages inside that language.

## Backlog, in priority order

1. Shared persistence: move settings, tags and the remediation plan from localStorage to a small backend or the site's data layer, with who-changed-what. Keep a per-export summary so the capacity runway can use measured growth across exports instead of an assumed rate.
2. Money: cost per VCF core, per GB of storage tier and per host (power, support, rack) in Settings; show currency on the executive page and the plan next to the assumptions.
3. Hardening for real exports: RVTools 3.x column names (MB rather than MiB), a single export covering several vCenters (split by the `VI SDK Server` column), vSAN datastores, NSX opaque networks, standalone hosts, vApps and nested resource pools, datastore clusters. Add fixtures for each.
4. Evidence drawer per finding: the raw RVTools rows and columns behind it, plus the rule version and threshold.
5. Regression harness: fixture exports with expected findings, run in CI.
6. Real downloads: the page currently copies CSV and Markdown to the clipboard because the artifact viewer blocked downloads. On the site, offer real file downloads (Blob + anchor) for the plan, the findings, the VCF matrix and the executive report; add an XLSX export.
7. Positional VM naming conventions (fixed-position codes) via the RVTools Estate Analyzer pattern engine; the Workloads page handles delimited names only.
8. A latest-build table per ESXi branch so patch lag becomes a finding, not just end-of-support.
9. Keyboard navigation in the inventory tree; grouping on the Estate Map once an estate has hundreds of clusters.

## Things not to do

- Do not replace the hand-written datagrid, tree or treemap with a library; the page must stay dependency-free apart from SheetJS.
- Do not change finding thresholds without updating the rule book text in `views3.js` and the method text in `enterprise.js`.
- Do not add analytics, telemetry or any network call that carries export data. The privacy statement on the page depends on it.
