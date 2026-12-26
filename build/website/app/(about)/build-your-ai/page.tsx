import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { chapters, result } from '@/site-logic/build-your-ai/load';
import { AGENT_E2_REPO, BASE } from '@/site-logic/build-your-ai/rules.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { MONO } from '@/user-interface/frame/ui';
import { readExport, field } from '@/scripts/lib/export-reader.mjs';
import { readWording as wording } from '@/site-logic/wording/server';

export const dynamic = 'force-static';

const TITLE = wording('build-your-ai', 'browser-title');
const DESC = wording('build-your-ai', 'browser-description');

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: BASE },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, description: DESC, url: BASE },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// The three examples, as ids of the export's knowledge files (T-CONTENT-033d).
const MISCONCEPTION_ID = 'vsphere/architecture/provider-consumer';
const FLOW_ID = 'vsphere/technology/memory/decision-tree/is-overcommit-affecting-vm';
const CATALOG_ID = 'vsphere/technology/cpu/metrics/virtual-motherboard/ready';

/** A misconception line cut to the wrong reading and the first clause of its fix. */
const shortMisconception = (line: string): string => {
  const text = line.replace(/^- /, '');
  const [wrong, ...fix] = text.split(' → ');
  const clause = fix.join(' → ').split(/[;.]/)[0];
  return `${wrong} → ${clause}`;
};

type Rec = { id: string; sections: { heading: string; text: string }[]; misconceptions: string; catalog_rows: { row: Record<string, string | number> }[] };

const h2: React.CSSProperties = { fontSize: 'clamp(26px,2.8vw,36px)', fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.15, color: 'var(--ink)', margin: 'clamp(72px,8vw,112px) 0 0', textWrap: 'balance' };
const h3: React.CSSProperties = { fontSize: '20px', fontWeight: 600, letterSpacing: '-.01em', lineHeight: 1.3, color: 'var(--ink)', margin: 0 };
const list: React.CSSProperties = { margin: '10px 0 0', paddingLeft: '20px', fontSize: '16.5px', lineHeight: 1.7 };
const lede: React.CSSProperties = { margin: '14px 0 0', fontSize: '17px', lineHeight: 1.6, color: 'var(--ink3)' };
const label: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
const panel: React.CSSProperties = { padding: '20px 22px', borderRadius: '12px', border: '1px solid rgba(var(--line-rgb),.14)', background: 'var(--panel)' };
const cell: React.CSSProperties = { padding: '8px 12px', textAlign: 'left', borderBottom: '1px solid rgba(var(--line-rgb),.12)' };
const GREEN = '#2e9e5b';
/** A small drawing for the card of each page, on a 24 x 24 grid, in one neutral colour: the colours of the guide have a meaning, and a card has none of them. */
const DRAWINGS = [
  'M4 4h16v11H11l-5 5v-5H4z M10 7.6a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6 1 M12 12.6v.1', // a question
  'M3 4h6v5H3z M15 4h6v5h-6z M9 15h6v5H9z M9 6.500h6 M7 9l3.500 6 M17 9l-3.500 6', // a map
  'M9 6h11 M9 12h11 M9 18h11 M4 6h1 M4 12h1 M4 18h1', // a list
  'M3 4h12v8H8l-3 3v-3H3z M10 15v2h6l3 3v-3h2V9h-3', // a talk
  'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0 -18z M9 9l6 6 M15 9l-6 6', // a wrong belief
  'M3 6l1.500 1.500L7 5 M10 6h11 M3 12l1.500 1.500L7 11 M10 12h11 M3 18l1.500 1.500L7 17 M10 18h11', // checks in order
  'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6', // a file
  'M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 1 0 0 -13z M15.500 15.500L21 21 M8 10.500l2 2l3.500 -4', // a review
  'M3 5h18v14H3z M3 9h18 M6 7h.1 M9 7h.1 M7 13h10 M7 16h6', // a website
];
const srOnly: React.CSSProperties = { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' };
const GREY = '#8a97a6';
/** A model id such as `google/gemma-4-31b-it` without its maker. */
const shortName = (model: string) => model.replace(/^.*\//, '');

/** One open model: a grey bar alone, a green bar with Agent E2, on a scale of 0 to 100 with the frontier reference as a dashed line. */
function Bars({ model, alone, withE2, reference }: { model: string; alone: number; withE2: number; reference: number }) {
  const bar = (value: number, colour: string, name: string) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 52px', alignItems: 'center', gap: '10px' }}>
      <div style={{ position: 'relative', height: '22px', borderRadius: '6px', background: 'rgba(var(--line-rgb),.08)' }} aria-hidden="true">
        <div style={{ width: `${value}%`, height: '100%', borderRadius: '6px', background: colour }} />
        <div style={{ position: 'absolute', top: '-6px', bottom: '-6px', left: `${reference}%`, borderLeft: '2px dashed var(--ink3)' }} />
      </div>
      <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--ink)' }}><span style={srOnly}>{name}: </span>{value}%</span>
    </div>
  );
  return (
    <div style={{ display: 'grid', gap: '8px' }}>
      <div style={{ fontFamily: MONO, fontSize: '13px', color: 'var(--ink3)' }}>{shortName(model)}</div>
      {bar(alone, GREY, wording('build-your-ai', 'result-alone'))}
      {bar(withE2, GREEN, wording('build-your-ai', 'result-with'))}
    </div>
  );
}

function Example({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div style={{ ...panel, display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mute)' }}>{label}</div>
      <div style={{ fontSize: '15px', lineHeight: 1.5, color: 'var(--ink)', flex: 1 }}>{children}</div>
      <Link href={`/knowledge/${id}`} className="h-text-accent" style={{ fontSize: '14.5px', textDecoration: 'underline' }}>{wording('build-your-ai', 'look-open')}</Link>
    </div>
  );
}

// The Build Your AI page (R-CONTENT-033, R-SITE-026): what the reader gets, the guide in four stages
// with what a reader needs and the limits, three real examples, and an example of what is possible.
// It opens at the full width of the screen, with no sidebar.
export default function BuildYourAi() {
  const exp = readExport();
  const records = exp.records as unknown as Rec[];
  const byId = (id: string) => records.find((r) => field(r as unknown as Record<string, unknown>, 'id') === id);
  const res = result();
  const all = chapters();
  const maxMargin = Math.max(...res.rows.map((r) => r.margin));
  const reference = res.rows.find((r) => r.mode === 'web')?.final ?? 0;
  const models = [...new Set(res.rows.filter((r) => r.mode !== 'web').map((r) => r.model))];
  const pairs = models.map((m) => ({
    model: m,
    alone: res.rows.find((r) => r.model === m && r.mode === 'baseline')?.final ?? 0,
    withE2: res.rows.find((r) => r.model === m && r.mode === 'agent-e2')?.final ?? 0,
  }));
  const first = (byId(MISCONCEPTION_ID)?.misconceptions ?? '').split('\n').find((l) => l.startsWith('- ')) ?? '';
  const steps = (byId(FLOW_ID)?.sections ?? []).filter((x) => x.heading.startsWith('Step ')).map((x) => x.heading.replace(/^Step [a-z]: /, ''));
  const row = byId(CATALOG_ID)?.catalog_rows.map((r) => r.row).find((r) => r.metric === 'VM CPU Ready') ?? {};
  const modeLabel: Record<string, string> = { baseline: wording('build-your-ai', 'result-mode-baseline'), 'agent-e2': wording('build-your-ai', 'result-mode-agent-e2'), web: wording('build-your-ai', 'result-mode-web') };
  const stages: [string, string[]][] = [
    [wording('build-your-ai', 'stage-1'), [wording('build-your-ai', 'page-1'), wording('build-your-ai', 'page-2')]],
    [wording('build-your-ai', 'stage-2'), [wording('build-your-ai', 'page-3'), wording('build-your-ai', 'page-4')]],
    [wording('build-your-ai', 'stage-3'), [wording('build-your-ai', 'page-5'), wording('build-your-ai', 'page-6'), wording('build-your-ai', 'page-7')]],
    [wording('build-your-ai', 'stage-4'), [wording('build-your-ai', 'page-8'), wording('build-your-ai', 'page-9')]],
  ];
  // Each card: the page of the guide and the line under its title, in the order of the pages.
  const lines = stages.flatMap(([, l]) => l);
  const cards = all.map((c, i) => ({ n: i + 1, slug: c.slug, title: c.title, line: lines[i] }));
  return (
    <main style={{ maxWidth: '1280px', margin: '0 auto', padding: 'clamp(32px,5vw,72px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 'clamp(48px,6.6vw,88px)', fontWeight: 600, letterSpacing: '-.045em', lineHeight: 1, textWrap: 'balance' }}>{wording('build-your-ai', 'title')}</h1>
        <p style={{ margin: '28px 0 0', fontSize: 'clamp(22px,2.2vw,28px)', lineHeight: 1.35, letterSpacing: '-.01em', color: 'var(--ink)', }}>{wording('build-your-ai', 'lead')}</p>
        <p style={{ margin: '14px 0 0', fontSize: 'clamp(17px,1.5vw,19px)', lineHeight: 1.6, color: 'var(--mute)' }}>{wording('build-your-ai', 'intro')}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '28px' }}>
          <Link href={`${BASE}/${all[0].slug}`} className="h-fill" style={{ padding: '13px 22px', borderRadius: '10px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '16px', fontWeight: 600, textDecoration: 'none' }}>{wording('build-your-ai', 'start-button')}</Link>
          <a href="#example" className="h-accent" style={{ padding: '12px 21px', borderRadius: '10px', border: '1px solid rgba(var(--line-rgb),.28)', color: 'var(--ink)', fontSize: '16px', fontWeight: 500, textDecoration: 'none' }}>{wording('build-your-ai', 'example-button')}</a>
        </div>
      </div>

      <h2 style={h2}>{wording('build-your-ai', 'guide-heading')}</h2>
      <p style={lede}>{wording('build-your-ai', 'guide-intro')}</p>
      {/* The cards of one row share one height: each stage takes four rows of the outer grid (its label and up to three cards). */}
      <div data-guide-stages style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', columnGap: '22px', rowGap: '12px', marginTop: '26px' }}>
        {stages.map(([name, own], s) => {
          const from = stages.slice(0, s).reduce((n, [, l]) => n + l.length, 0);
          return (
            <div key={name} style={{ display: 'grid', gridRow: 'span 4', gridTemplateRows: 'subgrid' }}>
              <h3 style={{ ...label, margin: '10px 0 0', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '10px' }}>
                {name}
                {s < stages.length - 1 && (
                  <span data-stage-arrow aria-hidden="true" style={{ flex: 1, minWidth: '18px', display: 'flex', alignItems: 'center', marginRight: '-6px' }}>
                    <span style={{ flex: 1, borderTop: '2px solid var(--faint)' }} />
                    <span style={{ width: '8px', height: '8px', marginLeft: '-8px', borderTop: '2px solid var(--faint)', borderRight: '2px solid var(--faint)', transform: 'rotate(45deg)' }} />
                  </span>
                )}
              </h3>
              <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridRow: 'span 3', gridTemplateRows: 'subgrid' }}>
                {cards.slice(from, from + own.length).map((c) => (
                  <li key={c.slug} style={{ display: 'flex' }}>
                    <Link href={`${BASE}/${c.slug}`} className="h-card" style={{ ...panel, display: 'block', flex: 1, padding: '16px 18px', textDecoration: 'none', color: 'inherit' }}>
                      <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{c.n}</span>
                        <svg data-card-drawing aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="var(--mute)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={DRAWINGS[c.n - 1]} /></svg>
                      </span>
                      <span data-card-title style={{ display: 'block', marginTop: '4px', fontSize: '16px', fontWeight: 600, letterSpacing: '-.01em', color: 'var(--ink)' }}>{c.title}</span>
                      <span style={{ display: 'block', marginTop: '6px', fontSize: '14.5px', lineHeight: 1.45, color: 'var(--ink3)' }}>{c.line}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '22px', marginTop: '36px' }}>
        <div>
          <h3 style={h3}>{wording('build-your-ai', 'needs-heading')}</h3>
          <ul style={list}>
            <li>{wording('build-your-ai', 'needs-expert')}</li>
            <li>{wording('build-your-ai', 'needs-source')}</li>
            <li>{wording('build-your-ai', 'needs-model')}</li>
            <li>{wording('build-your-ai', 'needs-time')}</li>
          </ul>
        </div>
        <div>
          <h3 style={h3}>{wording('build-your-ai', 'limits-heading')}</h3>
          <ul style={list}>
            <li>{wording('build-your-ai', 'limits-coverage')}</li>
            <li>{wording('build-your-ai', 'limits-lossy')}</li>
            <li>{wording('build-your-ai', 'limits-result')}</li>
          </ul>
        </div>
      </div>

      <h2 id="example" style={h2}>{wording('build-your-ai', 'look-heading')}</h2>
      <p style={lede}>{wording('build-your-ai', 'look-intro')}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '14px', marginTop: '22px' }}>
        <Example label={wording('build-your-ai', 'look-misconception')} id={MISCONCEPTION_ID}>{shortMisconception(first)}</Example>
        <Example label={wording('build-your-ai', 'look-flow')} id={FLOW_ID}>
          <ol style={{ margin: 0, paddingLeft: '20px' }}>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
        </Example>
        <Example label={wording('build-your-ai', 'look-catalog')} id={CATALOG_ID}>
          {wording('build-your-ai', 'look-catalog-row', { metric: String(row.metric ?? ''), operator: String(row.operator ?? ''), value: String(row.value ?? ''), unit: String(row.unit ?? '') })}
        </Example>
      </div>

      <h2 style={h2}>{wording('build-your-ai', 'result-heading')}</h2>
      <p style={lede}>{wording('build-your-ai', 'result-intro')}</p>
      <div style={{ ...panel, marginTop: '22px', display: 'grid', gap: '22px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', fontSize: '14.5px', color: 'var(--ink3)' }}>
          <span><span aria-hidden="true" style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '3px', background: GREY, marginRight: '6px' }} />{wording('build-your-ai', 'result-alone')}</span>
          <span><span aria-hidden="true" style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '3px', background: GREEN, marginRight: '6px' }} />{wording('build-your-ai', 'result-with')}</span>
          <span><span aria-hidden="true" style={{ display: 'inline-block', width: '14px', borderTop: '2px dashed var(--ink3)', verticalAlign: 'middle', marginRight: '6px' }} />{wording('build-your-ai', 'result-reference', { score: reference })}</span>
        </div>
        {pairs.map((p) => <Bars key={p.model} model={p.model} alone={p.alone} withE2={p.withE2} reference={reference} />)}
      </div>
      <p style={{ ...lede, fontSize: '15.5px' }}>
        {wording('build-your-ai', 'result-note', { margin: maxMargin })}{' '}
        <a href={`${AGENT_E2_REPO}/blob/${res.agent_e2_commit}/${res.report}`} className="h-text-accent" style={{ textDecoration: 'underline' }}>{wording('build-your-ai', 'result-report-link')}</a>
      </p>
      <details style={{ marginTop: '12px', fontSize: '15px', color: 'var(--ink3)' }}>
        <summary style={{ cursor: 'pointer' }}>{wording('build-your-ai', 'result-table-summary')}</summary>
        <div className="prose-tablewrap" style={{ marginTop: '10px' }}>
          <table data-result-table style={{ borderCollapse: 'collapse', minWidth: '420px', width: '100%', maxWidth: '900px', fontSize: '14.5px' }}>
            <thead>
              <tr>
                <th style={cell}>{wording('build-your-ai', 'result-col-model')}</th>
                <th style={cell}>{wording('build-your-ai', 'result-col-mode')}</th>
                <th style={cell}>{wording('build-your-ai', 'result-col-final')}</th>
              </tr>
            </thead>
            <tbody>
              {res.rows.map((r) => (
                <tr key={`${r.model}-${r.mode}`}>
                  <td style={cell}>{r.model}</td>
                  <td style={cell}>{modeLabel[r.mode] ?? r.mode}</td>
                  <td style={cell}>{r.final}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <Link href={`${BASE}/${all[0].slug}`} className="h-card" style={{ ...panel, display: 'block', marginTop: 'clamp(64px,7vw,96px)', padding: 'clamp(24px,3vw,36px)', textDecoration: 'none', color: 'inherit', borderLeft: '5px solid var(--accent-fill)' }}>
        <span style={label}>{wording('build-your-ai', 'end-label')}</span>
        <span style={{ display: 'block', marginTop: '8px', fontSize: 'clamp(22px,2.4vw,30px)', fontWeight: 600, letterSpacing: '-.02em', color: 'var(--ink)' }}>{wording('build-your-ai', 'end-step', { title: all[0].title })} →</span>
      </Link>
    </main>
  );
}
