// Printable PDF reports for the document-producing calculators (SLA Builder, Maturity, Dashboard
// Blueprint): a clean, light, branded report rendered into an off-screen iframe, then the browser's
// own print dialog, where the reader saves it as PDF. Zero dependencies, works offline (bar the
// fonts). Set in the design's type (IBM Plex) and its light-theme accent, a dark olive that holds up
// on paper, with the lime as the header rule.
import { esc } from '@/site-logic/calculators/format';

// The report is drawn in an off-screen iframe, so it cannot use the page's own font declarations: it names
// the same self-hosted files (build/website/public/fonts/) by the site's address, and loads nothing from a font
// host (R-PERF-003).
const FONT_FACES = [
  ['IBM Plex Sans', 'ibm-plex-sans', 400], ['IBM Plex Sans', 'ibm-plex-sans', 500], ['IBM Plex Sans', 'ibm-plex-sans', 600],
  ['IBM Plex Mono', 'ibm-plex-mono', 400],
]
  .map(([family, folder, weight]) => `@font-face{font-family:'${family}';font-weight:${weight};font-display:swap;src:url(/fonts/${folder}/${folder}-latin-${weight}-normal.woff2) format('woff2')}`)
  .join('\n  ');

const REPORT_CSS = `
  ${FONT_FACES}
  @page { margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body { font-family:'IBM Plex Sans',Arial,sans-serif; color:#121418; line-height:1.55; font-size:10.5pt; margin:0; }
  .rpt-head { display:flex; align-items:center; gap:11px; border-bottom:3px solid #c6ed47; padding-bottom:10px; margin-bottom:20px; }
  .rpt-head svg { width:26px; height:26px; flex:none; }
  .rpt-brand { font-weight:600; font-size:15pt; letter-spacing:-.3px; color:#121418; }
  .rpt-meta { margin-left:auto; font-family:'IBM Plex Mono',monospace; font-size:8pt; color:#5a5f68; text-align:right; line-height:1.5; }
  h1 { font-size:20pt; font-weight:500; letter-spacing:-.6px; margin:2px 0 4px; color:#121418; }
  h2 { font-family:'IBM Plex Mono',monospace; font-weight:500; font-size:8.5pt; letter-spacing:1.4px; text-transform:uppercase; color:#40731a; border-bottom:1px solid #ebeae4; padding-bottom:4px; margin:22px 0 9px; }
  h3 { font-size:12pt; font-weight:600; margin:15px 0 3px; color:#121418; }
  p { margin:7px 0; }
  em { color:#40731a; font-style:italic; }
  table { width:100%; border-collapse:collapse; margin:9px 0; font-size:9.5pt; page-break-inside:avoid; }
  th { text-align:left; font-family:'IBM Plex Mono',monospace; font-weight:500; font-size:7.5pt; text-transform:uppercase; letter-spacing:.5px; color:#5a5f68; border-bottom:1.5px solid #121418; padding:5px 10px 5px 0; }
  td { padding:6px 10px 6px 0; border-bottom:1px solid #ebeae4; vertical-align:top; }
  ul { margin:6px 0; padding-left:20px; }
  li { margin:3px 0; }
  .chip { display:inline-block; border:1px solid #40731a; border-radius:20px; padding:3px 12px; font-family:'IBM Plex Mono',monospace; font-size:9pt; color:#40731a; }
  .rpt-foot { margin-top:28px; padding-top:10px; border-top:1px solid #ebeae4; font-family:'IBM Plex Mono',monospace; font-size:7.5pt; color:#6b7079; }
  a { color:#40731a; text-decoration:none; }
`;
const MARK = '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M26.67,73.33 A33,33 0 1 1 73.33,73.33" stroke="#40731a" stroke-width="8" stroke-linecap="round"/><circle cx="73.33" cy="73.33" r="4.4" fill="#40731a"/><circle cx="50" cy="50" r="8.5" fill="#40731a"/></svg>';

// Build the report and open the print dialog. `dateStr` is passed in (the caller stamps it with
// new Date() in the browser at click time) so this stays pure and testable. The page goes in through
// the iframe's srcdoc attribute, and it prints once the iframe has loaded.
export function printReport(title: string, subtitle: string, innerHtml: string, dateStr: string, note?: string): void {
  const doc =
    `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>${REPORT_CSS}</style></head><body>` +
    `<div class="rpt-head">${MARK}<span class="rpt-brand">Isvara</span>` +
    `<span class="rpt-meta">${esc(subtitle)}<br>${esc(dateStr)} &middot; isvara.io${note ? `<br>${esc(note)}` : ''}</span></div>` +
    innerHtml +
    `<div class="rpt-foot">Generated with the Isvara tools at isvara.io/tools, grounded in the Isvara private-cloud guide. It reflects the inputs you provided.${note ? ` ${esc(note)}` : ''}</div>` +
    `</body></html>`;
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
  const cleanup = () => { try { document.body.removeChild(iframe); } catch { /* already gone */ } };
  iframe.onload = () => {
    const cw = iframe.contentWindow;
    if (!cw) { cleanup(); return; }
    cw.addEventListener('afterprint', cleanup);
    const print = () => setTimeout(() => { try { cw.focus(); cw.print(); } catch { /* print blocked */ } setTimeout(cleanup, 60000); }, 200);
    // Print once the report's fonts are in (or after 3 s regardless).
    if (cw.document.fonts) Promise.race([cw.document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]).then(print);
    else print();
  };
  iframe.srcdoc = doc;
  document.body.appendChild(iframe);
}
