# Requirements: visitor journeys

The paths a visitor takes through the rebuilt site, from the page where they arrive to the page where they get what they came for. Each journey is drawn in [visitor-experience.md](../design/visitor-experience.md), section Journeys, and tested end to end by a Playwright journey test in `qa/journeys/`, to write, run against the Vercel preview. A page test checks one page; a journey test checks that the pages lead to each other. Each journey belongs to the milestone in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md) in which its last page is built. A journey that starts at the home page in the drawing starts at the first page of its milestone until M7 builds the home page; R-JOURNEY-008 then runs it from the home page. IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md).

### R-JOURNEY-001 A first visitor from a search reaches the topic

Why: a page of the Book is the page designed for a visitor from a search engine ([visitor-experience.md](../design/visitor-experience.md), section Entry pages); the visitor stays only if the page leads to the next thing to read.

Source: SCOPE-9 (learning is the first return reason; the three paths are the navigation); GOAL-6 (search position and impressions); answer to Q-ISVARA-2 in isvara's OPEN-QUESTIONS.md (land where the site is designed for).

- Given a page of the Book opened directly by its address, with no earlier visit
- When the visitor opens the next page, then a course the page belongs to
- Then each page answers 200, the trail names the Part and the chapter, and the course shows its lessons in order

Test scenarios:
- T-JOURNEY-001a (anywhere, journey test `first-visit.journey.mjs`, to write): on the preview at desktop width, open `/read/part-3/cpu`; follow Next to Memory; go back and open the CPU course from "In these courses"; the course holds its six lessons in order, and at least its first five are the ones of the course outline.
- T-JOURNEY-001b (anywhere, the same test at 375 pixels wide): the page reads in one column, Next opens, and the course shows its lessons in order with the invitation (PRINCIPLE-8).

### R-JOURNEY-002 A learner follows a course in its order

Why: a learner building depth needs a teaching order through one topic (the author, 2026-11-29: "proper training material").

Source: SCOPE-9 (the three paths; a reading order per topic).

- Given `/learn`
- When the visitor picks a path, then a topic, narrows it by a second path, and opens the first lesson's first section, then "Next lesson"
- Then the narrowed course has its own address, a two-topic point such as `/learn/cpu/performance` (R-CONTENT-011), with no query parameter, and "Next lesson" opens the next lesson of the course, whose first section is the second lesson's first section

Test scenarios:
- T-JOURNEY-002a (anywhere, journey test `learn-topic.journey.mjs`, to write): `/learn` → Architecture → CPU → narrow by Performance; the address is `/learn/cpu/performance`; the first lesson's first link opens the section the course map lists first for lesson 1, and "Next lesson" opens lesson 2 (`#lesson-2`) with its first section.

### R-JOURNEY-003 A visitor with a live problem gets an answer with sources

Why: a VMware administrator with a problem comes for an expert to ask; the answer is worth the visit only when its sources open.

Source: SCOPE-9 (an expert to ask).

- Given `/ask`, and Agent E2 replaced by a stub that returns a fixed answer with two sources
- When the visitor types a question, attaches a screenshot, ticks the box on removed addresses and names, and sends
- Then the stage and the time show while the answer is written, the answer shows its two sources, and a source opens
- And Send stays off until the box is ticked

Test scenarios:
- T-JOURNEY-003a (anywhere, journey test `live-problem.journey.mjs`, to write): with the stub, Send is off before the tick and on after; the stage line shows; the answer holds two source links; the first opens a knowledge file view that answers 200.
- T-JOURNEY-003b (anywhere, the same test at 375 pixels wide): a typed question with one photo, the tick and the sources work on a phone; the CSV button is not shown (PRINCIPLE-8).

### R-JOURNEY-004 A returning visitor sees what changed

Release 1.0 starts this journey at the menu's What's New. The home page's box "Since your last visit" waits until after release 1.0 ([R-SITE-024](site.md#r-site-024-a-returning-visitor-sees-the-changes-since-their-last-visit), the author, 2026-12-06).

Why: a weekly visitor returns to know what changed, and a corrected page must say so.

Source: SCOPE-9 (knowing what changed; corrections marked); Q-WS-16.

- Given a What's New entry with one corrected page of the Book
- When the visitor opens What's New from the menu, then the corrected page
- Then What's New marks the correction with its sentence and its "corrected on" date, and links the page
- And the page itself shows no date (E1, 2026-12-07, [round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md))

Test scenarios:
- T-JOURNEY-004a (anywhere, journey test `whats-new.journey.mjs`, to write): on a preview built with a fixture week, the menu's What's New → the corrected page; the entry holds "corrected on" with the fixture's date and a link to the page, and the page holds no date.

### R-JOURNEY-005 A learner tests themselves and lands on the explanation

Why: a learner who gets a question wrong must reach the section that explains it, and see the mastery map change.

Source: SCOPE-9 (practice: the quiz, the mastery map).

- Given `/practice`
- When the visitor opens the mastery map, starts a quiz round on CPU from its cell and answers one question wrong
- Then the explanation shows the correct option and a link to the section that explains it, the link opens that section of the Book, and the mastery map shows the round

Test scenarios:
- T-JOURNEY-005a (anywhere, journey test `practice.journey.mjs`, to write): `/practice` → Mastery map → the CPU cell; pick a wrong option; the link opens `/read/<book>/<chapter>/<section>` and the section exists; `/practice/mastery` shows the CPU cell changed.

### R-JOURNEY-006 A vCommunity member corrects a page of the Book

Why: most corrections start from the page being read, and a correction must arrive with its page named.

Source: SCOPE-11 (corrections from the vCommunity); R-WRITE-003 holds the email it opens; E1, 2026-12-07, on the page of the Book, with a screenshot of `/read/part-1/performance-management` and red rectangles: "Shift the \"on this page\" to the right, as there is empty space. See red rectangle. Remove the meta tags entirely. See red rectangle. Widen the table of content so it does not wrap to 2 lines. There is space on the left as the whole website does not fully occupies the whole laptop screen. Reduce the size of the page heading. It's way too big relative to children headings" ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)). The page of the Book no longer offers "Report a mistake", so the journey starts from the footer.

- Given any page
- When the visitor picks "Write to us" in the footer
- Then `/team#write-to-us` opens with the email button and the LinkedIn message
- And nothing is sent to or stored by the site

Test scenarios:
- T-JOURNEY-006a (anywhere, journey test `correction.journey.mjs`, to write): page of the Book → footer "Write to us" → the email button builds a `mailto:` link; the site's network log shows no request carrying the message.

### R-JOURNEY-007 An administrator answers a capacity question with a tool

Why: a tool's number is trusted only when the visitor can open the section of the Book it comes from.

Source: SCOPE-9 (tools); R-TOOL-002 and R-TOOL-003 hold the planner and its citations.

- Given `/tools`
- When the visitor opens the capacity planner, enters a cluster and reads the result
- Then the result cites a section of the Book, and the citation opens it (R-CONTENT-024)

Test scenarios:
- T-JOURNEY-007a (anywhere, journey test `capacity.journey.mjs`, to write): `/tools` → Capacity planner; enter 4 hosts of 32 cores and 512 GB; the result shows a number and a citation; the citation opens a section of the Book that answers 200.

### R-JOURNEY-008 Every journey also starts at the home page

Why: the home page is the door of a returning visitor, and each of its parts must lead into the journey it starts.

Source: SCOPE-9 (the home page: the three paths, Ask, search, this week's changes); R-SITE-002.

- Given the home page of the rebuilt site
- When a journey that the drawing starts at home is run from it
- Then the home page's part leads to the journey's first page, and the journey ends where it ends from that page

Test scenarios:
- T-JOURNEY-008a (anywhere, the journey tests run with `START=home`, to write): R-JOURNEY-002 from a path on the home page, R-JOURNEY-003 from the home Ask box, R-JOURNEY-005 from the Practice page, and R-JOURNEY-007 from the home page's tools row all pass.

### R-JOURNEY-009 A leader reaches the author's corrections in three minutes

Why: the CIO is the visitor a first visit must impress, and decides in three minutes, without typing (design-directions.md, section A CIO's first three minutes).

Source: the workspace's brief, section Users; answer to Q-ISVARA-4; CONSTRAINT-11; R-SITE-002; R-SITE-012; R-SITE-014; the author, 2026-11-30.

Milestone: M7.

- Given the home page of the rebuilt site
- When a visitor clicks the quote of the week, then "CIO brief" on the quote's page, then "Send to my team"
- Then they reach `/leaders` in three clicks, with no box to type into on the way, and the copied address opens the same page

Test scenarios:
- T-JOURNEY-009a (anywhere, journey test, to write): from `/`, the quote, its week page, then CIO brief; the walk takes three clicks, no input is filled, and the copied address opens `/leaders`.


### R-JOURNEY-010 Every pull request's build is walked by the journey tests

Why: a page test checks one page, and a visitor leaves a site whose pages stop leading to each other; nothing today runs a journey before a merge, so a broken path reaches the author first.

Source: DESIGN-8 (every requirement has a test that runs); the author, 2026-11-30 (write the review's gaps into the specification); the workspace's [test plan](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/test-plan.md), which runs journey tests on every pull request of isvara from M4; Claude's call on Playwright (the tool of the page tests) and on two widths.

Milestone: after release 1.0 (the author, 2026-12-02).

- Given a pull request of this repository, after release 1.0
- When the pull request is opened or pushed to, and when `main` is pushed to
- Then a workflow builds the site, serves it on the runner (`next start`) and runs every journey test of this file that its milestone has built, in `qa/journeys/`, against that server, at 1,000 and at 375 pixels wide
- And the workflow does not wait for a Vercel deployment: Vercel posts a commit status for a preview, not a deployment event, so a workflow that waits for the event never runs, and a Vercel preview adds its toolbar script, which the site's script policy blocks
- And a journey fails when a page answers 4xx or 5xx on isvara.io's own address, when the browser console holds an error, or when a step's link goes nowhere
- And a journey that fails keeps its Playwright trace and a screenshot as files of the run, and a passing journey keeps none
- And the workflow reports its result as a check of the pull request, so that a branch protection rule can require it; the author's choice to set that rule on GitHub is deferred until after release 1.0, and until then the architect merges only on a green run

Test scenarios:
- T-JOURNEY-010a (anywhere, automated by `.github/workflows/journeys.yml` on the site built and served by the run): the journeys of R-JOURNEY-001 and R-JOURNEY-002 pass at both widths on a pull request after release 1.0.
- T-JOURNEY-010b (anywhere, automated by a unit test of the runner's fixture site with a planted broken link, to write): the run fails, names the journey and the step, and keeps its trace.
- T-JOURNEY-010c (anywhere, automated by a unit test of the same runner with a planted console error, to write): the run fails and names the page.
