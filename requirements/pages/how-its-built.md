# Tutorial contents

- Address: `/how-its-built`
- For: Reader

## Purpose

Introduces the tutorial on spec-driven development, shows its method as one infographic, and shows how the site's technical parts work together.

## Sections, in order

1. The method as an infographic; a key says that colour shows who acts; each step links to its chapter.
2. Contents: twenty chapters, a teaching guide and the templates.
3. How Isvara works: two pictures of thirteen boxes (From files to a running site, with the bands Written and Built and checked; What runs when a visitor arrives, with the bands Where it runs, Served and used and Kept and answered), each with a key of what its colours mean, a closed text version of both, and a short list "Built with" (R-CONTENT-030). It replaces the section "Powered by".

## Actions of the visitor

- Open a chapter or the templates.
- Click a box of the infographic to read more; click again to close it. Follow a box's link to a tutorial chapter, a page of the site or a file on GitHub, or a product's name to its owner's site.

## Source of the content

The tutorial's files in the repository. For section 3: the facts of [architecture-facts.md](../../design/architecture-facts.md), each with its source file.

The words: `build/website/wording/how-its-built.md` (R-WORDING-006). The facts of section 3 are also in `build/website/site-logic/infographics/architectureFacts.json`, which `npm run check:architecture` reads (T-CONTENT-030c).

## More detail

- [Content requirements](../content.md), R-CONTENT-022 and R-CONTENT-030
