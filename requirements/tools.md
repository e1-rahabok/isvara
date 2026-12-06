# Requirements: tools on isvara.io

Which tools stay, change or go, and how each is tested. A tool stays only where Agent E2 holds its knowledge ([DESIGN-2](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md); [SCOPE-9](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md)); the choices are in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), section Tools. Every requirement here belongs to milestone M6 in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md), with [R-CONTENT-001](content.md#r-content-001-isvaraios-numbers-are-generated-from-agent-e2s-catalog). IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md); tests named "page test" are Playwright tests in `tests/`, to write.

### R-TOOL-001 The dropped tools are gone

Why: a tool without Agent E2's knowledge behind it holds numbers of its own that drift (DESIGN-2).

Source: SCOPE-9 (dropped: the Operations Score, the cost calculator and SLA builder, the self-assessment); Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), which the author reviews before M4 (Q-WS-41) for Cluster KPI and Maturity.

- Given the Operations Score, the cost calculator, the SLA builder, Cluster KPI, Maturity and the self-assessment
- When the site is built
- Then their pages, their code and their entries in the tools index, the sitemap and `llms.txt` are gone, after R-TOOL-006 has removed the health check's use of their modules (`build/website/site-logic/calculators/opsScore.ts`, `build/website/site-logic/calculators/clusterKpi.ts`)
- And the MCP tool `ops_score`, the Ask screen's score pill and the home page's door to the score go with them, after release 1.0 for the first two (the author, 2026-12-02: content first), so no code imports `build/website/site-logic/calculators/opsScore.ts`
- And each old address redirects permanently to `/tools`

Test scenarios:
- T-TOOL-001b (anywhere, automated by the build; deferred to after release 1.0, when R-TOOL-006 removes the health check's use of the two modules; until then the two modules stay, and the MCP tool `ops_score` and the Ask screen's score pill stay with them): no file imports `build/website/site-logic/calculators/opsScore.ts` or `build/website/site-logic/calculators/clusterKpi.ts`, and they no longer exist; the MCP tool list has no `ops_score`.
- T-TOOL-001a (anywhere, page test): each of `/tools/ops-score`, `/tools/cost-calculator`, `/tools/sla-builder`, `/tools/cluster-kpi`, `/tools/maturity`, `/assess` and `/result` lands on `/tools` with a 308; the tools index lists none of them.

### R-TOOL-002 The capacity planner works on Agent E2's capacity model

Why: the planner's numbers must equal the knowledge (DESIGN-2), unlike today's 4 to 1 overcommit.

Source: SCOPE-9 (calculators rebuilt on the catalog; capacity planner first); answer to Q-WS-18; the reason of [R-CONTENT-001](content.md#r-content-001-isvaraios-numbers-are-generated-from-agent-e2s-catalog) (an overcommit of 4 to 1 where Agent E2 says 3 to 1).

- Given the capacity planner
- When a reader plans a cluster
- Then every ratio, buffer and limit it uses comes from the catalog's capacity rows in the export
- And its formulas follow Agent E2's capacity files, which it cites as R-CONTENT-024 sets

Test scenarios:
- T-TOOL-002a (anywhere, automated by a unit test of the planner's module, to write): with a fixture catalog row that changes the overcommit to 3, the planner's result changes accordingly; the module holds no ratio of its own.
- T-TOOL-002b (anywhere, page test): every citation of the planner opens a section of the Book or a knowledge file.

### R-TOOL-003 The kept tools cite the Book

Why: the Book keeps today's `/read` addresses (Q-WS-142), so a citation to a section of the Book keeps working.

Source: SCOPE-9; Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), which the author reviews before M4 (Q-WS-41) for which tools stay.

- Given failover capacity, the super metric builder, the dashboard blueprint and advanced troubleshooting
- When each cites the knowledge it rests on
- Then each citation is a link to a section of the Book, or to a knowledge file where no section covers it (R-CONTENT-024)

Test scenarios:
- T-TOOL-003a (anywhere, automated by the link check, extended, to write): every citation of the four tools resolves to a section of the Book or a knowledge file.

### R-TOOL-004 The super metric builder takes its keys from Agent E2's files

Why: a metric key typed into the tool drifts from the knowledge files that explain it.

Source: DESIGN-2; Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), which the author reviews before M4 (Q-WS-41).

- Given the super metric builder
- When a reader picks a metric
- Then the list of VCF Operations metric keys and the presets come from the knowledge files of the export that name them
- And a key no file names can still be typed by the reader

Test scenarios:
- T-TOOL-004a (anywhere, automated by a unit test, to write): every key and preset in the builder's list is found in a file of the export.

### R-TOOL-005 The dashboard blueprint comes from Agent E2's dashboard files

Why: the dashboard set is the author's knowledge in Agent E2's files, and a copy in the tool drifts.

Source: DESIGN-2; Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), which the author reviews before M4 (Q-WS-41).

- Given the dashboard blueprint
- When a reader picks a persona
- Then its dashboards, widgets and rules come from Agent E2's `sp5-framework/outputs` files in the export, each cited as R-CONTENT-024 sets
- And the tool holds no dashboard text of its own
- And the heading of a persona's set reads "Dashboards for" and the persona's name, and no label of the tool names Agent E2 as the speaker (R-CONTENT-027; E1, 2026-12-03)
- And the persona is named Migration Project and covers only the migration the Book describes, old platform to new platform; public cloud to private cloud and Nutanix to VMware come after release 1.0

Test scenarios:
- T-TOOL-005a (anywhere, automated by a unit test, to write): every dashboard the blueprint lists is named in an `sp5-framework/outputs` file of the export.
- T-TOOL-005b (anywhere, automated by a unit test, to write): the persona list holds "Migration Project" and no "Migration Team", and lists no public-cloud-to-private-cloud or Nutanix-to-VMware dashboard. Reason: E1, 2026-11-30, only the migration the Book describes is possible for release 1.0.

### R-TOOL-006 Each health check rests on a catalog row or a file

Milestone: after release 1.0.

Why: a check with no catalog row or file behind it is a number of the tool's own (DESIGN-2).

Source: SCOPE-9 (the RVTools health check kept; each check grounded in a catalog row or a file); answer to Q-WS-53; Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), which the author reviews before M4 (Q-WS-41) for the bands and the end of the cluster score; until then the health check stays as it is today: the author, 2026-11-29 ("The current health check and the 2 AM game are basically outdated. Leave them as they are. We will change them later on.").

- Given the RVTools health check's checks
- When a report is shown
- Then each check names the catalog row or the section of the Book it rests on, as a link
- And a check with a catalog row of five limits [best, green, yellow, orange, zero-at] gets its band from them: green up to the green limit, yellow up to the yellow, orange up to the orange, red beyond; no 0 to 100 score is computed, so isvara.io holds no copy of the KPI scoring
- And a check whose section of the Book gives one limit shows red past it and green within it, with no score
- And a check with neither shows as "to review" and gets no band
- And a contention counter gets a band only from a catalog row of the same metric and statistic; a counter without one shows as "to review"
- And each cluster shows how many of its checks are in each band, with no 0 to 100 cluster score, and the health check imports nothing from `build/website/site-logic/calculators/opsScore.ts` or `build/website/site-logic/calculators/clusterKpi.ts`

Test scenarios:
- T-TOOL-006a (anywhere, automated by `npm run test:rvtools`, extended): every banded check has a catalog row or a section of the Book; the sample estate's report shows memory latency as "to review".
- T-TOOL-006b (anywhere, the same test): with the limits 0, 1, 2, 4 and 8, the values 0.5, 1.5, 3 and 7.7 are green, yellow, orange and red; the engine's modules import nothing from `build/website/site-logic/calculators/opsScore.ts` or `build/website/site-logic/calculators/clusterKpi.ts`.

### R-TOOL-007 The Fleet Console is hidden

Why: the Fleet Console's checks do not yet come from the catalog, so it must not reach readers as part of the guide.

Source: SCOPE-9 (Fleet Console hidden until its checks come from the catalog); Q-WS-107 (its own 56 rules go).

- Given the health check's result and landing pages
- When they are shown
- Then they have no link to `/fleet`
- And `/fleet` answers 404 until its checks come from the catalog
- And the demo [Your own vCenter](your-own-vcenter.md) is a hosted copy of a standalone application that copies the console with no guide checks (R-VCENTER-005), so this requirement is unchanged
- And the console's static files (`/fleet-console/index.html` and its script) answer 404 too, because the page is reachable by them today (CAP-16)

Test scenarios:
- T-TOOL-007a (anywhere, page test): the health check's pages have no link to `/fleet`; `/fleet` answers 404.
- T-TOOL-007b (anywhere, page test, to write): `/fleet-console/index.html` and every file under `/fleet-console/` answer 404.

### R-TOOL-008 The health check keeps what it does today until its scoring changes

Why: the author froze the health check and the 2am game ("Leave them as they are", 2026-11-29); without a list of what "as they are" holds, a rebuild can drop a download or an input unnoticed.

Source: SCOPE-9; the author, 2026-12-01 (project chat message cmsg_01X3UxyLa4XBDY98p6LoBNC4Kj1sL1NNtEWidgKyibagqk: "make sure there is no regressions"); row CAP-05, CAP-28 of the [capability parity list](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/capability-parity.md).

Milestone: M7.

- Given the RVTools health check at `/health-check`
- When a visitor drops an export (`.xlsx`, `.xls` or `.csv`), with or without the file of the four contention counters
- Then the page reads the files in the browser and uploads nothing, scores every cluster, grades overcommit by the class of service set on screen or read from the name, and offers the report as a workbook, as a CSV of the findings, as a PDF, and as an anonymised export that scores the same when dropped back
- And a link `/health-check#live=…` from the MCP tool opens the same report, and `/estate` redirects with its fragment (R-REPO-010)
- And the names of the estate reach Ask only as stand-ins (R-ASK-009), and every cell that could start a spreadsheet formula is prefixed in the downloads
- And the 2am game (R-PRACTICE-007) keeps its three random incidents and its nightly board (R-SITE-017)

Test scenarios:
- T-TOOL-008a (anywhere, automated by `npm run test:rvtools`, extended, to write): the sample export is read in each accepted format; the workbook, the CSV, the PDF and the anonymised export are made; the anonymised export scores equal to the original; a name that starts with `=` is prefixed.
- T-TOOL-008b (anywhere, page test, to write): with the network blocked after load, a dropped fixture file produces a report and no request carries its content.

### R-TOOL-009 Each kept tool keeps its copy and print exports

Why: people paste a tool's result into a document or a ticket; a rebuilt tool that shows a result only on screen loses that use.

Source: SCOPE-9; the author, 2026-12-01 (project chat message cmsg_01X3UxyLa4XBDY98p6LoBNC4Kj1sL1NNtEWidgKyibagqk: "make sure there is no regressions"); row CAP-15 of the [capability parity list](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/capability-parity.md).

Milestone: M6.

- Given each kept tool of the tools index (R-TOOL-002 to R-TOOL-005)
- When a result is shown
- Then the tool offers "Copy as Markdown" where it does today, a print report through the browser's print dialog, and "Ask about this result", which opens Ask with the result named
- And the print report and the Markdown carry the line of R-SITE-018 where the tool shows a score, a band or a verdict, which includes the failover capacity

Test scenarios:
- T-TOOL-009a (anywhere, automated by `npm run test:rvtools` and its tool-export checks, which call the tools' functions): for each kept tool, the Markdown holds the result's numbers, and the print report holds the tool's title, the Book section it cites and, where the tool shows a verdict, the line of R-SITE-018.
- T-TOOL-009b (anywhere, page test, to write): for each kept tool, the three actions exist on the page; "Copy as Markdown" puts the result's numbers on the clipboard; the print action opens the print report; "Ask about this result" opens Ask. The page test is owed before M6 goes to review; the tool builds do not wait for it.

### R-TOOL-010 Advanced troubleshooting is an infographic that opens a box on a click

Why: the page was a talk to present: a camera, a timer, a Present button, a row of section links and an outer frame. The author asked for a plain infographic that a visitor reads by opening each box.

Source: SCOPE-9 (tools); the author, 2026-12-06 ([round 8](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-8.md), section Advanced troubleshooting: an infographic); the [tools review](tools-review.md), section 10.

Milestone: M6.

- Given the page `/tools/advanced-troubleshooting`
- When a visitor opens it
- Then it shows the boxes of the talk in four regions (the incident, availability, performance, the operating model), each box with its title, one line and its chips, with no outer frame, no Present button, no timer, no row of section links at the bottom and no camera or zoom
- And a click, the Enter key or the Space key on a box opens its detail in place, below the box; a second click closes it; one box is open at a time
- And each box is a button that says whether it is open, and each box carries its link to the Book
- And the address `#b2` still opens the premise box, as the old beat 2 showed it; `#` followed by a box name opens that box
- And the notes the talk gave only in presentation mode show as a short list, "From the talk", inside each open box, so no content is lost
- And on a phone the page shows its boxes in one column and not the invitation to the desktop (R-SITE-008), with no sideways scroll at 375 pixels, and it reads in the light and the dark theme

Test scenarios:
- T-TOOL-010a (anywhere, page test): the page holds fifteen box buttons, each with `aria-expanded="false"`; it holds no "Present" button, no clock, no "Beats" or "Map" control and no element with a zoom transform.
- T-TOOL-010b (anywhere, page test): a click on a box sets its `aria-expanded` to true and shows its detail; a click on a second box closes the first; the Enter key does the same as a click.
- T-TOOL-010c (anywhere, page test): the address `/tools/advanced-troubleshooting#b2` opens the premise box.
- T-TOOL-010d (anywhere, page test): at 375 pixels wide, in both themes, the page shows the boxes and no invitation, and with each box open in turn its scroll width equals its client width.
- T-TOOL-010e (anywhere, page test): each of the fifteen box details shows its "From the talk" list, and the text of every note of the old walk appears on the page once its box is open.

