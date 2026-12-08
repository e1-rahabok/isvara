import { Fragment } from 'react';
import Link from '@/user-interface/frame/PageLink';
import { MONO } from '../frame/ui';
import { label } from './parts';
import { readWording as wording } from '@/site-logic/wording/server';

// The three paths, kept in view on a course and on a point of the grid (R-CONTENT-009, R-CONTENT-011): where the reader is, and which
// topic each path can branch to from here. A topic is a link only where the Book lists the point it makes.
export type PathsModel = {
  starts: { id: string; name: string; topics: { id: string; name: string; state: 'here' | 'next' | 'off'; href: string | null }[] }[];
};

export function PathsNav({ m }: { m: PathsModel }) {
  return (
    <nav aria-label={wording('common', 'learn-paths-label')} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ ...label }}>{wording('common', 'learn-paths-label')}</div>
      {m.starts.map((st) => (
        <div key={st.id}>
          <div style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)', marginBottom: '4px' }}>{st.name}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', fontSize: '14.5px' }}>
            {st.topics.map((t) => <Fragment key={t.id}>{' '}{
              t.state === 'here' ? (
                t.href
                  ? <Link key={t.id} href={t.href} aria-current="true" className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>{t.name}</Link>
                  : <span key={t.id} aria-current="true" style={{ color: 'var(--accent)', fontWeight: '600' }}>{t.name}</span>
              ) : t.state === 'next' && t.href ? (
                <Link key={t.id} href={t.href} className="h-text-accent" style={{ color: 'var(--ink)' }}>{t.name}</Link>
              ) : (
                <span key={t.id} style={{ color: 'var(--dim)' }}>{t.name}</span>
              )}</Fragment>)}
          </div>
        </div>
      ))}
      <Link href="/learn" className="h-text-accent" style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{wording('common', 'learn-start-again')}</Link>
    </nav>
  );
}
