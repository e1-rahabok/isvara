# CLAUDE-PROJECT.md

Rules, tools and paths of isvara, the repository of isvara.io. Loaded with [CLAUDE.md](CLAUDE.md), which holds the method. This repository is one of several; work across them follows the workspace's [CLAUDE-PROJECT.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/CLAUDE-PROJECT.md).

## Files of the method

- Roadmap, open questions and the specification that binds several repositories: the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md), [OPEN-QUESTIONS.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/OPEN-QUESTIONS.md), [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md) (goals, scope, constraints, risks) and [system design](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md) (contracts and design choices).
- No hook runs here. Before acting, read the open milestone in the workspace's ROADMAP.md: the first heading that ends with neither ": done" nor ": in review" (R-WS-022 in the workspace's [workspace.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/requirements/workspace.md)). A milestone in review waits for the author, and the next may open on the author's word.
- Every pull request description holds `Roadmap: M<n>, <the start of its line in the workspace's ROADMAP.md>` or `Roadmap: none, <reason>` (R-WS-023 in the same file).
- Requirements of this repository: [`spec/requirements/`](spec/requirements) (DESIGN-4); designs in [`spec/`](spec). Each requirement belongs to the workspace milestone that ROADMAP.md names.
- Questions inside this repository: [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md), IDs Q-ISVARA-n (DESIGN-23).
- Spending on Vercel AI Gateway: the workspace's [CLAUDE-PROJECT.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/CLAUDE-PROJECT.md), section Spending (CONSTRAINT-1). A paid step under US$10 starts without asking once its need is named; a paid step of US$10 or more waits for the author's go.
- Before each commit: run and pass `npm run lint`, `npm run typecheck` and `npm run build`, from `website/` (section Commands).
- On every pull request: [.github/workflows/checks.yml](.github/workflows/checks.yml) runs, in `website/`, `npm run lint`, `typecheck`, `test:rvtools`, `check-links`, `check:page-sources`, `test:page-text`, `test:search`, `test:page-frame`, `check:store-writes`, `check:folders`, `check:site-map`, `check:wireframes`, `check:fonts`, `test:offline-build` and `build`, then `check:indexing`, `check:seo`, `mcp:smoke` and the page tests against the built site; also `test:limits` and `check:concept`.

## What this is

Isvara: a Next.js (App Router) site over the Book on running a private cloud (VMware Cloud Foundation / vSphere), Private Cloud Management, 5th edition: an Executive Summary and Parts 1 to 4. It is being rebuilt on Agent E2 (DESIGN-3, DESIGN-37 in the workspace's system design). The parallel site `isvara-next` shows the rebuild; the live isvara.io keeps today's code until the switch-over (M7).

- The Book is the author's Word book converted by Agent E2 (R-CONTENT-002, R-CONTENT-003). Its pages hold the author's words. No page is written by a model.
- The author's technical notes are pages of the Book (R-CONTENT-025). Never edit a note.
- Search, the glossary, the misreadings, the metric names and every number come from Agent E2's export at the pinned commit, never from a copy kept here (R-CONTENT-001, R-CONTENT-013, R-CONTENT-017). A number that differs between the Book and the export is listed for the author (R-CONTENT-004).
- Search is a local keyword scan with a time-limited regular-expression mode. A vector store or retrieval service needs a requirement that names it first.
- Ask is Agent E2's, reached through the Ask requirements (ask.md): the Ask screen sends a question as a job and reads its stages and sources. The guard stands before Agent E2: the pre-scan, the spotlight fence and one small model call. The loop guard cuts an answer that repeats itself, here and in the MCP tool. The old design, the whole Book stuffed into the model's context, is retired (SCOPE-8), and stays in the code until M5 replaces it: the sections below that name the old assistant, Gemini, `prompt.ts` or `systemPrompt()` describe that old design as it runs today, and go when M5's build removes it (R-ASK-001).
- Redis and Vercel Blob hold telemetry, the 2am score board, figures and downloads. A new store needs a requirement that names it first.
- The rules that hold on every page: the SEO bounds, navigation by real links, no sideways scroll at 375 pixels, each page names its edition and its download.

Releases and milestones are set for all repositories in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md), which plans isvara.io's rebuild on Agent E2 ([agent-e2](https://github.com/e1-rahabok/agent-e2)). Contracts with the other repositories: [contracts](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md#contracts).

## Commands

```bash
cd website               # every npm command runs from website/, where package.json is
npm install
cp .env.example .env     # set AI_GATEWAY_API_KEY (Vercel dashboard > AI Gateway)
npm run dev              # http://localhost:3000
npm run build            # next build
npm run lint             # eslint . (eslint.config.mjs: Next's core-web-vitals + TypeScript rules; clean, keep it so)
npm run typecheck        # tsc --noEmit — fast type gate, no full build needed
npm run eval             # send the 20 eval queries to a RUNNING dev server, check for citations
npm run eval:injection   # prompt-injection regression battery, also against a RUNNING dev server
npm run mcp:smoke        # MCP handshake test against /api/mcp (runs without an AI key); production:
                         #   MCP_URL=https://isvara.io/api/mcp (it ignores BASE_URL and falls back to localhost)
npm run reindex          # regenerate the four website/book/*.json indexes after book Markdown changes
npm run check-links      # gate: every hardcoded /read/... link in code resolves against the indexes
npm run check:indexing   # only isvara.io is indexed (R-DEPLOY-002); BASE_URL=... also checks a running site
npm run test:rvtools     # RVTools health-check engine: parse .xlsx/.xls/.csv exports, analyse, downloads (no server needed)
npm run publish-books    # upload new Books/*.docx to Blob downloads/; agent-e2's weekly refresh converts them
```

There is no unit-test framework. `npm run test:rvtools` is a standalone regression script for the
RVTools engine (it transpiles `website/site-logic/health-check` with TypeScript's API, writes RVTools-shaped exports in
every accepted format and asserts what comes back). The other automated checks are the two eval
batteries, both of which need the dev server up and accept `BASE_URL=https://...` to target another host:
- `npm run eval` (`website/tests/run.mjs` + `website/tests/queries.json`) asserts a **positive**: every answer
  carries a resolving `/read/...` citation link.
- `npm run eval:injection` (`website/tests/injection.mjs` + `website/tests/injection.json`) asserts **negatives**:
  planted canaries/behaviours must not appear, the numbered rules must not be disclosed, mixed
  messages still answer the genuine question, and legitimate one-off formatting requests are still
  honoured (no over-blocking). Exit 1 on any violation — treat it as a gate for prompt/guard changes.

To run a single query, edit the relevant JSON or call the route directly with `curl`/`fetch` (see
`website/tests/run.mjs` for the request shape). To run end-to-end **without a Gateway key**, use Ollama:
`USE_LOCAL=1 LOCAL_CONTEXT_CHARS=200000 npm run dev` switches `website/site-logic/answering/model.ts` to a local
OpenAI-compatible endpoint (`http://localhost:11434/v1`; see README for details).

## Architecture

One grounded agent (served via the web chat endpoint and a thin MCP adapter), three reading
surfaces, everything grounded in the books.

- **`website/app/api/chat/route.ts`** — the main backend logic. Runs on the **Node runtime** (it reads
  book Markdown from disk via `fs`). Uses `streamText` (Vercel AI SDK v6) and returns a UI
  message stream. A short tool loop is bounded by `stopWhen: stepCountIs(4)`. `maxDuration` is
  300s via the in-segment export (there is no `vercel.json`; it was removed as redundant). Before the model is called the route: (1) serves the four
  "Try asking" sample questions from a **pre-generated answer cache** (`website/site-logic/answering/sampleAnswers.ts` +
  `website/site-logic/answering/sample-answers.json`, regenerated with `node website/scripts/gen-sample-answers.mjs` against a
  running server — no LLM cost, logged as model `cache`); (2) runs the **injection pre-scan** and
  wraps the last user turn in the **spotlight fence** (see Prompt-injection defence below); and
  (3) **logs every question** best-effort (see Telemetry) — logging must never affect the response.
  On the way OUT, every text delta feeds the **loop guard** (`website/site-logic/answering/loopGuard.ts`): Gemini can rarely
  fall into a repetition death-spiral on long answers (Flash-Lite ran to ~500k tokens; Flash itself
  did it once on 2026-08-27, streaming one word to the 4096-token cap — `frequencyPenalty` did not
  prevent it). The guard is a pure detector (≥25 identical consecutive words, or one ≤200-char
  phrase repeated verbatim ≥8 times at the stream tail — thresholds verified never to trip on the
  sample answers or the book corpus); on a trip the route aborts the upstream generation, appends a
  short "the model began repeating itself, please re-ask" notice, closes the stream cleanly, and
  logs the outcome as `loop-<reason>`. The MCP `ask_isvara` tool applies the same detector post-hoc
  via `cutDegenerate`.
- **`website/site-logic/book-reading/books.ts`** — `loadBooksContext()` reads every Markdown file named in `book/books.json`, strips images and
  Word TOC links, concatenates them, and **caches the result for the server instance**. This
  cache plus a stable system-prompt prefix is what makes the model provider's implicit context
  caching hit.
- **`website/site-logic/answering/prompt.ts`** — `systemPrompt()` assembles the guardrail layer. **Order is load-bearing:**
  fixed instructions → full books → valid-section list form a STABLE prefix so the provider can
  cache it across requests. Do not reorder or interpolate per-request values into the prefix
  (the `currentlyReading` hint is the only variant and is **appended after** the section list, so
  the whole book corpus stays a byte-identical prefix and actually cache-hits).
- **`website/site-logic/answering/model.ts`** — model routing. Models are plain `provider/model` strings billed pass-through
  via the AI Gateway, so switching is one line. `pickModel(question)` grades each question and
  routes: sturdy `google/gemini-2.5-flash` (`MODEL_PRIMARY`, the default) for long/complex answers,
  cheap `google/gemini-2.5-flash-lite` (`MODEL_LITE`) for clearly-short ones (definitions, exact
  lookups, a single measured-value score). It's a conservative string heuristic (no extra model
  call, no latency) that **defaults to Flash**, so a misgrade only costs a little more and never
  reintroduces the Flash-Lite repetition loop. The chosen model is logged per question. `GENERATION`
  keeps `frequencyPenalty` + a `maxOutputTokens` cap as backstops. `MODEL_ESCALATION` (Sonnet) is
  defined but **not wired in**.
- **`website/site-logic/book-reading/chapterIndex.ts` + the four generated `book/*.json` indexes** — the h1–h3 section
  index (`chapter-index.json`), the **page manifest** (`book-pages.json`), and two **slim
  client-safe projections**: `jump-index.json` (via `website/site-logic/book-reading/jumpIndex.ts`, for the ⌘K palette's
  chapter titles) and `anchor-pages.json` (via `website/site-logic/book-reading/anchorPages.ts`, for `HashResolver`).
  `website/site-logic/book-reading/bookPages.ts` is the slim accessor over the page manifest. Client components import the
  slim modules, **never** `website/site-logic/book-reading/chapterIndex.ts`, to keep the full index out of the browser bundle.
  The reader is **paginated**: each book splits into chapter pages (see the reader below), so every
  index entry carries a `page` slug and its href is `/read/<slug>/<page>#<anchor>`. The prompt tells
  the model to cite *only* these hrefs, so the Ask answers' citations, the guide pages, and the reader nav all
  resolve to the right chapter page.
  **Pagination is relative, not h1-based:** a book is paged at the **shallowest heading level it
  actually uses** (the Parts open with h1; the Executive Summary's chapters are h2s), sub-split one
  level below that, and recorded `level`s are **normalised so the top level is always 1**. Anything
  that pairs raw Markdown heading depth against an index `level` must normalise the same way —
  `website/site-logic/book-reading/search.ts` does, and a raw-vs-normalised mismatch there silently mislabels every result for a
  book whose top level is not h1.
  **Regenerate all four with `npm run reindex`** (`website/scripts/gen-chapter-index.mjs`) whenever the book
  Markdown changes; it then runs **`website/tests/check-read-links.mjs --warn`**, which validates every
  hardcoded `/read/...` link in `website/app/`, `website/user-interface/`, `website/site-logic/`, `tests/` and `website/site-logic/answering/sample-answers.json`
  against the fresh indexes. Run **`npm run check-links`** for the same check as a hard gate (exit 1).
  This exists because a refresh rots links **silently**: either into a 404 (a page slug disappears)
  or, worse, a 200 that scrolls nowhere (the page survives, the anchor does not). Both shipped
  before. Note also that a stale index can *mask* a broken one — `/read/part-4/super-metrics` kept
  working off a stale manifest for weeks after its heading was gone, then 404ed the moment the index
  was honestly regenerated. It uses **github-slugger** (the lib `rehype-slug` uses) and — because
  `rehype-slug` dedupes ids **per rendered page** — it **resets the slugger at each page boundary**
  so anchors match the sliced page exactly (a book-level slugger keeps page url-slugs unique).
  Don't hand-edit any of the four JSONs.
- **`website/site-logic/answering/tools.ts`** — the `computeOpsScore` tool: the book's signature four-band 0–100
  operations score. The scoring math lives **only** in **`website/site-logic/calculators/opsScore.ts`** (pure, client-safe):
  `website/site-logic/answering/tools.ts` wraps it as the agent tool and `website/app/(tools)/tools/ops-score` renders the same function as
  the interactive dial, so there is exactly one curve (the old duplicated `ScoreWidget` mirror stays
  removed). The Ask screen (`website/user-interface/screens/Ask.tsx`) renders a
  `tool-computeOpsScore` result as the ops-score pill. It is
  **on** (was briefly gated off on Flash-Lite, which restated its whole answer after a tool
  round-trip; Gemini 2.5 Flash handles round-trips cleanly). Prompt rule 6 confines the call to a
  real measured value, so the score pill renders for "my CPU ready is 5%" but not for conceptual
  questions.

### Frontend — the Signal design (all chat hits `/api/chat`)

The whole UI is the **"Isvara Signal v3"** design (Claude Design; source in
`Isvara.io UI redesign directions/`, git-ignored), wired to the real backend. It was built at
`/prototype` and promoted to the root URLs; `next.config.mjs` **308-redirects `/prototype/*`** to
the same path without the prefix.

- **`website/app/layout.tsx`** loads IBM Plex Sans/Mono (Serif only for the 2am story copy, not preloaded),
  sets the site metadata + WebSite/Organization JSON-LD, the no-flash theme script, and wraps every
  route in `ThemeProvider → AgentProvider → <div class="sig"> → SignalShell`.
- **Folders:** the top level holds `spec/`, `website/` and `fleet-console/`, and `website/` holds `app/`, `public/`, `user-interface/`, `site-logic/`, `book/`, `tests/` and `scripts/`; [README.md](README.md), section Folders, says what each holds, and
  `npm run check:folders` keeps the tree true (R-REPO-013). `website/app/` holds only the addresses, grouped in
  route groups by the visitor's reason (`(reading)`, `(asking)`, `(practice)`, `(tools)`, `(about)`),
  which change no address. A new folder at either level needs a requirement that names it first.
- **`website/user-interface/`** holds the design: `frame/` (`Shell.tsx`: header with the
  nav, visits pill, theme toggle and Download; footer; the ⌘K palette; the Ask button; the
  "Powered by" overlay over `stack.tsx`; `store.tsx` (`SigProvider`/`useSig`: one state object for
  the design, which persists across routes because the shell does); `model.ts` (routes, the four
  SLIs, Parts, `TOOL_GROUPS`, the map, the sample estate, `hrefFor`); `ui.tsx`; `ThemeProvider.tsx`),
  `ask/` (`AgentProvider.tsx`, `Answer.tsx`), `screens/*` (one per route), `tools/*` (the calculators),
  `reader/*`, `health-check/*` and `styles/` (`signal.css`, `globals.css`).
- **Styling:** the design's tokens are scoped under `.sig` in **`website/user-interface/styles/signal.css`** (dark + light
  under `[data-theme=light]`); its styles are inline, so hover states are `h-*` classes with
  `!important`. `globals.css` still provides the base reset and the reader's `.prose` table/figure
  styles; the **token bridge** at the top of `signal.css` re-points the older site tokens
  (`--surface`, `--text-2`, `--font-*`, ...) inside `.sig` for the few older pieces still drawn in
  them (the troubleshooting canvas, the prose). `.sig *` is `content-box`; buttons and `.sig-site`
  blocks are `border-box`.
- **Navigation is real links.** Anything that only navigates is a `next/link` `<Link>` (with the
  `sig-btn` class, which gives it a button's defaults), never a `<button onClick={() => go(...)}>`:
  crawlers do not run the click handlers, and the first cut of the design had **no `<a href>` on
  the home, tools or map pages at all**. `go(page, focus)` / `follow(target)` in the store remain
  for navigations with a side effect (focusing the Ask composer, the palette's rows).
- **`website/user-interface/ask/AgentProvider.tsx`** — one shared `useChat` (`@ai-sdk/react` +
  `DefaultChatTransport`); the Ask screen, the palette's "Ask" row and every hand-off share the
  thread. Hand-offs land in the Ask screen's composer (`set({ draft }); go('ask', true)`) or send
  at once (`ask(text, chapter)`); an `open(seed)` from older code is bridged to the same. **Chapter
  grounding:** a chapter page registers itself with `setChapter` (`reader/ReaderSession.tsx`), it
  survives the move to `/ask` (where ⌘I, the Ask button and select-to-ask lead), and the store
  clears it on any other route.
- **Ask screen** (`screens/Ask.tsx` + `Answer.tsx`): Markdown answers with numbered `/read` cite
  chips, the ops-score pill for `tool-computeOpsScore` parts, a tool status line, copy, edit and
  resend, retry on error, new chat, the four cached sample questions, and **thumbs up/down**
  (`POST /api/feedback`, `{ q, vote }`, one vote per answer, remembered in the store).
- **⌘K palette** (`Shell.tsx`): pages, Parts, tools, questions and chapter titles (`website/site-logic/book-reading/jumpIndex`),
  plus **full-text passages** from **`website/app/api/search/route.ts`** → `website/site-logic/book-reading/search.ts` (debounced,
  from 2 characters; a local keyword scan over the h1–h3 sections, the figures, and the glossary, misreadings and metric names of the export, parsed once per server instance; the regular-expression mode runs under a one-second limit (`timedRegex.mjs`);
  no external service; results edge-cached per deployment), and an
  explicit "Ask" row. ↑/↓ across all rows, ↵ opens.
- **`website/user-interface/frame/ThemeProvider.tsx`** — dark default + light toggle, persisted to `localStorage`
  (`iops:theme`); the list in `website/site-logic/common/themes.ts` also feeds the no-flash whitelist. The four franchise
  themes that predated this design (it could not render them) were removed on 2026-10-12, with
  their CSS, images and flag; a stored value naming one simply opens dark.
- **Routes:** `/` home (hero ask box, doors to the score, the health check and the map, continue reading),
  `/ask`, `/assess` → `/result` (four readings + five practice questions → the four-band score; a
  result's share link encodes its answers in `?r=`, nothing stored; `/result` is `noindex`),
  `/health-check` (the health check, an **RVTools export**: see "The RVTools health check" below; `/estate`, its old address, 308s here), `/guide` (the **Guide page**, `screens/GuideHome.tsx`: the node map,
  `screens/GuideMap.tsx` → `GuideMapPanel`, on top, every chapter of the Executive Summary and the four Parts below it; picking a
  Part on the map lights its chapters and can scroll to them; `/map`, the map's old page, 308s here
  and `PATH.map` is `/guide#map`) + `/guide/<book>` (a Part's overview and chapter list), `/read/...`, `/tools` + `/tools/<slug>`, `/2am`, `/mcp`, `/download` and `/team`.
  The old addresses that redirect are listed in [spec/visitor-experience.md](spec/visitor-experience.md), section Site map. The desktop header holds seven items (Guide, which opens the guide and
  lights on every chapter and on the map, then Tools, Health check, Score, 2am, MCP, Team; the visits
  counter sits last, after Download) and switches to the compact one
  (search + menu) below 1300px. Unknown URLs reach `website/app/not-found.tsx`.
- **Reader (paginated).** `website/app/(reading)/read/[slug]/[page]/page.tsx` (SSG per book×page) renders **one
  chapter page** = the Markdown **slice** between page boundaries (from `book-pages.json`) through
  **`website/site-logic/book-reading/chapterMarkdown.tsx`** (`pageMarkdown` + `chapterComponents`), in the design's three columns:
  the Parts with the current Part's chapters, the article, and "On this page" (`reader/Outline.tsx`,
  scroll-spy) with the reader actions. Boundaries are every h1, plus over-threshold h1s split at
  their h2s, which keeps any page ≤ ~25k words. `reader/` also holds the figure **Lightbox**,
  **SelectToAsk** (select text → seeds Ask with the quote and the chapter), and **ReaderSession**
  (chapter grounding, and the **continue-reading** position saved via `website/site-logic/book-reading/resume.ts`, which the
  home offers through `reader/ContinueReading.tsx`; **only that link resumes**, through a one-shot
  sessionStorage request: any other way into a chapter opens it at the top or at its #section). `website/app/(reading)/read/[slug]/page.tsx` **redirects** to the
  book's first page; `website/user-interface/reader/HashResolver.tsx` forwards a stray/old `/read/<slug>#<anchor>`
  fragment to the page that actually contains it. Per-chapter metadata (title, clipped description,
  canonical) and the TechArticle + breadcrumb JSON-LD are built in the same page file.
- **SEO plumbing per route:** server `page.tsx`/`layout.tsx` files carry each route's metadata (own
  title, 25–160-char description, **own canonical**, openGraph with **`OG_IMAGE` from
  `website/site-logic/common/seo.ts`**) and its JSON-LD; the screens they render are client components. The site share
  card is generated by `website/app/opengraph-image.tsx` (fonts fetched at build, falls back to the default
  face offline); `/2am` has its own card. `website/app/sitemap.ts` lists every indexable route
  (not `/result`; `/guide` is in it with its own canonical, `/map` is not, being a redirect). `/llms.txt` (the route `website/app/llms.txt/route.ts`: the head in `website/site-logic/common/llms-head.txt`, then one line for every page of the Book) summarises
  the site for answer engines; keep the head in step when a route is added.

**The 2am game (`/2am`).** A daily incident-diagnosis game: ten fictional incidents
(`website/app/(practice)/2am/incidents.ts`), three drawn **at random on every load** ("Run it again" redraws; the
board stays per UTC day), each solved by spending "reads" on a counter board, then committing a
diagnosis and an action. The game is **`website/user-interface/screens/TwoAm.tsx`** (one client class
component, ported from the Claude Design file "Isvara 2am", `Isvara.io UI redesign 2am/`), in the
design's palette and both themes; keyframes are `s2-*`; the shift HUD is a sticky bar under the
header. Debrief citations map concept labels to real chapters (`CITE_HREF`, validated by
`check-links`); the debrief copy renders through a fixed-tag tokenizer, **not** innerHTML. Digit
keys read tiles, guarded so typing in inputs or ⌘/Ctrl chords never trigger them. Metadata lives in
`website/app/(practice)/2am/layout.tsx`, the share card in `website/app/(practice)/2am/opengraph-image.tsx`.
**The score board is real:** ending a shift POSTs `{handle, score, reads, solved}` to
`website/app/api/2am/score/route.ts` → `website/site-logic/practice/gameBoard.ts` — one Redis ZSET per UTC day (`g2:board:<day>`,
member = handle as entered, `ZADD GT` so a handle's best shift of the day ranks; keys expire after
9 days) plus a `g2:plays` counter and a capped `g2:recent` list. The response carries rank, total,
better-than %, band distribution and the top five ("live · tonight's board"). Best-effort in the
site's usual way: unconfigured/failing Redis returns `{ok:false}` and the game shows a scripted
sample board labelled as such (which is what local dev always shows). The handle is remembered in
`localStorage` (`iops:2am:handle`).

**The RVTools health check (`/health-check`).** Drop an RVTools export (the `.xlsx`, an old `.xls`, or
one or more of its per-tab `.csv` files) and every cluster is checked against the guide. The second,
optional input is a **per-VM CSV of the four contention counters** (a VCF Operations view export),
which RVTools cannot carry: dropped with the export, on its own, or added to a report already on
screen, it gives each cluster a **Contention** area scored on the Operations Score curve. The same
counters can arrive **live**: an agent reads them from VCF Operations and calls the MCP server's
`health_check` tool, whose link (`/health-check#live=...`) opens the result here (see MCP server below). **One
report** whatever came in. It downloads as a workbook (analysis + the parsed inventory + the
counters), the findings as CSV, a PDF, and an **anonymised export** (below). Files are read **in the
browser and never uploaded**. The engine is **`website/site-logic/health-check/`**, pure and testable:
- `schema.ts`: the tabs read and each field's header aliases across RVTools versions (MB/MiB,
  renamed columns; matched after normalising), tab recognition by sheet/file name ("vInfo",
  "RVTools_tabvInfo.csv") or, failing that, by header signature; `NEEDED` = the columns a check
  depends on (only those are reported missing).
- `csv.ts` (quote-aware, sniffs `,` `;` or tab: RVTools follows the machine's list separator) and
  `workbook.ts` (SheetJS, handed in by the caller; reads only the known tabs, real dates; a
  damaged/protected workbook gets a plain-English error).
- `parse.ts`: tables into a typed inventory. Numbers in either decimal convention, dates from
  cells/ISO/US/day-first, the export time from vMetaData (snapshot ages are measured from it, not
  today; several exports combined use the latest). **Per-VM tabs join to vInfo by VM UUID, then
  name + host, then name**: VM names repeat across clusters, and a name-only join mixed them (a
  regression test covers it). Every row carries its **vCenter and datacenter** (the VI SDK Server
  column, else the workbook's vMetaData Server).
- `counters.ts`: the four-counter CSV (loose header matching for VCF Operations exports,
  `looksLikeCounters` to tell it from an RVTools tab), `summarise`/`summariseByCluster` (per counter:
  depth = the guide's **average of worsts** (Part 3), the mean of the worst `DEPTH_SHARE` (5%) of VMs,
  just the worst VM in a cluster of 20 or fewer, so one outlier VM does not set a cluster's score; the
  worst VM and its reading are still named; a live link from before depth existed scores on its worst
  VM; VMs over the threshold = breadth, of how many, the worst five; the maths is
  `website/site-logic/calculators/opsScore.ts`; a counter a source lacks is NaN and not scored, never read as 0: a blank or
  "N/A" cell too; a lone comma or dot in a cell is the decimal mark, so a European 2,1 is 2.1 and
  0.125 is never thousands), and the live
  link format (`LivePayload`, `parseLive`). The analysis scores contention from these summaries, so a
  live link (summaries only) and a CSV (per-VM rows) score identically (tested).
- `analyse.ts`: 13 checks per cluster in four areas (memory, CPU, storage, configuration), plus
  the four Contention checks when the counters are loaded. **Clusters are keyed by vCenter +
  datacenter + name**: "Cluster01" in two vCenters is two clusters (it was one, merged, before), and
  the display name gains the vCenter or datacenter only when names collide; rows missing the
  datacenter (vCluster, vDatastore have none) join the cluster they agree with, and a row that agrees
  with two (the same name in two datacenters) is placed in neither. Selection, findings
  and downloads use `ClusterReport.key`, never the name. Counters join to the inventory's VMs by
  name (narrowed by cluster and host; never to a VM of another cluster when the one they name is
  not in the export), else to the cluster they name, else form a counters-only cluster. Hosts in no
  cluster ("Standalone hosts") skip the failover checks (N+1, HA) and the HA-overhead line. A cluster
  no check could score (`scored === 0`) shows no score and is left out of the estate's. d/m/y vs
  m/d/y is decided once per export (`dayFirstOf`). One RVTools export per report: several are
  dropped together, and adding another to a report is refused. **Class of service:** overcommit is graded against the cluster's class when it has one
  (Gold/Silver/Bronze CPU 1:1/2:1/4:1 per thread from the class-of-service table; memory 1/1.5/2
  from the memory SLA table), set on screen (`withClass`) or read from the name, including the
  guide's own naming convention (GLD/SLV/BRZ first); without a class, the general levels. **Every
  check is grounded in a guide passage and cites it** (verified anchors), and carries its **basis**:
  `threshold` when the guide gives the number used for red (host balloon > 10 MB at > 95% consumed;
  datastore > 90% used; snapshots past 1 day / a few days; VM size vs NUMA, 45% of threads and
  physical cores; HA and admission control off), `principle` when the guide gives only the rule and
  the band edges are Isvara's (the rule text says so). Scores use the site's four bands; a cluster
  combines its checks with the guide's progressive weightage (`WEIGHT` from
  `website/site-logic/calculators/clusterKpi.ts`, reused, not copied); the estate is VM-weighted. Things the guide frames
  as reclamation or design (powered-off VMs, small-cluster HA overhead, orphaned files) are listed
  "to review", unscored. **RVTools carries no contention counters**: without the CSV nothing is an
  Operations Score, the Contention area is hidden (`lensesIn`), and the screen offers the counters
  instead. Copy reads every RVTools figure "at export time". Don't add a check without a guide
  passage behind it.
- `report.ts` (downloads; every string cell that could start a spreadsheet formula is prefixed
  with `'`, since names come from an uploaded file), `sample.ts` (the sample estate: an
  RVTools-shaped, seeded export plus `sampleReadings()` that tell the same story, run through the
  real engine, 4 clusters / 21 hosts / 746 VMs, also downloadable as a workbook) and
  **`anonymise.ts`**: the parsed inventory written back out as an RVTools-shaped workbook with
  every VM, host, cluster, datacenter, vCenter, datastore, snapshot and disk name replaced
  consistently, and only the columns the engine reads (no IPs, annotations, folders). Dropped back
  in it scores identically (tested), so people can share a real estate to improve the engine.
**The estate's names never reach Ask.** A report on screen registers its names (`website/site-logic/health-check/names.ts`:
clusters, VMs, hosts, datastores, vCenters, datacenters, snapshots) in the chat provider's name book
(`website/site-logic/answering/aliases.ts`, browser memory only). From then on every question, the health check's own Ask
buttons and anything typed, goes out with each name swapped for a stand-in (`cluster-x01`,
`vm-x007`), so the model, the question log and the feedback votes only ever see stand-ins; the Ask
screen shows every message through `showNames`, so the reader sees their own names, in the answer
too. Generic default names ("Datacenter") and numbers are left alone. Don't send estate text to Ask
any other way.
The screen is `website/user-interface/screens/HealthCheck.tsx` (landing, reading, count-up) plus `HealthCheckReport.tsx`
(results, including the class-of-service picker and "add the counters / add the RVTools export").
Files go through `website/user-interface/health-check/readFiles.ts`, which sorts them: RVTools to a **Web Worker**
(`rvtools.worker.ts`; reading a big workbook takes seconds and would freeze the page), with a
main-thread fallback; CSVs that are not an RVTools tab but carry the four counters are parsed and
passed in as `readings`. A report with counters also gives the guide map its clusters to trace
(`clustersFromReport` in `website/user-interface/frame/model.ts`). **SheetJS is vendored** (`website/site-logic/health-check/xlsx-0.20.3.tgz`, the patched release
from cdn.sheetjs.com; the npm `xlsx@0.18.5` is abandoned with known CVEs), so `npm ci` never
depends on that CDN; it is dynamically imported, so it only loads on the health check.

### Fleet Console (`/fleet`)

**`fleet-console/`** is a separate, self-contained browser app (its own `CLAUDE.md` and backlog;
plain JS concatenated by `fleet-console/build/build.py`, no framework, by its owner's rule): a
reconstruction of the vSphere Client over RVTools exports, one vCenter per export, with a Fleet
tier above them (executive scorecard, estate map, posture, capacity runway, VCF 9 readiness,
workloads, insights matrix, plan, export register) and its own 56 general-practice rules.
**`npm run build:applications`** (`website/scripts/build-applications.mjs`) builds the hosted copy of the application Your own vCenter (`fleet-console/build/build.py --hosted`) into `website/public/applications/your-own-vcenter/`. It needs Python 3 only and reads nothing of the site (R-VCENTER-009, R-VCENTER-013). The output is committed (Vercel's build need not run Python); rebuild after any change under `fleet-console/src`. `fleet-console/dist/` is git-ignored. The old build `build:fleet` and its output `website/public/fleet-console/` are replaced; the old copy goes when R-TOOL-007 removes `/fleet`.
- **The route:** `website/app/(tools)/fleet/page.tsx` → `website/user-interface/screens/Fleet.tsx`, a full-height iframe of the
  console under the site header (no footer there, so nothing scrolls). `noindex`, not in the sitemap
  or `llms.txt`, no header item: it is reached from the health check ("Open in Fleet Console" on a
  result; "Several vCenters?" on the landing) and lights the Health check tab.
- **Isvara's checks inside it** (`fleet-console/src/isvara.js`, active only when framed by the site,
  same origin): each export the console loads is posted to the parent, which runs **the site's own
  engine** (`parseInventory` + `analyse` from `website/site-logic/health-check`) and posts back each cluster's score and
  checks (contention left out: RVTools has no counters). They become findings in their own category,
  **"From the Isvara guide"**, each citing its chapter (links open in a new tab, so the console keeps
  its exports), plus an "Isvara health check" card on every cluster and vCenter summary and a rule
  book of the checks. The console's own rules stay as general practice, and its executive scorecard
  skips the guide category (its method is its own). One engine, no copy of the maths in the console.
- **Handing over files:** the store keeps the workbooks a report was read from (`estateFiles`; the
  sample becomes a generated workbook) and passes them once (`fleetFiles`) as `File` objects through
  `postMessage`, in memory; the console opens on the Fleet overview (a file the reader adds there
  shows the export register instead). Nothing is uploaded either way, and the console still makes no network
  call that carries export data (its own rule).
- **The fleet view from VCF Operations** (the MCP server's `fleet_view`): an agent reads the estate
  from VCF Operations and sends it; **`website/site-logic/health-check/fleet.ts`** (`parseFleet`, strict, for a link or a
  file anyone can craft; `fleetExports`) turns it into RVTools-shaped tables, one export per vCenter,
  with headers both engines read, plus each VM's counters as contention readings. It reaches `/fleet`
  in the link's fragment (`#fleet=`, deflated; `readDeflatedHash` in `website/user-interface/health-check/live.ts`, the
  same caps as the live link) or as the same JSON dropped on the console (`isvara:json` to the page).
  The page posts the exports in (`isvara:exports`) and keeps their readings by file, so Isvara's
  checks in the console score contention too (shown only where counters came). The console's
  "ready" is re-asked with `isvara:hello`: on a direct visit it can load before the page listens.

### Tools (interactive instruments)

`/tools` (`website/app/(tools)/tools/page.tsx` → `screens/Tools.tsx`) is a **grouped index** along the operational
journey the site sells: **Define good** (SLA Builder, Maturity) → **Measure & operate** (Operations
Score, Cluster KPI, Super Metric Builder, Dashboard Blueprint) → **Plan & prove** (Capacity Planner,
Failover Capacity, Cost Calculator) → **Diagnose & prevent** (Advanced Troubleshooting). The groups
are `TOOL_GROUPS` in `website/user-interface/frame/model.ts`, which also feeds the index's `ItemList` +
`WebApplication` JSON-LD. **Adding a tool** means: its `TOOL_GROUPS` row, an `website/app/(tools)/tools/<slug>/`
folder (a `layout.tsx` with its metadata and a server `page.tsx` with its JSON-LD rendering the
component), the sitemap, `llms.txt`, and the "Ten instruments" count in the index's meta description
(25–160 characters; see the SEO note below).

**Layout and maths are separate.** Each calculator's data, formulas, document generators and
techdocs list live in **`website/site-logic/calculators/<name>.ts`** (pure, no React, nothing from a `'use client'`
module, so server code such as a future MCP tool can import them; shared helpers `fmt`/`esc`/
`radarSvgString` are in `website/site-logic/calculators/format.ts`). Its layout is `website/user-interface/tools/<Name>.tsx`, built
on the kit in **`website/user-interface/tools/kit.tsx`**: `ToolScreen` (breadcrumb, kicker, headline, and the
tool's headline result as the hero's `Instrument` card), `Panel`, `Columns`, `NumberRow`,
`SliderRow`, `Segmented`, `Toggle`, `StatGrid`, `OutRow`, `Verdict`, and the actions `AskButton`
(seeds the Ask composer), `CopyButton`, `PdfButton` (→ `website/user-interface/tools/report.ts`, an IBM Plex
print report opened through the browser's print dialog), `Cites` and `Docs`. Never copy a formula
into a layout.

The ten tools (nine calculators plus one map):
- **`ops-score/`** — the four-band 0–100 dial (SVG gauge, a picker for the four SLIs, one slider) over `website/site-logic/calculators/opsScore.ts`
  (see the `website/site-logic/answering/tools.ts` note above; one shared curve with the agent tool). **The curve is
  `100·(1 − value/(4·threshold))`**: the SLI threshold maps to 75 (top of green), and 0 is reached at
  4× the threshold (the book's performance-modelling example: 10 ms → 75%, 40 ms → 0%). Each band is
  one threshold wide. Do not revert this to `2·threshold`.
- **`cluster-kpi/`** — the book's cluster KPI engine: per-signal four-band scores combined with
  **progressive weightage** (green×1 / yellow×2 / orange×4 / red×8, normalised — "a single red
  weighs as much as eight greens") plus the error-packet **override** table. Depth = worst VM,
  breadth = cluster average (the book scores the average, *not* % of VMs).
- **`super-metric/`** — composes VCF Operations super-metric syntax (part-4's Super Metrics chapter):
  a function (max/avg/sum/count) over a population, a book-named metric key (`cpu|readyPct`,
  `mem|balloonPct`, …), a depth and a where-clause. Presets reproduce the book's own examples; metric
  keys the book does **not** name (co-stop, contention, disk latency) are typed via a custom field, not
  invented. Emits straight-quote, `where=($value > N)` syntax that pastes and runs.
- **`sla-builder/`** — generates an SLA document (copy-as-Markdown): tiers differ by price/overcommit/
  **nines over one shared threshold** (the book rejects per-tier thresholds); the four SLIs are 5-min
  per-VM averages.
- **`maturity/`** — 15 questions across the five **SP5** areas → radar + the Complaint→KPI→SLA stage.
  The book defines no named maturity *levels*; the three stages ARE that progression.
- **`dashboard-blueprint/`** — persona → the guide's Part 2 dashboard set (dashboards, widgets, design
  rules, alerts, reports) with a mini wireframe and copy-as-Markdown.
- **`failover-capacity/`** — vSphere HA N+1/N+2: host grid + admission-control reserve + post-failure
  headroom bars and verdict.
- **`capacity-planner/`** + **`cost-calculator/`** — faithful ports of the `website/site-logic/calculators/workbooks/*.xlsx` spreadsheets
  (reproduce cached values: 44 VMs/box, $169k budget, $758k/yr savings; re-check formulas against the
  workbooks). The cost tool omits the VKS/Kubernetes sheet.
- **`advanced-troubleshooting/`** — the odd one out: it computes nothing. It is the Advanced
  Troubleshooting conference talk ported from a Claude Design prototype as an **explorable canvas**
  — a 10200×6600 world of 15 cards wired into a tree, a camera that frames each of 25 beats, and an
  orb that rides the wires. Lives in `website/user-interface/tools/advanced-troubleshooting/`: `story.ts` (card
  geometry, `EDGES`, the beat list), `cards.tsx` (the card fronts, data-driven), `details/<id>.tsx`
  (one panel per card), `shared.tsx` (primitives), `cites.ts` (each card's `/read` link), and
  `TalkCanvas.tsx` (the engine). **Every size in the world is a world pixel copied from the design
  (body copy is 27px)** — the camera scales them, so do not "fix" them to screen-sized numbers.
  Three integration rules that are load-bearing: the canvas is **inert until clicked** (it only
  takes keys and the wheel once engaged, so the page still scrolls and the header keeps ⌘K/⌘I, and
  it never intercepts a modified chord); and the beat lives in **sessionStorage**, so a returning
  reader opens on the title rather than the finale. It keeps its own `INK`/`SEV` palettes, but every
  colour in it (those palettes and ~130 literal `rgba()`s) reads an **`--at-*` CSS variable whose
  fallback is the palette value**; `website/user-interface/styles/signal.css` defines them for both themes, so the canvas follows
  the site theme. New colours in the canvas must follow suit. Its page
  (`website/app/(tools)/tools/advanced-troubleshooting/page.tsx`) is drawn with the kit around the canvas, which sits
  in `ToolFrame` (`.sig-site`, the border-box base it was built on).

**Accuracy discipline:** every `/read/...` citation is verified to resolve against
`website/book/chapter-index.json`; every `techdocs.broadcom.com` link is fetched-and-verified and pinned to
**VCF 9.1** (`.../vcf-9-0-and-later/9-1/infrastructure-operations/...`) or **vSphere 9.0** for the HA
pages. The book's cluster thresholds live in its screenshots (not the Markdown), so the KPI simulator
scores *signals*, not raw values, and says so.

### MCP server

**`website/app/api/[transport]/route.ts`** (Vercel `mcp-handler`, Node runtime) serves a Streamable-HTTP
MCP server at **`/api/mcp`** (live: `https://isvara.io/api/mcp`; see `website/MCP.md`, and `app/(asking)/mcp/page.tsx`
for the public docs page, a top-bar nav item). It is a **thin adapter over the same backend
modules the web app uses** (books loader, system prompt, model router, `website/site-logic/calculators/opsScore.ts`) so
nothing can drift. Tools: `fleet_view(...)` (the estate from VCF Operations, opened in Fleet Console at
`/fleet`; see "Fleet Console" above), `ask_isvara(question, chapter?)` (the grounded advisor, cites `/read/...`),
`ops_score(metric, value)` (pure maths, no model cost) and **`health_check(vms, period?, source?)`**:
the health check's **live VCF Operations input** (the design's "VCF Operations · MCP, connect live
data" card on /health-check). The caller's own agent reads the four counters per VM from VCF Operations
(the 99th percentile of each VM's 5-minute averages over a month: the guide's measure, judged by the
share of intervals within the threshold, never the single worst interval, which it calls an outlier;
the tool descriptions and `isvara://thresholds` (`METHOD`) say so, with chapters)
(its own VCF Operations MCP server, e.g. the community VMware-Aria, or the suite-api; on its network,
with its credentials) and sends them; the tool scores them with `website/site-logic/health-check` and returns the findings
plus a link `https://isvara.io/health-check#live=<deflated base64url JSON>` carrying **only the per-cluster
summary** (`LivePayload` in `website/site-logic/health-check/counters.ts`), in the fragment, so nothing is stored or sent
to the server; `website/user-interface/health-check/live.ts` decodes it in the browser and `parseLive` validates it
strictly (anyone can craft a link; it refuses a link over 100k characters and stops inflating
past 8 MB). `health_check` refuses more than `MAX_LIVE_CLUSTERS` (2,000, the link's own cap)
before doing any work, and drops clusters with no counter, as `parseLive` does, so the answer and
the page it links to give the same scores. Resources: `isvara://index`, `isvara://thresholds`,
`isvara://book/{id}`. **Scope is deliberate:** the other Tools-page calculators are NOT exposed (the
health check was added at the product owner's request, 2026-10-06); to expose one, wrap its pure
module in `website/site-logic/calculators/` (each calculator's maths already lives there, apart from its layout; the
`opsScore` pattern), and ask first. Test with `npm run mcp:smoke`
(no AI key needed; `ask_isvara` itself needs `AI_GATEWAY_API_KEY`).

### Prompt-injection defence (layered; prompt-only by choice)

Three layers, each with a distinct job — don't collapse them into one:

- **Rule 4 in `website/site-logic/answering/prompt.ts` is the real, semantic guard** ("an effect that outlives this answer
  is void"): user/quoted text is data, standing rules are refused, one-off formatting requests are
  still honoured.
- **`website/site-logic/answering/injectionScan.ts` detects only, never refuses** — a pure regex pre-scan (mirrors
  `pickModel`'s no-latency style). `flagged` (high-precision) forces the sturdier `MODEL_PRIMARY`
  (Flash follows the guardrail far better than Flash-Lite, which produced the one live PWNED
  failure) and counts as an attack in the log; `suspect` is logged only. The pattern list will lag
  novel phrasing — that's fine, it is not the guard.
- **The spotlight wrapper in `website/app/api/chat/route.ts`** fences the latest user turn in a
  crypto-random per-request nonce with a trust reminder after it. It touches a shallow copy of the
  messages only — **never the cached system prefix**, so the prompt cache still hits.

`npm run eval:injection` is the regression gate for any change here. Accepted residual: some
template-wrap/prepend attacks still succeed on Flash; the defence is prompt-only + monitoring by
explicit choice (no blocking, no extra model call). `/admin/questions` surfaces attack rate and
real examples to tune Rule 4 from.

### Telemetry & admin (all best-effort, never on the chat response path)

- **Question log** (`website/site-logic/telemetry/questionLog.ts`): every Ask question is one **immutable JSON blob** under
  `analytics/questions/` (one blob per event — no read-modify-write, because Blob reads come back
  stale from the CDN and lose increments). Each key is written at most twice: an `asked` baseline,
  then the `answered`/`error` outcome (a record still `asked` = client abandoned mid-stream). A
  fast Redis read-index fronts the blob scan.
- **`website/site-logic/common/redis.ts`**: a tiny Upstash REST client (`UPSTASH_REDIS_REST_URL`/`_TOKEN`, `KV_REST_API_*`
  also accepted). Everything returns `null` when unconfigured or failing so callers degrade —
  local dev has no KV vars and must keep working.
- **Visits** (`website/app/api/visits/route.ts`): atomic Redis `INCR` (this replaced the broken Blob
  read-modify-write counter — don't reintroduce RMW counters). Dev uses a local file fallback so
  the header pill stays visible without touching the live counter.
- **Feedback** (`website/site-logic/telemetry/feedback.ts` + `website/app/api/feedback/route.ts`): thumbs up/down in Redis (atomic
  counters + a capped recent-votes list).
- **Downloads** (`website/site-logic/telemetry/downloadLog.ts`): Redis counters only — a total, a per-slug hash, a per-day
  hash and a capped recent list. `website/app/api/download/[slug]/route.ts` fires `recordDownload` from
  `after()` and ignores the result, and only for slugs it actually serves, so a 404 probe can't
  inflate the numbers and a telemetry failure can't cost anyone their download. `readDownloads()`
  returns `null` when Redis is unconfigured, which is how the admin section hides itself in dev.
- **Tool usage** (`website/site-logic/telemetry/usage.ts` + `website/site-logic/telemetry/usageLog.ts` + `website/app/api/usage/route.ts`): counts only, never
  anything from a file or a calculation. The shell (`useToolUsage`) sends `open` for a tracked page
  (`/health-check`, counted under its first key `estate` so the stored counts stay one series, `/assess`, `/2am`, every `/tools/<slug>` in `TOOL_GROUPS`) and one `use` per visit when a
  control in its `<main>` is first touched; the health check adds `rvtools`, `counters`, `sample`,
  `live` and `dl-<kind>`, the assessment `complete`, and the MCP route counts each tool call. The
  route accepts only pairs on the `USAGE_EVENTS` allowlist and counts from `after()`; Redis hashes
  `use:all` and `use:day:<date>` (kept 40 days), field `<tool>:<event>`.
- **Admin digest** (`website/app/admin/questions/page.tsx`): key-gated (`?key=ADMIN_KEY`, 404 otherwise),
  `noindex`, no nav link, not in the sitemap. Shows volume, outcomes, tool/citation rates, model
  mix, injection attempts, feedback, tool usage, and downloads (totals, by file, a 30-day sparkline, recent).
  A server component drawn in the Signal tokens; it lists the last 7 days of questions with older ones
  folded away, and the list filters (`?show=errors|abandoned|
  attacks|cache`) and grows (`?n=`) through plain links that carry the key.
  Download slugs are named from `website/site-logic/common/downloads.ts`, so renaming a file on `/download` renames it here.

### Content

`website/book/books.json` is the manifest (id, title, altitude, byline, file). A Part's `altitude`
(Concepts, Consumption, Counters, Miscellaneous) is the name the UI shows for it. Markdown
lives in `book/books/`; `website/app/api/chat/route.ts` reads it at runtime, which is why
`next.config.mjs` `outputFileTracingIncludes` ships `website/book/**` with the chat function. **If
you move or rename content, update that include or the deployed function will 500.**

Two source folders live in `website/` (user-supplied, not under `book/`; `Books/` is git-ignored):
- **`Books/`** — the original Word `.docx` of each book (incl. 50–60 MB files), **git-ignored**
  (a dev convenience). The master copies are on the author's laptop (DEPENDENCY-10 in the
  workspace's brief); the **copy the site reads is the same `.docx` in Vercel Blob** under the
  store's `downloads/` prefix. The **`/download` page** (`website/app/(about)/download/page.tsx`, listed from
  `website/site-logic/common/downloads.ts`) → `website/app/api/download/[slug]/route.ts` **307-redirects to the Blob object**
  (`${NEXT_PUBLIC_BOOK_MEDIA_BASE}/downloads/<path>`) in production, and falls back
  to streaming the local `Books/` copy in dev. When the author has a new edition, copy the
  `.docx` from the author's copy into `Books/` (keeping the exact filenames; the PDF files are converted from the Word files, R-DEPLOY-005) and run **`npm run publish-books`**
  (`website/scripts/publish-books.mjs`): it replaces them in Blob `downloads/` and triggers the refresh
  workflow via `gh` (falling back to the weekly schedule if `gh` isn't authenticated).
- **`website/site-logic/calculators/workbooks/`** — the source `.xlsx` for the two interactive calculators (below), also offered as a
  download (inside the archives they sit in a `Tools/` folder).

**Downloads (`/download`).** A page, not a header dropdown: the giveaway is four folders of files, so
the nav item routes to `website/app/(about)/download/page.tsx` (an orbit of the four folders around a single
"Download everything" button). `website/site-logic/common/downloads.ts` is the one manifest the page, its JSON-LD and the
archive all read from. Two of the four folders — **`Diagrams/` (.drawio) and `Reports/` (sample VCF
Operations PDFs) — exist ONLY in Blob**, never in the repo, so their per-file routes 404 in local dev
by design. The **complete pack** (`/api/download/pack` → `Isvara Complete Pack.zip`, ~56 MB, 17 files)
is **pre-built by `node website/scripts/build-pack.mjs`** and uploaded to Blob, for the same reason as the
guide-only zip: a body that size never CDN-caches and a request would spend its budget zipping. That
script globs whatever is under `downloads/Diagrams/` and `downloads/Reports/`, so adding a diagram to
Blob needs no code change for the pack. The **refresh workflow keeps both archives fresh**: its
downloads step runs `build-pack.mjs --if-changed`, which compares the Blob sources against the
committed `website/site-logic/common/downloads-version.json` and, on a change, rebuilds + re-uploads the pack **and**
the guide-only zip from the same fetched bytes, then writes `website/site-logic/common/pack-meta.json` (file count +
size — `website/site-logic/common/downloads.ts` reads `PACK_SIZE`/`PACK_FILES` from it, so the `/download` page copy
refreshes with the archive). `npm run refresh-downloads` runs the same check on demand.

**Markdown + image pipeline (`Books/*.docx` → Agent E2 → `book/books/*.md`).** The conversion lives in agent-e2
(DESIGN-37, R-E2-033 in agent-e2's [knowledge-export.md](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/knowledge-export.md)):
`project/tools/book_conversion.py` runs pandoc on the five `.docx`, writes `human-knowledge/books/<id>.md` and the figures,
and calls `table_headers.py` (a `<thead>` only for tables whose Word style genuinely bolds the first row; every pipe table
becomes an HTML table) and `table_alignment.py` (the cell-fidelity pass: each cell's real alignment and bold from Word, and
`--report` as the check, T-E2-033a). Their rules are written in those files and in R-E2-033; this repository keeps none of the
converter. Here, `website/scripts/take-export.mjs` copies the converted books into `website/book/books/` from Agent E2's export
at the commit `website/book/export-pin.json` names, then run `npm run reindex`. Never edit `website/book/books/*.md` by hand:
the next export overwrites it. Figures: `python3 project/tools/book_conversion.py --figures <isvara>/website/public/book-media`
in agent-e2 writes them (git-ignored here, ~108 MB), and `website/scripts/upload-media-to-blob.mjs` puts them in the store;
`NEXT_PUBLIC_BOOK_MEDIA_BASE` prefixes them in the reader.

**The `.docx` in Blob are the source**, not a local `Books/`: agent-e2's `book_refresh.py` fetches them and compares their
fingerprints with `human-knowledge/books/books-version.json` (copied here as `website/book/books-version.json`).

**Auto-refresh (weekly).** agent-e2's `refresh-books.yml` (Mondays 06:17 UTC) converts a changed book and opens a pull
request there. `.github/workflows/refresh-content.yml` (Mondays 07:17 UTC, only in agent-isv/isvara) takes Agent E2's export
at its newest commit, re-indexes, runs `check:export` and `check-links`, reports what changed
(`website/scripts/refresh-report.mjs`) and opens one pull request, which redeploys isvara.io when merged. The same run
refreshes the downloads archives via `build-pack.mjs --if-changed` (see Downloads above), so a changed PDF, spreadsheet,
diagram or report in Blob re-ships in the pack + guide zip on the next run with no manual step. Needs the repo secret
`BLOB_READ_WRITE_TOKEN`. To update a book, upload a new `.docx` to Blob `downloads/`
(`npm run publish-books`); agent-e2's refresh then converts it. Production is live at **https://isvara.io** (`metadataBase` in
`website/app/layout.tsx`).

The **reader** (`website/app/(reading)/read/[slug]/[page]/page.tsx`) renders Markdown with **`rehype-raw`** (parses the HTML
tables + `<img>`; safe — our trusted content) and a `mdComponents.img` that lazy-loads figures and
prefixes **`NEXT_PUBLIC_BOOK_MEDIA_BASE`** (empty locally → `website/public/`; set to the Vercel Blob base
URL in prod, no Markdown change). The **chat** renderer (`website/user-interface/ask/Answer.tsx`) omits `rehype-raw`, and
`website/site-logic/book-reading/books.ts` strips `<img>` so **images never enter the model context** (no token cost). `.prose
table/th/td` + `.prose img` in `globals.css` style them; tables originally didn't render because
there was no `rehype-raw`.

## Guardrails and constraints (don't break these)

- Ask is a **consultative** operations advisor (`website/site-logic/answering/prompt.ts`): it grounds in the books first and
  cites the closest section, but **may quote the books directly** and **may point to the current
  Broadcom tech docs** (`https://techdocs.broadcom.com`) when the books lag the product, making
  clear when it goes beyond the books. (The earlier "summarise, never reproduce verbatim" IP
  restriction was **lifted by the product owner**: the books are free to download from isvara.io.)
- **The guide is not Broadcom's.** It is "the Isvara private-cloud (field) guide", never "the Broadcom
  guide": not an official Broadcom or VMware publication (the product owner, 2026-10-10). Its authors
  are people (the bylines in `website/book/books.json`), so structured data names them, not Broadcom.
  Broadcom's own documentation (techdocs.broadcom.com) is still Broadcom's and is called so.
- **Both chat tools are ON** (`website/app/api/chat/route.ts`): `computeOpsScore` always, `searchTechDocs`
  whenever `TINYFISH_API_KEY` is set. They were briefly gated off on Gemini Flash-Lite, where a tool
  round-trip during a long answer made the model **restate its whole answer** (a duplicated reply);
  the current model (Gemini 2.5 Flash) handles round-trips cleanly. `searchTechDocs` must cite the
  **exact** techdocs.broadcom.com page URL from the tool's results (rule 2), never the bare homepage;
  `computeOpsScore` is confined to real measured values (rule 6).
- Answers are written in **British English** (no em dashes / double hyphens).
- **Not an official assessment.** Health checks and scores say "Isvara's reading of the guide. It is no
  official Broadcom or VMware assessment." (`NOT_OFFICIAL` in `website/site-logic/common/notOfficial.ts`; the product
  owner's request), and **only those**: not Ask's answers or the tools that do not score. On screen
  through `NotOfficial` (`website/user-interface/frame/ui.tsx`): the health check, the dial, the self-assessment and its
  result card, and the scoring calculators (`ToolScreen notOfficial`: Cluster KPI, Maturity). In the
  health check's PDF, workbook and CSV and Maturity's PDF and Markdown (`printReport` takes it as an
  optional `note`), the MCP tools `ops_score`, `health_check` and `fleet_view`, and Fleet Console's
  bottom bar (a copy in `fleet-console/src/shell.html`). A new health check or score carries it too.
- **SEO metadata bounds** (Bing Webmaster flags both): every page's meta `description` must be
  **25–160 characters** and every `<title>` **at least 15** — with the `'%s · Isvara'` template a
  one-word title like `'MCP'` or `'Tools'` lands under the floor, which is why they are `'MCP server'`
  and `'Private-cloud tools'`. Screens are client components, so each route's server `page.tsx` or
  sibling `layout.tsx` carries its metadata. **Every indexable route must set its own canonical**:
  the root layout's `alternates.canonical: '/'` is inherited by any page that omits one, which tells
  search engines the page is a duplicate of the home page (every route new in the redesign shipped
  that way at first). A page that sets `openGraph` loses the site share image unless it lists
  `OG_IMAGE` (`website/site-logic/common/seo.ts`); the root's `twitter` is the card type only, so X falls back to each
  page's own og:title/description. And navigation must be real `<Link>`s (see the Frontend section).
- There is **no auth gate** (by request). The only key-gated surface is
  `/admin/questions` (`ADMIN_KEY`).
- The injection defence is **layered and prompt-only by choice** (see the section above): Rule 4
  guards, `injectionScan` only detects/routes, the spotlight fence never touches the cached prefix.
  Run `npm run eval:injection` before changing any of the three.
- **The loop guard is the real repetition protection** (see the chat route above). Do not "simplify"
  it away in favour of `frequencyPenalty`/`maxOutputTokens`: the 2026-08-27 incident proved the
  penalty does not restrain Gemini through the Gateway, and the token cap has been seen both
  honoured and ignored. If its thresholds change, re-verify against the book Markdown and the
  sample answers (no false trips) and against the incident shapes (word runs, phrase cycles).
- Telemetry (question log, visits, feedback) is **best-effort**: a logging or Redis failure must
  never surface in a chat response, and counters must stay atomic (Redis `INCR` / one-blob-per-event,
  never Blob read-modify-write).
- **Cost:** input-dominated. `pickModel` (see `website/site-logic/answering/model.ts`) routes short/simple questions to
  Flash-Lite (~$0.03 uncached / ~$0.004 on a prefix-cache hit) and long/complex ones to Flash
  (~$0.10 / ~$0.01-0.015), so the blended per-question cost sits between the two. (Flash-Lite alone
  was cheapest but degenerated into repetition on long answers.) Remaining levers are prefix caching
  (the reason for the prompt ordering) and a one-line book-selector.
- Confirm the exact Gateway model id at https://vercel.com/ai-gateway/models if the model call
  fails; the rest of the app is unaffected by the id.

## Deploy

The deployment is DESIGN-29 in the workspace's [system design](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md) and [spec/requirements/deployment.md](spec/requirements/deployment.md):

- This repository, e1-rahabok/isvara, is public and not a fork; agent-isv/isvara is the repository isvara.io is still built from. A merge here never changes isvara.io.
- isvara.io is the Vercel project `isvara` in the team Agent ISV (`agent-isv`), built from `main` of agent-isv/isvara.
- This repository's `main` is served by the project `isvara-next` in the same team, at `https://isvara-next.vercel.app`: the parallel site, live but not advertised. Each pull request of this repository gets a preview there.
- Only isvara.io is indexed: `website/site-logic/common/deployment.mjs` reads `VERCEL_ENV` and `VERCEL_PROJECT_PRODUCTION_URL`; every other deployment sends `X-Robots-Tag: noindex, nofollow` and a `robots.txt` that disallows `/`.
- `isvara-next` holds none of the live project's stores or keys: its telemetry and 2am board run without a store, as in local development, its `ADMIN_KEY`, if the author sets one, is its own, and it reaches the AI Gateway with its own project's OIDC token. It reads figures and downloads from the live store's public base (`NEXT_PUBLIC_BOOK_MEDIA_BASE`); the live store's write token stays on the project, as the author decided on 2026-12-02 (accepted risk in the workspace's secrets register).
- `isvara-next` and its previews need no sign-in: anyone with the address can open them, and no search engine indexes them.
- The weekly book refresh runs only where its gate names: agent-isv/isvara until the switch-over, e1-rahabok/isvara from it (R-DEPLOY-003, R-DEPLOY-004). Until then a changed book export reaches this repository through `website/scripts/take-export.mjs`.
- The switch-over waits for the author's approval after a side-by-side comparison (CONSTRAINT-10, M7): the live project `isvara` is reconnected to e1-rahabok/isvara, branch `main`. Rollback: Vercel's Instant Rollback, then the Git source back to agent-isv/isvara.
- Set any hard spend cap in the AI Gateway dashboard (Vercel has no platform-level spend cap).
