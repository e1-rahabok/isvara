'use client';

import { useEffect, useState } from 'react';
import Link from '@/user-interface/frame/PageLink';
import { MONO } from '@/user-interface/frame/ui';
import { lessonOf } from '@/site-logic/book-reading/pageFrame.mjs';

type Use = { id: string; name: string; lessons: { n: number; title: string; anchors: string[] }[] };
type Lessons = Record<string, { n: number; title: string }[]>;

// R-CONTENT-006: when the reader came from a course, the page shows that course's lesson and "Next lesson". The reader's
// referrer says which course: a page opened from /learn/<course> carries it. The page is static, so this runs in the browser.
export function CourseTrail({ uses, lessons }: { uses: Use[]; lessons: Lessons }) {
  const [at, setAt] = useState<ReturnType<typeof lessonOf>>(null);
  useEffect(() => {
    let from = '';
    try {
      if (document.referrer) {
        const ref = new URL(document.referrer);
        if (ref.origin === location.origin) from = ref.pathname.match(/^\/learn\/([^/]+)(?:\/lessons\/\d+)?\/?$/)?.[1] ?? '';
      }
      if (from) sessionStorage.setItem('isv:course', from);
      else from = sessionStorage.getItem('isv:course') ?? '';
    } catch { /* no referrer or no storage: no trail */ }
    setAt(lessonOf(uses, lessons, from, location.hash));
  }, [uses, lessons]);
  if (!at) return null;
  return (
    <p data-course-trail style={{ margin: '14px 0 0', fontFamily: MONO, fontSize: '12.5px', color: 'var(--mute)' }}>
      <Link href={`/learn/${at.id}/lessons/${at.lesson.n}`} className="h-text-accent">{at.name} course, lesson {at.lesson.n}: {at.lesson.title}</Link>
      {at.next && <> · <Link href={`/learn/${at.id}/lessons/${at.next.n}`} className="h-text-accent" style={{ color: 'var(--accent)' }}>Next lesson →</Link></>}
    </p>
  );
}
