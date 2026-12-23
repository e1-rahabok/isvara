# CLAUDE-PROJECT.md

Rules, tools and paths of isvara, the repository of isvara.io. Loaded with [CLAUDE.md](CLAUDE.md), which holds the mandatory core. The task files, which hold the rest of the method, are in the workspace's [method folder](https://github.com/e1-rahabok/private-cloud-workspace/tree/main/method). This repository is one of several; work across them follows the workspace's [CLAUDE-PROJECT.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/CLAUDE-PROJECT.md).


## Files of the method

- Roadmap, open questions and the specification that binds several repositories: the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md), [OPEN-QUESTIONS.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/OPEN-QUESTIONS.md), [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md) (goals, scope, constraints, risks) and [system design](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md) (contracts and design choices).
- Open milestone: the first heading of the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md) that ends with neither ": done" nor ": in review". A milestone in review waits for the author, and the next may open on the author's word.
- Requirements of this repository: [`requirements/`](requirements) (DESIGN-4); designs in [`design/`](design) and [`architecture/`](architecture). Each requirement belongs to the workspace milestone that ROADMAP.md names.
- Questions inside this repository: [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md), IDs Q-ISVARA-n (DESIGN-23).
- The Book's outline: before any full Word file or PDF, read the author's five table-of-contents Word files, `downloads/toc/` of the media store, when a task touches a heading, a number or the order of the Book (R-CONTENT-029). They are the authority for heading hierarchy and numbering. If they cannot be reached, read the Markdown headings in `build/website/book/books/` on `main`, or the PDF bookmarks, and say so.
- Wording: the words a visitor reads are in [`build/website/wording/`](build/website/wording), one plain file for each page, found from its README (R-WORDING-001 to R-WORDING-006 in [requirements/wording.md](requirements/wording.md)). Change a sentence, a button or a heading there, never in a code file of a page that has moved. A pull request that changes only that folder needs no `Roadmap:` line. Until a page has moved, its words are still in its code.
- Before each commit: run and pass `npm run lint`, `npm run typecheck` and `npm run build`, from `build/website/` ([CLAUDE-ARCHITECTURE.md](CLAUDE-ARCHITECTURE.md), section Commands).
- On every pull request: [.github/workflows/checks.yml](.github/workflows/checks.yml) runs, in `build/website/`, `npm run lint`, `typecheck`, `test:rvtools`, `check-links`, `check:page-sources`, `check:book-numbers`, `test:page-text`, `test:search`, `test:page-frame`, `check:store-writes`, `check:folders`, `check:site-map`, `check:wireframes`, `check:fonts`, `test:offline-build` and `build`, then `check:indexing`, `check:seo`, `check:page-taglines`, `check:page-writing`, `mcp:smoke` and the page tests against the built site; also `test:limits` and `check:concept`.

## What this is

The commands, the architecture and the guardrails are in [CLAUDE-ARCHITECTURE.md](CLAUDE-ARCHITECTURE.md): read it before touching code.

Isvara: a Next.js (App Router) site over the Book on running a private cloud (VMware Cloud Foundation / vSphere), Private Cloud Management, 5th edition: an Executive Summary and Parts 1 to 4. It is being rebuilt on Agent E2 (DESIGN-3, DESIGN-37 in the workspace's system design). Since 2026-12-08 isvara.io is this repository's `main`, served by the Vercel project `isvara-next`. The old site stays at isvara-old.vercel.app.

- The Book is the author's Word book converted by Agent E2 (R-CONTENT-002, R-CONTENT-003). Its pages hold the author's words. No page is written by a model.
- The author's technical notes are pages of the Book (R-CONTENT-025). Never edit a note.
- Search, the glossary, the misreadings, the metric names and every number come from Agent E2's export at the pinned commit, never from a copy kept here (R-CONTENT-001, R-CONTENT-013, R-CONTENT-017). A number that differs between the Book and the export is listed for the author (R-CONTENT-004).
- Search is a local keyword scan with a time-limited regular-expression mode. A vector store or retrieval service needs a requirement that names it first.
- Ask is Agent E2's, reached through the Ask requirements (ask.md): the Ask screen sends a question as a job and reads its stages and sources. The guard stands before Agent E2: the pre-scan, the spotlight fence and one small model call. The loop guard cuts an answer that repeats itself, here and in the MCP tool. The old design, the whole Book stuffed into the model's context, is retired (SCOPE-8), and stays in the code until M5 replaces it: the sections of CLAUDE-ARCHITECTURE.md that name the old assistant, Gemini, `prompt.ts` or `systemPrompt()` describe that old design as it runs today, and go when M5's build removes it (R-ASK-001).
- Redis and Vercel Blob hold telemetry, the 2am score board, figures and downloads. A new store needs a requirement that names it first.
- The rules that hold on every page: the SEO bounds, navigation by real links, no sideways scroll at 375 pixels, each page names its edition and its download.

Releases and milestones are set for all repositories in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md), which plans isvara.io's rebuild on Agent E2 ([agent-e2](https://github.com/e1-rahabok/agent-e2)). Contracts with the other repositories: [contracts](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md#contracts).

## Deploy

The deployment is DESIGN-29 in the workspace's [system design](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md) and [requirements/deployment.md](requirements/deployment.md):

- This repository, e1-rahabok/isvara, is public and not a fork. isvara.io is served from its `main`: a merge here reaches isvara.io once Vercel has built it (the author, 2026-12-08, in [interview round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md#release-the-new-site-as-isvaraio)).
- isvara.io is the Vercel project `isvara-next` in the team Agent ISV (`agent-isv`), built from `main` of e1-rahabok/isvara. The old project `isvara`, built from agent-isv/isvara, keeps `isvara.vercel.app` and `isvara-old.vercel.app`; it no longer serves isvara.io.
- Route of a small change: a branch, a pull request, the checks and QA, a merge, then Vercel builds and serves it. Rollback: remove `isvara.io` from `isvara-next`, add it to `isvara`, and redeploy `isvara`.
- The same project also answers at `https://isvara-next.vercel.app`. Each pull request of this repository gets a preview there.
- Only the production address isvara.io is indexed: `build/website/site-logic/common/deployment.mjs` reads `VERCEL_ENV` and `VERCEL_PROJECT_PRODUCTION_URL`; every other deployment sends `X-Robots-Tag: noindex, nofollow` and a `robots.txt` that disallows `/`.
- `isvara-next` reaches the AI Gateway with its own project's OIDC token and has its own `ADMIN_KEY`, if the author sets one. It reads figures and downloads from the live store's public base (`NEXT_PUBLIC_BOOK_MEDIA_BASE`); the live store's write token stays on the old project, as the author decided on 2026-12-02 (accepted risk in the workspace's secrets register). R-DEPLOY-006 says the project shares the old project's Redis store so the visit counter continues; the project's settings show what is connected.
- Previews need no sign-in: anyone with the address can open them, and no search engine indexes them.
- The weekly book refresh workflow still has the gate `agent-isv/isvara` (R-DEPLOY-003), so it does not run in this repository. A changed book export reaches this repository through `build/website/scripts/take-export.mjs`.
- Open in M7: the side-by-side comparison and the redirects from old addresses (R-DEPLOY-004). Pages that are not good enough yet, such as Build Your AI, wait for the author's review before they reach `main` (CONSTRAINT-10, as the author ruled on 2026-12-22).
- Set any hard spend cap in the AI Gateway dashboard (Vercel has no platform-level spend cap).
