// A drawing the author placed at the start of a Book section (R-DIAGRAM-008): the figure is put after the section's first heading and
// before its first paragraph. Pure, so a test on a fixture reads it. The text under the drawing is the author's, read from the export.
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The figure: the drawing, then the text of each box in a list. */
export function figureMarkup({ id, title, svg, texts }) {
  const items = texts.map((t) => `<li><strong>${esc(t.label)}${/[.?!]$/.test(t.label) ? '' : '.'}</strong> ${esc(t.text)}</li>`).join('');
  return `<figure class="dg-figure" data-placed-diagram="${esc(id)}" aria-label="${esc(title)}">${svg}<figcaption><ul>${items}</ul></figcaption></figure>`;
}

/** The page's HTML with the figure after its first heading. A page with no heading gets the figure first. */
export function figureHtml(html, figure) {
  const markup = figureMarkup(figure);
  const m = /<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/.exec(html);
  if (!m) return markup + html;
  const at = m.index + m[0].length;
  return html.slice(0, at) + markup + html.slice(at);
}
