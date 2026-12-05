'use client';
import { useEffect, useRef } from 'react';
import { bookTextRegistry } from '@/site-logic/book-reading/bookTextRegistry';

// The text of a Book page, sent once (R-PERF-002). A server component that draws a string of HTML sends it twice: once as the page's HTML and once
// in the data the framework adds so the page can be rebuilt in the browser, 247 kB of 448 kB on a long page. Here the server hands the string to
// this component through the process (see bookTextRegistry.ts) and only the page's address travels in the data.
// In the browser the first draw is empty and leaves the HTML that is already on the screen as it is (the string is not read back: reading
// 200 kB of text out of the page is a long task). A visitor who arrives by a link inside the site has no such HTML: the text is fetched from
// `src`, a file the build made, and the page is scrolled to the `#` of its address.
export function BookText({ id, src, className }: { id: string; src: string; className: string }) {
  const html = typeof window === 'undefined' ? bookTextRegistry().get(id) ?? '' : '';
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    if (!box || box.childNodes.length) return;
    let gone = false;
    fetch(src)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((text) => {
        if (gone) return;
        box.innerHTML = text;
        const target = decodeURIComponent(window.location.hash.slice(1));
        if (target) document.getElementById(target)?.scrollIntoView();
      })
      .catch(() => {
        // The file did not come: one full load of the page, and no second within five seconds.
        const key = `book-text-reload ${window.location.pathname}`;
        if (gone || Date.now() - Number(sessionStorage.getItem(key) ?? 0) < 5000) return;
        sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
      });
    return () => { gone = true; };
  }, [src]);
  return <div ref={ref} id={id} className={className} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
