import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { BASE } from '@/site-logic/tutorial/tutorial.mjs';
import { ALSO, LEADS, LOOP, SPECIFY } from '@/site-logic/tutorial/method.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { MONO } from '@/user-interface/frame/ui';
import { STACK } from '@/user-interface/frame/stack';

const TITLE = 'Spec-driven Development: a tutorial';
const DESC = 'A self-guided tutorial on spec-driven development with an AI agent: the method on one page, one chapter for each step, with drawings and templates.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: BASE },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: BASE },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

type Step = { name: string; ask: string; lead: keyof typeof LEADS; slug: string };

// The colour of a role is a second cue; each card also names its lead in words.
const LEAD_COLOUR: Record<string, string> = {
  you: '#2e9e5b',
  architect: '#3b7dd8',
  both: '#8a5cc7',
  implementer: '#7b8794',
  qa: '#d9822b',
};

const grid: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', margin: '14px 0 0' };

function Card({ step, n }: { step: Step; n: number }) {
  return (
    <Link
      href={`${BASE}/${step.slug}`}
      className="h-text-accent"
      style={{ display: 'block', padding: '14px 14px 14px 16px', borderRadius: '10px', border: '1px solid rgba(var(--line-rgb),.14)', borderLeft: `5px solid ${LEAD_COLOUR[step.lead]}`, textDecoration: 'none' }}
    >
      <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{n}</span>
      <span style={{ display: 'block', marginTop: '2px', fontSize: '17px', fontWeight: 600, color: 'var(--ink)' }}>{step.name}</span>
      <span style={{ display: 'block', marginTop: '4px', fontSize: '14px', lineHeight: 1.4, color: 'var(--ink3)' }}>{step.ask}</span>
      <span style={{ display: 'block', marginTop: '8px', fontFamily: MONO, fontSize: '11.5px', letterSpacing: '.04em', textTransform: 'uppercase', color: 'var(--mute)' }}>{LEADS[step.lead]}</span>
    </Link>
  );
}

// The contents page of the tutorial (R-CONTENT-022, T-CONTENT-022e): the method as one picture. Each step opens its chapter.
// The sidebar beside it lists the chapters, so this page holds no list of them.
export default function SpecDrivenDevelopment() {
  const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)', margin: '36px 0 0' };
  return (
    <div className="sig-site prose sig-prose">
      <h1>Spec-driven Development</h1>
      <p>A tutorial on spec-driven development with an AI agent. You write down what the system is and must do. The agent builds from those files, and a separate quality assurance (QA) session tests the build before it merges. Open a step to read its chapter.</p>
      <p><Link href={`${BASE}/start-here`} className="h-text-accent" style={{ textDecoration: "underline" }}>Start here</Link> for the steps in the order a first project takes them.</p>

      <div style={kicker}>First, write the specification</div>
      <div style={grid}>
        {SPECIFY.map((s, i) => <Card key={s.name} step={s as Step} n={i + 1} />)}
      </div>

      <div style={kicker}>Then repeat for every piece of work</div>
      <div style={grid}>
        {LOOP.map((s, i) => <Card key={s.name} step={s as Step} n={i + 1} />)}
      </div>
      <p style={{ fontSize: '14.5px', color: 'var(--ink3)' }}><span aria-hidden="true">↺ </span>A failed test goes back to the build. A correction or a new answer starts the next piece of work, and it changes the specification before any code.</p>

      <div style={kicker}>Also</div>
      <p style={{ marginTop: '10px' }}>
        {ALSO.map((a, i) => (
          <span key={a.slug}>{i > 0 ? ' · ' : ''}<Link href={`${BASE}/${a.slug}`} className="h-text-accent" style={{ textDecoration: "underline" }}>{a.name}</Link></span>
        ))}
        {' · '}<Link href={`${BASE}/templates`} className="h-text-accent" style={{ textDecoration: "underline" }}>Templates</Link>
      </p>

      <div style={kicker}>Powered by</div>
      <p style={{ marginTop: '10px' }}>The services and libraries Isvara runs on: the platform, the model, live search and the pipeline that keeps it current.</p>
      <div style={{ ...grid, margin: '10px 0 0' }}>
        {STACK.map((s) => (
          <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" className="h-text-accent" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(var(--line-rgb),.14)', textDecoration: 'none' }}>
            <span style={{ width: '40px', height: '40px', flex: 'none', display: 'grid', placeItems: 'center', overflow: 'hidden', borderRadius: '8px', color: 'var(--ink)' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {s.img ? <img src={s.img} alt="" width={40} height={40} style={{ display: 'block', objectFit: 'cover' }} /> : s.mark}
            </span>
            <span>
              <span style={{ display: 'block', fontSize: '16px', fontWeight: 600, color: 'var(--ink)' }}>{s.name}</span>
              <span style={{ display: 'block', marginTop: '2px', fontSize: '13.5px', lineHeight: 1.4, color: 'var(--ink3)' }}>{s.desc}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
