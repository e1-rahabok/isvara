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
| Downloads | `/download` | [download.md](download.md) |
| CIO brief | `/leaders` | [leaders.md](leaders.md) |
| Quote of the week | `/week/{week}` | [week.md](week.md) |
| Header, menu and footer | every page | [frame.md](frame.md) |
| Common text | several pages | [common.md](common.md) |
| Capacity planner | `/tools/capacity-planner` | [tool-capacity-planner.md](tool-capacity-planner.md) |
| Tools | `/tools` | [tools.md](tools.md) |
| TCO calculator | `/tools/tco-calculator` | [tool-tco-calculator.md](tool-tco-calculator.md) |
| Spec-driven Development contents | `/how-its-built` | [how-its-built.md](how-its-built.md) |

## Pages not yet moved

The words of these pages are still in the site's code, except for a page that is specified and not yet built: its draft is in `design/wording-drafts/` until the build moves it here (R-WORDING-006). Each moves in its own pull request (R-WORDING-006), and its file joins the table.

- `2am`
- `ask`
- `concept`
- `health-check`
- `how-its-built-chapter`
- `how-its-built-template`
- `how-its-built-templates`
- `infographic-io-path`
- `infographic-other`
- `knowledge-file`
- `learn-lesson`
- `learn-point`
- `learn-topic`
- `manual`
- `practice-mastery`
- `practice-quiz`
- `practice-week`
- `read-notes`
- `read-page`
- `team`
- `tool-advanced-troubleshooting`
- `tool-dashboard-blueprint`
- `tool-failover-capacity`
- `tool-super-metric`
- `weekly-changes`
- `weekly-changes-entry`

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
- The text of drawings that a script makes, and the weekly changes.
  - Typed in `site-logic/infographics/` and `site-logic/weekly-changes/`, in data files and scripts.
  - Read by visitors.
- The text that models read: the MCP tool descriptions and `llms.txt`.
  - Typed in `site-logic/mcp/` and `app/llms.txt/`, in objects.
  - Read by programs.

Moved in the second Home pull request: the tab-title ending, the keywords, and the structured data of the site and of the home page (`frame.md`, entries `tab-title-template`, `site-keyword-*`, `site-category`, `org-*`; `home.md`, entries `faq-*`, `product-*`, `guide-*`, `part-name`). A list is one entry for each item, so each keyword and each subject has its own heading. `npm run test:json-ld` compares the built data with a copy taken before the move.

- The list of what the MCP server offers, shown on the MCP page.
  - Typed in `site-logic/mcp/serverList.mjs` (groups, names, inputs, example calls and samples), which the server also reads.
  - Read by visitors.
- The names, notes and descriptions of the downloadable folders and files.
  - Typed in `site-logic/common/downloads.ts`, in a list that the archive build also reads.
  - Read by visitors.
- The "Know this area? Write to us" links.
  - Typed in `user-interface/learn/WriteToUs.tsx`, shared by several pages, and not yet on the lint list.
  - Read by visitors.
- The description of the SP5 drawing.
  - Typed in `site-logic/infographics/diagrams.mjs`, which a script also reads, so it cannot read the wording folder yet.
  - Holds the same definition of the SP5 Framework as `common.md`, entry `sp5-framework`. It moves with the drawings' pages.
  - Read by visitors and search engines.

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
