// A Book page paints its text before it loads the script that makes it interactive (R-PERF-001). Build use only.
//
// Next puts the page's scripts in the HTML as `async` tags, and the browser fetches and runs them while it is still drawing the first text: on a phone
// the script's bytes and its run compete with that first paint (on the lab's mobile profile the text's paint estimate fell from 2.1 to 2.5 seconds
// to 1.6 to 1.9 seconds when they waited). Here each of those tags becomes an inert tag, and one small inline script, which runs after the first frame
// has been drawn, makes them real, in the order they were written. A visitor with no script sees the same page as before; the tags stay in the HTML
// as inert tags, so the size check still counts their files.

// Only the opening tag is rewritten; the closing tag that follows it stays as it is.
const SCRIPT_OPEN = /<script\b[^>]*>/gi;
const PRELOAD = /<link rel="preload" as="script"[^>]*>/gi;

export const LOADER = 'function l(){if(l.d)return;l.d=1;document.querySelectorAll(\'script[type="text/deferred"]\').forEach(function(o){var s=document.createElement("script");s.src=o.getAttribute("src");s.async=false;if(o.id)s.id=o.id;document.body.appendChild(s)})}requestAnimationFrame(function(){setTimeout(l,0)});setTimeout(l,2000)';

/** The page's HTML with its scripts held until after the first frame. A page with no async script is returned as it is. */
export function deferScripts(html) {
  if (html.includes('type="text/deferred"')) return html;
  let n = 0;
  const out = html.replace(SCRIPT_OPEN, (tag) => {
    const src = /\ssrc="([^"]+)"/.exec(tag)?.[1];
    if (!src || /\bnoModule\b/i.test(tag) || !/\basync\b/i.test(tag)) return tag;
    n++;
    const id = /\sid="([^"]*)"/.exec(tag)?.[1];
    return `<script type="text/deferred" src="${src}"${id ? ` id="${id}"` : ''}>`;
  });
  if (!n) return html;
  return out.replace(PRELOAD, '').replace('</body>', `<script>${LOADER}</script></body>`);
}
