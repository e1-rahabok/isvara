import { Fragment } from 'react';
import Link from '@/user-interface/frame/PageLink';
import { BookRef } from './BookRef';
import { MONO } from '../frame/ui';
import { SectionText } from './SectionText';
import { readWording as wording } from '@/site-logic/wording/server';

// Pieces shared by the pages of /learn (R-CONTENT-009 to R-CONTENT-011): server components, so a page ships no script of its own.
export type SectionView = { href: string; book: string; page: string; anchor: string; heading: string; caption: string; inside: string[]; group: string | null };

export const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' };
export const wrap: React.CSSProperties = { maxWidth: '1100px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)' };
export const h1: React.CSSProperties = { margin: '16px 0 0', fontSize: 'clamp(34px,5vw,60px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1.05' };
export const h2: React.CSSProperties = { margin: '0', fontSize: 'clamp(22px,2.4vw,30px)', fontWeight: '500', letterSpacing: '-.03em', lineHeight: '1.2' };
export const label: React.CSSProperties = { fontFamily: MONO, fontSize: '11.5px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };

/** The trail above a title: each crumb a link, the last one plain. */
export function Trail({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label={wording('common', 'learn-trail-label')} style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px', fontFamily: MONO, fontSize: '12.5px', color: 'var(--mute)' }}>
      {items.map((c, i) => (
        <span key={`${i}-${c.name}`} style={{ display: 'inline-flex', gap: '10px' }}>
          {c.href ? <Link href={c.href} className="h-text-accent" style={{ color: 'var(--ink3)' }}>{c.name}</Link> : <span aria-current={i === items.length - 1 ? 'page' : undefined}>{c.name}</span>}
          {i < items.length - 1 && <span aria-hidden="true">/</span>}
        </span>
      ))}
    </nav>
  );
}

/** The runs of sections that share a group name, in order. */
export function groupsOf(sections: SectionView[]) {
  const groups: { name: string | null; items: SectionView[] }[] = [];
  for (const s of sections) {
    const last = groups[groups.length - 1];
    if (last && last.name === s.group) last.items.push(s);
    else groups.push({ name: s.group, items: [s] });
  }
  return groups;
}

/** The anchor of a group of a lesson on the course page, and of its technical notes. */
export const groupId = (lesson: number, gi: number) => `place-${lesson}-group-${gi}`;
export const notesId = (lesson: number) => `place-${lesson}-notes`;

/** Sections of the Book as links to their headings, each with the headings inside it. With `lesson`, the group names are not shown: the left column outlines them and links to each group's anchor. */
export function Sections({ sections, lesson, course }: { sections: SectionView[]; lesson?: number; course?: string }) {
  const groups = groupsOf(sections);
  // On the course page an entry whose title is repeated in the lesson, or is the course's own name, shows where it sits (its caption without the Part), so that look-alike entries differ.
  const alike = (s: SectionView) => lesson !== undefined && (sections.filter((o) => o.heading === s.heading).length > 1 || (course !== undefined && s.heading.trim().toLowerCase() === course.trim().toLowerCase()));
  // The caption without the book's title and without a part that repeats an earlier one.
  const under = (s: SectionView) => s.caption.split(' · ').slice(1).filter((p, i, a) => a.indexOf(p) === i).join(' · ');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {groups.map((g, gi) => (
        <div key={gi} id={lesson === undefined ? undefined : groupId(lesson, gi)} style={{ scrollMarginTop: '96px' }}>
          {g.name && lesson === undefined && <div style={{ ...label, marginBottom: '6px' }}>{g.name}</div>}
          <ol style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {g.items.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="h-text-accent" style={{ fontSize: '16px', fontWeight: '500', color: 'var(--ink)' }} data-source="book">{s.heading}</Link>
                {alike(s) && under(s) && <div data-under style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)', marginTop: '2px' }}><BookRef text={under(s)} /></div>}
                {s.inside.length > 0 && <div style={{ fontSize: '14px', lineHeight: '1.5', color: 'var(--ink3)', marginTop: '3px' }}>{s.inside.map((t, k) => <Fragment key={k}>{k > 0 && ' · '}<span data-source="book">{t}</span></Fragment>)}</div>}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

/** Technical notes that go deeper. A note's own page comes with R-CONTENT-025, so for now its title shows as text. */
export function Notes({ notes, lesson }: { notes: { id: string; title: string }[]; lesson?: number }) {
  if (notes.length === 0) return null;
  return (
    <div id={lesson === undefined ? undefined : notesId(lesson)} style={{ scrollMarginTop: '96px' }}>
      {lesson === undefined && <div style={{ ...label, marginBottom: '6px' }}>{wording('common', 'learn-notes-heading')}</div>}
      <ul style={{ margin: '0', padding: '0 0 0 18px', fontSize: '15px', lineHeight: '1.55', color: 'var(--ink3)' }}>
        {notes.map((n) => <li key={n.id} data-source="book">{n.title}</li>)}
      </ul>
    </div>
  );
}

/** The sections with the Book's own text in them, each under its heading, with the way to open it in the Book. */
export function SectionBlocks({ sections }: { sections: SectionView[] }) {
  const out: React.ReactNode[] = [];
  let group: string | null | undefined;
  for (const s of sections) {
    if (s.group && s.group !== group) out.push(<div key={`g-${s.href}`} style={{ ...label, margin: '28px 0 -4px', color: 'var(--accent)' }}>{s.group}</div>);
    group = s.group;
    out.push(
      <section key={s.href} aria-label={s.heading} style={{ marginTop: '26px' }}>
        <h3 style={{ margin: '0', fontSize: '22px', fontWeight: '500', letterSpacing: '-.02em', lineHeight: '1.25' }} data-source="book">{s.heading}</h3>
        <div style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)', margin: '4px 0 12px' }}><BookRef text={s.caption} /></div>
        <SectionText book={s.book} page={s.page} anchor={s.anchor} />
        <p style={{ margin: '12px 0 0', fontSize: '14px' }}>
          <Link href={s.href} className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>{wording('common', 'learn-open-in-book')}</Link>
        </p>
      </section>,
    );
  }
  return <div>{out}</div>;
}
