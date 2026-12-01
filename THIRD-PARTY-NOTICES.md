# Third-party notices

What this repository holds or ships that is not the author's, with its owner, its licence and where it is used (R-WS-032 in the workspace's [workspace.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/requirements/workspace.md)). The repository has no licence file of its own, by the author's decision (Q-WS-147, 2026-12-01).

## Code that ships

[`website/package-lock.json`](website/package-lock.json) pins every package. `npm run check:licences` reads the licence of each package that ships and fails on one outside this list: MIT, ISC, Apache-2.0, BSD-2-Clause, BSD-3-Clause, 0BSD, AFL-2.1 and CC-BY-4.0. It also allows LGPL-3.0-or-later for the packages `@img/sharp-*` only, and the licence string "SEE LICENSE IN LICENSE.md" for the package `botid` only.

The direct dependencies of [`website/package.json`](website/package.json):

| Package | Owner | Licence | Used for |
| --- | --- | --- | --- |
| `next` | Vercel | MIT | the site's framework |
| `react`, `react-dom` | Meta | MIT | the page components |
| `ai`, `@ai-sdk/react`, `@ai-sdk/openai-compatible` | Vercel | Apache-2.0 | the Ask chat and its model calls |
| `@modelcontextprotocol/sdk` | Anthropic and contributors | MIT | the MCP server |
| `mcp-handler` | Vercel | Apache-2.0 | the MCP route |
| `@vercel/analytics`, `@vercel/speed-insights` | Vercel | MIT, Apache-2.0 | page-view and speed counts |
| `@vercel/blob` | Vercel | Apache-2.0 | the store of figures and downloads |
| `react-markdown`, `rehype-raw`, `rehype-slug`, `remark-gfm` | the unified collective | MIT | rendering the Book's Markdown |
| `zod` | Colin McDonnell | MIT | request validation |
| `xlsx` 0.20.3 | SheetJS | Apache-2.0 | reading RVTools workbooks in the browser |

Three transitive packages need a word:

- `botid` (Vercel BotID's client and server code): owner Vercel, Inc.; its own terms in the package's `LICENSE.md`: use with Vercel BotID under the Vercel Terms of Service, bundled or minified in applications that use BotID, including code sent to visitors' browsers; no other use and no redistribution on its own. Used in the Ask guard (`website/site-logic/answering/askGuard.ts`) and in the page (`website/instrumentation-client.ts`).
- `@img/sharp-*` (the prebuilt image libraries of sharp, loaded by Next's image handling as optional native libraries): LGPL-3.0-or-later. They are used unmodified and linked dynamically.
- `caniuse-lite`: CC-BY-4.0 (browser-support data from the Can I Use project, used by the build).
- `json-schema`: AFL-2.1 or BSD-3-Clause.

## Vendored files

- [`website/site-logic/health-check/xlsx-0.20.3.tgz`](website/site-logic/health-check/xlsx-0.20.3.tgz): SheetJS 0.20.3, the patched release from cdn.sheetjs.com, Apache-2.0. Copied to [`fleet-console/vendor/xlsx.full.min.js`](fleet-console/vendor/xlsx.full.min.js).

## Fonts

All are SIL Open Font License 1.1, each folder holds its `OFL.txt`, and `npm run check:fonts` checks that.

- IBM Plex Sans, Mono and Serif (IBM Corp.): [`website/public/fonts/`](website/public/fonts).
- Figtree (The Figtree Project Authors): [`website/public/fonts/figtree/`](website/public/fonts/figtree), [`fleet-console/vendor/figtree/`](fleet-console/vendor/figtree) and the hosted copy under `website/public/applications/your-own-vcenter/vendor/`.

## Ideas and documents

- The Dashboard Blueprint tool ([`website/site-logic/calculators/dashboardBlueprint.ts`](website/site-logic/calculators/dashboardBlueprint.ts)) names super metrics from the VCF Operations vCommunity management pack by vmbro (github.com/vmbro/VCF-Operations-vCommunity), which its code comment records as CC BY-NC 4.0. The repository holds no file copied from it; the audit has not read its terms.
- The Book and the downloads are the author's own work (CONSTRAINT-11).
- Links to Broadcom's documentation (techdocs.broadcom.com) point to it and copy none of it.
