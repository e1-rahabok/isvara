# Infographic: the I/O path

- Address: `/infographics/io-path`
- For: Reader

## Purpose

Draws one storage write from an application in a VM to the storage hardware, with a link from each layer to the Book.

## Sections, in order

1. Title and one sentence; a note that the author has not reviewed it yet.
2. The drawing: eleven layers, the virtualization boundary and the esxtop latencies (GAVG, KAVG, DAVG).
3. The text of every box, for a reader without images.
4. Words on this page: short definitions.

## Actions of the visitor

- Open a layer to read its Book section or technical note.

## Source of the content

The technical notes of Agent E2 and the Book. It stops at controller memory and media; no array is drawn.

The words: `build/website/wording/infographic-io-path.md` (R-WORDING-006). The drawing's words are there too: `node scripts/draw-io-path.mjs` draws the SVG again from that file.

## More detail

- [Diagram requirements](../diagrams.md)
- [Content requirements](../content.md)
