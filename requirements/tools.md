# Requirements: tools on isvara.io

Which tools stay, change or go, and how each is tested. A tool stays only where Agent E2 holds its knowledge ([DESIGN-2](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md); [SCOPE-9](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md)); the choices are in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), section Tools. Every requirement here belongs to milestone M6 in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md), with [R-CONTENT-001](content.md#r-content-001-isvaraios-numbers-are-generated-from-agent-e2s-catalog). IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md); tests named "page test" are Playwright tests in `tests/`, to write.

### R-TOOL-001 The dropped tools are gone

Why: a tool without Agent E2's knowledge behind it holds numbers of its own that drift (DESIGN-2).

Source: SCOPE-9 (dropped: the Operations Score, the SLA builder, the self-assessment; the cost calculator came back on the author's word of 2026-12-06, R-TOOL-011); Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), which the author reviews before M4 (Q-WS-41) for Cluster KPI and Maturity.

- Given the Operations Score, the SLA builder, Cluster KPI, Maturity and the self-assessment
- When the site is built
- Then their pages, their code and their entries in the tools index, the sitemap and `llms.txt` are gone, after R-TOOL-006 has removed the health check's use of their modules (`build/website/site-logic/calculators/opsScore.ts`, `build/website/site-logic/calculators/clusterKpi.ts`)
- And the MCP tool `ops_score`, the Ask screen's score pill and the home page's door to the score go with them, after release 1.0 for the first two (the author, 2026-12-02: content first), so no code imports `build/website/site-logic/calculators/opsScore.ts`
- And each old address redirects permanently to `/tools`

Test scenarios:
- T-TOOL-001b (anywhere, automated by the build; deferred to after release 1.0, when R-TOOL-006 removes the health check's use of the two modules; until then the two modules stay, and the MCP tool `ops_score` and the Ask screen's score pill stay with them): no file imports `build/website/site-logic/calculators/opsScore.ts` or `build/website/site-logic/calculators/clusterKpi.ts`, and they no longer exist; the MCP tool list has no `ops_score`.
- T-TOOL-001a (anywhere, page test): each of `/tools/ops-score`, `/tools/sla-builder`, `/tools/cluster-kpi`, `/tools/maturity`, `/assess` and `/result` lands on `/tools` with a 308; the tools index lists none of them.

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

### R-TOOL-011 The TCO calculator is a flow of six steps that follows the author's one workbook

Why: the calculator mixed two workbooks, the Cost and Price calculator and the Capacity Planning worksheet, so it differed from the workbook the author wrote and it confused the reader. An administrator who must defend a cost figure to a finance team needs each number, the numbers it was made from and the arithmetic between them, in the order of one method.

Source: SCOPE-9; the author, 2026-12-06 ([round 8](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-8.md)); the author, 2026-12-08, word for word in [round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md), section The TCO calculator follows one workbook, with live infographics and monthly cloud prices; the author's workbook `Cost and Price calculator.xlsx` (`build/website/site-logic/calculators/workbooks/`), the only source of the method, the figures and the defaults.

Milestone: M6.

Design: the address is `/tools/tco-calculator`; `/tools/cost-calculator` redirects to it with a 308. The page says once what TCO stands for: total cost of ownership. One step shows at a time, with Back and Next, and a map of the six steps stays at the top. The method is the workbook's: one standard VM priced at the public cloud, one host, the VMs that fit on it, the budget of a host, the cost of a host split into CPU, memory and disk, the price of a VM in Gold, Silver and Bronze, and the saving for the estate.

1. **What the public cloud charges.** The price of the reference VM (4 vCPU, 16 GB, 0.5 TB of disk) at three providers, the extras and the service plan of each, and the standard VM of the private cloud.
2. **How much of one host you can sell.** Cores, memory, memory tiering, the hypervisor's own threads and memory, HA and buffer.
3. **How many standard VMs fit on one host.** The overcommit ratio; the CPU limit and the memory limit; the one that decides.
4. **How much one host can cost over the years.** Years, other costs, discount, the saving target, the licence, then server, network, admin, support and facility, and the balance.
5. **What one VM costs, and what it should sell for.** The cost of a CPU thread, a GB of memory and a TB of disk, and the price of a VM in each class.
6. **What you save.** The number of VMs, the hosts, the public and the private cost, and the saving.

Choices that depart from the workbook, recorded on QA's finding:
- The workbook budgets a host with the CPU-only count of VMs and holds memory tiering at 2 whatever the input. The page budgets with the smaller of the CPU count and the memory count, and uses the tiering input. The two agree when CPU limits the host; they differ when memory does, and then the page is the safer reading.
- The workbook's Google VMware Engine screenshot has no price list a program can read without a key. It is dropped.
- The workbook's cost defaults (server, network, admin, support, facility) are fixed figures of a quote. They do not follow the monthly prices, so with the live prices the first view of step 4 may show a balance other than zero, and the page says so beside the balance. With the workbook's own prices the balance is US$4,000.
- The domain figures (12 hypervisor threads, 64 GB, overcommit, 10% HA, 15% buffer) are the workbook's by the author's ruling, not Agent E2's.

- Given the page
- When a visitor reads it from the top
- Then the map shows six boxes joined by arrows, each with its headline number once the step has one, and a box opens its step
- And each step has the same parts, in this order: a title that is a question, a short guide that says what to do and why, "Takes from" (the numbers of earlier steps that it uses, as links that highlight each number), the inputs, and "Gives"
- And every number the page computes shows its formula in words with the values filled in
- And a number that depends on an input shows, when the input changes, which numbers moved
- And the infographics of the workbook are drawings whose every figure is computed from the inputs on the page and none is typed: the capacity of a host, the VMs that fit, the flow of the budget of a host, the split of the cost, the price of a VM in each class, the two sides of the saving and the total bars
- And the saving is a result: no input holds a saving, and it may be negative and then reads "the private cloud costs more"
- And no word "example" follows a field, no cell reference of the workbook appears anywhere, and no sentence names the workbook
- And the page holds nothing from the Capacity Planning worksheet: no Agent E2 capacity row, no capacity planner module and no per-class overcommit of its own
- And every word a visitor reads comes from `build/website/wording/tool-tco-calculator.md` (R-WORDING-001)

Test scenarios:
- T-TOOL-011a (anywhere, page test): at 1,280 pixels the page has the map with six boxes and five arrows and shows one step at a time, in the order above, each with "Takes from", inputs and "Gives"; the first step takes nothing.
  - Why: the flow is the author's ask.
- T-TOOL-011b (anywhere, page test): a change of the number of cores in step 2 changes the VMs per host, the hosts and the saving, and the changed numbers carry the mark; a drawing's figure changes with it.
  - Why: this proves that the steps feed each other and that the drawings are alive.
- T-TOOL-011c (anywhere, `npm run test:tco`): for every number the module returns, its formula entry exists and its placeholders match its values; a planted change of one input changes the formula text.
  - Why: a formula shown with stale values is worse than none.
- T-TOOL-011d (anywhere, manual by QA): QA, as a VMware administrator, reproduces the workbook's figures on the page from the workbook's own prices (44 VMs for each host, US$169,000 to invest in a host, 23 hosts, US$758,000 saved a year) and follows one number from the result back to the first step.
  - Why: "can the administrator see how the numbers connect" is a judgement a script cannot make.
- T-TOOL-011e (anywhere, `npm run test:tco`): no input of the module is named saving, and a fixture with a host too small for the VM is a problem and not a number.
  - Why: the old tool's circular saving must not return.
- T-TOOL-011f (anywhere, page test and `node qa/test-dropped-tools.mjs`): `/tools` lists the card; `/tools/tco-calculator` answers 200; `/tools/cost-calculator` answers 308 to it; the sitemap and `llms.txt` hold it.
  - Why: the old redirect and the dropped-tools test are the two places that would keep the page out.
- T-TOOL-011g (anywhere, page test): the Tools page lists the six tools by address, and its heading and description hold no number word and no filler.

### R-TOOL-012 The public cloud prices come from the providers' price lists and are renewed each month

Why: the workbook held a screenshot of public cloud prices, which goes stale and cannot be checked. A price with no source and no date reads as a fact.

Source: SCOPE-9; the author, 2026-12-08: "The excel has screenshot of public cloud price. Replace them with API call. Update the number once a month, at the start of the month. So next update is 1 Jan 2027. Add the date last update in the calculator." (round 10).

Milestone: M6.

Design: `build/website/scripts/refresh-cloud-prices.mjs` reads the public price lists for a reference VM of 4 vCPU, 16 GB and 500 GB of disk, for one year paid in advance: AWS Price List bulk file (m7a.xlarge, gp3, US East), Azure Retail Prices API (D4s v6, Standard SSD E20, East US) and the Google Cloud Billing catalog (c4-standard-4, balanced disk, us-central1). Google's official interface needs a key, so the script reads a public copy of its catalog. It writes `site-logic/calculators/cloud-prices.json` with the date and the date of the next update. A scheduled task of Claude (a fresh session on the 1st of each month, 05:17 UTC) runs the script in e1-rahabok/isvara and opens one pull request with the new file; no GitHub Actions workflow does this, because the author does not want to pay for Actions minutes (author, 2026-12-08, see the TCO calculator ruling in the workspace's author input). The task's instructions are the steps under "Monthly run" below. The first next update is 1 January 2027. The page shows the date of the last update and of the next one, and the source of each price. The prices are the page's defaults; the visitor may replace them. The workbook's AWS price is the one-year all-upfront convertible price (US$1,393); the page reads the standard one-year all-upfront price, about 10% lower, because it is the plain commitment. Google bills its one-year commitment by the month; the page treats it as the year's price.

- Given the page
- When it shows the public cloud prices
- Then each provider's price shows its machine, its disk and its source, and the page shows the date of the last update and of the next
- And the script refuses a result with a missing or a zero price, so a bad run changes no file

Test scenarios:
- T-TOOL-012a (anywhere, `npm run test:cloud-prices`): the script's self-test passes: each provider's row is picked right, a multi-AZ disk row is skipped and a bad file is refused.
  - Why: a wrong row gives a wrong price with no sign.
- T-TOOL-012b (anywhere, `npm run test:tco`): the file holds a date, a next date on the first of a later month, and for each provider a price, a disk price and a source.
  - Why: the page's dates come from this file.
- T-TOOL-012c (anywhere, manual by QA): QA runs the script, and compares each price with the provider's own price page.
  - Why: this is the check of the fact.
- T-TOOL-012d (anywhere, manual by QA): no file under `.github/workflows/` names `refresh-cloud-prices`, and the list of Claude's scheduled tasks holds one monthly task for this run, next run 2027-01-01.
  - Why: the monthly refresh must not cost Actions minutes, and it must still be scheduled.

Monthly run (steps of the scheduled task):
1. Check out `main` of e1-rahabok/isvara; from `build/website/` run `npm ci` and `node scripts/refresh-cloud-prices.mjs`.
2. If the script fails, or `site-logic/calculators/cloud-prices.json` is unchanged, stop and open nothing; the page keeps the last good file and its date.
3. Run `npm run test:cloud-prices` and `npm run test:tco`.
4. Open one branch `refresh-cloud-prices-<YYYYMM>` and one pull request titled "Refresh the public cloud prices of the TCO calculator", with the line `Roadmap: none, monthly refresh of cloud prices` and the changed prices. Merge it when its checks pass.

### R-TOOL-013 The page has no file upload; the administrator replaces the defaults

Why: the RVTools reading was wrong for this calculator. Its defaults are the workbook's, and the administrator replaces them by hand.

Source: SCOPE-9; the author, 2026-12-08: "It should not have file upload. The RVTools is completely wrong. Remove it. VMware Admin has to replace the default values manually." (round 10).

Milestone: M6.

- Given the page
- When a visitor wants their own numbers
- Then they type them; the page has no file input, no drop zone and no reader of an inventory
- And a button resets every input to its default

Test scenarios:
- T-TOOL-013a (anywhere, `npm run test:tco`): the page and the module hold no file input, no drop zone and no reader of an inventory.
  - Why: the removal must hold.
- T-TOOL-013b (anywhere, page test): the page has no file input, and Reset restores the defaults.

### R-TOOL-014 The page names what the comparison leaves out and keeps the tools' exports

Why: a reader trusts the saving more when the page says what it leaves out.

Source: SCOPE-9; the workbook's sheet Approach; R-TOOL-009; R-SITE-018.

Milestone: M6.

- Given step 6
- When the visitor has valid inputs
- Then the saving is shown for the whole period and for a year, in money and as a percentage of the public cloud cost, as a difference between two estimates and no cash
- And a list says what the comparison leaves out: Kubernetes, Guest OS, security and the like, which the private cloud price includes; network egress; disaster recovery; the flexibility of the public cloud
- And the page offers "Copy as Markdown", a print report and "Ask about this result" (R-TOOL-009), and the line of R-SITE-018 where it gives a verdict
- And the page cites the Book's section and the capacity planner as links

Test scenarios:
- T-TOOL-014a (anywhere, `npm run test:tco`): with the workbook's prices the saving is US$758,000 a year; with the public price set below the private cost the saving is negative.
  - Why: the saving is a result and can fail.
- T-TOOL-014b (anywhere, page test): the list of what the comparison leaves out holds four items; "Copy as Markdown" puts the six steps' headline numbers on the clipboard; the sources are links.
  - Why: R-TOOL-009 for this tool.

### R-TOOL-015 The capacity planner is a flow of five steps that shows what feeds what

Why: the planner showed eight panels of inputs and results with no order. A reader could not tell which panel to fill first, which numbers came from which, or where the answer was made. The workbook it follows tells the logic in its Read Me sheet: three levers (allocation, reservation, utilisation), each tested on CPU and memory, six numbers, and the host is full at the first to reach 100%. The page now tells the same logic in the order a reader works.

Source: SCOPE-9 (tools); PRINCIPLE-8 (desktop first); the author, 2026-12-08, in the project thread: "The capacity calculator is not user-friendly. It is hard to understand because there is no flow. Add a flow so the overall logic becomes clear. Use the Excel as a guide. Don't follow blindly and optimise for website" ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md), section The capacity planner gets a flow); R-TOOL-002; R-TOOL-011 (the same ask for the TCO calculator); the author's workbook `Capacity Planning worksheet.xlsx` (`build/website/site-logic/calculators/workbooks/`), sheets Read Me, Capacity Provider and Capacity Consumer.

Milestone: M6.

Design: the maths of R-TOOL-002 does not change. The page gains a map of five steps at the top, and its panels are numbered in the order the workbook works, with the answer last:

1. **Host.** Cores, speed, memory and overheads of one host. Gives the usable threads, the max CPU reservation and the usable memory.
2. **VM size.** The GB of memory for each vCPU and the vCPU of each class. Takes the CPU speed from step 1. Gives the size of one VM in each class.
3. **Mix and rules.** The number of VMs, the overcommit, reservation and expected peak of each class. Takes the sizes of step 2. Starts from one of three example mixes, the workbook's three planning scenarios (mostly Gold, mostly Silver, mostly Bronze).
4. **Six limits.** The planned consumption of the allocation, reservation and utilisation models, each for CPU and memory. Takes the usable capacity of step 1 and the numbers of step 3.
5. **Result.** How many VMs fit, which limit binds, the verdict and the exports. Takes the six percentages of step 4.

The page departs from the workbook on purpose: the workbook has three fixed scenario tables, one below the other, and the page has one mix that the reader edits, with the three scenarios as starting points; the workbook's Cost Comparison sheet is the TCO calculator's (R-TOOL-011).

- Given the page
- When a reader opens it
- Then a map of five boxes joined by arrows stands under the title, each box with its step number, its name and a headline number, and a box scrolls to its step
- And a sentence above the map says the logic: three things decide how many VMs fit, each is tested on CPU and memory, six numbers, the host is full at the first to reach 100%
- And each step has the number and "of 5" above its title, a "Takes from" line and a "Gives" line, and the first step says it takes nothing
- And the steps follow the order above on a desktop and on a phone, and the answer is the last step
- And the three example mixes set the counts of step 3 to the workbook's: Gold 6, Silver 4, Bronze 2; Gold 2, Silver 18, Bronze 3; Gold 1, Silver 5, Bronze 33
- And below 900 pixels wide the map is one column of boxes with a down arrow between them, and the page has no sideways scroll; at 375 pixels the planner is still the notice that it is best on a desktop, as for the other tools (PRINCIPLE-8)
- And every word comes from `build/website/wording/tool-capacity-planner.md` (R-WORDING-001)

Test scenarios:
- T-TOOL-015a (anywhere, page test, to write): the page at 1,280 pixels has the map with five boxes, and five steps in order, each with a "Takes from" and a "Gives" line; the first step's "Takes from" says it takes nothing.
  - Why: the flow is the author's ask.
- T-TOOL-015b (anywhere, page test, to write): selecting "Mostly Silver" sets the three counts to 2, 18 and 3, and the box of step 5 and the answer at the top show the same number of VMs; changing the hosts' memory changes the box of step 1 and the box of step 5.
  - Why: the steps feed each other on the page.
- T-TOOL-015c (anywhere, manual by QA): QA, as a VMware administrator, follows the answer back to the host with no help but the page, at 1,280 and 800 pixels, in the light and dark themes.
  - Why: "is the logic clear" is a judgement a script cannot make.
