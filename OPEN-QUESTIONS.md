# Open questions

Questions about isvara only, for the author (DESIGN-23 in the workspace's [system design](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md)). A question that binds several repositories goes to the workspace's [OPEN-QUESTIONS.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/OPEN-QUESTIONS.md). IDs are `Q-ISVARA-n` (DESIGN-23). Write the reply after `Answer:`.

## Author actions

Work only the author can do. Each is a task, not a question.

- Name the Book section for three lines of the page for leaders (R-SITE-014): "Is it up? Is it fast? Is it safe?", "You walk from where you stand", and "Performance & Capacity". Until then the page shows each line with no link, and the data check prints them.
- Review during the side-by-side comparison: two design calls Claude made on 2026-12-03. A changed page is "Updated" by itself and "Correction" only on your word (R-SITE-003). A struck mistake, which Claude drafted, shows only after you accept it, on the page for leaders, the week pages and the home page (R-SITE-012, R-SITE-014).

## Open

### Q-ISVARA-14 What happens to the questions already kept in the Blob store without an end date?

Until M5 the admin digest wrote every visitor question as a file in the Blob store, and none expires. From M5 no new file is written, and the Ask log keeps a question for 30 days (R-ASK-009). The old files hold visitors' questions and answers.

- **Working assumption:** the old files stay, and nobody reads them except the admin digest's older view. Nothing is deleted without your word.
- **Needed from you:** yes to delete them once the new digest runs, no to keep them.

Answer:

## Answered

### Q-ISVARA-19 What text belongs to the boxes of the pillars drawing that lack a tooltip or repeat another's?

What it is: your drawing file Ops Management.drawio (agent-e2, project/sources) gives most boxes a tooltip, which the parallel site shows as the box's short text. Three tooltips repeat the text of another box, which looks like a copy that was not changed, and three boxes (Reservation, Configuration, Share) and 19 of the 32 arrows have no tooltip. Why it is asked: a box that says something about another box would mislead the reader at the door of the Book.

- Sustainability says "A subset of Configuration impacts Security.", the text of Security.
- Value says "Price can move independently of cost. It has concept such as discount and progressive pricing. Use Price to discourage large unused VM.", the text of Price.
- Buffer says "Utilization serves performance and capacity differently. ... measured against usable capacity (after HA and buffer)", the text of Utilization.
- Reservation, Configuration and Share have no tooltip. The 19 arrows without one are left without text unless you give it.
- Files and text to search: [Ops Management.drawio](https://github.com/e1-rahabok/agent-e2/blob/main/project/sources/Ops%20Management.drawio), search `Sustainability&lt;/span&gt;`, `Value&lt;/span&gt;` and `UserObject label="Buffer"` and read the `tooltip` on each line; search `Reservation&lt;/span&gt;`, `Configuration&lt;/span&gt;` and `id="VADi6BlaQ6xHC-7cdahB-1"` to see boxes with no tooltip.
- **Working assumption:** these six boxes are drawn and linked with no short text until you give it, and the page does not invent any.
- **Needed from you:** the short text of each of the six boxes, or "keep as in the file".

Answer (2026-12-03): "Document as items to review for me as part of my manual side by side review. I'll review them as one integrated set as the big picture matters more than the details." The six boxes are item B1 of [requirements/book-vs-agent-e2.md](requirements/book-vs-agent-e2.md), Part B; they stay drawn with no short text until the review.

### Q-ISVARA-15 Which facts of the cadence map's original may change?

What it is: the cadence map is your page `docs/cadence-map/index.html` in private-cloud-explained. The parallel site now keeps its layout (R-DIAGRAM-005). The original states two facts that Agent E2's knowledge states differently: the review time of Live ("5 sec" in the original; Agent E2 gives no figure) and of Monthly ("0.5 day" in the original; Agent E2 says about 1 day). Why it is asked: both are your own figures, and the specification changed them on 2026-11-30 without asking you which source wins for a figure you drew.

- **Options:** keep your figures, 5 sec and 0.5 day; use Agent E2's, Live with no figure and Monthly 1 day; keep yours and add a visible note where Agent E2 differs.
- **Working assumption:** Agent E2's figures, as R-DIAGRAM-003 says today.
- **Needed from you:** the figure to draw for each.

Answer (2026-12-03): "Live is 5 second. Monthly is 1 day. Update Agent E2 as appropriate. Ensure knowledge is sync". The cadence map shows Live 5 seconds and Monthly 1 day; Agent E2 states the Live time (R-DIAGRAM-003).

### Q-ISVARA-16 What happens to the cadence map's information panels and its Technical details gallery?

What it is: the original opens four information panels (best practice for a NOC screen, how to handle an alert, how to design a dashboard, where a report beats a dashboard) and holds a gallery of nine drawings (consumer and provider, SP5 framework, pillars of operations, basic terminology, health, observability, proactive operations, daily and weekly cadence, day-to-day operations). Why it is asked: R-DIAGRAM-001 forbids bitmaps, and six of the nine gallery drawings are bitmaps. The Book text stays the author's own.

- **Panels, options:** port all four with your text unchanged; port them, each linked to its section of the Book; leave them out.
- **Gallery, options:** redraw every gallery drawing as text-bearing SVG at its original positions (large); show each original image full size with its text under it, and redraw only the six drawings of M4.5; leave the gallery out.
- **Working assumption:** panels ported with your text unchanged and a link to the Book; gallery as the second option.
- **Needed from you:** your choice for the panels and for the gallery.

Answer, gallery only (2026-12-03): "The gallery is for you to use in the book pages. It's not meant to go together as 1 set in a page by itself. It's part of The SP5 Framework. I supplied the page to override the book as it's in HTML format." The gallery's drawings are figures for Book pages of the SP5 framework, not a page of their own. The panels are still open.

Answer (2026-12-03): "You can port and link, but ensure you follow the original. Do not create ugly diagram." The four panels are ported with the author's text and look and linked to the Book (R-DIAGRAM-005).

### Q-ISVARA-17 Whose words does the proactive operations map use?

What it is: the original image (media/proactive-operations.png) shows the reactive path as four questions (Configuration, Availability, Known bugs, Consumption issue?) and the proactive side as four streams (Automated Process, Insight, Modelling, Monthly Performance Baselining), both ending at a Human Expert and Remediation. R-DIAGRAM-003 instead names Live Screen, Daily, Weekly and Monthly as the streams and Down, Slow, Breached on the reactive path, from Agent E2. Why it is asked: the two differ in content, not only in layout; one of them is what the CIO sees first.

- **Options:** your original words and layout; Agent E2's words in your layout; your original and a second drawing for Agent E2's cadences.
- **Working assumption:** your original words and layout, with Agent E2's cadences shown on the cadence map only.
- **Needed from you:** the choice.

Answer (2026-12-03): "Mine". The proactive operations map keeps the author's words and layout (R-DIAGRAM-003, R-DIAGRAM-005).

### Q-ISVARA-18 How does each drawing behave when a visitor taps a box?

What it is: the original cadence map opens a panel from its info buttons and has no links to the Book; the SVG drawings have no interaction. The proposal you agreed to adds a link from every box to a section of the Book and a short text under the drawing. Why it is asked: a link on every box changes how your drawings look and work; it was never shown to you drawn on your layout.

- **Options:** every box links to its Book section and shows its short text on tap; only the boxes that have a clear section link, the others stay plain; no links, the Book list sits under the drawing.
- **Working assumption:** the first option, with the link marked by a small icon so the layout stays yours.
- **Needed from you:** the choice.

Answer (2026-12-03): "Agree". Every box links to its Book section, marked by a small icon (R-DIAGRAM-001, R-DIAGRAM-003).

### Q-ISVARA-13 Does the MCP tool that asks Agent E2 stay open to anyone?

The MCP server's tool `ask_isvara` spends the same model budget as a visitor's question, and an MCP client cannot pass the bot check that protects Ask (R-MCP-007 in [mcp.md](requirements/mcp.md)). The read tools cost no model and stay open.

- **Working assumption:** `ask_isvara` stays open with no key, under the limits of Ask for one address, a share of the daily ceiling for MCP calls (first one fifth), and the switch that closes Ask. If the share is spent often, a free key per user is added in a later release.
- **Needed from you:** yes if anyone may ask Agent E2 through MCP, no if only people you name, with a key.

Answer: "Yes no key." (2026-12-01). Result: `ask_isvara` stays open with no key, under the limits of R-MCP-007 and R-MCP-008.

### Q-ISVARA-7 The email address and LinkedIn profile that receive messages

Every message to isvara.io comes by email or a LinkedIn message (R-WRITE-001 in [write-to-us.md](requirements/write-to-us.md)). The site needs the two addresses as settings before M5 is built; neither is written in the repository, which is public.

- Which mailbox receives isvara.io's email, and which LinkedIn profile receives the messages?
- Can a stranger message that LinkedIn profile? LinkedIn lets someone who is not a connection send a message only when the profile is open to it.
- **Working assumption (withdrawn):** a new address for isvara.io alone, forwarded to the author's own mailbox; the author's own LinkedIn profile. The author gives the address in the deployment's settings, not in a message here.

Answer: E1, 2026-11-30: "the email address is my public email iwan.ang@gmail.com, my LinkedIn profile". The email is iwan.ang@gmail.com. The LinkedIn profile is https://www.linkedin.com/in/e1ang/, the author's own, found in the team page and the PCM-Adapter README; E1 gave no URL, so this is read from the repository, not from E1's message. The outcome is in R-WRITE-004 in [write-to-us.md](requirements/write-to-us.md).

### Q-ISVARA-11 Whether performance has an SLA

E1's review of the tools (2026-11-30): "The 4 forms the SLI metric. Consider it when you design the SLA page." Agent E2's knowledge file `sp5-framework/concepts/sla-metrics.md` says: "Performance has no SLA: fast is defined by the KPI" and "no performance SLA, no SLI, no SLO". The Book's Litmus Test (Part 1, Chapter 1) says complete SLAs include "Performance SLAs and Compliance SLAs, not just Availability SLAs". The three disagree. See [requirements/tools-review.md](requirements/tools-review.md), section Architect's own review.

- Does a VM have a performance SLA, or only a performance KPI?
- If it has one, which metrics are its indicators: the 4 of the old Operations Score, or the sub-metrics of VM Performance (%)?
- **Working assumption (withdrawn):** Agent E2 holds: performance has a KPI, not an SLA. The SLA page covers availability, security and service; it shows the KPI as how performance is kept, and the Book's Litmus Test line is the older wording.

Answer: E1, 2026-11-30: "That is wrong. There is performance SLA. There is performance SLI. There is no SLO. However it's not implemented in PCM adapter. It's a theory only." The Book's Part 1 section Performance SLA defines it (VM level, 5-minute averages). Agent E2's `sla-metrics.md` and `kpi-vs-sla.md` say the opposite and must be corrected in Agent E2.

### Q-ISVARA-10 The new edition of the books and the live site

Asked whether the live isvara.io may show the new edition of the books before the switch-over, with at least 22 fixed links of its tools, health check, game and sample answers broken until then, or keeps the edition it shows today.

Answer: chose "Keep the live site as it is" when asked "Decide whether the live isvara.io takes the new books before the switch-over" (2026-11-30).

- Follows: the new edition is converted in this repository and shown on the parallel site alone; its figures sit beside the old under the prefix `next/` of the one store, and no live figure is overwritten before the switch-over; its Word, PDF and archive files replace the old at their names, with no backup (the author, 2026-12-01: no second copy of the Word and PDF files; chose "Replace, no backup") (R-DEPLOY-005 in [deployment.md](requirements/deployment.md)).
- Checked on 2026-11-30: the five Word file addresses the live site's Monday conversion reads all answered "not found", while the PDF files beside them answered. The conversion cannot take a new edition from there today. Not known: why the Word files are missing; the live site's own repository is outside this session's reach.

### Q-ISVARA-9 Which source files join the Book

Asked which files of agent-e2's [project/sources](https://github.com/e1-rahabok/agent-e2/tree/main/project/sources) join the Book, and where each sits.

Answer: "As stated earlier, include files from https://github.com/e1-rahabok/agent-e2/tree/main/project/sources/include-for-isvara as you deem necessary." (2026-11-30).

- Follows: the ten notes of that folder join the Book as technical notes, each at the section it deepens, and its spreadsheet as a download ([book-structure.md](requirements/book-structure.md#technical-notes); R-CONTENT-025 in [content.md](requirements/content.md)).

### Q-ISVARA-5 Whether the Contribute page waits for after release 1.0

The specification had a Contribute page in release 1.0 (M5), for corrections to an article, with a private queue.

Answer: "I worry about spam. Are you confident you can protect the site? Engagement types: feedback, contribution, errata, compliment, surveys, share a story, etc. Since isvara is a small team, can feedback simply come as email and LinkedIn message? I don't envisage a lot of feedback." (2026-11-29).

- Follows: the Contribute page, its queue and `/contributors` are gone; every message comes by email or a LinkedIn message ([write-to-us.md](requirements/write-to-us.md)).

### Q-ISVARA-6 The health check and the 2am game

Two sentences of the author's review of 2026-11-29 stopped short: the material the health check needs, and what the 2am game's metrics and thresholds rest on.

Answer: "The current health check and the 2 AM game are basically outdated. Leave them as they are. We will change them later on." (2026-11-29).

- Follows: R-TOOL-006 in [tools.md](requirements/tools.md) and R-PRACTICE-007 in [practice.md](requirements/practice.md) move to after release 1.0; both pages stay as they are today.

### Q-ISVARA-4 The author's taste for the new look

Asked for sites the author admires, what a CIO should feel and do after three minutes, and the one thing isvara.io has that nobody else has.

Answer (2026-11-28): no reference sites; a CIO should feel hope, that the world does have an answer; the one thing is the SP5 framework's corrections of common industry mistakes.

- Follows: [design-directions.md](design/design-directions.md#the-goal-of-the-site-from-the-author), sections The goal of the site, from the author, and The SP5 corrections, from the author.

### Q-ISVARA-2 Where first visits arrive

Asked where visitors land today, to draw the journeys on it.

Answer: "Where do visitors land today is irrelevant. We should think of where we want them to land in the future." (2026-11-28).

- Follows: the entry pages are designed by where a visitor comes from, in [visitor-experience.md](design/visitor-experience.md), section Entry pages; [R-JOURNEY-001](requirements/journeys.md#r-journey-001-a-first-visitor-from-a-search-reaches-the-topic), a first visitor from a search reaches the topic, rests on it.

### Q-ISVARA-3 Which devices visitors use

Asked which devices visitors read and ask on.

Answer: "Optimize for desktop not mobile. Mobile should be just to encourage them to try the full experience. It should have small screen relevant features and not cram for the sake of features." (2026-11-28).

- Follows: PRINCIPLE-8 in the workspace's [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md); the phone's pages in [visitor-experience.md](design/visitor-experience.md), section On a phone; R-SITE-008 in [site.md](requirements/site.md).

### Q-ISVARA-1 Folder names that a newcomer misread

A fresh session guessed each folder from its name alone (T-WS-007b in the workspace's [workspace.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/requirements/workspace.md)). By R-WS-007 each wrong guess becomes a rename in M2, the milestone then open in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md). These need your call, because they are your source folders or public addresses:

- `Input File/` read as "an input file for a script". It holds the source deck of the Homelabs pages. Proposed: `homelabs-source/`.
- `Tools/` read as "utility scripts". It holds the two source workbooks of the Capacity Planner and the Cost Calculator, and four other folders already use the word "tools" for code. Proposed: `build/website/site-logic/calculators/workbooks/`.
- `build/website/app/estate/` read as "an estate overview". It is the RVTools health check, which the header calls Health check. Proposed: `build/website/app/health-check/`, with a 308 redirect from `/estate`, so the links that `health_check` returns (`/estate#live=...`) keep working.
- `build/website/public/brand/` read as "Isvara's logos". It holds one partner's logo for the "Powered by" panel. Proposed: `build/website/public/partner-logos/`; its address changes from `/brand/...`.
- `build/website/app/_signal/` read as "something named signal". It holds the whole site interface, named after the "Signal" design. Proposed: `build/website/app/_ui/`; no address changes.
- Partly right, no rename proposed: `components/` holds three providers while most components are in `build/website/app/_signal/`; `build/website/app/2am/` and `build/website/app/result/` are addresses users know.

- **Recommendation:** all five renames, in one pull request with the redirects, in M4, when the rebuild moves these pages anyway, so they move once. That departs from R-WS-007's rename in the same milestone, so it needs your yes; otherwise they are renamed in M2.

Answer: "AGREE" (2026-11-28).

- Follows: replaced on 2026-11-28, when the author asked for the whole layout to be designed (round 6 in the workspace's [author input](https://github.com/e1-rahabok/private-cloud-workspace/tree/main/spec/author-input)). R-REPO-010 in [clean-up.md](requirements/clean-up.md) sets every folder in M2, these five included: `Input File/` went with Homelabs (R-REPO-011), `Tools/` is `build/website/site-logic/calculators/workbooks/`, `build/website/app/estate/` is `build/website/app/(tools)/health-check/` with a redirect from `/estate`, `build/website/public/brand/` is `build/website/public/partner-logos/`, and `build/website/app/_signal/` is `build/website/user-interface/`.

### Q-ISVARA-12 Does M4 ship the Word files now in the project files folder?

On 2026-12-01 QA found that four of the five Word files in the project files folder `book` (Parts 1 to 4) differ from the fingerprints that M4 step 1 converted from; only the Executive Summary matches. Either you updated the Word files after step 1 was built, or QA's earlier copy differed. Claude cannot tell which, and the edition decides which text the Book shows (CONSTRAINT-11).

- **Working assumption:** the folder holds your current edition. M4 step 1 stays as built. A next step reconverts Parts 1 to 4 from the folder's files with `convert-books.py`, refreshes `build/website/book/books-version.json` from them, and records the new fingerprints in its commit. Nothing is changed before your answer.
- **Needed from you:** yes if the files in the folder are the edition to ship, no if they are a draft.

Answer: "The files I gave you in the project is the latest. The ones in Vercel is older version" (2026-12-01). Yes: the files in the project files folder `book` are the edition to ship. The parallel site's `main` still holds the older edition's fingerprints; the build of M4 step 1 (isvara PR 82) already holds the folder's fingerprints, so no reconversion step is added.

Answer, Part 1 only (2026-12-01): "Use newer file. Anyway the delta is minor." Part 1's Word file in the store, saved 2026-11-30 (revision 35), is the edition's; the project folder's copy (revision 33) is older. The Book was converted from the older copy, so Part 1 is converted again in a step of this repository with take-export.mjs (R-DEPLOY-005); the other four files stand as answered.
