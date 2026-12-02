import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { readExport, field } from '@/scripts/lib/export-reader.mjs';
import { knowledgeView } from '@/site-logic/book-reading/knowledgeFile.mjs';
import { MONO } from '@/user-interface/frame/ui';

// A knowledge file of Agent E2, as the model reads it (R-CONTENT-024). Not for search engines: the Book is the text for people.
export const dynamicParams = false;

type Rec = { id: string; title: string; sections: { heading: string; text: string }[] };
let cache: Rec[] | null = null;
function records(): Rec[] {
  if (!cache) cache = (readExport().records as Record<string, unknown>[]).map((r) => ({ id: field(r, 'id') as string, title: field(r, 'title') as string, sections: field(r, 'sections') as Rec['sections'] }));
  return cache;
}

export const generateStaticParams = () => records().map((r) => ({ id: r.id.split('/') }));

const find = (id: string[]) => records().find((r) => r.id === id.join('/'));

export async function generateMetadata({ params }: { params: Promise<{ id: string[] }> }): Promise<Metadata> {
  const { id } = await params;
  const r = find(id);
  if (!r) return {};
  return { title: { absolute: `${r.title} · Knowledge file · Isvara` }, description: `${r.title}: a knowledge file of Agent E2, written for an AI model. The Book is the text written for people.`, robots: { index: false, follow: true }, alternates: { canonical: `/knowledge/${r.id}` } };
}

export default async function Page({ params }: { params: Promise<{ id: string[] }> }) {
  const { id } = await params;
  const r = find(id);
  if (!r) notFound();
  const v = knowledgeView(r);
  return (
    <main style={{ maxWidth: '820px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <p data-knowledge-note style={{ margin: '0 0 24px', padding: '14px 16px', border: '1px solid rgba(var(--line-rgb),.18)', borderRadius: '10px', fontSize: '14.5px', lineHeight: 1.6, color: 'var(--mute)' }}>
        {v.note} <Link href="/learn" className="h-text-accent">Open the Book</Link>
      </p>
      <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{v.id}</div>
      <div className="sig-site prose sig-prose" data-source="knowledge">
        <h1>{v.title}</h1>
        {v.sections.map((s: { heading: string; text: string }, i: number) => (
          <section key={i}>
            {s.heading && s.heading !== 'Intro' && <h2>{s.heading}</h2>}
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{s.text}</ReactMarkdown>
          </section>
        ))}
      </div>
    </main>
  );
}
