// The site map as an agent reads it (R-MCP-005): the rows of spec/site-map.md that exist on this deployment. Pure, so a test runs on a fixture map.

/** The rows of the map's tables: address, the page's name and who it is for, status and the milestone that builds it. */
export function rowsOf(text) {
  return text.split('\n').filter((l) => /^\|\s*`\//.test(l)).map((l) => {
    const cells = l.split('|').slice(1, -1).map((c) => c.trim());
    const [status = '', builtIn = ''] = (cells[2] || '').split(/,\s*/);
    const who = (cells[1].match(/ For: ([^.]+)\.$/) || [])[1] || '';
    const name = cells[1].replace(/ For: [^.]+\.$/, '').trim();
    return { address: cells[0].replace(/^`|`$/g, ''), name, who, status, builtIn };
  });
}

/** The pages that exist on this deployment: no page that is planned, and, on the live site, no page that is parallel only. */
export function pagesOn(rows, isLive) {
  return rows.filter((r) => r.status === 'live' || (r.status === 'parallel only' && !isLive));
}
