# Design: SVG drawings of the flows

For R-DIAGRAM-012 to R-DIAGRAM-015. Claude's design, with the reason for each choice.

## The source

- One source: the Mermaid chart in the section Flow of each flow file, read from Agent E2's export at the pinned commit. The text of the flow stays in Agent E2 for the model and for the author's review.
- Why one source: a copy of the steps in this repository would differ from the file after the first edit, and the reader would see a flow that the model does not use.

## The supported forms of a chart

The 24 flows use only these forms, so the parser accepts them and nothing else:

| Form | Example | Drawn as |
|---|---|---|
| Direction | `flowchart TD` | Top to bottom |
| Step | `S1[1. Limit]`, `S1["1. Limit"]` | Rounded box |
| Decision | `D1{Windows or Linux}` | Diamond |
| Solid arrow | `S1 --> S2` | Solid arrow |
| Arrow with a label | `S1` `-->`, the label between two bars, `S2` | Solid arrow with its label |
| Dashed arrow | `S1 -.-> H1` | Dashed arrow |
| Several boxes on one side | `S1 & S2 --> S6` | One arrow for each pair |
| Group | `subgraph Problem` to `end` | Frame with its name |
| Link | `click H1 "<address>" "<title>" _blank` | The box opens a drawing (R-DIAGRAM-013) |

A form outside the table fails `npm run check:flow-drawings` and names the flow and the line. Reason: a skipped form would drop a box without a sign, and the drawing would no longer match its file.

## The layout

- dagre computes the places of the boxes at build time: layers from top to bottom, a gap for arrow labels, a frame for each group. It adds nothing to the page's scripts.
- Why not hand-placed boxes, as in the Level 1 drawing: that drawing has 13 boxes and one author-approved layout. 24 flows with 8 to 14 steps each, edited in Agent E2 as the author reviews them, would need 24 hand-kept layouts that drift at every edit.
- Why not the Mermaid renderer: it needs a browser at build time and draws its own look; the drawing has to use the site's colours in both themes and real links.

## The look

- Step boxes use the site's surface colour and text colour; arrows use the site's line colour; a hand-off box uses the accent colour and the circled arrow of R-DIAGRAM-011; a stop box is drawn as a pill.
- No legend: the circled arrow is the cue that a box opens, as the author ruled for the Level 0 drawing, and a dashed arrow always ends at such a box.

## The way back up

- At build time, one pass over the 24 charts and the Level 1 file builds a table: for each flow, the pages that open it. The line above a drawing is read from that table.
- Why from the data: the author said Level 3 flows link to each other, so the parents of a flow are many and change when a chart changes.

## The check

`npm run check:flow-drawings` runs on every pull request. For all 24 flows it parses the chart, builds the drawing, reads the drawing back and compares: the same steps with the same words, the same arrows with the same style and label, every `click` target a known flow. A fixture test changes a chart and expects the drawing to change. This is the check of the Level 0 drawing applied to the flows.

## Open review

- The look of the two sample pages, which the author reviews on the preview address (R-DIAGRAM-015).
