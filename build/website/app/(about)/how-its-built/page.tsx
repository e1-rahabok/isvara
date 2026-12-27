import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { BASE } from '@/site-logic/tutorial/tutorial.mjs';
import { chapters, steps } from '@/site-logic/tutorial/load';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { MONO } from '@/user-interface/frame/ui';
import { settings as answerService } from '@/site-logic/answering/agentE2.mjs';
import { storeConnected } from '@/site-logic/common/redis';
import { buildArchitecture } from '@/site-logic/infographics/architectureView';
import { ArchitectureMap } from '@/user-interface/infographics/ArchitectureMap';
import { BuiltWith } from '@/user-interface/infographics/BuiltWith';
import { loadWording } from '@/site-logic/wording/load';

export const dynamic = 'force-dynamic';

const FILES = ['how-its-built'];
const wordsOf = () => {
  const files = loadWording(FILES);
  return (file: string, entry: string): string => {
    const value = files[file]?.[entry];
    if (value === undefined) throw new Error(`wording/${file}.md has no entry ${entry}`);
    return value;
  };
};

export function generateMetadata(): Metadata {
  const wording = wordsOf();
  const TITLE = wording('how-its-built', 'browser-title');
  const DESC = wording('how-its-built', 'browser-description');
  return {
    title: TITLE,
    description: DESC,
    alternates: { canonical: BASE },
    openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: BASE },
    twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
  };
}

/** A small drawing for the card of each step, on a 24 x 24 grid, in one neutral colour: blue, orange and green have a meaning in the pictures of the
 *  tutorial, and a card has none of them. */
const DRAWINGS = [
  'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6', // the rules file
  'M4 4h16v11H11l-5 5v-5H4z M9 9.500h6', // what you say
  'M9 6h11 M9 12h11 M9 18h11 M4 6h1 M4 12h1 M4 18h1', // the requirements
  'M3 4h5v5H3z M9.500 4h5v5h-5z M16 4h5v5h-5z M3 11h5 M9.500 11h5 M16 11h5 M3 15h5 M9.500 15h5 M16 15h5', // one row built across every part
  'M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 1 0 0 -13z M15.500 15.500L21 21 M8 10.500l2 2l3.500 -4', // a test
  'M4 12a8 8 0 0 1 14 -5.300 M18 3v4h-4 M20 12a8 8 0 0 1 -14 5.300 M6 21v-4h4', // again
];
/** The first two steps are done once; the others repeat for each piece of work. */
const ONCE = 2;

const label: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
const panel: React.CSSProperties = { padding: '18px 20px', borderRadius: '12px', border: '1px solid rgba(var(--line-rgb),.14)', background: 'var(--panel)' };
const linkStyle: React.CSSProperties = { display: 'inline-block', fontSize: '14.5px', lineHeight: 1.45, textDecoration: 'underline', textUnderlineOffset: '3px', color: 'var(--ink3)' };

// The front page of the tutorial (R-CONTENT-022, R-CONTENT-035): the six steps as cards, each with its chapters, then how Isvara works (R-CONTENT-030).
// It has no sidebar, because the cards are the contents.
export default function SpecDrivenDevelopment() {
  const wording = wordsOf();
  // What the deployment has connected is read when the page is served: the settings that Ask and the stores read (R-CONTENT-030).
  const view = buildArchitecture(wording, { answer: Boolean(answerService()), store: storeConnected() });
  const titles = new Map(chapters().map((c) => [c.slug, c.title]));
  const { before, steps: six, more } = steps();
  const lines = [
    wording('how-its-built', 'step-1'),
    wording('how-its-built', 'step-2'),
    wording('how-its-built', 'step-3'),
    wording('how-its-built', 'step-4'),
    wording('how-its-built', 'step-5'),
    wording('how-its-built', 'step-6'),
  ];
  const cards = six.map((s, i) => ({ ...s, n: i + 1, title: titles.get(s.page) ?? s.page, line: lines[i] }));
  const chapterLink = (slug: string) => <Link href={`${BASE}/${slug}`} className="h-text-accent" style={linkStyle}>{titles.get(slug)}</Link>;
  const group = (name: string, own: typeof cards, min: number, loop: boolean) => (
    <section aria-label={name} data-step-group style={{ marginTop: '30px' }}>
      <div style={{ ...label, display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span>{name}</span>
        {loop && <span aria-hidden="true" style={{ fontSize: '17px', lineHeight: 1 }}>↺</span>}
      </div>
      <ol start={own[0].n} style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))`, columnGap: '14px', rowGap: 0 }}>
        {own.map((c) => (
          <li key={c.page} data-step-card={c.page} style={{ ...panel, margin: '0 0 14px', display: 'grid', gridRow: 'span 2', gridTemplateRows: 'subgrid', minWidth: 0 }}>
            <Link href={`${BASE}/${c.page}`} className="h-text-accent" style={{ display: 'block', textDecoration: 'none', color: 'var(--ink)' }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontFamily: MONO, fontSize: '14px', color: 'var(--mute)' }}>{c.n}</span>
                <svg data-card-drawing aria-hidden="true" width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="var(--mute)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={DRAWINGS[c.n - 1]} /></svg>
              </span>
              <span data-card-title style={{ display: 'block', marginTop: '4px', fontSize: '19px', fontWeight: 600, letterSpacing: '-.01em', lineHeight: 1.3 }}>{c.title}</span>
              <span style={{ display: 'block', marginTop: '6px', fontSize: '15.5px', lineHeight: 1.5, color: 'var(--ink3)' }}>{c.line}</span>
            </Link>
            <ul data-step-chapters style={{ listStyle: 'none', margin: 0, padding: '14px 0 0', display: 'grid', alignContent: 'start', gridTemplateColumns: own.length > ONCE ? '1fr' : 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: '7px 18px' }}>
              {c.chapters.map((slug) => <li key={slug} style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.45 }}>{chapterLink(slug)}</li>)}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
  return (
    <div className="sig-site prose sig-prose">
      <h1>{wording('how-its-built', 'page-title')}</h1>
      <p style={{ fontSize: 'clamp(21px,2.1vw,26px)', lineHeight: 1.35, color: 'var(--ink)' }}>{wording('how-its-built', 'page-lead')}</p>
      <p>{wording('how-its-built', 'page-intro')}</p>
      <p style={{ marginTop: '24px' }}>
        <Link href={`${BASE}/${cards[0].page}`} className="h-fill" style={{ display: 'inline-block', padding: '13px 22px', borderRadius: '10px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '16px', fontWeight: 600, textDecoration: 'none' }}>{wording('how-its-built', 'start-button')}</Link>
      </p>

      <h2>{wording('how-its-built', 'steps-heading')}</h2>
      {group(wording('how-its-built', 'start-label'), cards.slice(0, ONCE), 340, false)}
      {group(wording('how-its-built', 'loop-label'), cards.slice(ONCE), 250, true)}

      <div style={{ ...label, marginTop: '30px' }}>{wording('how-its-built', 'also-label')}</div>
      <p data-more-to-read style={{ marginTop: '10px' }}>
        {[...before, ...more].map((slug) => <span key={slug}>{chapterLink(slug)}{' · '}</span>)}
        <Link href={`${BASE}/templates`} className="h-text-accent" style={linkStyle}>{wording('how-its-built', 'templates-link')}</Link>
      </p>

      <ArchitectureMap view={view} />
      <BuiltWith view={view} />
    </div>
  );
}
