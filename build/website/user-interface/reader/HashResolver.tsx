'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { pageOf } from '@/site-logic/book-reading/anchorPages';

// If the URL carries a #anchor that lives on a DIFFERENT page (an old /read/<book>/<chapter>#heading link, whose heading now sits on a
// section page, or a stale cross-page citation), forward to the page that actually contains it (R-CONTENT-031). A server never sees a
// fragment, so this is where the old address is resolved. If the anchor is on this page, the browser scrolls natively.
export function HashResolver({ book, page }: { book: string; page: string }) {
  const router = useRouter();
  useEffect(() => {
    let hash = window.location.hash.slice(1);
    try {
      hash = decodeURIComponent(hash);
    } catch {
      /* malformed percent-encoding (e.g. a bare % in a hand-written hash): use the raw fragment */
    }
    if (!hash || document.getElementById(hash)) return;
    const target = pageOf(book, hash, page);
    if (target && target !== page) router.replace(`/read/${book}/${target}#${hash}`);
  }, [book, page, router]);
  return null;
}
