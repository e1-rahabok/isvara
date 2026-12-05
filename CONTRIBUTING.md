# Contributing

Isvara is the source of isvara.io. Behaviour is set by the specification in [`requirements/`](requirements) and [`design/`](design); a change to behaviour starts there.

## Ways to help

- **Report a defect.** Open an issue with the address, what you expected, what you saw, and your browser. Do not include credentials or customer data. For a vulnerability, follow [SECURITY.md](SECURITY.md).
- **Report a wrong claim in a calculator or the health check.** Name the check or the formula, and the passage of the Book it should follow.
- **Improve a document.** Fix a sentence or a broken link in a pull request.
- **Change behaviour or add a feature.** Open an issue first, so the change can be placed in the specification and the roadmap.

## Generated files

- `build/website/book/books/*.md` and the generated indexes in `build/website/book/*.json`. The text of the Book comes from Agent E2's export; the indexes are made by `npm run reindex`.
- The hosted copy of Your own vCenter in `build/website/public/applications/your-own-vcenter/`. It is built from `build/your-own-vcenter/` by `npm run build:applications`.
- The design decisions in [CLAUDE-PROJECT.md](CLAUDE-PROJECT.md), such as no vector store and no retrieval pipeline, change only through the specification.

## Set up

From the `build/website/` folder:

```bash
npm install
```

```bash
cp .env.example .env
```

```bash
npm run dev
```

The site runs at `http://localhost:3000`. Without an AI Gateway key, the README's section Local testing shows how to answer questions from a local model.

## Before a pull request

From the `build/website/` folder, each of these must pass:

```bash
npm run lint
```

```bash
npm run typecheck
```

```bash
npm run build
```

The full list of checks that run on every pull request is in [CLAUDE-PROJECT.md](CLAUDE-PROJECT.md), section Files of the method.

- One topic per pull request.
- Never weaken, skip or delete a test or a check to make a change pass.
- No secrets, no personal data and no lab addresses in code, documents or screenshots.
- A change to the chat prompt, the injection scan or the loop guard also passes `npm run eval:injection` against a running dev server.
- Say in the pull request how the change was made. If an assistant wrote most of it, say so, and say what you checked by hand.
- Write in plain words, in short sentences. The workspace's [writing rules](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/writing/README.md) apply.

## Plan and roadmap

The roadmap, open questions and specification that bind several repositories are in [private-cloud-workspace](https://github.com/e1-rahabok/private-cloud-workspace).
