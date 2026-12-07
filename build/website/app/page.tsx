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

// The home's title, description and canonical are the site defaults in app/layout.tsx.
// FAQ structured data (GEO): concise, accurate answers to the questions Ask is built to answer,
// so generative engines can surface and cite them. Facts mirror site-logic/answering/tools.ts and the books.
const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': 'https://isvara.io/#faq',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is a busy VM the same as a slow one?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Utilisation is not contention. A VM can run hot at high CPU or memory usage and still be fast; slowness shows up as contention, for example CPU ready time above 2.5% or memory and disk latency past their thresholds.',
      },
    },
    {
      '@type': 'Question',
      name: 'What are the four SLI thresholds for a private cloud?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'CPU ready time 2.5%, memory latency 1.0%, disk latency 10 ms, and transmit-dropped packets 0. Crossing any one of these is a service-level breach.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is the Isvara operations score?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'A four-band 0-100 score for a measured signal against the book thresholds: green is 75 or above, yellow 50 or above, orange 25 or above, and red below 25.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is Ask?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Ask is the question page of Isvara. It sends your private-cloud operations question to Agent E2, the assistant built on the author\'s knowledge files, and shows the answer with the files it used. It does not search the web or call Broadcom\'s documentation.',
      },
    },
  ],
};

// Product + guide structured data (SEO/GEO): classify Isvara as a free IT-operations web app, the
// field guide as an authoritative Book, and disambiguate the name from the Sanskrit term Ishvara.
// No visible page text changes.
const SITE = 'https://isvara.io';
const productLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['SoftwareApplication', 'WebApplication'],
      '@id': `${SITE}/#app`,
      name: 'Isvara',
      alternateName: 'Isvara private cloud operations guide and co-pilot',
      applicationCategory: 'BusinessApplication',
      applicationSubCategory: 'IT Operations Management',
      operatingSystem: 'Web',
      url: `${SITE}/`,
      description:
        'Isvara is a private cloud operations field guide and question page (Ask) for VMware Cloud Foundation, vSphere, ESXi and vSAN: service-level indicators and thresholds, capacity planning, dashboards, alerts, reports and performance metrics.',
      disambiguatingDescription:
        'Isvara here is the private-cloud operations product and reading site for VMware Cloud Foundation and vSphere, not the Sanskrit term Ishvara / Isvara.',
      isPartOf: { '@id': `${SITE}/#website` },
      publisher: { '@id': `${SITE}/#org` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      audience: {
        '@type': 'Audience',
        audienceType:
          'Cloud architects, platform and infrastructure engineers, VMware administrators, SREs and IT operations leaders',
      },
      featureList: [
        'Ask: answers from Agent E2 with the knowledge files it used',
        'Capacity planning calculator',
        'Failover capacity, super metric and dashboard blueprint tools',
        'Full private-cloud field guide (Concepts, Consumption, Counters, Miscellaneous)',
      ],
    },
    {
      '@type': 'Book',
      '@id': `${SITE}/#guide`,
      name: 'The Isvara private-cloud field guide',
      about: ['VMware Cloud Foundation', 'vSphere', 'vSAN', 'private cloud operations'],
      inLanguage: 'en-GB',
      // The people who wrote it (each book's byline), not an organisation: it is not an official Broadcom publication.
      author: [...new Set(books.flatMap((b) => b.byline.split(',')[0].split(' and ').map((n) => n.trim())))].map((name) => ({ '@type': 'Person', name })),
      publisher: { '@id': `${SITE}/#org` },
      isAccessibleForFree: true,
      url: `${SITE}/guide`,
      hasPart: [
        { '@type': 'Chapter', name: 'Executive Summary', url: `${SITE}/read/exec-summary` },
        { '@type': 'Chapter', name: 'Part 1: Concepts', url: `${SITE}/read/part-1` },
        { '@type': 'Chapter', name: 'Part 2: Consumption', url: `${SITE}/read/part-2` },
        { '@type': 'Chapter', name: 'Part 3: Counters', url: `${SITE}/read/part-3` },
        { '@type': 'Chapter', name: 'Part 4: Miscellaneous', url: `${SITE}/read/part-4` },
      ],
    },
  ],
};

export default function Page() {
  // A topic of the Book's starts is a link only where its course exists; the Your own vCenter card shows only once its hosted copy is in the build.
  const courses = new Set(learnAddresses());
  const starts = (bookMap as { starts: { id: string; name: string; topics: { id: string; name: string }[] }[] }).starts.map((s) => ({
    id: s.id,
    name: s.name,
    topics: s.topics.map((t) => ({ id: t.id, name: t.name, href: courses.has(`/learn/${t.id}`) ? `/learn/${t.id}` : null })),
  }));
  const parts = (books as { id: string; title: string; altitude: string }[]).map((b) => ({ id: b.id, name: b.id === 'exec-summary' ? b.title : `${b.title} · ${b.altitude}`, altitude: b.altitude }));
  const applications = { pcmDemo: PCM_DEMO_HREF, vcenter: vcenterLive() ? { hosted: VCENTER_PATH, source: VCENTER_SOURCE } : null };
  const now = quoteNow();
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
      <script type="application/ld+json">{JSON.stringify(productLd)}</script>
      <WordingProvider files={loadWording(['home', 'common'])}>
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
