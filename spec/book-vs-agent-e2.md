# Differences and drawing items for E1

This list has two parts. Part A is for E1 to update the Word books. Part B holds the open drawing items that E1 reviews as one set in the side-by-side review of the parallel site.

## Part A: Word books against Agent E2

This list is for E1 to update the Word books. It was checked on 2026-11-30 against the Word files saved 2026-11-29. Each row gives a short text to find with Find in Word.

How the list was made: from the answers E1 gave Agent E2 (questions recorded in Agent E2's resolved-questions file) and a text search of the new Word files. It is not a line-by-line comparison of both. A difference already fixed in the new Word files is left out (the Overlap and Linux steal time line, and the disk queue "above the SCSI driver" line, no longer appear).

### 1. Part 2, Alert, Threshold Design, Conditions

- Word book: "Do not use Symptoms. Instead, use Conditions." A symptom is a small problem that does not warrant an alert.
- Agent E2: A condition is a test written inside one alert. A symptom definition is stored and reused. Two names for one test. Advice: write an alert's tests as conditions, because editing a shared symptom changes every alert that uses it. A symptom that triggers alone is a minor issue.
- Find in Word: `Do not use Symptoms. Instead, use Conditions.`

### 2. Part 3, Modelling, Calculation

- Word book: "The threshold maps to a timeline." Red means within a few hours, orange today.
- Agent E2: A KPI colour says how bad, not by when. Only an alert colour carries a deadline. A red KPI does not mean look today. The same metric can have a different colour in an alert, a live screen, a daily report and a dashboard.
- Find in Word: `The threshold maps to a timeline.`

### 3. Part 1, Capacity model, Cluster closure

- Word book: A table (a picture) after the closure rules gives the closure thresholds. Agent E2 retired its numbers (Performance 40 and 20, Risk 50 and 75).
- Agent E2: One set of bands: the score colours 25, 50 and 75. Risk is the only split: production closes at orange, non-production at red.
- Find in Word: `Implementing the above with actual threshold:` then check the picture below it

### 4. Part 1, Class of service tables

- Word book: Silver CPU "1:2", RAM "1:1.5"; Bronze CPU "1:6", RAM "1:2". Overcommit is written both ways in the book.
- Agent E2: Notation is N:1 (consumer to physical), per thread. Silver is CPU 2:1 per thread and memory 1.2:1.
- Find in Word: `2 (Silver)` in the class table, and `CPU 1:2` in the table of classes
### 5. Part 1, Class of service, Gold example

- Word book: "a 64-core ESXi host will only need 256 GB." The reason is 64 cores.
- Agent E2: Agent E2 states VCF 9 per-core licensing with a 16-core minimum per CPU. E1 marked the 64-core reason for the next edition.
- Find in Word: `then a 64-core ESXi host will only need 256 GB`

### 6. Part 3, CPU, Hyper-Threading

- Word book: "each thread only gets 62.5% of the shared physical core."
- Agent E2: The counters charge a flat 1.25x per core, so a vCPU with a busy sibling is charged 62.5%. The thread runs slower, it does not wait. CPU Latency counts it, CPU Ready does not. ESXi CPU Used charges each busy thread half the core. The picture of thread 625 MHz and core 1,250 MHz should read 500 and 1,000 MHz.
- Find in Word: `each thread only gets 62.5%` and `VM CPU Usage (%) shows 62.5%`

### 7. Part 2, Alerts, Guest OS CPU

- Word book: "Guest OS Peak CPU Queue > 20". Part 3 names the metric "Peak CPU Queue within collection cycle". Part 2 says to divide by vCPU with a super metric.
- Agent E2: The metric is "Guest\|Peak vCPU Queue within collection cycle". The alert stays at 20 per vCPU, not a variable, so it works across VM sizes. Two checks when it fires: threads waiting on a lock, and high Privileged Time with low User Time.
- Find in Word: `Guest OS Peak CPU Queue > 20` and `Peak CPU Queue within collection cycle`

### 8. Part 3, Metrics, calculation of Ready

- Word book: "vCenter sums all these numbers, then divides it by 20,000."
- Agent E2: The divisor is the sample length: 20 s for real time, other lengths for rollups and VCF Operations. The formula is general, with its Broadcom sources.
- Find in Word: `then divides it by 20,000`

### 9. Part 3, Layers of demand

- Word book: Layer A lists Disk Queue Length as a queue inside the Guest OS.
- Agent E2: Windows Avg. Disk Queue Length counts requests below the partition manager: waiting in a driver queue, in service at the device, or returning. It equals transfers per second times seconds per transfer. It can read 48 with nothing waiting inside Windows.
- Find in Word: `Queue inside the Guest OS`

### 10. Part 3, adapter link

- Word book: Link to the adapter repository under its old name.
- Agent E2: The repository is PCM-Adapter. The management pack is still named VCF vCommunity Adapter.
- Find in Word: `vCommunity management pack` (the link behind it)

### 11. Part 1, Pillars

- Word book: The pillar is called Compliance.
- Agent E2: Agent E2 calls it Security. Book passages that list other pillars in their own context are left as they are.
- Find in Word: `Compliance Management`


### 12. Part 2, Live NOC Screens table, time to analyze

- Word book: the table column headed "Live NOC Screens" (the Book's own words) says "Time spent to analyze: 10 seconds".
- Agent E2: the review time of the live screen on the network operations center wall is about 5 seconds (E1's ruling of 2026-12-03; Agent E2's proactive-operations file, lines 48 and 61). The cadence drawing on isvara.io keeps 5 seconds. The Book's table is not edited here: E1 corrects the Word book in the final upload.
- Find in Word: `Time spent to analyze: 10 seconds`

### 13. Part 2, Daily Preventive Check table, screen time

- Word book: the table column "Daily Preventive Check" says "Screentime: 10 minutes".
- Agent E2: the daily check takes about 5 minutes when there is no problem; a problem found makes it longer, as long as that problem needs (proactive-operations file, section A 24-hour day). The cadence drawing on isvara.io keeps 5 minutes. The Book's table is not edited here: E1 corrects the Word book in the final upload.
- Find in Word: `Screentime: 10 minutes`

Not yet compared: the Part 1 capacity "10 equal chunks" passage (the string no longer appears in the new Word file), and the remaining entries of Agent E2's resolved questions. Say which parts matter first and I will compare them.

## Part B: Drawing items for the side-by-side review

E1, 2026-12-03: "Document as items to review for me as part of my manual side by side review. I'll review them as one integrated set as the big picture matters more than the details."

These items were open questions. They are review items now: nothing blocks on them, and each drawing stays a draft until E1's review (R-DIAGRAM-004). Page links are on the parallel site, `https://isvara-next.vercel.app`. A page that is not built yet is marked.

### B1. Text of six pillar boxes (was Q-ISVARA-19)

- Page: [pillars](https://isvara-next.vercel.app/infographics/pillars) (the page shows the older drawing; the version drawn from the file is not built yet).
- What to look at: Sustainability, Value and Buffer have tooltips that repeat the text of another box; Reservation, Configuration and Share have none. The page shows these six boxes drawn and linked with no short text, and invents none.
  - Sustainability says "A subset of Configuration impacts Security.", the text of Security.
  - Value says the text of Price ("Price can move independently of cost...").
  - Buffer says the text of Utilization ("Utilization serves performance and capacity differently...").
- Source: [Ops Management.drawio](https://github.com/e1-rahabok/agent-e2/blob/main/project/sources/Ops%20Management.drawio) in agent-e2. Search `Sustainability&lt;/span&gt;`, `Value&lt;/span&gt;` and `UserObject label="Buffer"` and read the `tooltip` on each; search `Reservation&lt;/span&gt;`, `Configuration&lt;/span&gt;` and `id="VADi6BlaQ6xHC-7cdahB-1"` for the boxes with no tooltip.
- E1 gives: the short text of each of the six boxes, or "keep as in the file".

### B2. Arrows without a tooltip

- Page: [pillars](https://isvara-next.vercel.app/infographics/pillars) (the page shows the older drawing; the version drawn from the file is not built yet).
- What to look at: 13 of the file's 32 arrows have a tooltip and 19 have none (counted from the file on 2026-12-03). The 19 carry no short text.
- Source: the same file. Search `edge="1"`; an arrow with a tooltip is wrapped in a `UserObject` that has a `tooltip=`, an arrow without one is a bare `mxCell`.
- E1 gives: the text for any of the 19 arrows that needs one, or "none needed".

### B3. Consumer and provider view: boxes without a link

- Page: [consumer-provider](https://isvara-next.vercel.app/infographics/consumer-provider).
- What to look at: the boxes at the ends of the drawing (the leaf boxes) open no section of the Book. Each box should open its chapter (R-DIAGRAM-003).
- Source: the original in E1's repository private-cloud-explained, [docs/cadence-map/index.html](https://github.com/e1-rahabok/private-cloud-explained/blob/main/docs/cadence-map/index.html), gallery entry "consumer and provider"; search `Consumer` (not checked: the repository is outside the session that wrote this list).
- E1 gives: the Book section for each leaf box, or "leave plain".

### B4. Drawings at 375 pixels

- Pages: [sp5](https://isvara-next.vercel.app/infographics/sp5), [alert-flow](https://isvara-next.vercel.app/infographics/alert-flow), [proactive](https://isvara-next.vercel.app/infographics/proactive), [consumer-provider](https://isvara-next.vercel.app/infographics/consumer-provider), [cadence](https://isvara-next.vercel.app/infographics/cadence).
- What to look at: on a phone-width screen the drawing sits in a frame that scrolls sideways inside itself, with a hint, and the list under it holds every box's text (R-DIAGRAM-001). The cadence map may stack its cards instead. Judge whether the frame is acceptable to read.
- Source: R-DIAGRAM-001 in [diagrams.md](requirements/diagrams.md); search `375 pixels wide`.
- E1 gives: acceptable, or what to change.

### B5. Note: two finding flows

- Page: [alert-flow](https://isvara-next.vercel.app/infographics/alert-flow).
- E1 ruled on 2026-12-03 that both are valid: the original is more detailed, and Agent E2's is higher level on purpose. The page shows the original, so what reaches Notification differs from Agent E2's version. Nothing to decide; listed so the review reads them together.
- Source: original `media/finding-flow.svg` in [private-cloud-explained](https://github.com/e1-rahabok/private-cloud-explained); Agent E2's [proactive-operations.md](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/concepts/proactive-operations.md), search `Notification`.
