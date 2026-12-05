// The entries of the header, the menu and the footer (R-SITE-001, R-SITE-008, section Header, menu and footer of design/visitor-experience.md).
// One list for the three, so a page added or moved changes one place. A link to a page that another piece of work builds shows only once that page is in the build (BuiltLinks).
import type { BuiltLinks } from '@/site-logic/common/builtPages';

export type Entry = { label: string; href: string; /** The paths that light this entry: the page itself and the pages under it. */ on: string[] };

/** The header from 1,300 pixels, and the top of the menu from 768 to 1,300 pixels. */
export const MAIN: Entry[] = [
  { label: 'Read', href: '/learn', on: ['/learn', '/read', '/guide', '/map', '/knowledge', '/infographics', '/week'] },
  { label: 'Ask', href: '/ask', on: ['/ask'] },
  { label: 'Applications', href: '/applications', on: ['/applications'] },
  { label: 'Practice', href: '/practice', on: ['/practice', '/2am'] },
  { label: 'Tools', href: '/tools', on: ['/tools', '/health-check', '/fleet'] },
  { label: "How it's built", href: '/how-its-built', on: ['/how-its-built'] },
  { label: 'Download', href: '/download', on: ['/download'] },
  { label: 'About us', href: '/team', on: ['/team'] },
];

export const WHATS_NEW: Entry = { label: "What's New", href: '/whats-new', on: ['/whats-new'] };
export const WRITE: Entry = { label: 'Write to us', href: '/team#write-to-us', on: [] };
export const MANUAL: Entry = { label: 'Manual', href: '/manual', on: ['/manual'] };
export const CONCEPT: Entry = { label: 'The whole concept', href: '/concept', on: ['/concept'] };
export const TUTORIAL: Entry = { label: 'How it is built', href: '/how-its-built', on: ['/how-its-built'] };
export const MCP: Entry = { label: 'MCP', href: '/mcp', on: ['/mcp'] };
export const DOWNLOADS: Entry = { label: 'Downloads', href: '/download', on: ['/download'] };
export const TEAM: Entry = { label: 'Team', href: '/team', on: ['/team'] };
export const LEADERS: Entry = { label: 'CIO brief', href: '/leaders', on: ['/leaders'] };
export const SAFETY: Entry = { label: 'How Ask is kept safe', href: '/safety', on: ['/safety'] };

/** From 768 to 1,300 pixels, after the main entries. The two pages of the tutorial and the downloads are the main entries already. */
export const MORE: Entry[] = [WHATS_NEW, WRITE, MANUAL, CONCEPT, MCP];

/** Below 768 pixels: the phone menu. Learn, Ask, Today's question, What's New; then, under "Best on a desktop", the pages a phone shows as an invitation. */
export const PHONE_SET: Entry[] = [
  { label: 'Learn', href: '/learn', on: ['/learn', '/read', '/guide', '/map', '/knowledge', '/infographics', '/week'] },
  { label: 'Ask', href: '/ask', on: ['/ask'] },
  { label: "Today's question", href: '/practice/daily', on: ['/practice/daily'] },
  WHATS_NEW,
  TUTORIAL,
];
export const PHONE_DESKTOP: Entry[] = [
  { label: 'Tools', href: '/tools', on: ['/tools', '/health-check', '/fleet'] },
  { label: 'Practice', href: '/practice', on: ['/practice', '/2am'] },
  WRITE, MANUAL, DOWNLOADS,
];

/** The footer, in two rows (R-SITE-001). */
export function footerRows(built: BuiltLinks): Entry[][] {
  const row1: Entry[] = [
    { label: 'Read', href: '/learn', on: [] }, { label: 'Ask', href: '/ask', on: [] }, { label: 'Practice', href: '/practice', on: [] },
    { label: 'Tools', href: '/tools', on: [] }, WHATS_NEW,
  ];
  const row2: Entry[] = [
    ...(built.leaders ? [LEADERS] : []), WRITE, MANUAL, CONCEPT, TUTORIAL, DOWNLOADS, MCP, TEAM,
    ...(built.safety ? [SAFETY] : []),
  ];
  return [row1, row2];
}

/** True when the path is the entry's page or under one of its paths. */
export function isOn(entry: Entry, pathname: string | null): boolean {
  const p = pathname ?? '';
  return entry.on.some((o) => p === o || p.startsWith(o + '/'));
}
