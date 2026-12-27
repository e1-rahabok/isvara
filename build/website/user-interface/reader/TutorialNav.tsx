'use client';

import { usePathname } from 'next/navigation';
import Link from '@/user-interface/frame/PageLink';
import { MONO } from '@/user-interface/frame/ui';

type Entry = { slug: string; title: string };
type Props = { base: string; title: string; contents: string; moreLabel: string; steps: (Entry & { chapters: Entry[] })[]; more: Entry[] };

const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
const line = '1px solid rgba(var(--line-rgb),.1)';

/** The contents beside a page of the tutorial (R-CONTENT-035): the six steps, the chapters of the current step, and the rest in a closed group.
 *  On a phone it opens from a line at the top (a <details>, so it needs no script). The front page shows the steps itself and has no contents beside it. */
export function TutorialNav({ base, title, contents, moreLabel, steps, more }: Props) {
  const here = (usePathname() ?? '').replace(/\/$/, '');
  if (here === base) return null;
  const isHere = (slug: string) => here === `${base}/${slug}` || (slug === 'templates' && here.startsWith(`${base}/templates`));
  const item = (e: Entry, style: React.CSSProperties) => (
    <Link href={`${base}/${e.slug}`} aria-current={isHere(e.slug) ? 'page' : undefined} className="h-text-accent" style={{ display: 'block', ...style, ...(isHere(e.slug) ? { color: 'var(--accent)', fontWeight: 600 } : {}) }}>{e.title}</Link>
  );
  const list = (
    <>
      <ol data-tutorial-steps style={{ listStyle: 'none', margin: '14px 0 0', padding: 0, borderTop: line }}>
        {steps.map((s, i) => {
          const open = isHere(s.slug) || s.chapters.some((c) => isHere(c.slug));
          return (
            <li key={s.slug} style={{ borderBottom: line, padding: '10px 0', display: 'grid', gridTemplateColumns: '24px minmax(0,1fr)' }}>
              <span aria-hidden="true" style={{ fontFamily: MONO, fontSize: '13px', lineHeight: '23px', color: 'var(--mute)' }}>{i + 1}</span>
              <div>
                {item(s, { fontSize: '15.5px', lineHeight: '23px', color: 'var(--ink)' })}
                {open && (
                  <ul data-tutorial-chapters style={{ listStyle: 'none', margin: '6px 0 2px', padding: '0 0 0 12px', borderLeft: '2px solid rgba(var(--line-rgb),.16)' }}>
                    {s.chapters.map((c) => <li key={c.slug}>{item(c, { padding: '5px 0', fontSize: '14px', lineHeight: 1.4, color: 'var(--ink3)' })}</li>)}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <details data-tutorial-more open={more.some((m) => isHere(m.slug)) || undefined} style={{ marginTop: '4px' }}>
        <summary style={{ padding: '10px 0', cursor: 'pointer', fontSize: '14.5px', color: 'var(--ink3)' }}>{moreLabel}</summary>
        <ul style={{ listStyle: 'none', margin: 0, padding: '0 0 0 24px' }}>
          {more.map((m) => <li key={m.slug}>{item(m, { padding: '5px 0', fontSize: '14px', lineHeight: 1.4, color: 'var(--ink3)' })}</li>)}
        </ul>
      </details>
    </>
  );
  return (
    <>
      <nav aria-label="Contents of the tutorial" className="sig-tut-side" style={{ flex: '0 1 300px', minWidth: 'min(100%,240px)', position: 'sticky', top: '96px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
        <div style={kicker}><Link href={base} className="h-text-accent">{title}</Link></div>
        {list}
      </nav>
      <details className="sig-tut-top" style={{ flexBasis: '100%' }}>
        <summary style={{ ...kicker, padding: '12px 0', cursor: 'pointer' }}>{contents}</summary>
        {list}
      </details>
    </>
  );
}
