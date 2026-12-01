import type { Metadata } from 'next';
import Link from 'next/link';
import { chapters } from '@/site-logic/tutorial/load';
import { BASE } from '@/site-logic/tutorial/tutorial.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { MONO } from '@/user-interface/frame/ui';

const TITLE = 'How it is built: a tutorial';
const DESC = 'A self-guided tutorial on spec-driven development with an AI agent, one chapter a page, with its drawings and templates. Isvara, Agent E2 and PCM are built with it.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: BASE },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: BASE },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// The contents list of the tutorial (R-CONTENT-022): every chapter in order, each at /how-its-built/<chapter>.
export default function HowItsBuilt() {
  const list = chapters();
  return (
    <div className="sig-site prose sig-prose">
      <h1>How it is built</h1>
      <p>A tutorial on spec-driven development with an AI agent: how to specify, build and test a system of several parts when an agent writes the code. Read it on your own, one chapter at a time. Isvara, Agent E2 and the Private Cloud Manager are built this way, and appear in it as examples.</p>
      <ol style={{ listStyle: 'none', padding: 0, margin: '28px 0 0' }}>
        {list.map((c, i) => (
          <li key={c.slug} style={{ padding: '14px 0', borderBottom: '1px solid rgba(var(--line-rgb),.1)' }}>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{i === 0 ? 'Start' : String(i).padStart(2, '0')}</span>
            <Link href={`${BASE}/${c.slug}`} className="h-text-accent" style={{ display: 'block', marginTop: '4px', fontSize: '18px', fontWeight: 600, color: 'var(--ink)' }}>{c.title}</Link>
          </li>
        ))}
      </ol>
      <p>Empty versions of the files the method produces are in the <Link href={`${BASE}/templates`}>templates</Link>.</p>
    </div>
  );
}
