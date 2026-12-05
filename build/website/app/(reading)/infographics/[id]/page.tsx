import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { notFound } from 'next/navigation';
import { Diagram } from '@/user-interface/infographics/Diagram';
import { CadenceMap } from '@/user-interface/infographics/CadenceMap';
import { diagramIds, diagramModel } from '@/site-logic/infographics/diagramData';
import { SOURCE } from '@/site-logic/infographics/diagrams.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { MONO } from '@/user-interface/frame/ui';

// A diagram of the Book's doors (R-DIAGRAM-001, R-DIAGRAM-003). Until the author has reviewed it, it is a draft on the parallel site: it says so,
// is not indexed, and isvara.io does not build it (R-DIAGRAM-004). The id `io-path` has a page of its own.
export const dynamicParams = false;
export const generateStaticParams = () => diagramIds().map((id) => ({ id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const m = diagramModel(id);
  if (!m) return {};
  const title = `${m.title} · Infographic`;
  return {
    title,
    description: m.description.length > 160 ? `${m.description.slice(0, 157)}...` : m.description,
    alternates: { canonical: `/infographics/${id}` },
    ...(m.draft ? { robots: { index: false, follow: true } } : {}),
    openGraph: { images: OG_IMAGE, type: 'article', title, description: m.description, url: `/infographics/${id}` },
    twitter: { card: 'summary_large_image', title, description: m.description },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = diagramModel(id);
  if (!m) notFound();
  const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
  return (
    <main style={{ maxWidth: m.html || m.original ? '1344px' : '760px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={kicker}>Infographic</div>
      <h1 style={{ margin: '8px 0 12px' }}>{m.title}</h1>
      <p style={{ margin: '0 0 20px', color: 'var(--mute)', lineHeight: 1.6 }}>{m.description}</p>
      {m.draft && (
        <p data-draft style={{ margin: '0 0 20px', padding: '12px 14px', border: '1px solid rgba(var(--line-rgb),.18)', borderRadius: '10px', fontSize: '14px' }}>Draft: the author has not reviewed this diagram yet.</p>
      )}
      {m.html ? <CadenceMap html={m.html} /> : null}
      {!m.html && <Diagram svg={m.svg} boxes={m.texts.map((t) => ({ name: t.name, label: t.label, text: t.text, href: t.sections[0]?.href ?? '' }))} />}
      {m.corrected.length > 0 && (
        <div data-corrected className="sig-site prose sig-prose">
          <h2 style={{ fontSize: '24px' }}>What differs from the author&apos;s original</h2>
          <ul>{m.corrected.map((c) => <li key={c.what}><strong>{c.what}.</strong> {c.why}</li>)}</ul>
        </div>
      )}
      {m.omitted.length > 0 && <p data-omitted style={{ margin: '12px 0 0', fontSize: '14px', color: 'var(--mute)' }}>The drawing stops where the Book has no section: {m.omitted.join(', ')} {m.omitted.length > 1 ? 'are' : 'is'} not drawn.</p>}
      <div className="sig-site prose sig-prose" data-diagram-text>
        <h2 style={{ fontSize: '24px' }}>The text of every box</h2>
        <ul>
          {m.texts.map((t) => (
            <li key={t.name}>
              <strong>{t.label}.</strong> {t.text} Book section:{' '}
              {t.sections.map((s, i) => (
                <span key={s.href}>{i > 0 && ', '}<Link href={s.href}>{s.heading}</Link></span>
              ))}
            </li>
          ))}
        </ul>
        <p data-source>{SOURCE}</p>
      </div>
    </main>
  );
}
