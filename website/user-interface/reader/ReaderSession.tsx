'use client';

import { useEffect } from 'react';
import { useAgent } from '@/user-interface/ask/AgentProvider';
import { loadResume, saveResume, takeResumeRequest } from '@/site-logic/book-reading/resume';

// The reader's invisible half (the Signal port of what components/ReaderChrome.tsx did on mount):
//
// 1. Chapter grounding. The open chapter is registered with AgentProvider.setChapter, so every
//    question to iO carries it as context (the store's ask() and the Ask screen fall back to it).
//    ⌘I, the Ask iO button and select-to-ask move to the Ask screen, which unmounts the reader, so
//    nothing is cleared here: the store drops the chapter on any route other than the reader and
//    the Ask screen (see SigProvider), and another chapter simply registers its own.
// 2. Continue reading. The reading position (page + scroll fraction) is saved to localStorage via
//    site-logic/book-reading/resume (same key and shape as the old reader). Only the home hero's "Continue reading"
//    link (reader/ContinueReading) jumps back to it: any other visit opens the chapter at its top,
//    or at the #section the link names. (A plain visit used to jump back too, so reopening a
//    chapter read to its end from the Guide landed at the bottom.)

export function ReaderSession({ href, bookTitle, pageTitle, chapter }: { href: string; bookTitle: string; pageTitle: string; chapter: string }) {
  const { setChapter } = useAgent();

  useEffect(() => {
    setChapter(chapter);
  }, [chapter, setChapter]);

  // Restore, when "Continue reading" asked for it. Placed BEFORE the save effect below, so the saved
  // entry is read before that effect's first save overwrites it. A #anchor visit wins over resume.
  useEffect(() => {
    if (!takeResumeRequest(href) || window.location.hash) return;
    const entry = loadResume();
    if (!entry || entry.href !== href || entry.frac < 0.03 || entry.frac > 0.98) return;
    const frac = entry.frac;
    // Two frames: let the article lay out first (figures reserve their boxes via width/height).
    // Deliberately not cancelled on cleanup: under React's dev double-mount the second run finds the
    // entry already overwritten by the save effect, so the first run's frames must still land. The
    // path check keeps a real navigation away safe.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (window.location.pathname !== href) return;
        const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        if (max > 0) window.scrollTo(0, frac * max);
        // Re-save at once: the save effect has already stored ~0 for this page on mount.
        saveResume({ href, bookTitle, pageTitle, frac, ts: Date.now() });
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [href]);

  // Save, throttled (scroll events are frequent): at most every 900 ms while scrolling, plus once
  // when the scrolling stops, so the last position is the one kept.
  useEffect(() => {
    let last = 0;
    let trail: number | undefined;
    const save = () => {
      last = Date.now();
      const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const frac = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      saveResume({ href, bookTitle, pageTitle, frac, ts: last });
    };
    const onScroll = () => {
      window.clearTimeout(trail);
      if (Date.now() - last > 900) save();
      else trail = window.setTimeout(save, 900);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    // A frame late: on a client-side navigation the page mounts before the router scrolls it to the
    // top, and reading scrollY at once stored the previous page's position for this one.
    const first = requestAnimationFrame(save);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(trail);
      cancelAnimationFrame(first);
    };
  }, [href, bookTitle, pageTitle]);

  return null;
}
