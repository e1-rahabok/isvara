import type { Metadata } from 'next';
import { Fragment } from 'react';
import Link from '@/user-interface/frame/PageLink';
import { notFound } from 'next/navigation';
import books from '@/book/books.json';
import edition from '@/book/edition.json';
import { pagesForBook, sectionsForPage } from '@/site-logic/book-reading/chapterIndex';
import { addressOfEntry, numbered, outlineForBook } from '@/site-logic/book-reading/bookOutline';
import { bookPageHtml } from '@/site-logic/book-reading/bookPageHtml';
import { keepBookText } from '@/site-logic/book-reading/bookTextRegistry';
import { BookText } from '@/user-interface/reader/BookText';
import { PARTS } from '@/user-interface/frame/model';
import { MONO } from '@/user-interface/frame/ui';
import { HashResolver } from '@/user-interface/reader/HashResolver';
import { ChapterNav } from '@/user-interface/reader/ChapterNav';
import { ReaderLightbox } from '@/user-interface/reader/Lightbox';
import { ReaderOutline } from '@/user-interface/reader/Outline';
import { ReaderSelectToAsk } from '@/user-interface/reader/SelectToAsk';
import { ReaderSession } from '@/user-interface/reader/ReaderSession';
import { noteEntries } from '@/site-logic/book-reading/notesData';
import { noteHref } from '@/site-logic/book-reading/notes.mjs';
import { CourseTrail } from '@/user-interface/reader/CourseTrail';
import { courseModel, courseTopics } from '@/site-logic/book-reading/learnModels';
import { coursesOfPage } from '@/site-logic/book-reading/pageFrame.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { readWording as wording } from '@/site-logic/wording/server';
import { loadWording } from '@/site-logic/wording/load';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';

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

// The summary of each part of the Book, which a page without sections shows in its search description. Read inside a function, because the words are read when a page is built.
function summaries(): Record<string, string> {
  return {
    'exec-summary': wording('read-page', 'summary-exec-summary'),
    'part-1': wording('read-page', 'summary-part-1'),
    'part-2': wording('read-page', 'summary-part-2'),
    'part-3': wording('read-page', 'summary-part-3'),
    'part-4': wording('read-page', 'summary-part-4'),
  };
}

// Search-intent metadata per chapter page. The title carries the Part's domain keyword (PART_TOPIC)
// in place of the bare "Part N", and the description is built from the chapter's own sub-section
// headings — unique per chapter and keyword-rich — falling back to the crafted per-Part summary when
// a page has no sub-sections (the Part landing pages). This is head/JSON-LD metadata ONLY: the reader
// UI, sidebar, in-page anchors and Ask citations use pg.title and the page/anchor slugs directly, so
// tuning these strings changes nothing a reader interacts with.
function topics(): Record<string, string> {
  return {
    'exec-summary': wording('read-page', 'topic-exec-summary'),
    'part-1': wording('read-page', 'topic-part-1'),
    'part-2': wording('read-page', 'topic-part-2'),
    'part-3': wording('read-page', 'topic-part-3'),
    'part-4': wording('read-page', 'topic-part-4'),
  };
}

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
  const topic = topics()[slug] ?? wording('read-page', 'topic-default');
  const title = wording('read-page', 'browser-title', { title: pgTitle, topic });
  // Sub-section headings on this page, minus the page's own heading (so it does not list itself).
  const here = sectionsForPage(slug, page).map((s) => s.title);
  const own = outlineForBook(slug).find((c) => c.page === page)?.sections.map((s) => s.title) ?? []; // a chapter's own page lists its sections
  const subs = (here.length ? here : own).filter((t) => t && t !== pgTitle).slice(0, 4);
  const sections = subs.join(', ');
  const fallback = wording('read-page', 'summary-default', { book: bookTitle });
  const summary = summaries()[slug] ?? fallback;
  const description = clip(
    subs.length
      ? wording('read-page', 'browser-description-sections', { title: pgTitle, sections })
      : wording('read-page', 'browser-description-plain', { title: pgTitle, summary }),
  );
  return { title, description };
}


export const dynamicParams = false;

// A page's address is its slug: a chapter, or a chapter and a section (R-CONTENT-031), so the route takes one or two segments.
export function generateStaticParams() {
  return (books as Book[]).flatMap((b) => pagesForBook(b.id).map((p) => ({ slug: b.id, page: p.slug.split('/') })));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; page: string[] }> }): Promise<Metadata> {
  const { slug, page: parts } = await params;
  const page = parts.join('/');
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

const read = (book: string, page: string) => `/read/${book}/${page}`;
const label = (b: { id: string; title: string; altitude: string }) => (b.id === 'exec-summary' ? b.title : `${b.title} · ${b.altitude}`);

export default async function Page({ params }: { params: Promise<{ slug: string; page: string[] }> }) {
  const { slug, page: parts } = await params;
  const page = parts.join('/');
  const bookList = books as Book[];
  const bIdx = bookList.findIndex((b) => b.id === slug);
  const book = bookList[bIdx];
  if (!book) notFound();
  const pages = pagesForBook(slug);
  const idx = pages.findIndex((p) => p.slug === page);
  if (idx === -1) notFound();
  const pg = pages[idx];
  const chapters = outlineForBook(slug);
  // A chapter's own page holds its opening text and the list of its sections, which have pages of their own (R-CONTENT-031).
  const chapterSections = chapters.find((c) => c.page === page && c.num === pg.num)?.sections ?? [];
  const textId = `book-text-${slug}-${page.replace(/\//g, '-')}`;
  keepBookText(textId, bookPageHtml(slug, page) ?? '');
  const outline = sectionsForPage(slug, page).map((o) => ({ anchor: o.anchor, title: o.title, level: o.level }));
  // Ask's grounding hint for this page, in the same form the old reader registered.
  const chapter = `${book.title} — ${pg.title} (${book.altitude})`;

  // Previous and next: the adjacent pages, then the adjacent books at a book's ends.
  const previousLabel = wording('read-page', 'previous');
  const nextLabel = wording('read-page', 'next');
  type Adj = { href: string; title: string; kicker: string } | null;
  let prev: Adj = null, next: Adj = null;
  if (idx > 0) prev = { href: read(slug, pages[idx - 1].slug), title: numbered(pages[idx - 1].num, pages[idx - 1].title), kicker: previousLabel };
  else if (bIdx > 0) {
    const pb = bookList[bIdx - 1], pp = pagesForBook(pb.id);
    if (pp.length) prev = { href: read(pb.id, pp[pp.length - 1].slug), title: label(pb), kicker: previousLabel };
  }
  if (idx < pages.length - 1) next = { href: read(slug, pages[idx + 1].slug), title: numbered(pages[idx + 1].num, pages[idx + 1].title), kicker: nextLabel };
  else if (bIdx < bookList.length - 1) {
    const nb = bookList[bIdx + 1], np = pagesForBook(nb.id);
    if (np.length) next = { href: read(nb.id, np[0].slug), title: label(nb), kicker: nextLabel };
  }

  // R-CONTENT-006: the courses that use this page, and every lesson's title for "Next lesson".
  type UseLesson = { n: number; title: string; readFirst: { book: string; page: string; anchor: string }[]; sections: { book: string; page: string; anchor: string }[] };
  const courses = courseTopics().flatMap((id) => { const m = courseModel(id); return m ? [{ id, name: m.name, lessons: m.lessons as UseLesson[] }] : []; });
  const uses = coursesOfPage(courses, slug, page);
  const courseLessons = Object.fromEntries(courses.map((c) => [c.id, c.lessons.map((l) => ({ n: l.n, title: l.title }))]));

  const url = `${SITE_URL}/read/${slug}/${page}`;
  const { description } = chapterMeta(slug, page, book.title, pg.title);
  const trailHome = wording('read-page', 'trail-home');
  const trailGuide = wording('read-page', 'trail-guide');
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
          { '@type': 'ListItem', position: 1, name: trailHome, item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: trailGuide, item: `${SITE_URL}/guide` },
          { '@type': 'ListItem', position: 3, name: book.title, item: `${SITE_URL}/read/${slug}/${pages[0].slug}` },
          { '@type': 'ListItem', position: 4, name: pg.title, item: url },
        ],
      },
    ],
  };

  const navLabel = wording('read-page', 'nav-label');
  const chaptersButton = wording('read-page', 'chapters-button');
  const technicalNotes = wording('read-page', 'technical-notes');
  const inThisChapter = wording('read-page', 'in-this-chapter');
  const sectionsLabel = wording('read-page', 'sections-label', { title: pg.title });
  const downloadLabel = wording('read-page', 'download');
  const editionName = `${edition.name}, ${edition.edition}`;
  const firstAuthor = book.byline.split(',')[0];
  const footerLine = wording('read-page', 'footer-line', { book: label(book), edition: editionName, author: firstAuthor });
  const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
  const adjCard: React.CSSProperties = { display: 'block', padding: '18px 20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px' };

  return (
    <WordingProvider files={loadWording(['read-page'])}>
    {MEDIA_BASE && <link rel="preconnect" href={MEDIA_BASE} />}
    <script type="application/ld+json">{JSON.stringify(articleLd)}</script>
    <HashResolver book={slug} page={page} />
    <ReaderSession href={read(slug, page)} bookTitle={book.title} pageTitle={pg.title} chapter={chapter} />
    <ReaderLightbox />
    <ReaderSelectToAsk pageTitle={pg.title} />
    <main style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,4vw,64px)', maxWidth: '1720px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,3vw,48px) clamp(64px,8vw,104px)', alignItems: 'flex-start' }}>
      <nav aria-label={navLabel} className="sig-reader-nav sig-reader-wide" style={{ flex: '0 1 260px', minWidth: 'min(100%,220px)', position: 'sticky', top: '96px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
        <ChapterNav here={`${label(book)} · ${numbered(pg.num, pg.title)}`} label={chaptersButton}>
        <div style={kicker}>{navLabel}</div>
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
                        <Fragment key={x.slug}>
                          <Link href={read(slug, x.slug)} aria-current={on ? 'page' : undefined} className={on ? undefined : 'h-text-accent'} style={{ padding: '6px 10px', borderRadius: '6px', background: on ? 'color-mix(in oklch, var(--accent-fill) 10%, transparent)' : 'none', color: on ? 'var(--accent)' : 'var(--mute2)' }}>
                            {x.title}
                          </Link>
                          {on && outline.length > 0 && <ReaderOutline items={outline} />}
                        </Fragment>
                      );
                    })}
                    {chapters.map((c) => {
                      const open = c.num === pg.chapter;
                      const row = (e: { num: string; title: string; page: string; anchor: string }, deep: boolean) => {
                        const on = e.num === pg.num && e.page === page;
                        return (
                          <Fragment key={e.num}>
                            <Link href={addressOfEntry(slug, e)} aria-current={on ? 'page' : undefined} data-num={e.num} className={on ? undefined : 'h-text-accent'} style={{ padding: '6px 10px', paddingLeft: deep ? '24px' : '10px', borderRadius: '6px', background: on ? 'color-mix(in oklch, var(--accent-fill) 10%, transparent)' : 'none', color: on ? 'var(--accent)' : open ? 'var(--ink3)' : 'var(--mute2)' }}>
                              {numbered(e.num, e.title)}
                            </Link>
                            {on && outline.length > 0 && <ReaderOutline items={outline} />}
                          </Fragment>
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
              <span style={{ flex: '1' }}>{technicalNotes}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', margin: '10px 0 0 28px', fontSize: '13.5px' }}>
              {noteEntries().map((n) => <Link key={n.id} href={noteHref(n.id)} className="h-text-accent" style={{ padding: '6px 10px', color: 'var(--mute2)' }}>{n.title}</Link>)}
            </div>
          </div>
        </div>
        </ChapterNav>
      </nav>

      <article style={{ flex: '1 1 480px', minWidth: '0', maxWidth: '1000px' }}>
        {chapterSections.length > 0 && (
          <nav aria-label={sectionsLabel} data-chapter-sections style={{ margin: '28px 0 0' }}>
            <div style={kicker}>{inThisChapter}</div>
            <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '17px' }}>
              {chapterSections.map((e) => <li key={e.num}><Link href={addressOfEntry(slug, e)} className="h-text-accent">{numbered(e.num, e.title)}</Link></li>)}
            </ul>
          </nav>
        )}
        <BookText key={textId} id={textId} src={`/book-text/${slug}/${page}`} className="sig-site prose sig-prose" />
        <CourseTrail uses={uses} lessons={courseLessons} />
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
          {footerLine}{' '}
          <a href={`/api/download/${slug}`} className="h-text-accent" style={{ color: 'var(--accent)' }}>{downloadLabel}</a>
        </footer>
      </article>

    </main>
    </WordingProvider>
  );
}
