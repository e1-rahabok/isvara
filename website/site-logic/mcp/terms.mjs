// Agent E2's terms as an agent looks them up (R-MCP-006): the glossary, the misreadings, the metric names and the catalog's rows that
// match a word. Pure over the shape of `searchTerms` in scripts/lib/export-reader.mjs, so a test runs on a fixture export.

const low = (s) => String(s ?? '').toLowerCase();

/** Rows of the catalog's sections: every object in a list, with the name of its document. */
export function catalogRows(catalog) {
  const rows = [];
  const walk = (doc, v) => {
    if (Array.isArray(v)) { for (const x of v) { if (x && typeof x === 'object' && !Array.isArray(x)) rows.push({ doc, row: x }); else walk(doc, x); } }
    else if (v && typeof v === 'object') for (const x of Object.values(v)) walk(doc, x);
  };
  for (const [doc, sections] of Object.entries(catalog ?? {})) walk(doc, sections);
  return rows;
}

const NAMES = ['metric', 'key', 'name', 'counter', 'label', 'term', 'id'];
const rowName = (row) => NAMES.map((n) => row[n]).find((v) => typeof v === 'string') ?? '';

/**
 * The entries that name `word`: glossary terms (by term or another name), misreadings and metric names (by title), and rows of the
 * thresholds documents of the catalog (by name). At most `max` of each kind.
 */
export function lookup(terms, word, max = 8) {
  const w = low(word).trim();
  if (w.length < 2) return { glossary: [], misreadings: [], metrics: [], catalog: [] };
  const named = (names) => names.some((n) => low(n).includes(w));
  return {
    glossary: terms.glossary.filter((g) => named([g.term, ...(g.also ?? [])])).slice(0, max).map((g) => ({ term: g.term, meaning: g.meaning, also: g.also ?? [], file: g.file || null })),
    misreadings: terms.misreadings.filter((m) => named([m.title])).slice(0, max).map((m) => ({ file: m.id, title: m.title, text: m.text })),
    metrics: terms.metricNames.filter((m) => named([m.title])).slice(0, max).map((m) => ({ file: m.id, title: m.title })),
    catalog: catalogRows(terms.catalog)
      .filter(({ doc, row }) => doc.startsWith('thresholds-') && named([rowName(row)]))
      .slice(0, max)
      .map(({ doc, row }) => ({ catalog: doc, name: rowName(row), row, file: typeof row.kb === 'string' ? row.kb : null })),
  };
}

/** The catalog documents with their row counts, and one page of the rows of all of them, `size` rows to a page. */
export function catalogPage(catalog, page, size = 40) {
  const rows = catalogRows(catalog);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const p = Math.min(Math.max(1, Number.isInteger(page) ? page : 1), pages);
  return { page: p, pages, total: rows.length, rows: rows.slice((p - 1) * size, p * size) };
}
