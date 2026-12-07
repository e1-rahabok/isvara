// Reads one wording file of build/website/wording/ (R-WORDING-002). Plain JavaScript so the loader, the check and the tests share one reader.
//
// A file is: a first line "# <Page name>", lines for the author, then entries. An entry is a second-level heading (its name:
// lowercase letters, digits and hyphens), a comment line "<!-- Shown: ... -->", and the value up to the next heading.
// A blank line starts a new paragraph. Other comment lines are for the author and are dropped.

const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * @param {string} text
 * @returns {{ title: string, entries: { name: string, shown: string, value: string, line: number, long: boolean }[], problems: { line: number, entry: string, message: string }[] }}
 */
export function parseWording(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const entries = [];
  const problems = [];
  const seen = new Set();
  let title = '';
  let current = null;
  const finish = () => {
    if (!current) return;
    // Comments are for the author: a comment may span lines or sit inside a line, and is dropped. The one that starts "Shown:" says where the entry appears.
    let shown = '';
    let body = '';
    let rest = current.body.join('\n');
    for (;;) {
      const open = rest.indexOf('<!--');
      if (open < 0) { body += rest; break; }
      const close = rest.indexOf('-->', open + 4);
      body += rest.slice(0, open);
      if (close < 0) { problems.push({ line: current.line, entry: current.name, message: 'has a comment that never ends with -->' }); break; }
      const m = rest.slice(open + 4, close).trim().match(/^Shown:\s*([\s\S]+)$/);
      if (m) shown = m[1].replace(/\s+/g, ' ').trim();
      rest = rest.slice(close + 3);
    }
    const value = body.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    // A long-prose entry (R-WORDING-002) says so in its Shown comment and may use Markdown.
    const long = /^Long text\./.test(shown);
    entries.push({ name: current.name, shown, value, line: current.line, long });
    if (!shown) problems.push({ line: current.line, entry: current.name, message: 'has no "<!-- Shown: ... -->" comment that says where the text appears' });
    // In a long-prose entry an angle bracket inside a fenced block or a code mark is allowed (a command may hold <version>); outside code a tag fails.
    const prose = long ? value.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]*`/g, '') : value;
    if (/<[a-zA-Z/!][^>]*>/.test(prose)) problems.push({ line: current.line, entry: current.name, message: long ? 'holds a tag outside a code mark; a long-prose value may use Markdown, never HTML' : 'holds a tag; a value is plain text' });
    current = null;
  };
  lines.forEach((raw, i) => {
    const line = i + 1;
    const h1 = raw.match(/^# (.+)$/);
    if (h1 && !title && !current) { title = h1[1].trim(); return; }
    const h2 = raw.match(/^## (.*)$/);
    if (h2) {
      finish();
      const name = h2[1].trim();
      if (!NAME.test(name)) problems.push({ line, entry: name, message: 'the name must use lowercase letters, digits and hyphens only' });
      if (seen.has(name)) problems.push({ line, entry: name, message: 'the name is used twice in this file' });
      seen.add(name);
      current = { name, body: [], line };
      return;
    }
    if (!current) return; // the lines for the author before the first entry
    current.body.push(raw);
  });
  finish();
  if (!title) problems.push({ line: 1, entry: '', message: 'the first line must be "# <Page name>"' });
  return { title, entries, problems };
}

/** The placeholders of a value: the words in braces. */
export const placeholdersOf = (value) => [...new Set([...value.matchAll(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g)].map((m) => m[1]))];
