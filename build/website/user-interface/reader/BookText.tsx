'use client';
import { useEffect, useRef } from 'react';
import { bookTextRegistry } from '@/site-logic/book-reading/bookTextRegistry';

// The text of a Book page, sent once (R-PERF-002). A server component that draws a string of HTML sends it twice: once as the page's HTML and once
// in the data the framework adds so the page can be rebuilt in the browser, 247 kB of 448 kB on a long page. Here the server hands the string to
// this component through the process (see bookTextRegistry.ts) and only the page's address travels in the data.
// In the browser the first draw is empty and leaves the HTML that is already on the screen as it is (the string is not read back: reading
// 200 kB of text out of the page is a long task). A visitor who arrives by a link inside the site has no such HTML, and gets the page by a full load.
export function BookText({ id, className }: { id: string; className: string }) {
  const html = typeof window === 'undefined' ? bookTextRegistry().get(id) ?? '' : '';
  const ref = useRef<HTMLDivElement>(null);
  // After the draw, when the address bar already shows the new page.
  useEffect(() => {
    if (ref.current?.childNodes.length) return;
    const key = `book-text-reload ${window.location.pathname}`;
    const last = Number(sessionStorage.getItem(key) ?? 0);
    if (Date.now() - last > 5000) {
      sessionStorage.setItem(key, String(Date.now()));
      window.location.replace(window.location.href);
    }
  }, []);
  return <div ref={ref} id={id} className={className} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
