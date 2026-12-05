import type { Metadata } from 'next';
import { Leaders } from '@/user-interface/screens/Leaders';
import type { LeaderRow } from '@/user-interface/screens/LeaderRows';
import leaders from '@/book/leaders.json';
import { quoteNow } from '@/site-logic/practice/quotes';
import { OG_IMAGE } from '@/site-logic/common/seo';

// CIO brief (R-SITE-014): the author's SP5 corrections on one page, from build/website/book/leaders.json.
const TITLE = 'CIO brief: from reactive to proactive';
const DESC = 'The author’s eleven SP5 corrections on one page, each with the Book section behind it where the Book has one: from reactive to proactive, from alert-driven to insight-driven.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/leaders' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, description: DESC, url: '/leaders' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

export default function Page() {
  // A struck line is Claude's wording: it leaves the server only when the author has accepted it, so the page's source holds none before then.
  const rows = (leaders as LeaderRow[]).map((r) => ({ ...r, strike: r.accepted === true ? r.strike : null }));
  return <Leaders rows={rows} weekHref={`/week/${quoteNow().id}`} />;
}
