// CSV into rows, honouring quoted fields (embedded commas, quotes and line breaks). The delimiter is
// whichever of , ; or tab the header line uses most, because RVTools and VCF Operations both follow
// the machine's list separator, which is ";" in much of Europe. A UTF-8 byte-order mark is dropped.
export function csvRows(text: string): string[][] {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const nl = text.indexOf('\n');
  const head = nl < 0 ? text : text.slice(0, nl);
  const delim = [',', ';', '\t'].reduce((a, d) => (head.split(d).length > head.split(a).length ? d : a), ',');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}
