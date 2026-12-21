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
const BOOK_NOTE = '/read/notes/vm-cpu-sizing-best-practices';
const REVIEW_COPY = 'human-knowledge/notes/vm_cpu_sizing_best_practices.md';

/** A misconception line cut to the wrong reading and the first clause of its fix. */
const shortMisconception = (line: string): string => {
  const text = line.replace(/^- /, '');
  const [wrong, ...fix] = text.split(' → ');
  const clause = fix.join(' → ').split(/[;.]/)[0];
  return `${wrong} → ${clause}`;
};

type Rec = { id: string; sections: { heading: string; text: string }[]; misconceptions: string; catalog_rows: { row: Record<string, string | number> }[] };

const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)', margin: '56px 0 0' };
const cell: React.CSSProperties = { padding: '10px 14px', textAlign: 'left', borderBottom: '1px solid rgba(var(--line-rgb),.12)' };
const colours = { grey: '#8a97a6', green: '#2e9e5b', blue: '#3b7dd8', purple: '#8a5cc7' };

function Box({ colour, name, reader, href, link, external }: { colour: keyof typeof colours; name: string; reader: string; href: string; link: string; external?: boolean }) {
  const a = external ? <a href={href} className="h-text-accent" style={{ textDecoration: 'underline' }}>{link}</a> : <Link href={href} className="h-text-accent" style={{ textDecoration: 'underline' }}>{link}</Link>;
  return (
    <div style={{ padding: '16px 18px', borderRadius: '10px', border: '1px solid rgba(var(--line-rgb),.14)', borderLeft: `5px solid ${colours[colour]}` }}>
      <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--ink)' }}>{name}</div>
      <div style={{ marginTop: '4px', fontSize: '14.5px', color: 'var(--ink3)' }}>{reader}</div>
      <div style={{ marginTop: '10px', fontSize: '14.5px' }}>{a}</div>
    </div>
  );
}

function Example({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div style={{ padding: '16px 18px', borderRadius: '10px', border: '1px solid rgba(var(--line-rgb),.14)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mute)' }}>{label}</div>
      <div style={{ fontSize: '15px', lineHeight: 1.5, color: 'var(--ink)', flex: 1 }}>{children}</div>
      <Link href={`/knowledge/${id}`} className="h-text-accent" style={{ fontSize: '14.5px', textDecoration: 'underline' }}>{wording('build-your-ai', 'look-open')}</Link>
    </div>
  );
}

// The Build Your AI page (R-CONTENT-033, R-SITE-026): the result, the path of an answer, the four places of knowledge,
// the ten steps, three examples, and what a reader needs. It opens at the full width of the screen, with no sidebar.
export default function BuildYourAi() {
  const exp = readExport();
  const records = exp.records as unknown as Rec[];
  const byId = (id: string) => records.find((r) => field(r as unknown as Record<string, unknown>, 'id') === id);
  const commit = field(exp.manifest, 'commit') as string;
  const count = field(exp.manifest, 'ai_knowledge_records') as number;
  const res = result();
  const all = chapters();
  const maxMargin = Math.max(...res.rows.map((r) => r.margin));
  const first = (byId(MISCONCEPTION_ID)?.misconceptions ?? '').split('\n').find((l) => l.startsWith('- ')) ?? '';
  const steps = (byId(FLOW_ID)?.sections ?? []).filter((x) => x.heading.startsWith('Step ')).map((x) => x.heading.replace(/^Step [a-z]: /, ''));
  const row = byId(CATALOG_ID)?.catalog_rows.map((r) => r.row).find((r) => r.metric === 'VM CPU Ready') ?? {};
  const modeLabel: Record<string, string> = {
    baseline: wording('build-your-ai', 'result-mode-baseline'),
    'agent-e2': wording('build-your-ai', 'result-mode-agent-e2'),
    web: wording('build-your-ai', 'result-mode-web'),
  };
  return (
    <main style={{ maxWidth: '1280px', margin: '0 auto', padding: 'clamp(32px,5vw,72px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <h1 style={{ margin: 0, fontSize: 'clamp(34px,4.6vw,60px)', fontWeight: 500, letterSpacing: '-.04em', lineHeight: 1.04, textWrap: 'balance' }}>{wording('build-your-ai', 'title')}</h1>
      <p style={{ margin: '20px 0 0', maxWidth: '760px', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: 1.6, color: 'var(--mute)' }}>{wording('build-your-ai', 'intro')}</p>
      <p style={{ margin: '12px 0 0', fontSize: '15.5px', color: 'var(--ink3)' }}>
        {wording('build-your-ai', 'spec-link-before')} <Link href="/how-its-built" className="h-text-accent" style={{ textDecoration: 'underline' }}>{wording('build-your-ai', 'spec-link')}</Link>.
      </p>

      <h2 style={kicker}>{wording('build-your-ai', 'result-heading')}</h2>
      <p style={{ margin: '10px 0 0', maxWidth: '760px', fontSize: '15.5px', color: 'var(--ink3)' }}>{wording('build-your-ai', 'result-intro', { round: res.round })}</p>
      <div className="prose-tablewrap" style={{ marginTop: '14px' }}>
        <table data-result-table style={{ borderCollapse: 'collapse', minWidth: '520px', width: '100%', maxWidth: '900px', fontSize: '15px' }}>
          <thead>
            <tr>
              <th style={cell}>{wording('build-your-ai', 'result-col-model')}</th>
              <th style={cell}>{wording('build-your-ai', 'result-col-mode')}</th>
              <th style={cell}>{wording('build-your-ai', 'result-col-final')}</th>
              <th style={cell}>{wording('build-your-ai', 'result-col-margin')}</th>
            </tr>
          </thead>
          <tbody>
            {res.rows.map((r) => (
              <tr key={`${r.model}-${r.mode}`}>
                <td style={cell}>{r.model}</td>
                <td style={cell}>{modeLabel[r.mode] ?? r.mode}</td>
                <td style={cell}>{r.final}%</td>
                <td style={cell}>±{r.margin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ margin: '10px 0 0', fontSize: '14.5px', color: 'var(--ink3)' }}>
        {wording('build-your-ai', 'result-note', { margin: maxMargin })}{' '}
        <a href={`${AGENT_E2_REPO}/blob/${res.agent_e2_commit}/${res.report}`} className="h-text-accent" style={{ textDecoration: 'underline' }}>{wording('build-your-ai', 'result-report-link')}</a>
      </p>

      <h2 style={kicker}>{wording('build-your-ai', 'answer-heading')}</h2>
      <p style={{ margin: '10px 0 0', fontSize: '15.5px', color: 'var(--ink3)' }}>{wording('build-your-ai', 'answer-intro')}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${BASE}/images/02-path-of-an-answer.svg`} alt={wording('build-your-ai', 'answer-picture-alt')} style={{ display: 'block', width: '100%', maxWidth: '1100px', height: 'auto', margin: '16px 0 8px' }} />
      <Link href={`${BASE}/the-path-of-an-answer`} className="h-text-accent" style={{ fontSize: '14.5px', textDecoration: 'underline' }}>{wording('build-your-ai', 'answer-chapter-link')}</Link>

      <h2 style={kicker}>{wording('build-your-ai', 'places-heading')}</h2>
      <p style={{ margin: '10px 0 0', fontSize: '15.5px', color: 'var(--ink3)' }}>{wording('build-your-ai', 'places-intro')}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '12px', marginTop: '14px' }}>
        <Box colour="grey" name={wording('build-your-ai', 'place-sources-name')} reader={wording('build-your-ai', 'place-sources-reader')} href={`${AGENT_E2_REPO}/blob/${commit}/project/sources/README.md`} link={wording('build-your-ai', 'place-sources-link')} external />
        <Box colour="green" name={wording('build-your-ai', 'place-knowledge-name')} reader={wording('build-your-ai', 'place-knowledge-reader')} href={`/knowledge/${CATALOG_ID}`} link={wording('build-your-ai', 'place-knowledge-link')} />
        <Box colour="purple" name={wording('build-your-ai', 'place-review-name')} reader={wording('build-your-ai', 'place-review-reader')} href={`${AGENT_E2_REPO}/blob/${commit}/${REVIEW_COPY}`} link={wording('build-your-ai', 'place-review-link')} external />
        <Box colour="blue" name={wording('build-your-ai', 'place-book-name')} reader={wording('build-your-ai', 'place-book-reader')} href={BOOK_NOTE} link={wording('build-your-ai', 'place-book-link')} />
      </div>

      <h2 style={kicker}>{wording('build-your-ai', 'tutorial-heading')}</h2>
      <p style={{ margin: '10px 0 0', fontSize: '15.5px', color: 'var(--ink3)' }}>{wording('build-your-ai', 'tutorial-intro')}</p>
      <ol style={{ listStyle: 'none', margin: '14px 0 0', padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
        {all.map((c, i) => (
          <li key={c.slug} style={{ display: 'flex' }}>
            <Link href={`${BASE}/${c.slug}`} className="h-text-accent" style={{ display: 'block', flex: 1, padding: '14px 16px', borderRadius: '10px', border: '1px solid rgba(var(--line-rgb),.14)', textDecoration: 'none' }}>
              <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{i + 1}</span>
              <span style={{ display: 'block', marginTop: '2px', fontSize: '17px', fontWeight: 600, color: 'var(--ink)' }}>{c.title}</span>
            </Link>
          </li>
        ))}
      </ol>

      <h2 style={kicker}>{wording('build-your-ai', 'look-heading')}</h2>
      <p style={{ margin: '10px 0 0', fontSize: '15.5px', color: 'var(--ink3)' }}>{wording('build-your-ai', 'look-intro')}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px', marginTop: '14px' }}>
        <Example label={wording('build-your-ai', 'look-misconception')} id={MISCONCEPTION_ID}>{shortMisconception(first)}</Example>
        <Example label={wording('build-your-ai', 'look-flow')} id={FLOW_ID}>
          <ol style={{ margin: 0, paddingLeft: '20px' }}>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
        </Example>
        <Example label={wording('build-your-ai', 'look-catalog')} id={CATALOG_ID}>
          {wording('build-your-ai', 'look-catalog-row', { metric: String(row.metric ?? ''), operator: String(row.operator ?? ''), value: String(row.value ?? ''), unit: String(row.unit ?? '') })}
        </Example>
      </div>

      <h2 style={kicker}>{wording('build-your-ai', 'needs-heading')}</h2>
      <ul style={{ margin: '12px 0 0', paddingLeft: '20px', lineHeight: 1.7 }}>
        <li>{wording('build-your-ai', 'needs-expert')}</li>
        <li>{wording('build-your-ai', 'needs-source')}</li>
        <li>{wording('build-your-ai', 'needs-model')}</li>
        <li>{wording('build-your-ai', 'needs-time')}</li>
      </ul>
      <h2 style={kicker}>{wording('build-your-ai', 'limits-heading')}</h2>
      <ul style={{ margin: '12px 0 0', paddingLeft: '20px', lineHeight: 1.7 }}>
        <li>{wording('build-your-ai', 'limits-coverage', { count })}</li>
        <li>{wording('build-your-ai', 'limits-lossy')}</li>
        <li>{wording('build-your-ai', 'limits-model')}</li>
      </ul>
    </main>
  );
}
