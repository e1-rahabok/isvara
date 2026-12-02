# Site map of isvara.io

The one list of every page of isvara.io: its address, who it is for, which milestone builds it, and whether it exists today. It is the source of truth for the pages. [visitor-experience.md](visitor-experience.md) draws each page and its menus and journeys, and the requirements in [`requirements/`](requirements) say what each page must do. A check, [`check-site-map.mjs`](../website/tests/check-site-map.mjs), fails when this list and the pages on disk disagree (R-SITE-015). IDs are explained in the workspace's [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md); milestones are in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md).

## Reading the tables

- **Status, built in** holds the status, a comma and the milestone. Status has three values. `live`: the page exists on disk and is served today by isvara.io and by the parallel site. `parallel only`: the page exists on disk and only the parallel site shows it, until the switch-over (M7). `planned`: no page exists yet.
- The milestone after the comma names the milestone whose work builds the page or its rebuilt version. A page that stays as it is during release 1.0 says so.
- **For:** at the end of the page cell names the visitor the page serves, as the workspace's [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md), section Users, describes them: a reader (a VMware administrator who learns or looks something up), a leader (a CIO or another senior reader), a practitioner (someone who uses a tool on their own estate), or the author.
- A pointy bracket in an address, such as `<book>`, stands for one segment that varies.
- When a page is added, moved or removed in `website/app/`, change its row in the same pull request. `npm run check:site-map`, run from `website/`, fails otherwise.

## Pages that exist today

| Address | Page and who it is for | Status, built in | Requirements |
|---|---|---|---|---|---|
| `/` | Home, rebuilt in M7. For: Every visitor. | live, M7 | R-SITE-002, R-SITE-009 |
| `/guide` | The guide's node map. M4 redirects it. For: Reader. | live, M4 | R-CONTENT-009, R-CONTENT-015 |
| `/guide/<book>` | A Part's overview. M4 replaces it with `/learn` and redirects it. For: Reader. | live, M4 | R-CONTENT-009, R-CONTENT-015 |
| `/read/<book>` | A book's first page: it redirects to it. For: Reader. | live, M4 | R-CONTENT-002 |
| `/read/<book>/<page>` | A chapter page of the Book, at a section. For: Reader. | live, M4 | R-CONTENT-002, R-CONTENT-006 |
| `/ask` | Ask: today AskIO over the books; M5 moves it to Agent E2. For: Reader. | live, M5 | R-ASK-001, R-ASK-002 |
| `/tools` | The tools index. For: Practitioner. | live, M6 | R-TOOL-001 |
| `/tools/capacity-planner` | Capacity planner. For: Practitioner. | live, M6 | R-TOOL-002 |
| `/tools/super-metric` | Super metric builder. For: Practitioner. | live, M6 | R-TOOL-004 |
| `/tools/dashboard-blueprint` | Dashboard blueprint. For: Practitioner. | live, M6 | R-TOOL-005 |
| `/tools/failover-capacity` | Failover capacity. For: Practitioner. | live, M6 | R-TOOL-003 |
| `/tools/advanced-troubleshooting` | The Advanced Troubleshooting talk as an explorable canvas. For: Reader. | live, M6 | R-TOOL-003 |
| `/tools/ops-score` | Operations Score. M6 removes it and redirects it to `/tools`. For: Practitioner. | live, M6 | R-TOOL-001 |
| `/tools/cost-calculator` | Cost calculator. M6 removes it and redirects it to `/tools`. For: Practitioner. | live, M6 | R-TOOL-001 |
| `/tools/sla-builder` | SLA builder. M6 removes it and redirects it to `/tools`. For: Practitioner. | live, M6 | R-TOOL-001 |
| `/tools/cluster-kpi` | Cluster KPI. M6 removes it and redirects it to `/tools`. For: Practitioner. | live, M6 | R-TOOL-001 |
| `/tools/maturity` | Maturity. M6 removes it and redirects it to `/tools`. For: Practitioner. | live, M6 | R-TOOL-001 |
| `/assess` | The self-assessment. M6 removes it and redirects it to `/tools`. For: Reader. | live, M6 | R-TOOL-001 |
| `/result` | The self-assessment's result card. M6 redirects it. For: Reader. | live, M6 | R-TOOL-001 |
| `/health-check` | The RVTools health check; it stays as it is in release 1.0. For: Practitioner. | live, after release 1.0 | R-TOOL-006 |
| `/fleet` | The Fleet Console, framed; see the notes below. For: Practitioner. | live, M6 | R-TOOL-007 |
| `/2am` | The 2am game; it stays as it is in release 1.0. For: Reader. | live, after release 1.0 | R-PRACTICE-007 |
| `/download` | Downloads, and one zip of the Office files (the zip after release 1.0). For: Reader. | live, M7 | R-SITE-005, R-DEPLOY-007 |
| `/mcp` | The page that documents the MCP server. For: Practitioner. | live, M7 | R-SITE-006, R-MCP-013 |
| `/team` | About us; it also says how to write to the author. For: Every visitor. | live, M5 | R-WRITE-002 |
| `/how-its-built` | The tutorial on spec-driven development: its contents list. For: Reader. | parallel only, M3.6 | R-CONTENT-022 |
| `/how-its-built/<chapter>` | One chapter of the tutorial. For: Reader. | parallel only, M3.6 | R-CONTENT-022 |
| `/how-its-built/templates` | The tutorial's templates: the list. For: Reader. | parallel only, M3.6 | R-CONTENT-022 |
| `/how-its-built/templates/<name>` | One template of the tutorial. For: Reader. | parallel only, M3.6 | R-CONTENT-022 |
| `/admin/questions` | The password-protected digest of questions; no link leads to it. For: The author. | live, M5 | R-PROTECT-007 |

## Pages still to build

| Address | Page and who it is for | Status, built in | Requirements |
|---|---|---|---|---|---|
| `/learn` | The Book in its order, the SP5 framework and three starts. For: Reader. | parallel only, M4 | R-CONTENT-009 |
| `/learn/sp5-framework` | The framework, in its order. For: Reader. | planned, M4 | R-CONTENT-009 |
| `/learn/<topic>` | A start and its course; the topics are listed below. For: Reader. | parallel only, M4 | R-CONTENT-010 |
| `/learn/<topic>/<point>` | A point of the grid, reached by any route of two or three topics. For: Reader. | parallel only, M4 | R-CONTENT-011 |
| `/learn/<topic>/lessons/<n>` | A lesson of a course split for page weight. For: Reader. | planned, M4 | R-CONTENT-010 |
| `/read/notes/<note>` | A technical note, linked from the section it deepens. For: Reader. | parallel only, M4 | R-CONTENT-025 |
| `/knowledge/<id>` | A knowledge file as the model reads it, opened from a citation. For: Reader. | parallel only, M4 | R-CONTENT-024 |
| `/concept` | The whole product explained as one design. For: Leader. | parallel only, M4 | R-CONTENT-023 |
| `/infographics/io-path` | The storage I/O path as a drawing, with links to the Book. For: Reader. | parallel only, M4 | R-CONTENT-014 |
| `/infographics/<id>` | Six drawings, drafts until reviewed. For: Reader. | parallel only, M4.5 | R-DIAGRAM-003 |
| `/safety` | How the guard and the evals keep Ask safe. For: Leader. | planned, M5 | R-ASK-012 |
| `/practice` | Practice: the page that leads to every round. For: Reader. | planned, M6 | R-PRACTICE-001 |
| `/practice/quiz` | A quiz round on a path or crossing. For: Reader. | planned, M6 | R-PRACTICE-002 |
| `/practice/mastery` | The mastery map. For: Reader. | planned, M6 | R-PRACTICE-004 |
| `/practice/daily` | The daily question. For: Reader. | planned, M6 | R-PRACTICE-006 |
| `/practice/week` | The quiz of the week. For: Reader. | planned, M6 | R-PRACTICE-008 |
| `/exam` | The exam of ten questions. For: Reader. | planned, M6 | R-EXAM-001 |
| `/week/<week>` | The quote of the week and its detail. For: Reader. | planned, M6 | R-SITE-012 |
| `/leaders` | For leaders: the author's SP5 corrections on one page. For: Leader. | planned, M7 | R-SITE-014 |
| `/whats-new` | What's New: one entry a week. For: Reader. | parallel only, M7 | R-SITE-003 |
| `/whats-new/<week>` | One week of What's New, an address never reused. For: Reader. | parallel only, M7 | R-SITE-003 |
| `/applications` | PCM and Your own vCenter, compared. For: Practitioner. | parallel only, M7 | R-SITE-021 |
| `/manual` | How to take the product and copy it privately. For: Practitioner. | parallel only, M7 | R-SITE-004 |
| `/applications/your-own-vcenter` | Your own vCenter, a standalone app (hosted copy). For: Practitioner. | planned, M9 | R-VCENTER-001 |

## Notes on single rows

- `/`: today it shows the Signal design. M7 rebuilds it with the three paths, the quote of the week and the quiz of the week.
- `/guide/<book>`: a Part's overview; M4 replaces both guide pages with `/learn` and redirects them.
- `/ask`: today AskIO answers over the books; M5 moves it to Agent E2.
- `/result`: one address per result; M6 redirects it to `/tools`.
- `/fleet`: linked from the health check. M6 hides it (404, R-TOOL-007); M9 builds the demo that copies it.
- `/learn/<topic>`: the topics are guest-os, vm, esxi, cluster, datastore, cpu, memory, storage, network, performance, capacity, availability and configuration.
- `/week/<week>`: one address per week, for example `/week/2026-w49`.
- `/applications/your-own-vcenter`: a rebuilt vCenter with a Fleet level above it.

## Links out and menus

- **Try the PCM demo** is a link in the footer, in the Applications menu and on `/applications`. It opens PCM's public demo at its own address, in a new tab. The parallel site shows the link from M3.5 (R-SITE-011). It is no page of isvara.io.
- **Applications** is a header entry that opens `/applications`, the page of the two on-premises applications. Its menu lists PCM and, from the day its hosted copy is live, Your own vCenter (R-SITE-001, R-SITE-021, R-VCENTER-013).
- **Search** (⌘K) and the Ask button are on every page. They open no address of their own, and search uses the address `/api/search`, which the check leaves out because it serves no page.

## Addresses that leave

Each redirects with a 308 to the page that covers it (R-CONTENT-015). The pages of the first group still exist on disk and sit in the first table until the milestone that removes them.

- `/guide…` and `/map` redirect to `/learn` once M4 has built it. `/map` already redirects to `/guide`.
- `/assess`, `/result`, `/tools/ops-score`, `/tools/sla-builder`, `/tools/cost-calculator`, `/tools/cluster-kpi` and `/tools/maturity` redirect to `/tools` once M6 removes them (R-TOOL-001).
- `/estate` redirects to `/health-check`, and `/prototype/…` to the same path without the prefix.
- `/fleet` answers 404 once M6 hides it (R-TOOL-007).
- `/homelabs…` answers 404 and has no redirect, because the part is removed (R-REPO-011).

## Tree

The same pages as the tables, by how a visitor moves down from the home page.

```text
/                                   Home
├── /learn                          The Book: its order, the SP5 framework, three starts
│   ├── /learn/sp5-framework
│   ├── /learn/<topic>              a start and its course
│   └── /learn/<topic>/<point>      a point of the grid
├── /read/<book>/<page>             A page of the Book
├── /read/notes/<note>              A technical note
├── /knowledge/<id>                 A knowledge file, opened from a citation
├── /ask                            Ask Agent E2
├── /practice                       Practice
│   ├── /practice/quiz  /practice/mastery  /practice/daily  /practice/week
│   ├── /exam
│   └── /2am
├── /tools                          The tools index
│   ├── /tools/capacity-planner  /tools/failover-capacity  /tools/super-metric
│   ├── /tools/dashboard-blueprint  /tools/advanced-troubleshooting
│   └── /health-check
├── /applications                   The two on-premises applications
│   └── /applications/your-own-vcenter   added in M9
├── /week/<week>                    The quote of the week and its detail
├── /leaders                        For leaders
├── /whats-new                      What's New
├── /concept                        The whole product as one design
├── /infographics/io-path           The storage I/O path as a drawing
├── /infographics/sp5               The SP5 framework as a drawing
├── /infographics/proactive         Reactive and proactive operations side by side, with their streams
├── /infographics/cadence           Who reviews what, on which surface, at which cadence
├── /infographics/alert-flow        How a finding becomes an alert, and what happens to it
├── /infographics/pillars           How the five pillars and their drivers relate
├── /infographics/consumer-provider The consumer and provider view of the private cloud
├── /how-its-built                  The tutorial
│   └── /how-its-built/<chapter>
├── /manual  /download  /mcp  /team  /safety
└── /admin/questions                password-protected, no link
```
