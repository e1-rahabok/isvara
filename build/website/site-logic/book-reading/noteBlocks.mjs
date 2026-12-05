// The Mermaid diagrams of the technical notes (R-CONTENT-025). A diagram is drawn once, by scripts/render-note-diagrams.mjs,
// and the SVG is kept in book/note-diagrams/<key>.svg, so the build needs no browser. The key is the hash of the diagram's source.
import { createHash } from 'node:crypto'

export const DIAGRAM_DIR = 'book/note-diagrams'

export const diagramKey = (source) => createHash('sha256').update(source.trim()).digest('hex').slice(0, 16)

/** The Mermaid sources of a note's Markdown, in order. */
export function mermaidBlocks(markdown) {
  return [...markdown.matchAll(/^```mermaid[^\n]*\n([\s\S]*?)^```[ \t]*$/gm)].map((m) => m[1].trim())
}
