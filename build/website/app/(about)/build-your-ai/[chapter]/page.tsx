import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { notFound } from 'next/navigation';
import { chapters } from '@/site-logic/build-your-ai/load';
import { BASE, proseOf } from '@/site-logic/build-your-ai/rules.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { BuildYourAiText } from '@/user-interface/build-your-ai/BuildYourAiText';
import { readWording as wording } from '@/site-logic/wording/server';
import { MONO } from '@/user-interface/frame/ui';

export const dynamicParams = false;

export function generateStaticParams() {
  return chapters().map((c) => ({ chapter: c.slug }));
}

const descriptionOf = (text: string): string => {
  const para = proseOf(text).split(/\n\s*\n/).map((p: string) => p.trim()).find((p: string) => p && !/^(#|[-*]\s|\d+\.\s)/.test(p)) ?? '';
  const flat = para.replace(/\s+/g, ' ');
  return flat.length > 155 ? `${flat.slice(0, flat.lastIndexOf(' ', 150)).replace(/[\s,;:.]+$/, '')}…` : flat;
};

export async function generateMetadata({ params }: { params: Promise<{ chapter: string }> }): Promise<Metadata> {
  const { chapter } = await params;
  const c = chapters().find((x) => x.slug === chapter);
  if (!c) return {};
  const url = `${BASE}/${c.slug}`;
  const title = wording('build-your-ai-chapter', 'chapter-title', { title: c.title });
  const description = descriptionOf(c.text).length >= 25 ? descriptionOf(c.text) : title;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { images: OG_IMAGE, type: 'article', title: `${title} · Isvara`, description, url },
    twitter: { card: 'summary_large_image', title: `${title} · Isvara`, description },
  };
}

// One page of the guide (R-CONTENT-034): the workspace's text unchanged, led by its picture, then the previous and the next page.
export default async function Chapter({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  const all = chapters();
  const idx = all.findIndex((c) => c.slug === chapter);
  if (idx === -1) notFound();
  const c = all[idx];
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx < all.length - 1 ? all[idx + 1] : null;
  const card: React.CSSProperties = { display: 'block', padding: '18px 20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px' };
  const small: React.CSSProperties = { display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' };
  return (
    <main style={{ maxWidth: '980px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={{ ...small, letterSpacing: '.08em', textTransform: 'uppercase' }}>
        <Link href={BASE} className="h-text-accent">{wording('build-your-ai-chapter', 'chapter-back')}</Link> · {wording('build-your-ai-chapter', 'chapter-number', { n: idx + 1 })}
      </div>
      <BuildYourAiText file={c.file} text={c.text} sha={c.sha} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', gap: '12px', marginTop: '48px' }}>
        {prev ? (
          <Link href={`${BASE}/${prev.slug}`} className="h-line30" style={card}>
            <span style={small}>{wording('build-your-ai-chapter', 'previous')}</span>
            <span style={{ display: 'block', marginTop: '6px', fontSize: '16px' }}>{prev.title}</span>
          </Link>
        ) : <span />}
        {next && (
          <Link href={`${BASE}/${next.slug}`} className="h-line30" style={{ ...card, textAlign: 'right' }}>
            <span style={small}>{wording('build-your-ai-chapter', 'next')}</span>
            <span style={{ display: 'block', marginTop: '6px', fontSize: '16px' }}>{next.title}</span>
          </Link>
        )}
      </div>
    </main>
  );
}
