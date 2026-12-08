import Link from '@/user-interface/frame/PageLink';
import { readWording as wording } from '@/site-logic/wording/server';
import { Notes, SectionBlocks, Trail, h1, type SectionView } from './parts';
import { PathsNav, type PathsModel } from './PathsNav';

// A point of the grid (/learn/<topic>/<topic>[/<topic>], R-CONTENT-011): the Book's own text of the sections at that point, whatever the
// route that led there, with the three paths in view and the next topics only where the Book lists a point.
export type PointModel = {
  title: string;
  trail: { name: string; href?: string }[];
  sections: SectionView[];
  notes: { id: string; title: string }[];
  paths: PathsModel;
  courseHref: string | null;
  unreviewed?: boolean;
};

export function Point({ p }: { p: PointModel }) {
  return (
    <main style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,4vw,64px)', maxWidth: '1280px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)', alignItems: 'flex-start' }}>
      <aside style={{ flex: '0 1 260px', minWidth: 'min(100%,220px)', position: 'sticky', top: '96px' }} className="sig-reader-nav">
        <PathsNav m={p.paths} />
      </aside>
      <div style={{ flex: '1 1 560px', minWidth: '0', maxWidth: '800px' }}>
        <Trail items={p.trail} />
        <h1 style={{ ...h1, marginTop: '28px' }}>{p.title}</h1>
        <SectionBlocks sections={p.sections} />
        {p.notes.length > 0 && <div style={{ marginTop: '32px' }}><Notes notes={p.notes} /></div>}
        {p.courseHref && <p style={{ marginTop: '36px', fontSize: '15px' }}><Link href={p.courseHref} className="h-text-accent" style={{ color: 'var(--ink3)' }}>{wording('learn-point', 'back-to-course')}</Link></p>}
      </div>
    </main>
  );
}
