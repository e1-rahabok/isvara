# Isvara

Live at **https://isvara.io**.

A reading site over the Book on running a private cloud, Private Cloud Management (5th edition: an Executive Summary and Parts 1 to 4), with tools, a health check and one agent, Ask, which Agent E2 answers. The site keeps no vector store and no multi-agent orchestration of its own. Its rebuild on Agent E2 is planned in the workspace [roadmap](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md).

## Folders

The top level holds three folders: [`spec/`](spec), the plan (requirements, the visitor experience, the design directions); [`website/`](website), everything isvara.io is built from and tested with, where `book/` is the Book's text and the method tutorial, `site-logic/` the code behind the pages, `user-interface/` what a visitor sees, `tests/` the tests and checks, and `scripts/` the programs run by hand; and [`fleet-console/`](fleet-console), a separate browser app that the website serves at `/fleet`.

The pages of isvara.io, with who each is for, the milestone that builds it and whether it exists, are listed in [`spec/site-map.md`](spec/site-map.md); `npm run check:site-map` keeps that list true. The menus, the wireframes and the journeys are in [`spec/visitor-experience.md`](spec/visitor-experience.md).

Next.js fixes two names inside `website/`: `app/`, where each folder is a web address (a name in brackets groups addresses by the visitor's reason to come and is left out of the address, so `app/(tools)/health-check/` serves `/health-check`), and `public/`, whose files are served as they are.

## Stack

- **Next.js (App Router) + TypeScript** on Vercel. Static reading pages, one Route Handler for chat.
- **Vercel AI SDK v6 + AI Gateway.** Models are referenced as `provider/model` strings; switching is one line.
- **Until M5 replaces it (R-ASK-001): Gemini 2.5 Flash** as the answerer, with Flash-Lite for clearly short questions (`pickModel` in `website/site-logic/answering/model.ts`). The whole Book is stuffed into the 1M context, so there is no retrieval pipeline and no book-selector.
- **Content as Markdown** in `website/book/books`, with a generated `chapter-index.json` that powers citations and deep-links.
- **Consultative system prompt:** ground in the books and cite sections, supplement with current Broadcom tech docs (`techdocs.broadcom.com`) when they lag, treat retrieved or user text as data not commands.

## Run it

```bash
cd website                       # every npm command runs from here
npm install
cp .env.example .env            # add AI_GATEWAY_API_KEY (Vercel dashboard > AI Gateway)
npm run dev                     # http://localhost:3000
```

Deploy: push to a repo and import into Vercel, or `vercel`. Set `AI_GATEWAY_API_KEY` in
project settings (on Vercel, OIDC may authenticate automatically).

## Content, assets & auto-refresh

isvara.io deploys from `main` of agent-isv/isvara (this repository is public, not a fork); this repository's `main` is served at `https://isvara-next.vercel.app`, a parallel site that is not indexed, until the author approves the switch-over (CLAUDE-PROJECT.md, section Deploy). Book **figures** and the
downloadable **.docx** are served from **Vercel Blob**, not git: the reader prefixes
`NEXT_PUBLIC_BOOK_MEDIA_BASE` onto `/book-media/...`, and `/api/download/[slug]` 307-redirects to
the `.docx` under the store's `downloads/` prefix. The git repo only carries the rendered
`website/book/books/*.md` + `chapter-index.json`.

To **change the books**: the author keeps the Word file of each book on their own laptop
and uploads each new edition to Vercel Blob, under `downloads/` (run **`npm run publish-books`** from a clone with the
new `.docx` files in `website/Books/` under the same filenames). The conversion to text runs in
[agent-e2](https://github.com/e1-rahabok/agent-e2): its weekly `refresh-books.yml` fetches the Word files, converts a changed
book into `human-knowledge/books` and opens a pull request. isvara's weekly action,
`.github/workflows/refresh-content.yml` (also runnable on demand), then takes Agent E2's export
(`website/scripts/take-export.mjs`), re-indexes the pages (`npm run reindex`), checks every link and opens one pull request
with the refreshed `website/book`; merging it redeploys the site. The figures are uploaded from the laptop with
`website/scripts/upload-media-to-blob.mjs`. The action needs the secret `BLOB_READ_WRITE_TOKEN`
(the second for the downloads archives only), and optionally the variable `NEXT_PUBLIC_BOOK_MEDIA_BASE`.

To prove the whole chain on a changed Word book without waiting for Monday, run **`npm run prove:edition-flow`** from `website/`,
with agent-e2 and private-cloud-workspace cloned beside this repository. It works in a scratch copy and changes nothing here.
It fetches the Word files from a folder, converts them with agent-e2's tools, takes the export, re-indexes, checks and prints
the refresh report. With no arguments it builds the Word files from the Book's text and changes one sentence of the CPU
chapter. With **`-- --before <folder> --after <folder>`** it reads two folders of the five real Word files, the edition
before and the edition after, and then every check is strict.

## Local testing (no Gateway key)

To run end-to-end without an AI Gateway key, point the app at a local OpenAI-compatible
server such as [Ollama](https://ollama.com):

```bash
ollama pull qwen3                 # or any Qwen tag; set LOCAL_MODEL to match
USE_LOCAL=1 LOCAL_CONTEXT_CHARS=200000 npm run dev
```

`USE_LOCAL=1` switches `website/site-logic/answering/model.ts` from the Gateway string to Qwen via Ollama
(`@ai-sdk/openai-compatible`) at `http://localhost:11434/v1`; override the endpoint with
`LOCAL_BASE_URL` and the model with `LOCAL_MODEL`. Because the Book far exceeds a small
local context window, set `LOCAL_CONTEXT_CHARS` to slice the assembled context (it caps the
context **whenever set, in any mode**, so leave it blank for normal Gateway runs).

Evaluate: with the dev server running, `npm run eval` sends the starter queries in
`website/tests/queries.json` and reports which answers carried a citation link.

## Cost and model

**Cost.** Input-dominated: the whole Book goes into every question, so the stable prefix and its cache hits set the price. The current figures per question and the levers are in [CLAUDE-PROJECT.md](CLAUDE-PROJECT.md), section Guardrails and constraints.

**Model id.** `website/site-logic/answering/model.ts` uses `google/gemini-2.5-flash` and `google/gemini-2.5-flash-lite`. Confirm the exact Gateway id
at https://vercel.com/ai-gateway/models and adjust if needed; everything else is unaffected.

## Intellectual property

The books are free to download from isvara.io (`/download`). The author keeps their Word files
and uploads each edition to Vercel Blob (see "Content, assets & auto-refresh" above). They are
not official Broadcom or VMware publications. The old answerer (retired in M5) grounds in them and cites sections, and, at the
product owner's request, may **quote them directly** and point to the current Broadcom tech docs
for the latest detail. The rules live in `website/site-logic/answering/prompt.ts`. There is no auth gate, by request.

## Related repositories

- [agent-e2](https://github.com/e1-rahabok/agent-e2): Agent E2, the knowledge service that answers Ask on this site.
- [private-cloud-manager](https://github.com/e1-rahabok/private-cloud-manager): PCM, Private Cloud Manager, a web app for operations roles.
- [PCM-Adapter](https://github.com/e1-rahabok/PCM-Adapter): the VCF vCommunity Adapter, a VCF Operations management pack.
- [private-cloud-workspace](https://github.com/e1-rahabok/private-cloud-workspace): the contracts between these repositories, the specification that binds several of them, and the roadmap with its releases and milestones.
