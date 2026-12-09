import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { BASE } from '@/site-logic/tutorial/tutorial.mjs';
import { ALSO, LEADS, LOOP, SPECIFY } from '@/site-logic/tutorial/method.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { MONO } from '@/user-interface/frame/ui';
import { settings as answerService } from '@/site-logic/answering/agentE2.mjs';
import { storeConnected } from '@/site-logic/common/redis';
import { buildArchitecture } from '@/site-logic/infographics/architectureView';
import { ArchitectureMap } from '@/user-interface/infographics/ArchitectureMap';
import { Key } from '@/user-interface/infographics/Key';
import { BuiltWith } from '@/user-interface/infographics/BuiltWith';
import { loadWording } from '@/site-logic/wording/load';

export const dynamic = 'force-dynamic';

const FILES = ['how-its-built'];
const wordsOf = () => {
  const files = loadWording(FILES);
  return (file: string, entry: string): string => {
    const value = files[file]?.[entry];
    if (value === undefined) throw new Error(`wording/${file}.md has no entry ${entry}`);
    return value;
  };
};

export function generateMetadata(): Metadata {
  const wording = wordsOf();
  const TITLE = wording('how-its-built', 'browser-title');
  const DESC = wording('how-its-built', 'browser-description');
  return {
    title: TITLE,
    description: DESC,
    alternates: { canonical: BASE },
    openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: BASE },
    twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
  };
}

type Step = { name: string; ask: string; lead: keyof typeof LEADS; slug: string };

// The colour of a card is who acts, as the key above the cards says; each card also names its lead in words.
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
  const wording = wordsOf();
  // What the deployment has connected is read when the page is served: the settings that Ask and the stores read (R-CONTENT-030).
  const view = buildArchitecture(wording, { answer: Boolean(answerService()), store: storeConnected() });
  const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)', margin: '36px 0 0' };
  return (
    <div className="sig-site prose sig-prose">
      <h1>{wording('how-its-built', 'page-title')}</h1>
      <p>{wording('how-its-built', 'page-intro')}</p>
      <p><Link href={`${BASE}/start-here`} className="h-text-accent" style={{ textDecoration: "underline" }}>{wording('how-its-built', 'start-here-link')}</Link> {wording('how-its-built', 'start-here')}</p>

      <Key title={wording('how-its-built', 'roles-legend-title')} items={Object.entries(LEADS).map(([id, label]) => ({ id, label, colour: LEAD_COLOUR[id] }))} />

      <div style={kicker}>{wording('how-its-built', 'specify-label')}</div>
      <div style={grid}>
        {SPECIFY.map((s, i) => <Card key={s.name} step={s as Step} n={i + 1} />)}
      </div>

      <div style={kicker}>{wording('how-its-built', 'loop-label')}</div>
      <div style={grid}>
        {LOOP.map((s, i) => <Card key={s.name} step={s as Step} n={i + 1} />)}
      </div>
      <p style={{ fontSize: '14.5px', color: 'var(--ink3)' }}><span aria-hidden="true">↺ </span>{wording('how-its-built', 'loop-note')}</p>

      <div style={kicker}>{wording('how-its-built', 'also-label')}</div>
      <p style={{ marginTop: '10px' }}>
        {ALSO.map((a, i) => (
          <span key={a.slug}>{i > 0 ? ' · ' : ''}<Link href={`${BASE}/${a.slug}`} className="h-text-accent" style={{ textDecoration: "underline" }}>{a.name}</Link></span>
        ))}
        {' · '}<Link href={`${BASE}/templates`} className="h-text-accent" style={{ textDecoration: "underline" }}>{wording('how-its-built', 'templates-link')}</Link>
      </p>

      <ArchitectureMap view={view} />
      <BuiltWith view={view} />
    </div>
  );
}
