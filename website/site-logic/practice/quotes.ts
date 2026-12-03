import weeks from '@/book/quote-weeks.json';
import leaders from '@/book/leaders.json';
import { acceptedStrike, currentWeek, entryOfAddress } from './quoteWeek.mjs';

// The 20 quotes of the schedule, read from the Book by scripts/gen-quotes.mjs (R-SITE-012, R-SITE-013).
export type Quote = {
  n: number;
  subject: string;
  quote: string;
  strike: string | null;
  source: string;
  book: string;
  bookTitle: string;
  section: { title: string; href: string };
  paragraphs: string[];
  figure: { src: string; alt: string } | null;
  links: { title: string; href: string }[];
  topicFile: string; // the Agent E2 knowledge file that holds the quote's idea (R-PRACTICE-008)
  topic: string; // a topic of the quiz pool, or `any`
};
// A struck line is Claude's wording of the mistake: it shows only once the author has accepted it in leaders.json (R-SITE-012, T-SITE-012c).
export const QUOTES = (weeks as Quote[]).map((q) => ({ ...q, strike: acceptedStrike(q.strike, leaders) }));

/** The quote that shows at an instant, with its week's address. */
export function quoteNow(now: Date = new Date()) {
  const w = currentWeek(now, QUOTES.length) as { index: number; id: string; monday: string };
  return { ...w, quote: QUOTES[w.index] };
}

/** The quote of a week's address, or null when the address is not a week of the schedule's run. */
export function quoteOfWeek(id: string) {
  const w = entryOfAddress(id, QUOTES.length) as { index: number; id: string; monday: string } | null;
  return w ? { ...w, quote: QUOTES[w.index] } : null;
}
