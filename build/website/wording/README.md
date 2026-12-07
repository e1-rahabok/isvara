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
| Practice | `/practice` | [practice.md](practice.md) |
| Header, menu and footer | every page | [frame.md](frame.md) |
| Common text | several pages | [common.md](common.md) |
| Capacity planner | `/tools/capacity-planner` | [tool-capacity-planner.md](tool-capacity-planner.md) |
| Tools | `/tools` | [tools.md](tools.md) |
| TCO calculator | `/tools/tco-calculator` | [tool-tco-calculator.md](tool-tco-calculator.md) |
| Spec-driven Development contents | `/how-its-built` | [how-its-built.md](how-its-built.md) |

## Pages not yet moved

The words of these pages are still in the site's code, except for a page that is specified and not yet built: its draft is in `design/wording-drafts/` until the build moves it here (R-WORDING-006). Each moves in its own pull request (R-WORDING-006), and its file joins the table.

- `2am`
- `applications`
- `ask`
- `concept`
- `download`
- `health-check`
- `how-its-built-chapter`
- `how-its-built-template`
- `how-its-built-templates`
- `infographic-io-path`
- `infographic-other`
- `knowledge-file`
- `leaders`
- `learn-lesson`
- `learn-point`
- `learn-sp5-framework`
- `learn-topic`
- `manual`
- `mcp`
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
- `week`
- `weekly-changes`
- `weekly-changes-entry`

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
