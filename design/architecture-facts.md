# Facts of the architecture infographic

Every fact that the section "How Isvara works" of `/how-its-built` states (R-CONTENT-030), with the file that holds it. QA opens each source and marks each row true or false (T-CONTENT-030h). `npm run check:architecture` reads the same rows from `build/website/site-logic/infographics/architectureFacts.json` and fails when a source no longer holds its text (T-CONTENT-030c). The rows were read on 2026-12-06.

Sources are paths in a repository: `isvara` is this repository, `agent-e2` and `workspace` (private-cloud-workspace) are read at the commit that isvara's pins name. A row marked "gated" shows only where an answer service is connected, and a row marked "store" only where a store is connected (T-CONTENT-030i). A row for the off lines follows.

## Boxes

- **F01**: The author writes the Book in Word.
  - Source: `isvara:CLAUDE-PROJECT.md`: "the author's Word book converted by Agent E2"
- **F02**: Every Monday Agent E2's repository checks the five Word books and converts any that changed.
  - Source: `agent-e2:.github/workflows/refresh-books.yml`: cron `'17 6 * * 1'`; step "Fetch" runs `book_refresh.py`; step "Convert" runs only `if: steps.fetch.outputs.changed == 'true'`; `isvara:requirements/content.md` R-CONTENT-016, five books
- **F03**: The text is kept with the author's technical notes.
  - Source: `agent-e2:CLAUDE-PROJECT.md`: "`human-knowledge/notes/` holds the notes isvara.io shows"
- **F04**: The site shows that text as it is; no page is written by a model.
  - Source: `isvara:CLAUDE-PROJECT.md`: "Its pages hold the author's words. No page is written by a model."
- **F05**: Agent E2 keeps its knowledge as Markdown files and tables of exact values such as metric thresholds.
  - Source: `agent-e2:ARCHITECTURE.md`: "`ai-knowledge/`: Level 400 mechanisms" and "exact data in `ai-knowledge/catalog/`"; `ai-knowledge/catalog/thresholds-performance.yaml` exists
- **F06**: The site takes the glossary, misreadings, metric names, search terms and the numbers its tools use from Agent E2.
  - Source: `isvara:CLAUDE-PROJECT.md`: "Search, the glossary, the misreadings, the metric names and every number come from Agent E2's export at the pinned commit"
- **F07**: The site takes the questions of its quizzes from Agent E2.
  - Source: `isvara:.github/workflows/checks.yml`: step "The quiz questions come from the export"
- **F08**: The site keeps no second copy that it edits.
  - Source: `isvara:CLAUDE-PROJECT.md`: "never from a copy kept here"
- **F09**: Each repository holds its requirements; isvara holds one spec for every page.
  - Source: `isvara:requirements/pages/README.md`: "One short file for each page"; `agent-e2:CLAUDE-PROJECT.md`: `project/requirements`; `PCM-Adapter` and `private-cloud-manager`: `spec/requirements` in their CLAUDE-PROJECT.md
- **F10**: A separate workspace repository holds the plan, the shared design and the tutorial.
  - Source: `workspace:ROADMAP.md`; `spec/design/system.md`; `tutorial/`
- **F11**: The agent builds from these files and a separate QA session tests each change before it merges.
  - Source: `workspace:CLAUDE.md`: "Specification first, then build" and "Architect, builder and QA are separate threads"
- **F12**: The site records the exact version of Agent E2's export.
  - Source: `isvara:build/website/book/export-pin.json`: key `agent_e2_commit`
- **F13**: The site records the version of the tutorial and the concept page it was built from.
  - Source: `isvara:build/website/book/tutorial/` and `build/website/book/concept/` hold a pin file; `checks.yml` steps "The tutorial's checks against the pin" and "The overview of the whole concept against its pin"
- **F14**: A changed export arrives as a pull request.
  - Source: `isvara:requirements/deployment.md` R-DEPLOY-003: "a changed book export reaches it through a pull request made by `build/website/scripts/take-export.mjs`"
- **F15**: A check fails when a copy differs from the version recorded.
  - Source: `isvara:.github/workflows/checks.yml`: step "The export snapshot matches its schema and its pin"
- **F16**: The pages are a Next.js application with the App Router, React and TypeScript, in `build/website`.
  - Source: `isvara:build/website/package.json`: `next`, `react`; `build/website/tsconfig.json`; `build/website/app/`
- **F17**: The words of the pages that have moved sit in plain text files, one for each page, in the wording folder.
  - Source: `isvara:build/website/wording/README.md`: "one plain file for each page" and its table of files
- **F18**: Every pull request runs GitHub Actions: lint, type check, tests of the tools, source checks, a production build.
  - Source: `isvara:.github/workflows/checks.yml`: steps "Lint", "Type check", "RVTools engine regression test", "Production build"
- **F19**: The checks include that each link, quote, number and page text matches its source.
  - Source: `checks.yml` steps "Every /read link resolves", "A page holds its chapter's words", "Limits that differ from the catalog are listed"; `qa/check-quotes.mjs`
- **F20**: Journey tests walk the built site at 1,000 and 375 pixels wide.
  - Source: `isvara:.github/workflows/journeys.yml`: "at 1,000 and at 375 pixels wide"
- **F21**: A Lighthouse run on three pages.
  - Source: `isvara:.github/workflows/lighthouse.yml`: "three pages of the site"
- **F22**: A code scan by CodeQL.
  - Source: `isvara:.github/workflows/codeql.yml`
- **F23**: Vercel builds the site from the `build/website` folder and serves it; every pull request gets a preview.
  - Source: `isvara:requirements/deployment.md` R-DEPLOY-001
- **F24**: The parallel site isvara-next builds from the main branch.
  - Source: `isvara:requirements/deployment.md` R-DEPLOY-001
- **F25**: Search engines index isvara.io only.
  - Source: `isvara:requirements/deployment.md` R-DEPLOY-002
- **F26**: Each page of the Book is built from its text file at the pinned version.
  - Source: `isvara:build/website/book/books/` and `books-version.json`; `export-pin.json` lists `book/books/*.md`
- **F27**: The numbering follows the Word book.
  - Source: `isvara:requirements/content.md` R-CONTENT-028
- **F28**: Search scans the Book's text and Agent E2's terms for keywords.
  - Source: `isvara:build/website/site-logic/book-reading/search.ts` and `searchIndex.mjs`; `book/search-terms.json`
- **F29**: A regular-expression mode stops after a time limit.
  - Source: `isvara:build/website/site-logic/book-reading/timedRegex.mjs`
- **F30**: Search uses no vector store and no model.
  - Source: `isvara:CLAUDE-PROJECT.md`: "Search is a local keyword scan ... A vector store or retrieval service needs a requirement that names it first."; `app/api/search/route.ts` calls only `searchAnswer`
- **F31**: The health check reads an RVTools export in the browser and sends nothing to a server.
  - Source: `isvara:requirements/tools.md` R-TOOL-008: "reads the files in the browser and uploads nothing"
- **F32**: The TCO calculator has no file upload.
  - Source: `isvara:requirements/tools.md` R-TOOL-013; `build/website/user-interface/tools/TcoCalculator.tsx`
- **F33**: SheetJS opens the workbook; it is open source.
  - Source: `isvara:THIRD-PARTY-NOTICES.md`: `xlsx` 0.20.3, SheetJS, Apache-2.0, "reading RVTools workbooks in the browser"
- **F34**: Vercel Blob holds the Book's figures and the downloads.
  - Source: `isvara:CLAUDE-PROJECT.md`: "Redis and Vercel Blob hold telemetry, the 2am score board, figures and downloads"; R-DEPLOY-003
- **F35 (store)**: Upstash Redis holds the visit counter, the question log, the quiz scores and the 2am score board.
  - Source: `isvara:build/website/site-logic/common/redis.ts` ("Upstash Redis REST client"); `site-logic/practice/quizScores.ts` and `gameBoard.ts`; `app/api/visits/route.ts`
- **F36 (store)**: The question log is kept 30 days.
  - Source: `isvara:build/website/site-logic/answering/askDeps.ts`: "Redis, 30 days"; `requirements/ask.md` R-ASK-009
- **F37**: A deployment with no store connected runs without these counts.
  - Source: `isvara:requirements/deployment.md` R-DEPLOY-003: "its telemetry and 2am score board run without a store"
- **F38**: An AI assistant connects to `/api/mcp` with the Model Context Protocol.
  - Source: `isvara:architecture/MCP.md`: "Endpoint (remote, Streamable HTTP)"; `build/website/app/api/[transport]/route.ts`
- **F39**: Four of its tools search the Book, read a section, look up a term and score an estate, and call no model.
  - Source: `isvara:build/website/site-logic/mcp/serverList.mjs`: `search_book`, `read_section`, `lookup_term`, `health_check`, each `model: false`; `ask_isvara` is `model: true` and is F45
- **F40**: The Ask page has a firewall limit of 60 requests a minute from one address.
  - Source: `isvara:build/website/vercel-firewall.json`: `limit` 60, `windowSeconds` 60, key `ip`, path `/ask`
- **F41**: Vercel BotID refuses bots.
  - Source: `isvara:build/website/site-logic/answering/askGuard.ts`: `checkBotId`
- **F42**: A scan looks for hidden instructions.
  - Source: `isvara:build/website/site-logic/answering/injectionScan.ts`
- **F43**: One call to a small model reads the question inside a marked block.
  - Source: `isvara:build/website/site-logic/answering/guardTurn.mjs`: the fence and the call to `google/gemini-2.5-flash-lite` through the AI Gateway
- **F44**: A question that fails a check goes no further.
  - Source: `isvara:build/website/site-logic/answering/askFlow.mjs`: a refused `step` returns before `e2.startJob`
- **F45 (gated)**: One more tool, `ask_isvara`, calls a model: it sends a question through the same guard to Agent E2.
  - Source: `isvara:architecture/MCP.md`: "`ask_isvara` ... The question passes the injection guard, goes to Agent E2 as a job"
- **F46 (gated)**: A question that passes the guard goes to Agent E2.
  - Source: `isvara:build/website/site-logic/answering/askFlow.mjs`: `handleAsk` calls `e2.startJob`; `isvara:requirements/ask.md` R-ASK-001
- **F47 (gated)**: The site reads the job every 10 seconds.
  - Source: `isvara:build/website/site-logic/answering/agentE2.mjs`: `POLL_SECONDS = 10`
- **F48 (gated)**: Agent E2 reads the question into a case and picks the knowledge files to read.
  - Source: `agent-e2:ARCHITECTURE.md`: stages "1 Understand" and "2 Plan"
- **F49 (gated)**: It uses keyword and embedding search.
  - Source: `agent-e2:ARCHITECTURE.md`: "Retriever: BM25 + embeddings"; `harness/service_config.yaml`: `embedding_model`
- **F50 (gated)**: It works out exact figures in code.
  - Source: `agent-e2:ARCHITECTURE.md`: "3 Compute (exact)"
- **F51 (gated)**: A model, Gemma 4 31B through Vercel's AI Gateway, writes the answer.
  - Source: `agent-e2:harness/service_config.yaml`: `gateway: https://ai-gateway.vercel.sh/v1`, `model: google/gemma-4-31b-it`
- **F52 (gated)**: It checks the answer and names the files it used.
  - Source: `agent-e2:ARCHITECTURE.md`: "6 Check", "Answer: file ids"
- **F53 (gated)**: The site shows the files as sources.
  - Source: `isvara:requirements/ask.md` R-ASK-004
- **F54**: The site reads the fixed copy of Agent E2's export for the Book, the glossary, search and every number, and never calls Agent E2 live for them. A change in Agent E2 reaches the site only when a new version is proposed in a pull request, a reviewed change to the site's files, and merged.
  - Source: `isvara:architecture/calling-agent-e2.md`, section The export

## Arrows

One arrow is one line between two boxes. Twelve always apply, one needs a store, three need an answer service: 12, 13, 15 or 16 on a deployment.

Always:
- **A01** books to knowledge: The Word books are converted to text and kept in Agent E2's repository. Facts F02, F03.
- **A02** knowledge to pinned copies: Agent E2's export, at one fixed version, is copied into the site's repository. Facts F12, F14, F54.
- **A03** specification to pinned copies: The tutorial and the concept page are copied from the workspace at a fixed version. Fact F13.
- **A04** specification to code: The requirements and the page specs say what the code builds. Facts F09, F11.
- **A05** pinned copies to code: The code reads the pinned copies when it builds the pages. Facts F26, F06.
- **A06** code to checks: Every change to the code runs the checks. Fact F18.
- **A07** checks to hosting: A change that passes the checks is merged, and Vercel builds and serves it. Fact F23 and `workspace:CLAUDE.md` rule "Merge when checks and QA pass".
- **A08** hosting to reading and search: Vercel serves the pages of the Book and the search. Fact F23.
- **A09** hosting to tools: Vercel serves the tools, which then run in the visitor's browser. Facts F23, F31.
- **A10** hosting to the MCP server: Vercel serves the MCP server. Facts F23, F38.
- **A11** hosting to the guard: Vercel serves the Ask page and its guard. Facts F23, F40.
- **A12** stores to reading and search: Figures and downloads come from Vercel Blob. Fact F34.

Needs a store:
- **A13 (store)** guard to stores: The guard writes each question to the Redis log. Facts F35, F36.

Needs an answer service:
- **A14 (gated)** guard to answers: A question that passes the guard goes to Agent E2. Fact F46.
- **A15 (gated)** MCP server to guard: The MCP tool ask_isvara sends its question through the same guard. Fact F45.
- **A16 (gated)** answers to knowledge: Agent E2 reads its knowledge files to write the answer. Fact F48.

Off lines, shown where the part is not connected:
- **O1**: "No answer service is connected to this deployment." Source: `isvara:build/website/site-logic/answering/agentE2.mjs`: `settings()` returns null when `AGENT_E2_URL` is empty, and a call then answers `unavailable`.
- **O2**: "No store is connected to this deployment, so counts and the question log are off." Source: `isvara:build/website/site-logic/common/redis.ts`: `redisEnv()` returns null without the store variables; R-DEPLOY-003.

## Products named, and what to flag

- **Next.js** (Vercel; MIT)
  - Source: `isvara:THIRD-PARTY-NOTICES.md`
  - Flag: Name in text only. The old card drew the Next.js mark; the new section draws no mark.
- **React** (Meta; MIT)
  - Source: `THIRD-PARTY-NOTICES.md`
  - Flag: None.
- **Vercel (hosting, Blob, AI Gateway, BotID, analytics)** (Vercel; Service. `botid` ships under Vercel's own terms, which the notices file records)
  - Source: `THIRD-PARTY-NOTICES.md`, section Three transitive packages
  - Flag: The old card drew Vercel's triangle; the new section draws none.
- **Upstash Redis** (Upstash; Service)
  - Source: `build/website/site-logic/common/redis.ts`
  - Flag: The old card drew the Redis mark in Redis's red and named Redis. The code talks to Upstash's REST address, so the section names Upstash Redis and draws no mark. Redis is a trademark of Redis Ltd.
- **GitHub** (GitHub; Service)
  - Source: `.github/workflows/`
  - Flag: The old card drew the GitHub mark; the new section draws none.
- **Model Context Protocol SDK** (Anthropic and contributors; MIT)
  - Source: `THIRD-PARTY-NOTICES.md`
  - Flag: None.
- **SheetJS** (SheetJS; Apache-2.0)
  - Source: `THIRD-PARTY-NOTICES.md`
  - Flag: The licence text and the patched release's source are recorded in the notices file; the section links to the owner.
- **Gemma 4 31B (gated)** (Google; Not stated)
  - Source: `agent-e2:harness/service_config.yaml`
  - Flag: "Built with" lists the model and says "See the model's own terms", because this specification did not read Gemma's terms. The notices file does not list it. Vercel's AI Gateway is named under Vercel.
- **Gemini 2.5 Flash-Lite** (Google; Not stated)
  - Source: `guardTurn.mjs`
  - Flag: The section says "a small model" and does not name it; the model name stays in this file only.

Fonts and the other packages stay in THIRD-PARTY-NOTICES.md, which is the master list; the section names the packages that the boxes name.
