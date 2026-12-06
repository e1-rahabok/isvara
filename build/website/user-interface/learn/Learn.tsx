import Link from '@/user-interface/frame/PageLink';
import { BookRef } from './BookRef';
import { MONO } from '../frame/ui';
import { Trail, h1, h2, kicker, label, wrap, type SectionView } from './parts';

// /learn (R-CONTENT-009): the Book in its order, the SP5 framework in its order, and three starts. The page holds no count of pages
// and no level label (R-SITE-001, T-CONTENT-009c).
export type LearnModel = {
  framework: { line: string; sections: SectionView[] }[];
  diagram: { href: string; draft: boolean } | null;
  starts: { id: string; name: string; topics: { id: string; name: string; href: string | null; draft?: boolean }[] }[];
  readFirst: SectionView[];
  tools: SectionView[];
  books: { id: string; name: string; first: string; intro: { slug: string; title: string }[]; chapters: { num: string; title: string; href: string; sections: { num: string; title: string; href: string }[] }[] }[];
};

const link: React.CSSProperties = { color: 'var(--ink3)' };

function Inline({ sections }: { sections: SectionView[] }) {
  return (
    <>
      {sections.map((s, i) => (
        <span key={s.href}>
          {i > 0 && ' · '}
          <Link href={s.href} className="h-text-accent" style={link} data-source="book">{s.heading}</Link>
        </span>
      ))}
    </>
  );
}

export function Learn({ m }: { m: LearnModel }) {
  return (
    <main style={wrap}>
      <Trail items={[{ name: 'The Book' }]} />
      <div style={{ ...kicker, marginTop: '28px' }}>Read</div>
      <h1 style={h1}>The Book, by order or by starting point</h1>
      <p style={{ margin: '14px 0 0', maxWidth: '64ch', fontSize: '17px', lineHeight: '1.55', color: 'var(--ink3)' }}>
        The Book is read in its order, with the SP5 Framework, the IT business strategy supported by five components: Policy, Pillars, Process, People, Platform first. The technical part is entered from an object, a technology or an operation, and each start branches into the other two. Every route opens the same pages of the Book.
      </p>

      <section id="framework" aria-labelledby="framework-h" style={{ marginTop: 'clamp(40px,5vw,64px)', scrollMarginTop: '96px' }}>
        <h2 id="framework-h" style={h2}>The SP5 Framework, in order</h2>
        <p style={{ margin: '10px 0 0', fontSize: '14.5px' }}>
          <Link href="/learn/sp5-framework" className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>Read it in order, with the Book’s text</Link>
        </p>
        {m.diagram && (
          <p data-diagram-door style={{ margin: '10px 0 0', fontSize: '14.5px' }}>
            <Link href={m.diagram.href} className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>See it drawn</Link>{m.diagram.draft ? ' (Draft)' : ''}
          </p>
        )}
        <ol style={{ listStyle: 'none', margin: '20px 0 0', padding: '0', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
          {m.framework.map((f, i) => (
            <li key={f.line} style={{ display: 'flex', gap: '16px', padding: '14px 0', borderBottom: '1px solid rgba(var(--line-rgb),.1)' }}>
              <span style={{ flex: 'none', minWidth: '22px', fontFamily: MONO, fontSize: '12px', color: 'var(--dim)' }}>{i + 1}</span>
              <div style={{ minWidth: '0' }}>
                <div style={{ fontSize: '16px', fontWeight: '500' }}><BookRef text={f.line} /></div>
                <div style={{ marginTop: '4px', fontSize: '14.5px', lineHeight: '1.6' }}><Inline sections={f.sections} /></div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="starts" aria-labelledby="starts-h" style={{ marginTop: 'clamp(40px,5vw,64px)', scrollMarginTop: '96px' }}>
        <h2 id="starts-h" style={h2}>Three starts</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '28px 40px', marginTop: '20px' }}>
          {m.starts.map((st) => (
            <div key={st.id}>
              <div style={label}>Start from {st.id === 'operation' ? 'an operation' : st.id === 'object' ? 'an object' : 'a technology'}</div>
              <ul style={{ listStyle: 'none', margin: '10px 0 0', padding: '0', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '17px' }}>
                {st.topics.map((t) => (
                  <li key={t.id}>
                    {t.href
                      ? <><Link href={t.href} className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '500' }}>{t.name}</Link>{t.draft && <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}> · draft</span>}</>
                      : <span style={{ color: 'var(--mute)' }}>{t.name} <span style={{ fontFamily: MONO, fontSize: '11.5px' }}>· course to follow</span></span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="first" aria-labelledby="first-h" style={{ marginTop: 'clamp(40px,5vw,64px)', scrollMarginTop: '96px' }}>
        <h2 id="first-h" style={h2}>Read first, and the tools</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '20px 40px', marginTop: '16px', fontSize: '15px', lineHeight: '1.7' }}>
          <div><div style={label}>Read first, before any route</div><Inline sections={m.readFirst} /></div>
          <div><div style={label}>The tools, in order</div><Inline sections={m.tools} /></div>
        </div>
      </section>

      <section id="book" aria-labelledby="book-h" style={{ marginTop: 'clamp(40px,5vw,64px)', scrollMarginTop: '96px' }}>
        <h2 id="book-h" style={h2}>The Book, in its own order</h2>
        <div style={{ marginTop: '16px', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
          {m.books.map((b) => (
            <details key={b.id} style={{ borderBottom: '1px solid rgba(var(--line-rgb),.1)', padding: '14px 0' }}>
              <summary style={{ cursor: 'pointer', fontSize: '17px', fontWeight: '500' }}>{b.name}</summary>
              <ol style={{ listStyle: 'none', margin: '12px 0 0', padding: '0', columns: '3 240px', columnGap: '32px' }}>
                {b.intro.map((c) => (
                  <li key={c.slug} data-intro style={{ breakInside: 'avoid', padding: '5px 0', fontSize: '15px' }}>
                    <Link href={`/read/${b.id}/${c.slug}`} className="h-text-accent" style={link} {...(/ introduction$/.test(c.title) ? {} : { 'data-source': 'book' })}>{c.title}</Link>
                  </li>
                ))}
                {b.chapters.map((c) => (
                  <li key={c.num} data-chapter={c.num} style={{ breakInside: 'avoid', padding: '5px 0', fontSize: '15px' }}>
                    <Link href={c.href} className="h-text-accent" style={{ ...link, fontWeight: '500' }}>{c.num} <span data-source="book">{c.title}</span></Link>
                    {c.sections.length > 0 && (
                      <ol style={{ listStyle: 'none', margin: '4px 0 6px', padding: '0 0 0 18px', fontSize: '14px' }}>
                        {c.sections.map((x) => (
                          <li key={x.num} data-section={x.num} style={{ padding: '2px 0' }}>
                            <Link href={x.href} className="h-text-accent" style={link}>{x.num} <span data-source="book">{x.title}</span></Link>
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                ))}
              </ol>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
