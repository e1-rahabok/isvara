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

- Given each kept tool of the tools index (R-TOOL-002 to R-TOOL-005), except the capacity planner, whose three buttons the author removed on 2026-12-09 (R-TOOL-015)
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
- And each step has the same parts, in this order: a title that is a question, a short guide that says what to do and why, and the inputs. No step has a "Takes from" line or a "Gives" line (the author's ruling of 2026-12-08)
- And the six boxes of the map have one height, and their text starts at the same top edge, whatever the length of a caption
- And the guide of step 1 says the average price is of a typical VM of 4 vCPU, 16 GB of RAM and about 500 GB of disk, plus 5 to 15% for services, taken from AWS, Azure and Google, and that these vendors price in a straight line with no discount for a larger or smaller size
- And every number the page computes shows its formula in words with the values filled in
- And a number that depends on an input shows, when the input changes, which numbers moved
- And the infographics of the workbook are drawings whose every figure is computed from the inputs on the page and none is typed: the capacity of a host, the VMs that fit, the flow of the budget of a host, the split of the cost, the price of a VM in each class, the two sides of the saving and the total bars
- And the saving is a result: no input holds a saving, and it may be negative and then reads "the private cloud costs more"
- And no word "example" follows a field, no cell reference of the workbook appears anywhere, and no sentence names the workbook
- And the page holds nothing from the Capacity Planning worksheet: no Agent E2 capacity row, no capacity planner module and no per-class overcommit of its own
- And every word a visitor reads comes from `build/website/wording/tool-tco-calculator.md` (R-WORDING-001)

Test scenarios:
- T-TOOL-011a (anywhere, page test): at 1,280 pixels the page has the map with six boxes and five arrows and shows one step at a time, in the order above, each with its inputs and with no "Takes from" or "Gives" line; the six boxes have one height and one top edge.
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

Design: `build/website/scripts/refresh-cloud-prices.mjs` reads the public price lists for a reference VM of 4 vCPU, 16 GB and 500 GB of disk, for one year paid in advance: AWS Price List bulk file (m7a.xlarge, gp3, US East), Azure Retail Prices API (D4s v6, Standard SSD E20, East US) and the Google Cloud Billing catalog (c4-standard-4, balanced disk, us-central1). Google's official interface needs a key, so the script reads a public copy of its catalog. It writes `site-logic/calculators/cloud-prices.json` with the date and the date of the next update. `.github/workflows/refresh-cloud-prices.yml` runs on the 1st of each month and opens a pull request; it runs only in e1-rahabok/isvara. The first next update is 1 January 2027. The page shows the date of the last update and of the next one, and the source of each price. The prices are the page's defaults; the visitor may replace them. The workbook's AWS price is the one-year all-upfront convertible price (US$1,393); the page reads the standard one-year all-upfront price, about 10% lower, because it is the plain commitment. Google bills its one-year commitment by the month; the page treats it as the year's price.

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

### R-TOOL-015 The capacity planner is a flow of six steps, drawn as pictures

Why: the planner showed eight panels of inputs and results with no order, then a flow of five steps that still read as text and numbers. The author found it confusing: too many words and numbers, too few pictures, and a flow that did not stand out. The workbook it follows tells the logic in its Read Me sheet: three levers (allocation, reservation, utilisation), each tested on CPU and memory, six numbers, and the host is full at the first to reach 100%. The page tells the same logic in the order a reader works, and draws it.

Source: SCOPE-9 (tools); PRINCIPLE-8 (desktop first); the author, 2026-12-08, in the project thread: "The capacity calculator is not user-friendly. It is hard to understand because there is no flow. Add a flow so the overall logic becomes clear. Use the Excel as a guide. Don't follow blindly and optimise for website" ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md), section The capacity planner gets a flow); the author, 2026-12-09, in the project thread, word for word in round 10, sections The capacity planner is redrawn as a graphical flow and The capacity planner gets a sixth step, the cluster; R-TOOL-002; R-TOOL-011 (the same ask for the TCO calculator); the author's workbook `Capacity Planning worksheet.xlsx` (`build/website/site-logic/calculators/workbooks/`), sheets Read Me, Capacity Provider and Capacity Consumer.

Milestone: M6.

Design: the maths of R-TOOL-002 does not change. Under the title the page shows a map of six boxes, each with a small picture, its step number, its name and one live figure. The six steps follow, in this order:

1. **Class of Service.** Gold, Silver and Bronze are defined here. One card for each class draws the VM (its vCPUs, the reserved share filled in) and, beside it, the ESXi host it implies (the vCPUs that share one thread, the memory overcommit as a bar stretched past the host). A Silver VM therefore shows the Silver overcommit at the host. Below the cards: the vCPU of the VM, the CPU overcommit and the memory overcommit of each class, and GB of memory for each vCPU; the reservation and expected peak of each class sit in a fold.
2. **ESXi host total physical capacity.** Four fields in two columns side by side: CPU (cores, threads per core with the default 2, speed with a note that it is the base nominal clock speed and that Turbo Boost and Hyper-Threading change the cycles available) and Memory. No picture and no lead sentence (author ruling, interview round 10).
3. **ESXi host usable capacity.** The hypervisor's share (threads, system reservation, memory) with bars of total against usable. A sentence under the title says what to set aside for hypervisors. The hypervisor fields are "Hypervisor CPU" (threads), "Hypervisor CPU" (GHz) and "Hypervisor Memory"; a buffer for the CPU and one for memory are cushions set in capacity planning, each a percentage of the total physical capacity, 0 by default; the CPU buffer applies to threads and to GHz. The first Hypervisor CPU field has no small text. The bars are three: CPU threads, CPU Compute Cycles (in GHz) and memory. Usable capacity is total physical capacity minus hypervisor minus buffer. Each bar is the total physical capacity from end to end, with three regions in three colours: hypervisor, usable, buffer (author ruling, interview round 10). Under each bar sit three numbers, one for each region, in the way of the model cards, and no single number stands at the top of the bar, because usable capacity is only the green part (author ruling, 2026-12-17). Then the three models side by side: allocation, reservation and utilisation. Each line of a model card is a bar that is the total of three regions, hypervisor, usable and buffer, with no empty part and the three numbers under it; in the allocation card the Gold CPU bar and the Gold memory bar have one equal length and Silver and Bronze follow in proportion to Gold of the same resource, each region stretched by the class's overcommit, so that with the catalog's defaults Bronze CPU is three times Gold CPU and Bronze memory 1.4 times Gold memory; the allocation card is grouped by class of service, each class with its CPU line and its memory line (author ruling, interview round 10). The allocation model is drawn once for each class, stretched by that class's overcommit from step 1; the other two are drawn once, at the host's own capacity.
4. **Consumption modelling.** The number of VMs of each class, in cards no wider than the model cards under them, each of two lines: the picture of the class, its name and a count field of three digits on the first, and the share of the mix on the second, in the page's own font, dark and bold enough to read (author ruling, 2026-12-17), with the three example mixes (mostly Gold, mostly Silver, mostly Bronze) as buttons that fill the counts, which the reader then edits. A long bar titled "Total number of VMs" shows the mix and the total (author ruling, interview round 10). The three models again, with the planned consumption of each as a bar, the binding one marked.
5. **Summary.** The number of VMs that fit on one host, the limit that binds, the host bar split by class, and the verdict.
6. **Cluster.** Hosts in the cluster and hosts kept for HA (the author's ruling of 2026-12-09: they are about the cluster, not a host). Drawn as a sum: the capacity pillar (the hosts that run VMs, in blue) plus the availability pillar (the hosts kept for HA, dashed, in violet) is the cluster, with the number of VMs it holds. Steps 1 to 5 are for one host; the hosts of step 6 multiply the exact fit of step 5 by the hosts that run VMs.

A last card, Reference, joins the sources of the numbers and the Book chapters. The page has no trail above the title and no sentence under it; the title, "How many VMs can fit on a host?", runs on one line across the page. It shows no "Takes from" or "Gives" line, no card for one class alone, no Reset button, and no Ask, Copy as Markdown or Print report button (the author's ruling of 2026-12-09 overrides R-TOOL-009 for this page). Gold, Silver and Bronze wear the colours of the metals in the light and the dark theme. A page of text is cut to what the reader needs: no sentence the picture already says.

The page departs from the workbook on purpose: the workbook has three fixed scenario tables, one below the other, and the page has one mix that the reader edits, with the three scenarios as starting points; the workbook's Cost Comparison sheet is the TCO calculator's (R-TOOL-011).

- Given the page
- When a reader opens it at 1,280 pixels
- Then the title stands on one line, and a map of six boxes joined by arrows stands under it, each box with a picture, its step number, its name and a figure, and a box scrolls to its step
- And the six steps follow in the order above on a desktop, the cluster is the last, and every word comes from `build/website/wording/tool-capacity-planner.md` (R-WORDING-001)
- And step 1 shows three cards in gold, silver and bronze, each with a VM and a host, and a change of the Silver CPU overcommit changes the Silver card and the allocation model of step 3
- And step 3 shows the three models side by side
- And the three example mixes set the counts of step 4 to the workbook's: Gold 6, Silver 4, Bronze 2; Gold 2, Silver 18, Bronze 3; Gold 1, Silver 5, Bronze 33; the counts can be edited after
- And below 900 pixels wide the map is one column of boxes with a down arrow between them, and the page has no sideways scroll; at 375 pixels the planner is still the notice that it is best on a desktop, as for the other tools (PRINCIPLE-8)

Test scenarios:
- T-TOOL-015a (anywhere, page test in `qa/test-capacity-page.mjs`): at 1,280 and 800 pixels, in both themes, the page has the map with six boxes and six steps in order; none of the removed items shows (Takes from, Gives, the card for one class, Reset, Ask, Copy as Markdown, Print report, the two cards that Reference replaces).
  - Why: the flow and the cut are the author's ask.
- T-TOOL-015b (anywhere, page test): the three class cards each hold a VM and a host; step 3 shows the three models side by side at 1,280 pixels; a change of the Silver CPU overcommit changes the allocation model and the Silver card.
  - Why: a class of service must be seen to reach both the VM and the host.
- T-TOOL-015c (anywhere, page test): selecting "Mostly Silver" sets the three counts to 2, 18 and 3; a count can then be edited and the summary follows; the box of step 5 and the summary show the same number of VMs; changing the host's memory changes the box of step 2.
  - Why: the steps feed each other on the page, and the examples are starting points.
- T-TOOL-015d (anywhere, manual by QA): QA, as a VMware administrator, follows the answer back to the host with no help but the page, at 1,280 and 800 pixels, in the light and dark themes, and reads every sentence for words a model would write.
  - Why: "is the logic clear" and "does it read like a person" are judgements a script cannot make.
- T-TOOL-015e (anywhere, page test): the three class colours are set, gold and bronze warm and silver grey, in both themes.
  - Why: the author asked for the colours of the metals.
- T-TOOL-015f (anywhere, page test): the title reads "How many VMs can fit on a host?", on one line, with no trail above it.
  - Why: the author asked for a title across the screen.
- T-TOOL-015h (anywhere, page test): step 2 is titled "ESXi host total physical capacity", holds the four fields in order (cores, threads per core, speed, memory), has no drawing and no lead sentence, shows the clock note under the speed, and defaults the threads to 2; setting the threads to 1 changes the box of step 3.
- T-TOOL-015i (anywhere, page test): step 3 shows its sentence, the three hypervisor fields and the two buffer fields, with the old labels gone; its bars run hypervisor, usable, buffer from the left; three bars are drawn, the second in GHz; the buffer is in percent and a buffer of 10 percent lowers the usable threads.
- T-TOOL-015j (anywhere, page test): the map of six steps has no heading and no "Step n" line, keeps its six icons, names step 2 "ESXi Total Capacity" and step 3 "ESXi Usable Capacity", and draws large, bold arrows; step 2 has a CPU column and a memory column side by side.
- T-TOOL-015k (anywhere, page test): the allocation card holds six lines grouped Gold, Silver, Bronze, each class with a CPU line and a memory line; the reservation and utilisation cards hold two lines each; every line has a bar with hypervisor, usable and buffer regions and three numbers; the bar of the reservation card fills its width; Bronze CPU is three times as long as Gold CPU and Bronze memory 1.4 times as long as Gold memory.
- T-TOOL-015l (anywhere, page test): step 4 titles its long bar "Total number of VMs" and shows the total, which equals the three counts; at 1,280 pixels and wider the Gold, Silver and Bronze cards are no wider than the model cards under them, by at most 2 pixels, and at least four fifths as wide (the author asked for wider cards on 2026-12-17: "Make the card wider is needed as there is space to lengthen").
- T-TOOL-015m (anywhere, page test): in the allocation card the Gold CPU bar and the Gold memory bar have one equal length; Silver is 2 times Gold CPU and 1.2 times Gold memory.
- T-TOOL-015g (anywhere, page test): the hosts in the cluster and the hosts kept for HA are fields of step 6 and not of step 2; step 6 draws capacity, availability and the cluster, the two pillars in two colours; five hosts with one kept for HA draw four filled and one dashed host; the summary of one host does not move with the hosts, and the cluster holds four times the exact fit of one host.
  - Why: the author ruled that these two rows are about the cluster, and that the cluster adds availability to capacity.
