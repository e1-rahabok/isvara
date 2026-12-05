// The site map as an agent reads it (R-MCP-005): the rows of requirements/site-map.md that exist on this deployment. Pure, so a test runs on a fixture map.

/** A page's name for a reader: milestone names M4, M7 or M3.6 become plain words. */
export function plain(name) {
  return name
    .replace(/, rebuilt in M\d+(\.\d+)?/g, ', rebuilt later')
    .replace(/; M\d+(\.\d+)? moves it to Agent E2/g, '; later it moves to Agent E2')
    .replace(/\bM\d+(\.\d+)? removes it and redirects it/g, 'Later it is removed and redirected')
    .replace(/\bM\d+(\.\d+)? replaces it with (`[^`]+`) and redirects it/g, 'Later it is replaced by $2 and redirected')
    .replace(/\bM\d+(\.\d+)? (redirects|removes) it/g, (m, v) => `Later it is ${v === 'redirects' ? 'redirected' : 'removed'}`)
    .replace(/\s*\(?\bM\d+(\.\d+)?\b\)?/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** The rows of the map's tables: address, the page's name and who it is for, status and the milestone that builds it. */
export function rowsOf(text) {
  return text.split('\n').filter((l) => /^\|\s*`\//.test(l)).map((l) => {
    const cells = l.split('|').slice(1, -1).map((c) => c.trim());
    const [status = '', builtIn = ''] = (cells[2] || '').split(/,\s*/);
    const who = (cells[1].match(/ For: ([^.]+)\.$/) || [])[1] || '';
    const name = cells[1].replace(/ For: [^.]+\.$/, '').trim();
    return { address: cells[0].replace(/^`|`$/g, ''), name: plain(name), who, status, builtIn };
  });
}

/** The pages that exist on this deployment: no page that is planned, and, on the live site, no page that is parallel only. */
export function pagesOn(rows, isLive) {
  return rows.filter((r) => r.status === 'live' || (r.status === 'parallel only' && !isLive));
}
