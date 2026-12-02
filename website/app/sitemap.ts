import type { MetadataRoute } from 'next';
import books from '@/book/books.json';
import { chapters } from '@/site-logic/tutorial/load';
import { pagesForBook } from '@/site-logic/book-reading/chapterIndex';
import { noteEntries } from '@/site-logic/book-reading/notesData';
import { diagramAddresses } from '@/site-logic/infographics/diagramData';
import { entries as whatsNewEntries } from '@/site-logic/weekly-changes/whatsNew';
import { learnAddresses } from '@/site-logic/book-reading/learnModels';

const SITE_URL = 'https://isvara.io';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/2am`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
    { url: `${SITE_URL}/tools`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/mcp`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/ops-score`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/cluster-kpi`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/super-metric`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/sla-builder`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/maturity`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/failover-capacity`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/dashboard-blueprint`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/capacity-planner`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/cost-calculator`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/advanced-troubleshooting`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/download`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    // The Signal screens. /result is deliberately absent: it is a noindex personal share page
    // (/result?r=<answers>), one URL per person's result.
    { url: `${SITE_URL}/ask`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/assess`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/health-check`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    // /guide, /guide/<book> and /map redirect to /learn (R-CONTENT-015), so only /learn and the pages under it are listed.
    { url: `${SITE_URL}/learn`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/concept`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/how-its-built`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/whats-new`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${SITE_URL}/applications`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/manual`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/team`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];
  for (const w of whatsNewEntries()) entries.push({ url: `${SITE_URL}/whats-new/${w.week}`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 });
  for (const c of chapters()) {
    entries.push({ url: `${SITE_URL}/how-its-built/${c.slug}`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 });
  }
  // A course and each point of the grid once, at its canonical address.
  // A diagram is listed once the author has reviewed it (R-DIAGRAM-004); the drafts are not.
  for (const a of diagramAddresses()) entries.push({ url: `${SITE_URL}${a}`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 });
  for (const a of learnAddresses()) entries.push({ url: `${SITE_URL}${a}`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 });
  for (const b of books as { id: string }[]) {
    for (const p of pagesForBook(b.id)) {
      entries.push({ url: `${SITE_URL}/read/${b.id}/${p.slug}`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 });
    }
  }
  for (const n of noteEntries()) entries.push({ url: `${SITE_URL}/read/notes/${n.id}`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 });
  return entries;
}
