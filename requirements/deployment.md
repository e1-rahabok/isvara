# Requirements: deployment of isvara.io

Where isvara's code is served, and how the rebuild reaches isvara.io. Since 2026-12-08 isvara.io is served by the Vercel project `isvara-next`, built from `main` of e1-rahabok/isvara, at the author's word; the old project `isvara` keeps `isvara.vercel.app` and `isvara-old.vercel.app`. Where a requirement below still speaks of isvara.io as built from agent-isv/isvara, it has a Status line that says what holds now. The design is DESIGN-29 in the workspace's [system design](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md), and the rule behind it is CONSTRAINT-10 in its [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md); other IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md).

### R-DEPLOY-001 The repository is served as a parallel site

Milestone: M2.

Why: the author compares the rebuilt site with isvara.io side by side before the live site changes, so the rebuild needs a stable address of its own.

Source: CONSTRAINT-10 (the live site changes only after the author's side-by-side review); DESIGN-29 (the parallel site, open without sign-in); the author's messages of 2026-11-28.

- Given the Vercel project `isvara-next` in the team Agent ISV (`agent-isv`), connected to the repository e1-rahabok/isvara
- When a commit reaches `main`
- Then it is built from `build/website/`, the project's Root Directory (R-REPO-013 in [clean-up.md](clean-up.md)), and served at `https://isvara-next.vercel.app` as the project's production deployment
- And each pull request of this repository gets a preview deployment of its own from the same project
- And anyone with the address can open it, with no sign-in, and no search engine indexes it (R-DEPLOY-002)
- And, since 2026-12-08, `isvara-next` is also the project that serves isvara.io, so a commit on `main` reaches isvara.io once it is built (Status: the domain moved on the author's word)

Test scenarios:
- T-DEPLOY-001a (anywhere, manual by Claude through the Vercel connector, or by the author): after a merge to `main`, the production deployment of `isvara-next` names that commit and is ready, and isvara.io serves that deployment.
- T-DEPLOY-001b (anywhere, automated by `curl` with no Vercel sign-in): `https://isvara-next.vercel.app/` answers 200, with the noindex header of R-DEPLOY-002.

### R-DEPLOY-002 Only isvara.io is indexed by search engines

Milestone: M2.

Status: since 2026-12-08 the production deployment of `isvara-next` is isvara.io, so the case "production deployment of a project whose production address is `isvara.io`" is that deployment. The parallel site of the bullets below is now a preview or a local server, and the scenario T-DEPLOY-002b describes the state before that date.

Why: a parallel site that is not advertised can still be found and indexed, and it would then compete with isvara.io as a copy of it.

Source: DESIGN-29 (no search engine indexes the parallel site); CONSTRAINT-10.

- Given a deployment of isvara's code
- When it is the production deployment of a project whose production address is `isvara.io`
- Then `robots.txt` allows every crawler and names the sitemap, as today
- And in every other case, the parallel site, a preview and a local server, `robots.txt` disallows every crawler and every response carries `X-Robots-Tag: noindex, nofollow`
- And the decision is read from Vercel's own variables (`VERCEL_ENV`, `VERCEL_PROJECT_PRODUCTION_URL`), so the live project needs no new setting at the switch-over, and a missing variable means not indexed

Test scenarios:
- T-DEPLOY-002a (anywhere, automated by [qa/check-indexing.mjs](../qa/check-indexing.mjs) in CI against the built site): without those variables, `robots.txt` disallows `/` and `/`, `/tools` and `/health-check` carry the noindex header; with `VERCEL_ENV=production` and `VERCEL_PROJECT_PRODUCTION_URL=isvara.io`, `robots.txt` allows `/` and no response carries it.
- T-DEPLOY-002b (anywhere, manual on the parallel site): `https://isvara-next.vercel.app/robots.txt` disallows `/`, and its home page carries the header.

### R-DEPLOY-003 The parallel site keeps its own data and takes its books from Agent E2's export

Milestone: M2.

Why: tests on the parallel site must not add to isvara.io's visit counts, question log, feedback or 2am score board, and no step on the parallel site may change what isvara.io shows.

Source: DESIGN-29 (own telemetry stores; the repository is public and not a fork); CONSTRAINT-1 (spending on the gateway).

- Given the project `isvara-next`
- Then it holds none of the live project's stores or keys: no `KV_*`, `REDIS_URL` or `BLOB_READ_WRITE_TOKEN` of the live stores, except the store link of a store write (R-DEPLOY-005), which the author kept after the last upload on 2026-12-02 (accepted risk in the workspace's secrets register), and no `ADMIN_KEY` of the live project: its admin digest opens only once the author gives it a key of its own, typed into Vercel by the author so no session sees it
- And its telemetry and 2am score board run without a store, as they do in local development, until it is given a telemetry store of its own, which holds no book file
- And it reaches the model gateway with its own project's token (Vercel OIDC), so its spending shows apart from the live site's
- And it reads the books' figures and downloads from the live Blob store's public base address (`NEXT_PUBLIC_BOOK_MEDIA_BASE`), with no write token of that store except the kept store link (R-DEPLOY-005): the new edition's figures from the `next/` prefix of that store, every download at its own name under `downloads/` (R-DEPLOY-005)
- And a link the site gives a visitor to continue on, such as the MCP server's `health_check` link, names the deployment's own address, so a link from the parallel site opens the parallel site
- And this repository is not a fork: it takes no commits of agent-isv/isvara, and a changed book export reaches it through a pull request made by `build/website/scripts/take-export.mjs`
- And the weekly book refresh workflow runs only in the repository named by its gate (`github.repository == 'agent-isv/isvara'`), which holds the live Blob store's write token. Status: the gate is unchanged after isvara.io moved to `isvara-next` on 2026-12-08, so the workflow does not run in this repository; moving the gate and the token is a separate change that no requirement sets yet

Test scenarios:
- T-DEPLOY-003a (anywhere, manual through the Vercel connector): the environment variables of `isvara-next` name no store of the live project, and its `ADMIN_KEY`, if set, was set for it.
- T-DEPLOY-003b (anywhere, automated by `npm run mcp:smoke` against the built site with `VERCEL_PROJECT_PRODUCTION_URL` set to another address): the `health_check` link starts with that address.
- T-DEPLOY-003c (anywhere, manual): the refresh workflow, listed in this repository's Actions, shows its run as skipped on demand, and no workflow of this repository reads agent-isv/isvara.

### R-DEPLOY-004 The rebuild replaces isvara.io only after the author's approval

Milestone: M7.

Status: overtaken in part. On 2026-12-08 the author released the new site as isvara.io early: the domain moved from the project `isvara` to `isvara-next`, with no change to the Git source of `isvara`. The bullets below describe the original plan of changing the Git source of `isvara`; they stay as the record of that plan. M7's side-by-side comparison and the old-address redirects are still open. Since 2026-12-22 the author reviews small changes and fixes on isvara.io itself; Build Your AI keeps the side-by-side review (workspace brief, CONSTRAINT-10).

Why: isvara.io is visible to the world, and only the author can judge that the rebuild is ready from the side-by-side comparison.

Source: CONSTRAINT-10; DESIGN-29 (the switch-over changes the live project's Git source to this repository); the author's message of 2026-11-28 ("Only when I'm satisfied, we replace the old site").

- Given the author's review of the parallel site beside isvara.io, from M7's review page, and the author's approval of the switch-over
- When the live project `isvara`'s Git source is changed from agent-isv/isvara to e1-rahabok/isvara, branch `main`
- Then the live project builds it and isvara.io serves the rebuilt site, with no change of domain or project
- And the live project's environment holds every variable the rebuilt site needs before the merge
- And the live project's Root Directory is set to `build/website/` just before the merge, so its first build of the merged `main` finds the site; isvara.io keeps serving its last deployment between the two steps
- And if isvara.io fails after the merge, Vercel's Instant Rollback returns it to the deployment before, and the merge is reverted together with the Root Directory and the removal of the variable `BOOK_EDITION_PREFIX`, which returns the site to the old figures at their old keys; the Word, PDF and archive files stay as uploaded
- And the gate of the refresh workflow changes to e1-rahabok/isvara, and the secret `BLOB_READ_WRITE_TOKEN` is set in this repository (the repositories it reads are public, so no read token), in the same step
- And no change reaches the live project's source before that approval
- And the live project's variable `BOOK_EDITION_PREFIX` is set to `next` in the same step, so the live site reads the new edition's figures from the `next/` prefix of its store (R-DEPLOY-005); the figures were uploaded before, on the author's word

Test scenarios:
- T-DEPLOY-004a (anywhere, manual on the parallel site, before the switch-over): an Instant Rollback of `isvara-next` to its deployment before, and back, each serve within a minute.
- T-DEPLOY-004b (anywhere, manual on isvara.io, after the merge): the journey tests of [journeys.md](journeys.md) pass on isvara.io, and every old address redirects as R-SITE-010 says.

### R-DEPLOY-005 The new edition's Word, PDF and archive files replace the old at their names in the one store, and its figures sit beside the old under `next/`

Milestone: M4.

Why: the author wants one copy of each Word and PDF file, read by both sites, not a second store or a second set. The figures differ: the new edition renames and moves chapters, and the live site's tools, health check, game and sample answers link to the old figure addresses, so an overwritten figure would break those links before the author has compared the two sites.

Source: the author, 2026-11-30 (asked why he must supply the PDF files: the build converts the Word files itself; chose "Keep the live site as it is" when asked whether the live isvara.io takes the new books before the switch-over; Q-ISVARA-10 in [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md)); the author, 2026-12-01, on Part 1: "Use newer file. Anyway the delta is minor" (Q-ISVARA-12); the author, 2026-12-01: "The updated books can serve the present isvara.io only. It makes no sense to have 2 copies for the PDF and Word files" and "both isvara and isvara-next can refer to the same MS Word and Excel. No issue at all"; the author's choice on 2026-12-01 of "Replace, no backup" when asked whether the new Word and PDF files replace the live site's or sit beside them; the author, 2026-12-01, once the Word files were in the store: "all you have to do is convert to PDF, using the copy already in vercel, via the vercel API" ; the author, 2026-12-01: "Use the vercel copy only." and "All the images are in Agent E2 repository, or embedded inside the MS Word files. There is no external image source." (a session may write the store through the Vercel connector and API the author named, and the files and figures come from the store and Agent E2 alone); CONSTRAINT-10; DEPENDENCY-10; DESIGN-29.

- Given the new edition's five Word files, in the copy the author gave ([book-structure.md](book-structure.md), section Books and files behind this structure), Part 1 excepted: its file is the newer one in the store
- When the Book of the parallel site is built
- Then the files are converted in this repository, from that copy, and the converted text is committed to this repository with the files' fingerprints
- And there is one store, the live Blob store, and no book store of the parallel site's own
- And the five Word files, the five PDF files, the guide-only and complete archives of the new edition, and after release 1.0 the Office zip (R-DEPLOY-007), are written at their names under `downloads/<name>`, replacing the file there, with no backup copy (the author's choice, 2026-12-01); a name that does not exist yet is written new, the Office zip (R-DEPLOY-007) among them; and the figures go under `next/book-media/<book>/<file>`, never under a key that exists
- And the files the edition does not change (the diagrams, the sample reports, the two workbooks) stay where they are, under `downloads/`
- And each of the two workbooks has one copy, the one in the store under `downloads/`, which the author uploads; this repository holds no copy of either, and no script or route reads one from disk (the author, 2026-12-12: "there should only be 1 copy actually.")
- And the site reads one variable, `BOOK_EDITION_PREFIX`, for the figures alone: unset on the live project until the switch-over, `next` on `isvara-next`; the figures are read at `<prefix>/book-media/...`, and every download, the Word, PDF and archive files included, at `downloads/...` by both sites
- And no code of the live site lists, reads or deletes under `next/`, and the upload script writes only the named Word, PDF and archive files under `downloads/` and the figures under `next/`, so no figure, diagram, report or workbook the live site reads can change; the scripts that write the store at other keys (`publish-books.mjs`, `upload-media-to-blob.mjs`, `upload-downloads-to-blob.mjs`, `build-pack.mjs`) run only in agent-isv/isvara with the live write token, which this repository never holds before the switch-over
- And the upload script writes a figure only at a key under `next/` that does not exist yet and fails on one that does, except that the mode `--figures-only` (figures under `next/book-media/` alone, no Word, PDF, archive or Office zip file read, listed or written) may add `--skip-existing`, which leaves an existing figure key as it is and writes the rest so an interrupted run can resume, and never overwrites, writes a Word, PDF, archive or Office zip file only at its own name under `downloads/` and only with the word `--replace` as well as `--yes`, lists before it writes every key it would replace with its size, and writes nothing else; it runs in the cloud, with no laptop and no token typed by the author (the author, 2026-12-01: that step "was a complete waste of my time"): a session creates a deployment of `isvara-next` that is not production and has no alias, through the Vercel connector the author named on 2026-12-01, whose build step runs the script with the project's own `BLOB_READ_WRITE_TOKEN`, a variable marked Sensitive that a build reads and no session reads; the live store is linked to `isvara-next` for this, a link that stays after the last upload, because the author kept it on 2026-12-02 (accepted risk in the workspace's secrets register), so the project holds the token from the link on; the first run is a dry run that writes nothing; the session cancels the deployment if it still runs and gives it no alias after each run, because the Vercel connector has no tool that deletes a deployment, and Vercel's own retention removes it later; the token is never printed, logged or committed, and no repository holds it (R-DEPLOY-003, R-WS-011). Because the link stands, a build of any branch of `isvara-next` can read the token; the site's own code never does, and T-DEPLOY-005m checks that no deployment made for a store write is aliased or still running. A Blob write token covers the whole store and cannot be limited to `next/`: the guarantee that no old figure, diagram, report or workbook changes rests on this script and on the author's go for each upload, which is why the script refuses a figure key that exists and refuses any key outside the named files and `next/`, and 005a compares those files before and after; until it has run, the parallel site's figures of the new edition do not open, and the build reports which are missing
- And `build-pack.mjs` owns the two archives: the upload script runs it to make them from the files of the store and writes them, and a later weekly run of `refresh-content.yml` (`build-pack.mjs --if-changed`, with the live token) rebuilds them at their names from the same files when its committed fingerprints differ, so the two archives keep their entries and each entry's content, and their sizes and checksums may differ in the zip's own headers; `pack-meta.json` is the count and size the download page shows
- And each upload waits for the author's word, the first and every later one
- And the Part 1 Word file of the edition is the file in the store, saved 2026-11-30 (revision 35), not the older copy of the project files folder (revision 33): the author, 2026-12-01, "Use newer file. Anyway the delta is minor"; a step of this repository converts it again, as M4's first step did: the build thread fetches the file from the store's public address, runs agent-e2's converter on it, commits the converted text to agent-e2 and takes that export into this repository with `take-export.mjs` at the new commit named in `export-pin.json`, then runs `npm run reindex` and refreshes `books-version.json`; this repository does not wait for the weekly route, whose pull request in agent-isv/isvara stays unmerged before the switch-over; the author copies that Part 1 file into the project files folder `book` and into the local `Books/` before any upload
- And the upload script never replaces a Word file with an older one: the dry run prints each Word file's saved date and revision beside those of the file in the store, and the script stops on a file whose saved date is older than the store's unless the author adds `--allow-older`
- And after the Word files are in the store, two weekly steps pick them up: agent-e2's `refresh-books.yml` converts the changed Word files and opens a pull request in agent-e2, and, once that is merged, isvara's `refresh-content.yml` (run only in agent-isv/isvara) takes agent-e2's export and opens a pull request in agent-isv/isvara with the new edition's text; that second pull request is not merged before the switch-over, because a merge redeploys isvara.io with text and figure links that do not match, and the author sees it listed on M4's review page
- And a script in this repository converts each Word file to a PDF with LibreOffice in headless mode, and the download pages of both sites offer those PDF files from `downloads/`; the author supplies no PDF file
- And the script fails when a part's PDF has a page count more than 5% away from the page count the Word file records, or has fewer images than the Word file holds media files
- And the script fails when a part's cover is clipped: on page 1, the box of every image and of every line of text must lie inside the page's box; the build fixes a clipped cover with fonts or a cover setting in the conversion, and never edits the author's Word file
- And when the converted PDF loses layout against the Word file (fonts, figures, tables, the cover), the build thread reports each specific loss to the author, with the page, and the author decides whether it is accepted
- And at the switch-over (R-DEPLOY-004) the live project's `BOOK_EDITION_PREFIX` is set to `next`, so the live site reads the new figures; the old figures stay at their old keys until the author asks for their deletion

Design choice: one store, one copy of each Word, PDF and archive file at its name, and a prefix only for the figures. Rejected: a second store for the parallel site (two copies of each Word and PDF file, and a price to read first; the author, 2026-12-01); a `next/` copy of the Word and PDF files (a second copy, which the author refused on 2026-12-01 and again by choosing to replace); overwriting the figures now (the live site's links to the old figures would break); a backup copy of the replaced files (offered to the author, who chose none); the figures inside the repository (about 110 MB of pictures would travel into the live repository at the switch-over and stay in its history). The cost: the replaced Word and PDF files cannot be restored from the store, so the author keeps the old files on the laptop if wanted, and isvara.io's download page serves the new files from the first upload.

Open risk: `build/website/scripts/build-pack.mjs` lists the prefix `downloads/` and `build/website/scripts/upload-media-to-blob.mjs` writes with overwrite allowed. Neither reaches `next/`, because a prefix match on `downloads/` does not match `next/book-media/`; the build must keep it so, and T-DEPLOY-005a proves it for the figures.

Test scenarios:
- T-DEPLOY-005n (anywhere, automated by a check of the repository's files, to write): no `.xlsx` file is committed under `build/website/`, and no script or route names `site-logic/calculators/workbooks`.
- T-DEPLOY-005a (anywhere, automated by `curl` with no sign-in, before the first upload and after it): each old figure address, each diagram, sample report and workbook, answers as it did before, with the same size and the same entity tag, and the live site's latest production deployment is unchanged; each of the five Word files and five PDF files answers after the upload with the size of the file the author uploaded, and each of the two archives lists the same entries, each with the same SHA-256, as the archive the upload wrote, so a rebuild by the weekly run passes. The five Word file addresses answer "not found" before (Q-ISVARA-10), and the test records that and the sizes and tags of the rest before the first upload.
- T-DEPLOY-005b (anywhere, manual on the parallel site, after the author's first upload): a page of Part 3 that the new edition adds, MS Windows, opens with its figures, and each figure's address starts with the store's base address and `next/book-media/`, and the download page of `isvara-next` offers the five Word and five PDF files at `downloads/`; the live isvara.io's download page, opened on its own address, offers the same files after the first upload, and its Book pages and figures are unchanged (the effect the author chose on 2026-12-01).
- T-DEPLOY-005c (anywhere, manual through the Vercel connector): `isvara-next` has `BOOK_EDITION_PREFIX` set to `next`, and names no book store of its own; the write token of the live store is not checked, because the author kept it on 2026-12-02; the live project's `BOOK_EDITION_PREFIX` is unset before the switch-over, and that word, unset, is the one this file uses for the live project.
- T-DEPLOY-005d (anywhere, automated in the conversion script, would fail if a part's PDF dropped its figures or pages): for each of the five Word files, the PDF's page count is within 5% of the count in the Word file's `docProps/app.xml`, and the PDF holds at least as many images as the Word file's `word/media` folder holds media files.
- T-DEPLOY-005e (anywhere, manual on the five PDF files, after the build): the build thread opens the cover and one page with a table, one with a figure and one with a code block of each part, compares them with the Word file, and lists each loss; a loss that is listed and not decided by the author fails the build.
- T-DEPLOY-005f (anywhere, automated in the conversion script, would fail on the clipped cover found on 2026-11-30 in the Executive Summary's test PDF, where the cover picture ran past the page's right and bottom edges): for each of the five PDF files, every image box and text box on page 1 lies inside the page box; a fixture PDF with a picture wider than its page makes the check fail.
- T-DEPLOY-005g (anywhere, automated by a unit test of the upload script with a fake store): with `--figures-only` the script refuses any named file and writes no file outside `next/book-media/`, and with `--figures-only --skip-existing` an existing figure key keeps its bytes while a new key is written; a figure key under `next/` that exists makes the script fail without writing; a key that is neither a figure under `next/` nor one of the named Word, PDF and archive files under `downloads/` makes it fail without writing; a named file that exists is replaced only with `--yes` and `--replace`; the dry run, with neither flag, writes nothing and lists every key it would replace or write with its size, the Office zip among the named files; a new key is written.
- T-DEPLOY-005m (anywhere, manual through the Vercel connector, after the last upload of the edition): the author kept the token and the link on 2026-12-02, so only this part applies: no deployment made for the store write is aliased or still running; and a search of the site's code for the token's name finds no read outside the upload script.
- T-DEPLOY-005l (anywhere, automated by a unit test of the upload script with a fake store, to write; would fail if a session printed or logged the token): the test sets the token variable to a planted value, runs the script once with a failing write and once with a passing one, and collects standard output, standard error and every file the script wrote; none holds the planted value or any 8-character piece of it, and the variable is unset in the environment the script leaves for the next command; the planted value is also searched in the pull request's tracked files by the secret check of R-WS-011.
- T-DEPLOY-005j (anywhere, automated by a unit test of the upload script with a fake store, to write): a Word file saved before the store's file of the same name makes the script stop with both dates named and write nothing; the same file with `--allow-older` is written; a file saved after the store's, or equal, is written with `--replace`. This would have stopped the replacement of Part 1's revision 35 by revision 33.
- T-DEPLOY-005k (anywhere, automated by the page-text check of R-CONTENT-002 on `main` after that step, to write): the fingerprint recorded for Part 1 in `build/website/book/books-version.json` equals that of the Word file saved 2026-11-30, and a page of Part 1 holds a sentence that only revision 35 holds, named in the pull request.
- T-DEPLOY-005h (anywhere, automated by a unit test of the address builder): with `BOOK_EDITION_PREFIX` unset, every figure and download address equals today's; with `next`, a figure address gains the prefix and no download address does, the Word, PDF and archive files included.
- T-DEPLOY-005i (anywhere, automated by `npm run check:store-writes`, which runs `qa/check-store-writes.mjs`): every script in `build/website/scripts/` and every workflow that calls the Blob store's write, delete or list functions is on one list, with the prefix it may touch; the upload script is on it for `next/` and the named files of `downloads/` alone, and the other four writers are on it as run only in agent-isv/isvara. A fixture script that writes a key outside its listed prefix, or a script on no list, fails and is named; no workflow of this repository runs a writer that is not for `next/`.

### R-DEPLOY-006 The switch keeps the production stores and sets the new keys first

Why: isvara.io today counts visits, feedback, downloads and tool use, keeps the 2am board and serves figures and downloads from stores that the project `isvara` holds; a switch that came up without them would lose the counters, the board and every figure, and a switch that came up without the new keys would fail every Ask.

Source: CONSTRAINT-10; DESIGN-29; the author, 2026-12-01 (project chat message cmsg_01X3UxyLa4XBDY98p6LoBNC4Kj1sL1NNtEWidgKyibagqk: "make sure there is no regressions"); row CAP-01, CAP-08, CAP-28, CAP-29 of the [capability parity list](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/capability-parity.md).

Milestone: M7.

- Given the Vercel project `isvara`, which serves isvara.io, and its variables `ADMIN_KEY`, `TINYFISH_API_KEY`, `NEXT_PUBLIC_BOOK_MEDIA_BASE`, `BLOB_READ_WRITE_TOKEN`, `KV_URL`, `KV_REST_API_URL`, `KV_REST_API_TOKEN`, `KV_REST_API_READ_ONLY_TOKEN` and `REDIS_URL`, and its Redis and Blob stores
- When the live project's Git source is changed to e1-rahabok/isvara
- Then the same stores stay attached and no variable is removed or renamed by the merge, except `TINYFISH_API_KEY`, which is dropped because Ask looks up no page of Broadcom's documentation (R-ASK-008); the pull request lists each variable name of the project and of this repository's `.env.example` with its use, and says for each one whether it is kept, replaced or dropped (`USE_LOCAL`, `LOCAL_BASE_URL`, `LOCAL_MODEL` and `LOCAL_CONTEXT_CHARS` serve only the local run, CAP-20)
- And each new key the rebuilt site needs (Agent E2's address and secret, the spending ceiling and the switch that closes Ask) is set in the project before the merge, and the preview of the merge shows Ask answering
- And the question log, the visit and download counters and the 2am board of the day before the merge are still read after it

Test scenarios:
- T-DEPLOY-006a (anywhere, manual by QA before the switch): the list of variable names of the project, read from the project's settings, equals the list in the pull request; no name is missing, and none is added without a use.
- T-DEPLOY-006b (anywhere, manual by the implementer on the production deployment, once, to write): before and after the switch, the 2am board of the day, the download total and the number of logged questions are read from the admin page and do not fall.

### R-DEPLOY-007 One zip holds every Microsoft Office file the site offers

Milestone: after release 1.0 (the author, 2026-12-02).

Why: a reader who wants the five Word books and the workbooks to keep or to read offline would otherwise open eight download links one by one, and one file is quicker to fetch and to pass to a colleague. The zip must hold the very files the page offers and nothing else, or a reader would keep a copy that differs from the site's, or a file the site does not show.

Source: the author, 2026-12-01: "For Microsoft Office files yes it's convenient to download as one zipped file. Include spreadsheets also"; R-DEPLOY-005 (one store, one copy of each download at its name, the prefix `next/` for figures alone); CONSTRAINT-10; DEPENDENCY-10; DESIGN-29; CAP-11 (each served download is counted). Applications are not shipped as a zip: the author decided that administrators fork the repository (M9), so this zip holds documents and workbooks only.

- Given the download page of the parallel site, which offers each Word book, each PDF file and each workbook one by one (R-DEPLOY-005, R-SITE-005)
- When the zip is built and offered
- Then the page offers one more item beside them, "Office files", one file named `Isvara Office Files.zip`, with its size, its date and its SHA-256 checksum written beside the link
- And the zip holds exactly eight files, and the list is one committed file, `build/website/site-logic/common/office-files.json`, that names each file, its folder in the zip and its fingerprint: `Books/` holds the five Word files, as the author gave them ([book-structure.md](book-structure.md), section Books and files behind this structure); `Spreadsheets/` holds `Capacity Planning worksheet.xlsx` and `Cost and Price calculator.xlsx` (from `build/website/site-logic/calculators/workbooks/`) and `Capacity Planning Stage.xlsx` (from `build/website/book/notes/`, the workbook of the technical note)
- And the page's own list of workbooks names the same three, so the page and the zip name the same files; the third is linked from the Book's sections that the list of notes names (R-CONTENT-025)
- And a file that is not Word or Excel is not in the zip: the PDF files, the draw.io diagrams, the sample reports, the complete pack, the sample RVTools export that the health check generates and the Fleet Console's test export are left out, and so is any file added to the site later until the list names it
- And a script in this repository builds the zip from the list: the order of the entries is the list's order, each entry's time is fixed (1980-01-01 00:00), no extra field or comment is written and the compression is fixed, so two builds from the same files give the same bytes and the same checksum
- And the script writes the size, the file count and the checksum to `build/website/site-logic/common/office-files-meta.json`, which the page reads, so the page cannot show a number that the zip does not have
- And the zip is one new file at `downloads/Isvara Office Files.zip` of the one store, a key the live site has no link to, offered at `/api/download/office-files`, redirected to the store like the other downloads and counted in the store (CAP-11)
- And the upload follows R-DEPLOY-005 to the letter: the same upload script, run as R-DEPLOY-005 allows, a new key (the zip is a named file of that script), and only on the author's word; no zip is uploaded while this requirement is specified, and until it has been, the page names the zip as not yet available and builds no broken link
- And the size is about 117 MB: the five Word files are 116.6 MB, already compressed, and the three workbooks 1.5 MB, so the zip is the sum of the eight files within 1%, and the build fails when it grows past 150 MB, so the page's size is read before a visitor starts a 117 MB download blind

Design choice: a zip of its own, built from a committed list. Rejected: adding the Word files and workbooks to the complete pack (the pack is built by the live site's scripts from the prefix `downloads/` and holds PDF files, diagrams and reports, so a visitor who wants the Office files would fetch 56 MB more and the live scripts would read the new edition before the switch-over); a zip of everything the page offers (the PDF files duplicate the Word files and double the size); building the zip when a visitor asks (a 117 MB body is zipped inside the function's time budget and is never cached, the reason the pack is pre-built); a list taken from whatever `.docx` and `.xlsx` the repository holds (a test export or a fixture would join the zip unseen). The cost: when a Word file changes, the zip is rebuilt under a key that already exists, and the upload script refuses it; the author deletes the old zip first, on the author's word, or the edition's key carries a new name, which the author decides then.

Test scenarios:
- T-DEPLOY-007a (anywhere, automated by a unit test of the build script): the names inside the zip equal the list's eight names, in the list's order, and no other entry, no folder entry and no hidden file is there.
- T-DEPLOY-007b (anywhere, automated by the same test, would fail if the zip held a copy that differs from the page's file): each entry's bytes equal, byte for byte, the file its list line names, and the SHA-256 of that file equals the fingerprint of the list; a fixture where one file differs by one byte fails and names the file.
- T-DEPLOY-007c (anywhere, automated by the same test): a fixture folder that holds a ninth `.xlsx`, a `.pdf` and a `.drawio` makes none of them join the zip; a list line whose file is missing fails the build and names it.
- T-DEPLOY-007d (anywhere, automated by the same test): two builds from the same files give the same bytes; the size and the checksum in `office-files-meta.json` equal the built zip's; a zip over 150 MB fails the build.
- T-DEPLOY-007e (anywhere, automated by a unit test of the page's list): the workbooks named on the download page equal the three the list names, and a page that names a fourth, or the zip's list a fourth that the page lacks, fails and names it.
- T-DEPLOY-007f (anywhere, automated by `npm run check:store-writes`, extended, and by T-DEPLOY-005g): the zip's key is `downloads/Isvara Office Files.zip`, a named file of the upload script; a key outside the named files and `next/` fails without writing.
- T-DEPLOY-007g (anywhere, automated by `curl` with no sign-in, after the author's first upload, to write): `/api/download/office-files` answers 307 to `downloads/Isvara Office Files.zip` on the parallel site, the file fetched has the size and the SHA-256 that the page shows, each of its eight entries equals the same file fetched from the page's own address, and the count of that download rises by one. Before the upload the page shows the zip as not yet available and the address answers 404, not a redirect to a missing file.
- T-DEPLOY-007h (anywhere, manual by QA on the parallel site, after the first upload, would fail if the zip served a reader no better than eight links): QA downloads the zip from the page in a real browser, extracts it with the operating system's own tool, and opens one Word book and one workbook from it in Word and Excel (or LibreOffice) with no repair prompt; the page shows the size, the date and the checksum, and the checksum of the downloaded file equals it.
