# Requirements: the site's wording

Where the words of the site live, so the author can change a sentence, a button or a heading by editing one plain file on GitHub, with no description of the change to Claude and no code to read. Written from the author's rulings of 2026-12-05 and 2026-12-06 ([round 8](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-8.md), section Wording kept apart from code). The workspace's [R-WS-045](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/requirements/workspace.md) covers the pull request of wording alone and the style check. IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md).

### R-WORDING-001 The words a visitor reads sit in one folder, one file for each page

Why: wording typed inside about 60 code files cannot be found from the site, and the author cannot tell which file is the home page. The author's changes are limited to wording, and describing each one to Claude is slow and imprecise.

Source: the author, 2026-12-05: "That is both too slow and imprecise. My changes are limited to text (wording)."; the author, 2026-12-06: "How do I know which file is which? For example the home page is which file"; DESIGN-4 (one place per fact).

Milestone: M4.

Design: the files sit in `build/website/wording/`, the folder the site is built from, so the build reads them. One file for each page spec of [requirements/pages](pages), with the spec's name (`home.md` is the home page's wording, beside `requirements/pages/home.md`), and two files for text that many pages share: `frame.md` for the header, the menu and the footer, and `common.md` for buttons and messages that appear on several pages. The desktop and the phone view of a page share one file, so one edit changes both. The files are Markdown because the author edits them in the GitHub web editor, where a missing comma or quote in JSON would break the build, and where Markdown has no syntax to break.

- Given any text a visitor reads that is typed by hand: a title, a sentence, a heading, a button, a label, a placeholder, an accessible label, a message, an empty-state line, a page's browser title and description
- When the site is built
- Then the text comes from a file of `build/website/wording/`, and no component, page or style file holds it
- And a page of the site has one file, named as its page spec, and the file holds the text of every part of the page, for the desktop and the phone
- And the text that two or more pages share is in `common.md` or `frame.md`, once
- And the folder holds no text that comes from elsewhere: the Book's chapters and the technical notes (the author's own text, CONSTRAINT-11), the content of Agent E2's export (quotes, quiz, glossary, misreadings, metric names and every number, R-CONTENT-001), the weekly schedule, the tutorial, the admin pages, the text of drawings that a script makes (R-DIAGRAM-001), the text that models read (the MCP tool descriptions, `llms.txt`, the pre-scan), and the replies of the interfaces for programs
- And a sentence that holds a number from Agent E2 names it with a placeholder (R-WORDING-002), and the code fills it from the catalog, so no threshold sits in the wording

Test scenarios:
- T-WORDING-001a (anywhere, automated by `npm run check:wording`, to write): every page spec of `requirements/pages` has a file of that name in the wording folder, or a row in the folder's README under Pages with no wording of their own, with its reason; a planted page spec with neither fails and names it.
  - Why: a page added later would otherwise bring its text back into code.
- T-WORDING-001b (anywhere, automated by `npm run check:wording -- --selftest`): a planted file in `wording/` that no page spec, `frame.md` or `common.md` matches fails and names it.
  - Why: a stray file is wording nobody can find.
- T-WORDING-001c (anywhere, manual by QA): QA opens each page of the site at desktop width and at 375 pixels, copies five visible phrases from it, and finds each in the page's wording file and in no code file; the list of phrases found elsewhere is empty.
  - Why: no script can tell that a phrase was missed in an attribute or a style string.

### R-WORDING-002 A wording file is plain text that cannot break the build by a careless edit

Why: the author edits the files in a browser, with no editor that checks syntax, and an edit must never stop the site. A file with braces, quotes or tags to keep, as the code files have, brings the same risk back.

Source: the author, 2026-12-05 and 2026-12-06 (R-WORDING-001); DESIGN-4 (one place per fact). Long-prose entries are a design call, pending author confirmation: the author asked on 2026-12-07 for page words to live in editable wording files, and the Manual's about 45 paragraphs, lists, tables and 60 links cannot be edited in the plain-entry format. The implementer and the coordinator made this call; the author has given no ruling on long text or Markdown.

Milestone: M4.

Markdown is allowed only in entries marked as long prose, and raw HTML never. Every other entry stays plain text.

Design: the format is the least that holds a page's words and tells the author where each one is shown.

    # Home

    Address: `/`. Change the text under each heading. Keep the heading and any word in braces.

    ## hero-title
    <!-- Shown: the big title at the top of the page -->
    Isvara, a field guide to running a private cloud

    ## ask-button
    <!-- Shown: the button beside the Ask box -->
    Ask

- Given a wording file
- When it is read
- Then each second-level heading is the name of one entry, in lowercase letters, digits and hyphens, and the text under it, up to the next heading, is the entry's value
- And a line that is an HTML comment is for the author only and is dropped, and every entry has a comment that starts with `Shown:` and says where the entry appears, in plain words, so the author finds the entry from the page
- And the value of an entry that is not long prose is plain text: a blank line starts a new paragraph, there is no other markup, and quotes, apostrophes and accented characters are written as they are
- And a word in braces, such as `{count}`, is a placeholder that the code fills; a placeholder in a value is one that the code declares for that entry, and the check names a placeholder the code does not declare or a declared one the value lacks
- And a sentence that changes with a count or a state is one entry for each form, such as `quiz-count-one` and `quiz-count-many`, and no rule for plurals sits in a file
- And a link inside a sentence is built from entries around the link, never from markup inside a value: the words before the link, the link's own words, and the words after it are three entries; a long-prose entry is the exception (below)
- And a file may mark an entry as long prose, for text such as a manual page: its `Shown:` comment starts with `Long text.`, so the author sees it in the file
- And a long-prose value may use Markdown: paragraphs, bold, italic, code marks, links, bulleted and numbered lists, tables and fenced code; it holds no raw HTML, and the site shows it with the Markdown reader it already uses
- And a link inside long prose is written as a Markdown link, and this replaces the three-entry rule for long-prose entries only
- And an angle bracket inside a code mark or a fenced block is allowed, so a command may hold `<version>`; outside code the tag rule stands, and a tag in a long-prose entry outside code fails
- And the headings and anchor ids of a page stay in code; the words of a heading are an entry of their own
- And the first line of the file, `# <Page name>`, and the line after it are for the author and are not shown

Test scenarios:
- T-WORDING-002a (anywhere, automated by `npm run check:wording`, to write): each real file parses; a planted file with a duplicate entry name, an entry name with a capital letter, an entry with no `Shown:` comment, or a value that holds a tag fails and names the file and the entry.
  - Why: the parser is what keeps an edit from breaking the build.
- T-WORDING-002b (anywhere, automated by `npm run check:wording`, to write): a value with a placeholder that the code does not declare fails, and an entry whose declared placeholder is missing from the value fails; both name the entry.
  - Why: a deleted `{count}` would show a sentence with no number.
- T-WORDING-002c (anywhere, automated by `npm run check:wording -- --selftest`, to write): the parser accepts `<version>` in a code mark of a long-prose entry, refuses `<b>` outside a code mark, and refuses raw HTML in a long-prose entry; each failure names the file and the entry.
  - Why: code needs angle brackets, and a stray tag must still fail.
- T-WORDING-002d (anywhere, automated by `qa/text-before-after.mjs`, to write): for a page with a long-prose entry, the visible text of the built page is the same before and after the move, and every link of a long-prose entry keeps its target.
  - Why: a move must change no word and break no link.

### R-WORDING-003 A check keeps the files and the code in step

Why: a file that holds an entry no code reads shows nothing when the author edits it, and the author then thinks the site is broken. An empty entry shows an empty button.

Source: the author, 2026-12-06: "go" to a folder of wording, with a check that every string is used and none is empty; R-SITE-023 (a check keeps a rule true); DESIGN-4.

Milestone: M4.

- Given the files of `build/website/wording/` and the code that reads them
- When a pull request changes either, and `npm run check:wording` runs in CI
- Then the check fails when an entry is empty, when two entries of one file share a name, when a file has an entry that no code reads, and when code reads a name that no file holds
- And the code reads an entry by a call that names its file and its entry as plain text in the call, so the check finds each use without running the page
- And the check fails when a value holds a phrase of the workspace's flagged list or breaks a rule of the style check for text that people read (R-WS-006, R-WS-045)
- And a missing entry stops the build with the file and the name, and no entry has a default in code, so a read that fails is seen at once
- And the check lists, for each fault, the file, the entry and the line, in plain words

Test scenarios:
- T-WORDING-003a (anywhere, automated by `npm run check:wording -- --selftest`, to write): five planted copies fail, each with its own message: an empty entry, an entry that no code reads, a code read of a name no file holds, a duplicate name, a flagged phrase in a value; the real folder passes.
  - Why: a check that never failed proves nothing.
- T-WORDING-003b (anywhere, automated by `npm run build`): the build of a copy with one entry deleted fails and names the file and the entry.
  - Why: the build is the last guard if the check is skipped.

### R-WORDING-004 No wording is typed in a page that has moved, and the tests read the wording

Why: after a page moves, the next change that types a sentence into its code puts the page back where the author cannot find it. A page test that holds the sentence as typed would fail on the author's edit, and the author would see a red check for a sentence changed on purpose.

Source: the author, 2026-12-05 and 2026-12-06 (R-WORDING-001); R-SITE-023; DESIGN-4.

Milestone: M4.

- Given a page whose wording has moved to its file
- When a pull request changes the page's code and the lint runs
- Then the lint fails on a line of text, or on a text attribute (a placeholder, an accessible label, a title, an alternative text), that is typed in the code of that page instead of read from the wording
- And the list of pages whose wording has moved is kept in the check's own settings, and a page joins the list in the pull request that moves it
- And the page's list holds every code file that shows its text, shared components included (the quote box, the Continue reading card, the layout), so a sentence typed into one of them fails the lint; the lint reads text and text attributes of a page, so the text of a page's metadata, which sits in strings of an object, is read from the wording by the same rule and checked by T-WORDING-001c
- And the page tests and the journey tests take the text they expect from the wording files, so a change of a sentence by the author changes no result
- And a page test with a fixture wording folder shows that a changed entry changes the page: a fixture value of the title appears on the page, with no change of code

Test scenarios:
- T-WORDING-004a (anywhere, automated by `npm run lint`, with a planted file under `qa/`, to write): a sentence typed in the home page's component fails the lint and names the line; the moved component with the same sentence read from the wording passes.
  - Why: the lint is what stops the text from coming back.
- T-WORDING-004b (anywhere, page test, to write): the site is built with a fixture wording folder whose home title reads "Fixture title"; the home page at 1,280 and at 375 pixels shows "Fixture title" in its title.
  - Why: this proves the page reads the file, and that one edit reaches both views.
- T-WORDING-004c (anywhere, automated by a grep of `tests/` and `qa/`, to write): no page test or journey test holds a sentence that sits in a moved page's wording file; each takes it from the file.
  - Why: a test that quotes the sentence turns the author's edit into a failure.

### R-WORDING-005 The author finds the file from the page

Why: the author asked how to tell which file is which, and a folder of files is no gain if the page's file is a guess.

Source: the author, 2026-12-06: "How do I know which file is which? For example the home page is which file"; DESIGN-4.

Milestone: M4.

- Given the wording folder on GitHub
- When the author opens `build/website/wording/README.md`
- Then it holds a table of every file with the page's name and its address on the site, in the order of the site's menu, and a link to the file
- And a line says how to find an entry from a visible phrase: copy the phrase from the page and search it in the folder, and the hit names the file and the entry
- And a section Not in this folder lists what the folder leaves out, from R-WORDING-001, with where each kind of text lives
- And each page spec's Source of the content names the page's wording file, so a reader of the spec finds it, and `npm run check:site-map` fails when a page spec names none
- And the table has a row for each file, and the check fails on a file with no row and a row with no file

Test scenarios:
- T-WORDING-005a (anywhere, automated by `npm run check:wording`, to write): a planted file with no row in the table fails, a planted row with no file fails, and a page spec with no wording file named in its Source of the content fails `npm run check:site-map`.
  - Why: a table that drifts from the folder is worse than none.
- T-WORDING-005b (anywhere, manual by QA): QA takes three phrases from the live pages, finds each by the folder search on GitHub, and reaches the right file and entry from the table alone for a fourth.
  - Why: findability is the point of the folder.

### R-WORDING-006 The move goes page by page, home first, and a pull request of wording alone carries no other work

Why: the move touches about 25 screens and the pages under `app/`; one pull request for all of it cannot be reviewed, and one page at a time keeps each step small and testable. The author's edits must not wait on the move, and must not carry code with them.

Source: the author, 2026-12-06: "go"; R-WS-045; DESIGN-21 (work in the open milestone).

Milestone: M4.

- Given the files and the check of R-WORDING-001 to R-WORDING-005
- When the move is built
- Then the first pull request adds the loader, the check, the lint rule, the folder's README, `frame.md` and `common.md`, and moves the home page (desktop and phone) with its wording file
- And each later pull request moves one page, or the pages of one folder of `user-interface/`, in the order of the site's menu, adds the page to the list of R-WORDING-004, and changes no look, no layout and no behaviour
- And the text of a moved page reads the same after the move: a before and after of the page's visible text is in the pull request, with no difference but the ones the pull request names
- And the move is done when every page spec has its wording file or its row under Pages with no wording of their own, and the list of moved pages is every page
- And a page that is specified before it is built has its draft words in `design/wording-drafts/`, one file for each page in the format of R-WORDING-002, and the pull request that builds the page moves the draft, unchanged, to `build/website/wording/` with the code that reads each entry, because the check of R-WORDING-003 fails a file that no code reads; the page's row stays under Pages not yet moved until then
- And a pull request that changes only files of `build/website/wording/` needs no `Roadmap:` line (R-WS-045), and a pull request that changes a file elsewhere needs one
- And [CLAUDE-PROJECT.md](../CLAUDE-PROJECT.md) says that wording is changed in `build/website/wording/`, and that a change of the site's words is never made in a code file of a moved page

Test scenarios:
- T-WORDING-006a (anywhere, automated by a script of the build thread, `qa/text-before-after.mjs`, to write): the visible text of a moved page, read from the built page before and after the move, is the same; a planted changed word is listed with its page.
  - Why: a move that alters a sentence is a change the author did not ask for.
- T-WORDING-006b (anywhere, manual by QA): QA edits one entry of `home.md` in a branch, opens the pull request with no `Roadmap:` line, sees the check pass, opens the preview and finds the new words on the home page at 1,280 and at 375 pixels.
  - Why: this walks the author's own path from edit to preview.
- T-WORDING-006c (anywhere, automated by `npm run check:wording`, to write): the check prints the pages not yet moved, and exits 0 while a page is on that list and the move is in progress; at the end of the move the list is empty and the check fails if a page returns to it.
  - Why: the progress is visible, and the end state is held.

### R-WORDING-007 The page-brevity check holds the site to the plain-text rule

Why: the word list finds only the strings it lists, so a new wordy line of the same kind passed the build; a check that reads the kind of line keeps the pages plain after the fix.

Source: the author, 2026-12-07 ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md), section Plain text on every page); R-WS-049 in the workspace's [workspace.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/requirements/workspace.md); DESIGN-7.

Milestone: M4.

- Given the built site
- When `npm run check:page-brevity` runs on every pull request, after the page-writing check
- Then it reads each route of the site map and each route a page links to, except `/read`, `/knowledge` and `/admin`, and skips text marked as the Book's, the author's, a quote or a knowledge file, code and drawings
- And it fails with the route, the line and the rule for a title that gives a kind and a count, a line that only names its kind or equals the title above it, a sentence about the page's own layout, a sentence of more than 25 words, and a sentence of 8 words or more that stands on 3 routes or more
- And [qa/page-brevity-exceptions.json](../qa/page-brevity-exceptions.json) holds the count of each rule for each route that fails today; a count above the file fails, and a count below the file fails too, so that the pull request that fixes a page lowers the file, and the file ends empty
- And a second check, `qa/check-page-brevity-growth.mjs`, fails when the file has a route, a rule or a count that is higher than on main, so the file only shrinks
- And the filler words are the list `page_phrases` of the workspace's `flagged-phrases.yaml`, read by `check:page-taglines`

Test scenarios:
- T-WORDING-007a (anywhere, automated by the fixtures of `qa/check-page-brevity.mjs`): each planted page of T-WS-049a fails with its rule, and the plain page, a Book block, code and a sentence of exactly 25 words pass.
  - Why: each kind of line the author marked must fail, and the plain case must pass.
- T-WORDING-007b (anywhere, automated by the fixtures of `qa/check-page-brevity-growth.mjs`): a higher count, a new route and a new rule on a route each fail; a lower count, an equal count and a removed route pass.
  - Why: a file that may only shrink cannot hide a new wordy page.
