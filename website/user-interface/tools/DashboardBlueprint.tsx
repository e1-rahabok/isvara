'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { COMMON_FILES, EXPORT_COMMIT, PERSONAS, blueprintMarkdown, blueprintPdf, blueprintSeed, fileView, parts, type Block, type Persona } from '@/site-logic/calculators/dashboardBlueprint';
import { hrefFor } from '../frame/model';
import { MONO } from '../frame/ui';
import { Actions, AskButton, Columns, CopyButton, Instrument, Kicker, Note, Panel, PdfButton, ToolScreen } from './kit';

// Tool 06 in the Signal design. The dashboards, rules and misreadings are Agent E2's dashboard files, shown as the export holds
// them (R-TOOL-005); the tool keeps no dashboard text of its own (site-logic/calculators/dashboardBlueprint).

const hair = 'rgba(var(--line-rgb),.12)';
const pad2 = (n: number) => String(n).padStart(2, '0');

function Head({ kicker, title, children }: { kicker: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '10px 24px', marginBottom: '18px' }}>
      <div style={{ minWidth: 0 }}>
        <Kicker tone="accent">{kicker}</Kicker>
        <h2 style={{ margin: '10px 0 0', fontSize: 'clamp(26px,2.8vw,36px)', fontWeight: 500, letterSpacing: '-.03em', lineHeight: 1.1, textWrap: 'balance' }}>{title}</h2>
      </div>
      {children}
    </div>
  );
}

function ReadLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={hrefFor(href)} className="h-ink" style={{ display: 'inline-block', fontSize: '14px', fontWeight: 600, color: 'var(--accent)' }}>{children} →</Link>;
}


/** A line of a file: an id of a file of the export becomes a link to its page. */
function Line({ text }: { text: string }) {
  return (
    <>
      {parts(text).map((x, i) => (x.file
        ? <Link key={i} href={`/knowledge/${x.file}`} className="h-text-accent" style={{ fontFamily: MONO, fontSize: '0.88em', color: 'var(--accent)', overflowWrap: 'anywhere' }}>{x.text}</Link>
        : <span key={i}>{x.text}</span>))}
    </>
  );
}

const hasFile = (text: string) => parts(text).some((x) => x.file);

function Blocks({ items }: { items: Block[] }) {
  return (
    <div>
      {items.map((b, i) => {
        // An excerpt shows a line of the file as written. A line that names another file by its id is left out: the file is linked by its title in its own panel.
        if (b.t === 'table' ? b.rows.some((r) => r.some(hasFile)) : hasFile(b.text)) return null;
        if (b.t === 'table') {
          return (
            <div key={i} style={{ overflowX: 'auto', margin: '10px 0' }}>
              <table style={{ borderCollapse: 'collapse', fontSize: '13.5px', minWidth: '420px' }}>
                <tbody>
                  {b.rows.map((r, j) => (
                    <tr key={j}>{r.map((c, k) => <td key={k} data-source="knowledge" style={{ padding: '6px 10px', border: `1px solid ${hair}`, verticalAlign: 'top', fontWeight: j === 0 ? 600 : 400, color: 'var(--ink3)' }}><Line text={c} /></td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (b.t === 'li') {
          return (
            <div key={i} style={{ display: 'flex', gap: '10px', padding: '5px 0', paddingLeft: `${b.depth * 18}px`, fontSize: '14.5px', lineHeight: 1.55, color: 'var(--ink3)' }}>
              <span aria-hidden style={{ width: '5px', height: '5px', flex: 'none', marginTop: '9px', borderRadius: '1px', background: b.depth ? 'var(--dim)' : 'var(--accent)' }} />
              <span data-source="knowledge" style={{ minWidth: 0, textWrap: 'pretty' }}><Line text={b.text} /></span>
            </div>
          );
        }
        return <p key={i} data-source="knowledge" style={{ margin: '8px 0', fontSize: '14.5px', lineHeight: 1.55, color: 'var(--ink3)' }}><Line text={b.text} /></p>;
      })}
    </div>
  );
}

function FilePanel({ id }: { id: string }) {
  const v = fileView(id);
  return (
    <article style={{ minWidth: 0, padding: 'clamp(18px,2.4vw,24px)', border: `1px solid ${hair}`, borderRadius: '18px', background: 'var(--panel)' }}>
      <Kicker>Agent E2 file</Kicker>
      <h3 data-source="knowledge" style={{ margin: '10px 0 0', fontSize: '21px', fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1.25 }}>{v.title}</h3>
      <div style={{ marginTop: '4px' }}>
        <Link href={`/knowledge/${id}`} className="h-text-accent" style={{ fontSize: '13px', color: 'var(--accent)' }}>Open the knowledge file</Link>
      </div>
      {v.sections.filter((x) => x.heading !== 'Intro').map((sec) => (
        <section key={sec.heading} style={{ marginTop: '18px' }}>
          <h4 data-source="knowledge" style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>{sec.heading}</h4>
          <Blocks items={sec.blocks} />
        </section>
      ))}
    </article>
  );
}

export default function DashboardBlueprint() {
  const [sel, setSel] = useState('noc');
  const p: Persona = PERSONAS.find((x) => x.id === sel)!;
  const md = useMemo(() => blueprintMarkdown(p), [p]);

  return (
    <ToolScreen
      no="06" name="Dashboard Blueprint"
      title="Design for who is looking."
      lede="Pick who the screen is for, and read what Agent E2 knows about their dashboards."
      aside={
        <Instrument>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
            <Kicker>The audience</Kicker>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--dim)', whiteSpace: 'nowrap' }}>{pad2(PERSONAS.indexOf(p) + 1)} / {pad2(PERSONAS.length)}</span>
          </div>
          <div style={{ marginTop: '14px', fontSize: 'clamp(30px,3.4vw,40px)', fontWeight: 500, letterSpacing: '-.035em', lineHeight: 1.05 }}>{p.name}</div>
          <Note style={{ marginTop: '12px', fontSize: '13.5px' }}>
            {p.files.length ? `${p.files.length} Agent E2 file${p.files.length > 1 ? 's' : ''}, each one linked to its page.` : 'Agent E2 holds no dashboard file for this audience yet. The Book describes it.'}
          </Note>
          {p.book && <div style={{ marginTop: '14px' }}><ReadLink href={p.book.href}>{p.book.label}</ReadLink></div>}
        </Instrument>
      }
    >
      <Head kicker="01 · The audience" title="Who is the screen for?" />
      <div role="group" aria-label="Audience" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,160px),1fr))', gap: '10px' }}>
        {PERSONAS.map((x, i) => {
          const on = x.id === sel;
          return (
            <button
              key={x.id} type="button" aria-pressed={on} onClick={() => setSel(x.id)}
              className={on ? undefined : 'h-tint-border50'}
              style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, padding: '16px', border: `1px solid ${on ? 'color-mix(in oklch, var(--accent-fill) 60%, transparent)' : hair}`, borderRadius: '14px', background: on ? 'color-mix(in oklch, var(--accent-fill) 9%, var(--panel))' : 'var(--panel)', textAlign: 'left' }}
            >
              <span style={{ fontFamily: MONO, fontSize: '11.5px', color: on ? 'var(--accent)' : 'var(--dim)' }}>{pad2(i + 1)}</span>
              <span style={{ fontSize: '16px', fontWeight: 500, letterSpacing: '-.01em', color: on ? 'var(--ink)' : 'var(--ink3)' }}>{x.name}</span>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 'clamp(40px,5vw,64px)' }}>
        <Head kicker="02 · The set" title={<>What Agent E2 says about {p.name}.</>} />
        {p.files.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: '14px' }}>
            {p.files.map((id) => <FilePanel key={id} id={id} />)}
          </div>
        ) : (
          <Panel title="Not yet in Agent E2" note="migration">
            <Note>The Book describes the migration from an old platform to a new one. Agent E2 holds no dashboard file for it yet, so this blueprint lists no dashboards for it. Every other persona reads its dashboards from Agent E2’s files.</Note>
            {p.book && <div style={{ marginTop: '14px' }}><ReadLink href={p.book.href}>{p.book.label}</ReadLink></div>}
          </Panel>
        )}
      </div>

      <div style={{ marginTop: 'clamp(40px,5vw,64px)' }}>
        <Head kicker="03 · Take it with you" title="Copy or print the blueprint." />
        <Actions>
          <CopyButton primary text={md} label="Copy blueprint as Markdown" />
          <PdfButton get={() => blueprintPdf(p)} />
          <AskButton seed={blueprintSeed(p)} label="Ask about this" />
        </Actions>
        <Note style={{ marginTop: '10px', fontSize: '13px' }}>Numbers and text are Agent E2’s, from the export at commit {EXPORT_COMMIT.slice(0, 7)}.</Note>
      </div>

      <div style={{ marginTop: 'clamp(40px,5vw,64px)' }}>
        <Head kicker="04 · Whatever the audience" title="Design and colour." />
        <Columns min={420}>
          {COMMON_FILES.map((id) => <FilePanel key={id} id={id} />)}
        </Columns>
      </div>
    </ToolScreen>
  );
}
