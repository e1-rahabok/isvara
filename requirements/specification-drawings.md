# Requirements: drawings in the specification

The wireframes and design sketches under [requirements/](../requirements), [architecture/](../architecture) and [design/](../design) are how the author reviews a design. Every requirement here belongs to milestone M4 in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md). IDs are explained in the workspace's [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md).

### R-REPO-012 Every drawing in the specification shows on GitHub

Milestone: M4.

Why: the author reviews the drawings on GitHub, and GitHub shows an SVG only when it is well-formed XML on its own; three sketches had a repeated attribute and showed "Invalid image source" in place of the drawing. A check through an HTML page missed it, because a browser forgives broken XML inside HTML and not in an image.

Source: the author, 2026-11-28 ([round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md#isvaraios-look-and-its-audience)): "images don't render"; DESIGN-7 (every diagram is drawn by a script, with its text generated underneath).

- Given any `.svg` file under `requirements/`, `architecture/` or `design/`
- When GitHub or a browser opens it as an image
- Then it shows: the file is well-formed XML, its root is `<svg>` with `xmlns="http://www.w3.org/2000/svg"`, no tag repeats an attribute, and every `&` and `<` in text or attributes is escaped
- And it holds everything it shows: no `<script>`, `<foreignObject>` or `<image>`, and no link to another file

Test scenarios:
- T-REPO-012a (anywhere, automated by [website/tests/check-drawings.mjs](../website/tests/check-drawings.mjs), `npm run check:drawings`, in CI): every SVG under `requirements/`, `architecture/` and `design/` passes the rules above; a repeated attribute, a bare `&`, an unclosed tag or a missing `xmlns` fails and names the file and line. It failed on the three sketches before the fix and passes after.
- T-REPO-012b (anywhere, manual): each drawing linked from [design-directions.md](../design/design-directions.md) and [visitor-experience.md](../design/visitor-experience.md) shows on GitHub's file page.
