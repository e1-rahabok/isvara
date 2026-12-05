# Requirements: speed of isvara.io

What keeps isvara.io fast for a visitor on a phone or a slow office network, and how each part is tested. Written from the author's decision of 2026-11-30 to write the gaps of the read-only review of the site into the specification, with security and performance in focus. Every requirement here belongs to milestone M4 in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md). IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md). The numbers are Google's published "good" limits for Core Web Vitals, measured on the mobile profile of Lighthouse, so no limit here is invented.

### R-PERF-001 Three pages stay inside the Core Web Vitals limits

Why: a page that loads late or jumps while loading is left before it is read, and search engines rank by the same three measures (GOAL-6, search position and impressions).

Source: GOAL-6; the author, 2026-11-30 (write the review's gaps into the specification; security and performance); the limits of [web.dev/vitals](https://web.dev/articles/vitals): LCP (largest contentful paint, when the main content shows) 2.5 seconds, CLS (cumulative layout shift, how far the page jumps) 0.1, INP (interaction to next paint, the delay after a click or a key) 200 milliseconds; Claude's call on the mobile profile and on three pages.

Milestone: M4.

- Given the site built and served on the runner of a pull request, and of `main`, as production serves it: over HTTP/2 and with Brotli, as Vercel serves a visitor (checked on isvara.io and isvara-next on 2026-12-05); the runner puts a front that speaks both before `next start`, which speaks HTTP/1.1 and gzip, and fails when the front does not answer with HTTP/2 and Brotli. The limits are those of Google and are not changed by this
- When Lighthouse CI loads three pages on its mobile profile, after one load of each that is not counted (the first load on a fresh runner pays for cold caches), five runs each, and takes the median: a page of the Book (`/read/part-3/cpu`), the course page `/learn/cpu`, and the learning page `/learn`; the Ask page joins the list in M5 and the home page in M7
- Then LCP is at most 2.5 seconds and CLS is at most 0.1 on each page
- And Total Blocking Time, the lab's stand-in for INP, is at most 200 milliseconds on each page
- And a pull request that breaks a limit fails its check, and the failure names the page and the measure
- And a Book page paints its text before its scripts load: the build holds the page's async scripts, and one small inline script releases them after the first frame, in their written order (`build/website/site-logic/common/deferScripts.mjs`, applied by `scripts/csp-hashes.mjs`); the lab's estimate counts a script that starts before the text's paint, and the two came within ten milliseconds of each other, which moved the Book page between 2.1 and 3.0 seconds on the runner (measured 2026-12-05; with the scripts held it measures 1.5 to 1.8 seconds locally)

Test scenarios:
- T-PERF-001a (anywhere, automated by `.github/workflows/lighthouse.yml` on the site built and served by the run): the three pages pass; the run's report is attached to the pull request.
- T-PERF-001b (anywhere, automated by a unit test of the Lighthouse assertion file against a stored report, to write): a report with LCP of 4 seconds, one with CLS of 0.3 and one with a blocking time of 600 milliseconds each fail the assertion; the report of a good run passes.
- T-PERF-001d (anywhere, automated by `qa/test-defer-scripts.mjs`): a page with async scripts has them held and released by one loader that the script policy can hash; a noModule script, a page with no async script and a second run stay as they were.
- T-PERF-001c (anywhere, journey test, to write): on the preview, type a query in the ⌘K search box and open a result; the interaction's delay, read with the browser's event timing, is at most 200 milliseconds at the 75th percentile of ten tries.

### R-PERF-002 The first load of a Book page is small, and Ask's is too from M5

Why: the visitor's first second is spent downloading and running script, and the model's answer is worth waiting for only if the page around it arrived at once.

Source: GOAL-6; PRINCIPLE-8 (the phone is invited, so its first load is small); the author, 2026-11-30; Claude's call: 170 kB of compressed script, the budget Google's guidance names for a mid-range phone on a slow connection; heavy parts load only when used.

Milestone: M4.

- Given a first visit with an empty cache
- When a Book page loads, and from M5 the Ask page
- Then the script it loads at first is at most 170 kB compressed, and the stylesheet at most 50 kB compressed
- And the Markdown answer renderer, the spreadsheet reader for attached CSV files (from M5) and the chart code load only when an answer, an attachment or a chart is on the screen
- And the size is checked by the build, which fails when a page passes its limit
- And a Book page's text is sent once: in the page's HTML, and not a second time in the data the framework adds for rebuilding the page, which on `/read/part-3/cpu` was 247 kB of 448 kB and 19 kB of 68 kB compressed (measured 2026-12-05; removing it lowered the lab's LCP by about 0.25 s); a visitor who reaches a Book page by a link inside the site gets the text from a file of the build, `/read/<book>/<page>/text`, and the page is scrolled to the `#` of its address

Test scenarios:
- T-PERF-002a (anywhere, automated by `qa/check-bundle-size.mjs` on the build output, to write): every page in the site map is under its limit; the report lists the five largest scripts of each page.
- T-PERF-002b (anywhere, automated by a unit test of the same check with a planted 400 kB script, to write): the check exits 1 and names the page and the file.
- T-PERF-002d (anywhere, automated by `qa/check-book-text-once.mjs` on the built site): the HTML of `/read/part-3/cpu` holds the text of the page once: the id of its first figure appears twice in the file (the figure's `id` and its address) and not four times.
- T-PERF-002c (anywhere, journey test, to write; its Ask part from M5): on the preview, the first load of a Book page makes no request for the spreadsheet reader; from M5, opening the Ask page makes none either, and attaching a CSV file makes one.

### R-PERF-003 Web fonts are few, small and served by isvara.io

Why: a font fetched from another site delays the first text and tells that site who reads the Book; each extra font file delays the first text again; a build that fetches a font from a third party fails whenever that host is slow, and it did on 2026-12-01.

Source: GOAL-6; DESIGN-13 (little data kept: a font host must not learn who reads); the author, 2026-11-30; the build failure on the Google Fonts fetch, 2026-12-01 (the coordinator's note and QA's report on PR 115); SIL Open Font License 1.1 terms; Claude's call on the limits: the site's design uses IBM Plex Sans and Mono, and Plex Serif only for the 2am story.

Milestone: M4.

- Given any page of the site
- When it loads its fonts
- Then they come from isvara.io's own address, as WOFF2 files with the Latin subset, and no request goes to `fonts.googleapis.com` or `fonts.gstatic.com`
- And the first load of a Book page fetches at most 4 font files, 120 kB in all
- And text shows at once in a fallback font and swaps when the font arrives (`font-display: swap`), with the fallback's size set so that the swap moves no line (R-PERF-001's CLS limit)
- And the serif font loads only on the 2am page
- And the font files are committed to the repository and read from disk, so the build makes no network request for a font and passes with the network cut
- And this holds for every place that names a font host today: the page layout, the printable report, the share-card builder (`build/website/site-logic/common/ogFont.ts`) and the Fleet Console page copy under `build/website/public/fleet-console/` (its Figtree font), until that copy is removed by R-VCENTER-013
- And each committed font folder holds the licence file of its font (IBM Plex and Figtree: SIL Open Font License 1.1), because committing the files redistributes them
- And the layout declares at most the weights that fit the limit of 4 files above
- And Plex Mono ships the 400 weight only, so mono text that asks for 500 or 600 shows the browser's synthesised bold, a choice made to stay inside the limit of 4 files because mono text is short (code, figures) and the Book's body is Sans

Test scenarios:
- T-PERF-003a (anywhere, journey test, to write): on the preview, load a Book page with the network recorded; no request leaves isvara.io's host, at most 4 font requests, 120 kB or less.
- T-PERF-003b (anywhere, journey test, to write): the same recording on a page that is not the 2am page holds no request for the serif font; the 2am page holds one.
- T-PERF-003c (anywhere, automated by the check of T-PERF-001b's fixture, to write): a stored report with a font from `fonts.gstatic.com` fails the font check.
- T-PERF-003d (anywhere, automated by the build, to write): run `npm run build` inside `unshare -n` (or a container with no network) in `build/website/`; it exits 0. A build that tries to fetch a font fails this scenario.
- T-PERF-003e (anywhere, automated by a check script in `build/website/`, to write): no file under `build/website/app`, `build/website/user-interface`, `build/website/site-logic`, `build/website/public` or `build/your-own-vcenter/` imports `next/font/google` or names `fonts.googleapis.com` or `fonts.gstatic.com`; a planted line in any of them fails the check.
- T-PERF-003f (anywhere, automated by a check script in `build/website/`, to write): every folder of committed font files holds a licence file with the text "SIL OPEN FONT LICENSE"; a folder without it fails the check.
- T-PERF-003g (anywhere, automated by the layout's own source, to write): the layout declares at most 4 font files for a Book page; a fifth declared file fails the check.
