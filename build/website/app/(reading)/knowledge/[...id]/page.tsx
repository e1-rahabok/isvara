import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { readExport, field } from '@/scripts/lib/export-reader.mjs';
import { readWording as wording } from '@/site-logic/wording/server';
import { knowledgeView } from '@/site-logic/book-reading/knowledgeFile.mjs';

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
  const { title } = r;
  return { title: { absolute: wording('knowledge-file', 'browser-title', { title }) }, description: wording('knowledge-file', 'browser-description', { title }), robots: { index: false, follow: true }, alternates: { canonical: `/knowledge/${r.id}` } };
}

export default async function Page({ params }: { params: Promise<{ id: string[] }> }) {
  const { id } = await params;
  const r = find(id);
  if (!r) notFound();
  const v = knowledgeView(r, wording('knowledge-file', 'note'));
  return (
    <main style={{ maxWidth: '820px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <p data-knowledge-note style={{ margin: '0 0 24px', padding: '14px 16px', border: '1px solid rgba(var(--line-rgb),.18)', borderRadius: '10px', fontSize: '14.5px', lineHeight: 1.6, color: 'var(--mute)' }}>
        {v.note} <Link href="/learn" className="h-text-accent">{wording('knowledge-file', 'book-link')}</Link>
      </p>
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
