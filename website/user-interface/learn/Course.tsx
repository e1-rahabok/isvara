import Link from 'next/link';
import { BookRef } from './BookRef';
import { MONO } from '../frame/ui';
import { Notes, SectionBlocks, Trail, h1, h2, kicker, label, type SectionView } from './parts';
import { PathsNav, type PathsModel } from './PathsNav';
import { SectionText } from './SectionText';
import { WriteToUs } from './WriteToUs';

// A course (/learn/<topic>, R-CONTENT-010): its lessons in teaching order. Each lesson shows what the reader will be able to do, the
// Book's own text of what to read first and of the sections it opens, the technical notes that go deeper, and, where the Book is
// silent, the gap. The three paths stay in view beside the lessons.
export type LessonView = { n: number; title: string; line: string | null; check?: boolean; readFirst: SectionView[]; sections: SectionView[]; notes: { id: string; title: string }[]; gap: string | null };
export type CourseModel = {
  name: string;
  draft?: boolean;
  trail: { name: string; href?: string }[];
  lessons: LessonView[];
  paths: PathsModel;
};

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

export function Course({ c }: { c: CourseModel }) {
  const taught = c.lessons.length;
  return (
    <main style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,4vw,64px)', maxWidth: '1280px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)', alignItems: 'flex-start' }}>
      <aside style={{ flex: '0 1 260px', minWidth: 'min(100%,220px)', position: 'sticky', top: '96px', display: 'flex', flexDirection: 'column', gap: '28px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }} className="sig-reader-nav">
        <PathsNav m={c.paths} />
        <nav aria-label="Lessons">
          <div style={{ ...label, marginBottom: '8px' }}>Lessons</div>
          <ol style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px' }}>
            {c.lessons.map((l) => (
              <li key={l.n} style={{ display: 'flex', gap: '10px' }}>
                <span style={{ flex: 'none', fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)', minWidth: '14px' }}>{l.check ? '✓' : l.n}</span>
                <a href={`#lesson-${l.n}`} className="h-text-accent" style={{ color: 'var(--ink3)' }}>{l.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>

      <div style={{ flex: '1 1 560px', minWidth: '0', maxWidth: '800px' }}>
        <Trail items={c.trail} />
        <div style={{ ...kicker, marginTop: '28px' }}>A course</div>
        <h1 style={h1}>{c.name}: a course in {WORDS[taught] ?? taught} lessons</h1>
        {c.draft && (
          <p data-draft style={{ margin: '0 0 20px', padding: '12px 14px', border: '1px solid rgba(var(--line-rgb),.18)', borderRadius: '10px', fontSize: '14px' }}>Draft: the author has not reviewed this course yet.</p>
        )}
        <p style={{ margin: '14px 0 0', maxWidth: '62ch', fontSize: '17px', lineHeight: '1.55', color: 'var(--ink3)' }}>
          The Book’s own text, in a teaching order. To branch, pick a topic of another path at the left.
        </p>
        <ol style={{ listStyle: 'none', margin: 'clamp(28px,4vw,44px) 0 0', padding: '0', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
          {c.lessons.map((l, i) => {
            const next = c.lessons[i + 1];
            return (
              <li key={l.n} id={`lesson-${l.n}`} style={{ padding: 'clamp(24px,3vw,36px) 0', borderBottom: '1px solid rgba(var(--line-rgb),.14)', scrollMarginTop: '96px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px' }}>
                  <span style={{ fontFamily: MONO, fontSize: '13px', color: 'var(--accent)' }}>{l.check ? '✓' : l.n}</span>
                  <h2 style={h2}>{l.title}</h2>
                </div>
                {l.line && (
                  <p style={{ margin: '14px 0 0', fontSize: '16px', lineHeight: '1.55' }}>
                    <span style={label}>You will be able to </span>
                    {l.line}
                  </p>
                )}
                {l.readFirst.length > 0 && (
                  <div style={{ marginTop: '20px' }}>
                    <div style={{ ...label, marginBottom: '8px' }}>Read first</div>
                    {l.readFirst.map((s) => (
                      <details key={s.href} style={{ borderTop: '1px solid rgba(var(--line-rgb),.1)', padding: '10px 0' }}>
                        <summary style={{ cursor: 'pointer', fontSize: '16px', fontWeight: '500' }}><span data-source="book">{s.heading}</span> <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>· <BookRef text={s.caption} /></span></summary>
                        <div style={{ marginTop: '12px' }}>
                          <SectionText book={s.book} page={s.page} anchor={s.anchor} />
                          <p style={{ margin: '12px 0 0', fontSize: '14px' }}><Link href={s.href} className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>Open in the Book →</Link></p>
                        </div>
                      </details>
                    ))}
                  </div>
                )}
                {l.sections.length > 0 && <SectionBlocks sections={l.sections} />}
                {l.notes.length > 0 && <div style={{ marginTop: '28px' }}><Notes notes={l.notes} /></div>}
                {l.gap && (
                  <div style={{ marginTop: '24px', border: '1px dashed rgba(var(--line-rgb),.3)', borderRadius: '8px', padding: '14px 16px', fontSize: '15px', lineHeight: '1.55' }}>
                    <div style={{ ...label, marginBottom: '4px' }}>A gap</div>
                    <p style={{ margin: '0 0 8px', color: 'var(--ink3)' }}>{l.gap}</p>
                    <WriteToUs subject={`Addition: ${c.name}, ${l.title}`} section={`${c.name}, lesson ${l.n}: ${l.title}`} />
                  </div>
                )}
                {next && <p style={{ margin: '28px 0 0' }}><a href={`#lesson-${next.n}`} className="h-text-accent" style={{ fontWeight: '600', color: 'var(--accent)' }}>Next lesson →</a></p>}
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}
