import Link from '@/user-interface/frame/PageLink';
import { BookRef } from './BookRef';
import { MONO } from '../frame/ui';
import { Notes, SectionBlocks, Sections, Trail, groupId, groupsOf, h1, h2, kicker, label, notesId, type SectionView } from './parts';
import { PathsNav, type PathsModel } from './PathsNav';
import { SectionText } from './SectionText';
import { WriteToUs } from './WriteToUs';
import { RememberCourse } from './RememberCourse';

// A course (R-CONTENT-010): its lessons in teaching order. The course page (/learn/<topic>) lists each lesson with what the reader will be
// able to do, where the lesson reads in the Book, the technical notes and, where the Book is silent, the gap. Each lesson is a page of its own
// (/learn/<topic>/lessons/<n>) with the Book's own text of what to read first and of the sections it opens, so no page carries a whole course
// (R-PERF-001). The three paths stay in view beside the lessons.
export type LessonView = { n: number; title: string; line: string | null; check?: boolean; readFirst: SectionView[]; sections: SectionView[]; notes: { id: string; title: string }[]; gap: string | null };
export type CourseModel = {
  name: string;
  draft?: boolean;
  trail: { name: string; href?: string }[];
  lessons: LessonView[];
  paths: PathsModel;
};

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

const lessonHref = (topic: string, n: number) => `/learn/${topic}/lessons/${n}`;

function Frame({ c, topic, current, children }: { c: CourseModel; topic: string; current: number | null; children: React.ReactNode }) {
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
                <div>
                  {current === null
                    ? <a href={`#lesson-${l.n}`} className="h-text-accent" style={{ color: 'var(--ink3)' }}>{l.title}</a>
                    : <Link href={lessonHref(topic, l.n)} aria-current={l.n === current ? 'page' : undefined} className="h-text-accent" style={{ color: l.n === current ? 'var(--ink)' : 'var(--ink3)' }}>{l.title}</Link>}
                  {current === null && <Outline l={l} />}
                </div>
              </li>
            ))}
          </ol>
        </nav>
      </aside>
      <div style={{ flex: '1 1 560px', minWidth: '0', maxWidth: '800px' }}><RememberCourse topic={topic} />{children}</div>
    </main>
  );
}

/** Under a lesson of the course page's left column: the group names and the technical notes of the lesson, each linking to its place in the lesson. */
function Outline({ l }: { l: LessonView }) {
  const names = groupsOf([...l.readFirst, ...l.sections]).map((g, gi) => ({ name: g.name, gi })).filter((g): g is { name: string; gi: number } => g.name !== null);
  if (names.length === 0 && l.notes.length === 0) return null;
  return (
    <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: '0', display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '13px' }}>
      {names.map((g) => <li key={g.gi}><a href={`#${groupId(l.n, g.gi)}`} className="h-text-accent" style={{ color: 'var(--mute)' }}>{g.name}</a></li>)}
      {l.notes.length > 0 && <li><a href={`#${notesId(l.n)}`} className="h-text-accent" style={{ color: 'var(--mute)' }}>Technical notes</a></li>}
    </ul>
  );
}

const draftNote = (
  <p data-draft style={{ margin: '0 0 20px', padding: '12px 14px', border: '1px solid rgba(var(--line-rgb),.18)', borderRadius: '10px', fontSize: '14px' }}>Draft: the author has not reviewed this course yet.</p>
);

function Gap({ c, l }: { c: CourseModel; l: LessonView }) {
  return (
    <div style={{ marginTop: '24px', border: '1px dashed rgba(var(--line-rgb),.3)', borderRadius: '8px', padding: '14px 16px', fontSize: '15px', lineHeight: '1.55' }}>
      <div style={{ ...label, marginBottom: '4px' }}>A gap</div>
      <p style={{ margin: '0 0 8px', color: 'var(--ink3)' }}>{l.gap}</p>
      <WriteToUs subject={`Addition: ${c.name}, ${l.title}`} section={`${c.name}, lesson ${l.n}: ${l.title}`} />
    </div>
  );
}

/** The course page: the lessons in order, each with its sections of the Book and a link to the lesson's own page. */
export function Course({ c, topic }: { c: CourseModel; topic: string }) {
  const taught = c.lessons.length;
  return (
    <Frame c={c} topic={topic} current={null}>
      <Trail items={c.trail} />
      <h1 style={{ ...h1, marginTop: '28px' }}>{c.name}: a course in {WORDS[taught] ?? taught} lessons</h1>
      {c.draft && draftNote}
      <ol style={{ listStyle: 'none', margin: 'clamp(28px,4vw,44px) 0 0', padding: '0', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
        {c.lessons.map((l, i) => {
          const next = c.lessons[i + 1];
          const listed = [...l.readFirst, ...l.sections];
          return (
            <li key={l.n} id={`lesson-${l.n}`} style={{ padding: 'clamp(24px,3vw,36px) 0', borderBottom: '1px solid rgba(var(--line-rgb),.14)', scrollMarginTop: '96px' }}>
              <h2 style={h2}>{l.title}</h2>
              {l.line && (
                <p style={{ margin: '14px 0 0', fontSize: '16px', lineHeight: '1.55' }}>
                  <span style={label}>You will be able to </span>
                  {l.line}
                </p>
              )}
              {listed.length > 0 && (
                <div style={{ marginTop: '20px' }}>
                  <Sections sections={listed} lesson={l.n} course={c.name} />
                </div>
              )}
              {l.notes.length > 0 && <div style={{ marginTop: '28px' }}><Notes notes={l.notes} lesson={l.n} /></div>}
              {l.gap && <Gap c={c} l={l} />}
              <p style={{ margin: '24px 0 0', display: 'flex', flexWrap: 'wrap', gap: '8px 24px' }}>
                {listed.length > 0 && <Link href={lessonHref(topic, l.n)} className="h-text-accent" style={{ fontWeight: '600', color: 'var(--accent)' }}>Read lesson {l.n} →</Link>}
                {next && <a href={`#lesson-${next.n}`} className="h-text-accent" style={{ fontWeight: '600', color: 'var(--ink3)' }}>Next lesson →</a>}
              </p>
            </li>
          );
        })}
      </ol>
    </Frame>
  );
}

/** One lesson of a course on its own page, with the Book's text of what to read first and of its sections. */
export function Lesson({ c, topic, n }: { c: CourseModel; topic: string; n: number }) {
  const l = c.lessons.find((x) => x.n === n);
  if (!l) return null;
  const prev = c.lessons.find((x) => x.n === n - 1);
  const next = c.lessons.find((x) => x.n === n + 1);
  const trail = [...c.trail.slice(0, -1), { name: c.name, href: `/learn/${topic}` }, { name: `Lesson ${n}` }];
  return (
    <Frame c={c} topic={topic} current={n}>
      <Trail items={trail} />
      <article id={`lesson-${l.n}`}>
        <div style={{ ...kicker, marginTop: '28px' }}>{c.name}, lesson {l.n} of {c.lessons.length}</div>
        <h1 style={h1}>{l.title}</h1>
        {c.draft && <div style={{ marginTop: '20px' }}>{draftNote}</div>}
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
        {l.gap && <Gap c={c} l={l} />}
        <p style={{ margin: '40px 0 0', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px', fontWeight: '600' }}>
          {prev ? <Link href={lessonHref(topic, prev.n)} className="h-text-accent" style={{ color: 'var(--ink3)' }}>← Lesson {prev.n}: {prev.title}</Link> : <Link href={`/learn/${topic}`} className="h-text-accent" style={{ color: 'var(--ink3)' }}>← All lessons of the course</Link>}
          {next && <Link href={lessonHref(topic, next.n)} className="h-text-accent" style={{ color: 'var(--accent)' }}>Next lesson {next.n}: {next.title} →</Link>}
        </p>
      </article>
    </Frame>
  );
}
