'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { PERSONAS, PRINCIPLES, TECHDOCS_LINKS, blueprintMarkdown, blueprintPdf, dashboardFiles, type Persona, type Wire } from '@/site-logic/calculators/dashboardBlueprint';
import { hrefFor } from '../frame/model';
import { MONO } from '../frame/ui';
import { Actions, AskButton, Columns, CopyButton, Docs, Instrument, Kicker, Note, Panel, PdfButton, ToolScreen } from './kit';

// Tool 06 in the Signal design. Same personas, dashboards, downloads and Markdown as
// /tools/dashboard-blueprint (site-logic/calculators/dashboardBlueprint); the instrument is the shape of the
// persona's flagship screen, the set below it is what the guide puts on it.

const hair = 'rgba(var(--line-rgb),.12)';
const rule = '1px solid rgba(var(--line-rgb),.07)';
const pad2 = (n: number) => String(n).padStart(2, '0');
const DL_ID = 'blueprint-download';

/** The decoration inside one wireframe tile: a heat map, a trend, a scoreboard, a list or bars. */
function WireDeco({ kind }: { kind: Wire['kind'] }) {
  switch (kind) {
    case 'heat':
      return (
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(6,minmax(0,1fr))', gridTemplateRows: 'repeat(2,minmax(8px,1fr))', gap: '2px' }}>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} style={{ borderRadius: '2px', background: i === 4 ? 'color-mix(in oklch, var(--red) 70%, transparent)' : i % 3 === 0 ? 'color-mix(in oklch, var(--green) 55%, transparent)' : 'color-mix(in oklch, var(--green) 24%, transparent)' }} />
          ))}
        </div>
      );
    case 'trend':
      return (
        <svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden style={{ flex: 1, width: '100%', minHeight: '18px' }}>
          <path d="M0,20 14,16 28,18 42,10 56,13 70,6 84,9 100,4 100,26 0,26Z" style={{ fill: 'color-mix(in oklch, var(--accent) 12%, transparent)' }} />
          <polyline points="0,20 14,16 28,18 42,10 56,13 70,6 84,9 100,4" fill="none" vectorEffect="non-scaling-stroke" style={{ stroke: 'var(--accent)', strokeWidth: 1.6 }} />
        </svg>
      );
    case 'score':
      return (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '5px' }}>
          {[0, 1, 2].map((i) => <span key={i} style={{ flex: 1, height: '13px', borderRadius: '3px', background: i === 2 ? 'color-mix(in oklch, var(--yellow) 50%, transparent)' : 'color-mix(in oklch, var(--green) 40%, transparent)' }} />)}
        </div>
      );
    case 'table':
      return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '4px' }}>
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '4px', height: '4px', flex: 'none', borderRadius: '50%', background: i === 0 ? 'var(--red)' : 'var(--green)' }} />
              <span style={{ height: '4px', borderRadius: '2px', background: 'rgba(var(--line-rgb),.18)', width: `${92 - i * 14}%` }} />
            </span>
          ))}
        </div>
      );
    case 'cols':
      return (
        <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: '3px', minHeight: '18px' }}>
          {[9, 14, 7, 16, 11, 5].map((h, i) => <span key={i} style={{ flex: 1, height: `${(h / 16) * 100}%`, minHeight: '3px', borderRadius: '2px 2px 0 0', background: 'color-mix(in oklch, var(--accent) 45%, transparent)' }} />)}
        </div>
      );
  }
}

/** The persona's flagship screen as a miniature: faithful to the layout the book describes. */
function Wireframe({ p }: { p: Persona }) {
  const [shape] = p.wireCaption.split(': ');
  return (
    <div aria-hidden style={{ border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '12px', background: 'var(--bg)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', borderBottom: rule }}>
        <span style={{ display: 'flex', gap: '4px', flex: 'none' }}>
          {[0, 1, 2].map((i) => <span key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(var(--line-rgb),.18)' }} />)}
        </span>
        <span style={{ minWidth: 0, fontFamily: MONO, fontSize: '11px', color: 'var(--mute)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{shape}</span>
      </div>
      <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '10px', animation: 'isv-rise .35s ease both' }}>
        {p.wire.map((row, i) => (
          <div key={i} style={{ display: 'flex', gap: '6px' }}>
            {row.map((w) => (
              <div key={w.label} style={{ flex: `${w.flex ?? 1} 1 0`, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '7px', minHeight: '66px', padding: '8px 9px', border: '1px solid rgba(var(--line-rgb),.1)', borderRadius: '8px', background: 'var(--panel)' }}>
                <span title={w.label} style={{ fontFamily: MONO, fontSize: '9.5px', letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--mute)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{w.label}</span>
                <WireDeco kind={w.kind} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** A section's mono kicker and headline, as the Download screen sets them. */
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

/** A numbered, hairline-separated list: the rules, alerts and reports. */
function Lines({ items }: { items: string[] }) {
  return (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {items.map((t, i) => (
        <li key={i} style={{ display: 'grid', gridTemplateColumns: '26px minmax(0,1fr)', gap: '8px', padding: '11px 0', borderBottom: i < items.length - 1 ? rule : 0, fontSize: '14.5px', lineHeight: 1.55, color: 'var(--ink3)' }}>
          <span style={{ paddingTop: '3px', fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>{pad2(i + 1)}</span>
          <span style={{ minWidth: 0, textWrap: 'pretty' }}>{t}</span>
        </li>
      ))}
    </ol>
  );
}

function ReadLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={hrefFor(href)} className="h-ink" style={{ display: 'inline-block', fontSize: '14px', fontWeight: 600, color: 'var(--accent)' }}>{children} →</Link>;
}

/** The persona's ready-to-import vCommunity dashboard, its import steps and the licence. */
function DownloadPanel({ p }: { p: Persona }) {
  const d = dashboardFiles(p.id);
  if (!d) return null;
  const hasSm = d.sm.length > 0;
  const ext = { color: 'var(--accent)', textDecoration: 'underline', textDecorationColor: 'color-mix(in oklch, var(--accent-fill) 45%, transparent)', textUnderlineOffset: '3px' } as const;
  const step: React.CSSProperties = { display: 'grid', gridTemplateColumns: '26px minmax(0,1fr)', gap: '8px', padding: '10px 0', borderBottom: rule, fontSize: '13.5px', lineHeight: 1.55, color: 'var(--ink3)' };
  const num = (n: number) => <span style={{ paddingTop: '2px', fontFamily: MONO, fontSize: '11px', color: 'var(--accent)' }}>{pad2(n)}</span>;
  const o = hasSm ? 1 : 0;

  return (
    <section id={DL_ID} style={{ scrollMarginTop: '96px', minWidth: 0, border: '1px solid color-mix(in oklch, var(--accent-fill) 40%, transparent)', borderRadius: '18px', background: 'var(--panel)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px', padding: '18px 22px', borderBottom: '1px solid rgba(var(--line-rgb),.08)', background: 'linear-gradient(120deg,color-mix(in oklch, var(--accent-fill) 8%, var(--panel)),var(--panel) 70%)' }}>
        <span style={{ fontSize: '18px', fontWeight: 600, letterSpacing: '-.01em' }}>Download the real dashboard</span>
        <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>vCommunity pack · .json</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,380px),1fr))', gap: '22px 40px', padding: '20px 22px 22px' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 'clamp(22px,2.2vw,28px)', fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1.15 }}>{d.dash}</div>
          <Note style={{ marginTop: '10px', fontSize: '14.5px' }}>
            A ready-to-import <strong style={{ color: 'var(--ink)' }}>{d.dash}</strong> dashboard from the VCF Operations vCommunity pack, matched to this persona.{' '}
            {hasSm
              ? <>It needs {d.sm.length} super metric{d.sm.length > 1 ? 's' : ''}, so import those first, then the dashboard.</>
              : <>It uses only built-in metrics, so it imports on its own.</>}
          </Note>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
            <a href={d.dashHref} download={d.dashSaveAs} className="h-fill" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 18px', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '14.5px', fontWeight: 600, whiteSpace: 'nowrap' }}>
              ↓ Dashboard (.json)
            </a>
            {d.smHref && (
              <a href={d.smHref} download={d.smSaveAs} className="h-accent" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 18px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '9px', fontSize: '14.5px', fontWeight: 500, whiteSpace: 'nowrap' }}>
                ↓ {d.sm.length} super metrics (.json)
              </a>
            )}
          </div>
          {hasSm && (
            <details style={{ marginTop: '16px' }}>
              <summary className="h-ink" style={{ cursor: 'pointer', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>Super metrics in this dashboard ({d.sm.length})</summary>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                {d.sm.map((s) => (
                  <span key={s} style={{ padding: '4px 10px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--ink3)' }}>{s}</span>
                ))}
              </div>
            </details>
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <Kicker>Import it</Kicker>
          <ol style={{ listStyle: 'none', margin: '6px 0 0', padding: 0 }}>
            {hasSm && (
              <li style={step}>
                {num(1)}
                <span style={{ minWidth: 0 }}><strong>Import the super metrics first.</strong> Open <strong>Operations Configuration &rsaquo; Super Metrics</strong> (labelled <em>Configure</em> in some builds), use <strong>&hellip; &rsaquo; Import</strong>, then enable them in your active policy for the target object types, or they collect no data.</span>
              </li>
            )}
            <li style={step}>
              {num(1 + o)}
              <span style={{ minWidth: 0 }}>Open <strong>Infrastructure Operations &rsaquo; Dashboards &amp; Reports &rsaquo; Dashboards</strong> (a.k.a. <em>Visualize</em>), click <strong>Manage</strong>, then <strong>&hellip; &rsaquo; Import</strong> and select the dashboard file.</span>
            </li>
            <li style={step}>
              {num(2 + o)}
              <span style={{ minWidth: 0 }}>Share the dashboard to the group that owns this screen.</span>
            </li>
          </ol>
          <Note style={{ marginTop: '10px', fontSize: '12.5px' }}>
            A widget showing a spanner icon or no data means its adapter, or a custom View the export does not carry, is not present in your environment.
          </Note>
        </div>
      </div>
      <p style={{ margin: 0, padding: '14px 22px 16px', borderTop: rule, background: 'var(--panel-deep)', fontSize: '12.5px', lineHeight: 1.6, color: 'var(--mute)' }}>
        Dashboards and super metrics from the{' '}
        <a href="https://github.com/vmbro/VCF-Operations-vCommunity" target="_blank" rel="noreferrer" style={ext}>VCF Operations vCommunity</a> Management Pack, © its contributors, licensed{' '}
        <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noreferrer" style={ext}>CC BY-NC 4.0</a>. Shared here for non-commercial use with attribution; a persona&rsquo;s super metrics are combined into one import file.
      </p>
    </section>
  );
}

export default function DashboardBlueprint() {
  const [sel, setSel] = useState('noc');
  const p = PERSONAS.find((x) => x.id === sel)!;
  const md = useMemo(() => blueprintMarkdown(p), [p]);
  const files = dashboardFiles(p.id);
  const counts = [
    { label: 'dashboards', n: p.dashboards.length },
    { label: 'design rules', n: p.rules.length },
    { label: 'alert notes', n: p.alerts?.points.length ?? 0 },
    { label: 'reports', n: p.reports?.points.length ?? 0 },
  ];
  const toDownload = () => document.getElementById(DL_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <ToolScreen
      no="06" name="Dashboard Blueprint"
      title="Design for who is looking."
      lede="Pick who the screen is for, and get the guide's dashboard set for them."
      aside={
        <Instrument>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
            <Kicker>The shape of the screen</Kicker>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--dim)', whiteSpace: 'nowrap' }}>{pad2(PERSONAS.indexOf(p) + 1)} / {pad2(PERSONAS.length)}</span>
          </div>
          <div style={{ marginTop: '14px', fontSize: 'clamp(30px,3.4vw,40px)', fontWeight: 500, letterSpacing: '-.035em', lineHeight: 1.05 }}>{p.name}</div>
          <div style={{ marginTop: '6px', fontSize: '15px', color: 'var(--ink3)' }}>{p.sub}</div>
          <div style={{ marginTop: '20px' }}><Wireframe p={p} /></div>
          <Note style={{ marginTop: '10px', fontSize: '13px' }}>{p.wireCaption}</Note>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(68px,1fr))', gap: '1px', marginTop: '20px', border: `1px solid ${hair}`, borderRadius: '12px', overflow: 'hidden', background: hair }}>
            {counts.map((c) => (
              <div key={c.label} style={{ minWidth: 0, padding: '10px 12px', background: 'var(--panel)' }}>
                <div style={{ fontSize: '26px', fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1.1, color: c.n ? 'var(--ink)' : 'var(--dim)', fontVariantNumeric: 'tabular-nums' }}>{c.n}</div>
                <div style={{ marginTop: '2px', fontFamily: MONO, fontSize: '10.5px', lineHeight: 1.3, color: 'var(--mute)' }}>{c.label}</div>
              </div>
            ))}
          </div>
          {files && (
            <button type="button" onClick={toDownload} className="h-accent" style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: '14px', padding: '11px 14px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '10px', background: 'none', textAlign: 'left' }}>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: 'block', fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mute)' }}>Ready to import</span>
                <span style={{ display: 'block', marginTop: '2px', fontSize: '14.5px', fontWeight: 500 }}>{files.dash}</span>
              </span>
              <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)', whiteSpace: 'nowrap' }}>↓ .json</span>
            </button>
          )}
        </Instrument>
      }
    >
      {/* Who the screen is for */}
      <Head kicker="01 · The audience" title="Who is the screen for?" />
      <div role="group" aria-label="Persona" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,160px),1fr))', gap: '10px' }}>
        {PERSONAS.map((x, i) => {
          const on = x.id === sel;
          return (
            <button
              key={x.id} type="button" aria-pressed={on} onClick={() => setSel(x.id)}
              className={on ? undefined : 'h-tint-border50'}
              style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, padding: '16px 16px 18px', border: `1px solid ${on ? 'color-mix(in oklch, var(--accent-fill) 60%, transparent)' : hair}`, borderRadius: '14px', background: on ? 'color-mix(in oklch, var(--accent-fill) 9%, var(--panel))' : 'var(--panel)', textAlign: 'left', overflow: 'hidden', transition: 'border-color .25s,background .25s' }}
            >
              <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', fontFamily: MONO, fontSize: '11.5px', color: on ? 'var(--accent)' : 'var(--dim)' }}>
                {pad2(i + 1)}
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', border: `1.5px solid ${on ? 'var(--accent-fill)' : 'rgba(var(--line-rgb),.24)'}`, background: on ? 'var(--accent-fill)' : 'none' }} />
              </span>
              <span style={{ marginTop: '4px', fontSize: '16px', fontWeight: 500, letterSpacing: '-.01em', color: on ? 'var(--ink)' : 'var(--ink3)' }}>{x.name}</span>
              <span style={{ fontSize: '13px', lineHeight: 1.45, color: 'var(--mute)' }}>{x.sub}</span>
              <span style={{ position: 'absolute', left: '16px', right: '16px', bottom: 0, height: '3px', borderRadius: '3px 3px 0 0', background: 'var(--accent-fill)', opacity: on ? 1 : 0, transition: 'opacity .25s' }} />
            </button>
          );
        })}
      </div>

      {/* The set */}
      <div style={{ marginTop: 'clamp(40px,5vw,64px)' }}>
        <Head kicker="02 · The set" title={<>The {p.name} set.</>}>
          <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px 18px' }}>
            <span style={{ fontSize: '14.5px', color: 'var(--mute)' }}>What the guide recommends this persona sees, and why.</span>
            <ReadLink href={p.href}>{p.name} in the guide</ReadLink>
          </span>
        </Head>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: '14px' }}>
          {p.dashboards.map((d, i) => (
            <article key={p.id + d.name} style={{ display: 'flex', flexDirection: 'column', minWidth: 0, padding: 'clamp(18px,2.4vw,24px)', border: `1px solid ${hair}`, borderRadius: '18px', background: 'var(--panel)', animation: 'isv-rise .35s ease both' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <Kicker>Dashboard</Kicker>
                <span style={{ fontSize: '28px', fontWeight: 500, letterSpacing: '-.04em', lineHeight: 1, color: 'rgba(var(--line-rgb),.22)' }}>{pad2(i + 1)}</span>
              </div>
              <h3 style={{ margin: '10px 0 0', fontSize: '21px', fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1.25 }}>{d.name}</h3>
              <p style={{ margin: '12px 0 0', padding: '2px 0 2px 12px', borderLeft: '2px solid var(--accent-fill)', fontSize: '15.5px', lineHeight: 1.45, color: 'var(--ink)' }}>{d.answers}</p>
              <div style={{ marginTop: '18px' }}><Kicker>On the screen</Kicker></div>
              <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, maxWidth: '820px' }}>
                {d.points.map((pt, j) => (
                  <li key={j} style={{ display: 'flex', gap: '10px', padding: '6px 0', fontSize: '14px', lineHeight: 1.55, color: 'var(--ink3)' }}>
                    <span style={{ width: '5px', height: '5px', flex: 'none', marginTop: '8px', borderRadius: '1px', background: 'var(--accent)' }} />
                    <span style={{ minWidth: 0, textWrap: 'pretty' }}>{pt}</span>
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: 'auto', paddingTop: '16px' }}><ReadLink href={d.href}>Read the chapter</ReadLink></div>
            </article>
          ))}
        </div>

        <div style={{ marginTop: '14px' }}>
          <Columns min={340}>
            <Panel title="Design rules" note="for this audience">
              <Lines items={p.rules} />
            </Panel>
            {p.alerts && (
              <Panel title="Alerts" note={`${p.alerts.points.length} notes`}>
                <Lines items={p.alerts.points} />
                <div style={{ marginTop: '14px' }}><ReadLink href={p.alerts.href}>Alert design in the guide</ReadLink></div>
              </Panel>
            )}
            {p.reports && (
              <Panel title="Reports" note={`${p.reports.points.length} reports`}>
                <Lines items={p.reports.points} />
                <div style={{ marginTop: '14px' }}><ReadLink href={p.reports.href}>Reports in the guide</ReadLink></div>
              </Panel>
            )}
          </Columns>
        </div>
      </div>

      {/* Build it */}
      <div style={{ marginTop: 'clamp(40px,5vw,64px)' }}>
        <Head kicker="03 · Build it" title="Take it into VCF Operations." />
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px 28px', padding: 'clamp(18px,2.4vw,24px)', border: `1px solid ${hair}`, borderRadius: '18px', background: 'var(--panel)' }}>
          <div style={{ flex: '1 1 320px', minWidth: 0 }}>
            <div style={{ fontSize: '18px', fontWeight: 600, letterSpacing: '-.01em' }}>The {p.name} blueprint</div>
            <Note style={{ marginTop: '6px' }}>Every dashboard, rule, alert and report above with its chapter link, plus the official docs to build from. Or ask about it on the Ask page to fit your estate.</Note>
          </div>
          <Actions>
            <CopyButton primary text={md} label="Copy blueprint as Markdown" />
            <PdfButton get={() => blueprintPdf(p)} />
            <AskButton seed={p.ask} label="Ask about this" />
          </Actions>
        </div>
        <div style={{ marginTop: '14px' }}><DownloadPanel p={p} /></div>
      </div>

      {/* The doctrine and the docs */}
      <div style={{ marginTop: 'clamp(40px,5vw,64px)' }}>
        <Head kicker="04 · Whatever the audience" title="The rules that never change." />
        <Columns min={420}>
          <Panel title="The guide's dashboard doctrine" note="Part 2 · Consumption">
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {PRINCIPLES.map((r, i) => (
                <Link key={r.text} href={hrefFor(r.href)} className="h-text-accent" style={{ display: 'grid', gridTemplateColumns: '26px minmax(0,1fr) auto', gap: '8px', alignItems: 'baseline', padding: '11px 0', borderBottom: i < PRINCIPLES.length - 1 ? rule : 0, fontSize: '14.5px', lineHeight: 1.55, color: 'var(--ink3)' }}>
                  <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--accent)' }}>§</span>
                  <span style={{ minWidth: 0, textWrap: 'pretty' }}>{r.text}</span>
                  <span aria-hidden style={{ fontSize: '13px', color: 'var(--dim)' }}>→</span>
                </Link>
              ))}
            </div>
          </Panel>
          <Docs
            links={TECHDOCS_LINKS}
            note="VCF Operations 9.1 documentation, each page verified. The dashboards above are described in the guide; these are the product docs you build them with."
          />
        </Columns>
      </div>
    </ToolScreen>
  );
}
