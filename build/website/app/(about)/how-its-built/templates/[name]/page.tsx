import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { notFound } from 'next/navigation';
import { templates } from '@/site-logic/tutorial/load';
import { BASE } from '@/site-logic/tutorial/tutorial.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { MONO } from '@/user-interface/frame/ui';

export const dynamicParams = false;

const others = () => templates().filter((t) => t.name !== 'README');

export function generateStaticParams() {
  return others().map((t) => ({ name: t.name }));
}

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }): Promise<Metadata> {
  const { name } = await params;
  if (!others().some((t) => t.name === name)) return {};
  const title = `Template ${name}.md for spec-driven development`;
  const description = `The empty ${name}.md of the method, to copy into your own project and fill in with your agent.`;
  const url = `${BASE}/templates/${name}`;
  return { title, description, alternates: { canonical: url }, openGraph: { images: OG_IMAGE, type: 'article', title: `${title} · Isvara`, description, url }, twitter: { card: 'summary_large_image', title: `${title} · Isvara`, description } };
}

// One template, as the text to copy (R-CONTENT-022): the file itself is served from /tutorial/templates/<name>.md.
export default async function Template({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const t = others().find((x) => x.name === name);
  if (!t) notFound();
  return (
    <div className="sig-site prose sig-prose" data-source-file={t.file} data-source-sha256={t.sha}>
      <p style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}><Link href={`${BASE}/templates`} className="h-text-accent">Templates</Link> / {name}.md</p>
      <h1>{name}.md</h1>
      <p><a href={`/tutorial/templates/${name}.md`} download>Download {name}.md</a></p>
      <pre style={{ whiteSpace: 'pre-wrap', overflowX: 'auto' }}><code>{t.text}</code></pre>
    </div>
  );
}
