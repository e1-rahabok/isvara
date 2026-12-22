# Requirements: clean-up of isvara

The clean-up of isvara in milestone M2 of the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md), and its correction in M3.5: folders a reader can guess, and the pages the author no longer needs. Question IDs point at the author's recorded input ([round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md)); other IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md).

### R-REPO-010 A reader new to Next.js can guess every folder

Milestone: M2.

Why: the author reads the repository as a domain expert, not as a Next.js developer, and could not guess `app/`, `components/` or `app/estate/` from their names; a folder that only a framework's users can read hides the code from the person who owns it.

Source: DESIGN-6 (names a reader can guess); DESIGN-1 (Agent E2 replaces AskIO); the author's messages of 2026-11-28 in [round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md) ("I'm unable to guess what those top level folders are for"; "Why AskIO? It will be 100% gone").

- Given the repository's tree
- When a reader who knows the field but not Next.js reads a folder's name
- Then the folders are laid out as R-REPO-013 says, and each is named for what it holds
- And `app/` and `public/` keep the names Next.js requires, and [README.md](../README.md) says in one sentence each what they hold
- And no folder is named after a part the roadmap removes: AskIO goes when Agent E2 answers (DESIGN-1), so the code that answers a visitor's question is `site-logic/answering/` and its tests are `answer-tests/`, names that stay true after the change
- And inside `app/`, the addresses are grouped by the visitor's reason to come, in route groups (`(reading)`, `(asking)`, `(practice)`, `(tools)`, `(about)`) that change no address
- And the RVTools health check is served at `/health-check`, and `/estate` redirects to it with a 308, keeping the `#live=` fragment of a link the MCP server returned
- And every web address other than `/estate` and the Homelabs pages answers as before

Test scenarios:
- T-REPO-010a (anywhere, manual by QA with a fresh reader, as T-REPO-013a): every folder of the tree is guessed right, or the wrong one is renamed in the same pull request.
- T-REPO-010b (anywhere, automated by the folder check of T-REPO-013b in CI): a folder whose name holds the name of a removed part (AskIO, Homelabs) fails.
- T-REPO-010c (anywhere, automated by the build in CI): `npm run build` lists every address of the sitemap, `/health-check` among them; `npm run check-links` checks as many `/read` links as before the move.
- T-REPO-010d (anywhere, manual on the Vercel preview): `/estate#live=<a link from the MCP smoke test>` opens `/health-check` with the same report; `/tools`, `/read/part-1`, `/2am` and `/ask` answer 200.

### R-REPO-011 Homelabs is removed

Milestone: M2.

Why: the author no longer needs the Homelabs pages, and a page kept without an owner goes stale.

Source: SCOPE-9 (the site serves the four return reasons, and Homelabs serves none); the author's messages of 2026-11-28 in [round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md) ("homelabs can be removed as it's no longer required"; "if deleted, why redirect? ... Completely delete it").

- Given the site and the repository
- When a visitor opens `/homelabs` or `/homelabs/present`
- Then they get the site's page-not-found page, with status 404: the pages serve no visitor, so no other page stands in for them
- And no page, menu, sitemap entry, `llms.txt` line or file names Homelabs: its pages, its photos, its source deck and its specification are removed, and git keeps them

Test scenarios:
- T-REPO-011a (anywhere, automated by `git grep -i homelab`): it finds only this requirement, the answered Q-ISVARA-1 in [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md), the 404 line of the [site map](site-map.md), and the check in [qa/check-folder-map.mjs](../qa/check-folder-map.mjs) that refuses the name.
- T-REPO-011b (anywhere, manual on the Vercel preview): `/homelabs` and `/homelabs/present` answer 404 with the site's page-not-found page.

### R-REPO-013 The top level reads as a table of contents, and the website sits one level down

Milestone: M3.5.

Status: replaced by R-REPO-014 once the third pull request of its move plan merges. Until then it holds for the folders that have not moved, and its check, T-REPO-013b, follows each move.

Why: the author opens the repository and meets eleven folders at the top, two of them named by the framework, beside a README table of all 32 folders. A reader who must open a map to read the tree has documentation where a name would do, and the M2 check passed whatever the names were: it compared the map with the disk.

Source: DESIGN-6 (the top level as a table of contents; a map only for a name a framework fixes); DESIGN-29 (the Vercel projects build from `website/`); the author, 2026-11-30, in [round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md#the-author-as-the-tester-and-rules-kept-in-memory): "I notice you did not redesign isvara top level folder structure so it's self explanatory. It does not meet your design spec where you minimize documentation."; the author, 2026-11-28: "Design the folder properly. Maybe you need additional layer of folder hierarchy?"

- Given the repository's tree
- When a reader who knows private cloud operations, and neither Next.js nor software development, opens the repository's front page
- Then the top level holds three folders: `spec/`, the plan; `website/`, everything isvara.io is built from and tested with; and `fleet-console/`, the Fleet Console, a standalone application that the website hosts a copy of at one address
- And beside them the top level holds only files that a tool or a reader looks for there: `README.md`, `CLAUDE.md`, `CLAUDE-PROJECT.md`, `CLAUDE-ARCHITECTURE.md`, `OPEN-QUESTIONS.md`, `SECURITY.md`, `CONTRIBUTING.md`, `THIRD-PARTY-NOTICES.md` (R-WS-032), `style-baseline.yaml`, `.github/` and `.gitignore`
- And `website/` is the Next.js project, with seven folders: `app/` and `public/`, whose names Next.js fixes; `user-interface/`; `site-logic/`; `book/`, the Book's text and the indexes made from it, today's `content/`; `tests/`, today's `answer-tests/` with the test and check programs of today's `scripts/`; and `scripts/`, the programs a person or a workflow runs to make or publish something
- And the project's settings files, `DESIGN.md` and `MCP.md` sit in `website/`, beside what they describe
- And a file of today's `content/` that is no part of the Book, such as the stored sample answers and the state of the downloads, sits beside the code that reads it
- And the calculators' two workbooks sit inside `site-logic/`, beside the calculators ported from them, and the spreadsheet reader's package sits beside the health check that reads spreadsheets with it; neither is a folder of its own in `website/`
- And [README.md](../README.md) says in two sentences what the three top-level folders are and what the two fixed names hold, and has no table of folders
- And no web address changes, and every check of the repository runs from `website/` as it ran from the top level
- And the parallel site builds from `website/`: its Vercel project's Root Directory is set before the pull request merges, so the pull request's preview is the site that QA tests (R-DEPLOY-001)
- And the live project and isvara.io do not change (R-DEPLOY-004, CONSTRAINT-10 in the workspace's [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md)); this held when the step merged, before isvara.io moved to `isvara-next` on 2026-12-08
- And a change the original makes to a moved file, such as the weekly book refresh, is taken over by hand into this repository with `take-export.mjs` (R-DEPLOY-003)
- And no file in the five repositories names a path that the move removed: the rules files, the workflows, the workspace's tools and every document name the new one

Test scenarios:
- T-REPO-013a (anywhere, manual by QA with a fresh reader that is told it knows private cloud operations and neither Next.js nor software development): given the tree three levels deep and the README's two sentences, the reader writes what each folder holds and says where six things are: the Book's text, the plan, the site's addresses, the calculations behind the calculators, the tests, and the programs run by hand. Expect every top-level folder guessed right, all six answers right, and every wrong guess inside `website/` renamed in the same pull request, or, for a name Next.js fixes, answered by the README's sentence.
- T-REPO-013b (anywhere, automated by the folder check in CI, rewritten from today's [qa/check-folder-map.mjs](../qa/check-folder-map.mjs)): the top level holds exactly the three folders and the files above, and `website/` exactly its seven folders; a folder added at either level fails until this requirement names it; the README holds no table of folders.
- T-REPO-013c (anywhere, automated by CI): lint, the type check, the RVTools test, the link check with as many `/read` links as before the move, the wireframe and drawing checks, the build, the indexing check and the MCP smoke test pass from `website/`; the build lists every address of the sitemap.
- T-REPO-013d (anywhere, manual by QA in a real browser, on the pull request's preview and again at `https://isvara-next.vercel.app` after the merge): the home page, one chapter of the Book with a figure, `/tools` and one calculator, `/health-check` with the sample estate, `/2am`, `/download` and `/fleet` show what the parallel site showed before the move, and an unknown address answers 404.
- T-REPO-013e (anywhere, manual by QA, in a scratch clone): a commit on top of the original's `main` that changes one line of a book's Markdown file merges into the moved tree with no conflict, and the line arrives in `website/book/`; after the merge of the pull request, the sync workflow run on demand ends without an error.
- T-REPO-013f (anywhere, manual by QA, a search of the five repositories): no rules file, workflow, tool or document names a path the move removed.
- T-REPO-013g (anywhere, manual by QA through the Vercel connector, before and after the merge; written before isvara.io moved to `isvara-next` on 2026-12-08): the live project's Root Directory and its latest production deployment are the same before and after, and `https://isvara.io/` answers 200.

### R-REPO-014 The top level follows the order of the work

Milestone: M4.

Why: the folders of the website's development reflect professional software development in five areas, where today they show two. Today `spec/` mixes requirements, page specifications, design and the author's review lists, and no file says in what order they are read. `website/` holds code and the tests together, and `fleet-console/` sits at the top level though it is a second application.

Source: the author, 2026-12-05, in [round 8](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-8.md#the-website-folders-follow-the-order-of-professional-software-development): "Shouldn't be Requirements --> Architecture --> Design --> Build --> QA? This means 5 top level folders, not 2." and "You're the website application architect. You know the best practice of web application development. Review and improve as you deem appropriate. You have my full approval."; DESIGN-6 (the top level as a table of contents); DESIGN-29 (the Vercel projects build from one Root Directory).

- Given the repository's tree
- When a reader opens the repository's front page
- Then the top level holds five folders, in the order of the work: `requirements/`, what the site must do; `architecture/`, how it is put together; `design/`, how it looks and behaves for a visitor; `build/`, the code; `qa/`, the tests and checks that prove the build meets the requirements
- And each folder holds only what the next one reads or proves: design reads requirements and architecture, build reads all three, qa reads all four
- And `requirements/` holds the requirement files, the page specifications in `pages/`, the site map, the structure and numbering of the Book, the list of differences between the Book and Agent E2 (`book-vs-agent-e2.md`), the quote of the week and the review of the tools
- And `architecture/` holds the description of the MCP server (`MCP.md`); CLAUDE-ARCHITECTURE.md stays at the top level, because CLAUDE-PROJECT.md loads it; the system design that binds all repositories stays in the workspace, and `architecture/` links to it
- And `design/` holds `DESIGN.md`, the design directions with their drawings, the visitor experience and the wireframes
- And `build/` holds two projects: `website/`, the Next.js project and the project's Vercel Root Directory, and `your-own-vcenter/`, the standalone application that today is `fleet-console/`
- And `build/website/` keeps the files that Next.js and Vercel look for at its root (`app/`, `public/`, `middleware.ts`, `next.config.mjs`, `instrumentation-client.ts`, `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.mjs`, `vercel-firewall.json`, `.vercelignore`), and `user-interface/`, `site-logic/`, `book/`, `wording/` (the words of the pages, R-WORDING-001) and `scripts/`, so a deviation from the five areas inside `build/` is only what the framework fixes
- And `build/your-own-vcenter/` keeps its own `src/`, `build/` (its build program `build.py`), `tests/` (`smoke.py`), `data/`, `deploy/` and `vendor/`, because it is a standalone application that a reader forks and whose README tells the reader to build and test it from its own folder; `qa/` holds the tests of the website only
- And every program that reads a file outside its own folder reads it at the new depth, and a check proves it: `next.config.mjs` (the site map the MCP route traces), `registerLearnTools.ts` (the site map), `gen-quotes.mjs` and `check-quotes.mjs` (the quote file), `build-applications.mjs` (the application's build program) and `applications.ts` (the address of the application's source on GitHub); the Vercel setting "Include files outside of the Root Directory in the Build Step" stays on, because the MCP route traces the site map from `requirements/`
- And a check that the build runs (for example the export check in `npm run build`) stays in `build/website/scripts/`, because the Vercel build reads the Root Directory only
- And `qa/` holds the test and check programs, the journeys, the fixtures and the reports of QA
- And beside the five folders the top level holds only files that a tool or a reader looks for there: `README.md`, `CLAUDE.md`, `CLAUDE-PROJECT.md`, `CLAUDE-ARCHITECTURE.md`, `OPEN-QUESTIONS.md`, `SECURITY.md`, `CONTRIBUTING.md`, `THIRD-PARTY-NOTICES.md`, `style-baseline.yaml`, `.github/` and `.gitignore`
- And [README.md](../README.md) says in five lines what the five folders hold and in which order they are read, and has no table of folders
- And no web address changes, no import breaks, and every check of the repository runs as before from its new place
- And every file in the five repositories that names a path the move removed names the new path: the rules files, the workflows, the workspace's tools and every link in every document
- And the move is made in three pull requests of moves only, each with QA's report: the documents first (`spec/` to `requirements/`, `design/` and `architecture/`), the tests second (`website/tests/` to `qa/`), the website and the application third (`website/` to `build/website/` and `fleet-console/` to `build/your-own-vcenter/`)
- And before the third pull request merges, the Root Directory of the parallel site's Vercel project is set to `build/website`, so that the pull request's preview is the site that QA tests (R-DEPLOY-001)
- And the live project and isvara.io do not change (R-DEPLOY-004, CONSTRAINT-10 in the workspace's [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md)); this held when the step merged, before isvara.io moved to `isvara-next` on 2026-12-08
- And `website/public/fleet-console/`, the old copy that R-TOOL-007 removes, moves with `website/` and is not deleted by this move

Test scenarios:
- T-REPO-014a (anywhere, manual by QA with a fresh reader that is told it knows private cloud operations and neither Next.js nor software development): given the tree three levels deep and the README's five lines, the reader writes what each top-level folder holds and says where six things are: what a page must do, the colours and wireframes, the Next.js pages, the calculations behind the calculators, the tests, and the programs run by hand. Expect every top-level folder guessed right and all six answers right; every wrong guess renamed in the same pull request, or answered by the README when a name is fixed by Next.js.
- T-REPO-014b (anywhere, automated by `check:folders` in CI): the top level holds exactly the five folders and the files above; `build/` holds exactly `website/` and `your-own-vcenter/`; `build/website/` holds only the folders and files this requirement names; the README holds no table of folders. A folder added at any of these levels fails until this requirement names it.
- T-REPO-014c (anywhere, manual by QA): every pull request of the move passes the whole list of checks of `checks.yml` that passed on `main` before it, and QA shows the list with both results. No check is weakened, skipped or deleted.
- T-REPO-014d (anywhere, manual by QA): a script finds every Markdown link and every path in the five repositories that points into isvara and shows that none points at a path the move removed; the parallel site's preview opens the home page, one Book page, `/learn`, `/tools`, `/applications/your-own-vcenter/` and `/api/mcp`, and the same addresses open on `main` before the move.
- T-REPO-014e (anywhere, manual by QA, third pull request only): before the merge, the preview of the pull request builds with the Root Directory `build/website`, and after the merge `https://isvara-next.vercel.app` serves the same pages as before.

