import { BookRef } from './BookRef';
import Link from '@/user-interface/frame/PageLink';
import { MONO } from '../frame/ui';
import { readWording as wording } from '@/site-logic/wording/server';
import { SectionBlocks, Trail, h1, h2, kicker, label, type SectionView } from './parts';

// /learn/sp5-framework (R-CONTENT-009): the steps of the framework in the order of the course map, each with the Book's own text of its
// sections. Read in its order; it is not a course, so it has no lessons and no count (T-CONTENT-009e).
export type FrameworkModel = {
  diagram: { href: string; draft: boolean } | null;
  steps: { n: number; line: string; sections: SectionView[] }[];
};

export function Framework({ m }: { m: FrameworkModel }) {
  const sp5 = wording('common', 'sp5-framework');
  return (
    <main style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,4vw,64px)', maxWidth: '1280px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)', alignItems: 'flex-start' }}>
      <aside style={{ flex: '0 1 260px', minWidth: 'min(100%,220px)', position: 'sticky', top: '96px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }} className="sig-reader-nav">
        <nav aria-label={wording('learn-sp5-framework', 'steps-label')}>
          <div style={{ ...label, marginBottom: '8px' }}>{wording('learn-sp5-framework', 'steps-heading')}</div>
          <ol style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px' }}>
            {m.steps.map((s) => (
              <li key={s.n} style={{ display: 'flex', gap: '10px' }}>
                <span style={{ flex: 'none', fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)', minWidth: '14px' }}>{s.n}</span>
                <a href={`#step-${s.n}`} className="h-text-accent" style={{ color: 'var(--ink3)' }}><BookRef text={s.line} /></a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>

      <div style={{ flex: '1 1 560px', minWidth: '0', maxWidth: '800px' }}>
        <Trail items={[{ name: wording('learn-sp5-framework', 'breadcrumb-book'), href: '/learn' }, { name: wording('learn-sp5-framework', 'breadcrumb-page') }]} />
        <div style={{ ...kicker, marginTop: '28px' }}>{wording('learn-sp5-framework', 'eyebrow')}</div>
        <h1 style={h1}>{wording('learn-sp5-framework', 'title')}</h1>
        <p style={{ margin: '14px 0 0', maxWidth: '62ch', fontSize: '17px', lineHeight: '1.55', color: 'var(--ink3)' }}>
          {wording('learn-sp5-framework', 'intro', { sp5 })}
        </p>
        {m.diagram && (
          <p data-diagram-door style={{ margin: '12px 0 0', fontSize: '14.5px' }}>
            <Link href={m.diagram.href} className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>{wording('learn-sp5-framework', 'drawn-link')}</Link>{m.diagram.draft ? <>{' '}{wording('learn-sp5-framework', 'draft-mark')}</> : ''}
          </p>
        )}
        <ol style={{ listStyle: 'none', margin: 'clamp(28px,4vw,44px) 0 0', padding: '0', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
          {m.steps.map((s, i) => {
            const next = m.steps[i + 1];
            return (
              <li key={s.n} id={`step-${s.n}`} style={{ padding: 'clamp(24px,3vw,36px) 0', borderBottom: '1px solid rgba(var(--line-rgb),.14)', scrollMarginTop: '96px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px' }}>
                  <span style={{ fontFamily: MONO, fontSize: '13px', color: 'var(--accent)' }}>{s.n}</span>
                  <h2 style={h2}><BookRef text={s.line} /></h2>
                </div>
                <SectionBlocks sections={s.sections} />
                {next && <p style={{ margin: '28px 0 0' }}><a href={`#step-${next.n}`} className="h-text-accent" style={{ fontWeight: '600', color: 'var(--accent)' }}>{wording('learn-sp5-framework', 'next-before')} <BookRef text={next.line} /> {wording('learn-sp5-framework', 'next-after')}</a></p>}
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}
