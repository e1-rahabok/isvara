# Requirements: interactive diagrams in the Book

The Book's doors as drawings with text, on the parallel site. Written from the [proposal](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/interactive-diagrams-proposal.md) the author agreed to. Every requirement here belongs to milestone M4.5, interactive diagrams, in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md). IDs are explained in the workspace's [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md). Tests named "page test" are Playwright tests in `qa/`, written in the build.

### R-DIAGRAM-001 One component draws every diagram

Why: six drawings built six ways would drift apart in look, keyboard use and text, and each would need its own review; one component makes the rules below true once (the author, 2026-11-30: agreed to the proposal's option B, interactive diagrams inside the one site).

Source: SCOPE-9 (infographics are a core feature of release 1.0); DESIGN-29 (the parallel site); [interactive-diagrams-proposal.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/interactive-diagrams-proposal.md), section Adaptations for every diagram; R-CONTENT-014 (the first infographic, which this component generalises); R-CONTENT-019 (the site's look on any screen).

Milestone: M4.5.

- Given a diagram described as data: a title, its boxes with their places taken from the author's original (R-DIAGRAM-005), its arrows, and for each box a short text and a link to a section of the Book
- When the page of a diagram opens
- Then it draws the boxes and arrows as inline SVG, with every word of the drawing as SVG text, no bitmap and no font from another host; a drawing whose original is a page in HTML is ported as HTML instead (R-DIAGRAM-005), with no bitmap and no font from another host
- And a box opens its section of the Book by a link, on click, tap and Enter, and shows a visible focus on Tab
- And hover, a tap on a phone or Enter on a focused box lights the box's arrows and shows the text of an arrow that has one; it shows no paragraph of the box's text, because the list under the drawing holds it and a second copy repeats it (E1, 2026-12-22: "Remove duplicate. The paragraph above the title \"The text of every box\" is redundant.", in the [record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-page-wording-review.md))
- And the text of every box is written under the drawing as a list with no heading above it, so search, Agent E2 and a reader without scripts read it (E1, same day: "the title \"The text of every box\" is not even needed")
- And the page of a drawing holds a title, the drawing and that list, and no small kind word above the title, no sentence under the title (except the SP5 drawing, whose words use SP5 and SDDC before any list and so need the sentence that defines them, R-WS-039), no scroll hint and no source line at the foot (E1, same day: "Remove the paragraph \"Source:\" at the bottom."; of the Level 1 page: "Remove Line 1, Line 3, and Line 4. They are not even needed."); one component draws every drawing, so the rule holds for all
- And at 375 pixels wide the page has no sideways scroll, and the drawing keeps the original's proportions at a width where its smallest text is at least 11 pixels high: when the screen is narrower than that width, the drawing sits in a frame that scrolls sideways inside itself, with no hint text (E1, 2026-12-22, on the Level 1 page: the scroll hint is not needed), and the list under the drawing holds every box's text; a drawing is never shrunk until its text is unreadable (decision: the author asked for drawings that follow the original and are not ugly, so a shrunk drawing with unreadable text and a rebuilt phone layout are both rejected; the cadence map's page is the exception, which may stack its cards, R-DIAGRAM-003)
- And the drawing follows the site's light and dark themes with the site's colours
- And the Book's own text is unchanged (CONSTRAINT-11): diagrams sit beside it

Test scenarios:
- T-DIAGRAM-001a (anywhere, page test): a fixture diagram with three boxes shows its SVG; each box is a link; a click, a tap and Enter on the focused box each open the Book section it names; Tab shows a focus ring on each box.
- T-DIAGRAM-001b (anywhere, page test; would fail if the text lived only in the SVG): the list under the fixture drawing holds every box's text, and the page's text read without scripts holds it too.
- T-DIAGRAM-001c (anywhere, page test at 375 pixels and 1,000 pixels): the page body is no wider than the screen; the only element that scrolls sideways is the drawing's frame; the smallest drawn text is at least 11 pixels high on screen inside the frame; both themes show every box with readable contrast.
- T-DIAGRAM-001d (anywhere, automated by `npm run check:drawings`): each diagram's SVG is well-formed on its own, has no `<script>`, `<foreignObject>`, `<image>` or link to another file, and a planted bitmap or external font fails and names the file.

### R-DIAGRAM-002 Every box opens a section that exists

Why: a box that opens nothing, or the wrong section, misleads the reader at the door of the Book, and a refresh of the Book can silently break it (the same rot R-CONTENT-002 guards in the course map).

Source: SCOPE-9; R-CONTENT-002; R-CONTENT-014 (every fact cites a section as a link); the proposal, section Adaptations for every diagram.

Milestone: M4.5.

- Given the file `build/website/book/diagram-map.json`, in the shape `{ "diagrams": [ { "id": "sp5", "boxes": [ { "box": "Strategy", "sections": [ { "book": "part-1", "heading": "…", "under": ["…"] } ] } ] } ] }`, with `book`, `heading` and `under` as in R-CONTENT-009 (`under` lists the headings above the section, outermost first)
- When the checks run, and when the weekly refresh runs
- Then every box names at least one section of the Book that exists, and a heading that matches two sections without `under` fails
- And a box with no section in the Book is not drawn, and the page says where the drawing stops (as R-CONTENT-014 does)
- And the weekly refresh report names a box whose section moved or vanished

Test scenarios:
- T-DIAGRAM-002a (anywhere, automated by `npm run check:book-map`, which also reads `diagram-map.json`): a fixture map with a box naming a missing section fails and names the diagram and the box; a heading that matches two sections without `under` fails; a missing, invalid or empty `diagrams` array fails and names the file.
- T-DIAGRAM-002b (anywhere, page test; would fail if a box were drawn without a source): for each of the six real diagrams, every box link resolves to a section page of the built site (R-CONTENT-031), or to a page and an anchor of it for a heading below a section, and no drawn box lacks a section.

### R-DIAGRAM-003 The six diagrams, each from what the sources say

Why: the author's drawings are the best entry to the Book today, and they disagree with each other and with Agent E2's knowledge in places; a door that states a wrong review time or pillar name would contradict the Book it opens.

Source: SCOPE-9; CONSTRAINT-11 (the Book text is the author's); the author, 2026-11-30 (agreed to the proposal, its six drawings and its settled differences); Agent E2's knowledge, [proactive-operations.md](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/concepts/proactive-operations.md) lines 49 to 52 and [overview.md](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/concepts/overview.md) lines 29 to 34; the author, 2026-12-03 (Live is 5 seconds and Monthly is 1 day, and Agent E2 is updated to match; the proactive map keeps the author's words); the author's rule of 2026-11-30 that the pillars are Availability, Performance, Security, Capacity and Value, which holds for prose; the author's file `project/sources/Ops Management.drawio` in [agent-e2](https://github.com/e1-rahabok/agent-e2), added 2026-12-03, which is the original of the pillars drawing; the author, 2026-12-03, that both finding flow drawings are valid, the original is more detailed, and Agent E2's is higher level on purpose.

Milestone: M4.5.

A seventh drawing, the health check Level 0, is R-DIAGRAM-007. An eighth, the performance Level 1, is R-DIAGRAM-008. Where the Book shows the health check drawing is R-DIAGRAM-009.

- Given the six drawings of the proposal
- When each is built, at `/infographics/<id>`
- Then the SP5 framework (`sp5`) shows Strategy, Policy, People and Process, the five pillars, Inventory and Configuration, and the Platform; each box opens its chapter of Part 1; it is also the front door of "the SP5 framework, in order" on `/learn`
- And the proactive operations map (`proactive`) is the author's drawing in the author's words and layout (R-DIAGRAM-005): the reactive band with a complaint or an alert, then the four questions Configuration issue, Availability issue, Known bugs and Consumption issue, and the proactive band with Automated Process, Insight, Modelling and Monthly Performance Baselining, both ending at the Human Expert and Remediation (vMotion VM, Reboot Windows, Restart Pod); each box opens its chapter of Part 2 or the Executive Summary
- And the cadence map (`cadence`) is the author's HTML page ported (R-DIAGRAM-005): the timeline arrow with the cadences Live, Daily, Weekly and Monthly as coloured cards, each with its review time (Live 5 seconds; Daily about 5 minutes; Weekly about 1 hour; Monthly about 1 day, the author's figures, 2026-12-03, kept in step in Agent E2); the rows Live Screen, Alerts, Dashboard and Reports; the team bars placed under the cadence where each team starts (NOC and Help Desk, L2, Security and Compliance, Capacity and FinOps, L3, Backup and DR, IT Leaders); the red dashed alert arrows from the NOC to L2 and to Security; the four information panels ported with the author's text and look, each linked to its section of the Book, except for the two worded lines that the style check flags (R-DIAGRAM-005, E1, 2026-12-08); every box links to its Book section, marked by a small icon that leaves the layout alone; at 375 pixels the page may stack the cadences, and the text list under the drawing holds each surface with its cadence; the day-to-day, daily and weekly views are panels of it, not separate drawings
- And the finding and alert flow (`alert-flow`) is the original `media/finding-flow.svg` as drawn, joined with the alert decision flow of the author's page: finding, insight or issue, alert, urgent or not, importance, notification, Daily Health Check; each stage opens its section of Part 2, Alert; Agent E2's version of the flow is a higher-level view of the same steps, valid on purpose, and neither corrects the other, so no figure or label of the original is changed
- And the pillar relations (`pillars`) are the author's file `Ops Management.drawio` (R-DIAGRAM-005), which replaces `pillar-of-operations.png`: 18 boxes, drawn with the file's positions and its two colour groups. The grey group has Contention, Utilization, Reservation, Share, Buffer, Allocation and Commitment. The yellow group has Performance, Availability, Capacity, Cost, Price, Configuration, Compliance, Security, Inventory, Sustainability and Value. Share and Buffer are separate boxes. The file's arrows are drawn between the same boxes. The file's tooltip of a box or an arrow is its short text: 15 of the 18 boxes and 13 of the 32 arrows have one; Reservation, Configuration and Share and 19 arrows have none, and carry no short text until the author gives it (items B1 and B2 of [book-vs-agent-e2.md](book-vs-agent-e2.md), part B, for the author's side-by-side review). A box lights its arrows and opens its chapter. The names Security and Value hold in prose; the drawing keeps Compliance, Security, Cost, Price and Value as the file draws them, because the drawing is the author's original and the file wins over the earlier rule that the drawing shows no Compliance box and has a Value box only; that earlier rule was wrong (the author, 2026-12-03: "No box title compliance is a wrong rule. There only 5 pillars of operations. Obviously, as the diagram gets details, additional boxes will appear. This thing is a logical drilling down of typical diagrams."): the five pillars are the top level, and the other boxes are the detail the drawing shows as it drills down, so a Compliance box is allowed. The list under the drawing may say which five boxes are the pillars, in prose outside the drawing
- And the consumer and provider view (`consumer-provider`) shows the tenant portal, IaaS management, private cloud operations, cloud platform management, security operations and virtualization; each box opens its chapter of Part 4 or Part 1
- And a review time, a pillar name or a duration that differs from Agent E2's knowledge is not drawn: Agent E2's value wins, and the Word book's own text is not changed; the pillars drawing is the exception for box names, which are the author's file's, while every prose line names the pillars as Agent E2 does
- And no drawing's page carries a source line or a not-official note (E1, 2026-12-22, in the record of R-DIAGRAM-001); this replaces the earlier line that each drawing named the Book's 5th edition and said the guide is not an official Broadcom or VMware publication

Test scenarios:
- T-DIAGRAM-003a (anywhere, page test; would fail if a drawing kept a figure Agent E2 corrects): the test reads the four cadence cards and the list lines under the cadence drawing, and not the four information panels, because the panels hold the author's own text and stay equal to the original (R-DIAGRAM-005), except the one line of the Export panel that E1 allowed to be reworded (2026-12-08); in those cards and lines the cadence drawing's text holds "5 seconds", "5 minutes", "1 hour" and "1 day" as review times and none of "10 minutes", "2 hours" or "0.5 day" as a review time; a refresh interval or a response time, such as "10 seconds" in a panel, is not a review time and the test does not read it; the page's own note of corrected facts (R-DIAGRAM-005) may name the original's figure as replaced, and fails when it presents "0.5 day" as the Monthly review time; the pillars drawing has exactly the 18 boxes of `Ops Management.drawio`, with Share and Buffer as two boxes, and a drawing that merges them, drops Compliance or adds a box fails (see T-DIAGRAM-005d).
- T-DIAGRAM-003b (anywhere, page test): each of the six pages exists at its address, shows its drawing and its list of box texts, and none of a kind word, an intro sentence, a scroll hint, a heading above the list, a source note and a not-official note; the SP5 drawing's boxes open Part 1 chapters.
- T-DIAGRAM-003c (anywhere, page test): the finding and alert flow shows one drawing for the finding flow and the alert decision flow, and no second drawing of either exists.
- T-DIAGRAM-003d (anywhere, automated by `npm run check:diagram-facts`; would fail if a review time drifted): the review times (Live, Daily, Weekly, Monthly) of the cadence drawing and the five pillar names in the prose list under the pillars drawing are stored in `build/website/site-logic/infographics/facts.json`; the check reads Agent E2's export at the commit `build/website/book/export-pin.json` names, takes the times from `sp5-framework/concepts/proactive-operations.md` (the Live time from its line on the NOC live screen) and the pillar names from `sp5-framework/concepts/overview.md`, and fails and names the drawing and the value when `facts.json` differs; a planted wrong time fails.

### R-DIAGRAM-005 Each drawing keeps the layout of the author's original

Why: the author drew these six drawings, knows them by their shape, and found the cadence map rebuilt as a different diagram, although it was already HTML (the author, 2026-12-03: "you butchered the cadence map. It was ALREADY in HTML, why did you need to redesign it?"). A door the author does not recognise is not the author's drawing.

Source: SCOPE-9; CONSTRAINT-11; the author, 2026-12-03; the workspace's [conversions.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/method/conversions.md); the originals in the author's repository [private-cloud-explained](https://github.com/e1-rahabok/private-cloud-explained): `docs/cadence-map/index.html` (the cadence map, and the gallery that holds the proactive operations, consumer and provider, SP5, pillar and day-to-day drawings), `media/sp5-framework.svg`, `media/finding-flow.svg`, `media/proactive-operations.png`; and for the pillars drawing the author's file [Ops Management.drawio](https://github.com/e1-rahabok/agent-e2/blob/main/project/sources/Ops%20Management.drawio) in agent-e2 (commit 5a0826f, the author, 2026-12-03), which replaces `media/pillar-of-operations.png` because the PNG lacked Share.

Milestone: M4.5.

- Given a drawing of R-DIAGRAM-003 and its original in the author's repository
- When the drawing is built
- Then each element of the original (box, band, arrow, colour group, label, panel) is present at the original's relative position, with the original's grouping and reading order
- And a drawing whose original is HTML (the cadence map) is ported as HTML with the original's panels, each linked to its section of the Book; a drawing whose original is a bitmap or an SVG is redrawn as SVG at the original's positions
- And the only differences are the facts that R-DIAGRAM-003 names as corrected, each listed on the drawing's page with its reason, and the link of each box to the Book
- And the gallery of the author's page is not one page that holds its drawings as a set; the six drawings of R-DIAGRAM-003, among them the proactive operations, consumer and provider, SP5 and pillar drawings, each have their own page (the author agreed to the six); the gallery's other drawings (basic terminology, health, observability) are not pages in M4.5; Book pages of the SP5 framework part may show any drawing as a figure, and the build of such a page decides which, with the author's review (decision: this reads the author's words as against a gallery page, not against the six agreed pages; the author, 2026-12-03: "The gallery is for you to use in the book pages. It's not meant to go together as 1 set in a page by itself. It's part of The SP5 Framework.")
- And a port or redraw follows the original closely: a drawing that looks cruder or less tidy than the original fails (the author, 2026-12-03: "ensure you follow the original. Do not create ugly diagram.")
- And no element is invented: a box, arrow or group the original does not hold is not drawn
- And two lines of the cadence map, and no other text of any drawing, may be reworded in plain English that a VMware administrator would use (E1, 2026-12-08, in [round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md): "Your English is better than mine as English is my 2nd language. Put a VMware expert hat, and do not use LLM-lese or AI Speak."). This is the one exception to keeping the author's words (E1, 2026-12-03). The Live card line that says L1 Staff is given the power to perform L1 analysis reads "L1 Staff can perform L1 analysis to reduce escalation to L2", and the Export panel line about educating users on using a dashboard reads "teach users to use a dashboard". The rest of each line stays as the author wrote it. Any other word that the style check flags in the author's text goes to the author first and is not reworded

Test scenarios:
- T-DIAGRAM-005a (anywhere, page test; would fail if a drawing were redesigned): for each of the six drawings, `qa/diagram-originals/<id>.json` lists the original's elements with their label and their position as a share of the drawing's width and height, read from the original; the page test finds each label in the built page and fails and names the drawing and the element when its position differs by more than 3 percentage points, when it is missing, or when the page draws a box or arrow that the list lacks and the corrected-facts list does not name.
- T-DIAGRAM-005b (anywhere, QA by hand, recorded in QA's report): QA opens each original and the built drawing side by side in a real browser at 1,300 pixels and at 375 pixels, with screenshots of both, and fails the build for an element that moved, vanished or was invented, or a colour group that changed.
- T-DIAGRAM-005d (anywhere, page test; would fail if Share and Buffer were merged or a box were lost): `qa/diagram-originals/pillars.json` is generated from `Ops Management.drawio` at the agent-e2 commit that `build/website/book/export-pin.json` names or from a committed copy checked against it; the page holds the 18 boxes with each tooltip of the file as its short text (Reservation, Configuration and Share and 19 arrows have none, and none is shown for them), the arrows between the same boxes, the grey group of 7 and the yellow group of 11; a planted merge of Share and Buffer, or a missing Compliance box, fails and names the box.
- T-DIAGRAM-005c (anywhere, page test): the cadence map's page holds the four cadence cards with their review times, the four row labels, the seven team bars under their cadences, the two alert arrows, the four information panels, each linked to the Book, and a link on every box.
- T-DIAGRAM-005e (anywhere, page test; would fail if the flagged words came back or other author text were reworded): the cadence map's page holds the two reworded lines above, holds no form of the flagged verb, and every other line of the four panels equals the original's text; the two rewordings are in the page's note of corrected facts.

### R-DIAGRAM-004 Diagrams are not indexed until the author reviews them

Why: the author reviews each drawing, every box's link and every fact, and the parallel site must not show an unreviewed drawing as reviewed or hand it to search engines (the author, 2026-11-30: one review per drawing; 2026-12-01: reviews are one final batch).

Source: SCOPE-9; CONSTRAINT-10 (the author approves before a switch-over); R-CONTENT-014 (the draft rule of the first infographic); R-CONTENT-012 (the draft rule of courses); R-CONTENT-018 (reviews in one final batch).

Milestone: M4.5.

- Given a diagram whose `reviewed` field in `diagram-map.json` is empty
- When its page opens on the parallel site
- Then it shows no remark about its review status (E1, 2026-12-07, in [round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md): no draft remark shows), carries `noindex`, and no menu, sitemap, `llms.txt` or search result lists it; on isvara.io it is not shown at all, except a diagram whose entry carries `openBeforeReview` (R-DIAGRAM-007): on isvara.io it opens at its own address only, with `noindex`, and still no menu, sitemap, `llms.txt`, search result or link lists it
- And the Book's pages no longer link to a diagram (E1, 2026-12-07, in [round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md): the line of meta tags above the title goes); a diagram is reached from its own address, from `/learn` (the SP5 drawing only); the other five drawings have no link from a page until their text passes the page-writing check, which a link would put them under (E1's ruling leaves this gap)
- And only the author's word, recorded in the project chat, sets a `reviewed` date, and the check fails a date without a line of the author's word in the interview rounds that names that diagram and says it is reviewed; the interview rounds are the files `spec/author-input/interview-round-*.md` of the workspace, which the check reads from the workspace clone that the cross-repo workflow checks out, or from the folder named by the variable `INTERVIEW_ROUNDS`, and the check fails when a `reviewed` date is set and the rounds cannot be read
- And the review page for M4.5 lists the six diagrams for the final batch (R-CONTENT-018)

Test scenarios:
- T-DIAGRAM-004a (anywhere, page test and sitemap check; would fail if an unreviewed drawing were indexed): each of the six real pages shows no draft remark and carries `noindex`; none is in the sitemap, `llms.txt` or search results; a fixture diagram with a `reviewed` date is indexed.
- T-DIAGRAM-004c (anywhere, page test; would fail if a draft showed on isvara.io or in the Book of the live site; written before 2026-12-08, when isvara.io moved to the project `isvara-next`): built as isvara.io (`VERCEL_ENV` production for the project that serves isvara.io), the six addresses answer 404 and no page links them, and a fixture diagram with `openBeforeReview` and no `reviewed` date answers with `noindex`, is in no sitemap and has no link from any page; built as the parallel site, `/learn` links the SP5 drawing with no mark, the six addresses answer, and a fixture diagram with a `reviewed` date shows it the same way; a Book page links no diagram.
- T-DIAGRAM-004b (anywhere, automated by `npm run check:book-map`, on fixture interview rounds; would fail if a date were set without the author's word): a `reviewed` date with no line of the author's word that names the diagram fails and names it; a line that names the diagram without saying it is reviewed (for example "the cadence map needs a second box") fails the same way; a line that names the diagram and says "reviewed" passes; with the rounds unreadable and a date set, the check fails and says so.

### R-DIAGRAM-006 Five text-heavy pages show a drawing in place of prose

Why: the site is mostly text and holds few infographics. A reader scans a drawing faster than a paragraph, and the product's own pages are the author's to design, not Book text, so a drawing can replace their prose.

Source: E1, 2026-12-03: "The overall website is already full of text and not enough infographic."; E1, 2026-12-03: "No need. Vercel ranking is misleading. You decide as you're the architect. Update the spec so we're doing SDD"; R-DIAGRAM-001, R-DIAGRAM-004; DESIGN-7.

Milestone: M4.

The architect's choice of pages, by the amount of prose a reader meets before the point (word counts of the page code on 2026-12-03) and by the page's role in a first visit. No traffic figure decides it.

| Page | Words | The drawing replaces |
| --- | --- | --- |
| Home | about 1,650 | the paragraphs on how the Book, the Workshop, the Adapter, Agent E2 and PCM fit: one product map whose boxes link to their pages |
| Manual | about 850 | the two deployment paths in prose: one drawing of both, with the install guide as the link of each box |
| Applications | about 770 | the lines under its existing drawing: they become the drawing's box labels |
| MCP | about 1,640 | the description of tools, resources and section addresses: one flow from a client's call to the answer |
| Leaders | about 320 | the outcome sentences: a few number tiles, each number from the export (R-CONTENT-001) |

- Given each of the five pages
- When a reader opens it
- Then a drawing from the one component of R-DIAGRAM-001 comes before the prose it replaces, and that prose is removed, not kept beside the drawing
- And every box opens a section or page that exists (R-DIAGRAM-002), and every number on it comes from the export (R-CONTENT-001)
- And the drawing's text passes the page-writing check (R-WS-039) and names no one as the speaker (R-CONTENT-027)
- And each drawing is left out of search engines until the author reviews it (R-DIAGRAM-004)

Test scenarios:
- T-DIAGRAM-006a (anywhere, page test, to write): on each of the five pages, the first drawing precedes the first paragraph of the replaced topic and its text holds every box name of the table's row.
- T-DIAGRAM-006b (anywhere, page test, to write): no replaced sentence remains on the page; the page's word count falls by at least the words of the sentences the table names.

### R-DIAGRAM-007 The health check Level 0 drawing opens from the Health section and the Daily Health Check

Why: the author named two types of health check on 2026-12-22 ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-health-check-types.md); it refines the earlier "only 1 Health Check"): the check by the system, done daily as a snapshot of the environment, and the check by a human, a VMware System Admin, ideally twice a day, with weekly and monthly checks added by the human. The Book's Daily Health Check section covers the daily check by the system. The Book's Health section tells a reader what health is. The four questions and their order, which the author's Level 0 drawing shows, join the two, so a reader meets the drawing in both places.

Source: E1, 2026-12-22 ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-level-0-health-check.md)): "Draw a Level 0 diagram. It's called Health Check. See attached. This is the starting line.", "Review the content. Decide where to place." and "There is only 1 Health Check. It's done daily, not on-demand and not weekly." (refined the same day, see the Why line) and "Level 0 is just concept."; Agent E2's [health-check-level-0.md](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/concepts/health-check-level-0.md); R-DIAGRAM-001, R-DIAGRAM-002, R-DIAGRAM-004, R-DIAGRAM-005; R-CONTENT-001; CONSTRAINT-11.

Milestone: M4.5.

- Given the Level 0 file in Agent E2's export at the pinned commit: its two columns (Present Health, Now, Reality. Actual.; Future Health, Future, Risk. Potential.), its steps (Is it up?, Is it fast?, Is it safe?, and Will it be enough?) with the management and the meaning of each, its one arrow from Now to Future, and its note on risk
- When the page `/infographics/health-check-level-0` opens
- Then the page draws the meaning of the author's drawing, and the site designs its look (the author's ruling of 2026-12-23 in the [record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-23-a-given-diagram-is-correct.md): "I only focus on the functional or meaning. I don't make it beautiful. You do that part as you're the UX designer."): Present Health on the left and Future Health on the right as two cards, one arrow from the Now chip to the Future chip, the three questions with their management in numbered rows under Present Health, Will it be enough? with Capacity Management under Future Health, and the author's note as a callout; on a narrow screen the same cards stack with the arrow turned down, so that nothing is hidden or scrolled; no group, word or arrow is added, dropped, merged or renamed, and the page carries no note about the author's wording
- And every word, the arrow and the meaning of each step come from the export, with no copy kept in this repository (R-CONTENT-001); only the positions are kept here
- And Present Health and Future Health open the Book's Health section (Part 1, SP5 Framework); Is it up?, Is it fast?, Is it safe? and Will it be enough? open the pillar sections Availability, Performance, Compliance and Security and Capacity (Part 1, SP5 Framework: Pillars); the author confirmed this mapping on 2026-12-22 ("Confirm.", in the [record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-level-0-health-check.md))
- And the page of the drawing links to the two places where it applies, the Book's Health section and its Daily Health Check section; a Book page links to the drawing's own page only after the author reviews it, since R-DIAGRAM-004 allows no link from a Book page before then (E1, 2026-12-07); the Book's text is unchanged (CONSTRAINT-11); the one place the Book shows the drawing itself is R-DIAGRAM-008
- And the page shows the title "Health check" and the drawing's text names no level: the words "Level 0" to "Level 4" are the author's labels and appear in no title, heading, text or picture text of the page (E1, 2026-12-22, in the record of R-DIAGRAM-001); the box texts shown are Agent E2's, shortened there on the same day
- And the drawing's text is the concept only: it names no task and no one who does it, neither a person nor a machine (the author, 2026-12-22: "Level 0 is just concept. It's not showing actual task. Man or Machine is rather irrelevant."); the daily, snapshot and trend points belong to the Daily Health Check section
- And the drawing is left out of search engines until the author reviews it (R-DIAGRAM-004)
- And the drawing opens on isvara.io at its own address before the author's review, so that the author reviews it there: its entry in `diagram-map.json` carries `openBeforeReview`, and on isvara.io the page carries `noindex` and is in no menu, sitemap, `llms.txt`, search result or link (E1, 2026-12-22: "For small changes + fixes like this, directly to isvara.io."; "The only work in the parallel site is the Build Your AI, as that's is not good yet.", in the [record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-isvara-next-not-needed.md)); the six other drawings keep R-DIAGRAM-004 as written

Test scenarios:
- T-DIAGRAM-007a (anywhere, page test): the page shows six places that open the Book and one arrow, with no word on the arrow and no box; the list under the drawing holds the text of every place.
- T-DIAGRAM-007b (anywhere, page test, to write; would fail if a word were drawn from a copy kept here): with the export's Level 0 file changed in a fixture, the drawing and its list change with it; a third column in the file fails and says so.
- T-DIAGRAM-007c (anywhere, automated by `npm run check:book-map`, to write): each of the six boxes opens a section that exists; the page of the drawing links to the Health section and to the Daily Health Check section, and no Book page links to the drawing before the author's review.
- T-DIAGRAM-007f (anywhere, automated by `npm run test:diagrams` on `qa/diagram-originals/health-check-level-0.json`, the author's drawing read from its cells; would fail if the page added, dropped, merged, renamed or moved a word, a place or the arrow): in both layouts the words equal the author's words after the two listed changes (punctuation at the end of a word is not compared); the questions keep their order; Present Health is at the left of Future Health and Now at the left of Future, or above them in the stacked layout; the arrow starts at Now and ends at Future; a planted extra word, or a swap of the two sides, fails.
- T-DIAGRAM-007e (anywhere, page test): the page's visible text holds no "Level 0" to "Level 4", and its title and browser tab read "Health check".
- T-DIAGRAM-007d (anywhere, page test): built as isvara.io before review, the page answers, sends `noindex`, is not in the sitemap, `llms.txt` or search results, and no page links it; the six other drawings answer 404.


### R-DIAGRAM-008 The performance Level 1 drawing opens the Level 2 flows

Why: the author asked on 2026-12-22 that the Level 1 drawing opens the Level 2 flows, as the Level 0 drawing opens its Book sections ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-level-1-links-and-route-to-isvara-io.md)). The drawing is a map of which object to look at next, so each object's slow flow is its next step.

Source: E1, 2026-12-22: "Level 1 diagram should be clickable to Level 2. You've done this actually in the past, so continue that." and "Direct to isvara.io."; E1, 2026-12-21: "Diagram is correct now." ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-21-performance-level-1-diagram.md)); Agent E2's [performance-level-1.md](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/performance/performance-level-1.md), section Next flow of each box; R-DIAGRAM-001, R-DIAGRAM-004, R-DIAGRAM-005; R-CONTENT-001; CONSTRAINT-11.

Milestone: M4.5.

- Given the Level 1 file in Agent E2's export at the pinned commit: its boxes, its arrows with their labels and the kind of each box (a score, or none yet), and its section Next flow of each box
- When the page `/infographics/performance-level-1` opens
- Then the page draws every box and every arrow of the file as inline SVG with every word as SVG text, each arrow with its label, the arrows that the file marks as known by the host only in red, and the boxes with no score yet dashed and grey
- And a box that has a Level 2 flow opens that flow's page (`/knowledge/` and the flow's id) on click, tap and Enter, with a visible focus on Tab; a box with no Level 2 flow stays plain, drawn and not a link; Guest OS has two flows, so it offers two links, Windows and Linux, and its box opens neither by itself
- And a box is linked only when its flow exists as a page of the site, and a flow the file names that has no page is listed by `npm run check:flow-links`, which fails the build
- And every box name, arrow, label, score and flow comes from the export, with no copy kept in this repository (R-CONTENT-001); only the places of the boxes are kept here
- And the list under the drawing holds, for every box, its role, its score when it has one, and a link for each flow, so a reader without scripts reads the same; the page has no heading over the list, no line naming its source, and no paragraph that repeats the list (E1, 2026-12-22, on the Level 0 page: "The paragraph above the title is redundant", "the title is not even needed", "Remove the paragraph Source:")
- And the page shows the title Performance Troubleshooting, the drawing and the list, with no label above the title, no sentence under it and no scrolling hint (E1, 2026-12-22, on the Level 1 page: "Remove Line 1, Line 3, and Line 4. They are not even needed." and "Line 2 change to \"Performance Troubleshooting\""); this changes the visible hint of R-DIAGRAM-001 for this page, and the frame still scrolls sideways when the screen is narrower than the drawing
- And no word a reader sees names a level, such as Level 0 or Level 1 (E1, 2026-12-22: "Remove the word Level 0, Level 1, etc as this is just for me to tell you. These levels are irrelevant to readers."); the address may keep it
- And at 375 pixels wide the page has no sideways scroll outside the drawing's frame, which scrolls sideways inside itself with a visible hint, and the smallest drawn text is at least 11 pixels high
- And the page is built on isvara.io and on the parallel site, and sends `noindex` until the author reviews it on isvara.io (E1, 2026-12-22: "directly to isvara.io"; this changes R-DIAGRAM-004's "not built on isvara.io" for this page only, because the author reviews on isvara.io itself); no Book page links to it before that review (R-DIAGRAM-004), except the Book's figure of the health check drawing (R-DIAGRAM-010)
- And the Book's text is unchanged (CONSTRAINT-11)

Test scenarios:
- T-DIAGRAM-008a (anywhere, page test): the page shows the boxes and arrows of the file; the arrows the file marks as host-only are red; the list holds the role and score of every box except a box whose role only says the model has no line for it yet (Datastore cluster), the page does not list the boxes that have no flow, and no word shows a level number; under the list stands one link, the word "Reference", that opens the file in the Agent E2 repository (E1, 2026-12-22: "Remove these lines ... Replace \"The boxes, arrows, scores and flows come from the Agent E2 file Performance Level 1.\", with a word \"Reference\". Make it a link that opens the actual page in Agent e2.").
- T-DIAGRAM-008b (anywhere, page test; would fail if a box were drawn or linked from a copy kept here): with the export's Level 1 file changed in a fixture (a box renamed, a flow removed, an arrow label changed), the drawing, the links and the list change with it.
- T-DIAGRAM-008c (anywhere, page test): Cluster, ESXi host, Resource pool, VM, Datastore, Port group, Distributed switch and vSphere VM Folder each open their flow; Guest OS shows a Windows link and a Linux link; Datastore cluster, Business Application, Kubernetes and Applications are not links.
- T-DIAGRAM-008d (anywhere, automated by `npm run check:flow-links`): every flow the file names has a page; a planted missing flow fails and names it.
- T-DIAGRAM-008e (anywhere, page test at 375 pixels and 1,000 pixels): no sideways scroll outside the frame; text at least 11 pixels high; both themes show every box with readable contrast.
- T-DIAGRAM-008f (anywhere, page test): the page sends `noindex` and no Book page links to it.

### R-DIAGRAM-009 The Book's section SP5 Framework: Pillars opens with the Level 0 drawing

Why: the author placed the drawing. The section already says what a chief officer cares about, in this order: the system is up, it is fast, it is safe. The Level 0 drawing shows the same chain, so it is the picture for that text.

Source: E1, 2026-12-22 ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-level-0-in-the-book.md)): "For the isvara.io, I expect you to propose. The book is a good start." and, to the proposal of the start of Part 1, section "SP5 Framework: Pillars", before the list of the five pillars: "Agree"; R-DIAGRAM-007; R-CONTENT-001; CONSTRAINT-11.

Milestone: M4.5.

- Given the Level 0 drawing of R-DIAGRAM-007 and the Book page "SP5 Framework: Pillars" (Part 1)
- When a reader opens that page, on isvara.io or on any other deployment
- Then the drawing comes right after the section's heading and before its first paragraph, with each box a link to the section R-DIAGRAM-007 names for it
- And under the drawing is the author's text of each box, read from Agent E2's export (R-CONTENT-001); Claude writes no new text for the page, and the Book's own sentences are unchanged (CONSTRAINT-11)
- And this is the only place: no other Book page shows the drawing, and no Book page links to the drawing's own address
- And the placement is the author's word, so it holds on isvara.io although the drawing has no review date (it overrides, for this one placement, the line of R-DIAGRAM-004 that keeps a drawing off the Book's pages until its review); the drawing's own page keeps its `noindex` until the review (R-DIAGRAM-007)

Test scenarios:
- T-DIAGRAM-009a (anywhere, page test, to write): the built page of the section holds one drawing with six boxes, placed after the heading and before the first paragraph, each box a link; the text under it holds the question and meaning of every box.
- T-DIAGRAM-009b (anywhere, rule on a fixture; would fail if the figure went to another page or stayed off isvara.io): a page named by an entry's `place` gets the figure, any other page gets none, and built as isvara.io the figure is still there.
- T-DIAGRAM-009c (anywhere, page test): no other Book page holds a drawing from `diagram-map.json`, and none links `/infographics/health-check-level-0`.

### R-DIAGRAM-010 The health check drawing and the performance drawing link to each other

Why: a reader of the health check drawing needs a way to the performance drawing, and a reader of the performance drawing needs a way back to the larger picture. The marker on a box already tells a reader that the box opens, so the key needs no line for it.

Source: E1, 2026-12-22 ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-health-check-and-performance-links.md)): "From the larger picture, how to get here? From here, how to see the larger picture? Attached is yet another example of verbosity. A visitor will naturally click as there is already an marker on the box."; R-DIAGRAM-007, R-DIAGRAM-008, R-DIAGRAM-009; CONSTRAINT-11.

Milestone: M4.5.

- Given the health check drawing (R-DIAGRAM-007) and the performance drawing (R-DIAGRAM-008)
- When a reader opens the health check page, or the Book's section SP5 Framework: Pillars (R-DIAGRAM-009)
- Then the box "Is it fast?" opens the performance page at `/infographics/performance-level-1`; the entry of the box in `diagram-map.json` names it in `opens`, and the list under the drawing still links the Book's section Performance
- And the performance page has one link, "Health check", above the drawing, that opens `/infographics/health-check-level-0`, with no sentence around it
- And the key under the performance drawing holds no line for the marker on a box (the author: "A visitor will naturally click as there is already an marker on the box."); no other drawing has such a line
- And the author's word lets the Book's figure link to the performance page before the author's review, as R-DIAGRAM-009 did for the figure; it overrides, for this one link, the lines of R-DIAGRAM-004 and R-DIAGRAM-008 that keep a Book page from linking the performance page; no other Book page links it

Test scenarios:
- T-DIAGRAM-010a (anywhere, rule on a fixture): the key of the performance drawing has no line for the marker, and each linked box keeps its marker.
- T-DIAGRAM-010b (anywhere, page test): the performance page holds the link "Health check" to the health check page, and the words "opens its flow" appear nowhere.
- T-DIAGRAM-010c (anywhere, page test): on the health check page and on the Book's figure, the box "Is it fast?" is a link to the performance page; `npm run check:book-map` fails on an `opens` that is not the address of a drawing.

### R-DIAGRAM-011 Each box that opens shows the marker, and its name says where it goes

Why: the author's rule of 2026-12-22 is that the marker on a box is the cue that it opens, so a drawing needs no words for it; the health check drawing had no marker, and its box "Is it fast?" was named for screen readers as a section of the Book while it opens the performance page.

Source: SCOPE-9; E1, 2026-12-22 ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-marker-on-health-check-boxes.md)): "A visitor will naturally click as there is already an marker on the box."; R-DIAGRAM-007, R-DIAGRAM-010.

Milestone: M4.5.

- Given the health check drawing (R-DIAGRAM-007)
- When it is drawn
- Then each box that opens shows the circled arrow of the performance drawing at its top right corner, and the drawing adds no legend or key text for it
- And a box that opens another drawing of the site is named for screen readers "<box>: open its drawing", and a box that opens a section of the Book "<box>: open its section of the Book"
- And no word of the page shows "Level 0" to "Level 3"

Test scenarios:
- T-DIAGRAM-011a (anywhere, rule on a fixture): each box of the health check drawing has the marker, "Is it fast?" is named as a drawing, and the drawing has no key line.

### R-DIAGRAM-012 Each flow of Agent E2 is drawn from its own chart, with no text under the drawing

Why: the author named two formats on 2026-12-23. Agent E2 keeps the Mermaid chart with the flow's text, which the model reads and the author reviews. isvara.io shows the same flow as a drawing for a VMware administrator. A second copy of the steps would drift from the file, so the drawing is made from the chart in the file and nothing else ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-23-two-formats-for-flows.md)).

Source: E1, 2026-12-23: "In isvara.io for VMware admin to read. Ideally SVG so it looks professional. No need text underneath as there is no LLM."; E1, 2026-12-23: "As I said a few times, there are 2 formats or visual: 1. Agent E2 ai-knowledge for E1 to review. Can be mermaid as the LLM consumes the text underneath right?" (same record); R-DIAGRAM-001, R-DIAGRAM-004; R-CONTENT-001; CONSTRAINT-11; agent-e2's R-E2-055.

Milestone: M4.5.

- Given the 10 object flows and the 14 technology flows in Agent E2's export at the pinned commit, each with a chart in its section Flow
- When the page `/infographics/flows/<file name of the flow>` opens, for example `/infographics/flows/vm-cpu-slow`
- Then the page draws every step, every arrow and every arrow label of that chart as inline SVG, in the order of the chart, with every word as SVG text and no bitmap or font from another host
- And a solid arrow stays solid, a dashed arrow stays dashed, a box drawn as a diamond in the chart is a diamond, and a group of steps that the chart puts in a frame (the Problem group of VM slow) is drawn in a frame with its name
- And no step, arrow or label is added, dropped, reworded or reordered: every box shows the words of its box in the chart, a hand-off box included (a hand-off box shows its chart text, such as "Windows flow", and not the title of the flow it opens)
- And the places of the boxes are computed at build time from the chart by a layered layout (the library dagre, which runs at build time only and adds no script to the page); no coordinate of a flow is written by hand, so a changed chart changes the drawing at the next build
- And the page holds the title (the file's own title), the way back (R-DIAGRAM-013), the drawing and one link, the word "Reference", that opens the file in the Agent E2 repository; it holds no list or paragraph of the steps under the drawing, because no model reads this page (this changes R-DIAGRAM-001's text under the drawing for these pages only)
- And a reader with a screen reader hears the steps in the order of the chart: the SVG has a title and a group name, each step is real text in that order, and each hand-off box is a link named "<its words>: open its drawing"
- And no word a reader sees names a level, such as Level 2 or Level 3
- And the look is Claude's to design: spacing, colour, shape, type and alignment are made as a professional drawing, while the meaning (steps, words, arrows, order) stays as the chart says (E1, 2026-12-23: "When I give you a diagram, I only focus on the functional or meaning. I don't make it beautiful. You do that part as you're the UX designer."; [record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-23-format-diagrams-professionally.md))
- And the drawing follows the site's light and dark themes with the site's colours, and the page sends `noindex` until the author has reviewed it on isvara.io (R-DIAGRAM-004, changed for these pages as it was for R-DIAGRAM-008)

Test scenarios:
- T-DIAGRAM-012a (anywhere, rule on all 24 charts): every chart parses; the drawing holds the same set of steps with the same words, and the same set of arrows with the same style and labels, as the chart.
- T-DIAGRAM-012b (anywhere, rule on a fixture; would fail if a drawing were kept as a copy): with the export's chart changed in a fixture (a step renamed, an arrow removed, an arrow made dashed), the drawing changes with it.
- T-DIAGRAM-012c (anywhere, automated by `npm run check:flow-drawings`): a chart that uses a form outside the supported ones (the supported forms are in the design note [design/flow-drawings.md](../design/flow-drawings.md)) fails the build and names the flow and the line; a planted bitmap, script or external font fails and names the file.
- T-DIAGRAM-012d (anywhere, page test): the page holds no text outside the title, the way back, the drawing and the word "Reference"; the steps read in the order of the chart through the accessibility tree; no word shows a level number; the page sends `noindex`.

### R-DIAGRAM-013 A hand-off step opens the other flow's drawing, and every page leads back up

Why: the author, 2026-12-22: "Level 2 file has links to the level 3 files. So in VM slow, there is 1 step called (CPU Slow). If I click it, it opens VM CPU slow." and "Level 3 will be interconnected" ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-level-2-calls-level-3.md), [record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-four-levels.md)). Flows hand off to several other flows, so a reader who arrives from one needs to know the way back up without relying on the browser's back button.

Source: SCOPE-9; DESIGN-37; E1, 2026-12-22 (the two records above); E1, 2026-12-22, on Level 1: "Level 1 diagram should be clickable to Level 2."; R-DIAGRAM-008, R-DIAGRAM-010, R-DIAGRAM-011; agent-e2's R-E2-061.

Milestone: M4.5.

- Given a chart whose dashed arrows end at boxes with a `click` line (the chart's own hand-offs), and Level 1's section Next flow of each box
- When a flow is drawn
- Then each box that a `click` line names, reached by a dashed arrow or a solid one, is drawn as a rounded box with the circled arrow of R-DIAGRAM-011 at its top right corner, with the words of its box in the chart, and it opens that flow's drawing on click, tap and Enter, with a visible focus on Tab; the address comes from the path of the `click` line, which names the flow's file
- And a hand-off to a flow with no drawing yet opens that flow's text page (`/knowledge/` and the flow's id), so a link never ends in an error; once all 24 drawings exist, no link goes to a text page
- And a Level 1 box that has a flow opens that flow's drawing when the flow has one, and its text page otherwise (this changes R-DIAGRAM-008's link target, and its check, `npm run check:flow-links`, accepts either)
- And the line above each drawing, no sentence, lists the pages that open this flow: the Level 1 page "Performance Troubleshooting" when one of its boxes names this flow, and each flow whose chart has a `click` line to this one, each as a link in alphabetical order after the Level 1 page; the list is made at build time from the charts and the Level 1 file, and no copy of it is kept
- And the Windows and Linux flows, which VM slow opens, show the same line
- And a cycle of hand-offs (two flows that open each other) is drawn and linked like any other, with no loop in the page

Test scenarios:
- T-DIAGRAM-013a (anywhere, page test): on the drawing of VM slow, the boxes of the chart's hand-offs (VM CPU slow, VM Memory slow, VM Storage slow, VM Network slow, Windows flow and Linux flow) are links showing those words, each opening its flow's drawing or, until it exists, its text page; Enter, click and tap each open it.
- T-DIAGRAM-013b (anywhere, page test): on the drawing of VM CPU slow, the line above the drawing links VM slow and every other flow that hands off to it; on the drawing of VM slow it links Performance Troubleshooting; the links are computed from the charts: a fixture with one more hand-off adds one link.
- T-DIAGRAM-013c (anywhere, automated by `npm run check:flow-links`): every `click` target of every chart and every flow of Level 1 resolves to a drawing or a text page; a planted missing flow fails and names it.

### R-DIAGRAM-014 The page of a flow drawing fits every screen

Why: a flow of 12 to 14 steps is tall, and a flow with branches is wide; a drawing that is hard to read on a laptop or a phone fails the reader it is made for (the other drawings of the site follow the same rule).

Source: SCOPE-9; R-DIAGRAM-001, R-DIAGRAM-008; E1, 2026-12-22, on Level 0 and Level 1 pages: no label above the title, no sentence under it, no scrolling hint.

Milestone: M4.5.

- Given a flow drawing (R-DIAGRAM-012)
- When it is shown at 375, 768 and 1,280 pixels wide, in the light and in the dark theme
- Then the page has no sideways scroll outside the drawing's frame; the frame scrolls sideways inside itself, with no hint text (E1's ruling of 2026-12-22), only when the drawing is wider than the screen; the smallest drawn text is at least 11 pixels high on screen
- And a step with a long name wraps inside its box, and a box never clips its words
- And text and boxes meet the contrast of the site's other drawings in both themes

Test scenarios:
- T-DIAGRAM-014a (anywhere, page test at 375, 768 and 1,280 pixels, both themes): VM slow and VM CPU slow have no page-level sideways scroll, no clipped words, and no text below 11 pixels.

### R-DIAGRAM-015 Two sample drawings come first, and the author reviews them before the other 22

Why: 24 drawings built on a guess about the look would all need rework. The two samples cover both kinds of flow: VM slow has a group frame, parallel steps and six hand-offs; VM CPU slow has branches, a stop box and hand-offs to other flows. The author reviews on the pull request's preview address (E1, 2026-12-22: "what is important is you actually show me the link so it can be reviewed") ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-review-on-preview-link.md)).

Source: E1, 2026-12-22 ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-review-on-preview-link.md)); E1, 2026-12-22, on the diagram review: show the diagram ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-22-show-the-diagram.md)); CONSTRAINT-10.

Milestone: M4.5.

- Given R-DIAGRAM-012 to R-DIAGRAM-014 and the two flows `vm-slow` and `vm-cpu-slow`
- When the first build pull request is made
- Then it builds the drawing engine and these two pages only, and its description gives the working preview address of each page with what to look at
- And the other 22 flows are drawn only after the author has reviewed the two, in a later pull request; until then their hand-off boxes open their text pages (R-DIAGRAM-013)
- And the two pages are not merged to `main` until the author says go

Test scenarios:
- T-DIAGRAM-015a (anywhere, rule on the pull request): the first build pull request draws exactly the two named flows, and the preview address of each answers without a sign-in.
