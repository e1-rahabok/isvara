import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { Diagram } from '@/user-interface/infographics/Diagram';
import { level1Model } from '@/site-logic/infographics/performanceLevel1Model.mjs';
import { readWording as wording } from '@/site-logic/wording/server';
import { OG_IMAGE } from '@/site-logic/common/seo';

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
  return (
    <main style={{ maxWidth: '1344px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <h1 style={{ margin: '0 0 20px' }}>{m.title}</h1>
      <p style={{ margin: '0 0 16px' }}><Link href="/infographics/health-check-level-0" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>{wording('infographic-performance-level-1', 'back')}</Link></p>
      <Diagram svg={m.svg} boxes={(m.texts as Text[]).filter((t) => !/^In the model/i.test(t.text)).map((t) => ({ name: t.name, label: t.label, text: t.text, href: t.flows[0]?.href ?? '' }))} />
      <div className="sig-site prose sig-prose" data-diagram-text>
        <ul>
          {(m.texts as Text[]).filter((t) => !/^In the model/i.test(t.text)).map((t) => (
            <li key={t.name}>
              <strong>{t.label}.</strong> {t.text}{' '}
              {t.flows.length > 0 && <>{wording('infographic-performance-level-1', 'flow-link')} {t.flows.map((fl: Flow, i: number) => <span key={fl.id}>{i > 0 && ', '}<Link href={fl.href}>{fl.label}</Link></span>)}</>}
            </li>
          ))}
        </ul>
        <p><a href={m.reference}>{wording('infographic-performance-level-1', 'reference')}</a></p>
      </div>
    </main>
  );
}
