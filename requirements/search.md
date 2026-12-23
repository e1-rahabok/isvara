# Requirements: search on isvara.io

What the search box (⌘K) must do, and how each part is tested. The author ruled on 2026-12-06 that every search capability is part of release 1.0 ("All are release 1.0 as search has been around for decades. It's a universal basic features."), recorded word for word in the workspace's [round 9](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-9.md), section Search is complete in release 1.0. R-CONTENT-013 in [content.md](content.md) sets what the index holds and how a plain query finds it; this file sets the query language, the result list and the box around it. Every requirement here belongs to milestone M4. Tests named "unit test" run in `npm run test:search`; tests named "page test" run in the same script with `BASE_URL`. IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md).

### R-SEARCH-001 A query finds what holds all its words, and a phrase, an alternative and an exclusion are written in the box

Why: a reader with two words wants the pages that hold both, and the one extra word is the way to narrow a long list. Any-word matching puts the page with one common word above the page that answers.

Source: SCOPE-9; the author, 2026-12-06 (every search capability is in release 1.0); the capability list Claude proposed and the author accepted in full. Claude's call: the grammar of the large search engines, because administrators already know it.

Milestone: M4.

- Given a query in the box, with the regular-expression switch off
- When it holds several words
- Then a result holds every word, in its title or its text, in any order (AND)
- And a word between two straight double quotes is a phrase: the result holds those words next to each other, in that order, with any run of spaces, line breaks or one punctuation mark between them
- And the capital word `OR` between two words, two phrases or two filters makes either one enough; `OR` binds tighter than the space, so `cpu ready OR costop` means `cpu` and (`ready` or `costop`)
- And a word with a minus sign in front, or a phrase with one, removes every result that holds it, in its title or its text; the minus sign counts only at the start of a word, so `co-stop` is one word
- And an unclosed double quote makes a phrase of the rest of the query
- And a query made only of exclusions or only of words under two characters returns no results and shows the line "Add a word to search for"
- And a query is cut at 200 characters and holds at most 8 words, phrases and filters; the ninth and later are left out and the box says so
- And the words of the box keep the matching of R-CONTENT-013: plural and ending variants, British and American spelling, and the words people use mapped through the export's `user-terms` rows
- And with the regular-expression switch on, the whole query is one regular expression, and none of the operators of this requirement applies

Test scenarios:
- T-SEARCH-001a (anywhere, automated by a unit test of the search index, written in `qa/test-search-query.mjs`): on a fixture index of five sections, `cpu memory` finds only the sections that hold both; `cpu OR memory` finds the sections that hold either; `cpu -memory` finds the sections of `cpu` that lack `memory`; a section holding `memory` only in its title is removed by `-memory`.
- T-SEARCH-001b (anywhere, automated by the same unit test, written in `qa/test-search-query.mjs`): `"co-stop value"` finds the section that holds those words together and not the section that holds `co-stop` and `value` apart; an unclosed quote at the end gives the same result as the closed one; `"co stop"` finds `co-stop`.
- T-SEARCH-001c (anywhere, automated by the same unit test, written in `qa/test-search-query.mjs`): `co-stop` is one word and is not read as `co` and an exclusion of `stop`; `-"ready time"` removes the sections that hold the phrase; `cpu ready OR costop` equals `cpu AND (ready OR costop)` on the fixture.
- T-SEARCH-001d (anywhere, automated by the same unit test, written in `qa/test-search-query.mjs`): `-memory`, `a` and an empty query return no results and the reason code that the box turns into "Add a word to search for"; a ninth word is ignored and the response says so; 201 characters are cut.
- T-SEARCH-001e (anywhere, automated by the same unit test, written in `qa/test-search-query.mjs`): with the regular-expression switch on, `co-?stop` still finds Co-stop and `cpu -memory` is read as the pattern, not as an exclusion.

### R-SEARCH-002 A word with a star matches a family of words

Why: readers remember the start of a word, or the family of metrics it belongs to, such as `cpu*` for every CPU metric.

Source: SCOPE-9 (search is one of the three ways in); the author, 2026-12-06; Claude's call: the star matches word characters only, so it cannot run for ever.

Milestone: M4.

- Given a word that holds one or more stars
- When the query is searched
- Then a star stands for any run of letters, digits and hyphens inside one word, and a word of the text matches when the whole word fits the pattern
- And `cpu*` matches `cpu`, `cpus` and `cpu-ready`; `*ready` matches `ready`; `co*stop` matches `co-stop` and `costop`
- And a word that is only stars, or has fewer than two other characters, is left out of the query and the box says so
- And a star inside a phrase works the same way
- And a word with a star is not tried against typos (R-SEARCH-003)

Test scenarios:
- T-SEARCH-002a (anywhere, automated by a unit test of the search index, written in `qa/test-search-query.mjs`): the three examples above match their fixture words and not `scpu`; `*` and `c*` are left out and the response says so.
- T-SEARCH-002b (anywhere, automated by the same unit test, written in `qa/test-search-query.mjs`): `"cpu* time"` matches the phrase `cpu-ready time`; the scan of a 1.4 MB fixture with `*a*b*c` ends inside 50 milliseconds, which fails a pattern that backtracks.

### R-SEARCH-003 A misspelled word still finds its page

Why: administrators type terms such as `vmotion`, `hyperthreading` and `esxtop` from memory, and a search that answers "nothing found" to one wrong letter sends them to Ask for a question the Book answers.

Source: SCOPE-9 (search is one of the three ways in); the author, 2026-12-06; Claude's call: spelling help applies only to a word the Book never uses, so a correct rare word is never replaced.

Milestone: M4.

- Given a query word of five letters or more that matches no word of the index, with its variants of R-CONTENT-013
- When the query is searched
- Then the word is replaced by the words of the index that are one edit away (a letter added, left out, changed, or two letters swapped), and for a word of nine letters or more up to two edits, ranked by how often each occurs in the Book
- And the first letter must match, and at most five replacement words are used for one query word
- And the box shows the line "Showing results for <the words used>", with the reader's own spelling beside it
- And a word that matches the index is never replaced, and a word of four letters or fewer is never replaced
- And a phrase, an excluded word, a filter value and a word with a star are never replaced
- And with no replacement the result is as for the exact word: none

Test scenarios:
- T-SEARCH-003a (anywhere, automated by a unit test of the search index, written in `qa/test-search-query.mjs`): `ballon`, `hyperthreding` and `esxtpo` each find the section of their real word on the fixture; the response names the replaced word.
- T-SEARCH-003b (anywhere, automated by the same unit test, written in `qa/test-search-query.mjs`): `cpu`, `vmotoin` against a fixture that holds `vmotoin` as a real word, and `"ballon"` in quotes are not replaced; `-ballon` does not remove the sections of `balloon`.
- T-SEARCH-003c (anywhere, automated by the same unit test, written in `qa/test-search-query.mjs`): on the real index, every glossary term and metric name typed with one letter dropped finds its own entry among the first five results, which is the measure of the rule; the test lists the terms it cannot find.

### R-SEARCH-004 A filter narrows the search to a part, a chapter or a kind of result

Why: the reader of Part 3 who types `memory` does not want Part 1's mentions first, and a reader who wants a calculator wants no sections.

Source: SCOPE-9 (search is one of the three ways in); the author, 2026-12-06; Claude's call: the filters are written as `name:value`, and a value with spaces is quoted.

Milestone: M4.

- Given a word of the form `name:value` in the query
- When the name is `chapter` or `part`
- Then only results inside a Part or a chapter whose title or number holds the value remain: `part:3` and `part:"Part 3"` mean the Part 3 book, `chapter:memory` and `chapter:2.4` mean the chapters titled Memory and numbered 2.4, using the numbers of R-CONTENT-028
- And `type:` takes one of `section`, `note`, `figure`, `term`, `myth`, `metric`, `tool`, `tutorial` and `app`, and keeps only results of that kind; two `type:` filters mean either
- And a filter alone, with no word, lists the matching items of the index in the order of the Book, up to the limit of R-SEARCH-005
- And an unknown filter name or value shows the line "No filter called <name>" with the names that exist, and the rest of the query still runs
- And `-type:figure` removes a kind

Test scenarios:
- T-SEARCH-004a (anywhere, automated by a unit test of the search index, written in `qa/test-search-query.mjs`): `memory part:3` returns only Part 3 results; `memory chapter:2` returns only results of Chapter 2 of each Part by the numbers of the Book; `type:tool` alone lists every tool.
- T-SEARCH-004b (anywhere, automated by the same unit test, written in `qa/test-search-query.mjs`): `type:figure balloon` returns only figures; `type:note blk-mq` returns the Linux storage note; `memory -type:figure` returns no figure; `memory type:fgure` answers with the unknown-value line and still returns the memory results.
- T-SEARCH-004c (anywhere, page test, written in `qa/test-search-box.mjs`): type `type:tool capacity` in ⌘K; every listed result is in the group Tools and the Capacity planner is the first. The server part (`type:tool capacity` lists only tools, the Capacity Planner first) is in `qa/test-search-query.mjs`; the box part is in `qa/test-search-box.mjs`.

### R-SEARCH-005 Results come in four groups: Book, Tools, Tutorial, Applications

Why: the site holds four kinds of reading and doing, and a reader who searches `capacity` wants to see at once that a planner exists, beside the Book's chapters.

Source: SCOPE-9 (search is one of the three ways in); the author, 2026-12-06; the capability list as accepted; Claude's call on what each group holds.

Milestone: M4.

- Given a query with results
- When the list is drawn
- Then the results sit under four headings in this order: Book, Tools, Tutorial, Applications, and a group with no result has no heading
- And a Book result for a section or a heading opens the section's own address, `/read/<book>/<chapter>/<section>`, with `#<heading>` only for a heading below the section (R-CONTENT-031)
- And Book holds the Book's sections, the technical notes, the figures, the glossary terms, the misreadings and the metric names (R-CONTENT-013), each marked with its kind
- And Tools holds each tool of the Tools page, found by its name, its one-line description and its page's headings, and links to the tool's page
- And Tutorial holds the sections of the method tutorial under `/how-its-built`, found by their heading and text, and links to the section
- And Applications holds each application, Private Cloud Manager, Your own vCenter and the VCF vCommunity Adapter (CONSTRAINT-2), found by name, description and the headings of its page, and links to its page; the Adapter has no page of its own and links to the Manual, which describes it
- And each group shows up to 5 results first and a line "Show all <n>" that shows the rest, up to 20 for the group, and nothing else in the list moves
- And the groups of tools, tutorial and applications are searched with the same query language as the Book (R-SEARCH-001 to R-SEARCH-004), and a page of these groups needs no change to appear: they are read from the pages' own text and from one registry file for each group that keeps no copy of a page's text; a check fails when a page of the group names an item the registry lacks, or the registry names a source that does not exist
- And the quick matches of pages (Home, Ask, Downloads and the others) stay above the groups under a heading "Go to", and a Part of the Book stays there too
- And the row "Ask Agent E2" stays last (R-SEARCH-009)

Test scenarios:
- T-SEARCH-005a (anywhere, automated by a unit test of the search index and of the group builder, written in `qa/test-search-query.mjs`): on the real index, `capacity` returns results in Book and Tools; `spec-driven` returns Tutorial; `vcenter` returns Applications; a nonsense word returns no group.
- T-SEARCH-005d (anywhere, automated by a unit test of the search index): on the real index, every Book result for a section has an address of the form `/read/<book>/<chapter>/<section>` that answers 200 on the built site, and none ends in `#<section anchor>`.
- T-SEARCH-005b (anywhere, page test, written in `qa/test-search-box.mjs`): type `capacity`; the headings Book, Tools appear in that order, each result opens its address, and "Show all" on a group with more than 5 results shows the rest.
- T-SEARCH-005c (anywhere, automated by a check of the built site, written in `qa/check-search-entries.mjs`, run by `npm run check:search-entries`): every tool listed on `/tools`, every application on `/applications` and every chapter of `/how-its-built` has a search entry, and a page added to the lists gets one with no edit of the search code; this fails when one is missing. The Adapter has no card on `/applications`, so the check also names it: the registry must hold the VCF vCommunity Adapter entry, and the check fails when it is dropped or when its source file is missing.

### R-SEARCH-006 Every matched word is highlighted in the title and the snippet

Why: the reader scans a list of short passages and has to see why each one is there.

Source: SCOPE-9 (search is one of the three ways in); the author, 2026-12-06; Claude's call: the server says what matched, and the box only draws it.

Milestone: M4.

- Given a result
- When it is drawn
- Then every occurrence in its title and its snippet of each word of the query is marked, with the variants, the words behind a star, the words of a phrase and the words a typo was replaced by, and no excluded word is marked
- And in the regular-expression mode the text that the pattern matched is marked
- And the snippet shows the first place where the most words of the query meet, with about 70 characters before and 140 after it, and keeps whole words
- And a mark is a `mark` element with a colour whose contrast with the page is at least 4.5 to 1 in both themes, and a screen reader reads the text without announcing each mark
- And the marks come from what the search found, so a mapped word (R-CONTENT-013) marks the word of the Book and not the word the reader typed

Test scenarios:
- T-SEARCH-006a (anywhere, automated by a unit test of the search index, written in `qa/test-search-query.mjs`): for each query of T-SEARCH-001 to T-SEARCH-004 the response lists the ranges of the title and the snippet to mark; a phrase marks its words in one range; an excluded word has none; a typo marks the replacement word.
- T-SEARCH-006b (anywhere, page test, written in `qa/test-search-box.mjs`): type `cpu* "ready time"`; the marked text of the first result is the words that match, read from the page's `mark` elements, and the snippet holds the phrase.
- T-SEARCH-006c (anywhere, page test, written in `qa/test-search-box.mjs`): the contrast of a `mark` against its background is at least 4.5 to 1 in the light and the dark theme.

### R-SEARCH-007 The box works from the keyboard

Why: a search box is used with the hands on the keys, and a reader who cannot use a mouse must reach every result.

Source: SCOPE-9 (search is one of the three ways in); the author, 2026-12-06; Claude's call, from the combobox pattern of the WAI-ARIA Authoring Practices.

Milestone: M4.

- Given the search box
- When a reader presses ⌘K or Ctrl+K anywhere, or `/` when no field has focus
- Then the box opens with the cursor in the field, and Esc closes it and returns the focus to where it was
- And ↓ and ↑ move through the results and the "Go to" rows and wrap at the ends; Home and End jump to the first and the last; Page down and Page up jump to the next and the previous group heading
- And Enter opens the highlighted row, and Ctrl+Enter or ⌘+Enter opens it in a new tab
- And the field keeps focus while the highlighted row moves, and the box marks the highlighted row for a screen reader with `aria-activedescendant`, with the field as a combobox and the list as a listbox
- And a group heading is not a row, and a screen reader hears the number of results after each search ("12 results in 3 groups") in a polite live region
- And the box traps the focus while it is open, as today, and works at 375 pixels with no sideways scroll

Test scenarios:
- T-SEARCH-007a (anywhere, page test, written in `qa/test-search-box.mjs`): ⌘K and Ctrl+K open the box, `/` opens it from the page body and does not open it inside a text field, Esc closes it and the focus returns to the opener.
- T-SEARCH-007b (anywhere, page test, written in `qa/test-search-box.mjs`): with results, ↓ ↑ Home End Page down and Page up move the highlighted row as written, the highlighted row's id is the field's `aria-activedescendant`, and Enter opens its address; Ctrl+Enter opens a second tab.
- T-SEARCH-007c (anywhere, page test, written in `qa/test-search-box.mjs`): the live region says the number of results; the roles combobox and listbox are present; an accessibility scan of the open box has no serious violation.
- T-SEARCH-007d (anywhere, page test, written in `qa/test-search-box.mjs`): with an empty field, with the help open, with no result and with results, Tab and Shift+Tab stay inside the box.

### R-SEARCH-008 A search with no result says why and offers a way on

Why: "no results" is where a reader leaves. Most empty searches have a cause the box can see: a typo, an exclusion that removed everything, a filter, a word the Book writes another way.

Source: SCOPE-9 (search is one of the three ways in); the author, 2026-12-06; Claude's call: every suggestion is computed from the index and the query, and none is written by a model.

Milestone: M4.

- Given a query with no result
- When the list is drawn
- Then the box says "No result for <the query>" and then up to four suggestions, in this order
- And first, the same query without its exclusions, with the count it would find ("Without -memory: 14 results"), and the same without each filter, each as a row that applies it on Enter
- And second, the nearest words of the index for the longest query word that had no match, as rows that replace it ("Did you mean ballooning?")
- And third, the terms of the glossary whose name or meaning holds one of the words, as rows that open the term
- And last, the row "Ask Agent E2" with the question (R-SEARCH-009), always present, and the four sample questions of the Ask page when the query is empty of any other suggestion
- And a query that shows suggestions shows no group heading, and a suggestion row is reached by the keys of R-SEARCH-007

Test scenarios:
- T-SEARCH-008a (anywhere, automated by a unit test of the search index, written in `qa/test-search-query.mjs`): a query whose exclusion removes every result returns the suggestion "without the exclusion" with its count; a query with a word one edit from a glossary term but under five letters returns that term as a suggestion; a nonsense word returns only the Ask row and the four sample questions.
- T-SEARCH-008b (anywhere, page test, written in `qa/test-search-box.mjs`): type `cpu -cpu`, the line "No result for cpu -cpu" shows with the suggestion row; Enter on it runs `cpu` and lists results.
- T-SEARCH-008c (anywhere, automated by a search of the code, written in `qa/test-search-box.mjs`): no suggestion text comes from a model call; the search route and the box import no model client.
- T-SEARCH-008d (anywhere, unit test on the real index and page test, written in `qa/test-search-query.mjs` and `qa/test-search-box.mjs`): every glossary suggestion has the address of its section, so its row opens the term. A section is found, for a term not listed in `site-logic/book-reading/glossaryTargets.json`, by the whole name of the term as whole words, then by its name without the bracket and each part of "A, B", then by a section that holds all its words as whole words; a section under 300 characters is never chosen. The title of a section counts first, then the number of uses. The file lists the sections a reviewer fixed for the terms the rule picks wrongly (Physical CPU (esxtop), Efficiency (CPU), Contention (VCF Operations), VM CPU Latency, ESXi Memory Usage (%), VM Memory Latency, Value (pillar), Demand (capacity), Model, Noisy neighbour, Crown jewels), or no section for a term whose word the Book's sections use in another sense (ESXi, Flow, Green zone, Property, Enterprise Readiness). A term with no section is neither listed nor suggested: those five, and Decision tree and Prevention window, whose words no section holds together. The test checks that no term opens a stub or a review list, that the section holds the name or its words, that ten named terms open the expected section, that the section of each reviewed target holds words only its subject uses, that the five reviewed null terms have no section, and that each other term without a section has a true reason.

### R-SEARCH-009 Ask is offered under every search and answers on its own page

Why: a question in a sentence is better answered by Agent E2 than by a list of passages, and the answer takes minutes (SCOPE-6), which a search box cannot wait for.

Source: the author, 2026-12-06: the capability "answers from the AI agent" is in release 1.0 only if it fits the agent's scope for release 1.0. Claude's call: it fits as a hand-off and does not fit as an answer inside the box, because an Ask answer is a job of seconds to minutes with a guard in front (R-ASK-001), costs money for each question (CONSTRAINT-1), and is held to the citation and injection checks of M5, none of which a call for each keystroke can meet. The preview of the answer inside the box is listed after release 1.0 in the workspace's ROADMAP.md.

Milestone: M4. What Ask does with the question is the work of R-ASK-001.

- Given any query in the box
- When the list is drawn
- Then the last row is "Ask Agent E2: <the query>", and Enter on it opens `/ask` with the question filled in and sent, as today
- And the row is there with results and with none, and it does not call the answer service while the reader types
- And a query that reads as a question (it starts with how, why, what, when, which, should, can or does, or ends with a question mark) puts the Ask row first, below "Go to"
- And the box shows no generated answer in release 1.0

Test scenarios:
- T-SEARCH-009a (anywhere, page test, written in `qa/test-search-box.mjs`): type `balloon`; the last row is the Ask row; type `why is my vm slow?`; the Ask row comes before the results; Enter on it opens `/ask` with that question.
- T-SEARCH-009b (anywhere, automated by a stub that records outgoing requests, written in `qa/test-search-box.mjs`): typing ten queries in the box sends no request to the answer service, to the AI Gateway or to any host except the site's own `/api/search`.

### R-SEARCH-010 Recent searches stay in the reader's browser

Why: a reader comes back to the same few terms, and the box that remembers them saves typing.

Source: SCOPE-9 (search is one of the three ways in); the author, 2026-12-06; Claude's call on privacy: the list stays on the device, like the visit date that decides "Continue reading".

Milestone: M4.

- Given the box open with an empty field
- When it is drawn
- Then it lists the last 8 queries of this browser, newest first, under the heading "Recent", with a button "Clear" that removes them all and a button on each row that removes that row
- And a query is saved when the reader opens a result or presses Enter on a row, once, trimmed, and a repeat moves it to the top; a query of fewer than two characters is not saved
- And Enter on a recent query puts it in the field and runs it; it opens nothing by itself
- And the list lives in the browser's local storage under one key, is read and written only on the device, is never sent in the address, a header or a log of the site, and the telemetry (R-PROTECT) never carries it
- And a browser that refuses storage shows no recent list and no error
- And the box shows "Recent" before the sample "Go to" rows, and shows both when the list is empty

Test scenarios:
- T-SEARCH-010a (anywhere, page test, written in `qa/test-search-box.mjs`): search `balloon` and open a result; reopen the box; "balloon" is the first recent row; Enter on it fills the field and lists results; "Clear" empties the list after a reload.
- T-SEARCH-010b (anywhere, page test, written in `qa/test-search-box.mjs`): nine different searches keep eight; a repeated search moves to the top and is not listed twice; a one-letter query is not saved; the browser context with storage blocked opens the box with no error.
- T-SEARCH-010c (anywhere, automated by a stub that records outgoing requests, written in `qa/test-search-box.mjs`): no request, cookie or telemetry event holds a saved query.

### R-SEARCH-011 Search answers fast and the box shows the state it is in

Why: a box that lags is not used, and one that shows nothing while it waits looks broken (R-PERF-001, T-PERF-001c).

Source: SCOPE-9 (search is one of the three ways in); the author, 2026-12-06; R-PERF-001 to R-PERF-003; Claude's call on the numbers.

Milestone: M4.

- Given the server running and the index warm
- When a query of the full language is searched
- Then the answer takes at most 150 milliseconds on the server for 95 queries of 100 on the test machine, with every operator in use, and the cache headers of the route keep the answer by query at the edge
- And the box shows "searching…" with the previous results kept until the new ones land, and shows an error line "Search is not available. Try again, or ask Agent E2" when the route fails, with the Ask row below it
- And the first load of a Book page ships none of the box's code (R-PERF-002), and the bundle check still passes after this work
- And the route refuses a regular expression that could run for ever (R-CONTENT-013) and a query longer than 200 characters

Test scenarios:
- T-SEARCH-011a (anywhere, automated by a unit test of the search index, written in `qa/test-search-query.mjs`): 100 queries that use AND, OR, exclusion, phrases, stars, filters and typos on the real index; the 95th percentile of the time is at most 150 milliseconds.
- T-SEARCH-011b (anywhere, page test, written in `qa/test-search-box.mjs`): with the route stubbed to fail, the box shows the error line and the Ask row; with it delayed, it shows "searching…" and keeps the old results.
- T-SEARCH-011c (anywhere, automated by `npm run check:bundle-size` and the Lighthouse pages of R-PERF-001): both still pass after the work.

### R-SEARCH-012 A short help line teaches the language

Why: operators that nobody knows are not used, and the box has room for one line.

Source: SCOPE-9 (search is one of the three ways in); the author, 2026-12-06; Claude's call: the help is in the box, in the reader's words, and the words of it live in the wording folder (R-WORDING-006).

Milestone: M4.

- Given the box open
- When the field is empty, or has no result
- Then a closed section "How to search" holds six examples, each with a line that says what it does: `cpu -memory`, `"ready time"`, `cpu OR ballooning`, `cpu*`, `part:3 memory` and `type:tool`
- And a click on an example puts it in the field
- And the regular-expression switch keeps its own help line of R-CONTENT-013
- And the words of the box, its headings, its help and its messages are in the wording folder's `frame.md`, and the page-writing check reads them

Test scenarios:
- T-SEARCH-012a (anywhere, page test, written in `qa/test-search-box.mjs`): open the box with an empty field; the section "How to search" lists six examples; a click on `cpu -memory` fills the field and lists results.
- T-SEARCH-012b (anywhere, automated by `npm run check:wording`, which reads `wording/frame.md` and the code of the box): every sentence of the box is in `frame.md`, and none is in a code file.
