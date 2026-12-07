'use client';

import { numbered } from '@/site-logic/book-reading/bookOutline';
import { useEffect, useState } from 'react';
import Link from '@/user-interface/frame/PageLink';
import { loadResume, requestResume } from '@/site-logic/book-reading/resume';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { PARTS } from '../frame/model';
import { MONO } from '../frame/ui';

type Resume = { href: string; title: string; pct: number };

// "Continue reading" for the home hero (the Signal port of components/ContinueReading.tsx): reads the
// position the reader saved (site-logic/book-reading/resume) and offers to jump back. Renders nothing until the entry is
// read in an effect, so server and first client render agree, and nothing for first-time visitors or
// for a saved page that no longer exists in the guide.
export function ContinueReading() {
  const wording = useWording();
  const [entry, setEntry] = useState<Resume | null>(null);
  useEffect(() => {
    const e = loadResume();
    if (!e || e.frac < 0.01) return;
    const [book, slug] = e.href.slice('/read/'.length).split(/[/#?]/);
    const pg = PARTS.find((p) => p.id === book)?.pages.find((x) => x.slug === slug);
    if (!pg) return;
    setEntry({ href: e.href, title: numbered(pg.num, pg.title), pct: Math.round(e.frac * 100) });
  }, []);
  if (!entry) return null;

  return (
    <Link
      href={entry.href}
      onClick={() => requestResume(entry.href)}
      className="h-tint-border60"
      style={{ display: 'flex', alignItems: 'center', gap: '16px', maxWidth: '600px', marginTop: '18px', padding: '12px 16px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '12px', background: 'rgba(var(--bg-rgb),.6)', animation: 'isv-rise .4s ease both' }}
    >
      <span style={{ flex: '1', minWidth: '0' }}>
        <span style={{ display: 'block', fontFamily: MONO, fontSize: '11.5px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>{wording('home', 'continue-reading', { pct: entry.pct })}</span>
        <span style={{ display: 'block', marginTop: '4px', fontSize: '15px', fontWeight: '500', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{entry.title}</span>
        <span aria-hidden="true" style={{ display: 'block', height: '3px', marginTop: '9px', borderRadius: '2px', background: 'rgba(var(--line-rgb),.1)', overflow: 'hidden' }}>
          <span style={{ display: 'block', height: '100%', width: `${entry.pct}%`, background: 'var(--accent)' }} />
        </span>
      </span>
      <span aria-hidden="true" style={{ flex: 'none', fontSize: '18px', color: 'var(--accent)' }}>→</span>
    </Link>
  );
}
