'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { pageOf } from '@/site-logic/book-reading/anchorPages';

// If the URL carries a #anchor that lives on a DIFFERENT chapter page (e.g. an old
// /read/<slug>#anchor link that redirected here, or a stale cross-page citation), forward to the
// page that actually contains it. If the anchor is on this page, the browser scrolls natively.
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
    const target = pageOf(book, hash);
    if (target && target !== page) router.replace(`/read/${book}/${target}#${hash}`);
  }, [book, page, router]);
  return null;
}
