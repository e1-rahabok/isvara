import { Home } from '@/user-interface/screens/Home';
import books from '@/book/books.json';
import bookMap from '@/book/book-map.json';
import { learnAddresses } from '@/site-logic/book-reading/learnModels';
import { VCENTER_PATH, VCENTER_SOURCE, vcenterLive } from '@/site-logic/common/applications';
import { PCM_DEMO_HREF } from '@/site-logic/common/pcmDemo';
import { entries as whatsNewEntries } from '@/site-logic/weekly-changes/whatsNew';
import { QUOTES, quoteNow } from '@/site-logic/practice/quotes';
import leaders from '@/book/leaders.json';
import { correctionFor } from '@/site-logic/practice/correction.mjs';
import { QuoteOfTheWeek } from '@/user-interface/screens/QuoteOfTheWeek';
import { pageBuilt } from '@/site-logic/common/builtPages';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';
import { faqJsonLd, productJsonLd } from '@/site-logic/common/homeJsonLd.mjs';

// The home's title, description and canonical are the site defaults in app/layout.tsx.
// The structured data of the home page is built in site-logic/common/homeJsonLd.mjs from wording/home.md.

export default function Page() {
  const words = loadWording(['home', 'common']);
  const wording = (file: string, entry: string, values?: Record<string, string | number>) => words[file][entry].replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (_m, key: string) => String(values?.[key]));
  // A topic of the Book's starts is a link only where its course exists; the Your own vCenter card shows only once its hosted copy is in the build.
  const courses = new Set(learnAddresses());
  const starts = (bookMap as { starts: { id: string; name: string; topics: { id: string; name: string }[] }[] }).starts.map((s) => ({
    id: s.id,
    name: s.name,
    topics: s.topics.map((t) => ({ id: t.id, name: t.name, href: courses.has(`/learn/${t.id}`) ? `/learn/${t.id}` : null })),
  }));
  const parts = (books as { id: string; title: string; altitude: string }[]).map((b) => ({ id: b.id, name: b.id === 'exec-summary' ? b.title : wording('home', 'part-name', { title: b.title, altitude: b.altitude }), altitude: b.altitude }));
  const applications = { pcmDemo: PCM_DEMO_HREF, vcenter: vcenterLive() ? { hosted: VCENTER_PATH, source: VCENTER_SOURCE } : null };
  const now = quoteNow();
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(faqJsonLd(wording))}</script>
      <script type="application/ld+json">{JSON.stringify(productJsonLd(wording, books))}</script>
      <WordingProvider files={words}>
      <Home
        starts={starts}
        parts={parts}
        entries={whatsNewEntries()}
        applications={applications}
        built={{ practiceWeek: pageBuilt('/practice/week'), leaders: pageBuilt('/leaders'), tco: pageBuilt('/tools/tco-calculator') }}
        quote={<QuoteOfTheWeek items={QUOTES.map((w) => ({ subject: w.subject, quote: w.quote, strike: w.strike, source: w.source, correction: correctionFor(w, leaders) as string | null }))} initial={{ index: now.index, id: now.id }} />}
      />
      </WordingProvider>
    </>
  );
}
