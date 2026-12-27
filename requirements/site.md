# Requirements: isvara.io switched over

What the rebuilt site needs around its pages before it replaces the old one, and how each part is tested: the header and home page, What's New, the manual, downloads, the MCP endpoint and the switch from the preview. Written from the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md). The header, the menu and each page's wireframe are in [visitor-experience.md](../design/visitor-experience.md); a page test checks a page's parts in its wireframe's order. Every requirement here but R-SITE-011, which belongs to M3.5 with the public PCM demo, R-SITE-018, which belongs to M6, and R-SITE-022, which belongs to M4, belongs to milestone M7 in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md). IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md); tests named "page test" are Playwright tests in `tests/`, to write.

### R-SITE-001 The header carries the reasons to come back

Why: the header holds the reasons a reader returns (GOAL-6), and the rebuilt site's sections replace the old ones.

Source: SCOPE-9 (return reasons: learning, an expert to ask, tools, knowing what changed); the author, 2026-11-29 (search, ask and read first; two demos; the tutorial; download; about us); Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), which the author reviews before M4 (Q-WS-41) for the header.

- Given any page at desktop width
- When the header shows
- Then it holds Read, Ask, Applications, Practice, Tools, Build Your AI and Downloads, then search, the visits counter (R-SITE-020) and the theme switch
- And Read opens `/learn`, Applications opens `/applications` (R-SITE-021) and lists PCM and, from the day its hosted copy is live, Your own vCenter (R-VCENTER-013)
- And the footer holds five links and no more: Downloads, Manual, Spec-driven Development, Write to us and Team, told apart by a thin vertical line between them (the author, 2026-12-06, round 9, "Add a divider or something so they are visually separated."; below 600 pixels the links stand in two columns, the line between the columns only), and the compact menu holds What's New, Write to us, the manual, The whole concept and MCP after the header's entries
- And the Tools page links to MCP, and the Ask page links to How Ask is kept safe once that page is built, so no page loses its only link when the footer shrinks
- And no page shows a count of articles or pages (a count can go wrong and clutters the screen); the one count the header keeps is the visits counter ([R-SITE-020](#r-site-020-the-header-keeps-a-visits-counter-with-the-countries-behind-it))
- And every entry is a link, not a button

Test scenarios:
- T-SITE-001a (anywhere, page test): the header's entries are the ones listed, in order, each an `<a href>`; at 1,000 pixels the menu holds them all; at 375 pixels it holds the phone menu of R-SITE-008.
- T-SITE-001c (anywhere, page test in `qa/test-menu.mjs`): `/tools` holds a link to `/mcp`; `/ask` holds a link to `/safety` exactly when that page is built.
- T-SITE-001b (anywhere, page test): the home page, `/learn`, a course page, a page of the Book and the footer hold no count of articles or pages, and the only count in the header is the visits counter.

### R-SITE-002 The home page opens the three paths

Why: the home page is where a reader chooses a path, and the three paths are the site's navigation.

Source: SCOPE-9 (the home page: the three paths, Ask, search, this week's changes); the author, 2026-11-29 (a weekly visit: the quote of the week and the quiz of the week, in [design-directions.md](../design/design-directions.md), section The rhythm of a visit).

- Given the home page
- When it opens
- Then it shows the search box and the Ask box, the three paths to read, the main text of [home.md](pages/home.md) under the title, and the quote of the week (R-SITE-012) in a box of its own, titled by itself, with a link titled "CIO brief: the eleven corrections on one page" to the page for CIOs (R-SITE-014), the quiz of the week (R-PRACTICE-008), the two applications (R-SITE-021), the big picture and Spec-driven Development
- And the big picture is one drawing of six short names (The Book, The AI Brain, The Site, The Data, The Demo, The Workshop, last, at the right end, with an arrow into it from The Book, The Site and The Demo, and an arrow from The Book to The Site as well as from The AI Brain) that is one link to `/concept`, read by a screen reader as one link with a label of its own, reachable by keyboard with a visible focus, and readable in the light and the dark theme (the author, 2026-12-06, [round 8](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-8.md), section Home page: one-line title, the big picture as one infographic, full-width Search and Ask)
- And the title "Private Cloud Management" stands on one line at desktop widths, and the search box and the Ask box each span the full width of the page's content
- And the whole box of the quote of the week is one link to the quote's page (R-SITE-012), with the "CIO brief" link above it as a second link; the box holds one quote, and for a week with a mistake a separate correction block of two to three sentences that opens "The above is wrong. Reason is" (no label "Wrong"), made of the author's text only (the author, 2026-12-07, round 10; [home.md](pages/home.md))
- And the three paths take the most space on the screen, as the main content
- And the parts come in the order of [requirements/pages/home.md](pages/home.md): the title on one line, then the main text beside the big picture, then search and Ask across the full width, the two applications on a row of their own, each half the width, then the Tools row, then the quote of the week and the quiz of the week on one row, each half the width, then the Book, by itself on a row at the full width, then Spec-driven Development (one gap, 34 px at 1,440 pixels, between every two rows, the Tools heading counting as part of the Tools row; the welcome strip and Spec-driven Development on the last row of a first visit have one height where they share a row (below 900 pixels they stack); no Download box: Downloads is in the menu and the footer); the cards of a row are of equal height; the order of the wireframes in [visitor-experience.md](../design/visitor-experience.md)
- And, directly under the two applications and above the quote of the week, on the desktop page, a Tools section across the full width, a visible panel that holds the heading "Tools" alone, with no small label above it, and two and a half cards on one row, so the heading owns only those cards (the author, 2026-12-07, round 10): the Capacity planner (`/tools/capacity-planner`) and the TCO calculator (`/tools/tco-calculator`, the Cost and Price calculator under its new name; `/tools/cost-calculator` redirects to it), then a third card at half the width of the others that says there are more tools and is one link to `/tools` (the author, 2026-12-06, round 9); a card whose page is not in the build shows without a link; each card is one link as a whole with no link line and no arrow, and shows a picture of its tool, in the light or dark version of the theme; the phone does not show the section
- And the quiz of the week's box is headed "Test your skills", no card of the home page has an arrow line, and the Spec-driven Development card holds a diagram of six boxes, Set up, State the need, Specify, Build, Test and Correct, joined by arrows from left to right (the author, 2026-12-07, round 10; the six steps of R-CONTENT-035)
- And each wireframe in [visitor-experience.md](../design/visitor-experience.md) is drawn by [build/website/scripts/draw-wireframes.mjs](../build/website/scripts/draw-wireframes.mjs) from the same list of parts that is written as text under it

Test scenarios:
- T-SITE-002a (anywhere, page test): each part of the home wireframes shows, in the wireframe's order, and its links resolve; at 1,440 pixels the three paths are the widest and tallest part.
- T-SITE-002c (anywhere, page test): a click on the padding of the quote's box, outside its text, opens the quote's page; a click on the CIO brief link opens `/leaders`.
- T-SITE-002f (anywhere, page test in `qa/test-home.mjs`): at 1,440, 1,024 and 768 pixels the title is one line; the big picture starts at the top of the main text, to its right, above the search box; it is one link to `/concept` with an accessible name, holds the six names in that order and no other text, is wider than tall with The Workshop as its rightmost box, fits inside its card, has no arrow through a box that is not its end, has an arrow from The Book to The Site and arrows from The Book, The Site and The Demo to The Workshop and none out of it, and takes focus from the keyboard; at 1,440 pixels its card starts no more than 60 pixels right of the main text and ends at the right edge of the content, and every gap between two boxes of the drawing is at least 40 drawing units wide, so the arrows and their heads show (the author, 2026-12-06); the search box and the Ask box each span the width of the page's content; at 375 pixels the big picture does not show and the page is no wider than the screen.
- T-SITE-002g (anywhere, page test in `qa/test-home.mjs`): at 1,440 pixels the Tools row stands under the applications and above the quote and the Book, as wide as the content, with the heading "Tools" and no small label, and two and a half cards on one row, the third half the width of the second; the Capacity planner card opens `/tools/capacity-planner`; the third card, "More tools", opens `/tools`; the TCO card links to `/tools/tco-calculator` when that page is in the build and has no link when not; at 375 pixels the row is not shown.
- T-SITE-002i (anywhere, page test in `qa/test-home.mjs` and unit test `qa/test-home-correction.mjs`; the author, 2026-12-07, round 10): at 1,440 pixels each application card is one link whose text holds none of "How to get it", "Runs in your private cloud" or "Try the hosted copy", holds an image with alt text, width and height, taller than the text beside it, on the right half of the card at 1,440, 1,024 and 768 pixels, at least 112 pixels wide; the Tools section is one box that holds the heading and the three cards and no part of the quote or the quiz; the More tools picture is drawn, at least 150 pixels wide at 1,440 pixels; each tool card is one link as a whole with an image and without "Open the planner", "Follow the flow" or an arrow; the quote box holds one quotation mark pair of a quote, and for a week with a mistake a correction block that begins "The above is wrong. Reason is", has two or three sentences and no label "Wrong"; the quiz box is headed "Test your skills"; no card holds an arrow line; the Spec-driven Development card holds a diagram with the six names in order and five arrows; no image sits above the fold without a size; at 375 pixels none of it shows and the page is no wider than the screen; each of the 20 weeks gives a correction of two to three sentences made of the author's text, or none for a method (the unit test).
- T-SITE-002b (anywhere, automated by `npm run check:wireframes` in CI): every wireframe and the text under it match the list of parts; an edited SVG or text block fails.

### R-SITE-003 What's New lists each week's changes

Why: readers return when they see what changed, and the weekly post spreads the word.

Source: SCOPE-9 (a weekly summary of what changed, corrections marked); answer to Q-WS-16 (Claude drafts; the author posts); design decision of 2026-12-03 (Claude decides, rule 8): a changed page is "Updated" by itself, and "Correction" only on the author's word in the project chat, because only the author knows a change fixed a mistake and a wrong "Correction" claims it for the author.

- Given the weekly workflow of [R-CONTENT-017](content.md#r-content-017-only-changed-files-are-rewritten-each-week)
- When it runs
- Then it compares the new export with the pinned one and adds a draft entry to `/whats-new` in its pull request: the pages of the Book added, the site's own changes, and every changed page listed as "Updated" with its date, with no person involved
- And a page is called a "Correction" only on the author's word in the project chat (the page and what was wrong); the architect thread then writes the entry into `build/website/book/corrections.json` in a pull request. An entry holds the page, the date, one plain sentence for the reader and the reference of the author's message; the file is `[]` until then, and `build/website/scripts/update-page-dates.mjs` reads its pages as the list of corrections
- And a changed page with an entry shows as "Correction" with its sentence, and its "corrected on" date follows, on this page only ([R-CONTENT-008](content.md#r-content-008-a-page-says-when-it-changed)); one without an entry shows as "Updated"
- And the refresh's pull request report names the changed pages that have no entry in `corrections.json`
- And the pull request holds a short post for LinkedIn, X, Reddit and VMUG channels, for the author to post

Test scenarios:
- T-SITE-003a (anywhere, automated by a dry run of the workflow script, to write): with 1 added, 2 changed and 1 changed page that has an entry, the draft entry lists all four, the two changed pages without an entry as "Updated" and the one with an entry as "Correction" with its sentence, and the post is in the pull request body.
- T-SITE-003b (anywhere, automated by the same dry run, to write): the pull request report names each changed page that has no entry in `corrections.json`.
- T-SITE-003c (anywhere, automated by a data check, to write): an entry of `corrections.json` that names a page that does not exist, or that lacks the page, the date, the sentence or the message reference, fails the check.

### R-SITE-004 The manual is a step-by-step guide to build your own private cloud on premises

Why: a VMware administrator must be able to bring the whole product into their own site, step by step, without contacting the author (GOAL-3), and must not be led to copy a repository whose licence does not yet exist without knowing it. The page is about building the administrator's own private cloud, not about the product.

Source: SCOPE-3 (customers take Agent E2, the VCF vCommunity Adapter and PCM with the workspace; the pak alone is the simplest deployment); CONSTRAINT-4 and R-VCENTER-014 (no licence file in release 1.0); the author, 2026-12-07 (ruling recorded in the workspace's spec/author-input/interview-round-10.md, section The manual is a build guide); QA of the manual build, 2026-12-02.

- Given `/manual`
- When it opens
- Then the title says it builds the reader's own private cloud on premises, and the page has no section "Two ways to deploy"
- And it holds two headings, in this order: "Basic Deployment" (the pak alone, in VCF Operations, no Git server and no GitHub repository) and "Full Deployment"
- And each deployment opens with what the reader needs first and what the reader has at the end, then numbered steps, each with how to check it
- And the nginx file for HTTPS and the policy step of the adapter are on the page itself, not only behind a link
- And Full Deployment begins with a local Git server, Gitea (https://about.gitea.com/products/gitea/), in place of GitLab or GitHub; every other part of the old page is a sub-heading of Full Deployment, in the order of the work: the Git server, a private copy of each repository, a Linux VM with Private Cloud Manager, a local model for Agent E2 and Agent E2 itself, the adapter in VCF Operations, and the check of the whole
- And the local model section lists the three benchmarked models of Agent E2's [models.md](https://github.com/e1-rahabok/agent-e2/blob/main/benchmark/models.md) with a link to that file, and says what the section's steps rest on and what no test has proved yet
- And the default model is Gemma 4 31B, because Agent E2's own configuration names it; Muse-Glimmer 30B and Qwen3.8 27B are listed as alternatives, each with its benchmark score and one line on its trade-off (decided by Claude, 2026-12-07; a design choice, not the author's input)
- And it says, before the first copy step, that the repositories carry no licence in release 1.0, so the author's written permission is needed to copy one for use at a customer; the terms come with the customer's own deployment after release 1.0; and the way to ask is Write to us
- And every step of a repository's install guide is a link to that guide; the manual copies a guide's steps only where a step changes because the Git server is Gitea (the address a clone reads from)
- And the page stays one page while its built HTML is under 150 KB and holds at most 60 steps; above that it splits into sub-pages, one per sub-heading of Full Deployment, with the same headings

Test scenarios:
- T-SITE-004a (anywhere, page test): the manual names "Basic Deployment" and "Full Deployment" as headings, in that order, as second-level headings; "Two ways to deploy", "The pak alone" and "The whole product" appear nowhere on it; Full Deployment's first sub-heading names Gitea, with a link to its product page; every install link points to a repository's README or installation guide on GitHub.
- T-SITE-004b (anywhere, page test, would fail if a customer could read the copy steps without learning that a licence is missing): the manual's text names the missing licence, the permission it needs and Write to us, and that statement comes before the first copy step on the page.
- T-SITE-004c (anywhere, page test): the manual holds a link to Agent E2's models.md and names the three models of its table of candidates; no GitLab or GitHub clone step is left in Full Deployment (the clone address of every step names the Gitea server, not github.com).
- T-SITE-004d (anywhere, page test): the built HTML of `/manual` is under 150 KB, and a fetch of it on the local build answers in under one second; the numbers are printed.
- T-SITE-004e (anywhere, page test): every heading of the page has an address (`#id`) that the contents list at the top links to, and every id is unique.

### R-SITE-005 Downloads stay; the books are no longer pages

Why: the books are downloads people use, but as pages they would be a second master of the knowledge (DESIGN-3).

Source: answer to Q-WS-55 (the weekly Word refresh continues, as a download); Q-WS-108 (the books are no longer converted into pages); SCOPE-9 (an AI comparison of a changed book with Agent E2's knowledge lists only the disagreements); DEPENDENCY-10 (the author uploads each edition from their laptop to Vercel Blob).

- Given the weekly refresh workflow
- When a book in Vercel Blob changed, uploaded there by the author (DEPENDENCY-10)
- Then the downloads and the complete pack are refreshed, as today, and the book is not converted into Markdown pages
- And a list of the places where the changed book disagrees with Agent E2's knowledge is opened as an issue for the author
- And each download keeps the address it has today (`/api/download/<name>`, and the complete pack's) with its "last updated" date, and each served download is counted in the store (CAP-11)
- And after release 1.0, one more download, the zip of every Microsoft Office file the site offers, sits beside the others and is specified in [R-DEPLOY-007](deployment.md#r-deploy-007-one-zip-holds-every-microsoft-office-file-the-site-offers); it is read from `downloads/` by both sites

Test scenarios:
- T-SITE-005a (anywhere, automated by a dry run of the workflow, to write): with one changed book, the pack step runs, the conversion step does not, and the disagreement step writes its list.
- T-SITE-005b (anywhere, page test against the preview, to write): each download address of the live isvara.io's download page answers 307 to the store or 200, and the count of that download rises by one.

### R-SITE-006 The MCP endpoint serves Agent E2 and the Book

Why: an agent that uses the MCP endpoint must get the same answer, guard and limits as a visitor, and the Book and Agent E2's terms in a form an agent can search and cite.

Source: SCOPE-9; answer to Q-WS-52 (the MCP endpoint, in the before and after); the author, 2026-12-01 (a richer MCP).

- Given the MCP server at `/api/mcp`
- When a client lists its tools and resources
- Then the tools, resources and prompts are the ones of [mcp.md](mcp.md): the read tools for the Book, its notes, figures, courses, the site map and Agent E2's terms; `ask_isvara` and `get_answer`, through Ask's path, guard and limits ([R-ASK-006](ask.md#r-ask-006-the-injection-guard-sits-before-agent-e2), R-MCP-007); `health_check`; the resources and the two prompts of its table
- And `ops_score` stays in release 1.0 and goes after it (R-TOOL-001); `fleet_view` is not offered while the Fleet Console is hidden (R-TOOL-007)
- And a client that calls `ops_score` or `fleet_view` once it is removed or hidden gets an answer that names the tool as removed and points to `ask_isvara` (CAP-02)

Test scenarios:
- T-SITE-006a (anywhere, automated by `npm run mcp:smoke`, extended as R-MCP-012 says): the tool list is exactly the list of mcp.md; the resources are the ones of that table, among them the Book's outline and the catalog of the export; `ask_isvara` reaches a stub Agent E2 through the guard.
- T-SITE-006b (anywhere, automated by `npm run mcp:smoke`, extended, to write): the resource list holds `isvara://index` and `isvara://thresholds`; a call to `fleet_view`, while the Fleet Console is hidden, returns an answer that holds the word "removed" and names `ask_isvara`.

### R-SITE-007 The new site replaces the old one in one switch

Why: a site half old and half new would send readers between two designs and break links twice.

Source: SCOPE-8 (built on a branch with a Vercel preview and switched over in one release); answer to Q-WS-55.

- Given the rebuilt site on its preview
- When the author approves the switch
- Then production serves the rebuilt site in one deployment
- And before it, every check of M4 to M7 passes on the preview: lint, typecheck, build, the link and course map checks, the page tests, `npm run eval:injection` with 0 violations, and the old addresses' redirects

Test scenarios:
- T-SITE-007a (anywhere, automated by the page tests run against the preview's address): all pass, and 20 old addresses picked from the sitemap of today redirect to a page that answers 200.
- T-SITE-007b (anywhere, manual once): the author approves the switch; the production deployment is the preview's build.

### R-SITE-008 A phone gets the small-screen pages and an invitation to the desktop

Why: isvara.io is built for the desktop, and on a phone it offers only what suits a small screen and invites the visitor to the full site (PRINCIPLE-8).

Source: PRINCIPLE-8 (answer to Q-ISVARA-3: "Optimize for desktop not mobile"); the design in [visitor-experience.md](../design/visitor-experience.md), section On a phone.

- Given a screen narrower than 768 pixels
- When a page of the phone set opens (home, a page of the Book, a tutorial chapter, the whole concept, `/learn` and a course, Ask, What's New, search, and the Advanced troubleshooting page, whose boxes stack in one column: R-TOOL-010)
- Then it shows the parts listed for it in the section On a phone, in one column, with no sideways scrolling
- And when any other page opens, the quiz round included, it shows only the invitation: what the page does, a screenshot, Copy link and Share, and links to the pages of the phone set that exist, so no What's New link shows until its page exists (R-SITE-003)
- And the phone menu holds Learn, Ask and What's New, then the desktop pages under "Best on a desktop"
- And Ask on a phone takes a typed question and a photo, with no CSV file

Test scenarios:
- T-SITE-008a (anywhere, page test at 375 pixels, to write): each page of the phone set shows its listed parts and is no wider than the screen; each other page in the [site map](site-map.md) shows the invitation and nothing of its desktop layout; Copy link copies the page's own address.
- T-SITE-008b (anywhere, the same test at 1,280 pixels): no page shows the invitation.
- T-SITE-008c (anywhere, page test at 375 pixels, to write): a quiz round opens as the invitation; every link of the invitation resolves to a page; on a build without a What's New page the invitation holds no What's New link, and on a build with it the link appears and opens that page.

### R-SITE-009 A returning visitor is recognised by their own browser

Why: a visitor comes back when the site shows what changed for them and where they stopped, and the site has no accounts to know them by.

Source: SCOPE-9 (knowing what changed is a return reason); R-WRITE-001 (no form, so no address asked); the author's message of 2026-11-28 in [round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md) ("How do you know someone is first time or not if they simply lands at the home page?"); the design in [visitor-experience.md](../design/visitor-experience.md), section First visit and return.

- Given the home page, opened by a browser with no `iops:lastVisit` value in its local storage
- When it opens
- Then it shows no "Continue reading" and writes today's date to `iops:lastVisit`
- And given a browser whose `iops:lastVisit` holds an earlier date, the home page shows "Continue reading" when an article was read, then writes today's date
- And release 1.0 shows no box of the newest changes since the last visit: it moves after release 1.0 ([R-SITE-024](#r-site-024-a-returning-visitor-sees-the-changes-since-their-last-visit), the author, 2026-12-06: "Defer \"Since your last visit\" to after Release 1.0.")
- And the server sends the same page to both, sets no cookie and receives no part of the browser's storage
- And with storage blocked or cleared, the page shows the first visit and nothing fails

Test scenarios:
- T-SITE-009a (anywhere, page test, to write): a fresh browser context sees no "Continue reading" and no welcome box (the author, 2026-12-23, removed it); the same context reopened with `iops:lastVisit` set 7 days back, after an article was read, sees "Continue reading" and no box of changes since the last visit.
- T-SITE-009b (anywhere, the same test): the home page's responses set no cookie, and no request carries `lastVisit`; with storage blocked, the page renders the first visit and the console shows no error.

### R-SITE-010 Every page a visitor may want again has an address that keeps working

Why: a returning visitor comes back through a bookmark, a link in the weekly post or a search result, and each must open the same page.

Source: SCOPE-9 (the return reasons); the author's message of 2026-11-28 in [round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md) ("Can repeat visitor bookmark certain page directly?"); the design in [visitor-experience.md](../design/visitor-experience.md), section Addresses to bookmark.

- Given the addresses in the table of section Addresses to bookmark
- When a visitor opens one in a new browser
- Then it shows the same page: a page of the Book at its section, a course with its filter, a week of What's New, a tool with its inputs, a health check from an MCP link
- And a filter, a tool's inputs or a tab is kept in the address, so the back button and a bookmark both restore it
- And an address that stops being true redirects with a 308 to the page that covers it
- And the address of a page removed with nothing to cover it answers 404 (R-REPO-011)

Test scenarios:
- T-SITE-010a (anywhere, page test, to write): for each row of the table, open the address in a fresh context and compare the page with the one reached by clicking; a tool opened from its address with inputs shows the same result as after typing them.
- T-SITE-010b (anywhere, automated by T-SITE-007a): every address of today's sitemap and of the table answers 200 or redirects to a page that does; a removed page's address answers 404.


### R-SITE-011 isvara.io links to the PCM demo

Why: a visitor who reads about PCM wants to try it, and a demo on its own address shows PCM as it is, without isvara.io carrying PCM's pages (GOAL-6).

Source: the author, 2026-11-28 ("Add a link to demo PCM... It can open on a new URL... it is not part of Isvara. Isvara is just providing a link to it"); SCOPE-4 (the synthetic demo is a separate demo); [R-PUBLIC-001](https://github.com/e1-rahabok/private-cloud-manager/blob/main/spec/requirements/public-demo.md).

Milestone: M3.5.

- Given the address of the public PCM demo, kept as one setting of the site
- When any page of the parallel site is shown, in its design at the time (the live isvara.io gets the link at the switch-over)
- Then the menu holds "Try the PCM demo", and the manual links to it where it names PCM
- And the link opens the demo in a new tab, and the demo keeps PCM's look and feel
- And the site embeds no page of the demo and copies none of its text
- And while the setting is empty, the link is absent and no page shows a broken one

Test scenarios:
- T-SITE-011a (anywhere, automated by [qa/test-pcm-demo-link.mjs](../qa/test-pcm-demo-link.mjs), `npm run test:pcm-link`): with the setting set to a test address, the menu links to it with `target=_blank`; with the setting empty or not an https address, no such link appears; the demo is never embedded. The manual's link waits for the manual (M7); the live site's link waits for the switch-over.

### R-SITE-012 The quote of the week opens a page of detail

Why: the quote makes the reader think; the detail shows why it holds, so the thought leads to the knowledge (the author: "Make him think. Click to see detail. The details have text, infographics, and links.").

Source: the author, 2026-11-29 ([round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md)); SCOPE-9 (a weekly reason to return); CONSTRAINT-11 (only the author's text); [design-directions.md](../design/design-directions.md), section The rhythm of a visit.

Milestone: M6.

- Given the quote of the week, chosen in the weekly workflow from the author's lines, the SP5 corrections first
- When a visitor clicks it on the home page
- Then `/week/<year>-w<week>` opens, with the quote, the Book's paragraphs around it, one figure from the Book, links to the sections of the Book it rests on (R-CONTENT-024) and a link to the page for leaders (R-SITE-014)
- And every text on the page is the author's, from the Book (CONSTRAINT-11); an infographic waits for the author's own (design-directions.md, section Ideas kept for later)
- And each week's page keeps its address for good, like a What's New entry
- And a quote that corrects a mistake opens with the mistake: first the wrong line, struck through, in quotation marks, then the word "Wrong" as a label, then the correction, which is the quote itself. The author accepted the wrong lines of the schedule for this page and the home page; R-SITE-014's own rule for `leaders.json` is unchanged. The wrong lines are Claude's wording and the page says so under the label "Wrong": "The common belief this quote corrects". A quote that states a method has no wrong line, shows no label and no strike, and opens with the quote as before. The home page's quote, from the author's ruling of 2026-12-07, differs: it shows the belief as the one quote, in red, and a separate correction block that opens "The above is wrong. Reason is", with no label "Wrong" (R-SITE-002; this page keeps the order above). Before that ruling the home page's quote followed the same order, with the wrong line in red and no line through it (the author, 2026-12-05, in the project thread: "requirements/pages/home.md ... Quote of the week, with the mistake it corrects shown in red above it"; chosen on a card: "Red only, no strike")

Test scenarios:
- T-SITE-012a (anywhere, page test with a fixture week): click the quote on the home page; the week's page shows the quote, the text, one figure and at least one link to a section of the Book that resolves.
- T-SITE-012b (anywhere, automated by a unit test, to write): last week's address still opens last week's quote after the next week's build.
- T-SITE-012c (anywhere, page test, rewritten on the author's ruling of 2026-12-04): on the page of every week of the schedule that has a strike line, the wrong line, struck through, comes first, the label "Wrong" comes after it, and the quote comes after the label, in that order in the page's text and in its markup; the home page's box follows T-SITE-002i instead (the author's ruling of 2026-12-07); a week with no strike line shows no label, no strike and the quote first; each of the 20 weeks passes.

### R-SITE-013 The quote changes every Monday at 00:00 Singapore time

Why: the site is designed for a weekly visit, so the quote must change on a day and an hour a reader can rely on; one fixed time zone gives every visitor the same home page in the same week.

Source: SCOPE-9 (a weekly reason to return); the author, 2026-11-30 ("They will auto change each week"); design-directions.md, section The rhythm of a visit; the schedule of 20 quotes in [quote-of-the-week.md](quote-of-the-week.md). The Monday and the hour are Claude's design choice. Options rejected: Sunday night UTC, which is Monday morning in Singapore and splits the week for readers there; a change on release day, which drifts to a different weekday after each missed week.

Milestone: M6.

- Given the schedule in [quote-of-the-week.md](quote-of-the-week.md), with week 1 the first Monday after release
- When the time in Singapore passes Monday 00:00
- Then the home page shows the next quote of the schedule, with no build and no person
- And the schedule is one file, [quote-of-the-week.md](quote-of-the-week.md), with one entry per week; a quote is added or replaced by editing that file, and nothing scans the books for new sentences
- And after the last entry the schedule starts again at week 1, until new quotes are added
- And each quote's text is the author's sentence unchanged, found in the Book's Markdown

Test scenarios:
- T-SITE-013a (anywhere, automated by a unit test, to write): with the clock set to Sunday 23:59 and Monday 00:00 in Singapore, the chosen entry changes at 00:00; with the clock a year ahead, the entry repeats from week 1.
- T-SITE-013b (anywhere, automated by `npm run check:quotes`): each quote of the schedule is found, word for word, exactly once in the Book's Markdown, its search text is part of the quote, and every field, the `Topic:` line included, is present; a changed word, a missing field or a week out of order fails.
- T-SITE-013c (anywhere, review of the check): change one word of a quote and the check fails; this shows the check compares the sentence with the book and not with its own copy.

### R-SITE-014 A page for leaders holds the author's SP5 corrections

Why: a CIO decides in three minutes whether the site is credible and whether their teams read their private cloud correctly; the author's corrections are what no other site holds, and the CIO should leave with hope that there is an answer (the author, 2026-11-28, Q-ISVARA-4).

Source: the workspace's brief, section Users (the CIO a first visit must impress) and CONSTRAINT-11 (only the author's text); answer to Q-ISVARA-4; [design-directions.md](../design/design-directions.md), sections A CIO's first three minutes and The SP5 corrections, from the author; the author, 2026-11-30 (where is the section for a CIO); the author, 2026-12-05 (raw paths as visible text are a page defect, so the printed link shows the section title, not its address); design decision of 2026-12-03 (Claude decides, rule 8): a struck line was drafted by Claude, so it shows only after the author accepts it, and no section is invented for a line the Book does not cover (CONSTRAINT-11).

Milestone: M7.

- Given the data file `build/website/book/leaders.json`, one row for each of the author's eleven SP5 corrections in design-directions.md, in the author's order: `{"n", "line", "strike", "accepted", "method", "section": {"title", "href"} | null}`
- And `line` is the author's line word for word; `strike` is the struck mistake, which Claude drafted, and is null for a method; `accepted` is false until the author says so in the project chat, and the architect thread then sets it to true in a pull request (the author never edits the file)
- When a visitor opens `/leaders`, from the home page's quote
- Then the page opens with the author's answer, from reactive to proactive, from alert-driven to insight-driven
- And it lists the eleven lines in the author's order, the SLA first: the author's line word for word, and above it the struck mistake only on a row whose `accepted` is true
- And a row with a `section` shows a link that opens that section of the Book; a row without one shows the line with no link
- And the page has nothing to type and no test; it prints on paper with each link followed by the title of its section, in words and with no address, and "Send to my team" copies its address
- And no text on it is written by AI: a struck line, which Claude drafted, never shows before the author accepts it
- And the rule holds for `/leaders` only: the home page and the pages of the weeks show a wrong line, struck or red, without the author's acceptance (R-SITE-012). A test of R-SITE-014 never scans the home page or a week page for an unaccepted struck line
- And the data check prints every row without a section; three have none today: "Is it up? Is it fast? Is it safe?", "You walk from where you stand" and "Performance & Capacity" (the yin and yang). They are on the author-action list of [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md) as "name the Book section for these three lines". No section is invented for them

Test scenarios:
- T-SITE-014a (anywhere, page test with `leaders.json`): `/leaders` shows the answer, then eleven rows in the author's order; each linked row opens a section of the Book that exists; a row without a section has no link and is listed by the check.
- T-SITE-014b (anywhere, page test; it reads `/leaders` only, never `/` or a week page, which T-SITE-012c covers): a fixture row with `accepted` false shows no struck line, and the same row with `accepted` true shows it; a printed copy of the page, in the browser's print preview, names the section of every link and shows no address; and no text of the page, shown or printed, holds a path such as `/read/part-1/…`.

### R-SITE-015 One file lists every page, and a check keeps it true

Why: the pages, their menus and their journeys are tested one by one, and nothing says whether a page is missing or left over; a list of pages that no check reads falls behind the code (the author, 2026-11-30: where is the overall site map documented).

Source: the author, 2026-11-28 (every spec shows what the user sees: site map, menus, journeys) and 2026-11-30; DESIGN-4 (one place per fact: the plan of the pages is isvara's).

Milestone: M3.6.

- Given [site-map.md](site-map.md), where each page has one row with its address, who it is for, its milestone, its status and its requirements
- When a pull request adds, moves or removes a page under `build/website/app/`
- Then the same pull request changes the page's row, and `npm run check:site-map` fails otherwise
- And a row marked live or parallel only has a page on disk, a row marked planned has none, and every page on disk has a row
- And every row names a milestone, a status of the three allowed and at least one requirement that exists in [`requirements/`](.)
- And [visitor-experience.md](../design/visitor-experience.md) holds no second list of addresses

Test scenarios:
- T-SITE-015a (anywhere, automated by `npm run check:site-map`, run in CI): the rows and the pages on disk agree, and each requirement named in a row exists.
- T-SITE-015b (anywhere, automated by `npm run check:site-map -- --selftest`): six changed copies fail the check: a page with no row, a live row with no page, a planned row with a page, a deleted row, a status outside the three, and a requirement that does not exist. This fails if the check read only its own list.

### R-SITE-016 Every indexable page can be found by search engines and answer engines

Why: isvara.io becomes the authority only if people and answer engines find its pages; today every page has its own title, description, canonical address and share card, and the site opens to every crawler, and a rebuilt page that lacks one drops out of results unseen (GOAL-2, GOAL-6).

Source: GOAL-2; GOAL-6; the author, 2026-12-01 (project chat message cmsg_01X3UxyLa4XBDY98p6LoBNC4Kj1sL1NNtEWidgKyibagqk: "make sure there is no regressions"); row CAP-04 of the [capability parity list](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/capability-parity.md).

Milestone: M7.

- Given each page of the [site map](site-map.md) that is not marked noindex
- When it is built
- Then it has its own title of at least 15 characters, a description of 25 to 160 characters, its own canonical address, structured data that names the author and not Broadcom, and the share image of the site or its own (the 2am game has its own)
- And `sitemap.xml` lists every such page and no other, and `llms.txt` lists each page a reader or an agent may use, with one line each
- And `robots.txt` allows every crawler, answer engines included, names the sitemap and carries `Host: https://isvara.io`, on isvara.io only (R-DEPLOY-002)

Test scenarios:
- T-SITE-016a (anywhere, automated by a check over the built pages, to write): every row of the site map that is indexable meets the bounds; a page with a shared canonical or a description of 161 characters fails and is named.
- T-SITE-016b (anywhere, automated by `npm run check:indexing`, extended): the built `sitemap.xml` equals the indexable rows of the site map; `robots.txt` on the production build holds `Host:` and `Allow: /`.

### R-SITE-017 Telemetry and the 2am board keep working, and never delay a page

Why: the author reads isvara.io's use from its counters and its question log, visitors share the 2am board, and a counter that failed a visitor's request would cost the visitor, not the author.

Source: SCOPE-9; the author, 2026-12-01 (project chat message cmsg_01X3UxyLa4XBDY98p6LoBNC4Kj1sL1NNtEWidgKyibagqk: "make sure there is no regressions"); row CAP-08, CAP-09, CAP-10, CAP-28, CAP-29 of the [capability parity list](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/capability-parity.md).

Milestone: M7.

- Given the addresses `/api/visits`, `/api/usage`, `/api/feedback`, `/api/2am/score` and `/api/download/<name>`, and the store behind them
- When a visitor opens a page, uses a tool, votes on an answer, ends a 2am shift or downloads a file
- Then each is counted once in the store, by an atomic increment and never by reading and writing a value back, and the same address answers with the same shape as today
- And a store that is unset or fails makes the address answer `{"ok": false}` or an empty count, and the page, the answer or the download is delivered as if it had worked
- And the 2am board keeps one list for each UTC day, a handle's best shift of the day ranks, and a store that is unset shows the scripted sample board, labelled as a sample
- And the password-protected admin page ([R-PROTECT-007](protection.md#r-protect-007-admin-pages-ask-for-a-password-never-a-key-in-the-address)) shows the volume of questions, their outcomes, the rate of flagged questions, the votes, the use of each tool, the downloads and the visits, for the last 7 days, as today
- And the visits counter in the header is R-SITE-020

Test scenarios:
- T-SITE-017a (anywhere, automated by `npm run check:store-writes`, extended, to write): no module read-modify-writes a counter; each address of the list above answers 200 with its fixture body, with the store unset and with the store failing.
- T-SITE-017b (anywhere, page test, to write): with the store failing, a page opens, an Ask stub answers and a download redirects; with the store unset, `/2am` shows the sample board with its label.
- T-SITE-017c (anywhere, page test, to write): the admin page lists the sections above for a fixture store.

### R-SITE-018 Every score and health check says it is not an official assessment

Why: the guide is the author's and not Broadcom's or VMware's; a score or a health check that reads as an official verdict would put the author's name under a claim that no vendor has made.

Source: SCOPE-9; the author, 2026-12-01 (project chat message cmsg_01X3UxyLa4XBDY98p6LoBNC4Kj1sL1NNtEWidgKyibagqk: "make sure there is no regressions"); row CAP-14 of the [capability parity list](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/capability-parity.md).

Milestone: M6.

- Given a score, a health check or a kept tool that shows a score, a band or a verdict on numbers the visitor entered or dropped (the operations score, the cluster KPI, the maturity check and the failover capacity, whose verdict says protected or not), on screen
- When it is shown, downloaded as a workbook, a CSV or a PDF, or returned by the MCP tool `health_check`
- Then it holds the line "Isvara's reading of the guide. It is no official Broadcom or VMware assessment.", from the one source `build/website/site-logic/common/notOfficial.ts`
- And no page, structured data or answer calls the guide Broadcom's

Test scenarios:
- T-SITE-018a (anywhere, page test and unit test of the MCP answer, to write): the health check's page, its three downloads and the MCP answer hold the line word for word; the page, the Markdown and the print report of the failover capacity hold it too; a search of the built pages, the downloads and the MCP answer for "reading of the guide, not an official" finds none, and a search of the built pages for "the Broadcom guide" finds none.

### R-SITE-019 An unknown address shows a page that leads home

Why: a visitor who follows a stale link and meets a bare error leaves; today the site answers with a page that names the problem and offers the way back.

Source: SCOPE-8; the author, 2026-12-01 (project chat message cmsg_01X3UxyLa4XBDY98p6LoBNC4Kj1sL1NNtEWidgKyibagqk: "make sure there is no regressions"); row CAP-18 of the [capability parity list](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/capability-parity.md).

Milestone: M7.

- Given an address that no page, redirect or file serves
- When it is opened
- Then the answer is 404 with a page in the site's design, with the header, a search box and links to the Book, Ask and the home page
- And the address is not in the sitemap and the page is marked noindex

Test scenarios:
- T-SITE-019a (anywhere, page test, to write): `/nope-xyz` answers 404, shows the header and the three links, and carries noindex.

### R-SITE-020 The header keeps a visits counter with the countries behind it

Why: the author wants visitors and himself to see that the site is used, and a click on the count shows where its readers come from; a count that stood alone would tell nothing, and one that kept an address or an identifier would put visitors' privacy at risk (PRINCIPLE-3).

Source: the author, 2026-12-01 (project chat message cmsg_01X3UxyLa4XBDY98p6LoBNC4XwRF2tFKFo67EmoYhgovvn: "keep a counter. When it's clicked show more details like countries the visitors are coming from"), which replaces his line of 2026-11-29 on visit counts in R-SITE-001; GOAL-6; row CAP-10 of the [capability parity list](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/capability-parity.md).

Milestone: M7.

- Given any page at desktop width
- When the header shows
- Then it holds the visits counter: the number of visits since the count began, from `/api/visits`
- And a click or a key press on it opens a panel with the number of visits per country, the largest first, and the share of each
- And the country comes from the platform's country header of the request; the store holds one count per country and one total, and no address, no cookie, no identifier of a visitor, no page and no time of a single visit
- And a country with fewer than 5 visits is counted under "Other", so a count never points at one person
- And a visit is counted once for each browser session, by a flag that the page keeps in the browser's session storage, which the browser clears when the tab closes: the page asks the counting route only while the flag is absent, and the server sets no cookie and stores nothing for a single visitor
- And a store that is unset or failing leaves the page as it is and shows no counter (R-SITE-017)

Test scenarios:
- T-SITE-020a (anywhere, page test with a stub store, to write): the header shows the total; a click opens the panel with the countries in order and their shares; the Escape key closes it; with the counter focused, the Enter key and the Space key open it too.
- T-SITE-020d (anywhere, page test recording requests, to write): three page loads in one session send one request to the counting route; a new session sends one more; no response carries a `Set-Cookie` header and no request or stored key holds an identifier.
- T-SITE-020b (anywhere, unit test of the counting route, to write): requests carrying the country header FR, FR and SG raise the total by 3 and FR by 2; the store holds no key that holds an address or an identifier; a country at 4 shows under "Other" and at 5 under its own name.
- T-SITE-020c (anywhere, page test, to write): with the store failing, the header shows no counter and the page opens.

### R-SITE-021 The site shows two applications for a private cloud, each as an application

Why: the author wants a visitor to see in seconds that isvara.io has two web applications that run on premises, PCM and Your own vCenter, and not a link to one demo and a page under Tools; an application that a visitor takes for a demo, a download or a calculator is never forked, deployed or tried.

Source: the author, 2026-12-01 (project chat message cmsg_01X3UxyLa4XBDY98p6LoBNC4FwyHzrHSoX87mjtMWGRVRN: "There are two web applications that are meant to be used on premise. The first one is PCM, the Private Cloud Manager, and the second one is your own vCenter."); SCOPE-20; SCOPE-3; R-SITE-011; R-VCENTER-001; R-VCENTER-011. Claude's call: the word "demo" names only a hosted copy, and the pair is named "applications".

Milestone: M7 (the header and the home page are built there); the Your own vCenter card waits for that application's hosted copy (R-VCENTER-013).

- Given the page `/applications`, the header entry Applications that opens it, and the home page's applications part
- When a visitor opens any of them
- Then the home page's part shows two cards of equal size, in the order PCM, Your own vCenter, with no label and no heading above them (the author, 2026-12-06); each card holds the application's full name as its only title, with no second line under it, one sentence of what it does, and a small screenshot of the real application on the right with the text beside it; the whole card is one link to the hosted copy, and no line of link text, no line "Runs in your private cloud" and no arrow stands on it (the author, 2026-12-07, round 10); a card whose hosted copy is not in the build is not a link and says so in one line; how to get each application stays on `/manual` and in the table of `/applications`, which keeps the row "How to get it" (for Your own vCenter it opens the application's folder `build/your-own-vcenter/` and its README in the isvara repository once that repository is public (R-VCENTER-014), and until then the page's own text of the steps of R-VCENTER-011, with no link)
- And the page `/applications` opens with its title, with no small line above it, and one sentence that says there are two web applications meant to run in the visitor's own private cloud, and holds a drawing as wide as the page's text, in two zones named "Private Cloud" and "Internet" (the author, 2026-12-07, [round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md), section Applications page: the drawing)
  - The Private Cloud zone holds PCM, Agent E2, a local LLM, VCF Operations, the VCF vCommunity Adapter, the vCenters and, with its hosted copy live, Your own vCenter; a bar across the bottom of the zone names VMware Cloud Foundation
  - Arrows carry only what a repository file states: PCM to Agent E2 over HTTP; Agent E2 to the local LLM through an OpenAI-compatible API; PCM to VCF Operations through the Suite API over HTTPS; the adapter, a container on a Cloud Proxy, reads the vCenters and publishes metrics to VCF Operations; Your own vCenter imitates the vCenters, dashed
  - The Internet zone holds isvara.io, the PCM demo, and the public Agent E2, a container image on Vercel that the demo calls over HTTPS with a shared secret; the PCM demo and the public Agent E2 show only while the demo's address is set
  - At 1,100 pixels and wider the drawing has three columns in the Private Cloud zone and the Internet zone beside it; from 640 to 1,099 pixels it has two columns with the zones one above the other; below 640 it is one column read from the top; the boxes and labels are the same, and no text renders smaller than 12 pixels at any width
  - The local LLM is labelled as the option for customer sites, because the lab and release 1.0 use Vercel AI Gateway (SCOPE-12); the bar names VMware Cloud Foundation as the platform under everything above
  - Every word of the drawing is in `wording/applications.md`
- And under the drawing a table compares the two on the same rows, in this order: What it is (PCM: Private Cloud Manager, a rebuilt VCF Operations screen for performance and capacity with Agent E2's explanations; Your own vCenter: a rebuilt vCenter screen with a Fleet level above it); Who it is for; Where it runs; What it reads (PCM: VCF Operations through the VCF vCommunity Adapter; Your own vCenter: sample data, and RVTools exports dropped in the browser); How to get it (PCM: taken with the workspace as the manual says, SCOPE-3, R-SITE-004; Your own vCenter: fork the isvara repository, build, deploy, take updates, never an installer, R-VCENTER-011); and Try it online (the hosted copy, in a new tab)
- And the two names are written the same on every page, in the menu, in the footer and in the tools: "PCM" with "Private Cloud Manager" on its first mention of a page, and "Your own vCenter"; no page calls either one a demo, a download, a tool or a calculator, and the word "demo" names only the hosted copy ("Try the hosted copy", "Try the PCM demo" in R-SITE-011)
- And neither application sits under Tools, Downloads or Practice: the address of Your own vCenter's hosted copy is `/applications/your-own-vcenter` (R-VCENTER-013), and the Downloads page lists no file of either application (R-VCENTER-011)
- And before the hosted copy of Your own vCenter is live, the page and the home part show PCM alone and say nothing of the other, so no card leads to a page that is not there

Test scenarios:
- T-SITE-021a (anywhere, page test): with both addresses set, `/applications` holds the sentence, the drawing, and a table with the six rows in order for two columns; each cell is filled; with the vCenter copy absent, the page shows PCM alone and no link to `/applications/your-own-vcenter`. Before the source is published (R-VCENTER-014), the vCenter card's "How to get it" names no repository and links to none.
- T-SITE-021b (anywhere, page test at 1,440 by 900 and at 375 by 667 pixels): the home page shows two cards of equal size in the order PCM, Your own vCenter, each one link as a whole, with its name, its sentence and a screenshot, and none of "Runs in your private cloud", "Try the hosted copy" or "How to get it" (T-SITE-002i, the author, 2026-12-07); at 1,440 by 900 both cards are at least half inside the window; at 375 pixels they stack with no sideways scroll.
- T-SITE-021c (anywhere, automated by a search of the built pages): the two names are written exactly as above on every page that names them; no page names either application with the words "demo" (outside the hosted copy's link text), "tool", "calculator", "installer", "download" or "zip" in a sentence about the application itself; the Tools index and the Downloads page hold neither application.
- T-SITE-021e (anywhere, page test in Chromium at 1,440, 1,024, 768 and 375 pixels, light and dark, QA reading the pictures): the page has no line above its title; the drawing shows the zones "Private Cloud" and "Internet", a local LLM and a bar "VMware Cloud Foundation" under the private zone's boxes; no box text is cut by its box; no text renders under 12 pixels; the page has no sideways scroll at 375 pixels.
- T-SITE-021d (anywhere, manual, by a fresh reader, to write, would fail if the Why were not met): five people who have never seen isvara.io open the home page for 10 seconds and are asked how many applications it offers, what each does and where it runs; at least four of five answer "two", name PCM and Your own vCenter, and say "in my own private cloud" or the like.

### R-SITE-022 Ask has no floating button

Why: the header already holds Ask on every page (R-SITE-001), so a second Ask button that follows the reader down the page repeats it and covers the content under it, such as a card on the tutorial contents page at 1,280 pixels.

Source: the author, 2026-12-04, in the project chat: "Why do we need that floating  “Ask E2” small widget? The ask agent E2 feature is already accessible from the top menu. Why does it have to be floating on every single page?"; GOAL-4 (a site that is easy to navigate); R-ASK-005.

Milestone: M4.

- Given any page of the site, at any width
- When the visitor scrolls or leaves the top of the page
- Then no Ask button stays fixed on the screen, and nothing floats over the content
- And Ask stays reachable as R-ASK-005 sets: the header entry (R-SITE-001), ⌘I, and select-to-ask on a page of the Book (the card "Ask about this chapter" is not drawn until E1 decides, R-CONTENT-031)
- And on the compact menu of a phone (R-SITE-008) the Ask entry stays

Test scenarios:
- T-SITE-022a (anywhere, page test in Chromium at 1,280 by 800 and 375 by 667 pixels): on `/`, `/learn`, a page of the Book and the tutorial contents page, after scrolling to the bottom, no visible element with the text "Ask" has `position: fixed`, and the header is the one place that holds Ask; the header's Ask link opens `/ask`; ⌘I opens `/ask`.
- T-SITE-022b (anywhere, page test at 1,280 by 800 pixels): on the tutorial contents page no element sits over a card: every card's text is the top element at its centre point.

### R-SITE-023 Every page has a page spec, and a check keeps it true

Why: a requirement states a rule, and a wireframe draws only ten pages, so the sections and actions of most pages were written nowhere, and a rebuild from the specification alone could give a different layout and content (the author, 2026-12-04: "Shouldn't there be a spec for each page? Otherwise a regeneration of the whole isvara.io site can result in a vastly different layout and content."). The page specs of 2026-12-04 fixed the gap once; a page added later would reopen it without a check.

Source: the author, 2026-12-04 and 2026-12-05 (interview round 8 in the workspace's author-input); DESIGN-4 (one place per fact: a page's functionality is isvara's).

Milestone: M4.

- Given every page under `build/website/app/`, a `page.tsx` file
- When a pull request adds a page, or changes the address of one
- Then the same pull request adds or changes its file in [requirements/pages](pages) and its row in the coverage table of that folder's README, and `npm run check:site-map` fails otherwise
- And each page spec holds, in this order, the headings Purpose, Sections, in order, Actions of the visitor and Source of the content, and an `Address:` line equal to its row
- And an address with no spec is named in the README's section Not covered, with its reason, and only a redirect or a file that is not a page may be named there
- And a change of a page's sections, order or actions changes its spec first (the spec's own rule: a page that differs from its file is a defect, or its file changes first)

Test scenarios:
- T-SITE-023a (anywhere, automated by `npm run check:site-map`, run in CI): every page on disk has a row and a spec file with the four headings and its address.
- T-SITE-023b (anywhere, automated by `npm run check:site-map -- --selftest`): four changed copies fail the check: a page with no spec, a spec file that is gone, a spec without its Purpose heading, and a spec with another address. This fails if the check read only the list of rows.
- T-SITE-023c (anywhere, manual by QA): QA opens a page that the build changed, reads it beside its spec, and lists each section, order or action that differs; the list is empty, or the work goes back.

### R-SITE-024 A returning visitor sees the changes since their last visit

Milestone: after release 1.0.

Why: a weekly visitor returns to know what changed, and the home page can show it without a click.

Source: SCOPE-9 (knowing what changed; corrections marked); the author, 2026-12-06: "Defer \"Since your last visit\" to after Release 1.0." Release 1.0 keeps What's New, its weekly entries, and the phone's "This week"; it keeps `iops:lastVisit` for the welcome strip (R-SITE-009).

- Given a browser whose `iops:lastVisit` holds an earlier date
- When the home page opens on a desktop
- Then it shows a box "Since your last visit" with the titles of the three newest changes since that date, a correction marked, linked to What's New from that date, and the date in plain words
- And the server sends the same page to every visitor, sets no cookie and receives no part of the browser's storage
- And the box never shows a count, and shows nothing when no change is newer than the date

Test scenarios:
- T-SITE-024a (anywhere, page test, to write): the context of T-SITE-009a, reopened with `iops:lastVisit` set 7 days back, sees at most three titles of the What's New entries of those 7 days, the date in plain words, no count, and a link to What's New from that date; a fresh context does not see the box.

The wireframe of the box was removed from [home-return](../design/wireframes/home-return.svg) when it was deferred; it is redrawn with the box (the wireframe's source is `build/website/scripts/draw-wireframes.mjs`, in git history).

### R-SITE-025 The Downloads page shows the files as they are in the store

Why: the page showed dates and sizes from a list committed in this repository, which changes only when the weekly refresh runs where it is allowed; it listed 5 diagrams when the store holds 7. And on 2026-12-11 the Spreadsheets group showed 0 files, because the page looked for a pack folder named `Calculators` and the pack builder names it `Tools`.

Source: the author, 2026-12-07 ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md), section Downloads page); R-SITE-005; DESIGN-29.

Milestone: M4.

- Given the files of the media store under `downloads/`
- When the Downloads page is built, and again once an hour
- Then the size, the date and the count of files of each folder and of the complete pack are read from the files, and no number of files, size or date is typed in the code of the page
- And a diagram or a report added to the store is listed with no change to the code
- And a book shows its words, the pages of its PDF file and its reading time; a reading time of 90 minutes or more is written in hours ("about 4.6 hours")
- And a book's date is the date of the Word file it is made from, because the store keeps no date of a PDF file; every other date is the date in the complete pack's index, and the upload script rebuilds the pack on every upload (R-DEPLOY-005), so a file replaced alone in the store shows its old date until the pack is rebuilt
- And the pack card is the list of the four groups, with the count and the size of each, and it switches the list of files below; no second list of the same groups is drawn
- And the page draws no label, title, line of text or link above the pack card: its heading is read by a screen reader and the menu names the page
- And the pack card stands at the left of the page, and the group of the sample reports is named "VCF Operations sample reports"
- And no line repeats another line of the page
- And the page reads each folder of the pack under the name the pack builder gives it: `Books`, `Tools` (the spreadsheets), `Diagrams` and `Reports`; a folder the page does not know, or a group with no row while its folder holds files, fails the page's test
- And when the store cannot be read, the page falls back to the list committed in `site-logic/common/downloads-version.json`

Test scenarios:
- T-SITE-025a (anywhere, automated by a unit test of `downloads-live.ts`, to write): the index of a planted zip with 7 diagrams gives 7 rows with the sizes and dates of the planted entries; a planted PDF header gives its page count; a planted store that fails gives the committed list.
- T-SITE-025c (anywhere, automated by a unit test of `downloads-live.ts`, to write): the index of a planted zip with the folders `Books`, `Tools`, `Diagrams` and `Reports`, the `Tools` folder holding two workbooks, gives two rows in the group Spreadsheets with the workbooks' sizes and dates; a planted entry in a folder named `Other` fails the test.
- T-SITE-025b (anywhere, page test, to write): at 1,280 and 375 pixels, in the light and dark theme, the page holds no "Or take one piece", no line above the pack card, "VCF Operations sample reports" as a group name, a page count on each book line, "hours" in a long reading time, and no sideways scroll.

### R-SITE-026 Build Your AI is a section of its own, with a short address to share

Why: the way Agent E2 turns an expert's knowledge into files a small model can read is the one part of the site that few others offer, and it serves a second reader: an expert, architect or consultant in any field who wants an AI to answer from their knowledge. The home page's hero stays for the VMware reader, so the section needs its own door, its own page at the full screen and an address a person can say aloud and send.

Source: the author, 2026-12-21 ([record](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/2026-12-21-build-your-ai.md)): "On the website layout, you decide. It should open its own page so you have full screen. Maybe a short URL like isvara.io/Build-Your-AI so I can share it around"; R-CONTENT-033; R-SITE-001; R-SITE-002; DESIGN-4 (one master for each fact).

Milestone: M7.

- Given the home page and the header
- When a visitor looks for the way to build a knowledge-based AI
- Then the header holds an entry "Build Your AI" after Tools, linking to `/build-your-ai`
- And the home page holds one full-width box directly under the Spec-driven Development box, one link as a whole to `/build-your-ai`, with no link line and no arrow; it holds a label, the title "Codify what you know for an AI", two sentences and a picture of the guide's four stages as four boxes joined by arrows (Find, Recall, Shape, Share); the phone does not show it (the author, 2026-12-23: "Just move it down, next to Spec-Driven Development." and 2026-12-26: "The home page shows 3 steps. You forgot to update it.")
- And the footer stays at five links (R-SITE-001); the hero and the Big Picture stay as ruled
- And `/build-your-ai` is lowercase; `/Build-Your-AI` and `/codify` answer with a permanent redirect to it, and a chapter keeps the same rule under `/build-your-ai/<chapter>`
- And the page opens at the full width of the screen, with no sidebar of the Book, as the other section pages do
- And the page carries its own title, description and share image, so a shared link reads as the section and not as the home page
- And the tutorial's search group lists its chapters beside those of Spec-driven Development, and `/concept` links to the page in its Agent E2 paragraph

Test scenarios:
- T-SITE-026a (anywhere, page test, to write): at 1,000 pixels the header holds "Build Your AI" after Tools and its link opens `/build-your-ai`; at 375 pixels the phone menu lists it under "Best on a desktop".
- T-SITE-026b (anywhere, page test at 1,280 and 375 pixels, light and dark, to write): the home box sits directly under the Spec-driven Development box, is one link, holds the four boxes with no other text and no box for the Book, shows at 1,280 pixels and not at 375, and has no sideways scroll.
- T-SITE-026c (anywhere, page test, to write): `/Build-Your-AI` and `/codify` answer 308 with the location `/build-your-ai`; the page's title, description and share image are its own, not the home page's.
