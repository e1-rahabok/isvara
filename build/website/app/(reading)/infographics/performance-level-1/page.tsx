import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { Diagram } from '@/user-interface/infographics/Diagram';
import { level1Model } from '@/site-logic/infographics/performanceLevel1Model.mjs';
import { readWording as wording } from '@/site-logic/wording/server';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { MONO } from '@/user-interface/frame/ui';

// The performance Level 1 drawing (R-DIAGRAM-008): its boxes open the Level 2 flows. Not indexed until the author has reviewed it on
// isvara.io (R-DIAGRAM-004); no Book page links to it. Read at build time from Agent E2's export.
type Flow = { id: string; href: string; label: string };
type Text = { name: string; label: string; text: string; flows: Flow[] };
const model = () => level1Model(wording as (file: string, entry: string, values?: Record<string, string>) => string);

export async function generateMetadata(): Promise<Metadata> {
  const m = model();
  const title = wording('infographic-other', 'browser-title', { title: m.title });
  return {
    title,
    description: m.description.length > 160 ? `${m.description.slice(0, 157)}...` : m.description,
    alternates: { canonical: `/infographics/${m.id}` },
    robots: { index: false, follow: true },
    openGraph: { images: OG_IMAGE, type: 'article', title, description: m.description, url: `/infographics/${m.id}` },
    twitter: { card: 'summary_large_image', title, description: m.description },
  };
}

export default function Page() {
  const m = model();
  const kickerStyle: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
  return (
    <main style={{ maxWidth: '1344px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={kickerStyle}>{wording('infographic-other', 'kicker')}</div>
      <h1 style={{ margin: '8px 0 12px' }}>{m.title}</h1>
      <p style={{ margin: '0 0 8px', color: 'var(--mute)', lineHeight: 1.6 }}>{m.description}</p>
      <p data-scroll-hint style={{ margin: '0 0 16px', fontSize: '14px', color: 'var(--mute)' }}>{wording('infographic-performance-level-1', 'scroll-hint')}</p>
      <Diagram hint={wording('infographic-performance-level-1', 'hint')} svg={m.svg} boxes={(m.texts as Text[]).map((t) => ({ name: t.name, label: t.label, text: t.text, href: t.flows[0]?.href ?? '' }))} />
      {m.noFlow.length > 0 && (
        <p data-no-flow style={{ margin: '12px 0 0', fontSize: '14px', color: 'var(--mute)' }}>
          <strong>{wording('infographic-performance-level-1', 'gap-heading')}:</strong> {m.noFlow.join(', ')}.
        </p>
      )}
      <div className="sig-site prose sig-prose" data-diagram-text>
        <h2 style={{ fontSize: '24px' }}>{wording('infographic-performance-level-1', 'list-heading')}</h2>
        <ul>
          {(m.texts as Text[]).map((t) => (
            <li key={t.name}>
              <strong>{t.label}.</strong> {t.text}{' '}
              {t.flows.length > 0
                ? <>{wording('infographic-performance-level-1', 'flow-link')} {t.flows.map((fl: Flow, i: number) => <span key={fl.id}>{i > 0 && ', '}<Link href={fl.href}>{fl.label}</Link></span>)}</>
                : wording('infographic-performance-level-1', 'flow-none')}
            </li>
          ))}
        </ul>
        <p data-source>{wording('infographic-performance-level-1', 'source')}</p>
      </div>
    </main>
  );
}
