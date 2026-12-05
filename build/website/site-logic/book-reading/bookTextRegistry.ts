// The string of HTML of a Book page, handed from the page that draws it on the server to the component that puts it in the page (user-interface/reader/BookText.tsx).
// Both run in one process but in two layers of the build, so the string passes through the process, not through the page's data.
type Registry = Map<string, string>;

export const bookTextRegistry = (): Registry => ((globalThis as { __bookText?: Registry }).__bookText ??= new Map());

/** Keeps the text for the draw that follows, and the last 64 pages only. */
export function keepBookText(id: string, html: string): void {
  const r = bookTextRegistry();
  r.set(id, html);
  while (r.size > 64) r.delete(r.keys().next().value as string);
}
