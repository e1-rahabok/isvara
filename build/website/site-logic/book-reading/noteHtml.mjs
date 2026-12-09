// A technical note as the HTML of its page (R-CONTENT-025): the note's own text, with its Mermaid diagrams as the SVG drawn
// for them (book/note-diagrams) and its formulas as MathML. No text is written by a model, and no Mermaid or TeX source is left as text.
// Server only: it reads files.
import { readFileSync } from 'node:fs'
import rehypeKatex from 'rehype-katex'
import rehypeRaw from 'rehype-raw'
import rehypeSlug from 'rehype-slug'
import rehypeStringify from 'rehype-stringify'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { DIAGRAM_DIR, diagramKey } from './noteBlocks.mjs'
import { sizeTable } from './tableColumns.mjs'

const textOf = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(textOf).join(''))

/** Replaces each <pre><code class="language-mermaid"> by the SVG of its key. `svgOf(key)` returns the SVG text or undefined. */
function drawDiagrams(svgOf) {
  return (tree) => {
    const walk = (node) => {
      const kids = node.children ?? []
      for (let i = 0; i < kids.length; i++) {
        const k = kids[i]
        const code = k.tagName === 'pre' ? k.children?.find((c) => c.tagName === 'code') : null
        if (code && (code.properties?.className ?? []).includes('language-mermaid')) {
          const key = diagramKey(textOf(code))
          const svg = svgOf(key)
          if (!svg) throw new Error(`a Mermaid diagram of a note has no drawing (${key}); run node scripts/render-note-diagrams.mjs`)
          kids[i] = { type: 'element', tagName: 'figure', properties: { className: ['note-diagram'], dataDiagram: key }, children: [{ type: 'raw', value: svg }] }
        } else walk(k)
      }
    }
    walk(tree)
  }
}

/** A table scrolls inside its own wrapper, as in the Book's pages, so a wide table never widens the page. */
function wrapTables() {
  return (tree) => {
    const walk = (node) => {
      const kids = node.children ?? []
      for (let i = 0; i < kids.length; i++) {
        if (kids[i].tagName === 'table') { sizeTable(kids[i]); kids[i] = { type: 'element', tagName: 'div', properties: { className: ['prose-tablewrap'] }, children: [kids[i]] } }
        else walk(kids[i])
      }
    }
    walk(tree)
  }
}

const readSvg = (key) => {
  try { return readFileSync(`${DIAGRAM_DIR}/${key}.svg`, 'utf8') } catch { return undefined }
}

/** The HTML of a note's Markdown. `svgOf` is a parameter so a test can pass fixture drawings. */
export function noteHtml(markdown, svgOf = readSvg) {
  return String(
    unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkMath)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(drawDiagrams, svgOf)
      .use(rehypeRaw, { passThrough: [] })
      .use(wrapTables)
      .use(rehypeKatex, { output: 'mathml', throwOnError: false })
      .use(rehypeSlug)
      .use(rehypeStringify)
      .processSync(markdown),
  )
}

export const noteTitleOf = (markdown) => (markdown.split('\n').find((l) => l.startsWith('# ')) ?? '').slice(2).trim()
