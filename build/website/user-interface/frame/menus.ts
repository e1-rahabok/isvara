// The entries of the header, the menu and the footer (R-SITE-001, R-SITE-008, section Header, menu and footer of design/visitor-experience.md).
// One list for the three, so a page added or moved changes one place. A link to a page that another piece of work builds shows only once that page is in the build (BuiltLinks).
import type { BuiltLinks } from '@/site-logic/common/builtPages';
import type { Wording } from '@/site-logic/wording/WordingProvider';

export type Entry = { /** The name of the entry's words in wording/frame.md. */ key: string; href: string; /** The paths that light this entry: the page itself and the pages under it. */ on: string[] };

/** The header from 1,300 pixels, and the top of the menu from 768 to 1,300 pixels. */
export const MAIN: Entry[] = [
  { key: 'read', href: '/learn', on: ['/learn', '/read', '/guide', '/map', '/knowledge', '/infographics', '/week'] },
  { key: 'ask', href: '/ask', on: ['/ask'] },
  { key: 'applications', href: '/applications', on: ['/applications'] },
  { key: 'practice', href: '/practice', on: ['/practice', '/2am'] },
  { key: 'tools', href: '/tools', on: ['/tools', '/health-check', '/fleet'] },
  { key: 'download', href: '/download', on: ['/download'] },
];

export const WHATS_NEW: Entry = { key: 'whats-new', href: '/whats-new', on: ['/whats-new'] };
export const WRITE: Entry = { key: 'write-to-us', href: '/team#write-to-us', on: [] };
export const MANUAL: Entry = { key: 'manual', href: '/manual', on: ['/manual'] };
export const CONCEPT: Entry = { key: 'concept', href: '/concept', on: ['/concept'] };
export const TUTORIAL: Entry = { key: 'spec-driven-development', href: '/how-its-built', on: ['/how-its-built'] };
export const MCP: Entry = { key: 'mcp', href: '/mcp', on: ['/mcp'] };
export const DOWNLOADS: Entry = { key: 'downloads', href: '/download', on: ['/download'] };
export const TEAM: Entry = { key: 'team', href: '/team', on: ['/team'] };

/** From 768 to 1,300 pixels, after the main entries. */
export const MORE: Entry[] = [WHATS_NEW, WRITE, MANUAL, CONCEPT, MCP];

/** Below 768 pixels: the phone menu. Learn, Ask, Today's question, What's New; then, under "Best on a desktop", the pages a phone shows as an invitation. */
export const PHONE_SET: Entry[] = [
  { key: 'learn', href: '/learn', on: ['/learn', '/read', '/guide', '/map', '/knowledge', '/infographics', '/week'] },
  { key: 'ask', href: '/ask', on: ['/ask'] },
  { key: 'todays-question', href: '/practice/daily', on: ['/practice/daily'] },
  WHATS_NEW,
  TUTORIAL,
];
export const PHONE_DESKTOP: Entry[] = [
  { key: 'tools', href: '/tools', on: ['/tools', '/health-check', '/fleet'] },
  { key: 'practice', href: '/practice', on: ['/practice', '/2am'] },
  WRITE, MANUAL, DOWNLOADS,
];

/** The footer: five links, none of them in the header's main entries but Downloads (R-SITE-001, the author, 2026-12-06). */
export function footerRows(_built: BuiltLinks): Entry[][] {
  return [[DOWNLOADS, MANUAL, TUTORIAL, WRITE, TEAM]];
}

/** True when the path is the entry's page or under one of its paths. */
export function isOn(entry: Entry, pathname: string | null): boolean {
  const p = pathname ?? '';
  return entry.on.some((o) => p === o || p.startsWith(o + '/'));
}

/** The words of every entry, read from wording/frame.md; each read names its entry as plain text, so the wording check finds it. */
export function frameWords(wording: Wording): Record<string, string> {
  return {
    'read': wording('frame', 'read'),
    'ask': wording('frame', 'ask'),
    'applications': wording('frame', 'applications'),
    'practice': wording('frame', 'practice'),
    'tools': wording('frame', 'tools'),
    'download': wording('frame', 'download'),
    'whats-new': wording('frame', 'whats-new'),
    'write-to-us': wording('frame', 'write-to-us'),
    'manual': wording('frame', 'manual'),
    'concept': wording('frame', 'concept'),
    'mcp': wording('frame', 'mcp'),
    'spec-driven-development': wording('frame', 'spec-driven-development'),
    'downloads': wording('frame', 'downloads'),
    'team': wording('frame', 'team'),
    'learn': wording('frame', 'learn'),
    'todays-question': wording('frame', 'todays-question'),
  };
}
