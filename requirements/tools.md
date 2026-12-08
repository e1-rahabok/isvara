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

### R-TOOL-011 The TCO calculator is a flow of six steps that shows how its numbers connect

Why: the old calculator was one page of inputs and results. The saving was typed in as an input and reported back as a result, so the page proved nothing, and a reader could not tell which number came from which. An administrator who must defend a cost figure to a finance team needs to see each number, the numbers it was made from, and the arithmetic between them.

Source: SCOPE-9 (revised on the author's word); the author, 2026-12-06: "https://isvara-next.vercel.app/tools is missing the Cost and Price calculator. Add it back. The current tool is confusing, not user friendly. It should use a flow to guide, so the widgets are related. VMware Admin must be able to see how the numbers are connected." ([round 8](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-8.md), section The TCO calculator comes back, as a guided flow); the architect's review of the old tool, section 9 of [tools-review.md](tools-review.md); the author's workbook `Cost and Price calculator.xlsx` (`build/website/site-logic/calculators/workbooks/`), which is the source of the method.

Milestone: M6.

Design: the author named the tool the TCO calculator on 2026-12-06 ("the TCO calculator card, which is a renamed cost and price"), so its address is `/tools/tco-calculator`, and the old address `/tools/cost-calculator` redirects to it with a 308, so old links keep working. The page says once what TCO stands for: total cost of ownership. It is one column of six steps, read from the top, and a map of the six steps stays at the top of the page.

1. **Your VMs.** How many VMs, how they split across Gold, Silver and Bronze, and the size of the standard VM (vCPU, memory, disk). Optional: start from an RVTools export (R-TOOL-013).
2. **VMs per host.** The host (cores, speed, memory, sockets, hosts per cluster, spare hosts for HA). The capacity planner's module (R-TOOL-002) gives how many VMs of each class fit on one host and which of its six limits binds.
3. **Cost of one host.** The host's cost over the years you set: licence, hardware, network, staff, support and install, data centre.
4. **Cost of one VM.** The cost of one VM a year in each class, and Agent E2's price guideline beside it.
5. **Your private cloud.** Hosts to buy, and the total cost over the period.
6. **Public cloud, and the saving.** The public cloud price of the same VM, the saving or the extra cost, shown as a range, and what the comparison leaves out.

- Given the page
- When a visitor reads it from the top
- Then the map shows the six steps as boxes joined by arrows, each box with its headline number once the step has one, and a box scrolls to its step
- And each step has the same four parts, in this order: a question as its title, "Takes from" (the numbers from earlier steps that it uses, each a link that highlights that number in its own step), the inputs of the step, and "Gives" (the number or numbers it hands to the next step, named)
- And every number the page computes shows its formula in words with the values filled in, for example "51 VMs per host = the memory limit, 704 GB usable ÷ 13.6 GB per VM, rounded down", so the visitor can check it by hand
- And a number that depends on an input shows, when the visitor changes that input, which numbers moved: they flash once, and the map shows an arrow to the last step that changed
- And an input shows where its value comes from and who must supply it: "from your server quote", "from your finance team", "from Agent E2's capacity rows", "example, replace it"
- And the saving is a result: no input of the page holds a saving or a target saving, and the result may be negative and then reads "the private cloud costs more"
- And each step can be opened or closed, and all six are open on first load at desktop width
- And the tools index lists the calculator as a card after the capacity planner, in the group that holds the planner and the failover capacity, now named "Capacity, cost and failover", with the line "What a VM costs in each class of service, and how it compares with the public cloud, step by step." and the action "Follow the flow"; the card, the list's structured data, the sitemap, `llms.txt` and the downloads list name it, and `/tools/cost-calculator` redirects permanently to `/tools/tco-calculator`
- And the Tools page lists the six tools, including the TCO calculator; its heading and its description are plain and carry no count and no phrase that sorts the tools (R-WS-049; E1's request of 2026-12-07 for plain, short page text)
- And every word a visitor reads on the page comes from `build/website/wording/tool-tco-calculator.md`, which the build creates from the draft in [design/wording-drafts](../design/wording-drafts/tool-tco-calculator.md) (R-WORDING-001); the draft's example prices are marked as examples in its entries

Test scenarios:
- T-TOOL-011a (anywhere, page test, to write): the page at 1,280 pixels has the map with six boxes and five arrows, and six steps in the order above; each step has "Takes from", inputs and "Gives"; the first step's "Takes from" says it takes nothing.
  - Why: the flow is the author's ask; a page of loose widgets fails it.
- T-TOOL-011b (anywhere, page test, to write): changing the number of hosts kept for HA in step 2 changes the hosts to buy in step 5 and the total in step 6, and the changed numbers carry the mark; a "Takes from" link scrolls to and highlights its source number.
  - Why: this proves that the steps feed each other on the page, and not by a copy.
- T-TOOL-011f (anywhere, page test and `node qa/test-dropped-tools.mjs`, changed so that its list of dropped addresses no longer holds this one): `/tools` lists the card and links to `/tools/tco-calculator`; that address answers 200 with the page; `/tools/cost-calculator` answers 308 to it; the sitemap, `llms.txt` and the tools index's structured data hold it.
  - Why: the old redirect and the dropped-tools test are the two places that would keep the page out.
- T-TOOL-011g (anywhere, page test, `qa/test-tco-page.mjs` check D6): the Tools page lists the six tools by their addresses `/tools/advanced-troubleshooting`, `/tools/capacity-planner`, `/tools/dashboard-blueprint`, `/tools/failover-capacity`, `/tools/super-metric` and `/tools/tco-calculator`, counting a link only when it points to one of those six tool pages, so a script path under `/tools/` is not counted; the heading and the description hold no number word (one, two, three, four, five, six and the digits) and none of the phrases "interactive", "for private cloud operations" and "private-cloud tools".

- T-TOOL-011c (anywhere, automated by a unit test of the module, to write): for every number the module returns, its formula text holds each of its inputs' values; a planted change of one input changes the text.
  - Why: a formula shown with stale values is worse than none.
- T-TOOL-011d (anywhere, manual by QA): QA, as a VMware administrator, follows one number from the result back to the first step with no help but the page, and writes the chain down; QA recalculates the total by hand from the page's own formulas and gets the page's figure.
  - Why: "can the administrator see how the numbers connect" is a judgement a script cannot make.
- T-TOOL-011e (anywhere, unit test, to write): no input of the module is named saving or target, and a fixture whose private cost is above the public cost gives a negative saving and the sentence "the private cloud costs more".
  - Why: the old tool's circular saving must not return.

### R-TOOL-012 Each number comes from Agent E2's rows, from a labelled input or from arithmetic

Why: a number of the tool's own drifts from the knowledge (DESIGN-2), and a price with no source reads as a fact. The old calculator held three bare public cloud prices with no date, and a hypervisor of 12 threads where Agent E2 says 14.

Source: R-CONTENT-001; DESIGN-2; the architect's review, section 9 of [tools-review.md](tools-review.md): "Its host model must be Agent E2's: 14 hypervisor threads, not 12; DRAM only, not memory doubled by tiering; per-class overcommit, not one 2 to 1."

Milestone: M6.

Design: three kinds of number, and the page marks which kind each one is. Agent E2's rows are read from the export at the pinned commit (R-CONTENT-001). The page names the rows it needs, and agent-e2 adds the rows it lacks (R-E2-037 in agent-e2's [knowledge-export.md](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/knowledge-export.md)): the planning rows the capacity planner reads, the price of each class relative to Gold (1.00, 0.50, 0.33) and the licence minimum of 16 cores for each CPU. An input holds a number the visitor knows and the page does not: a price, a quote, a salary. Its default is an example, shown in a lighter style with the word "example" beside it and a line that names its source: the author's workbook. An arithmetic number is computed from the others and is never typed.

The example defaults, from the workbook, are: 1,000 VMs, all Silver; a standard VM of 4 vCPU, 16 GB and 0.5 TB; a host of 64 cores in 2 sockets at 2.5 GHz with 768 GB (the capacity planner's own example host); 10 hosts in a cluster with 1 spare; 5 years; a paid licence of US$250 for a core for a year; hardware US$40,000 and network US$15,000 for a host; staff US$3,000 and data centre US$2,000 for a host for a year; support and install US$5,000 for a host; a public cloud VM of US$2,009 a year, extras of 10% and a commitment discount of 30.5%. The workbook lists the staff and data centre figures as US$15,000 and US$10,000 for a host over 5 years; the page shows them for a year, so that a change of the period scales them.

- Given the page
- When a number is shown
- Then each ratio, overhead, limit, class price step and licence minimum comes from a row of the export, with its row named in the step's "Where this comes from" line, and the module holds no such value of its own
- And the hypervisor share is the catalog's 14 threads and 64 GB, memory is DRAM only, and each class has its own overcommit
- And each input with a default carries the word "example" and its source, and no input carries a default without one
- And a licence line counts cores as the number of sockets times the larger of the cores in a socket and the licence minimum, and says so
- And no price, rate or licence figure is typed in the code or the wording of the page, apart from the example defaults, which sit in one file of the calculators folder with their source named beside each
- And beside the worked example the page says that it differs from the author's workbook, and where: the workbook's remaining balance, its 12 hypervisor threads, its memory tiering, and the VMs for each host that follow
- And the public cloud price is a figure for one standard VM for a year, with a line for the provider, the region and the date that the visitor can fill in, empty by default; the example is the workbook's average of AWS, Azure and GCP for a one-year commitment (sheet Public Cloud), and the workbook records no region and no date, which the page says

Test scenarios:
- T-TOOL-012a (anywhere, automated by a unit test of the module, to write): with a fixture catalog whose hypervisor threads change to 12, the VMs per host change; the module has no ratio, no overhead and no class price of its own; every catalog row it reads exists in the export.
  - Why: the same test as the planner's (T-TOOL-002a), so the two tools cannot disagree again.
- T-TOOL-012b (anywhere, automated by a unit test, to write): the example defaults file names a source for each value; a planted default with no source fails; the build fails when the page shows a default with no "example" mark.
  - Why: a price with no label reads as a fact.
- T-TOOL-012c (anywhere, unit test, to write): 64 cores in 2 sockets are 64 licensed cores; 8 cores in 1 socket are 16 licensed cores.
  - Why: the licence rule of Agent E2's host specification file; it is the one rule that moves the licence cost for a small host.
- T-TOOL-012d (anywhere, manual by QA): QA finds each Agent E2 row behind a number in the export, and each example default in the workbook; QA records one row for each VMware fact the page states (rule 3 of the method).
  - Why: this is the check of the fact, row by row.

### R-TOOL-013 A visitor can start from an RVTools export, read in the browser

Why: an administrator knows the estate better than any default. The health check already reads RVTools exports in the browser (R-TOOL-008), so the same drop saves typing the first two steps and sends nothing anywhere.

Source: the author's ask of 2026-12-06 (the flow starts from the administrator's own numbers); PRINCIPLE-3 (the customer's data stays with the customer); R-TOOL-008.

Milestone: M6.

- Given step 1 and an RVTools export (`.xlsx`, `.xls` or `.csv`, as R-TOOL-008 accepts)
- When a visitor drops it on step 1
- Then the page reads it in the browser with the health check's reader and uploads nothing
- And the powered-on VMs that are not templates give the number of VMs, the average vCPU, memory and provisioned disk for the standard VM, and the split by class where a cluster name holds Gold, Silver or Bronze (as the health check reads it), with the rest counted in the class the visitor picks, Silver by default
- And the most common host of the hosts sheet gives the cores, the cores in a socket and the memory of step 2's host as defaults, and the speed stays the example's, because the export holds none
- And each value filled this way carries the mark "read from your export" in place of "example", and the visitor can change it
- And no name from the export is shown or kept; only the counts and averages reach the page and the address
- And the page works as well with no export

Test scenarios:
- T-TOOL-013a (anywhere, automated by `npm run test:rvtools`, extended, to write): the sample export gives the powered-on VM count, the three averages, the class split and the common host; a template and a powered-off VM are not counted; a VM in a cluster named "silver-02" is counted as Silver.
  - Why: the reader is shared with the health check, so the two cannot count differently.
- T-TOOL-013b (anywhere, page test, to write): with the network blocked after load, dropping the fixture file fills step 1 and step 2 and no request carries its content; the address holds no VM name.
  - Why: the same promise as R-TOOL-008.

### R-TOOL-014 The result is a range, says what it leaves out, and keeps the tools' exports

Why: one saving percentage reads as a promise. The inputs that move the answer most are the ones the page cannot know, and a reader trusts the rest more when the page says what the comparison leaves out.

Source: SCOPE-9; the architect's review, section 9 of [tools-review.md](tools-review.md): "Inputs that change the answer most (VMs per host, years, staff) are shown with a range", "Show what the comparison leaves out"; the workbook's sheets Approach, Savings and Total Budget (potential savings in place of ROI, per year, on the total); R-TOOL-009; R-SITE-018; Agent E2's `iaas-business.md` (customers usually aim at half the public cloud price: a target).

Milestone: M6.

- Given step 6
- When the visitor has valid inputs
- Then the saving is shown for the whole period and for a year, in money and as a percentage of the public cloud cost, with the word "potential": it is the difference between two estimates, which is no cash and no return on investment
- And beside it, a range: the saving with VMs per host 20% lower, private costs 20% higher and the public price 20% lower, and the saving with each moved the other way; the 20% is an input, and the page lists the three moved inputs
- And a line says that customers usually aim at half the public cloud price, from Agent E2, and shows that half as a mark on the saving's bar, not as an input
- And a table shows the saving of each class of service for one VM
- And a list "What this comparison leaves out" holds: the Guest OS, security software and applications, assumed the same on both sides; network egress; disaster recovery, which needs twice the resource on both sides; pay-per-use flexibility, because private cloud suits the steady part of a load; what a host is worth after the period; Kubernetes; memory tiering, which Agent E2 does not plan on; and the cost of the people between the two
- And the page offers "Copy as Markdown", a print report and "Ask about this result" (R-TOOL-009), and the line of R-SITE-018 where it gives a verdict
- And the page cites the Book's section "Is your IaaS cheaper than public cloud?" and the Agent E2 files it rests on, as links (R-TOOL-003)
- And, when a class costs more for a VM than the class above it, a line says so and why, for example "Bronze costs more per VM than Silver here: its expected peak use of 65% sets the limit before its overcommit does", with a link to the capacity planner

Test scenarios:
- T-TOOL-014a (anywhere, automated by a unit test, to write): with the example defaults, the saving over 5 years is positive and the range's low case is below the base case and the high case above it; with the public price set below the private cost, the saving is negative and the page's sentence says the private cloud costs more.
  - Why: the saving is a result and can fail.
- T-TOOL-014b (anywhere, page test, to write): the list of what the comparison leaves out holds the eight items; "Copy as Markdown" puts the six steps' headline numbers on the clipboard; the print report holds the title, the citations and the line of R-SITE-018.
  - Why: R-TOOL-009 for this tool.
- T-TOOL-014c (anywhere, manual by QA): QA works the example by hand from the page's formulas: 51 VMs for each Silver host, 20 hosts for the load, 3 clusters and 3 spare hosts, 23 hosts, a cost of US$165,000 for each host over 5 years; the total and the saving match the page. The figures are those of the defaults at the pinned commit and are recomputed when the catalog changes. The example departs from the workbook on purpose, and the page says so beside the example: the workbook's host costs US$169,000 over 5 years against the page's US$165,000, because the workbook keeps US$4,000 as a remaining balance and the page has no balance; its total for 23 hosts is US$3,887,000 against the page's US$3,795,000; the workbook plans 12 hypervisor threads, memory tiering and 44 VMs for each host, where Agent E2 says 14 threads, DRAM only and, with the class limits of its capacity rows, 51 VMs for a Silver host (R-TOOL-012).
  - Why: a worked example is the quickest proof that the arithmetic is the one described.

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
