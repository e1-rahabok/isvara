'use client';

import { useEffect } from 'react';

/** Notes which course the reader is in, for the lesson trail of a Book page (R-CONTENT-006). A link inside the site moves to the next page
 *  without a new document, so the referrer of the Book page no longer names the course. */
export function RememberCourse({ topic }: { topic: string }) {
  useEffect(() => {
    try { sessionStorage.setItem('isv:course', topic); } catch { /* no storage: no trail */ }
  }, [topic]);
  return null;
}
