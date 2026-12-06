import Link from '@/user-interface/frame/PageLink';
import { chapters, templates } from '@/site-logic/tutorial/load';
import { BASE } from '@/site-logic/tutorial/tutorial.mjs';
import { MONO } from '@/user-interface/frame/ui';

// The tutorial's frame (R-CONTENT-022): the contents list beside each page, and above it on a phone, where it
// opens from a line at the top (a <details>, so it needs no script). The pages are static.
export default function TutorialLayout({ children }: { children: React.ReactNode }) {
  const list = (
    <ol style={{ listStyle: 'none', margin: '14px 0 0', padding: 0, borderTop: '1px solid rgba(var(--line-rgb),.1)' }}>
      {chapters().map((c) => (
        <li key={c.slug} style={{ borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
          <Link href={`${BASE}/${c.slug}`} className="h-text-accent" style={{ display: 'block', padding: '10px 0', fontSize: '14.5px', color: 'var(--ink3)' }}>{c.title}</Link>
        </li>
      ))}
      <li style={{ borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
        <Link href={`${BASE}/templates`} className="h-text-accent" style={{ display: 'block', padding: '10px 0', fontSize: '14.5px', color: 'var(--ink3)' }}>Templates ({templates().length - 1})</Link>
      </li>
    </ol>
  );
  const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
  return (
    <main style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,4vw,64px)', maxWidth: '1360px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)', alignItems: 'flex-start' }}>
      <nav aria-label="Contents of the tutorial" className="sig-tut-side" style={{ flex: '0 1 300px', minWidth: 'min(100%,240px)', position: 'sticky', top: '96px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
        <div style={kicker}><Link href={BASE} className="h-text-accent">Spec-driven Development</Link></div>
        {list}
      </nav>
      <details className="sig-tut-top" style={{ flexBasis: '100%' }}>
        <summary style={{ ...kicker, padding: '12px 0', cursor: 'pointer' }}>Contents</summary>
        {list}
      </details>
      <article style={{ flex: '1 1 560px', minWidth: 0 }}>{children}</article>
    </main>
  );
}
