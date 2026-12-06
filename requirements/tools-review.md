# Review of the 10 tools

Review of the 10 tools at [isvara.io/tools](https://isvara.io/tools). Section [Architect's own review](#architects-own-review) holds the architect's findings from the code, the Book, the Capacity Planning Excel and Agent E2's knowledge files, with where the architect agrees or disagrees with E1.

The requirements that now disagree with it are listed in the last section.

## Problems of the tools page

- The page shows the tools as 4 steps: Define good, Measure and operate, Plan and prove, Diagnose and prevent.
- A reader does not walk from step to step. A reader picks a tool when the need comes up.
- Change: list the tools by the question each one answers. No steps, no order.
- The tools are too small for a phone. A 16-inch screen is already tight.
- Change: each tool shows one thing at a time. A phone shows a summary and an explanation why larger screen is needed.

## Tools and SP5 parts

SP5 means Policy, Pillars, Process, People, Platform. The Book teaches it in Part 1.

| Tool | Verdict | SP5 part it belongs to |
|---|---|---|
| SLA Builder | Remove. Cover it in the SP5 Framework. | Policy (the SLA is a contract, not an operations metric) |
| Operations Maturity | Combine with the self-assessment at `/assess`. | Policy and People (where the team stands) |
| Operations Score | Remove as a tool. Reuse its 4 metrics on the SLA page. | Pillars (performance) |
| Cluster KPI | Rebuild as the generic KPI model plus its performance version. | Pillars (performance, risk, consumption) |
| Super Metric Builder | Keep and enhance. It is a tool only, with no reading material. | Platform (VCF Operations) |
| Dashboard Blueprint | Keep the idea. Rebuild on PCM. | Process (how the team reads the platform) |
| Capacity Planner | Replace with the new Excel model. | Pillars (capacity) |
| Failover Capacity | Keep as it is. | Pillars (availability) |
| Cost Calculator | Rebuild so it proves its numbers. | Policy (the business of IaaS) |
| Advanced Troubleshooting | Remove the slide mode. Rebuild for reading. | Process (troubleshooting) |

PCM means the Private Cloud Manager product of this project.

## 1. SLA Builder

- What it does: builds an SLA document. Tiers differ in price, overcommit and "nines". It uses one shared threshold. The 4 indicators are 5-minute per-VM averages.
- Remove it. An SLA is not something you build. It must come from the real architecture. A builder invites a promise the platform cannot keep. No customer is ready for it.
- Agent E2 already says the same. Its file `kpi-vs-sla.md` says: "The SLA is a business contract between two parties. It is not an operations metric." It also says the KPI is the leading indicator and the SLA is a lagging one.
- What changes:
  - Delete the builder and its page.
  - Cover the SLA in the SP5 Framework article, as a contract that follows the architecture.
  - Keep the visual. E1 finds it better than reading a document. Reuse the picture in the SP5 article, with no "build your SLA" button.
  - Use the 4 indicators of the Operations Score (see 3) as the example of an SLI, a measured indicator.
- Source: Book Part 1, chapters on the SP5 Framework and performance management. Agent E2: `sp5-framework/concepts/sla-metrics.md` and `sp5-framework/performance/kpi-vs-sla.md`.

## 2. Operations Maturity, and /assess

- What it does today: 15 questions across the 5 SP5 areas. It draws a radar and gives a stage: Complaint, KPI or SLA.
- Overlap: `/assess` asks 4 readings and 5 practice questions and gives a 4-band score. Both tools ask "how mature are you".
- E1's verdict: combine them and improve. Use "The Litmus Test" as the source.
- The Litmus Test (Part 1, Chapter 1, copy in the repository) asks six questions:
  1. Is your IaaS cheaper than public cloud?
  2. Do your customers blame your IaaS?
  3. Does troubleshooting mean all hands on deck?
  4. Does the Help Desk give a good first line of defence?
  5. Do you struggle with many over-provisioned VMs?
  6. Can you justify new infrastructure when utilization is not high?
- How to combine:
  - One page, one name: "Operations Maturity".
  - The Litmus Test questions come first. They are short and a CIO can answer them.
  - The 15 SP5 questions follow as the deeper round, for readers who want the radar.
  - `/assess` and `/result` redirect to this page.
  - The result is a stage and a radar. It shows no 0 to 100 score. A score of maturity is false precision.
  - Each answer links to the Book section behind it.
- Source: Book Part 1 Chapter 1, "The Litmus Test". Part 1 section on the maturity model.

## 3. Operations Score

- What it does: gives a 0 to 100 score from one of 4 metrics. The 4 are the SLIs.
- E1's verdict: amateurish. Operations is large. Four metrics are too few to score it.
- What changes:
  - Remove the tool.
  - Keep its 4 metrics as the SLI example on the SLA part of the SP5 article.
  - Do not call anything an "operations score".
- Note: the health check also scores contention with the same curve. That use is a separate question and is not decided here.

## 4. Cluster KPI

- What it does: scores signals in 4 bands. It weights them: green once, yellow twice, orange four times, red eight times. It has an override table for error packets.
- The title is wrong. The score is SLI, not KPI.
- KPI is uniquely implemented for VCF in the SP5 Framework. It has two parts.
  - Part A, modeling: a generic model or framework to turn many counters into one 0 to 100 number per object, with 4 color bands.
  - Part B, application: specific implementation of the model. Performance (%), Risk (%) and Consumption (%). Only Performance is called the KPI, as P stands for Performance. 
- What changes:
  - Split the page in two sections.
  - Section A explains the model in plain words, with a picture of counters rolling up into one number. It holds no cluster data.
  - Section B shows Performance (%) for a cluster. It shows Risk (%) and Consumption (%) as the two other uses of the same model. They are named, but only Performance is called the KPI.
  - Show the workings: each signal, its band, its weight and how they combine.
- Source: Book Part 1 on performance management. Agent E2: `sp5-framework/performance/performance-kpi-design.md`, `kpi-vs-sla.md`.

## 5. Super Metric Builder

- What it does: builds the formula text for a VCF Operations super metric. It offers a function, a metric key, a depth and a where-clause.
- Enhance it with the additional material. The topic is not in the Book, so the tool has no reading page. The tool is the only place it lives.
- What changes:
  - Because there is no article, the tool must teach on its own page: what a super metric is, depth versus breadth, and why a group average hides the worst VM.
  - Add worked examples, each with the formula and the reason.
  - Show the formula being built, step by step.
- Sources: the four articles E1 named, listed in the Architect's own review, section 5.
- Source today: the Super Metrics chapter of Part 4 (the code says it is the only place the Book shows the syntax). Agent E2 mentions super metrics in `vcf-operations-role.md` and `kpi-vs-sla.md`.

## 6. Dashboard Blueprint

- What it does: picks a persona and shows the dashboards, widgets, design rules, alerts and reports the guide sets for it.
- E1's verdict: the idea is good. The build is outdated.
- Problems:
  - It uses VCF Operations 9 widgets. PCM has richer widgets, a better UX and looks better.
  - The "Migration Team" persona does not exist. Migration is a project, not a team.
- What changes:
  - Show the dashboards as PCM draws them. Take the screens from PCM, not from VCF Operations.
  - Rename the persona to "Migration Project". Explain that there are three kinds:
    1. Public cloud to private cloud.
    2. Old platform to new platform. The existing dashboard covers this one.
    3. Nutanix to VMware.
  - Release 1.0 covers kind 2 only, the migration the Book describes (old platform to new platform). Kinds 1 and 3 come after release 1.0. Why: E1, 2026-11-30: "only the one that we have from the book is possible for Release 1.0".
  - Give each kind its own short description. The sign-off method and the VM Migration KPI belong to kind 2. The other two need their own dashboards or an honest "not covered yet".
- Source: Agent E2: `sp5-framework/outputs/dashboard-design.md`, `daily-health-check-dashboards.md`, `capacity-dashboards.md`.

## 7. Capacity Planner

- What it does today: spits out how many VMs fit on a host, on one long page.
- E1's verdict: replace it with the new Excel. The old one has calculation bugs. It also gives a number without showing how it came about.
- The new Excel is "Capacity Planning Stage.xlsx" in Agent E2's sources. It has three sheets: Read Me, Capacity Provider (the host) and Capacity Consumer (the VMs).
- The model in the Excel:
  - The question: how many VMs fit on one host, balancing cost and performance.
  - Three levers: Utilization, Allocation, Reservation.
  - Provider side: total capacity of the host, minus hypervisor overhead, gives usable capacity. CPU counts in threads. Hyper-Threading adds 1.25 times the cycles, not 2 times.
  - Consumer side: VM size per class (Gold, Silver, Bronze), then the three models turn a VM into CPU and memory demand.
  - Result: the answer is the lowest of 6 numbers (3 models times CPU and memory).
  - Check: three scenarios, mostly Gold, mostly Silver, mostly Bronze. Planned consumption should land between 90% and 110%.
- What the page must do:
  - Guide the architect through 4 steps: the host, the VM sizes, the VM mix, the answer. Not one page of inputs.
  - Draw the calculation flow. Each number is a box. Arrows show which numbers feed which. A click on a box shows the formula and its inputs.
  - Draw the "lowest of 6" as 6 bars with the smallest one marked, so the architect sees what limits the host.
  - Show the three scenarios side by side.
  - Every default cites the Agent E2 capacity file behind it.
- Bugs of the old planner: not listed here. They need a line by line comparison with the Excel, to be done when the page is built.
- Source: the Excel above. Agent E2: `sp5-framework/capacity/` (overcommit, class-of-service-planning, host-spec-from-class-of-service, vm-footprint-sizing).

## 8. Failover Capacity

- What it does: shows vSphere HA N+1 and N+2, the admission control reserve and the headroom after a failure.
- Only changes: the list of tools (see the top) and the phone layout.

## 9. Cost Calculator

- What it does: compares the cost of a private cloud and a public cloud.
- Not convincing. It does not prove its numbers. It reads like competitive marketing.
- What changes:
  - Draw the model like the capacity planner: each number a box, arrows to the result.
  - Every input says where it comes from and who must supply it.
  - Show the result as a range, not a single number.
  - Show what the comparison leaves out, so the reader can trust the rest.
- Link: the capacity planner's answer (VMs per host) feeds the cost per VM. This ties the two tools together and shows the interplay.
- Source: the cost sheet of the Excel workbooks. Part 1, Chapter 1: "Is your IaaS cheaper than public cloud?".

## 10. Advanced Troubleshooting

- What it does: a 10200 by 6600 pixel canvas of 15 cards and 25 beats. It follows a conference talk.
- Visually stunning but functionally useless. It mixes two uses in one UI, a presentation aid and a page to read alone. isvara.io is not slideware.
- What changes:
  - Drop the presentation mode: the camera, the beats, the orb.
  - Keep the content as a page to read. An integrated part of the book: the troubleshooting tree as a simple diagram, one card opened at a time, and links to the Book.
- Source: Part 3 and the troubleshooting sections of the Book, Agent E2 `concepts/monitoring-vs-troubleshooting.md`.

## Architect's own review

What was checked: the maths of each tool in its code, against the Book, the new Capacity Planning Excel and Agent E2's knowledge files and limits. Agent E2's knowledge base is the master; the Book's Markdown copy in the repository is an older edition. The Super Metric articles were not available.

### Status of each finding against Agent E2

Re-checked on 2026-11-30 against Agent E2's main branch, after E1 noted that Agent E2 holds the newest numbers. Every finding below is about isvara.io's tools. "Fixed in Agent E2" means Agent E2 already has the right model; isvara.io's tool still has the error, and the rebuild must read Agent E2 instead of keeping its own copy.

| Finding | Status |
|---|---|
| Capacity planner counts the hypervisor twice | Fixed in Agent E2 (its capacity calculator); still on isvara.io |
| Capacity planner uses one CPU utilization for every class | Fixed in Agent E2 (35%, 50%, 65% per class); still on isvara.io |
| Capacity planner tests one VM mix and gives a different headline | Fixed in Agent E2 (any class, any mix); still on isvara.io |
| Excel answer not rounded down; Read Me uses Silver only | Fixed in Agent E2 (25 VMs, 25.88 exact, for any class) |
| Bronze CPU overcommit 4 to 1 in two tools | Agent E2 says 3 to 1; still on isvara.io |
| Hypervisor 12 threads in the cost calculator, 14 in the planner | Agent E2 says 14; still on isvara.io |
| Cost calculator doubles memory by tiering | Agent E2 plans on DRAM only, no tiering; still on isvara.io |
| Cluster KPI: no disk latency, ballooning in performance, a vMotion signal, average for breadth, step weights | Agent E2 has the right model; still on isvara.io |
| Operations Score thresholds | Withdrawn: they are the Book's SLI thresholds |
| Super Metric Builder teaches the average for breadth | Agent E2 says 90th percentile; still on isvara.io |
| Failover Capacity names admission control for consumption | Agent E2 says admission control checks reservations, never usage; still on isvara.io |
| Cost calculator reports its savings target as a saving | Still true; Agent E2 calls 50% a target |
| SLA Builder sets a performance target per class | Agent E2 calls it a misconception; still on isvara.io |
| Performance SLA and SLI | Both exist, no SLO; theory only (E1, Q-ISVARA-11) |
| 90th percentile formula | Closed: Agent E2 and PCM-Adapter already have it |

### Findings across all tools

- The tools disagree with each other on the same facts. Bronze CPU overcommit is 4 to 1 in the SLA Builder and the health check, 3 to 1 in the capacity planner and the Excel, and one ratio of 2 to 1 for all VMs in the cost calculator. Agent E2 says Gold 1 to 1, Silver 2 to 1, Bronze 3 to 1, and lists "Tier 3 can run 4:1 CPU" as a misconception. Hypervisor overhead is 14 threads in the capacity planner and 12 in the cost calculator, for the same 64-core host.
- Cause: each tool holds its own copy of the numbers. That is the drift the specification already forbids (every number from Agent E2's catalog). Fix once: every tool reads its ratios, overheads and limits from the catalog, and the tools share one host model.
- Three tools score with old curves that Agent E2 has since replaced: the Operations Score, Cluster KPI and the health check. A reader who uses two of them gets two answers for one cluster.
- The Operations Score is wired into more than its own page: the health check, the Ask screen's score pill, the site's agent tool for other AI clients, `/assess` and the home page all use it. Removing it means moving those first. E1's review did not list them.
- No tool shows its workings as a flow. E1 asked for this on two tools. The architect applies it to every tool that computes: each result is traceable to its inputs.

### 1. SLA Builder

- Architect's verdict: remove. Agree with E1.
- Extra evidence: it sets a performance target per class (Gold 99.9%, Silver 99.8%, Bronze 99.6%). Agent E2 lists "Gold VMs must keep VM Performance above 99.5%" as a misconception: the KPI has no class of service; Gold scores better because it has less contention by design.
- Partial disagreement on "keep the visual": the tier picture shows nines per class, the very thing that is wrong. Keep only the class of service comparison: price, overcommit and relative contention side by side.
- Performance SLA (E1, 2026-11-30, Q-ISVARA-11): "There is performance SLA. There is performance SLI. There is no SLO. However it's not implemented in PCM adapter. It's a theory only." The Book's section Performance SLA defines it. Agent E2's `sla-metrics.md` and `kpi-vs-sla.md` say the opposite ("no performance SLA, no SLI"); they are wrong and must change in Agent E2 first. The SLA content in the SP5 article shows the Performance SLA and its 4 SLIs, marked as theory with no implementation yet.

### 2. Operations Maturity and /assess

- Architect's verdict: combine. Agree with E1.
- Gap: the tool's result has three stages, Complaint, KPI and SLA. Agent E2 has two steps: Complaint, then KPI. The SLA stage stays, since the Performance SLA exists in theory (Q-ISVARA-11); Agent E2's two steps must be corrected to match.
- Gap: `/assess` scores readers through the Operations Score curve. Combining the two pages is also how `/assess` loses that dependency.
- Gap: the Litmus Test has six questions. Questions 1, 5 and 6 are about cost and capacity (public cloud price, over-provisioned VMs, justifying new hardware), not operations. The combined page must cover all six, and link the cost and capacity answers to the cost calculator and the capacity planner.
- Design: Litmus Test first (six yes or no questions, one minute), then the SP5 round for those who want the radar. Result: a stage and the weakest areas, each with its Book section. No percentage: a number implies a precision a self-assessment does not have.

### 3. Operations Score

- Architect's verdict: remove. Agree with E1.
- Correction (E1, 2026-11-30): its 4 metrics are the Book's Performance SLA indicators, the SLIs. Book Part 1, section Performance SLA: VM level, 5-minute averages, CPU Ready 2.5%, disk latency 10 ms. They are not the KPI's limits, which use 20-second peaks. An earlier version of this review compared the two and called the tool's thresholds wrong; that finding is withdrawn.
- Remaining finding: the tool turns an SLA indicator into a 0 to 100 score. An SLA is counted against one agreed line over a window, in nines. A score of an SLA indicator is neither the SLA nor the KPI.
- The Performance SLA and its SLIs are theory only: the Book defines them, but nothing implements them. PCM-Adapter collects no SLI, and no tool measures a Performance SLA. The SLA content in the SP5 article says so.

### 4. Cluster KPI

- Rebuild. Agree with E1's split into a generic model and its three uses. Agent E2 already has that structure: one scoring rule in `performance-kpi-design.md`, and three files: Cluster Performance, Cluster Risk and Cluster Consumption. Only Performance is called a KPI there too.
- The current tool is wrong against Agent E2 in four places:
  - It has no disk latency. Agent E2's 9 sub-metrics are Ready, Co-stop, memory wait and disk latency (each worst VM and 90th percentile), plus bad network packets.
  - It puts ballooning and swapping in performance. Agent E2 scores them in Cluster Risk and Cluster Consumption: saturation is not contention.
  - It adds "VMs being vMotioned" as a signal. Agent E2 has no such sub-metric.
  - Breadth is the cluster average in the tool. Agent E2 uses the 90th percentile, because the average reacts too late.
- The weights differ too: the tool jumps 1, 2, 4, 8 at band edges; Agent E2 uses a smooth weight from 1 at 100 to 16 at 0, so the KPI does not jump when a value crosses a limit.
- The reader types scores, not measured values. The tool cannot be checked against a real cluster. The rebuild takes raw values, scores them with Agent E2's limits and shows each step.
- Not mentioned by E1: the health check imports the same old weights. It must move with this tool.

### 5. Super Metric Builder

- Architect's verdict: keep and enhance. Agree with E1.
- Error found: its text says "the cluster KPI scores the average, not the worst". Agent E2 says depth is the worst VM and breadth the 90th percentile. The text teaches the old model.
- Sources read on 2026-11-30, to credit by name on the page (E1: "close friends, much more than colleagues... Acknowledge them properly"):
  - Brock Peterson, [VMware Aria Operations Super Metrics](https://www.brockpeterson.com/post/vmware-aria-operations-super-metrics), 2023.
  - Varghese Philipose, [My Top 15 vRealize Operations Super Metrics](https://blogs.vmware.com/cloud-foundation/2020/09/15/my-top-15-vrealize-operations-super-metrics/), 2020.
  - Brock Peterson, [Using Claude for VCF Operations Super Metrics](https://www.brockpeterson.com/post/using-claude-for-vcf-operations-super-metrics).
  - Brock Peterson, [Aria Operations Super Metrics on Properties](https://www.brockpeterson.com/post/aria-operations-super-metrics-on-properties), 2025.
- What they add to the builder:
  - Functions: max, min, avg, sum, count, ceil; a where clause on `$value`; the `? 1 : 0` form; `$this`; a super metric built on other super metrics. The builder offers only max, min, avg, sum and count today.
  - Depth is the distance in the object tree. Cluster to VM is depth 2, not 1 (Brock Peterson's correction of an AI-written formula). The builder must set depth from the two object types the reader picks.
  - Strings are not supported outside a where clause. A formula on a string property validates and still returns 0. The builder warns when a key is a string property.
  - Validate and preview before saving, then enable the super metric in a policy.
- The 90th percentile is documented and built. Agent E2 [`cluster-performance.md`](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/vsphere/object-types/cluster/cluster-performance.md) line 32: "sort the VMs; take the one at position 90% of the count, rounded up. With fewer than 10 VMs it equals the worst VM." PCM-Adapter computes it in `Management Pack/app/metrics/kpi_score.py`, `percentile_90` (line 178), and publishes the 90th-percentile rows under `vCommunity|Cluster Performance`. None of the four articles shows a percentile function in super metrics. So the builder does not compute the breadth rows itself: it points to the adapter's published metric, and its formulas start from it.
- Design: because no Book chapter stands behind it, every preset carries its reason and its Agent E2 file. Presets: the 9 sub-metrics of Cluster Performance (%), so a reader can build the KPI in their own VCF Operations.

### 6. Dashboard Blueprint

- Architect's verdict: rebuild on PCM. Agree with E1.
- Agree on Migration Project. Add: migration is temporary, so its dashboards are removed when the project ends. The other personas are permanent.
- Gap: the persona list should match the people PCM serves. Not checked against PCM's own design yet; to check when the page is specified.
- The import files for VCF Operations dashboards go. A reader cannot import a PCM screen. The page shows what each PCM screen answers, for whom.

### 7. Capacity Planner

- Architect's verdict: replace. Agree with E1. Build on Agent E2's capacity calculator, which already follows the Excel and fixes the bugs below, and read its defaults from Agent E2's catalog. A new port of the Excel would be a second copy that drifts.
- The bugs of isvara.io's tool, found by comparing its code with the Excel. All are fixed in Agent E2; with the defaults Agent E2 gives utilization CPU 48.1% and memory 65.7%:
  - Hypervisor counted twice. The tool removes the hypervisor from supply (128 threads minus 14) and adds the same 14 threads again to demand. Same for memory (64 GB). Agent E2: "The hypervisor affects both supply and demand: avoid double counting." Effect with the defaults (6 Gold, 4 Silver, 2 Bronze): utilization memory shows 75% instead of 66%.
  - One CPU utilization for all classes. The tool uses 50% for every VM. The Excel uses 35% Gold, 50% Silver, 65% Bronze. With the defaults, utilization CPU shows 72%; the Excel gives 48%.
  - One VM mix. The Excel tests three mixes (mostly Gold, mostly Silver, mostly Bronze) against the 90% to 110% target. The tool tests one.
  - The headline differs. The Excel answers "how many Silver-sized VMs fit" as the lowest of 6 numbers. The tool divides the VM count by the highest consumption. They answer different questions.
  - The tool adds a 5-year public cloud cost. The Excel has none. That belongs to the cost calculator.
- Two points in the Excel itself, both fixed in Agent E2's calculator:
  - The Excel's answer is not rounded down (25.9 Silver VMs). Agent E2 gives 25, with 25.88 exact.
  - The Excel's Read Me uses Silver VMs only. Agent E2 answers for any class, and gives six percentages for any mix.
- Agent E2 adds HA hosts on top of the hosts that carry load. isvara.io's tool reserves one host's share of the cluster. The page follows Agent E2.
- Design: four steps (host, VM sizes, VM mix, result). A diagram of boxes and arrows from host to usable capacity to VM demand to the 6 numbers. The smallest of the 6 is marked as the limit.

### 8. Failover Capacity

- Keep, but fix the error below.
- Error found: the tool warns of an admission control breach when consumption passes the HA reserve. vSphere HA admission control checks reservations, not consumption. A cluster at 95% with no reservations passes admission control. The warning is right about the risk (the survivors run hot) but names the wrong mechanism.
- Fix: two separate lines. "After a host fails, the survivors run at X%" from consumption. "Admission control" only from reservations, as the Excel's reservation model counts them.
- Small gap: all hosts must be the same size. Mixed clusters are common after a refresh; the page should say it assumes equal hosts.

### 9. Cost Calculator

- Architect's verdict: rebuild. Agree with E1, and the cause is deeper than presentation.
- The saving is an input, not a result. Agent E2 says customers aim at half the public cloud price: that is a target, and a fair one to show. The tool takes the public cloud price, applies the 50% target and calls the result the private budget per host ($169,000). It then reports a saving of about 49%. The 49% comes from the 50% typed in. That is why it reads as marketing: it is circular.
- The private side is never costed. It says $89,000 is "left for hardware, admin and the data centre" but never checks whether that pays for them.
- Rebuild: cost the private cloud from the bottom up (hosts, licences, storage, network, data centre, people), divide by the VMs the capacity planner says fit, and compare with the public cloud price. The saving comes out as a result, and may be negative.
- Inputs that change the answer most (VMs per host, years, staff) are shown with a range, so the reader sees how sensitive the answer is.
- Public cloud prices carry their date, region and instance type. Today they are three bare numbers.
- Its host model must be Agent E2's: 14 hypervisor threads, not 12; DRAM only, not memory doubled by tiering; per-class overcommit, not one 2 to 1.

### 10. Advanced Troubleshooting

- Architect's verdict: rebuild for reading. Agree with E1.
- Add: the content is a decision tree. A tree reads best as questions and answers: one question at a time, the reader picks the answer, the page shows the next step and its Book section. That works on a phone too.
- Agent E2 already holds troubleshooting decision trees (for example the cluster decision tree). The rebuild reads them, so the tool and Agent E2 cannot drift.

### Tools page and phones

- Agree with E1: no steps.
- Disagree in part: a phone layout is not needed for every tool. A capacity model with 6 numbers and arrows does not fit a phone. Design for a laptop screen; on a phone show the result and the Book link only, and say the tool needs a larger screen.

## Open item: domain knowledge in PCM-Adapter's documentation

"The PCM adapter should be about the adapter itself. It shouldn't be documenting the domain knowledge. VMware knowledge belongs to agent E2." 

Pages in PCM-Adapter's `docs/` that hold domain knowledge (limits, reasons, formulas, worked examples), and the Agent E2 file on the same topic. "Has a file" means the topic is there; whether every fact of the page is in Agent E2 is not checked fact by fact.

| PCM-Adapter page | Agent E2 |
|---|---|
| `concepts/kpi-scoring-models.md` | Has a file: `performance-kpi-design.md`, `modelling.md` |
| `concepts/capacity-management.md` | Has a folder: `sp5-framework/capacity/` |
| `concepts/templates-and-content-libraries.md` | Has a file: `vsphere/architecture/templates-and-content-libraries.md` |
| `reference/metrics/cluster-performance.md` | Has a file: `cluster-performance.md` |
| `reference/metrics/cluster-risk.md` | Has a file: `cluster-risk.md` |
| `reference/metrics/cluster-consumption.md` | Has a file: `cluster-consumption.md` |
| `reference/metrics/esxi-performance.md` | Has a file: `esxi-performance.md` |
| `reference/metrics/vm-performance.md` | Has a file: `vm-performance.md` |
| `reference/metrics/guest-os-performance.md` | Has a file: `guest-os-performance.md` |
| `reference/metrics/business-application-performance.md` | Has a file: `business-application-kpi.md` |
| `reference/metrics/memory-wait.md` | Inside `vm-performance.md` and `cluster-performance.md` |
| `reference/metrics/periodic-cluster-check.md` | Has a file: `close-for-business.md` |
| `reference/metrics/vsphere-world-metrics.md` | Partly: `close-for-business.md` |
| `reference/metrics/operational-availability.md` | Has a file: cluster `metrics/availability.md` |
| `reference/metrics/network-speed-degradation.md` | Partly: network configuration review |
| `reference/metrics/vm-shares.md` | Partly: `noisy-neighbour.md`, resource settings |

- Pages about the adapter itself stay: installation, configuration, development, troubleshooting, the user guide and the list of metric keys (`reference/metrics-and-properties.md`).
- Proposed shape after the go: each metric page keeps the key, the object it lands on, how the adapter collects it and its known limits in code; the limits, reasons and examples move to Agent E2 and the page links there.
- First step after the go: compare each page with its Agent E2 file fact by fact, add the missing facts to Agent E2, then cut the page.

## Conflicts with the specification

The architect must settle these before a build. Nothing has been changed yet.

- Settled on 2026-12-06: the cost calculator is back as a guided flow (R-TOOL-011 to R-TOOL-014 in `requirements/tools.md`). R-TOOL-001 no longer lists it.
- `requirements/tools.md`, R-TOOL-001, dropped the Operations Score, the cost calculator, the SLA builder, Cluster KPI, Maturity and the self-assessment. This review keeps Cluster KPI (rebuilt), Maturity (combined) and the cost calculator (rebuilt). The scope item behind it, SCOPE-9 in the workspace brief, needs the same change.
- R-TOOL-005 says the dashboard blueprint comes from Agent E2's files. It must now also say it shows PCM screens.
- No requirement yet covers the traceable calculation flow of the capacity planner and the cost calculator, the phone layout, or the new tools index without steps.
- The workspace question Q-WS-41, the author's review of which tools stay, is answered by this review.
- R-TOOL-002 rebuilds the capacity planner on Agent E2's catalog. It must also name the new Excel as the model, with its three mixes and its 6 numbers.
- Agent E2's `sla-metrics.md` and `kpi-vs-sla.md` deny the Performance SLA and the SLI. E1 corrected this (Q-ISVARA-11). They change in Agent E2 before isvara.io is built from them.

## Open input for E1

- Confirm the six Litmus Test questions are current in your Word book. The repository copy is an older edition.
- For the Migration Project: answered by E1 on 2026-11-30: only kind 2 for release 1.0.
