# Design directions for isvara.io

The author found the current design good but ordinary, and asked for a look that stands out and fits the content. The site must also impress a CIO or another C-level executive (the author, 2026-11-28, now in the workspace's [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md), sections Users and SCOPE-8). This document starts from the content and the visitor's job, draws four directions, and chooses one. Claude owns this design (the workspace's [roles-and-order-of-work.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/method/roles-and-order-of-work.md)); the author's answers on its goal and taste are below, from Q-ISVARA-4 in [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md). IDs are explained in the workspace's [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md).

The sketches are rough on purpose, in the style of the [wireframes](visitor-experience.md): grey boxes on the real 1,440-pixel screen grid. A thick outline marks the part that carries each direction's big idea. Colours, faces and motion are described in words under each direction's Look. Each sketch is drawn by [build/website/scripts/draw-directions.mjs](../build/website/scripts/draw-directions.mjs), which writes the same parts as text under the image.

## Method of this proposal

- Start from the content: what only these knowledge files hold, counted.
- Start from the visitor's job: what a CIO decides in three minutes, and what an administrator does every day.
- Look for a form in the content itself, such as a layer, a correction, a reading or an edition, before any page layout.
- Name the common patterns and leave each out on purpose: a dark developer theme with one bright accent, a hero headline over a chat box, grids of cards, and the documentation layout of a link sidebar beside an article.
- Draw every direction on the same screen grid, so the four are compared on one screen size.
- Every sketch is a standalone image that GitHub shows: well-formed XML, checked by `npm run check:drawings` in CI (R-REPO-012 in [specification-drawings.md](../requirements/specification-drawings.md)).

## The current look

- The Signal design, kept until today by the author's answer to Q-WS-44 in [interview round 1](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-1.md): "Same overall UX theme, look and feel, but totally different functionality."
- Its home page: a large headline, a chat box and four sample questions on a dark ground with one lime accent.
- Its tools page: a headline and a grid of cards.
- Its reader: a documentation layout, with chapters on the left, the text in the middle and an outline on the right.
- Each of these patterns is common on the sites of software products. None of them comes from what the knowledge says.
- The author, 2026-11-28: "It is good, but it is not unique." The full words are in the workspace's [round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md#isvaraios-look-and-its-audience).

## Assets unique to this content

Counted in [agent-e2](https://github.com/e1-rahabok/agent-e2) on 2026-11-28.

| What | Count | Where it lives |
|---|---|---|
| Corrections of a common misreading | 1,178 | The Misconceptions section of almost every file |
| Knowledge files | 288 | `ai-knowledge/` |
| Metric files classed as contention, something waited | 35 | `metric_class: contention` |
| Metric files classed as consumption, something was used | 52 | `metric_class: consumption` |
| Rows of thresholds and limits in the catalog | About 170 | `ai-knowledge/catalog/thresholds-*.yaml` |
| Charts and screenshots from real estates | 216 | The `images/` folders |

- **Corrections.** Vendor documentation and most blogs explain what a counter is. These files say when a reading misleads, and what is true instead.
- **Layers.** Every metric sits at the layer that produces it: the Guest OS, the VM's virtual motherboard, the ESXi host, the cluster. In a large enterprise each layer belongs to a different team.
- **Waiting and use.** Performance is read from contention, whether a VM waited. Capacity is read from consumption, what was used.
- **Judgement as numbers.** Each KPI row of the catalog gives five limits, the same limits the VCF vCommunity Adapter scores with. Three cluster models give Performance, Consumption and Risk, each from 0 to 100.
- **Field evidence.** For example, the CPU Ready file reports 3,937 production VMs over four months: the ten worst VMs reached 17% to 40%, and the average of each VM's worst was 0.97% ([ready.md](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/vsphere/technology/cpu/metrics/virtual-motherboard/ready.md), section Observed values).
- **One author's work since 2014.** The first edition of the author's book came out in 2014; the knowledge base holds everything in the books ([brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md), Origin and ASSUMPTION-7).

## The goal of the site, from the author

The author, 2026-11-28, on which sites to admire and what a CIO should feel and do after three minutes:

> None. I came up with my books and The SP5 Framework because the whole observability software players and IT Framework get the fundamental. The first computer was invented decades ago, and yet we're still running operations reactively. Complaint-based Operations, alert-driven operations, fire fighting. My entire book aimed solely at transforming from reactive to proactive. From alert-driven to insight driven.

> They should feel that there is hope. The world does have an answer. While my book is specific to VMware, the concept is applicable to private cloud.

The author, 2026-11-29, on what is unique in the rebuilt isvara.io:

> Operationalize Your World is an interactive workshop. It's a 1-day program purpose-built for VMware IT Practitioners responsible for private cloud operations. The name came from problems observed in real world, where the IT Hero is under pressure from both his boss and his customers. His boss wants lower budget, but application team want better performance and more capacity. He spends his time reacting to alerts, fire fighting. So his world is not operationalized. He can operationalize his world using the SP5 Framework. 
>
> Core Purpose
> Service-Centric Operations: Bridges the gap between technical SDDC architecture and business-level IaaS service delivery.
> Proactive Management: Shifts IT operations away from reactive firefighting and alert fatigue toward proactive performance troubleshooting, while maximizing capacity utilisation.

- **Goal of the site:** move operations from reactive to proactive, from alert-driven to insight-driven.
- **What the site stands on:** Operationalize Your World, a workshop programme and a curriculum, with two purposes: operations run as an IaaS service to the business, and proactive operations that keep performance and use capacity fully. The SP5 corrections are its sharpest form. The home page names it in "Who stands behind it", and the CIO brief opens with its two purposes.
- **Capacity in a CIO's words:** "maximizing capacity utilisation" and "Do not manage utilization" fit together. Capacity is filled on purpose, up to what performance allows; utilization is a reading, never a target. The CIO brief says both in one place, so a reader does not take them as a contradiction.
- **Test of every direction:** after three minutes, does a CIO feel there is hope, that the world does have an answer?
- **No reference sites:** the look is drawn from the content, as this document already does.
- **For any private cloud:** the books are about VMware; the home page and the CIO brief state the concept in terms any private cloud shares, and the articles keep VMware's names.

## The rhythm of a visit

The author, 2026-11-29: "Does it make sense to encourage daily visit or weekly visit is more practical? I'm thinking weekly because we don't have enough content to keep them coming that changes frequently. [...] So the quote is deep and the quiz is fun."

- **Weekly.** The site is designed for one visit a week. What is new changes weekly: the knowledge base is rebuilt weekly, What's New is a weekly edition, and the weekly LinkedIn post (R-SITE-003) is the reminder that brings readers back. Corrections are plenty (1,178); what changes each day is too little to reward a daily visit.
- **Quote of the week, the deep part.** One line from the author, the eleven SP5 corrections first, then corrections from the knowledge files the author has reviewed. Named in the author's word, "quote" (2026-11-29); four of the eleven are methods, so "quote" fits all of them where "correction" fits seven. A click opens its page of detail: the text, an infographic and links (R-SITE-012). It shows the mistake struck, the author's correction, the reason in two lines, and one question for the reader to take to the team. It takes the place of a quote of the day: a quote from a famous person is generic and rests on no evidence; the author's correction is both deep and the site's own.
- **Quiz of the week, the fun part.** Five questions for the week, on the quote's topic when it has one, from reviewed files only. The reader gets a score to share and the share of readers who scored lower (R-PRACTICE-005 and R-PRACTICE-008 in [practice.md](../requirements/practice.md)).
- **This week.** What was added or corrected, from What's New.
- **The daily question leaves the home page.** It stays on the Practice page, small, for readers who come more often (R-PRACTICE-006). On the home page a daily item would promise daily change that the content cannot keep, and would compete with the quote of the week for the CIO's three minutes.
- **Test against the goal:** the quote of the week gives the CIO the answer and hope without a test; the quiz sits beside it, optional, for the operators who come back each week.

## A CIO's first three minutes

- **Arrives from:** the author's post, a colleague or a Broadcom contact, on the home page.
- **Decides:** whether this source is credible; whether their teams read their private cloud correctly; what to hand to the team.
- **Needs within three minutes:** one finding that likely applies to their own estate, the evidence behind it, who stands behind it, and one next step.
- **Does not:** read the mechanism of a counter, type into a chat box, or take a test.
- **Should feel:** hope, in the author's words below.
- **Administrators and architects** stay the daily readers. The CIO's way in leads to the same pages of the Book.

## Direction 1: the cross-section

<!-- direction sketch cross-section-home: generated by build/website/scripts/draw-directions.mjs, do not edit -->
![Direction 1: the cross-section, home page](directions/cross-section-home.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · How it's built · Download · About us · Search ⌘K · theme
2. **Lead line** (columns 1 to 12 of 12): Every team sees one layer. The drawing shows all of them, and the path a problem takes.
3. **The cross-section: layers down, resources across** (columns 1 to 9 of 12, the big idea)
4. **Selected cell: VM × Storage** (columns 10 to 12 of 12): How it works: n articles; How it is measured: n; How it is managed: n; How it fails: n flows; Start here →
5. **Ask at this layer** (columns 10 to 12 of 12, to use): Ask about VM × Storage; or drop a screenshot here
6. **This week** (columns 10 to 12 of 12): Cells with changes are marked; n added · n changed
7. **Across every layer: how it is managed** (columns 1 to 12 of 12): Performance · Capacity · Availability · Security · Value; The KPIs, class of service and the limits of the catalog

Drawn inside the parts:

- Six layers from Application to Physical, each named with the team that reads it; four columns CPU, Memory, Storage, Network; each cell shaded by how many articles it holds, dashed when it holds none yet and links to Contribute
- One storage problem traced down the Storage column: the application is slow, the Guest OS shows a long queue, the VM reads 40 ms, the ESXi host splits it in its latency stack, the array reads 2 ms

</details>
<!-- end direction sketch cross-section-home -->

- **Big idea:** the home page is one drawing of the whole stack, from the application down to the physical array, with each layer named for the team that reads it. Pointing at a cell of the drawing opens its articles.
- **Fit with the content:** every metric sits at the layer that produces it, and the hardest problems cross layers. The array reads 2 ms, the VM 40 ms and the Guest OS a long queue, and each team is right about its own layer ([knowledge model](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/knowledge-model.md), section Four lenses).
- **A CIO's first three minutes:** one picture shows why an incident takes days in a large organisation. Each team reads its own layer, and the problem crosses all of them. One storage problem is traced down the drawing.
- **An administrator:** arrives on an article from a search, and the article shows a small copy of the drawing with its own layer lit. On a return, the cells that changed this week are marked.
- **On the desktop:** the drawing uses the full width: six layers down, four resources across, and the selected cell's articles beside it.
- **Ask Agent E2:** asked from a cell, so the question starts at that layer. A screenshot can be dropped onto the drawing.
- **Look:** a technical drawing on a light ground, with thin rules and the traced path in one strong ink.
- **Main risk:** half the drawing is empty today. The application and physical layers, vSAN, NSX and Kubernetes hold little or no knowledge ([knowledge model](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/knowledge-model.md), section Areas and coverage). The management knowledge of the SP5 framework, the author's five pillars of operations, belongs to no layer.

## Direction 2: the correction

<!-- direction sketch correction-home: generated by build/website/scripts/draw-directions.mjs, do not edit -->
![Direction 2: the correction, home page](directions/correction-home.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · How it's built · Download · About us · Search ⌘K · theme
2. **The answer** (columns 1 to 12 of 12, the big idea): Operations still run on complaints, alerts and firefighting. There is an answer: from reactive to proactive, from alert-driven to insight-driven.
3. **Quote of the week** (columns 1 to 8 of 12, the big idea): "Our SLA is cluster availability 99.95%." (struck through); SLA is not measured on infrastructure.; A vSphere cluster running 1000 VM does not have 1 SLA. It has 1000 SLA.; To take to your team: how many of our VMs met their SLA this month?; Read why · Ask about it · Share
4. **For a CIO: the SP5 corrections** (columns 9 to 12 of 12, to use): Eleven corrections on one page; Print · Send to my team
5. **Quiz of the week** (columns 9 to 12 of 12, to use): Five questions on this correction; Your score, shareable, against others
6. **The evidence** (columns 1 to 8 of 12): One cluster, each VM measured against its own SLA,; from the knowledge file; sample data, labelled
7. **Who stands behind it** (columns 9 to 12 of 12): Operationalize Your World: a framework,; workshops and a curriculum for VCF;; the author's books; Not an official Broadcom publication
8. **The board of corrections** (columns 1 to 12 of 12): The author's SP5 corrections, one row each, each linking to its page of the Book
9. **Check a claim** (columns 1 to 12 of 12, to use): Paste a sentence or a paragraph copied from a blog, a forum post or a vendor note; Agent E2 says where it agrees with the knowledge base and where not, with sources

Drawn inside the parts:

- One dot per VM in one cluster: most meet their SLA, a few miss it while the cluster reads up
- Rows of mistakes, each struck through, with its verdict (wrong or misleading) and a link to the page of the Book that corrects it

</details>
<!-- end direction sketch correction-home -->

<!-- direction sketch correction-article: generated by build/website/scripts/draw-directions.mjs, do not edit -->
![Direction 2: the correction, a page of the Book](directions/correction-article.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · How it's built · Download · About us · Search ⌘K · theme
2. **Trail** (columns 1 to 12 of 12): The Book / Technology / CPU · Part 3, CPU: Architecture
3. **The page, at reading width** (columns 1 to 8 of 12): The Word book's text, unchanged; Links beside the paragraphs that name another page
4. **Actions** (columns 9 to 12 of 12, to use): Ask about this; Download the book; Report a mistake
5. **Margin notes, beside their paragraph** (columns 9 to 12 of 12)
6. **End of the page** (columns 1 to 12 of 12): Next page in the Book · the courses that use it · last changed

Drawn inside the parts:

- The Book's text as lines, in paragraphs
- Beside a paragraph that names a limit: the catalog's band bar
- Beside the paragraph that builds on it: the page to read first
- Beside a figure: open it full size

</details>
<!-- end direction sketch correction-article -->

- **Big idea:** the home page opens with the answer: from reactive to proactive, from alert-driven to insight-driven. The home page then leads with the quote of the week, one of the author's SP5 corrections: the mistake struck through, then the author's line. A one-page brief gives a CIO all eleven to test in their own organisation. The pages of the Book keep the Word book's text unchanged, with no struck belief added (CONSTRAINT-11 in the workspace's [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md)); the look of a reference book carries the correction to them.
- **Fit with the content:** the knowledge base holds 1,178 corrections, written because forums, blogs, old documents and the AI models trained on them repeat the same misreadings (Agent E2's [MISSION.md](https://github.com/e1-rahabok/agent-e2/blob/main/MISSION.md), section 3).
- **A CIO's first three minutes:** reads one mistake their organisation likely makes, such as "Our SLA is cluster availability 99.95%", sees it struck, and reads the author's correction: a cluster running 1000 VM has 1000 SLA. Opens the brief of the eleven corrections, each with what it costs and the question to ask the team, and prints it or sends it on. Nothing to type, and no test of the CIO.
- **An administrator:** a search, such as whether 5% CPU Ready is bad, lands on the page of the Book that explains Ready, with links and the catalog's bands in the margin. On a return: the quote of the week, its quiz, and the week's changes.
- **On the desktop:** the article runs at reading width, about 70 characters, and the wide screen holds margin notes beside the paragraph each belongs to: the catalog's band bar, the page to read first, a figure to open full size. The margin takes the place of the link sidebar of a documentation site.
- **Ask Agent E2:** adds Check a claim. The visitor pastes a sentence or a paragraph copied from a blog, a forum post or a vendor note, and Agent E2 says where it agrees with the knowledge base and where it does not, with sources. Agent E2 opens no web page in release 1.0 (R-E2-003 in agent-e2's [answer-service.md](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/answer-service.md)), so the visitor pastes the text itself, and the pasted text passes the same guard against hidden instructions as any question.
- **Look:** a page of a reference book. Light paper and ink-black type; a serif face for beliefs and headlines, a sans face for the text, a mono face for counter names and values. One colour marks a correction, an editor's blue pencil, kept apart from the band colours green, yellow, orange and red, which appear only where the catalog gives a band. Rules and white space separate the parts, with no cards. The strike is drawn once, as a belief comes into view. A dark theme stays for night reading.
- **Main risk:** a wrong correction in the headline. The knowledge files are drafts under review, and a belief on the home page is the most visible claim the site makes.

## Direction 3: the live estate

<!-- direction sketch live-estate-home: generated by build/website/scripts/draw-directions.mjs, do not edit -->
![Direction 3: the live estate, home page](directions/live-estate-home.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · How it's built · Download · About us · Search ⌘K · theme
2. **Label** (columns 1 to 12 of 12): Sample estate: 4 clusters, 21 hosts, 746 VMs, one recorded week. Sample data, labelled on every view.
3. **What the dashboard shows** (columns 1 to 4 of 12): Cluster utilization 42%, all green; The usual view of a private cloud
4. **Who waited** (columns 5 to 12 of 12, the big idea): One dot per VM, in its cluster; the colour is the band of its worst wait, from the catalog
5. **Three cluster scores** (columns 1 to 4 of 12): Performance · Consumption · Risk; Each 0 to 100, from the catalog's models; Each opens the article on its model
6. **The week** (columns 1 to 12 of 12, to use): Mon · Tue · Wed · Thu · Fri · Sat · Sun · ▶ play · recorded readings, never simulated
7. **A VM, once clicked** (columns 1 to 6 of 12, only in that case): Its worst wait and its band; Why: the article on that counter; The belief it breaks, struck; Ask about this VM
8. **Your own estate** (columns 7 to 12 of 12, to use): Drop an RVTools export and the four counters:; the same view, scored the same way; Or open the PCM demo, which reads a live lab

Drawn inside the parts:

- A flat utilization line over the week
- Four clusters drawn as fields of dots; most dots pale, a few dark where a VM waited

</details>
<!-- end direction sketch live-estate-home -->

- **Big idea:** the home page is a sample estate the visitor watches: 746 VMs in four clusters over one recorded week, drawn twice, as the utilization dashboard shows it and as the VMs waited.
- **Fit with the content:** the catalog gives every counter five limits and every cluster three scores, and the knowledge base reads performance from waiting and capacity from use. The sample exists already: the health check's sample estate of 4 clusters, 21 hosts and 746 VMs.
- **A CIO's first three minutes:** sees the contrast at once, utilization at 42% and green beside dark dots where VMs waited, with three scores per cluster. Then sees their own estate the same way, from an RVTools export with the four counters, or opens the PCM demo on the live lab.
- **An administrator:** clicks a dark dot and sees its counters, the article that explains the worst one, and the belief it breaks. On a return, the 2am game's incidents play on the same estate.
- **On the desktop:** the field of 746 dots takes the width, and the week runs along the bottom.
- **Ask Agent E2:** Ask about this VM sends the VM's readings with the question.
- **Look:** an instrument: a dark ground, the dots as the only colour, numbers in a mono face.
- **Main risk:** the sample can teach what the knowledge base does not hold. The week must be recorded readings, never a simulation of cause and effect: what happens when VMs are added is what-if analysis, after release 1.0 ([brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md), SCOPE-13). A CIO may read sample numbers as a benchmark, and this is the heaviest build of the four.

## Direction 4: the field journal

<!-- direction sketch field-journal-home: generated by build/website/scripts/draw-directions.mjs, do not edit -->
![Direction 4: the field journal, home page](directions/field-journal-home.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · How it's built · Download · About us · Search ⌘K · theme
2. **Masthead** (columns 1 to 12 of 12, the big idea): isvara · the field reference for running a large private cloud; Edition of week 48, 2026 · 288 entries · n added · n corrected
3. **Lead entry** (columns 1 to 7 of 12): A long read, set as a reference book sets it
4. **Margin** (columns 8 to 9 of 12): Notes beside the text
5. **In this edition** (columns 10 to 12 of 12): Added · Changed · Corrected; The index: Architecture,; IT management, Product; Today's question
6. **Plates** (columns 1 to 12 of 12): Field charts from the knowledge files, each a door to its entry
7. **Ask the reference** (columns 1 to 12 of 12, to use): A question, a screenshot or a CSV file; the answer cites its entries

Drawn inside the parts:

- Columns of text with a drop capital
- A figure plate inside the lead entry
- Short notes in the margin: a misreading, a band bar, the next entry
- Four plates side by side

</details>
<!-- end direction sketch field-journal-home -->

- **Big idea:** isvara.io is published as weekly editions of a reference: a masthead, a lead entry, notes in the margin, plates of field charts and an index, like a printed journal of the field.
- **Fit with the content:** the knowledge changes every week through its commits, What's New already counts the changes, and the 216 field charts are plates ready for a frame.
- **A CIO's first three minutes:** sees the weight of a reference work at first sight: dated, edited and sourced. The weekly post becomes the reason to subscribe.
- **An administrator:** each edition is a reason to come back weekly, and every entry keeps its own address.
- **On the desktop:** columns at reading width with a margin column; plates across the full width.
- **Ask Agent E2:** Ask the reference; the answer cites entries by title, as a footnote does.
- **Look:** printed paper, a serif face throughout, small capitals in the masthead, hairline rules.
- **Main risk:** it changes the frame and the rhythm, and adds no new use of the knowledge.

## Directions dropped early

- **A map of nodes and links:** the current site's guide map is one, and it is the most common picture of AI knowledge.
- **Chat first, a large question box as the home page:** most AI sites open this way, and the current site does.
- **A walk through a 3D data centre:** it shows hardware, which the knowledge base barely covers.
- **Two altitudes on every page, a board view and an engine-room view:** the board text exists in no knowledge file, so it would be a second copy of the facts, against the brief's rule of one master copy of each fact (PRINCIPLE-5).

## The chosen direction: the correction

### The test of hope

- **The cross-section:** shows why an incident crosses every team. It explains the problem and offers no answer: no hope in three minutes.
- **The correction:** each mistake comes with its correction, and the eleven SP5 corrections together are the answer. It passes when the page opens with the answer and the strike stays second. Struck mistakes alone read as blame.
- **The live estate:** shows VMs waiting behind a green dashboard. It shows the problem well, and the answer only after a click.
- **The field journal:** shows steady work week by week. It builds trust over months, and gives a first visit no answer.
- **Result:** the correction stays the choice. Its home page now opens with the answer in one line, from reactive to proactive, from alert-driven to insight-driven, above today's correction.

### Reasons

- It is built on what only this content holds: the corrections, each with its mechanism and evidence. No site on private cloud operations that Claude knows of leads with the reading that misleads.
- A CIO gets one finding that likely applies to their own estate, its evidence, and questions for the team, in under three minutes, without typing.
- It serves search. People search with the belief in their own words, and the quote of the week and the CIO brief name that belief before the author's answer. Search position is the first measure of authority in the brief (GOAL-6).
- Ask gets a use no other site offers: checking a claim from the web against the knowledge base.
- It changes how the page of the Book and the home page are built, and adds no service. A claim to check reaches Agent E2 as a question. The page of the Book is built in M4; Check a claim in M5; the home page and the CIO brief in M7.
- It leaves out the four common patterns named in the method: the dark theme with one bright accent, the hero headline over a chat box, card grids, and the link sidebar beside an article.

### Parts taken from the other directions

- **From the cross-section:** the small drawing on every page of the Book with its layer lit, and the I/O path from application to array, which M4 already plans as the first infographic. The full drawing can become a page of its own once the knowledge covers the empty layers.
- **From the live estate:** one infographic of the contrast, utilization green while VMs wait, drawn from the catalog's limits and labelled as sample data.
- **From the field journal:** the margin notes, the plates, and What's New as a dated weekly edition.

### Risks that would make it fail

- **A wrong correction on the home page or in the CIO brief.** The corrections there are the author's own words; the struck mistake is drafted by Claude and shown once the author has accepted it (CONSTRAINT-11). Each links to its page of the Book. No other belief is shown: the Book's pages hold the author's text only.
- **Strikes with no answer in sight.** The author's goal is hope. The answer opens the home page, and no mistake appears without its correction.
- **A tone that tells the visitor they are wrong.** A belief is written as what many people read, never as what the visitor thinks. The brief lists questions to ask the team, and tests nobody.
- **A correction without its mechanism turns into a new slogan.** Every belief is one click from its mechanism, and the home page gives the reason in two lines.
- **The same belief shown again and again.** Several files correct the same belief. Beliefs are grouped by the knowledge base's own links between files, so each shows once.
- **A claim about AI accuracy.** In the latest benchmark round, the shipped model gave confident wrong answers on 21% of questions, against a release limit of 3% ([benchmark results](https://github.com/e1-rahabok/agent-e2/blob/main/benchmark/results/README.md)). The site claims nothing about AI accuracy until the release gate passes. Its authority rests on the field evidence and the author's work.
- **Beliefs too technical for a CIO.** Most of the 1,178 are about counters. The home page and the CIO brief use the author's SP5 corrections, listed below.

### The SP5 corrections, from the author

The author gave these on 2026-11-28 as the corrections the SP5 framework makes to common industry mistakes, and as what isvara.io has that nobody else has. They lead the home page and the CIO brief. Each is quoted word for word; the struck mistake is Claude's wording of the reading it corrects, for the author's review; the file holds its mechanism.

- "SLA is not measured on infrastructure". A vSphere cluster running 1000 VM does not have 1 SLA. It has 1000 SLA.
  - Struck: "Our SLA is cluster availability 99.95%."
  - Mechanism: [sla-metrics](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/concepts/sla-metrics.md)
- "Is it up? Is it fast? Is it safe?" The 3 major quantification of the present health. Quantify each. 0 - 100%.
  - A method, shown without a strike; the mistake it answers: "All green, so the estate is healthy."
  - Mechanism: [health-risk-efficiency](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/concepts/health-risk-efficiency.md)
- "Insight & Alert". Leading indicators and lagging indicators. Proactive and reactive. Master when to use which one.
  - A method, shown without a strike; the mistake it answers: "Monitoring means alerts."
  - Mechanism: [alerts-and-insights](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/outputs/alerts-and-insights.md)
- "Dashboard is personal + situational". Each person has a role. The role has questions to answer. Daily, weekly, monthly. There is a dashboard for each cadence.
  - Struck: "One dashboard for the whole team."
  - Mechanism: [dashboard-design](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/outputs/dashboard-design.md)
- "Alert is a guard rail. It's the last, not the first". Use live streaming screen + proactive daily check to gain insight and prevent alert in the first place.
  - Struck: "No alert fired, so all is well."
  - Mechanism: [proactive-operations](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/concepts/proactive-operations.md)
- The Triple See method of observability. See Contention first, then Consumption, and then Context.
  - A method, shown without a strike; the mistake it answers: "Start with utilization."
  - Mechanism: [triple-see-method](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/observability/triple-see-method.md)
- "You walk from where you stand". Implement KPI and achieve proactive operations. Then socialize SLA.
  - Struck: "Agree the SLA first."
  - Mechanism: none yet
- "Do not manage utilization". It is not something you can control. What you manage is performance and capacity.
  - Struck: "Keep utilization at 80%."
  - Mechanism: [performance-vs-capacity](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/concepts/performance-vs-capacity.md)
- "Performance & Capacity". Speed and Space. Quality and Quantity. The Yin and Yang of private cloud operations.
  - A method, shown without a strike; the mistake it answers: "Performance and capacity are one problem."
  - Mechanism: [performance-vs-capacity](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/concepts/performance-vs-capacity.md)
- "Do not automate what you cannot operate." You're just speeding up problems. Master operations by quantifying performance. 0 - 100%. Green, yellow, orange, red. Simple 25% per band.
  - Struck: "Automate first, then operate."
  - Mechanism: none yet
- "Who is the real architect of an IT system?" The owner of the hands on the keyboard figuring out the root cause when there is a massive problem that no one knows why. That's your real architect. The team who drew the architecture diagrams are not.
  - Struck: "The architect is the team that drew the diagrams."
  - Mechanism: none yet

- **What changes in the direction:** the home page leads with these eleven, one a week, starting with the SLA. They are about service levels, health, alerts, dashboards, capacity and who owns a system: a CIO's subjects. The counter beliefs, such as CPU Ready, are answered by the Book's own pages for administrators, with no struck line added. The CIO brief becomes these eleven on one page, each with the question to ask the team.
- **Four are methods, with no mistake to strike:** up, fast and safe; insight and alert; Triple See; performance and capacity. Each shows as the author's line under a plain rule, with no strike. The strike marks a mistake only.
- **Gaps:** three have no knowledge file: walk from where you stand, do not automate what you cannot operate, the real architect. Until Agent E2's knowledge base has a file for each, they appear without a "Read why" link, which breaks the rule that every correction is one click from its mechanism. Agent E2's knowledge base adds them first, from the author's words (DESIGN-2 in the workspace's [system design](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md)).
- **Re-check of the direction for a CIO:** the corrections are short, in the author's voice, and about decisions a CIO owns, so the correction direction fits them better than any of the other three. The cross-section and the live estate show resources and counters; the field journal shows the week. None of them leads with a judgement a CIO can take to the team.
- **New risk, a page of slogans:** eleven short lines read as a poster. Each line keeps its two sentences of reason beside it and a link to its mechanism, and the page shows one at a time.

## Ideas kept for later

Not scheduled in any milestone, and nothing is built for them.

- **Troubleshooting stories from the field.** The author, 2026-11-29: "Keep it as an idea. Visitors can share real world troubleshooting story. We'll give a few examples. They submit by sending an email or LinkedIn message."
  - **How it would work:** the site shows a few example stories, written by the author, each tied to the correction or article it illustrates. A visitor sends theirs by email or a LinkedIn message to the author; the site holds no form and stores nothing.
  - **Fit:** a real incident is evidence that a correction matters, and serves the goal of hope: someone else found the answer.
  - **Risks:**
    - **Privacy:** a story can name a customer, a person, a host or an IP address. The author removes them before publishing, and publishes only with the sender's consent, named or anonymous as the sender chooses.
    - **Moderation:** every story is read by the author before it appears; none is published automatically.
    - **Accuracy:** a story's diagnosis can be wrong. It is published with the article that explains the mechanism, and the author's note says where the knowledge base agrees.
    - **Load on the author:** email and LinkedIn reach the author directly, with no queue. Stories arrive the way every other message does ([write-to-us.md](../requirements/write-to-us.md)), with the subject "Story:".
    - **An address on the page:** a published email address draws spam. The address is kept from address collectors (R-WRITE-004), and a LinkedIn message needs no address on the page.
    - **Later use:** an accepted story can become a 2am incident or the example under a quote of the week.

- **A guest book.** "Sign a guest book. Your LinkedIn profile, environment size." After release 1.0. Risks: spam and security attack.

## Changes to the specification

- **In this change:**
  - The workspace's [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md): the CIO as the visitor a first visit must impress (Users), and a look of its own in place of the Signal design (SCOPE-8).
  - The workspace's [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md): the Signal design moves from Kept to Changed.
  - [visitor-experience.md](visitor-experience.md): the look is set by this document.
  - [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md): the author's taste, Q-ISVARA-4, now answered.
- **After the author's review and answers:**
  - The CIO as a visitor with a journey of its own in the visitor experience, and the home page and page wireframes redrawn from this direction.
  - Requirements, each with its test: the margin notes, the CIO brief, the board of the author's corrections, and Check a claim.
  - A look specification in place of the Signal design's tokens: faces, colours, the struck belief, motion, both themes.

## Input needed from the author

- None for the direction: Q-ISVARA-4 is answered. The review below remains.

## Review

To review: write "Reviewed" under Reply, or name a direction, a part or a risk and the change.

Reply:
