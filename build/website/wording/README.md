# The words of the site

This folder holds every sentence, heading, button and label that a visitor reads, one plain file for each page. Edit a file on GitHub, open a pull request, and the preview shows the new words. A pull request that changes only this folder needs no `Roadmap:` line.

Move status: in progress

## Finding the words of a page

- Find the page in the table below. Its file is in the last column.
- Or copy a phrase from the page and search it in this folder on GitHub. The hit names the file and the heading of the entry.
- Under each heading, change the text. Keep the heading. Keep a word in braces, such as `{date}`: the site fills it in.
- The line that starts `Shown:` says where the entry appears.

## Files

| Page | Address | File |
| --- | --- | --- |
| Home | `/` | [home.md](home.md) |
| The Book: start page | `/learn` | [learn.md](learn.md) |
| Applications | `/applications` | [applications.md](applications.md) |
| The SP5 Framework in its order | `/learn/sp5-framework` | [learn-sp5-framework.md](learn-sp5-framework.md) |
| Practice | `/practice` | [practice.md](practice.md) |
| MCP server | `/mcp` | [mcp.md](mcp.md) |
| The whole concept | `/concept` | [concept.md](concept.md) |
| Ask | `/ask` | [ask.md](ask.md) |
| The manual | `/manual` | [manual.md](manual.md) |
| The Team | `/team` | [team.md](team.md) |
| Downloads | `/download` | [download.md](download.md) |
| CIO brief | `/leaders` | [leaders.md](leaders.md) |
| Quote of the week | `/week/{week}` | [week.md](week.md) |
| Header, menu and footer | every page | [frame.md](frame.md) |
| Common text | several pages | [common.md](common.md) |
| Capacity planner | `/tools/capacity-planner` | [tool-capacity-planner.md](tool-capacity-planner.md) |
| Tools | `/tools` | [tools.md](tools.md) |
| Super metric builder | `/tools/super-metric` | [tool-super-metric.md](tool-super-metric.md) |
| The 2am game | `/2am` | [2am.md](2am.md) |
| Dashboard blueprint | `/tools/dashboard-blueprint` | [tool-dashboard-blueprint.md](tool-dashboard-blueprint.md) |
| Advanced troubleshooting | `/tools/advanced-troubleshooting` | [tool-advanced-troubleshooting.md](tool-advanced-troubleshooting.md) |
| Health check | `/health-check` | [health-check.md](health-check.md) |
| Failover capacity | `/tools/failover-capacity` | [tool-failover-capacity.md](tool-failover-capacity.md) |
| TCO calculator | `/tools/tco-calculator` | [tool-tco-calculator.md](tool-tco-calculator.md) |
| Spec-driven Development contents | `/how-its-built` | [how-its-built.md](how-its-built.md) |
| A course on one topic | `/learn/<topic>` | [learn-topic.md](learn-topic.md) |
| A lesson of a course | `/learn/<topic>/lessons/<n>` | [learn-lesson.md](learn-lesson.md) |
| A point of the grid | `/learn/<topic>/<point>` | [learn-point.md](learn-point.md) |
| The I/O path infographic | `/infographics/io-path` | [infographic-io-path.md](infographic-io-path.md) |
| A tutorial chapter | `/how-its-built/<chapter>` | [how-its-built-chapter.md](how-its-built-chapter.md) |
| The templates page | `/how-its-built/templates` | [how-its-built-templates.md](how-its-built-templates.md) |
| One template | `/how-its-built/templates/<name>` | [how-its-built-template.md](how-its-built-template.md) |
| A technical note | `/read/notes/<note>` | [read-notes.md](read-notes.md) |
| The five other infographics | `/infographics/<id>` | [infographic-other.md](infographic-other.md) |
| A page of the Book | `/read/<book>/<page>` | [read-page.md](read-page.md) |
| What's New | `/whats-new` | [weekly-changes.md](weekly-changes.md) |
| One week of What's New | `/whats-new/<week>` | [weekly-changes-entry.md](weekly-changes-entry.md) |
| A knowledge file | `/knowledge/<id>` | [knowledge-file.md](knowledge-file.md) |

## Pages not yet moved

The words of these pages are still in the site's code, except for a page that is specified and not yet built: its draft is in `design/wording-drafts/` until the build moves it here (R-WORDING-006). Each moves in its own pull request (R-WORDING-006), and its file joins the table.

- `practice-mastery`
- `practice-quiz`
- `practice-week`

## Text still typed in code

A visitor, a search engine or a person who shares a link reads each of these. None is in the folder yet; each moves in a pull request of its own. The lint of R-WORDING-004 reads the text and the text attributes of a page's component, so it cannot see a string inside an object, a data file or a script.

- The social card: headline, lede, question, answer, footer line and alternative text.
  - Typed in `app/opengraph-image.tsx`, in constants.
  - Read by a person who shares a link, as a picture.
- The authors' names in the page head.
  - Typed in `app/layout.tsx` (`authors`), in an object.
  - Read by search engines.
- The browser title and description of every page not yet moved.
  - Typed in the `metadata` of each page file, in an object.
  - Read by search engines, the tab and a shared link.
- The figures in two FAQ answers (2.5%, 1.0%, 10 ms, 75, 50, 25).
  - Typed in `wording/home.md`, entries `faq-2-answer` and `faq-3-answer`.
  - Not a lint matter: R-WORDING-002 asks for a placeholder filled from Agent E2's export.
  - Read by search engines and answer engines.
- The text of the pages listed above under Pages not yet moved.
  - Typed in each page's component, which is not yet on the lint list.
  - Read by visitors.
- The super metric builder's worked examples, function names, object names, metric notes, sources, the sentence that says what a formula reads, and its copied and printed result.
  - Typed in `site-logic/calculators/superMetric.ts`, in objects and functions.
  - Read by visitors.
- The dashboard blueprint's audience names and Book link labels, and its copied and printed blueprint.
  - Typed in `site-logic/calculators/dashboardBlueprint.ts`, in objects and functions; the knowledge file text is Agent E2's.
  - Read by visitors.
- The health check's checks: the title, detail and rule of each check and finding, and the names of the workbook files' columns and sheets. The error messages of dropping a file or opening a link, the steps shown while reading, the sentences and labels of the report downloads, the sample estate's descriptive words and the error messages of the counters, the live link and the fleet view have moved, with the notes and the unreadable-workbook message of reading an export. The column and tab names of `schema.ts` are RVTools's own names, matched against the visitor's file and never shown as a sentence, so they stay in code.
  - Typed in `site-logic/health-check/` (`analyse.ts`, `schema.ts`, and the column and sheet names in `report.ts`); the screens have moved.
  - Read by visitors.
- The 2am game's made-up handles: the word lists that build a name such as quiet-pager-12, and the sample board's names.
  - Typed in `user-interface/screens/TwoAm.tsx`.
  - Read by visitors.
- The text of drawings that a script makes, and the entries of What's New.
  - Typed in `site-logic/infographics/` and in `site-logic/weekly-changes/changes.json`, in data files and scripts. The weekly run writes the entries.
  - Read by visitors.
- The text that models read: the MCP tool descriptions and `llms.txt`.
  - Typed in `site-logic/mcp/` and `app/llms.txt/`, in objects.
  - Read by programs.

Moved in the second Home pull request: the tab-title ending, the keywords, and the structured data of the site and of the home page (`frame.md`, entries `tab-title-template`, `site-keyword-*`, `site-category`, `org-*`; `home.md`, entries `faq-*`, `product-*`, `guide-*`, `part-name`). A list is one entry for each item, so each keyword and each subject has its own heading. `npm run test:json-ld` compares the built data with a copy taken before the move.

- The list of what the MCP server offers, shown on the MCP page.
  - Typed in `site-logic/mcp/serverList.mjs` (groups, names, inputs, example calls and samples), which the server also reads.
  - Read by visitors.
- The name of the demo link, "Try the PCM demo".
  - Typed in `site-logic/common/pcmDemo.ts`, shared by the menu, the manual and the concept page.
  - Read by visitors.
- The Ask page's text that code outside the page file types. Read by visitors. Server code also uses most of it, so each stays until a requirement moves it.
  - The four suggested questions: `QUESTIONS` in `user-interface/frame/model.ts`, line 48.
  - The stage names: `STAGE_WORDS` and `stageWords` in `site-logic/answering/agentE2.mjs`, lines 10 to 26, and 'Sending your question' and 'Waiting for Agent E2 to start' in `user-interface/ask/AgentProvider.tsx`, lines 113 and 164.
  - The error messages when Agent E2 or the site fails: `user-interface/ask/AgentProvider.tsx`, lines 109, 110, 115, 133, 134 and 137; `site-logic/answering/agentE2.mjs`, lines 68 and 75; `site-logic/answering/askFlow.mjs`, lines 102, 118 and 139; `site-logic/answering/protection.mjs`, line 86.
  - The reasons a file is refused: `site-logic/answering/attachments.mjs`, lines 31 to 40 and line 49.
  - The provider sits outside the page's wording provider, and the same text is sent by the routes, so a move needs its own requirement.
  - Agent E2's own text, such as the answer and its notices, is data and never moves.
- The words "or send a LinkedIn message" and "Send a LinkedIn message →".
  - Typed in `user-interface/learn/WriteButtons.tsx`, shared by the team page's "Write to us" section and "Report a mistake" on a page of the Book.
  - Read by visitors.
- The failover capacity calculator's verdict words and notes, the names of the Book chapters it cites, the vendor page titles, the text of the copied and printed results, and its structured data.
  - Typed in `site-logic/calculators/failoverCapacity.ts` and `app/(tools)/tools/failover-capacity/page.tsx`; the maths and the exports read them.
  - Read by visitors.
- The names, notes and descriptions of the downloadable folders and files.
  - Typed in `site-logic/common/downloads.ts`, in a list that the archive build also reads.
  - Read by visitors.
- The "Know this area? Write to us" links.
  - Typed in `user-interface/learn/WriteToUs.tsx`, shared by several pages, and not yet on the lint list.
  - Read by visitors.
- The words inside the author's original drawing files.
  - Typed in `site-logic/infographics/pillarsBody.mjs` (the box words and tips of the pillars drawing) and `originalSvgs.mjs` (the SP5 and alert flow drawings). `pillarsBody.mjs` is generated from the author's file Ops Management.drawio; the generator is not in this repository, and a generated file is never edited by hand. `originalSvgs.mjs` holds the author's two SVG files as the author made them; `originals.mjs` lists each correction. Both stay in code until a script that splits the words out is written.
  - Read by visitors.

## Pages with no wording of their own

- `admin-questions`: an admin page; the folder leaves out admin pages
- `fleet`: an admin page; the folder leaves out admin pages

## Not in this folder

- The Book's chapters and the technical notes: the author's own text, in `build/website/book/`.
- The content of Agent E2's export (quotes, quiz, glossary, misreadings, metric names and every number): it comes from Agent E2.
- The weekly schedule, the tutorial and the admin pages.
- The text of drawings that a script makes.
- The text that models read: the MCP tool descriptions, `llms.txt` and the pre-scan.
- The replies of the interfaces for programs.

The rules are R-WORDING-001 to R-WORDING-006 in [requirements/wording.md](../../../requirements/wording.md).
