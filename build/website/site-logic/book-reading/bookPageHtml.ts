import bookIndex from '@/book/chapter-index.json';
import { sectionsForPage } from '@/site-logic/book-reading/chapterIndex';
import { pageMarkdown } from '@/site-logic/book-reading/chapterMarkdown';
import { markdownHtml } from '@/site-logic/book-reading/markdownHtml';
import { notesOfPage } from '@/site-logic/book-reading/notesData';
import { linkTargets, linkTitles } from '@/site-logic/book-reading/pageFrame.mjs';

const TARGETS = linkTargets(bookIndex as { title: string; href: string; level: number }[]);

/** The HTML of one Book page's text: the Markdown of the page with its tables, figures, links to other pages and note links. */
export function bookPageHtml(slug: string, page: string, file: string, pg: { title: string; startLine: number; endLine: number }): string {
  const outline = sectionsForPage(slug, page);
  return markdownHtml(linkTitles(pageMarkdown(file, pg), TARGETS, [pg.title, ...outline.map((o) => o.title)]), { notes: notesOfPage(slug, page), slugs: true });
}
