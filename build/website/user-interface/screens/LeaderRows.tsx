import Link from 'next/link';

// The eleven corrections of /leaders (R-SITE-014), one row each. A struck line shows only on a row the author has accepted; a row with
// no section shows its line and no link. On paper the title of each link's section is written out beside it, in words and with no address (T-SITE-014b).
export type LeaderRow = { n: number; line: string; strike: string | null; accepted: boolean; method: boolean; section: { title: string; href: string } | null };

const MONO = 'var(--font-mono, ui-monospace, monospace)';

const PRINT_CSS = `.leaders-print{display:none}@media print{.leaders-print{display:inline;font-family:${MONO};font-size:11px;word-break:break-all}.leaders-screen{display:none!important}}`;

// `readBook` is the words of the link to the Book section; the page that renders the rows reads them from the wording folder.
export function LeaderRows({ rows, readBook }: { rows: LeaderRow[]; readBook: string }) {
  return (
    <>
      <style>{PRINT_CSS}</style>
      <ol style={{ listStyle: 'none', margin: '0', padding: '0', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
        {rows.map((r) => (
          <li key={r.n} data-leader-row={r.n} style={{ display: 'flex', gap: '16px', padding: '22px 0', borderBottom: '1px solid rgba(var(--line-rgb),.14)', breakInside: 'avoid' }}>
            <span style={{ flex: 'none', minWidth: '22px', fontFamily: MONO, fontSize: '12px', color: 'var(--dim)' }}>{r.n}</span>
            <div style={{ minWidth: '0' }}>
              {r.accepted && r.strike && (
                <p data-strike style={{ margin: '0 0 8px', fontSize: '15px', color: 'var(--mute)' }}><s>{r.strike}</s></p>
              )}
              <p data-source="author" style={{ margin: '0', fontSize: '19px', lineHeight: '1.5', letterSpacing: '-.01em' }}>{r.line}</p>
              {r.section && (
                <p style={{ margin: '10px 0 0', fontSize: '14.5px' }}>
                  <Link prefetch={false} href={r.section.href} className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>{readBook}</Link>
                  <span className="leaders-print"> {r.section.title}</span>
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
