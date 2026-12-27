# Requirements: isvara.io content

What isvara.io's pages, tools and calculators must do, and how each part is tested. isvara.io presents the author's Word book as the Book, and Agent E2's knowledge through Ask, search and the tools' numbers (Q-WS-142) ([intent](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md); answer to Q-WS-18 in the [interview, round 1](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-1.md)). The rest of this file is written from the [isvara.io plan](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-plan.md) and its [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md). R-CONTENT-002 to R-CONTENT-025 belong to milestone M4, isvara.io reading; tests named "page test" are Playwright tests in `tests/`, to write. IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md).

### R-CONTENT-001 isvara.io's numbers are generated from Agent E2's catalog

Milestone: M6.

Why: a number isvara.io keeps on its own drifts from Agent E2's, as the capacity calculator's 4 to 1 did against Agent E2's 3 to 1.

Source: answer to Q-WS-18 ("Isvara.io should never have its own knowledge. Fix it. It should be aligned with Agent E2"); DESIGN-4. Reason: the capacity calculator on isvara.io today was ported from an old spreadsheet and uses an overcommit ratio of 4 to 1, where Agent E2 says 3 to 1 ([tutorial, chapter 11](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/tutorial/15-trust-in-ai-written-content.md)).

- Given any number isvara.io uses about performance or capacity: a limit, a band, an overcommit ratio or a class of service
- When isvara.io is built
- Then the number is read from a module generated from Agent E2's catalog
- And no such number is written by hand in isvara.io's code

Test scenarios:
- T-CONTENT-001a (anywhere, automated by a check to write, contract-checks/isvara_numbers.py): the generated module equals the catalog; a hand-written threshold constant in isvara.io's code fails the check.

## Pages of the Book

### R-CONTENT-002 Every chapter of the Word book has a page

Why: the Book is the author's Word book made for the screen, one coherent guide (the author, 2026-11-29), so every chapter must be readable and bookmarkable (GOAL-4).

Source: Q-WS-142 (the Book's text is the author's Word book); DESIGN-3; CONSTRAINT-11 (only the author's text); the author, 2026-11-29, on the map of the Book: "Drop supermetric."; the author, 2026-11-30: "Ignore Part 4 Automation, Super Metrics. 2 entire chapters excluded."

- Given the Word books in the media store, converted to Markdown by Agent E2's converter (`project/tools/book_conversion.py` in agent-e2, R-E2-033 in agent-e2's [knowledge-export.md](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/knowledge-export.md)), taken into `build/website/book/books/` through the knowledge export (`build/website/scripts/take-export.mjs`) and paged by the chapter index (`npm run reindex`)
- When the site is built
- Then every chapter of the Executive Summary and Parts 1 to 4 has one page at `/read/<book>/<page>`
- And every numbered section of a chapter has its own page, `/read/<book>/<chapter>/<section>`, and the chapter's own page holds its opening text and the list of its sections (R-CONTENT-031)
- And Part 4's Automation and Super Metrics chapters have no page, no place in the course map and no search result; the downloaded Word book keeps them
- And where the Book's own text names one of these two chapters, the name stays as the author wrote it, with no link
- And the only pages of the Book that come from no Word book are the technical notes of R-CONTENT-025 (CONSTRAINT-11)
- And the build fails when a page of the page index has no Markdown, or a link to `/read/...` names a page or section that does not exist (`npm run check-links`)

Test scenarios:
- T-CONTENT-002a (anywhere, automated by `npm run check-links`): every hardcoded `/read/...` link and every link of the course map (R-CONTENT-009) resolves; a fixture link to a missing section fails and names it.
- T-CONTENT-002b (anywhere, page test): `/read/part-3/cpu/architecture` opens with the title Architecture, and `/read/part-3/cpu` opens with the title CPU and lists its sections 2.1 to 2.3.
- T-CONTENT-002d (anywhere, automated by `npm run check:page-sources`, which runs `qa/check-page-sources.mjs`): `build/website/book/book-pages.json` is keyed by book id and holds no file per page, so a page's file is the `file` of its key's entry in `build/website/book/books.json` (a Word book converted to Markdown) or in `build/website/book/book-notes.json` (a note, once R-CONTENT-025 writes it; a missing `book-notes.json` counts as no notes). The check fails and names the key when a key of the manifest is in neither list, when a listed file does not exist, and when a listed file lies outside `build/website/book/books/` and the notes' folder. It ships with a fixture run on a fixture `books.json`, `book-notes.json` and manifest: a key `stray` in neither list fails and is named; a key of a listed book passes; a key of a listed note passes once the note is in `book-notes.json`; a listed book whose file is absent fails and names the file.
- T-CONTENT-002c (anywhere, page test): no `/read/part-4/...` page and no search result holds the sections Basic Functions or Advanced Examples of Super Metrics, or Why Automation? of Automation.

### R-CONTENT-003 A page keeps the Word book's text as the author wrote it

Why: the author's text is the Book; a rewrite would make it a different book.

Source: Q-WS-142; the converter's cell-fidelity rules in [CLAUDE-ARCHITECTURE.md](../CLAUDE-ARCHITECTURE.md), section Content.

- Given a chapter of the Word book
- When its page is built
- Then the page holds the chapter's text, tables and figures as the Word book has them, with no text written by a model
- And a table keeps its header rows, alignment and bold as in Word, and a figure keeps its caption
- And the only text not from the Word book is the site's frame: the trail, the ways in, the course lines of R-CONTENT-010, the links to technical notes of R-CONTENT-025 and the actions

Test scenarios:
- T-CONTENT-003a (anywhere, automated by agent-e2's converter report, T-E2-033a, `python3 project/tools/table_alignment.py --report` run in the agent-e2 clone, run by QA itself): every pairable table cell matches Word for alignment and bold. The report exits 1 when an edition is stale (the fingerprint of a Word file differs from `human-knowledge/books/books-version.json` of the agent-e2 commit that `build/website/book/export-pin.json` names) and when one pairable cell differs, and names each; agent-e2's test with a planted stale file and a planted differing cell proves both exits. QA runs it on the five Word files of the project files folder `book`, the author's latest edition (Q-ISVARA-12), copied into the clone's `Books/` (git-ignored), and quotes its last lines: a pass is exit 0 with no warning. When the fingerprints of the folder's files differ from those of `books-version.json` at the pinned commit, QA stops the row and reports to the architect (Stop and ask): it never runs the report on a stale edition, and never reads exit 0 with a warning as a pass.
- T-CONTENT-003b (anywhere, automated by `npm run test:page-text`, which runs `qa/test-page-text.mjs`): the test renders a fixture chapter through `pageMarkdown` and `chapterComponents` of `build/website/site-logic/book-reading/chapterMarkdown.tsx`, as the page file does, and compares the words of the rendered article with the fixture's words. They are equal and in the same order, and a fixture with one word inserted into the rendered text, or one word dropped from it, fails and names the word. The frame (trail, links, actions) is written in code and calls no model, so no test reads it as Book text.

### R-CONTENT-004 Where the Book and Agent E2 differ on a number, the author is told

Why: the Book is the author's own text and Agent E2 holds the catalog; a limit that differs between them gives a reader two answers (RISK-6).

Source: Q-WS-142; DESIGN-2 (the catalog is the master of every limit Agent E2 uses).

- Given a page of the Book, a technical note included, that names a metric with a row in Agent E2's catalog, matched by the metric's name
- When the weekly refresh runs
- Then its pull request lists each limit the page states that differs from the catalog row, with the page, the section and both numbers
- And the page itself is not changed: the author decides which one to correct

Test scenarios:
- T-CONTENT-004a (anywhere, automated by a unit test of the comparison, `npm run test:limits`): a fixture page stating a CPU Ready limit of 10% against a catalog row of 5% is listed with both numbers; a page that matches the row is not listed.

### R-CONTENT-005 Figures open at full size

Why: many of the Book's figures are screenshots and diagrams too detailed to read inside the column.

Source: Q-WS-43 ("It should fully take advantage of web experience"); the reader's lightbox, kept.

- Given a figure on a page of the Book
- When the reader opens it
- Then it shows at full size with its caption, and closes with Escape or a click outside it
- And every figure has alt text from its caption or the sentence before it

Test scenarios:
- T-CONTENT-005a (anywhere, page test): on `/read/part-3/cpu/architecture`, open the first figure; it shows larger with its caption; Escape closes it; every `<img>` of the page has alt text.

### R-CONTENT-006 A page shows where the reader is, and links everywhere

Why: the Book is read in many ways, so each page must show where it sits and let the reader move to any page it names (the author, 2026-11-29: "links everywhere so readers don't have to follow 1 path").

Source: SCOPE-9 (the trail and the neighbours of the plan); the author, 2026-11-29; E1, 2026-12-07, on the page of the Book, with a screenshot of `/read/part-1/performance-management` and red rectangles: "Shift the \"on this page\" to the right, as there is empty space. See red rectangle. Remove the meta tags entirely. See red rectangle. Widen the table of content so it does not wrap to 2 lines. There is space on the left as the whole website does not fully occupies the whole laptop screen. Reduce the size of the page heading. It's way too big relative to children headings" ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)). The ruling removes the trail above the title and the line of courses that use the page; the left list of the Book still shows the Part and the chapter, and the courses stay reachable from `/learn`.

- Given a page of the Book
- When it opens
- Then it shows the previous and next page in the book's order, each a link, and the left list of the Part with the chapter in view marked and, nested under the section in view, the headings below it (R-CONTENT-031)
- And it has two columns, the list at the left and the text, with no third column: no "On this page" list, and no "Ask about this chapter" card until E1 decides (R-CONTENT-031)
- And above the title it shows no trail, no line of courses, no line of diagrams, no "Report a mistake" and no date
- And where its text names another chapter or section of the Book by title, the title is a link to it
- And when the reader came from a course, the page shows that course's lesson and "Next lesson"

Test scenarios:
- T-CONTENT-006a (anywhere, page test, `BASE_URL=... npm run test:page-frame`): `/read/part-3/cpu` marks 2 · CPU in the left list of Part 3, shows previous 1.3 Modeling and next 2.1 Architecture, and holds no trail, no `data-courses`, `data-diagrams`, `data-report-mistake` or `data-changed` element; opened from the CPU course's lesson 1, it shows "Next lesson".
- T-CONTENT-006c (anywhere, page test, `npm run test:page-frame`): on `/read/part-1/performance-management` at 1440, 1024, 768 and 375 px, light and dark: the page does not scroll sideways; the title is 1.2 to 1.8 times the first heading under it (1.5 on this page: 33 px over 22 px); Over every title that `/learn` lists, and every technical note of the list, at 1024 and 1440 px: none wraps to a second line in the left list. On every `/read/` address of the sitemap, the title is 1.2 to 1.8 times the first heading under it.
- T-CONTENT-006b (anywhere, automated by a unit test of the linker, `npm run test:page-frame`): a fixture sentence naming "Capacity Management" links to that chapter; a word that is not a title stays plain.

### R-CONTENT-007 Each page names its edition and links to the download

Why: a reader may want the whole Word book, and must know which edition the page shows.

Source: Q-WS-142; R-SITE-005 (downloads).

- Given a page of the Book
- When it opens
- Then its footer names the book and its edition, and links to the book's download

Test scenarios:
- T-CONTENT-007a (anywhere, page test, `BASE_URL=... CHECK_DOWNLOADS=1 npm run test:page-frame`; the download's answer waits for the edition's upload): the footer of `/read/part-1/capacity-management` names Part 1 and links to its download, which answers 200 or 307.

### R-CONTENT-008 A page says when it changed

Why: a reader trusts a page more when they can see it is current, and a correction must be visible to those who read the old text.

Source: SCOPE-9 (each page shows "last changed" and "corrected on"); E1, 2026-12-07, on the page of the Book, with a screenshot of `/read/part-1/performance-management` and red rectangles: "Shift the \"on this page\" to the right, as there is empty space. See red rectangle. Remove the meta tags entirely. See red rectangle. Widen the table of content so it does not wrap to 2 lines. There is space on the left as the whole website does not fully occupies the whole laptop screen. Reduce the size of the page heading. It's way too big relative to children headings" ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)). The ruling takes the dates off the page of the Book. The index keeps them, and `/whats-new` shows them.

- Given the page index, which keeps a hash of each page's text from one refresh to the next
- When a page's text changes in a weekly refresh
- Then the index holds that date as the page's "last changed", and `/whats-new` shows it; the page of the Book does not
- And when `build/website/book/corrections.json` has an entry for the page (R-SITE-003), the index also holds "corrected on" with the date, and `/whats-new` shows it

Test scenarios:
- T-CONTENT-008a (anywhere, automated by a unit test of the page index, `npm run test:page-frame`): with a fixture refresh that changes one page, only that page's date moves; with an entry in `corrections.json`, it shows both dates.

### R-CONTENT-025 A technical note is a page of the Book, at the section it deepens

Why: the author keeps notes that go deeper than the Book on one point each, such as NUMA or the disk queue, and named their folder for isvara.io; a note read apart from the Book would be a loose article, and the Book is one guide (the author, 2026-11-29: "It's not a collection of independent article").

Source: the author, 2026-11-30 ("include files from https://github.com/e1-rahabok/agent-e2/tree/main/project/sources/include-for-isvara as you deem necessary"); CONSTRAINT-11; [book-structure.md](book-structure.md), section Technical notes, which names each note and its place.

- Given Agent E2's export at the commit isvara.io pins, which holds every file of agent-e2's `human-knowledge/notes` (R-E2-027 in agent-e2's [knowledge-export.md](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/knowledge-export.md))
- And the list `build/website/book/book-notes.json`, written from book-structure.md, section Technical notes: each note, the sections of the Book it deepens, its points of the grid and its lessons
- When the site is built
- Then each note the list names has one page at `/read/notes/<note>`, where `<note>` is the file's name with hyphens for underscores
- And the page holds the note's text as the file has it, with no text written by a model
- And a Mermaid diagram of the note shows as a drawing and a formula as a formula; neither shows as code
- And each section of the Book that the list names for a note shows "Technical note" and the note's title in the page's frame, as a link; the note's page links to each of those sections
- And the note is listed after Part 4 in the Book's own order, at its points of the grid, and in its lessons
- And the spreadsheet the list names is a download, linked from the sections the list names, and has no page
- And a file of the folder that the list does not name has no page, and the weekly refresh's pull request lists it as not placed
- And the build fails when the list names a note or a section that the export or the chapter index lacks

Test scenarios:
- T-CONTENT-025a (anywhere, automated by the check of the page index, to write): with a fixture export of two notes and a list that names one, one page is built and the other is listed as not placed; a list that names a note the export lacks fails and names it.
- T-CONTENT-025b (anywhere, automated by a unit test of the page builder, to write): a fixture note's words appear on its page in order; its Mermaid block becomes an SVG and its formula MathML; the page holds no Mermaid or LaTeX source as text.
- T-CONTENT-025c (anywhere, page test): the section CPU vs vCPU of `/read/part-3/cpu/architecture`, which holds the two paragraphs on NUMA, shows the link to the note on NUMA; the note's page links back to that section; lesson 4 of the CPU course lists the note.

## Ways into the Book

### R-CONTENT-009 The Book is read in its order, as the SP5 framework, or from three starts

Why: the Book is one coherent guide, and readers come with different questions: an object, a technology or an operation; the SP5 framework is explained best one way, and the technical part serves readers who start from any of the three (the author, 2026-11-29).

Source: SCOPE-9 (the three learning paths as navigation); the [knowledge model](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/knowledge-model.md); the author, 2026-11-29 ("1 coherent guide. It's not a collection of independent article"; "presented in multiple ways, with links everywhere"; no Level 100 to 400 on the Book; "3 starting chapters. Each can branch to 2"; "The strategy SLA belongs to the SP5 framework, which was probably best explained in just one way").

- Given the course map `build/website/book/book-map.json`, written from the structure the author reviewed ([book-structure.md](book-structure.md)), in this shape: `{ "courses": [ { "id": "cpu", "reviewed": "YYYY-MM-DD", "lessons": [ { "line": "…", "sections": [ { "book": "part-3", "heading": "CPU" } ] } ] } ] }`, where `book` is an `id` of `build/website/book/books.json` and `heading` is the heading text as the reader shows it (the weekly refresh report reads exactly these keys, R-CONTENT-016); a point of the grid names its sections with the same `{ book, heading }` object; when two sections of one book have the same heading text, as Part 3's "Imbalance", which sits under CPU, ESXi, Consumption Metrics and under Provider Objects, Overview, the object adds `under`, the list of the headings above the section, outermost first, as many as make the heading unique ("Consumption Metrics" itself repeats, so it needs the list as well), and a heading that matches two sections without `under` fails the check; `build/website/scripts/refresh-report.mjs` reads `under` with `book` and `heading`, so a refresh names the right section; a map that is missing, is not valid JSON or has no `courses` array, or a section without a `book` of `books.json` or a `heading`, fails the check and the weekly refresh and names the file and the entry, and is never read as zero courses
- When `/learn` opens
- Then it shows the Book in its own order (Executive Summary, Parts 1 to 4, then the technical notes), the SP5 framework in its order, read first and the tools, and three starts: Object (Guest OS, VM, ESXi, cluster, datastore), Technology (CPU, memory, storage, network) and Operations (performance, capacity, availability, configuration)
- And a topic of a start opens at `/learn/<topic>`, and offers the topics of the other two paths that the course map lists with it
- And every route opens the same pages of the Book at `/read/<book>/<page>`
- And the site's frame shows no Level 100 to 400 label and no count of pages; the author's own words on a page stay as written
- And the SP5 framework opens at `/learn/sp5-framework`: its steps in the order of the course map's `framework` list, each step with the Book's own text of its sections, as a course lesson shows it, and the way to open each section in the Book; it is read in its order and is not a course, so it has no lessons, no check yourself and no count

Test scenarios:
- T-CONTENT-009e (anywhere, page test): `/learn/sp5-framework` shows the seven steps of the real map's `framework` list in that order, the Executive Summary first; each section the list names holds the Book's text (at least one block of it) and a link to `/read/<book>/<page>` at its heading; the page holds no "lesson" heading and no "Level 100" to "Level 400"; `/learn` links to it.
- T-CONTENT-009d (anywhere, automated by the check of the course map and of `build/website/scripts/refresh-report.mjs`): a fixture with two sections of one heading, a map entry without `under` fails and names both sections, and one with `under` resolves to the section under that list of parents; the real map's two "Imbalance" entries carry `under`, and the refresh report names the section each entry resolves to.
- T-CONTENT-009a (anywhere, automated by a check of the course map, to write): every section a course or a point of the grid names exists in the chapter index, or, for a heading of level 5 or deeper, in the Book's Markdown (T-CONTENT-011e); a fixture point naming a missing section fails and names it; a fixture map with no `courses` array, one with a section lacking `heading`, and one that is not JSON each fail and name the file (`build/website/scripts/refresh-report.mjs` included).
- T-CONTENT-009b (anywhere, page test): open `/learn`, then CPU; the first lesson of its course links to `/read/part-3/cpu/architecture`.
- T-CONTENT-009c (anywhere, page test): `/learn` lists the Book in order and the SP5 framework in its order; outside the Book's own text, no page holds "Level 100", "Level 200", "Level 300" or "Level 400".

### R-CONTENT-010 A topic is a course of lessons, in teaching order

Why: a reader who wants to master a topic needs training material with an order, not a list of pages (the author, 2026-11-29: "It should feel like a proper training material").

Source: DESIGN-3; the author, 2026-11-29 and 2026-12-07 ([interview round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)); the four lenses of the [knowledge model](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/knowledge-model.md), as the order of the first five lessons, with the lens of management taken as performance and capacity; the last lesson, check yourself, closes the course.

- Given a topic's course in the course map
- When its page opens
- Then it lists its lessons in order: how it works, how it is measured, how its performance is managed, how its capacity is managed, when it goes wrong, check yourself
- And each lesson shows what the reader will be able to do after it, what to read first where the lesson has its own, the Book's sections it opens, in order, and the technical notes that go deeper
- And the topics common to every technology, The World of Metrics (Metrics Nuances, Metric Mastery, Modeling), belong to no course: they are listed once, under "Read first" on `/learn` (R-CONTENT-009), which the left column of every course reaches through "Start again from the Learn page" (the author, 2026-12-07: "The topics \"Metric Nuances\" and \"Metric Mastery\" do not belong to CPU. It's a common topic.")
- And the course page (`/learn/<topic>`) lists each lesson with what the reader will be able to do, its sections of the Book as links to their headings, with no line of where each sits and no small heading above them, the technical notes and, where the Book is silent, the gap with "Know this area? Write to us"; it holds none of the Book's text
- And each lesson is a page of its own at `/learn/<topic>/lessons/<n>` (an address no topic or point takes), which shows the text of what to read first and of the sections the lesson names in the course map, as the reader shows it, the last lesson, check yourself, included, with the previous and the next lesson; a lesson with no section shows its gap instead; a link to the Book is the way to go deeper, not the way to read the lesson
- And the weight of every page of a course is bounded by R-PERF-001's limits on `/learn/cpu`; the course is split by lesson for that reason (decided 2026-12-05 after the course page, with all six lessons on it, measured 4.3 seconds to the largest paint and 1.7 MB of HTML), and the figures of every lesson page after the first figure load as they come into view (`loading="lazy"`)
- And the course page carries no line above its title, no sentence under it, and no number before a lesson heading; the numbers stay in the list of lessons of the left column (the author, 2026-12-07: "The page is rather verbose.")
- And an entry of the course page shows a small line under it of where it sits in the Book, without the Part, only when its title is repeated in its lesson (such as two "Contention vs Consumption") or is the name of the course itself (a bare "CPU" in the CPU course); no other entry shows one, and a part of the line that repeats another part is dropped, so the line never says the same thing twice (decided 2026-12-07; the first rule, "or is one word", put a line on 52 titles such as Overview and Imbalance and was withdrawn after QA)
- And the lower headings, the group names of a lesson (such as VM, ESXi, Guest OS, Command line) and "Technical notes that go deeper", are not in the lesson's content; the left column outlines them under each lesson of the list, each a link to its place in the lesson (the author, 2026-12-07: "Move the lower headings there, so they don't clutter the content section."; this is Claude's reading of "lower headings", open to correction)
- And the course page's title is the plain name of its topic: "CPU", "Memory", and for an operation the name with "Management": "Performance Management", "Capacity Management", "Availability Management", "Configuration Management"; it states no kind and no count of lessons (E1, 2026-12-07, in [round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md), section Plain text on every page; R-WS-049); the tab title and the search description follow it; a lesson that is only a gap still counts as a lesson of the list
- And no page of a course or of a point of the grid has a small line that names its kind ("A point of the grid", "CPU, lesson 1 of 6", "A gap") or a sentence that explains where the reader is to click ("To narrow it, pick a topic at the left"); the trail and the left column show where the reader is
- And a lesson the Book does not cover says so and offers "Know this area? Write to us" (R-WRITE-003)
- And until R-CONTENT-025 is built, a technical note shows as its title in text; the practice link of the last lesson shows once R-PRACTICE-001 is built; and the SP5 framework is not a course: it is read in its order at `/learn/sp5-framework` (R-CONTENT-009)

Test scenarios:
- T-CONTENT-010a (anywhere, page test on a fixture course map): the CPU course has the title "CPU", no "a course in" and no count, and shows its six lessons in that order, each with its line and its sections; the page test renders a fixture course map in which one lesson has no section, and that lesson shows the gap and the email button. The fixture view proves the gap and the button, so the real course is never edited to show them.
- T-CONTENT-010b (anywhere, page test): each lesson of the CPU course that names sections in the course map holds the text of its sections on its own page `/learn/cpu/lessons/<n>`, not only their headings: at least one block of the Book's text and more than 1,500 characters of it; the course page `/learn/cpu` holds no block of the Book's text. The test reads the course map to know which lessons name sections, and fails a lesson that lists headings with links. A test that loops over a fixed list of lessons fails this.
- T-CONTENT-010c (anywhere, page test): on the lesson pages of `/learn/cpu`, every figure after the first one carries `loading="lazy"`; a first load of the lesson with the most figures, with the network recorded, requests no figure farther than 2,500 px below the first screen, and fewer than a quarter of the figures, before the reader scrolls.
- T-CONTENT-010e (anywhere, page test): the real course map lists neither Metrics Nuances nor Metric Mastery in any lesson of any course, and `/learn` still lists The World of Metrics under "Read first". The page `/learn/cpu`, with its lessons, holds none of the texts "A course", "The Book’s own text, in a teaching order", "Reads in the Book" or a line that starts "Part " and sits under an entry, holds no number before a lesson heading and no group name or "Technical notes that go deeper" in a lesson; every entry that shows a small line of where it sits has a title repeated in its lesson or equal to the course's name, no entry of any other kind shows one, no line repeats a part of itself, and the lines of entries with one title differ; the left column lists, under each lesson that has them, its group names and "Technical notes" as links to anchors that exist on the page; "Read lesson" and "Next lesson" links, the anchors `#lesson-<n>` and the list of lessons with its numbers stay.
- T-CONTENT-010d (anywhere, page test): `/learn/cpu/lessons/1` to `/learn/cpu/lessons/6` open, each names the lessons before and after it, and `/learn/cpu/lessons/7` and `/learn/cpu/lessons/0` answer 404; the lesson pages are in the sitemap.

### R-CONTENT-011 Every point of the grid has its own address, whatever the route

Why: a reader who narrows to a point must be able to bookmark it and share it, and the six routes to one point must land on one page, so it is written and indexed once (the author, 2026-11-29: "Each can branch to 2. From each sub branch it finally further branches to the 3rd level").

Source: SCOPE-9 (a reader narrows by any path, then by the others; each narrowing can be bookmarked); the author, 2026-11-29.

- Given a topic's page, for example `/learn/vm`
- When the reader picks a topic of a second path, then one of the third, for example CPU, then performance
- Then the address follows the route, `/learn/vm/cpu/performance`, and the page shows only the sections the course map lists at that point
- And every address of a point carries a canonical link in the order object, technology, operation, which is the address itself when the route took that order
- And the same point reached by another route, for example `/learn/performance/cpu/vm`, shows the same sections, with its canonical address in the order object, technology, operation
- And the next step offers only the topics whose point the course map lists; a point the Book does not cover is not offered
- And a point with no section of its own shows the sections of its two-topic points
- And a section of level 5 or deeper is found by the course map's own lookup in the Book's Markdown, and a page that lists it shows that section's own text up to the next heading of any level, and never the text of its parent
- And the chapter index and its consumers (the reader, the jump index, search, `check-links`) stay at level 4: only the course map's lookup and `check:book-map` read deeper headings

Test scenarios:
- T-CONTENT-011a (anywhere, page test): open `/learn/cpu`, choose VM, then performance; the address is `/learn/cpu/vm/performance`, the route taken, and its canonical link is `/learn/vm/cpu/performance`; reload the route address `/learn/cpu/vm/performance` itself, not the canonical one; the same sections show. Once the VM course exists, the scenario also starts at `/learn/vm`, chooses CPU, then performance, and ends at `/learn/vm/cpu/performance`, with the same canonical link.
- T-CONTENT-011b (anywhere, page test): `/learn/performance/cpu/vm` shows the same sections as `/learn/vm/cpu/performance`, and its canonical link is `/learn/vm/cpu/performance`.
- T-CONTENT-011c (anywhere, page test on a fixture course map): from `/learn/network`, a topic with no point listed with network is not offered.
- T-CONTENT-011d (anywhere, page test; would fail if a level-5 point showed its parent): `/learn/guest-os/memory/capacity` shows the text of its level-5 section only, and the text of its parent "Guest OS Sizing", including CPU sizing, is absent.
- T-CONTENT-011e (anywhere, automated by `check:book-map`; would fail if the lookup stopped at level 4): a fixture entry naming a level-5 heading resolves to that heading's own text; one naming a missing level-5 heading fails and names it; the chapter index of the fixture has no level-5 entry.

### R-CONTENT-012 A course's order is reviewed by the author

Why: the order of a course is teaching, which needs the author's field experience.

Source: DESIGN-3; the author, 2026-11-29 ("Shouldn't you have a plan so we can review the structure and organisation?").

- Given a course in [book-structure.md](book-structure.md)
- When it enters the course map
- Then its lessons and sections are in the order the author reviewed, and the course map records the date of that review
- And a course with no review date is not shown on isvara.io; the parallel site shows it for the author's final batch review (R-CONTENT-018), with no remark about its review status (E1, 2026-12-07, in [round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md): no draft remark shows), and no page, line or date of an unreviewed course says the author reviewed it
- And every point page that at least one course lists is unreviewed while none of the courses that list its sections has a review date: it shows no remark, carries `noindex`, and is left out of the sitemap; one reviewed course is enough to index it
- And the `reviewed` field of a built course stays empty until the author's review, and only the author's word, recorded in the project chat, sets its date

Test scenarios:
- T-CONTENT-012a (anywhere, automated by the check of the course map): a fixture course with no review date is left out of `/learn`; one with a date is shown.
- T-CONTENT-012b (anywhere, automated by the check of the course map, to write; would fail if a draft course claimed the author's review): every course of the real map whose `reviewed` is empty renders its page with no review date and no draft remark, and the check fails when a `reviewed` date is set without a line of the author's word in the project's interview rounds that names that course.
- T-CONTENT-012c (anywhere, page test and sitemap check; would fail if an unreviewed point were indexed): every `/learn` point page whose courses all have an empty `reviewed` shows no draft remark and carries `noindex`, and no such address is in the sitemap; a fixture point listed by one reviewed course is indexed and in the sitemap.

## Search, infographics and old addresses

### R-CONTENT-013 Search over the Book, figures, glossary, misreadings and metric names

Why: readers search with the words they use, which are often not the Book's terms; a note is a page of the Book (R-CONTENT-025), and some hold the Book's only text on a point, such as Linux storage, so a search that skipped notes would answer "not found" where the Book has the answer.

Source: SCOPE-9 (one box over the pages, the glossary, misreadings and metric names; the words people use mapped; regular expressions); the author, 2026-11-29 ("Can it return image, not just text? There are many images in the repositories.").

- Given the search box (⌘K)
- When a reader types at least 2 characters
- Then results come from the Book's sections and figures, from the headings and text of the technical notes (R-CONTENT-025), and from the glossary, the misreadings and the metric names of Agent E2's export
- And a figure is found by its alt text and the words around it, and shows as a small image that opens its page at that figure
- And a result from a note is marked "Technical note", and opens the note's page at that heading
- And a word people use maps to the Book's and Agent E2's term through the export's `user-terms` rows
- And plain words are searched by default; with the regular-expression switch on, the text is read as a regular expression, and a help line gives three examples (Q-WS-131)
- And the query language (exclusion, phrases, OR, stars, filters, spelling help), the four result groups, highlighting, the keyboard, the empty state, recent searches and the offer of Ask are set in [search.md](search.md), R-SEARCH-001 to R-SEARCH-012; the author ruled all of them into release 1.0 on 2026-12-06

Test scenarios:
- T-CONTENT-013a (anywhere, automated by a unit test of the search index, `npm run test:search`): "ready" finds a section of `/read/part-3/cpu`; a word from a `user-terms` match finds its term; `co-?stop` with the switch on finds Co-stop.
- T-CONTENT-013b (anywhere, page test, `BASE_URL=... npm run test:search`): type "balloon" in ⌘K; a section of the Book and a glossary entry are listed; Enter opens the first.
- T-CONTENT-013c (anywhere, page test, `BASE_URL=... npm run test:search`): type "co-stop"; a figure result shows its image; Enter opens its page scrolled to that figure.
- T-CONTENT-013d (anywhere, automated by a unit test of the search index and a page test, `npm run test:search`): "blk-mq" or another term found only in the Linux storage note lists a result marked "Technical note"; with the Ask iO row first in the list, the page test moves to that result with ↓ and presses Enter, which opens `/read/notes/<note>` scrolled to that heading; a click on the result does the same. This fails when notes are left out of the index.

### R-CONTENT-014 The first infographic: the I/O path

Why: infographics are a core feature (SCOPE-9), and the I/O path is the first because it crosses every layer.

Source: SCOPE-9 (infographics as a core feature; first, the I/O path).

- Given the Book's sections on the storage I/O path, and the three technical notes that follow one request to the disk, on Windows, on Linux and on ESXi (R-CONTENT-025)
- When its infographic page opens
- Then it shows an SVG of the layers from the application to the controller's memory and media, which is where the three notes end, with the text of every box under it
- And the page is at `/infographics/io-path`
- And every fact on it cites a section of the Book or of a note, as a link
- And a layer that no section of the Book or note covers, such as a shared array behind the controller, is not drawn, and the page says where the drawing stops
- And the author reviews it before it is published; until then the page is `noindex` and shows no remark about it, and no page of the Book, no menu, no sitemap, no `llms.txt` and no search result lists it

Test scenarios:
- T-CONTENT-014a (anywhere, page test): the infographic shows the SVG and its text; every link under it opens a section of the Book or of a note.
- T-CONTENT-014b (anywhere, page test): `/infographics/io-path` shows no draft remark, is `noindex`, and shows the line where the drawing stops; no other page, the sitemap, `llms.txt` or the search results list it. This fails when a layer without a source is drawn or the draft is linked.

### R-CONTENT-015 Old addresses keep working

Why: links and bookmarks to today's pages must keep working after the rebuild.

Source: Q-WS-100; answer to Q-WS-44; Q-WS-142 (the Book keeps today's pages and addresses); the books of 2026-11-29, which rename and move chapters ([book-structure.md](book-structure.md), section The Book in its own order).

- Given today's addresses
- When `/read/<book>/<page>` or `/read/<book>/<page>#<heading>` is opened
- Then the page or the section that holds the heading opens, as R-CONTENT-031 sets
- And when an edition of the Book renames or moves a chapter, its old address redirects to the page that holds the text now, from the list `build/website/book/book-moves.json`
- And an address whose chapter the Book no longer holds, or that R-CONTENT-002 leaves out, redirects to its Part's opening page
- And `/guide`, `/guide/<book>` and `/map` redirect to `/learn`, and `/read/<book>` without a page to the book's first page
- And the address of a page that the section split moved, and an old `#anchor` of a heading that now sits on a section page, open the section page (R-CONTENT-031)

Test scenarios:
- T-CONTENT-015a (anywhere, page test): with script on, `/read/part-3/cpu#architecture` opens `/read/part-3/cpu/architecture`; `/guide` and `/map` answer 308 to `/learn`.
- T-CONTENT-015b (anywhere, automated by `qa/check-book-moves.mjs`, run as `npm run check:book-moves` in CI): every page address of the index before a refresh is in the new index or in `build/website/book/book-moves.json`; a fixture index that drops a page with no entry fails and names it.
- T-CONTENT-015c (anywhere, page test): `/read/part-1/cost--price-management` answers 308 to `/read/part-1/value-management/cost-versus-price`; `/read/part-4/automation` answers 308 to Part 4's opening page.

## How the Book is kept current

### R-CONTENT-016 A new edition reaches the site in one pull request

Why: the author edits the Word book, and the site must follow without hand work.

Source: Q-WS-142; DESIGN-37 (the conversion runs in Agent E2).

- Given a changed Word book in the media store
- When agent-e2's weekly book refresh has converted it (R-E2-033) and its pull request has merged, and isvara's weekly refresh then runs
- Then isvara's refresh takes Agent E2's export at its newest commit (`build/website/scripts/take-export.mjs`), re-indexes the pages, checks the export snapshot and every link, and opens one pull request that lists the pages that changed, the addresses that moved (R-CONTENT-015), the notes not yet placed (R-CONTENT-025) and the differences of R-CONTENT-004
- And a page a course names that no longer exists fails the check and is listed
- And the refresh reads no Word file and converts nothing: it reads the public agent-e2 and workspace with no token, and needs the store's write token only for the downloads archives
- And the figures reach the media store from the author's laptop (R-DEPLOY-005), not from the refresh
- And the proof of this flow, `npm run prove:edition-flow`, in its default mode builds Word files from the Book's text, and the Book it takes back from them keeps every page and every heading of the Book it started from: the list of pages (`book-pages.json`) is the same, no address of the Book is lost, and the headings are the same in number at each level from 1 to 7
- And that copy keeps each figure: where the Book's text holds an image, the Word file holds a small real PNG image in its place, so that the word counts of the chapters match those of the Book (counted without the attributes of table rows and cells, T-CONTENT-016f) and a chapter does not fall under the size at which the index splits it into pages (`THRESHOLD` of `build/website/scripts/gen-chapter-index.mjs`)
- And a level-7 heading of the Book becomes a Word "Heading 7" in the copy, and comes back as a level-7 heading
- And the proof never lowers `THRESHOLD` and never hides or lowers a warning of `check:book-map` to pass: it passes only when `check:book-map` prints 0 warnings

Test scenarios:
- T-CONTENT-016a (anywhere, automated by `npm run test:refresh-report`, a dry run of the refresh's report with a fixture book): one changed chapter is listed as changed; a course section whose heading the fixture removed fails and is named.
- T-CONTENT-016b (anywhere, manual by QA after the merge, in agent-isv/isvara): the refresh run on demand opens a pull request, or reports nothing changed, and its log shows the export commit it took.
- T-CONTENT-016c (anywhere, run by hand: `npm run prove:edition-flow` from `build/website/`, to write; would fail if the generated copy dropped a chapter): the page list the proof takes back from its generated Word files is the same as `build/website/book/book-pages.json`, page by page; a copy with one chapter under `THRESHOLD` that makes the index drop its split pages fails and names the missing pages.
- T-CONTENT-016d (anywhere, run by hand: `npm run prove:edition-flow`, to write): `npm run check:book-map` run on the Book the proof takes back prints 0 warnings, and the proof fails and shows the count when it prints any (the 250 warnings and 5 broken links of the copy that dropped the pages performance, capacity, other-metrics and esxtop).
- T-CONTENT-016e (anywhere, run by hand: `npm run prove:edition-flow`, to write): for each Part, the proof counts the headings of the Book and of the copy at each level from 1 to 7 and fails, naming the Part and the level, when the numbers differ; a copy that lost its level-7 headings fails at level 7.
- T-CONTENT-016f (anywhere, run by hand: `npm run prove:edition-flow`, to write): the words of the chapter "Provider Objects" of Part 3 in the copy equal those of the Book (the 1,299 words that the stripped images took out included), in two counts, each shown on failure: the equality test counts as `build/website/scripts/gen-chapter-index.mjs` counts after the attributes of `tr`, `td` and `th` are removed from both texts, because the two converters write different cell markup that carries no text (67 words in this chapter: 21,630 in both after removal); the threshold test uses the raw count the index uses to split pages, and the copy must be at or above `THRESHOLD` whenever the Book is, so that both split alike (22,220 in the Book and 22,287 in the copy, both above 22,000); a copy that strips the images fails and shows both counts.
- T-CONTENT-016g (anywhere, run by hand after release 1.0: `npm run prove:edition-flow -- --before <folder> --after <folder>` over the five real Word files of two editions, every check strict; the author, 2026-12-03: "Do after Release 1.0"): the chain passes on real files, and the report names exactly the pages that changed between the two editions. No release 1.0 gate reads this scenario.

### R-CONTENT-017 Agent E2's export feeds search, numbers and the quiz's questions only

Why: the Book is the author's text, and Agent E2's knowledge reaches readers through Ask, search's terms, the tools' numbers and the quiz's questions (R-CONTENT-026).

Source: Q-WS-142; DESIGN-3; contract C4; R-E2-036 in agent-e2's [knowledge-export.md](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/knowledge-export.md) (the quiz questions).

- Given the agent-e2 commit isvara.io pins
- When the site is built
- Then the glossary, the misreadings, the metric names, the `user-terms` rows, the catalog numbers and the questions of the quiz come from Agent E2's export at that commit
- And no page of the Book is written from the export

Test scenarios:
- T-CONTENT-017a (anywhere, automated by a unit test of the build, written in `qa/test-search-terms.mjs`, run by `npm run test:search-terms`): the search index's glossary entries equal the export's at the pinned commit; the Book's pages are unchanged when the pin moves.

### R-CONTENT-026 The export step carries Agent E2's questions to the quiz

Why: the quiz questions must be Agent E2's words, taken from its export, and a question's topic and lens must come from one recorded file, not from a guess.

Source: SCOPE-10; R-E2-036 in agent-e2's [knowledge-export.md](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/knowledge-export.md); contract C4; the author, 2026-12-02 ("pick Level 400 but short"; "1 set of fun quiz"; "Derive from file"); R-CONTENT-017.

- Given the agent-e2 commit isvara.io pins
- When the export step runs
- Then it copies the question files of Agent E2's export (R-E2-036), each file's text unchanged, and the question records, each with its identifier, the knowledge files it lists with their fingerprints, and its counts, into the export folder under `build/website/book/export`
- And the quiz reads its questions from there and from nowhere else
- And `check:export` fails, and names the question, when a question file differs from its question record's identifier or text in the export, or a question file has no question record
- And every question record carries `main_knowledge`, an id that is in its knowledge files; the quiz takes its topic and lens from it (R-PRACTICE-002, R-PRACTICE-004)
- And `check:export` fails, and names the question, when a question record has no `main_knowledge` or its `main_knowledge` is not in its knowledge list

Test scenarios:
- T-CONTENT-026a (anywhere, automated by `check:export`, to write): change one word of a question file in the export folder; `check:export` fails and names the question; the unchanged folder passes.
- T-CONTENT-026x (anywhere, automated by `check:export`, to write): a fixture record without `main_knowledge`, and a fixture whose `main_knowledge` is not in its knowledge list, each fail `check:export` and name the question; the real export passes.
- T-CONTENT-026b (anywhere, page test, to write): the quiz shows a question whose scenario, question, options and explanation are identical to its question file in the export folder.

### R-CONTENT-018 Every course is built on the parallel site and read there once, side by side

Why: the author reviews the pages as a reader before the whole Book is reorganised (the author, 2026-11-29: "do you plan to generate the pages in advance for review first?"), and reads them once, beside the live site, when the whole parallel site is up, because one read of everything side by side shows more than a read of each part alone (the author, 2026-12-01: "Why can't this wait until the website is up so I can review side by side?").

Source: the author, 2026-11-29 and 2026-12-01; CONSTRAINT-10 (the parallel site before the switch-over).

- Given a course the author reviewed in [book-structure.md](book-structure.md)
- When it is built
- Then it is published on the parallel site, starting with CPU, and its pull request names its address there
- And the next course is built without waiting for the author, and every course is listed on the milestone's review page for the author's one read of the whole parallel site, side by side with the live site

Test scenarios:
- T-CONTENT-018a (anywhere, automated by `qa/test-learn.mjs`): the course map lists each course of the reviewed structure that has been built, and each of them opens on the parallel site; a course that is not built is not listed. Changed on 2026-12-01 from "the course map holds no second course before the author's review", which the author withdrew; the build thread changes the test with the requirement.
- T-CONTENT-018b (anywhere, manual by the architect): the review page of M4 lists every built course with its address.

## The Book for people and machines

### R-CONTENT-019 The Book keeps the site's look on any screen

Why: the author asked for the same look and feel, and a page of the Book is read in full on a phone (PRINCIPLE-8).

Source: SCOPE-8 ("same look and feel"); answer to Q-WS-44; PRINCIPLE-8.

- Given a page of the Book, a course page and `/learn`
- When each opens at 375 pixels wide and on a desktop, in the dark and the light theme
- Then the page uses the site's design and needs no sideways scrolling
- And at 375 pixels the course page shows its lessons in order and the invitation of R-SITE-008

Test scenarios:
- T-CONTENT-019a (anywhere, page test with screenshots, `SHOTS=dir BASE_URL=... npm run test:page-frame`; the invitation of R-SITE-008 waits for M7): the three pages at both widths and both themes are no wider than the screen; the screenshots are kept for review.

### R-CONTENT-020 The Book can be found by search engines

Why: isvara.io becomes the authority only if people find its pages in search (GOAL-2, GOAL-6).

Source: DESIGN-3; Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md); the [measures of authority](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md) (search visibility).

- Given a page of the Book or a course page
- When it is built
- Then it has its own title of at least 15 characters, a description of 25 to 160 characters, its own canonical address, structured data, and a place in the sitemap and `llms.txt`

Test scenarios:
- T-CONTENT-020a (anywhere, automated by a check over the built pages, `npm run check:seo` after `npm run build`): every page of the Book and every course page meets the bounds; one with a shared canonical fails.

### R-CONTENT-021 isvara's rules for Claude describe the rebuilt site

Why: a session reads isvara's rules first, and rules for the old design would send it to rebuild AskIO.

Source: answer to Q-WS-48 ("yes": the "load-and-ask, no retrieval" rules retire, rewritten in isvara.io's first pull request); [SCOPE-8](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md).

Milestone: M4.

- Given isvara's [CLAUDE-PROJECT.md](https://github.com/e1-rahabok/isvara/blob/main/CLAUDE-PROJECT.md)
- When M4's first pull request merges
- Then it describes the Book built from the Word book, search and numbers from Agent E2's export, and Ask on Agent E2, and no longer forbids retrieval or a store beyond telemetry
- And it keeps the rules that still hold: the injection layers, the loop guard while AskIO runs, the SEO bounds, real links for navigation

Test scenarios:
- T-CONTENT-021a (anywhere, manual review by a fresh session): read CLAUDE-PROJECT.md against the before and after; expect no rule that forbids what M4 to M7 build, and no rule of the old site that no longer applies.

### R-CONTENT-022 A self-guided tutorial explains how the whole product is built

Why: visitors who trust the knowledge ask how it is made, and the method that built Isvara, Agent E2, the VCF vCommunity Adapter and PCM is itself knowledge the author wants to give away (GOAL-2, GOAL-6). A reader with no programming background must be able to follow it alone. The tutorial needs nothing of the new site, so it comes first, on the parallel site, in its current look.

Source: the author, 2026-11-29 ("it seems to me it is independent and it can be done earlier. What Isfara needs to do is just to have a link to it, and so it can be done first"); the author, 2026-11-28 ("The tutorial on the spec-driven development will be part of Isvara. It is a link that tells visitors how Isvara is built. In fact, how the whole set, Isvara, Agent E2, PCM, everything is built. It's a tutorial that they can read on their own"); DESIGN-4 (one master for each fact); PRINCIPLE-8 (desktop first); the author, 2026-12-04 ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-8.md), section The tutorial: pictures, no project history, plain language): "The list of 20 steps are duplicated on the home page. I think the home page should be infographic, instead of yet another list."; R-WS-042 in the workspace's [workspace.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/requirements/workspace.md).

Milestone: M3.6.

- Given the tutorial in the workspace repository (`tutorial/`), at the commit isvara pins
- When the parallel site is built (DESIGN-29); the live isvara.io gets the pages at the switch-over (M7)
- Then `/how-its-built` shows the method in the six steps of R-CONTENT-035; each chapter is at `/how-its-built/<chapter>`, with the previous and next chapter linked at its end, and the contents beside it
- And a reader finishes any chapter on the site, with no sign-in and no jump to GitHub for its text, images or the templates it names
- And the footer and the compact phone menu link to `/how-its-built` as "Spec-driven Development", and the header does not (R-SITE-001)
- And the contents page holds a section "How Isvara works" with one infographic of the site's technical parts (R-CONTENT-030); no overlay or footer button opens it
- And the text of each chapter is the workspace's, shown unchanged: no rewrite by a model, no second copy kept by hand
- And the build fails when the pinned tutorial has a chapter the site lacks, or the site has a chapter the pin lacks
- And on a phone each chapter reads in one column, and the contents list opens from the chapter's top

Test scenarios:
- T-CONTENT-022a (anywhere, automated by a check `qa/check-tutorial.mjs`, to write: the check runs on the real pin in CI, the fixture does not exist): with a fixture of 3 chapters and a site of 2, the check fails and names the missing one; the real pin and site pass; a page whose text differs from its chapter fails.
- T-CONTENT-022b (anywhere, page test at 1,280 pixels): open the first chapter; follow "next" from it to the last; every image on each page loads; no link on a chapter page leaves the site except the ones the chapter itself names.
- T-CONTENT-022c (anywhere, page test at 375 pixels): a chapter is no wider than the screen and its contents list opens.
- T-CONTENT-022d (anywhere, page test): the footer and the phone menu hold "Spec-driven Development" and the header does not.
- T-CONTENT-022f (anywhere, page test, in `qa/test-tutorial-contents.mjs`): `/how-its-built` is titled "Spec-driven Development" and holds the section "How Isvara works" of R-CONTENT-030 and no "Powered by" section. The scenarios of R-CONTENT-030 replace the old check of the four stack links.
- T-CONTENT-022e: replaced by T-CONTENT-035a.

### R-CONTENT-030 The tutorial's contents page shows how the site's technical parts work together

Why: the contents page named four products under "Powered by" and said nothing of how they fit. A reader who trusts the Book asks how the site gets its text, how it answers a question and what checks it. One infographic answers that, and a reader who knows VMware but not web software can follow it.

Source: DESIGN-4 (one master for each fact); PRINCIPLE-8 (desktop first); the author, 2026-12-06 ([round 9](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-9.md), section Spec-driven Development page: a technical architecture infographic in place of "Powered by"): "add a section of the website technical architecture. Replace the "powered by" section with an informative infographics showing how technical components work together."; R-CONTENT-022; R-TOOL-010 (boxes that open on a click, no presentation mode); R-SITE-001 and R-SITE-008 (phone); R-WORDING-001; the facts in [architecture-facts.md](../design/architecture-facts.md).

Milestone: M4.

Design: the section replaces "Powered by" at the same place, after the step cards and the line "More to read" (R-CONTENT-035). It follows the look of the home page's big picture and of Advanced troubleshooting: boxes that open on a click, drawn with the site's colours, with no presentation mode, no timer and no zoom. Thirteen boxes sit in two pictures, each with its bands left to right on a wide screen and top to bottom on a phone. The first picture, From files to a running site, has the bands Written (The Book, Agent E2's knowledge, The specification) and Built and checked (The pinned copies, The site's code, Checks on every change, Hosting). The second, What runs when a visitor arrives, has the bands Where it runs (Hosting, drawn again as a dashed outline so its lines have an end), Served and used (Reading and search, Tools in your browser, MCP server, Ask: the guard) and Kept and answered (Stores, Agent E2 answers, and Agent E2's knowledge drawn again as a dashed outline). The author asked on 2026-12-09 for the lines to cross nowhere, to have rounded corners and arrowheads with a shaft, and for colour that means something; two pictures keep the lines short and untangled. Colour means the system a box belongs to, as in the project's system picture: teal for files that people write, blue for Agent E2, purple for isvara.io, an outline with no tint for an outside service; each picture has a key that names the four colours and says what a line shows. The step cards of the page have no colour of their own (R-CONTENT-035). Arrows join the boxes that pass something on. Boxes carry no logo or mark of a product: a product shows as its name in text. Boxes sit on a grid whose rows put boxes that hand on to one another side by side, so most lines are straight. An arrow is one drawn line between two boxes: a part that serves four parts draws four arrows. The drawing is built from the facts in order, and each arrow has one sentence of its own. Two parts of the drawing depend on what the deployment has connected, read when the page is served (the same settings that the Ask route and the stores read): an answer service (Agent E2) and a store (Redis). The page states what runs on that deployment and nothing else: with no answer service, the box "Agent E2 answers", the sentences that name Agent E2 as the answerer and the arrows to it are absent, and the guard box says "No answer service is connected to this deployment."; with no store, the Redis sentences and the arrow from the guard to the stores are absent, and the box Stores says "No store is connected to this deployment, so counts and the question log are off." The arrows then number 12 with neither connected, 13 with a store, 15 with an answer service, 16 with both. The facts, with the file that holds each, are in [architecture-facts.md](../design/architecture-facts.md); the wireframe is in [visitor-experience.md](../design/visitor-experience.md).

- Given the page `/how-its-built`
- When a visitor opens it
- Then the section "How Isvara works" sits where "Powered by" sat, and the page has no "Powered by" heading and no card with a product mark
- And the infographic shows its boxes in the three bands, each box with a title and one line, and an arrow wherever one box passes something to another
- And a click, the Enter key or the Space key on a box opens its detail in place, below the box; a second click closes it; one box is open at a time; each box is a button that says whether it is open
- And a detail says what the part does, what it takes in and from where, what it hands on and to where, and names the products it runs on, each as a link to the owner's site
- And a detail links to the page or the file in this project that shows the part: a chapter of the tutorial, a page of the site or a file on GitHub
- And under the drawing, a closed section "The same, as text" holds each box's title, line and detail and one sentence for each arrow that applies to the deployment, in the DOM, so a reader without scripts, a search and Agent E2 read all of it
- And on a screen 1,000 pixels wide or more the bands of each picture sit side by side, each a column of boxes, and the arrows are drawn as lines behind the boxes: straight down inside a band and across to the next band, in lanes between the bands; no two lines cross or run along one another except the branches of one tree that leaves one box; every corner is rounded; every arrowhead is at least 14 pixels long with a straight shaft of at least 26 pixels behind it; below 1,000 pixels the bands stack in one column in the same order, each box is as wide as the screen, the dashed copies are not shown, the only arrows drawn are one pointing down between two bands, and the closed text lists every arrow; no text is smaller than 14 pixels, and the page has no sideways scroll at 375 pixels, with every box open in turn
- And arrows are hidden from assistive tools, since the text lists them; a box is at least 44 pixels tall, so a finger can open it; each band is named in words, each picture has a key that names its four colours, a colour means the same system in every box, and the key above the step cards names who acts for each colour, the focus of each box is visible, and the text reads in the light and the dark theme at a contrast of at least 4.5 to 1
- And the section shows only what exists on the deployment that serves it: no sentence says planned, soon, later or will, and a statement that Agent E2 answers a visitor's question, or that questions are logged in Redis, appears only where that part is connected
- And the box "The pinned copies" says that the site reads the fixed copy of Agent E2's export for the Book, the glossary, search and every number and never calls Agent E2 live for them, and that a change in Agent E2 reaches the site only through a merged pull request, which it explains in plain words (fact F54, owned by [calling-agent-e2.md](../architecture/calling-agent-e2.md), section The export)
- And every sentence of a box comes from a fact of [architecture-facts.md](../design/architecture-facts.md), and a check fails when a fact's source file no longer holds what the fact says
- And a word of a box that a VMware reader may not know (MCP, TypeScript, lint, Lighthouse, BotID, embedding, CodeQL, pull request) is explained in plain words in the same box, and a box's title is readable alone
- And under the drawing a short list "Built with" names each product and each model the boxes name, with the AI Gateway: the name as its owner writes it, its owner, what it does here, and its licence for code that ships or "service" for one that does not; the licence is the one in THIRD-PARTY-NOTICES.md, a model has the line "see the model's own terms" where the notices file holds none, and a name links to its owner's site
- And the section's words are in `build/website/wording/how-its-built.md`, with the page's other words moved in the same pull request (R-WORDING-006), and no sentence of the section is typed in code

Test scenarios:
- T-CONTENT-030a (anywhere, page test at 1,280 pixels, to write): the page holds the heading "How Isvara works" and no "Powered by"; the section has no image and no inline mark of a product; it holds twelve box buttons, each `aria-expanded="false"`, and thirteen with an answer service connected (T-CONTENT-030i); a click opens a box and shows its detail, a click on a second box closes the first, Enter and Space do the same as a click; Tab shows an outline on each box.
  - Why: this fails if the old cards stay or a box cannot be reached by keyboard.
- T-CONTENT-030b (anywhere, page test at 375 and 1,000 pixels, both themes, to write): at 375 pixels the page is no wider than the screen with each box open in turn, the boxes sit in one column in the order of the bands, and the smallest text is at least 14 pixels; at 1,000 pixels the three bands sit side by side.
  - Why: a drawing shrunk until its text cannot be read is the failure to catch.
- T-CONTENT-030c (anywhere, automated by `npm run check:architecture`, to write): each fact of the data file names a source file and a text that file must hold; the check reads the files in this repository, at the pinned commit of Agent E2 and of the workspace for the files that live there, and fails and names the fact when a text is missing; a planted fact with a wrong text fails.
  - Why: the architecture changes faster than a drawing is reviewed, and a drawing that states a gone part misleads.
- T-CONTENT-030d (anywhere, page test, to write): the closed section "The same, as text" holds the title, line and detail of every box and one sentence for every arrow; at 1,000 pixels the number of sentences equals the number of arrows drawn, and at 375 pixels the text still holds every sentence; with scripts off, the same text is in the page's HTML.
  - Why: a drawing whose text lives only in the picture cannot be read by a screen reader or searched.
- T-CONTENT-030e (anywhere, automated by `npm run check:wording` and `npm run lint`, to write): the section's entries are all in `wording/how-its-built.md`, each read by code; a typed sentence in the page's code fails the lint; a section word of "planned", "soon", "coming", "later" or "will" fails, and so does "App Router" or "vector store", which a reader does not know.
  - Why: this keeps the section true as it is edited, and its words findable by the author.
- T-CONTENT-030p (anywhere, automated by `npm run check:architecture`, with a manual row for QA): the text of fact F54 is in `architecture/calling-agent-e2.md`; a planted edit that removes the sentence from that file fails and names F54. QA reads the box "The pinned copies" against F54 in the run of T-CONTENT-030h.
  - Why: the pin is the one place where a reader may think the site is live, so the sentence has one owner and the box repeats it.
- T-CONTENT-030f (anywhere, page test, to write): "Built with" names each product and each model that a box names under "Runs on", and Vercel's AI Gateway; each name links to a site outside isvara.io with `rel="noopener noreferrer"`; each licence equals the licence of the same package in THIRD-PARTY-NOTICES.md; the names Next.js, React, Vercel, Upstash Redis, GitHub, SheetJS and the Model Context Protocol SDK are present, and Gemma 4 31B when an answer service is connected; the page holds no `img` of a product mark.
  - Why: this keeps names and licences accurate and the old logos out.
- T-CONTENT-030g (anywhere, page test, both themes, to write): the colour of a box's title, line and detail and of a band's name against its background is at least 4.5 to 1.
  - Why: the site has two themes, and a colour chosen in one fails in the other.
- T-CONTENT-030h (anywhere, manual by QA): QA takes each row of [architecture-facts.md](../design/architecture-facts.md), opens its source, and marks the row true or false in the report; a false row fails the change. QA also lists each link of the section, opens it and notes where it lands.
  - Why: a check that matches text proves the text is there, and QA judges whether the sentence says what the text means.
- T-CONTENT-030i (anywhere, page test with a stub, to write): the page is served three times. With no answer service address and no store: twelve boxes, twelve arrows, no gated sentence, the guard box says "No answer service is connected to this deployment." and the box Stores says no store is connected. With the address of a stub answer service set: thirteen boxes, fifteen arrows, the sentences that name Agent E2 as the answerer. With a store set as well: sixteen arrows and the Redis sentences. Each count equals the number of sentences in the text version.
  - Why: on 2026-12-06 the parallel site has no answer service address and no store, so the section would state something that does not run there; a test of the off state is the only proof that it does not.
- T-CONTENT-030k (anywhere, manual by QA): with the answer service connected, a question typed on the deployment under test comes back from Agent E2, and the box "Agent E2 answers" is then true; without it the page's off line is true and Ask shows that Agent E2 is unavailable (R-ASK-002).
  - Why: a stub proves the switch and a real question proves the claim.
- T-CONTENT-030l (anywhere, page test, to write): every link inside an open box resolves: an address of the site opens a page, a file on GitHub answers 200.
  - Why: a box that names a file must open it.
- T-CONTENT-030n (anywhere, automated by `npm run test:architecture-route`): with the boxes laid out as the page lays them out, for each of the four deployments, every arrow has a line, no two lines of different trees cross or run along one another, no line runs through a box it does not join, every bent line has rounded corners, every line runs straight for at least 26 pixels (and 14 for the head) before its box, a line down inside a band starts under the open detail of the box above, and planted crossings and overlaps are found.
  - Why: the lines were drawn by rule and criss-crossed; the rule must be proven on the layout.
- T-CONTENT-030o (anywhere, page test at 1,280 pixels, in `qa/test-tutorial-contents.mjs`): each picture has a key that names the four colours in the wording file and says what a line shows; a bent drawn line has a rounded corner; the arrowhead is 14 pixels or more; the second picture shows its dashed copy.
  - Why: colour must carry a meaning that the page states.
- T-CONTENT-030m (anywhere, automated by `qa/text-before-after.mjs`, to write): the visible text of the page's other parts, read before and after the move to the wording folder, is the same (R-WORDING-006).
  - Why: moving the page's words must not change them.
- T-CONTENT-030j (anywhere, page test, to write): the tab order follows the reading order, bands left to right and boxes top to bottom, and the links of an opened detail are the next stops after its box.
  - Why: a keyboard reader must meet the detail where it opens.

### R-CONTENT-023 One page explains the whole concept

Why: a visitor meets Isvara, Agent E2, the VCF vCommunity Adapter, Private Cloud Manager (PCM) and the Private Cloud Workspace one at a time, and cannot tell that they are one design; a page that shows how they fit answers "what is all this?" for a first-time visitor (GOAL-6).

Source: the author, 2026-11-28 ("Add a page in Isvara that explains the whole concept. Private Cloud Manager, Isvara, Agent E2, Private Cloud Workspace, how everything is designed as one"); DESIGN-4 (one master for each fact); PRINCIPLE-8 (desktop first).

Milestone: M4.

- Given the workspace's overview of the whole product (`spec/concept.md`, to write), at the commit isvara pins, and its drawings `images/parts.svg` (the parts and what each does) and `images/system.svg` (how they connect)
- When the site is built
- Then `/concept` shows that overview and the drawings, in the workspace's own words and with no rewrite by a model
- And the drawings are the workspace's own SVG files, copied at the pin and never redrawn, each with the text that the workspace generates under it, so a reader without images has the same content
- And it says, for each part, what it does, what it sends to another part and what it reads from one, in plain sentences a VMware administrator follows without programming knowledge: the part's section holds at least three sentences and no list items, uses the words "sends" and "reads", and names at least one other part. The check counts as follows:
  - The part's section is the text under its heading, up to the next heading of the same or a higher level; the heading line itself, the image text and the text of a deeper heading under it are not counted, and text under another part's heading is never counted.
  - A sentence is a run of at least three words that ends at a full stop, a question mark or an exclamation mark followed by a space or by the end of the section. Backticked text, link addresses and file names are removed first, and a full stop does not end a sentence when it follows "e.g", "i.e", "etc" or "vs", sits inside a word, a name or a number, or is followed by a lower-case letter or a digit.
  - The words "sends" and "reads" match as whole words, in any case: "SENDS" counts, "sender" and "readsheet" do not.
  - Another part is named by one of these spellings, in any case and as a whole phrase: Agent E2; VCF vCommunity Adapter or the adapter; Private Cloud Manager or PCM; isvara.io or Isvara; Private Cloud Workspace or the workspace. The part's own spellings in its own section are not counted.
  - A list item is a line that, after any indentation of spaces or tabs, starts with a dash, an asterisk, a plus sign, a number followed by a full stop or by a closing bracket, or a vertical bar (a table row).
- And it names the five parts: Agent E2, the VCF vCommunity Adapter, PCM, isvara.io and the workspace
- And it links to the tutorial (`/how-its-built`), the manual and the PCM demo
- And the compact menu holds "The whole concept", and the header and the footer do not (R-SITE-001)
- And the build fails when the pinned overview lacks one of the five parts, when a part's section is a list or lacks one of the words "sends" and "reads" or the name of another part, or when the site text differs from the pin

Test scenarios:
- T-CONTENT-023a (anywhere, automated by a check `qa/check-concept.mjs`, `npm run check:concept`, also against the built page): with a pin whose overview lacks the PCM, the check fails and names it; a pin whose section for a part is a list of labelled items fails and names the part; a pin whose section for a part lacks the word "sends", lacks the word "reads", names no other part, or holds fewer than three sentences, fails and names the part and the missing item; a section of three sentences written as a dashed list fails, and the same text in plain lines passes; one plant for each counting rule: a part's text placed under the next part's heading fails; a section of two sentences with an "e.g." and a backticked file name between them fails, and the same section with a third sentence passes; "SENDS" in capitals passes and "sender" fails; a section that names only its own part fails, and one that says "the adapter" passes; a section of three sentences with one item written "1)" fails, and so does one with an indented dash; the real pin passes; a site page whose text differs from the pin fails.
- T-CONTENT-023b (anywhere, page test `qa/test-concept-page.mjs`, `npm run test:concept`, at 1,280 pixels; the manual's link waits for the manual, M7): open `/concept`; every drawing loads and has its text under it; the five part names appear; each link named above resolves on the site, apart from the PCM demo, which opens its own address.
- T-CONTENT-023c (anywhere, the same page test at 375 pixels): the page is no wider than the screen.
- T-CONTENT-023d (anywhere, the same page test): the compact menu holds "The whole concept" and the header and the footer do not.

### R-CONTENT-024 Every citation opens the Book where it can

Why: a reader follows a citation to learn, and the Book is the text written for people; Agent E2's knowledge files are written for a model.

Source: Q-WS-142; answer to Q-WS-45 ("User must be able to click on the cited page... Tell him the source is not designed for human, but for LLM"); for the quote clause, the workspace's R-WS-039 Source line: CONSTRAINT-11, the author's 2026-11-29 ruling on the 2am incident text and the architect's ruling of 2026-12-02. No message of the author about quotes in general is recorded, so the clause is a design call by the architect, listed for the author's review.

- Given a citation in a tool or a quiz question, the 2am game, the health check, a week's quote or an Ask answer
- When the reader follows it
- Then it opens the section of the Book that explains the point, named with the question, tool or check when it is written
- And when no section of the Book covers the point, it opens the knowledge file at `/knowledge/<id>`, as Agent E2 reads it, with the note that it is written for an AI model
- And an Ask answer's sources, which are knowledge file IDs, open `/knowledge/<id>` and, where the course map names a section for that file, that section too
- And an excerpt of a knowledge file that another page shows unchanged, such as a tool page showing lines of Agent E2's dashboard files, carries the mark `data-source="knowledge"` too, and the page-writing check (R-WS-039) honours it when the element's text equals one line or one table cell of a knowledge file in the pinned export. The rendering code sets the mark on each excerpt, as it does for whole files, and the author never does; the page's own sentences never carry it. A marked element that matches no line and no cell fails, and so does a builder sentence that carries the mark. The reason: excerpts are Agent E2's words shown unchanged, and dropping them would remove the tool's evidence

- And a file ID is recognised by matching the IDs and the paths of the knowledge files of the pinned export; a file ID such as `sp5-framework` is never link text or visible text outside an element marked `data-source="knowledge"` (R-WS-039): a link to a knowledge file is named by the file's title. An ID inside a kept excerpt stays as Agent E2 wrote it, and the equality rule above does not loosen. A page picks excerpt lines that hold no file ID, and where a file has no such line the page drops the excerpt and links the file by its title. The check matches only the IDs and paths that the build reads from the pinned export, never a word: a bare word such as "glossary" is not a file ID

- And the page-writing check (R-WS-039) also fails a node tag of a drawing (n1 to n6) in visible text, and an abbreviation with no definition on its page: the first use of "SP5" reads "the SP5 Framework, the IT business strategy supported by five components: Policy, Pillars, Process, People, Platform" (after the Book's words, part 1), and a later use says "SP5 Framework". Any other abbreviation is defined on the page at its first use, except two classes. Daily-use terms are the list `allowed_abbreviations` in the workspace's `flagged-phrases.yaml`: VM, HA, CPU, DRS, vCenter, ESXi, vSphere, VCF, RAM, SLA, KPI, AI, API, OS, ID, IT, US, PDF, CSV, URL, HTML, JSON, SVG, HTTP, IP, DNS, VPN, GB, MB, KB, SQL, GPU, UI, NUMA, DRAM, SSD, NOC, CIO and MCP (the header label leads to a page that defines MCP); SP5 is not on it. Book figures are the drawings taken from the Book, such as `io-path.svg` with HBA, SSD, GAVG, KAVG and VMFS: their text is the author's own, out of scope like the Book (CONSTRAINT-11), and the list `book_figures` in the same file names each by file name, with its reason; the check skips a listed file's text only. A token that ends in a file extension, such as README.md, is a file name and is not an abbreviation; a bare README is. The mark `data-source="book"` also covers lists whose text comes from the Book, such as the chapter titles in /learn and /guide ("SDDC vs IaaS", "MS Windows"): the check skips their abbreviations only when the element's text equals the Book's export text, the mark is set by rendering code only, and an altered text or a builder sentence with the mark fails. A name with a digit, such as Agent E2, is not an abbreviation, and a standalone drawing relies on its page's text for the first use. The project's own terms (PCM, CI, ACME, README, QA) are defined on each page that uses them and are listed nowhere; where a reader page needs QA only for a project process, it says it in plain words. The header buttons are written "Search" and "Menu" in title case

- And the author's quotes stay verbatim: a quote the page shows is out of scope for the abbreviation rule, like Book text (the workspace's R-WS-039). The rendering code marks the quote block with `data-source="quote"`, and the check honours the mark only when the element's text equals a whole quoted passage, word for word, of a file of `build/website/book/author-input/`: the text after "> " of a blockquote line, or the text inside quote marks, without the prefix of the line that names the author and the date. The mark is set by rendering code only, never by the author of the page text. A marked element whose text equals no such passage fails. `build/website/book/author-input/` is a pinned copy of the workspace's `spec/author-input/`, taken by `build/website/scripts/take-author-input.mjs` (`npm run sync:author-input`) and never edited by hand; its `pin.json` names the workspace commit and the hash of each file, and `npm run check:author-input-pin` fails when a hash differs from the file at the pinned commit or when the pinned commit is not the newest that changed the folder

Test scenarios:
- T-CONTENT-024a (anywhere, automated by `npm run check-links`, extended): every citation of the tools, the quiz and the game resolves to a section of the Book or to a knowledge file in the export; a fixture citation to neither fails.
- T-CONTENT-024b (anywhere, page test): `/knowledge/<id>` of a fixture file shows its text and the note.
- T-CONTENT-024c (anywhere, automated by `qa/check-page-writing.mjs`; the workspace's T-WS-039g): the text of a knowledge file that `/knowledge/<id>` shows is out of scope of the page-writing check (R-WS-039), as the author's text written for an AI model. The code that renders it wraps it in an element with `data-source="knowledge"`, set by the rendering code, for whole files and for excerpts alike, and never by the author of a text. A fixture page whose file text holds "X, not Y" passes; the same text outside a marked element fails; a marked element whose text differs from the file's text in the pinned export fails; the page's note and frame, with a planted "R-WS-006", fail.
- T-CONTENT-024d (anywhere, automated by `qa/check-page-writing.mjs`; the workspace's T-WS-039h): on a fixture tool page, a marked element whose text equals one line of a fixture knowledge file and holds "X, not Y" passes; a marked element whose text equals one table cell of that file passes; the same line with one word changed fails; a builder sentence of the page that carries the mark and is in no knowledge file fails; the same sentence without the mark fails with its rule.
- T-CONTENT-024e (anywhere, automated by `qa/check-page-writing.mjs`; the workspace's T-WS-039k): a planted link whose text is a bare file ID such as `sp5-framework` fails with the rule "file ID"; the same link with the file's title as text passes; the same ID inside a marked element whose text equals a line of the file in the pinned export passes.
- T-CONTENT-024f (anywhere, automated by the same test, to write; the workspace's T-WS-039l): on a fixture tool page, an unmarked excerpt whose line holds a file ID fails; a page that drops the excerpt of a file with no line free of IDs and links the file by its title passes.
- T-CONTENT-024g (anywhere, automated by the same test, to write; the workspace's T-WS-039i): a planted page with the node tag "n3" in a drawing label fails with the rule "node tag"; the label written as the part's name passes.
- T-CONTENT-024h (anywhere, automated by the same test, to write; the workspace's T-WS-039j): a planted page that uses "SP5" with no definition fails; a page with the first-use wording above and later uses "SP5 Framework" passes; a use before the first-use wording fails; a planted abbreviation in no list and defined nowhere on its page fails; "VM" and "vCenter" with no definition pass.
- T-CONTENT-024i (anywhere, automated by the same test, to write; the workspace's T-WS-039m): a planted page that uses "API" and "MCP" with no definition passes; a planted page that uses "ACME" with no definition fails; a drawing listed in `book_figures` whose text holds "HBA", "GAVG" and "VMFS" passes, and the same text in an unlisted drawing fails; a page that uses "Agent E2" passes.
- T-CONTENT-024j (anywhere, automated by the same test, to write; the workspace's T-WS-039n): "README.md" passes and a bare "README" fails; a Book-marked list equal to the Book's export passes with its abbreviations undefined; the same list with one word changed fails; a builder sentence with the mark fails.
- T-CONTENT-024k (anywhere, automated by the same test, to write; the workspace's T-WS-039o): a quote equal to a whole quoted passage of a file of `build/website/book/author-input/`, marked `data-source="quote"`, passes with its abbreviations as written; the same quote with one word changed and the mark fails; the quote with the author-and-date prefix fails; an undefined abbreviation in a builder sentence outside a marked quote fails as before.
- T-CONTENT-024n (anywhere, automated in CI by `qa/check-author-input-pin.mjs`, to write; the workspace's T-WS-039r): every file hash in `build/website/book/author-input/pin.json` equals the hash of that file at the pinned commit, and the pinned commit is the newest that changed the workspace's `spec/author-input/`; a copy behind `main`, or a hand-edited file, fails.
- T-CONTENT-024l (anywhere, automated by the same test, to write; the workspace's T-WS-039p): a planted page that shows a real knowledge-file path of the pinned export outside an element marked `data-source="knowledge"` fails with the rule "file ID".
- T-CONTENT-024m (anywhere, automated by the same test, to write; the workspace's T-WS-039q): a planted page that uses the word "glossary" in a sentence, with no file ID of the export, passes.

### R-CONTENT-027 A page states its content and does not present Agent E2 as the speaker

Why: Agent E2 is the assistant that answers a visitor's question, and nothing else. A heading such as "What Agent E2 says about the NOC" presents it as an adviser that volunteers opinions, and a visitor reads for the content, not for who holds it. The pattern came from the dashboard blueprint of the tools, which cited its source as the speaker, and spread to the planner's source panel and to labels that name Agent E2 as the owner of a file.

Source: DESIGN-7; E1, 2026-12-03: "The site has many instances of 'What Agent E2 says about '. Agent E2 is just an AI Agent. It answers questions, that's all. It is not an influencer or guru that gives unsolicited advice. Even if it does, visitors don't care. What they care is the content."; R-TOOL-005; the workspace's writing rules, which allow no heading that opens with What or Where.

Milestone: M4.

- Given every page and every tool of the site, and the text of its exports and descriptions
- When the page shows content that comes from a knowledge file or the catalog
- Then the heading names the topic ("Dashboards for the NOC"), and no heading, label, lede or note says that Agent E2 says, thinks, knows, recommends, advises or suggests
- And a source is shown as a link to the knowledge file, titled by the file (R-CONTENT-024), and not as a speaker
- And Agent E2 is named where it answers a visitor's question: the Ask page, its status lines and its errors, the tool name "Ask Agent E2" and the sentence that says what the product is
- And the knowledge files, the Book's text and the author's quotes keep their own words (CONSTRAINT-11)

Test scenarios:
- T-CONTENT-027a (anywhere, automated by `npm run check:agent-labels`, `qa/check-agent-labels.mjs`, run on the code and, with `--built`, on the text of the built pages): none of the phrases of the list `speaker_phrases` in the workspace's flagged-phrases.yaml, which the check reads from a clone of the workspace, is found; a planted line "What Agent E2 says about X" fails with its file and line, and so do the leftovers of 2026-12-03: "Reset to Agent E2's numbers", "which Agent E2's KPI scores", "the knowledge Agent E2 holds" and "grounded private-cloud advisor".
- T-CONTENT-027b (anywhere, automated by the same script): the dashboard blueprint's second section is headed "Dashboards for" and the persona's name, for each persona.

### R-CONTENT-028 Chapter and section numbers follow the Word book

Why: the old isvara.io took a section for a chapter and showed many chapters where the Word book has few. A reader who is told "Part 1, Chapter 2" must find Performance Management there, and the numbers on the site must match the Word book the reader may also hold.

Source: E1, 2026-12-04: "You did not update the headings properly. The old isvara.io got the hierarchy wrong. It treats subchapter as a chapter, so it ended up with many chapters. Performance is Part 1 Chapter 2, not 1.9. See Part 3 is also wrong. Are you able to fix? Use the MS word files as the authority and fix."; DESIGN-3; CONSTRAINT-11; R-CONTENT-002; [book-numbering.md](book-numbering.md), which holds the outline of every Part, the numbers today and the differences.

Milestone: M4.

- Given the five Word books, whose heading styles set the hierarchy (in a Part, Heading 2 is a chapter and Heading 3 a section; in the Executive Summary, Heading 1 is a chapter and Heading 2 a section), and the Markdown that the converter makes from them
- When the site is built
- Then a chapter is numbered by its place among the chapters of its Part, from 1, and a section by its chapter and its place in it, such as 2.3 for the third section of chapter 2
- And Part 4 keeps the Word numbers of its two chapters, SDDC vs IaaS 3 and Epilogue 4, because Super Metrics (1) and Automation (2) have no page (R-CONTENT-002)
- And the numbers come from the heading depth in the Markdown, and a page cut for length never changes a number
- And the sidebar lists the chapters of the open Part, and under the open chapter its sections, each with its number
- And the panel "The Book, in its own order" lists the chapters of each Part with their numbers, and each chapter's sections under it, one level in; no section stands beside a chapter
- And the title of a page, its trail, the previous and next links and the search results show the same numbers
- And a heading that sits more than one level below its parent in the Markdown counts as one level below it, so "Do you need this whitepaper?", which sits two levels below Introduction in the Executive Summary, is its section 1.1
- And an address holds the names of the Book, the chapter and the section (`/read/part-1/performance-management/baseline-profiling`), never a number, so a renumbering needs no redirect (R-CONTENT-015, R-CONTENT-031)
- And the build fails when a number shown differs from the number the heading depth gives

Test scenarios:
- T-CONTENT-028a (anywhere, automated by `npm run check:book-numbers`, `qa/check-book-numbers.mjs`, to write): the check reads `build/website/book/books/` and the numbers of the built pages and fails, naming the page, when a number differs from the one its heading depth gives; on the Book it reports 0 differences, where today it would report the 41 of [book-numbering.md](book-numbering.md).
- T-CONTENT-028b (anywhere, automated by the same script, run on a fixture Part): a fixture Part with three chapters, the second cut into two pages, numbers its chapters 1, 2 and 3 and its sections of chapter 2 as 2.1 and 2.2; a fixture that numbers the second page as chapter 3 fails and names it; a fixture heading two levels below its chapter is numbered as the chapter's next section.
- T-CONTENT-028c (anywhere, page test, `BASE_URL=... npm run test:page-frame`): the sidebar of `/read/part-1/performance-management` shows "2 Performance Management" as the open chapter, with its five sections numbered 2.1 to 2.5 under it, and shows chapters 1, 3, 4 and 5; the sidebar of `/read/part-3/provider-objects` shows chapter 7 with sections 7.1 Overview to 7.5 esxtop, and the Part has 8 chapters, not 12 entries.
- T-CONTENT-028d (anywhere, page test, same command): the panel on the Book's home page lists 5 chapters under Part 1 and 8 under Part 3, and "Performance" appears under Provider Objects of Part 3 and under no other heading of that Part's chapters.

### R-CONTENT-029 The author's table-of-contents Word files are the authority for the Book's headings

Why: the Word books keep changing. A session that needs the Book's chapters and numbers should not open a full Word file or a PDF, which is slow and, in a cloud session, often not readable. The author keeps small Word files that hold only the headings.

Source: E1, 2026-12-04: "The books will keep on changing in the future. To make it easier for your, you can assume vercel will have 1 small file that only has the headings. So it's tiny table of contents files. You can use it to save your time in the future. What should you do so you're aware of this facility?" and, on seeing the files: "The TOC is under a subfolder" (a screenshot of the media store, folder `downloads/toc`); DESIGN-3; R-CONTENT-028; [book-numbering.md](book-numbering.md). Checked on 2026-12-04: the screenshot shows five files there, 18 to 54 KB each, uploaded the same day; a cloud session fetched all five from the media base with no sign-in and read their headings: every chapter and section number and title equals the outline of isvara#135 (Executive Summary 5 chapters, Part 1 5, Part 2 10, Part 3 8, Part 4 chapters 3 and 4), apart from the doubled words in five chapter titles. `build/website/book/chapter-index.json` (118,646 bytes) holds headings without the Word numbers, and `build/website/book/book-outline.json` (isvara#135) holds the numbers, built from the Markdown.

Milestone: M4.

- Given the five table-of-contents files that the author keeps in the media store, in the folder `downloads/toc/`: `Executive Summary.docx`, `PART 1 - Concepts.docx`, `PART 2 - Consumption.docx`, `PART 3 - Counters.docx` and `PART 4 - Miscellaneous.docx` (18,374 to 54,019 bytes; read on 2026-12-04 from a cloud session, with no sign-in, at the media base of the site)
- When a session touches a heading, a number or the order of the Book
- Then it reads these files first, before any full Word file or PDF, at `<NEXT_PUBLIC_BOOK_MEDIA_BASE>/downloads/toc/<name>` (the same base as every other download, R-DEPLOY-005; the spaces of a file name are written `%20`), and takes the hierarchy from the Word heading styles of each file, as read on 2026-12-04: in a Part's file, Heading 1 is the Part ("PART 1"), Heading 2 a chapter, Heading 3 a section, and Heading 4 to 7 the levels below a section; in the Executive Summary's file, there is no Heading 1: Heading 2 is a chapter and Heading 3 a section, and a Heading 4 that follows a chapter with no section in between ("Do you need this whitepaper?") is that chapter's section 1.1 (R-CONTENT-028); a chapter is numbered by its place among the Heading 2 of its file
- And the files are the authority for heading hierarchy and numbering, after the author's full Word books, which they come from: the author changes them when a book changes
- And the file of Part 4 lists all four chapters, Super Metrics (1) and Automation (2) included, which the site leaves out (R-CONTENT-002), so Part 4's chapters on the site are 3 and 4; and the titles of five chapters (Part 2 chapter 3, Part 3 chapters 6 to 8, Part 4 chapter 1) carry the words "Part n Chapter k" twice in front of the title, a Word leftover that the check removes before it compares, as it removes the soft hyphens (U+00AD) that the Word files hold
- And the sessions never write
- And the outline of the site (`build/website/book/book-outline.json`, R-CONTENT-028) is checked against them: `npm run check:book-numbers` reads the five files and fails, naming the book and the heading, when a chapter or section differs in title, order or number
- And while the files cannot be reached, a session reads the Markdown headings of isvara `main` (`build/website/book/books/`) or the PDF bookmarks and says so, and the check says "not checked" and does not pass silently
- And no second table of contents is generated or published by the repository

Test scenarios:
- T-CONTENT-029a (anywhere, automated by `npm run check:book-numbers`, `qa/check-book-numbers.mjs` with `qa/lib/toc-docx.mjs`): the check reads the five files and `build/website/book/book-outline.json`, and on the Book it reports 0 differences.
- T-CONTENT-029b (anywhere, same script, fixture): a fixture file with one changed chapter title fails and names the book and the title; a fixture whose files cannot be reached reports "not checked" and does not report 0 differences.
- T-CONTENT-029c (anywhere, same script): the files give Part 1 five chapters and Part 3 eight, with Performance Management as Part 1 chapter 2 and Provider Objects as Part 3 chapter 7, Part 4's chapters 3 and 4 as SDDC vs IaaS and Epilogue, and the Executive Summary's five chapters; a title with the doubled "Part n Chapter k" words in front compares equal to the title without them.
- T-CONTENT-029d (anywhere, same script, five fixture files made in the test): five files equal to the site's outline report 0 differences; a planted chapter title in the file of Part 3 fails and names `part-3` and the title; a file that cannot be reached, or no media base, gives "not checked". The words "Part n Chapter k" sit in a text box inside the heading in the files, so the reader leaves text boxes out and still removes the words when they lead a title.

### R-CONTENT-031 A section is a page of its own, with a short address

Why: a reader who wants to send one section to a colleague, or keep it as a bookmark, has an address that ends in `#baseline-profiling` and opens a chapter of 440 lines. The same page also showed the section headings twice, in the left list and in a right column, and the text was squeezed between them (E1, 2026-12-07, [round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)).

Source: GOAL-4; DESIGN-3; E1, 2026-12-07, with a screenshot of `/read/part-1/performance-management#baseline-profiling` and red and green rectangles on the right column: "There are 2 problems on the book content.\n\n1. The HTML is deep. Sharing a specific page is not possible. It can't be bookmarked easily.\n2. This 3-column design for the book content is harder to understand than a simple 2 column. It results in duplicates headings. It's also wasting space, resulted in actual content become squeezed. Remove the 3rd column. Place the lower headings directly under the table of content. If the TOC is too long, add collapsible feature." E1, same day, on "Ask about this chapter": "Are you saying Agent E2 has a proper harness to answer it? It uses a small LLM, so unless it has a harness + agent, it can't answer. If no harness, defer to after Release 1."

Milestone: M4.

- Given a Part of the Book, whose chapters hold numbered sections (R-CONTENT-028)
- When the site is built
- Then every numbered section has its own page at `/read/<book>/<chapter>/<section>`, where `<chapter>` and `<section>` are the slugs of the chapter's and the section's titles, such as `/read/part-1/performance-management/baseline-profiling`
- And the same section title under two chapters (Overview, Overall Design, Architecture, VM, ESXi) gives two addresses, and no slug carries a counter suffix
- And the chapter's own page, `/read/<book>/<chapter>`, holds the text that stands before its first section and a list of its sections, each a link, so a chapter has no section text twice
- And a section's page holds the section's text with every heading below it, and previous and next walk the sections in the book's order, then the chapters
- And a page of a book with no sections (a Part's introduction, a chapter without sections) keeps its address `/read/<book>/<page>`
- And the left list of the Book holds the Parts, the chapters of the open Part, the sections of the open chapter and, nested under the section in view, the headings below it, in one list with no heading shown twice on the page
- And when the headings under a section number more than 8, that nested list is folded to a button "Headings in this section", which opens it, is reachable by keyboard, and states whether it is open to a screen reader; the section in view keeps its list open
- And the page has two columns, the list and the text, in the order the list first, the text second, for the keyboard and the screen reader: no right column and no "On this page"
- And the text takes the width the right column freed, up to 800 px; a table wider than the text scrolls inside its own box and the page never scrolls sideways
- And the card "Ask about this chapter" is not drawn on a page of the Book until E1 decides; the question stays out of the page's code
- And the canonical address, the sitemap, the page's structured data, the search index, the Ask citations, the MCP server's links, `llms.txt` and every link of the Book to a section use the section's address, and none uses `#<anchor>` for a section
- And an old address keeps working: a flat address that the split moved answers 308 to the new one, from `build/website/book/book-moves.json` (R-CONTENT-015); a server never sees a `#` fragment, so for `/read/<book>/<chapter>#<heading>` the chapter page's small script finds the section page that holds the heading and opens it at that heading (the page shows no content flash of the wrong section), and where script is off the chapter page lists its sections as links
- And a section's slug is the slug of its title within its chapter; when two sections of one chapter have one title, the second takes `-2`, the check lists it, and the Book has none today
- And the build fails when a section has no page, two pages have one address, a heading has no page that holds it, or a link to `/read/` names no page (`npm run check-links`)

Test scenarios:
- T-CONTENT-031a (anywhere, automated by `qa/check-book-numbers.mjs` and `npm run check-links`): the built Book has a page for every numbered section at its nested address; Part 1 chapter 2 has the pages for 2.1 to 2.5; the address of 1.1 Overview and of 3.1 Overview differ; a fixture section with no page fails and is named.
- T-CONTENT-031b (anywhere, page test, `npm run test:page-frame`): `/read/part-1/performance-management/baseline-profiling` shows the title Baseline Profiling and the headings Methodology and Consideration, holds no other section's text, and its canonical link is its own address; `/read/part-1/performance-management` lists 2.1 to 2.5 as links.
- T-CONTENT-031c (anywhere, page test): `/read/part-1/purpose-driven-architecture` answers 308 to `/read/part-1/your-private-cloud/purpose-driven-architecture`, with the server's own redirect; with script on, `/read/part-1/performance-management#baseline-profiling` opens the Baseline Profiling page and `/read/part-1/performance-management#methodology` opens that page scrolled to Methodology; with script off (a browser context with JavaScript disabled), `/read/part-1/performance-management#methodology` stays on the chapter page, which lists 2.1 to 2.5 as links, so the reader reaches the section by a click.
- T-CONTENT-031d (anywhere, automated, built site): the sitemap, `llms.txt`, the search index and the MCP server's index list the section addresses and no address with `#` for a section; each address of the sitemap answers 200 and no two have the same text.
- T-CONTENT-031e (anywhere, page test, `npm run test:page-frame`): on a section page at 1440, 1280, 1024, 768 and 375 px, light and dark, there is no sideways scroll; the page has no element with the text "On this page" and no "Ask about this chapter"; at 1280 px the text is at least 640 px wide, and wider than it was with the right column; no heading text appears twice among the visible elements of the list and the text, other than the heading itself in the text.
- T-CONTENT-031f (anywhere, page test): a section with more than 8 headings below it has the button "Headings in this section" with `aria-expanded`; Tab reaches the button before the text, Enter opens and closes the list, and the list holds links to the headings.
- T-CONTENT-031h (anywhere, automated by `qa/check-book-numbers.mjs`, fixture Part): a chapter with two sections titled Overview gives `<chapter>/overview` and `<chapter>/overview-2`, and the check names them; the real Book reports none.
- T-CONTENT-031g (anywhere, page test): reading order in the accessibility tree is the header, the list, then the text; the list is a `nav` named "The guide".

### R-CONTENT-032 The Book's tables keep the Word merges and headers, and have sensible column widths

Why: in a table such as Naming Complexity the label "Choices" is one cell over three rows in the Word book, but the site showed it once with empty cells below, the first column wrapped its short label over three lines while another column sat half empty, and some header rows lost their bold and shading ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)).

Source: GOAL-4; R-CONTENT-002; E1, 2026-12-09, with screenshots: "Review the columns width in various table. [...] I'd readjust the column 1 width to around the pink line." "The row 'choices' span 3 rows. The 3 rows should be merged." "Some tables have heading format, but others don't. I think the source MS word has Table Heading styles, so it seems like a translation issue."

- Given a table of the Book, a technical note or the tutorial that has a label merged down several rows in the Word book
- When the page is drawn
- Then the label is one cell with a `rowspan` over those rows and no empty cell is drawn below it; the fix is Agent E2's converter (R-E2-027 in Agent E2's knowledge-export.md), never an edit of the Word books or of the Book's text here
- And a table whose first row the Word book styles as Table heading has a header row
- And the columns of a table of two to eight columns are sized from their text: the first column, when its labels are 40 characters or fewer, takes 16 to 26 percent of the table, the other columns share the rest in proportion to the length of their text and none takes under 10 percent
- And no column is narrower than its longest word (a word of more than 30 characters, such as a file path, is longer than a column and wraps, and a word may wrap at its hyphen or at a soft hyphen), and a table is never narrower than 6.5 rem for each column, so a word is not broken in the middle; a phone scrolls the table inside its own box and the page never scrolls sideways
- And the rule is one function, `site-logic/book-reading/tableColumns.mjs`, which the Book's pages, the notes and the tutorial use, and a page writes no width of its own for a table

Test scenarios:
- T-CONTENT-032a (anywhere, automated, `npm run test:table-columns`): a fixture table of a short label column and two long text columns gets a first column of 16 to 26 percent and the others in proportion, adding to 100; a table of one column or of nine gets no widths; a fixture with a `rowspan` and a `colspan` gets its widths from the cells of one column only.
- T-CONTENT-032b (anywhere, automated, the same command; the general check is Agent E2's `table_merges.py --report`, T-E2-033d, run by QA itself): in the Book's Part 3, "Choices", "Volumes of Metric" and "ESXi vs vCenter" are each one cell over three rows with no empty cell under them.
- T-CONTENT-032c (anywhere, page test with screenshots, `SHOTS=dir BASE_URL=... npm run test:table-columns`): `/read/part-3` pages with the Naming Complexity table at 1440 and 375 px, light and dark: the label "Choices" is one cell spanning three rows, its column is 16 to 26 percent of the table at 1440 px, and the page has no sideways scroll; on every reading page of the sitemap, at 1440 and 375 px, no word of five letters or more is broken in the middle (a word may wrap at its hyphen).
- T-CONTENT-032d (anywhere, manual by QA, once): on the pages with the three tables of E1's examples (Properties, Service, Short Term), the header row is bold and shaded in light and dark.

### R-CONTENT-033 Build Your AI opens with the guide and shows a real example

Why: The page `/build-your-ai` is the front page of the guide. A reader who is an expert in any field has to see in one screen what they get from the guide and where to start. The reader cares about that, and not about who wrote the guide. Agent E2 stands on the page as one real example of knowledge written this way.

Source: the author, 2026-12-26, "It gives a framework, practical steps, tips and lessons learned from E1 building Agent E2." and "Go directly update the live site. Reason is the current one is not good" and "Visitors only care about what's in it for them." ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-26-build-your-ai-guide.md), its last section holds the review that set the order and the headings below); the author, 2026-12-21, on the tone and the result section ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-21-build-your-ai.md)); R-CONTENT-022; DESIGN-4 (one master for each fact).

Milestone: M4.

- Given the page `/build-your-ai`
- When a visitor opens it
- Then it shows, in order: what the reader gets and which sources they can start from, with a button to page 1 and a button to the example; the guide, as its pages in four stages, each page a card with its title and one line on what the reader does, and inside the same section what a reader needs and the limits; three live examples from Agent E2 opened at `/knowledge/<id>` (a wrong belief, an order of checks, an exact number); an example of what is possible: a bar chart of each open model alone and inside Agent E2 against the frontier reference as a dashed line, one sentence that gives the margin, a link to the report, and the scores as a table folded under the chart; a last link to page 1
- And the introduction says that AI already has the common knowledge of a field and that the reader's experience is what it lacks, and names the reader's own blogs, videos and documents as sources, so nobody has to start from scratch
- And no page of the section names the author, a number of years or another credential of the author
- And the four stages are drawn once on the page, as the columns of cards, joined by arrows where the four stand side by side, with no second picture of them; each card has a small drawing of its page, in one neutral colour
- And the heading of the guide says what the reader reaches and gives no number of pages; "What you need" and "Limits" are third-level headings inside the guide's section
- And a card's title fits one line, the cards of one row have one height, and a paragraph runs to the full width of the content (page test at 1,280 and 1,920 pixels)
- And the page holds no line that sends the reader to Spec-driven Development, because the home page shows both side by side
- And no score stands above the guide, because the guide promises no result (R-CONTENT-034)
- And no number is typed on the site: the result table is read from Agent E2's benchmark report at the commit of the pinned export (`scripts/take-benchmark.mjs` writes `book/build-your-ai/result.json`, and the check compares it with the report)
- And the result section is headed as an example of what is possible, and says the reader's result depends on their knowledge, model and review
- And the page says nothing about where isvara's model runs or what its design target is (the author, 2026-12-21, section Headings, result section and hosting sentence)
- And the page title is the largest text and each section heading is a clear second level, and the introduction runs at a wide measure
- And the page speaks to the reader as "you", in the tone of the author's example, "Codify your expertise and experience. Part of your personal branding." (the author, 2026-12-21, section Voice and result table)
- And the page follows the writing rules: plain words, no slogan, no "X, not Y", every abbreviation defined

Test scenarios:
- T-CONTENT-033a (anywhere, page test at 1,280 and 375 pixels): `/build-your-ai` holds the sections in the order above, with the needs and the limits at the third heading level, no picture of the stages and no link to Spec-driven Development; each of the nine links opens its page, and no page is wider than the screen.
- T-CONTENT-033b (anywhere, automated): the result table equals the figures of the pinned export's benchmark report; a planted change of one figure fails the check.
- T-CONTENT-033c (anywhere, automated by the page-writing check, to write): no page of the section holds a word of the flagged list, an undefined abbreviation, or the words planned, soon, later or will in a statement about the model's place.
- T-CONTENT-033e (anywhere, page test at 1,280 and 1,920 pixels): each card title is one line high, the cards of one row have one height, and each paragraph of the introduction and of a section starts and ends at the edges of the content.
- T-CONTENT-033f (anywhere, automated by a check): no page of the section and no entry of its wording file holds the author's name or a number of years of experience; a planted "Iwan" and a planted "for more than twenty years" fail.
- T-CONTENT-033d (anywhere, manual by QA, once): QA opens each of the three examples, and each opens a real file.

### R-CONTENT-034 Build Your AI guides a human expert from what they know to knowledge that others can use

Why: An expert with decades of experience in any field has knowledge in scattered sources and in their head. The eleven chapters that stood here before explained how files, code and a model fit together, and gave little help with the harder part: finding what is worth writing, getting experience out of the head, and turning it into judgment that others can follow. The guide is for the person. It gives a framework, practical steps, tips and lessons learned.

Source: the author, 2026-12-26, "give practical steps on how human experts can codify their knowledge into AI and make it available for others", "It's about knowledge + experience, not automation + integration. Human, not system." "the actual content should be universal for any industry and knowledge", "Go directly update the live site. Reason is the current one is not good"; "Do you think it makes sense to make it more visual? I think it's a lot of texts." and "Each color seems to be meaningless as 2 unrelated boxes can have the same color."; and, on old links, "Backward compatibility not needed." ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-26-build-your-ai-guide.md)); R-CONTENT-033; DESIGN-4 (one master for each fact).

Milestone: M4.

Design: nine pages in four stages. Find: knowledge that AI does not have; the map of your field. Recall: one list from scattered sources; your unique experience. Shape: the wrong beliefs in your field; the order of your checks; a form that AI can digest. Share: your review; your knowledge in public. The pages take the addresses `/build-your-ai/<chapter>` and replace the eleven chapters, so the reader has one path. Each page hands its result to the next. One everyday example runs through all nine: a car mechanic and the question why a car uses more fuel than before.

- Given a page of the guide at `/build-your-ai/<chapter>`
- When a visitor opens it
- Then it holds, in order: a picture of its steps; a question the reader has an opinion on, with the common wrong belief about it; the practical steps; the example, with a picture of it; one lesson learned from building Agent E2, which speaks of Agent E2 and not of the author, in words that fit any field, with a link to a real file; tips, and what the expert holds at the end. The last page has one more section, the path of an answer, between the steps and the example
- And each step opens with who does it, "You" or "With AI", and what to do, and has at most 35 words; the site shows each step as a card with that name in its colour
- And a colour has one meaning on every page and in every picture of the guide: blue is what the reader does, orange is AI at work, green is what the reader writes down, grey is other people and things. Each picture has a key with the words "You", "AI", "What you write down" and "Other people and things" for the colours it uses
- And the steps and tips fit any field: they name no product and no term of information technology
- And a page may show a list of questions, a small table or a short prompt as an example of a step
- And no page gives a program or a specification for one, and none covers an intranet, a link to live systems or access for other AI assistants
- And the last page says that the expert publishes both the files and the answers on their own website, explains in plain words how an AI service answers from the files, and leaves the building of the website to the reader
- And the guide says that one topic takes a week of effort at the least, and no page promises a result or a quick finish
- And the text outside the pictures, the example, the tables and a prompt to copy has at most 280 words, in sentences of at most 25 words, with no paragraph of more than five sentences; the text of the example outside its picture has at most 70 words. The pictures carry the order, the loops and the example, so the text keeps the reason beside each step
- And each page is written in Voice A of the workspace's [voices.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/writing/voices.md), and passes its reader test
- And the text of each page is a file of the workspace's `tutorial-build-your-ai/` folder, shown unchanged
- And the eleven chapters are gone: no file, link or redirect of the site names one, and their addresses answer "not found"

Test scenarios:
- T-CONTENT-034a (anywhere, automated by a check): each page equals its pinned file, holds the parts above in order and its two pictures, and keeps the limits on words, steps, sentences and paragraphs; a planted page of 281 words, a step without its "You" or "With AI" and a page with its parts out of order fail.
- T-CONTENT-034b (anywhere, page test at 1,280 and 375 pixels): each of the nine pages opens, its tables show as tables, an old chapter address answers 404, and no page is wider than the screen.
- T-CONTENT-034c (anywhere, automated by a check): the steps and tips hold none of these words: VMware, vSphere, VM, ESXi, vCenter, server, CPU, cluster, intranet, API; a planted "server" in a step fails.
- T-CONTENT-034d (anywhere, manual by QA, once): QA takes a subject outside information technology through the steps of pages 1 to 8 on paper, and names for each page the result it holds at the end.
- T-CONTENT-034f (anywhere, automated by a check): every box of every picture is grey, blue, orange or green, and each colour used has its key with the right words; a planted purple box, a colour without its key and a key with other words fail.
- T-CONTENT-034g (anywhere, page test at 1,280 and 375 pixels): each page shows its steps as cards, each with "You" or "With AI" in the colour of the pictures.
- T-CONTENT-034e (anywhere, manual by QA, for each page): QA finds no promise of a result or of a quick finish, and finds each lesson from Agent E2 in the file it links.

### R-CONTENT-035 Six steps lead a visitor through Spec-driven Development

Why: the tutorial teaches a method, and its page showed 23 entries in the sidebar and two rows of cards numbered 1 to 7. A visitor could not tell where to start or how the numbers belong together. The author's reader is an infrastructure engineer, and anyone else who wants to learn the method.

Source: DESIGN-4 (one master for each fact: the order comes from the tutorial's own step file); the author, 2026-12-27 ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-27-spec-driven-development-steps.md)): "It has 20-steps. Humans normally prefer less than 7."; the author, 2026-12-04, on a list that stands both on the page and in the sidebar ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-8.md)); the author, 2026-12-26, on old addresses: "Backward compatibility not needed."; R-WS-052 in the workspace's [workspace.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/requirements/workspace.md); R-CONTENT-022.

Milestone: M4.

- Given the step file `steps.json` and the step pages of the pinned tutorial
- When a visitor opens `/how-its-built`
- Then the page fills the width of the screen with no sidebar, and shows six step cards in two groups: the two steps done once at the start, and the four steps that repeat for each piece of work
- And each card holds a number, a small drawing, the step's name on one line, one sentence, and under them the links to the chapters of that step
- And a card has no colour of its own, because blue, orange and green mean You, AI agent and Written files in the pictures
- And the two chapters to read before the steps, the first project, the introduction, the templates, the case log and the teaching guide stand in one line of links under the cards
- And each step page shows its steps as cards that say "You" or "With AI", its two pictures, wide on a desktop and narrow on a phone, and at its end the previous and the next step
- And the sidebar of a step page or a chapter lists the six steps, with the chapters of the current step open under it, and one closed group More for the rest
- And a link inside a chapter has the accent colour and an underline, because a chapter is named by its title and must read as a link
- And no address, title or link of the tutorial holds a chapter number, and an old address is not found
- And the home page's Spec-driven Development box shows the same six steps (item 9 of [home.md](pages/home.md))

Test scenarios:
- T-CONTENT-035a (anywhere, page test at 1,280 and 375 pixels, `qa/test-tutorial-contents.mjs`): `/how-its-built` shows the six cards in the order of the step file, each with a link to its page and to each of its chapters, all of which open; each card title takes one line at 1,280 pixels; there is no sidebar; the page is no wider than the screen.
  - Why: the front page is the short path, and a chapter that the step file moves must move here too.
- T-CONTENT-035b (anywhere, the same test): on a step page the sidebar lists the six steps and only the chapters of that step; every step opens with "You" or "With AI" in the colour of the pictures; the last link leads to the next step; at 375 pixels the narrow pictures show.
  - Why: a sidebar that lists every chapter brings the long list back.
- T-CONTENT-035c (anywhere, automated by `qa/test-tutorial.mjs`): the order of the pages comes from the step file; a file that the step file does not place fails.
  - Why: a page that no step holds could be reached by nobody.

