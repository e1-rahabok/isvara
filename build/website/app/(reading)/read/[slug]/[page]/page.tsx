import type { Metadata } from 'next';
import { Fragment } from 'react';
import Link from '@/user-interface/frame/PageLink';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import books from '@/book/books.json';
import bookIndex from '@/book/chapter-index.json';
import edition from '@/book/edition.json';
import pageDates from '@/book/page-dates.json';
import { pagesForBook, sectionsForPage } from '@/site-logic/book-reading/chapterIndex';
import { addressOfEntry, numbered, outlineForBook } from '@/site-logic/book-reading/bookOutline';
import { chapterComponents, pageMarkdown } from '@/site-logic/book-reading/chapterMarkdown';
import { PARTS } from '@/user-interface/frame/model';
import { MONO } from '@/user-interface/frame/ui';
import { ReaderActions } from '@/user-interface/screens/ReaderActions';
import { HashResolver } from '@/user-interface/reader/HashResolver';
import { ChapterNav } from '@/user-interface/reader/ChapterNav';
import { ReaderLightbox } from '@/user-interface/reader/Lightbox';
import { WriteButtons } from '@/user-interface/learn/WriteButtons';
import { ReaderOutline } from '@/user-interface/reader/Outline';
import { ReaderSelectToAsk } from '@/user-interface/reader/SelectToAsk';
import { ReaderSession } from '@/user-interface/reader/ReaderSession';
import { noteEntries, notesOfPage } from '@/site-logic/book-reading/notesData';
import { noteHref } from '@/site-logic/book-reading/notes.mjs';
import { CourseTrail } from '@/user-interface/reader/CourseTrail';
import { courseModel, courseTopics } from '@/site-logic/book-reading/learnModels';
import { diagramsForPage } from '@/site-logic/infographics/diagramData';
import { coursesOfPage, linkTargets, linkTitles } from '@/site-logic/book-reading/pageFrame.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';

/** The chapters of the four counters, where the reader can score a reading of that counter. */

// A chapter page of the guide: one Markdown slice of a book (site-logic/book-reading/chapterMarkdown, the same tables
// and figures everywhere), set in the Signal three-column reading layout. Every page is prerendered;
// the client parts live in user-interface/reader (chapter grounding for Ask + continue-reading, the
// figure lightbox, select-to-ask, and the outline's scroll-spy).
type Book = { id: string; title: string; altitude: string; byline: string; file: string };

const SITE_URL = 'https://isvara.io';
const MEDIA_BASE = process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '';

// Stamp when this page's static HTML was generated, used as the TechArticle dateModified (a
// freshness signal for search and AI answer-engines). Consistent with sitemap.ts, which stamps
// lastModified at build the same way. Invisible to readers.
const BUILT_ISO = new Date().toISOString();

const DESCRIPTIONS: Record<string, string> = {
  'exec-summary':
    'The whole idea of running a private cloud on VMware Cloud Foundation and vSphere: what good operations looks like, SLAs, and the operations score. The executive summary of the Isvara guide.',
  'part-1':
    'The concepts of private-cloud operations on VMware Cloud Foundation and vSphere: the pillars of operations management and a new paradigm for multi-cloud. Part 1 of the Isvara guide.',
  'part-2':
    'Putting the concepts to work: the dashboards, alerts and reports that operate a private cloud on VMware Cloud Foundation and vSphere, for each persona. Part 2 of the Isvara guide.',
  'part-3':
    'The reference counters: every vSphere performance metric across the consumer and provider realms, with the SLI thresholds and the operations score. Part 3 of the Isvara guide.',
  'part-4':
    'Supporting material for private-cloud operations: query techniques for building your own metrics and views, plus the terminology. Part 4 of the Isvara guide.',
};

// Search-intent metadata per chapter page. The title carries the Part's domain keyword (PART_TOPIC)
// in place of the bare "Part N", and the description is built from the chapter's own sub-section
// headings — unique per chapter and keyword-rich — falling back to the crafted per-Part summary when
// a page has no sub-sections (the Part landing pages). This is head/JSON-LD metadata ONLY: the reader
// UI, sidebar, in-page anchors and Ask citations use pg.title and the page/anchor slugs directly, so
// tuning these strings changes nothing a reader interacts with.
const PART_TOPIC: Record<string, string> = {
  'exec-summary': 'private cloud operations',
  'part-1': 'operations concepts',
  'part-2': 'dashboards and alerts',
  'part-3': 'vSphere metrics',
  'part-4': 'operations reference',
};

// 155 keeps the finished string (plus the ellipsis) inside the 25-160 character meta-description
// bound the site holds itself to — Bing Webmaster flags anything longer, and both branches below
// were overshooting it (the sub-section branch clipped at 200, the fallback was not clipped at all).
function clip(s: string, n = 155): string {
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const sp = cut.lastIndexOf(' ');
  return (sp > 80 ? cut.slice(0, sp) : cut).replace(/[\s,;:.]+$/, '') + '…';
}

function chapterMeta(slug: string, page: string, bookTitle: string, pgTitle: string): { title: string; description: string } {
  const topic = PART_TOPIC[slug] ?? 'private cloud operations';
  const title = `${pgTitle} · ${topic} · Isvara`;
  // Sub-section headings on this page, minus the page's own heading (so it does not list itself).
  const subs = sectionsForPage(slug, page).map((s) => s.title).filter((t) => t && t !== pgTitle).slice(0, 4);
  const description = clip(
    subs.length
      ? `${pgTitle} in the Isvara guide to private cloud operations on VMware Cloud Foundation and vSphere. Covers ${subs.join(', ')}.`
      : `${pgTitle} — ${DESCRIPTIONS[slug] ?? `part of ${bookTitle}, the Isvara private-cloud guide.`}`,
  );
  return { title, description };
}


export const dynamicParams = false;

export function generateStaticParams() {
  return (books as Book[]).flatMap((b) => pagesForBook(b.id).map((p) => ({ slug: b.id, page: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; page: string }> }): Promise<Metadata> {
  const { slug, page } = await params;
  const book = (books as Book[]).find((b) => b.id === slug);
  const pg = pagesForBook(slug).find((p) => p.slug === page);
  if (!book || !pg) return {};
  const url = `/read/${slug}/${page}`;
  const { title: ogTitle, description } = chapterMeta(slug, page, book.title, pg.title);
  return {
    title: { absolute: ogTitle },
    description,
    alternates: { canonical: url },
    openGraph: { images: OG_IMAGE, type: 'article', title: ogTitle, description, url },
    twitter: { card: 'summary_large_image', title: ogTitle, description },
  };
}

const TARGETS = linkTargets(bookIndex as { title: string; href: string; level: number }[]);
const fmtDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const read = (book: string, page: string) => `/read/${book}/${page}`;
const label = (b: { id: string; title: string; altitude: string }) => (b.id === 'exec-summary' ? b.title : `${b.title} · ${b.altitude}`);

export default async function Page({ params }: { params: Promise<{ slug: string; page: string }> }) {
  const { slug, page } = await params;
  const bookList = books as Book[];
  const bIdx = bookList.findIndex((b) => b.id === slug);
  const book = bookList[bIdx];
  if (!book) notFound();
  const pages = pagesForBook(slug);
  const idx = pages.findIndex((p) => p.slug === page);
  if (idx === -1) notFound();
  const pg = pages[idx];
  const chapters = outlineForBook(slug);
  const outline = sectionsForPage(slug, page).map((o) => ({ anchor: o.anchor, title: o.title, level: o.level }));
  // Ask's grounding hint for this page, in the same form the old reader registered.
  const chapter = `${book.title} — ${pg.title} (${book.altitude})`;

  // Previous and next: the adjacent pages, then the adjacent books at a book's ends.
  type Adj = { href: string; title: string; kicker: string } | null;
  let prev: Adj = null, next: Adj = null;
  if (idx > 0) prev = { href: read(slug, pages[idx - 1].slug), title: numbered(pages[idx - 1].num, pages[idx - 1].title), kicker: '← Previous' };
  else if (bIdx > 0) {
    const pb = bookList[bIdx - 1], pp = pagesForBook(pb.id);
    if (pp.length) prev = { href: read(pb.id, pp[pp.length - 1].slug), title: label(pb), kicker: '← Previous' };
  }
  if (idx < pages.length - 1) next = { href: read(slug, pages[idx + 1].slug), title: numbered(pages[idx + 1].num, pages[idx + 1].title), kicker: 'Next →' };
  else if (bIdx < bookList.length - 1) {
    const nb = bookList[bIdx + 1], np = pagesForBook(nb.id);
    if (np.length) next = { href: read(nb.id, np[0].slug), title: label(nb), kicker: 'Next →' };
  }

  // R-CONTENT-006: the courses that use this page, and every lesson's title for "Next lesson".
  type UseLesson = { n: number; title: string; readFirst: { book: string; page: string; anchor: string }[]; sections: { book: string; page: string; anchor: string }[] };
  const courses = courseTopics().flatMap((id) => { const m = courseModel(id); return m ? [{ id, name: m.name, lessons: m.lessons as UseLesson[] }] : []; });
  const uses = coursesOfPage(courses, slug, page);
  // R-DIAGRAM-004: a diagram that lists this page is linked on the parallel site, marked as a draft; isvara.io shows none until the author has reviewed it.
  const diagrams = diagramsForPage(slug, page);
  const courseLessons = Object.fromEntries(courses.map((c) => [c.id, c.lessons.map((l) => ({ n: l.n, title: l.title }))]));
  // R-CONTENT-008: when the page's text last changed, and when a correction was made.
  const dates = (pageDates as Record<string, { changed: string; corrected?: string }>)[`${slug}/${page}`];

  const url = `${SITE_URL}/read/${slug}/${page}`;
  const { description } = chapterMeta(slug, page, book.title, pg.title);
  const articleLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${url}#article`,
        headline: `${pg.title} — ${book.title}`,
        name: pg.title,
        description,
        inLanguage: 'en-GB',
        url,
        // The book's authors from its byline, as people: the guide is not an official Broadcom publication.
        author: book.byline.split(',')[0].split(' and ').map((name) => ({ '@type': 'Person', name: name.trim() })),
        creditText: book.byline,
        publisher: { '@id': `${SITE_URL}/#org` },
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: ['VMware Cloud Foundation', 'vSphere', 'private cloud operations'],
        keywords: ['VMware Cloud Foundation', 'VCF', 'vSphere', 'private cloud operations', 'vSphere metrics', 'operations management'],
        image: `${SITE_URL}/opengraph-image`,
        dateModified: BUILT_ISO,
        isAccessibleForFree: true,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'The Guide', item: `${SITE_URL}/guide` },
          { '@type': 'ListItem', position: 3, name: book.title, item: `${SITE_URL}/read/${slug}/${pages[0].slug}` },
          { '@type': 'ListItem', position: 4, name: pg.title, item: url },
        ],
      },
    ],
  };

  const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
  const adjCard: React.CSSProperties = { display: 'block', padding: '18px 20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px' };

  return (
    <>
    {MEDIA_BASE && <link rel="preconnect" href={MEDIA_BASE} />}
    <script type="application/ld+json">{JSON.stringify(articleLd)}</script>
    <HashResolver book={slug} page={page} />
    <ReaderSession href={read(slug, page)} bookTitle={book.title} pageTitle={pg.title} chapter={chapter} />
    <ReaderLightbox />
    <ReaderSelectToAsk pageTitle={pg.title} />
    <main style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,4vw,64px)', maxWidth: '1360px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)', alignItems: 'flex-start' }}>
      <nav aria-label="The guide" className="sig-reader-nav" style={{ flex: '0 1 260px', minWidth: 'min(100%,220px)', position: 'sticky', top: '96px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
        <ChapterNav here={`${label(book)} · ${numbered(pg.num, pg.title)}`}>
        <div style={kicker}>The guide</div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: '14px', borderTop: '1px solid rgba(var(--line-rgb),.1)' }}>
          {PARTS.map((p) => {
            const current = p.id === slug;
            return (
              <div key={p.id} style={{ padding: '12px 0', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
                <Link href={current ? read(p.id, pages[0].slug) : `/guide/${p.id}`} className="h-text-accent" style={{ display: 'flex', gap: '12px', alignItems: 'baseline', fontSize: '14.5px', color: current ? 'var(--ink)' : 'var(--ink3)' }}>
                  <span style={{ fontFamily: MONO, fontSize: '11.5px', color: p.id === 'exec-summary' ? 'var(--accent)' : 'var(--dim)' }}>{p.n}</span>
                  <span style={{ flex: '1' }}>{p.name}</span>
                  <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>{p.id === 'exec-summary' ? '' : p.chapters}</span>
                </Link>
                {current && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', margin: '10px 0 0 28px', fontSize: '13.5px' }}>
                    {pages.filter((x) => !x.num).map((x) => {
                      const on = x.slug === page;
                      return (
                        <Link key={x.slug} href={read(slug, x.slug)} aria-current={on ? 'page' : undefined} className={on ? undefined : 'h-text-accent'} style={{ padding: '6px 10px', borderRadius: '6px', background: on ? 'color-mix(in oklch, var(--accent-fill) 10%, transparent)' : 'none', color: on ? 'var(--accent)' : 'var(--mute2)' }}>
                          {x.title}
                        </Link>
                      );
                    })}
                    {chapters.map((c) => {
                      const open = c.num === pg.chapter;
                      const row = (e: { num: string; title: string; page: string; anchor: string }, deep: boolean) => {
                        const on = e.num === pg.num && e.page === page;
                        return (
                          <Link key={e.num} href={addressOfEntry(slug, e)} aria-current={on ? 'page' : undefined} data-num={e.num} className={on ? undefined : 'h-text-accent'} style={{ padding: '6px 10px', paddingLeft: deep ? '24px' : '10px', borderRadius: '6px', background: on ? 'color-mix(in oklch, var(--accent-fill) 10%, transparent)' : 'none', color: on ? 'var(--accent)' : open ? 'var(--ink3)' : 'var(--mute2)' }}>
                            {numbered(e.num, e.title)}
                          </Link>
                        );
                      };
                      return (
                        <Fragment key={c.num}>
                          {row(c, false)}
                          {open && c.sections.map((sec) => row(sec, true))}
                        </Fragment>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          <div style={{ padding: '12px 0', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'baseline', fontSize: '14.5px', color: 'var(--ink3)' }}>
              <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>+</span>
              <span style={{ flex: '1' }}>Technical notes</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', margin: '10px 0 0 28px', fontSize: '13.5px' }}>
              {noteEntries().map((n) => <Link key={n.id} href={noteHref(n.id)} className="h-text-accent" style={{ padding: '6px 10px', color: 'var(--mute2)' }}>{n.title}</Link>)}
            </div>
          </div>
        </div>
        </ChapterNav>
      </nav>

      <article style={{ flex: '1 1 560px', minWidth: '0', maxWidth: '760px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
          <Link href="/learn" className="h-text-accent" style={{ color: 'var(--mute)' }}>The Book</Link>
          <span>/</span>
          <Link href={read(slug, pages[0].slug)} className="h-text-accent" style={{ color: 'var(--mute)' }}>{label(book)}</Link>
          <span>/</span>
          <span style={{ color: 'var(--ink)' }}>{numbered(pg.num, pg.title)}</span>
        </div>
        <p data-report-mistake style={{ margin: '8px 0 0', fontFamily: MONO, fontSize: '12.5px', color: 'var(--mute)' }}>
          <WriteButtons subject={`Correction: ${pg.title}`} section={`${label(book)}, ${pg.title}`} label="Report a mistake" quiet />
        </p>
        <CourseTrail uses={uses} lessons={courseLessons} />
        {uses.length > 0 && (
          <p data-courses style={{ margin: '8px 0 0', fontFamily: MONO, fontSize: '12.5px', color: 'var(--mute)' }}>
            In the {uses.map((c, i) => (
              <span key={c.id}>{i ? ', ' : ''}<Link href={`/learn/${c.id}`} className="h-text-accent">{c.name} course</Link> (lesson{c.lessons.length > 1 ? 's' : ''} {c.lessons.map((l) => l.n).join(', ')})</span>
            ))}
          </p>
        )}
        {diagrams.length > 0 && (
          <p data-diagrams style={{ margin: '8px 0 0', fontFamily: MONO, fontSize: '12.5px', color: 'var(--mute)' }}>
            Diagram: {diagrams.map((x, i) => (
              <span key={x.id}>{i ? ', ' : ''}<Link href={`/infographics/${x.id}`} className="h-text-accent">{x.title}</Link>{x.draft ? ' (Draft)' : ''}</span>
            ))}
          </p>
        )}
        {dates && (
          <p data-changed style={{ margin: '8px 0 0', fontFamily: MONO, fontSize: '12.5px', color: 'var(--mute)' }}>
            Last changed {fmtDate(dates.changed)}{dates.corrected ? ` · Corrected on ${fmtDate(dates.corrected)}` : ''}
          </p>
        )}
        <div className="sig-site prose sig-prose">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeSlug]} components={chapterComponents({ notes: notesOfPage(slug, page) })}>
            {linkTitles(pageMarkdown(book.file, pg), TARGETS, [pg.title, ...outline.map((o) => o.title)])}
          </ReactMarkdown>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', gap: '12px', marginTop: '56px' }}>
          {prev ? (
            <Link href={prev.href} className="h-line30" style={adjCard}>
              <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{prev.kicker}</span>
              <span style={{ display: 'block', marginTop: '6px', fontSize: '16px' }}>{prev.title}</span>
            </Link>
          ) : <span />}
          {next && (
            <Link href={next.href} className="h-line30" style={{ ...adjCard, textAlign: 'right' }}>
              <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{next.kicker}</span>
              <span style={{ display: 'block', marginTop: '6px', fontSize: '16px' }}>{next.title}</span>
            </Link>
          )}
        </div>
        <footer data-edition style={{ marginTop: '40px', paddingTop: '16px', borderTop: '1px solid rgba(var(--line-rgb),.1)', fontFamily: MONO, fontSize: '12.5px', lineHeight: 1.7, color: 'var(--mute)' }}>
          {label(book)} of {edition.name}, {edition.edition}, by {book.byline.split(',')[0]}.{' '}
          <a href={`/api/download/${slug}`} className="h-text-accent" style={{ color: 'var(--accent)' }}>Download this book (PDF)</a>
        </footer>
      </article>

      <aside style={{ flex: '0 1 240px', minWidth: 'min(100%,220px)', position: 'sticky', top: '96px', display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: 'calc(100vh - 120px)' }}>
        {outline.length > 1 && <ReaderOutline items={outline} />}
        <ReaderActions
          question={`What are the key points of "${pg.title}" in ${book.title}, and how do I apply them?`}
          chapter={chapter}
        />
      </aside>
    </main>
    </>
  );
}
