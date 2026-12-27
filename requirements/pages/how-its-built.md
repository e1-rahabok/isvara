# Tutorial contents

- Address: `/how-its-built`
- For: Reader

## Purpose

Leads a visitor into spec-driven development in six steps, and shows how the site's technical parts work together.

## Sections, in order

1. Title, one line on what the tutorial is, a short paragraph and the button "Start with step 1".
2. Six step cards in two groups (R-CONTENT-035). Once, at the start: Set up the agent, Say what you need. Again for each piece of work: Write the specification, Build one slice, Test before the merge, Correct and repeat. Each card holds a number, a small drawing in one neutral colour, one sentence and the links to its chapters. Under the cards, one line of links to the rest. No sidebar.
3. How Isvara works: two pictures of thirteen boxes (From files to a running site, with the bands Written and Built and checked; What runs when a visitor arrives, with the bands Where it runs, Served and used and Kept and answered), each with a key of what its colours mean, a closed text version of both, and a short list "Built with" (R-CONTENT-030). It replaces the section "Powered by".

## Actions of the visitor

- Open a step, a chapter or the templates.
- Click a box of the infographic to read more; click again to close it. Follow a box's link to a tutorial chapter, a page of the site or a file on GitHub, or a product's name to its owner's site.

## Source of the content

The tutorial's files in the repository. For section 3: the facts of [architecture-facts.md](../../design/architecture-facts.md), each with its source file.

The words: `build/website/wording/how-its-built.md` (R-WORDING-006). The facts of section 3 are also in `build/website/site-logic/infographics/architectureFacts.json`, which `npm run check:architecture` reads (T-CONTENT-030c).

## More detail

- [Content requirements](../content.md), R-CONTENT-022, R-CONTENT-030 and R-CONTENT-035
