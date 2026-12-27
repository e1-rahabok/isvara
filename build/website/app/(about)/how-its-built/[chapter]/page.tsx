import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { notFound } from 'next/navigation';
import { chapters, pin, pinnedFiles, steps } from '@/site-logic/tutorial/load';
import { neighboursOf, placeOf } from '@/site-logic/tutorial/method.mjs';
import { BASE, resolveHref, resolveImage } from '@/site-logic/tutorial/tutorial.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { GuideText } from '@/user-interface/reader/GuideText';
import { TutorialText } from '@/user-interface/reader/TutorialText';
import { readWording as wording } from '@/site-logic/wording/server';
import { TutorialLabel } from '@/user-interface/reader/TutorialLabel';
import { MONO } from '@/user-interface/frame/ui';

export const dynamicParams = false;

export function generateStaticParams() {
  return chapters().map((c) => ({ chapter: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ chapter: string }> }): Promise<Metadata> {
  const { chapter } = await params;
  const c = chapters().find((x) => x.slug === chapter);
  if (!c) return {};
  const url = `${BASE}/${c.slug}`;
  // The site's title template adds " · Isvara"; a title needs at least 15 characters without it.
  const title = c.title.length >= 15 ? c.title : wording('how-its-built-chapter', 'short-title', { title: c.title });
  return {
    title,
    description: c.description,
    alternates: { canonical: url },
    openGraph: { images: OG_IMAGE, type: 'article', title: `${title} · Isvara`, description: c.description, url },
    twitter: { card: 'summary_large_image', title: `${title} · Isvara`, description: c.description },
  };
}

// One step or one chapter of the tutorial (R-CONTENT-022, R-CONTENT-035): the workspace's text unchanged, under the name of its step, then the
// previous and the next one. A step page leads to the next step, a chapter to the next chapter.
export default async function Chapter({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  const all = chapters();
  const c = all.find((x) => x.slug === chapter);
  if (!c) notFound();
  const files = pinnedFiles();
  const commit = pin().commit;
  const six = steps();
  const { step, isStep } = placeOf(c.slug, six);
  const near = neighboursOf(c.slug, six);
  const prev = all.find((x) => x.slug === near.prev);
  const next = all.find((x) => x.slug === near.next);
  const stepPage = step >= 0 ? all.find((x) => x.slug === six.steps[step].page) : undefined;
  const card: React.CSSProperties = { display: 'block', padding: '18px 20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px' };
  const small: React.CSSProperties = { display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' };
  return (
    <>
      <TutorialLabel>
        {!stepPage
          ? <Link href={BASE} className="h-text-accent">{wording('how-its-built', 'page-title')}</Link>
          : isStep
            ? wording('how-its-built-chapter', 'step-number', { n: step + 1 })
            : <Link href={`${BASE}/${stepPage.slug}`} className="h-text-accent">{wording('how-its-built-chapter', 'step-of', { n: step + 1, title: stepPage.title })}</Link>}
      </TutorialLabel>
      {isStep
        ? <GuideText file={c.file} text={c.text} sha={c.sha} hrefOf={(href) => resolveHref(href, c.file, { chapters: files.chapters, templates: files.templates, commit })} imageOf={(src) => resolveImage(src, c.file)} />
        : <TutorialText file={c.file} text={c.text} sha={c.sha} chapters={files.chapters} templates={files.templates} commit={commit} />}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', gap: '12px', marginTop: '56px' }}>
        {prev ? (
          <Link href={`${BASE}/${prev.slug}`} className="h-line30" style={card}>
            <span style={small}>{wording('how-its-built-chapter', 'previous')}</span>
            <span style={{ display: 'block', marginTop: '6px', fontSize: '16px' }}>{prev.title}</span>
          </Link>
        ) : <span />}
        {next && (
          <Link href={`${BASE}/${next.slug}`} className="h-line30" style={{ ...card, textAlign: 'right' }}>
            <span style={small}>{wording('how-its-built-chapter', 'next')}</span>
            <span style={{ display: 'block', marginTop: '6px', fontSize: '16px' }}>{next.title}</span>
          </Link>
        )}
      </div>
    </>
  );
}
