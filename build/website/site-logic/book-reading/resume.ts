// Continue-reading resume: the reader saves where you are (page + scroll fraction) as you read;
// the home hero offers to take you back there. localStorage only — nothing leaves the browser.

export type ResumeEntry = {
  href: string; // /read/<book>/<page>
  bookTitle: string;
  pageTitle: string;
  frac: number; // 0..1 scroll progress through the page
  ts: number; // epoch ms of the last save
};

const KEY = 'iops:resume';
// Set by the "Continue reading" link just before it navigates, read once by the reader: only that
// link jumps back to the saved position. Any other way into a chapter (the Guide, a Part overview,
// search, the sidebar) opens it at the top, or at the #section the link names.
const GO = 'iops:resume:go';
const MAX_AGE = 90 * 24 * 3600 * 1000; // forget a position not touched in ~3 months

export function saveResume(entry: ResumeEntry): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(entry));
  } catch {
    /* storage full / private mode */
  }
}

/** The "Continue reading" link asks for its page to open at the saved position. */
export function requestResume(href: string): void {
  try {
    sessionStorage.setItem(GO, href);
  } catch {
    /* storage blocked: the chapter opens at the top, which is harmless */
  }
}

/** True once, when this page was opened by "Continue reading". */
export function takeResumeRequest(href: string): boolean {
  try {
    const want = sessionStorage.getItem(GO);
    if (want == null) return false;
    sessionStorage.removeItem(GO);
    return want === href;
  } catch {
    return false;
  }
}

export function loadResume(): ResumeEntry | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const e = JSON.parse(raw) as ResumeEntry;
    if (!e || typeof e.href !== 'string' || !e.href.startsWith('/read/')) return null;
    if (typeof e.ts !== 'number' || Date.now() - e.ts > MAX_AGE) return null;
    return { ...e, frac: Math.min(1, Math.max(0, Number(e.frac) || 0)) };
  } catch {
    return null;
  }
}
