import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { chapters, result } from '@/site-logic/build-your-ai/load';
import { AGENT_E2_REPO, BASE } from '@/site-logic/build-your-ai/rules.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { MONO } from '@/user-interface/frame/ui';
import { readExport, field } from '@/scripts/lib/export-reader.mjs';
import { Picture } from '@/user-interface/build-your-ai/BuildYourAiText';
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
const lede: React.CSSProperties = { margin: '14px 0 0', maxWidth: '820px', fontSize: '17px', lineHeight: 1.6, color: 'var(--ink3)' };
const label: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
const panel: React.CSSProperties = { padding: '20px 22px', borderRadius: '12px', border: '1px solid rgba(var(--line-rgb),.14)', background: 'var(--panel)' };
const cell: React.CSSProperties = { padding: '8px 12px', textAlign: 'left', borderBottom: '1px solid rgba(var(--line-rgb),.12)' };
const GREEN = '#2e9e5b';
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

// The Build Your AI page (R-CONTENT-033, R-SITE-026): what the guide is and who it is for, its nine pages in four stages,
// what a reader needs and the limits, three real examples, and an example of what is possible.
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
        <p style={{ margin: '28px 0 0', maxWidth: '1000px', fontSize: 'clamp(22px,2.2vw,28px)', lineHeight: 1.35, letterSpacing: '-.01em', color: 'var(--ink)', textWrap: 'pretty' }}>{wording('build-your-ai', 'lead')}</p>
        <p style={{ margin: '14px 0 0', maxWidth: '1000px', fontSize: 'clamp(17px,1.5vw,19px)', lineHeight: 1.6, color: 'var(--mute)', textWrap: 'pretty' }}>{wording('build-your-ai', 'intro')}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '28px' }}>
          <Link href={`${BASE}/${all[0].slug}`} className="h-fill" style={{ padding: '13px 22px', borderRadius: '10px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '16px', fontWeight: 600, textDecoration: 'none' }}>{wording('build-your-ai', 'start-button')}</Link>
          <a href="#example" className="h-accent" style={{ padding: '12px 21px', borderRadius: '10px', border: '1px solid rgba(var(--line-rgb),.28)', color: 'var(--ink)', fontSize: '16px', fontWeight: 500, textDecoration: 'none' }}>{wording('build-your-ai', 'example-button')}</a>
        </div>
        <p style={{ margin: '22px 0 0', fontSize: '15px', color: 'var(--ink3)' }}>
          {wording('build-your-ai', 'spec-link-before')} <Link href="/how-its-built" className="h-text-accent" style={{ textDecoration: 'underline' }}>{wording('build-your-ai', 'spec-link')}</Link>.
        </p>
      </div>

      <h2 style={h2}>{wording('build-your-ai', 'guide-heading')}</h2>
      <p style={lede}>{wording('build-your-ai', 'guide-intro')}</p>
      <div style={{ maxWidth: '900px', marginTop: '6px' }}>
        <Picture src={`${BASE}/images/framework.svg`} alt={wording('build-your-ai', 'guide-picture-alt')} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: '22px', marginTop: '26px', alignItems: 'start' }}>
        {stages.map(([name, own], s) => {
          const from = stages.slice(0, s).reduce((n, [, l]) => n + l.length, 0);
          return (
            <div key={name}>
              <h3 style={{ ...label, margin: '0 0 12px', fontWeight: 500 }}>{name}</h3>
              <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '12px' }}>
                {cards.slice(from, from + own.length).map((c) => (
                  <li key={c.slug} style={{ display: 'flex' }}>
                    <Link href={`${BASE}/${c.slug}`} className="h-card" style={{ ...panel, display: 'block', flex: 1, padding: '16px 18px', textDecoration: 'none', color: 'inherit' }}>
                      <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{c.n}</span>
                      <span style={{ display: 'block', marginTop: '4px', fontSize: '17px', fontWeight: 600, color: 'var(--ink)' }}>{c.title}</span>
                      <span style={{ display: 'block', marginTop: '6px', fontSize: '14.5px', lineHeight: 1.45, color: 'var(--ink3)' }}>{c.line}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 'clamp(24px,4vw,56px)' }}>
        <section>
          <h2 style={h2}>{wording('build-your-ai', 'needs-heading')}</h2>
          <ul style={{ margin: '16px 0 0', paddingLeft: '20px', fontSize: '17px', lineHeight: 1.8 }}>
            <li>{wording('build-your-ai', 'needs-expert')}</li>
            <li>{wording('build-your-ai', 'needs-source')}</li>
            <li>{wording('build-your-ai', 'needs-model')}</li>
            <li>{wording('build-your-ai', 'needs-time')}</li>
          </ul>
        </section>
        <section>
          <h2 style={h2}>{wording('build-your-ai', 'limits-heading')}</h2>
          <ul style={{ margin: '16px 0 0', paddingLeft: '20px', fontSize: '17px', lineHeight: 1.8 }}>
            <li>{wording('build-your-ai', 'limits-coverage')}</li>
            <li>{wording('build-your-ai', 'limits-lossy')}</li>
            <li>{wording('build-your-ai', 'limits-result')}</li>
          </ul>
        </section>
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
      <div style={{ ...panel, marginTop: '22px', maxWidth: '900px', display: 'grid', gap: '22px' }}>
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
