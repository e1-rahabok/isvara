'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAgent } from '@/user-interface/ask/AgentProvider';
import { estateNames } from '@/site-logic/health-check/names';
import { ANONYMISED_NOTE, anonymisedTables } from '@/site-logic/health-check/anonymise';
import { CLASSES, CLASS_RATIO, lensesIn, withClass, type CheckResult, type ClusterReport, type Finding, type Report, type ReviewItem, type ReviewKind, type ServiceClass } from '@/site-logic/health-check/analyse';
import { countersFrom, findingsCsv, reportHtml, reportSheets } from '@/site-logic/health-check/report';
import { bandOf } from '../frame/model';
import { useSig } from '../frame/store';
import { printReport } from '../tools/report';
import { NOT_OFFICIAL } from '@/site-logic/common/notOfficial';
import { track } from '@/site-logic/telemetry/usage';
import { MONO, NotOfficial } from '../frame/ui';

// The health check's result: the estate score, a cluster x area matrix, the selected cluster's
// checks (with its class of service), every finding ranked worst first, items to review, and the
// downloads. One report whatever came in: RVTools, the four counters, or both; the Contention area
// shows only when the counters did. Every number here comes from site-logic/health-check/analyse.ts; this file
// only lays it out.
const tint = (sc: number) =>
  sc >= 75 ? 'color-mix(in oklch, var(--green) 14%, transparent)'
    : sc >= 50 ? 'color-mix(in oklch, var(--yellow) 20%, transparent)'
      : sc >= 25 ? 'color-mix(in oklch, var(--orange) 26%, transparent)'
        : 'color-mix(in oklch, var(--red) 32%, transparent)';
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const panel: React.CSSProperties = { border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '18px', background: 'var(--panel)' };
const btn: React.CSSProperties = { padding: '12px 18px', borderRadius: '9px', fontSize: '14.5px', fontWeight: 500, whiteSpace: 'nowrap' };
const outline: React.CSSProperties = { ...btn, border: '1px solid rgba(var(--line-rgb),.2)', background: 'none' };
const chip: React.CSSProperties = { padding: '6px 11px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', fontSize: '12.5px', color: 'var(--ink3)', whiteSpace: 'nowrap' };
const dateOf = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : null);
const svcName = (c: ServiceClass) => c[0].toUpperCase() + c.slice(1);
/** A matrix cell's reading. The Contention cell stands for all four counters, so it names its own. */
const SHORT: Record<string, string> = { 'contention-cpu_ready': 'ready', 'contention-mem_latency': 'mem', 'contention-disk_latency': 'disk' };
const cellText = (k: CheckResult) => (k.id === 'contention-dropped_packets' ? `${parseInt(k.value.replace(/,/g, ''), 10)} dropped` : SHORT[k.id] ? `${SHORT[k.id]} ${k.value}` : k.value);
const source = (lens: string) => (lens === 'contention' ? 'a VCF Operations export' : 'an RVTools export');

function save(name: string, data: BlobPart, type: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function BasisTag({ c }: { c: CheckResult }) {
  return (
    <span title={c.rule} style={{ padding: '2px 8px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '999px', fontFamily: MONO, fontSize: '10.5px', color: c.basis === 'threshold' ? 'var(--accent)' : 'var(--mute)', whiteSpace: 'nowrap' }}>
      {c.basis === 'threshold' ? "guide's line" : "guide's principle"}
    </span>
  );
}

/** Findings listed before "Show all". */
const FIRST = 8;
const REVIEW_TITLE: Record<ReviewKind, string> = { 'powered-off': 'Powered-off VMs', 'ha-overhead': 'HA overhead in small clusters', orphans: 'Orphaned files' };

const sizeLine = (c: ClusterReport) => (c.vms || c.hosts ? `${c.hosts} hosts · ${c.vms} VMs` : `${c.readings} VMs · counters only`);

export function HealthCheckReport({ report: r, source: from, onReset, onAdd, onTemplate, onFleet }: {
  report: Report; source: string; onReset: () => void; onAdd: (files: File[]) => void; onTemplate: () => void;
  /** Open the same workbooks in Fleet Console; absent when the report has none (counters only). */
  onFleet?: () => void;
}) {
  const { S, set, ask, busy, showRoute } = useSig();
  // The estate's names never reach iO: registered as soon as a report shows (the guide map can ask
  // about its clusters too), they go out as stand-ins and come back as the names on this page.
  const { addNames } = useAgent();
  useEffect(() => { addNames(estateNames(r)); }, [r, addNames]);
  const [saving, setSaving] = useState<string | null>(null);
  const [allFindings, setAllFindings] = useState(false);
  const [allChecks, setAllChecks] = useState(false);
  const addRef = useRef<HTMLInputElement>(null);
  const C = r.clusters;
  const areas = lensesIn(r);
  const cols = `128px repeat(${areas.length},minmax(0,1fr)) 52px`;
  const sel = C.find((c) => c.key === S.selC) ?? C[0];
  const [estBand, estColor] = bandOf(r.estateScore);
  const rated = C.filter((c) => c.scored > 0);
  const red = rated.filter((c) => c.score < 25).length;
  const amber = rated.filter((c) => c.score >= 25 && c.score < 50).length;
  const top = r.findings[0];
  const exported = dateOf(r.exportedAt);
  const hasInventory = r.inventory.vms.length > 0 || r.inventory.hosts.length > 0;
  const headline = !rated.length ? 'No check could run on this export.' : red ? `${NUM[red] ?? red} cluster${red === 1 ? ' needs' : 's need'} you now.`
    : amber ? `${NUM[amber] ?? amber} cluster${amber === 1 ? ' needs' : 's need'} attention.`
      : r.findings.length ? 'No cluster is in the red.' : 'Every cluster is inside the guide\'s rules.';
  const summary = !rated.length ? 'It is missing the tabs or columns the checks need; they are listed below.'
    : top ? `Start with ${top.cluster}: ${top.title.charAt(0).toLowerCase() + top.title.slice(1)}.` : 'Every check passed.';
  const askFinding = (f: Finding) => ask(f.ask);
  const stamp = (r.exportedAt ?? new Date().toISOString()).slice(0, 10);
  const meta = [
    `${r.totals.clusters} ${r.totals.clusters === 1 ? 'cluster' : 'clusters'}`,
    r.totals.hosts ? `${r.totals.hosts} hosts` : '',
    `${r.totals.vms.toLocaleString('en-GB')} VMs`,
    r.servers.length > 1 ? `${r.servers.length} vCenters` : '',
    exported ? `exported ${exported}` : '',
    r.contention ? (r.contention.live ? `counters ${countersFrom(r)}` : 'with contention counters') : '',
  ].filter(Boolean).join(' · ');

  async function download(kind: 'xlsx' | 'csv' | 'pdf' | 'anon') {
    setSaving(kind);
    track('estate', `dl-${kind}`);
    try {
      if (kind === 'csv') save(`isvara-health-check-findings-${stamp}.csv`, '﻿' + findingsCsv(r), 'text/csv;charset=utf-8');
      else if (kind === 'pdf') {
        const p = reportHtml(r, from);
        printReport(p.title, p.subtitle, p.html, new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' }), NOT_OFFICIAL);
      } else {
        const XLSX = await import('xlsx');
        const wb = XLSX.utils.book_new();
        const sheets = kind === 'anon'
          ? [{ name: 'About', rows: ANONYMISED_NOTE as unknown[][] }, ...anonymisedTables(r.inventory)]
          : reportSheets(r, from);
        for (const s of sheets) {
          const ws = XLSX.utils.aoa_to_sheet(s.rows, { cellDates: true });
          ws['!cols'] = (s.rows[0] ?? []).map((_, i) => ({ wch: Math.min(60, Math.max(8, ...s.rows.slice(0, 200).map((row) => String(row[i] ?? '').length))) }));
          XLSX.utils.book_append_sheet(wb, ws, s.name);
        }
        const name = kind === 'anon' ? `isvara-anonymised-rvtools-${stamp}.xlsx` : `isvara-health-check-${stamp}.xlsx`;
        save(name, XLSX.write(wb, { type: 'array', bookType: 'xlsx' }), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      }
    } finally {
      setSaving(null);
    }
  }

  const inspect = (key: string) => {
    set({ selC: key });
    try { document.getElementById('cluster-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* old browsers */ }
  };
  const setClass = (svc: ServiceClass | null) => set({ report: withClass(r, sel.key, svc), selC: sel.key });
  type Kind = 'xlsx' | 'csv' | 'pdf' | 'anon';
  const downloads: [Kind, string][] = [['xlsx', 'Report (.xlsx)'], ['csv', 'Findings (.csv)'], ['pdf', 'PDF']];
  if (hasInventory) downloads.push(['anon', 'Anonymised export']);
  const shown = allFindings ? r.findings : r.findings.slice(0, FIRST);
  const needsWork = (k: CheckResult) => k.score != null && k.score < 75;
  const shownChecks = sel.checks.filter((k) => areas.some((a) => a.id === k.lens));
  // The review items, one group per kind: the guide's explanation once, then a line per cluster.
  const groups = r.review.reduce<Map<ReviewKind, ReviewItem[]>>((m, x) => m.set(x.kind, [...(m.get(x.kind) ?? []), x]), new Map());

  return (
    <>
      <input ref={addRef} type="file" accept=".csv,.txt,.xlsx,.xlsm,.xls,text/csv" multiple hidden onChange={(e) => { const f = Array.from(e.target.files ?? []); e.target.value = ''; if (f.length) onAdd(f); }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: 'clamp(24px,4vw,56px)', alignItems: 'center' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 10px', fontFamily: MONO, fontSize: '12px' }}>
            <span style={{ color: 'var(--accent)', letterSpacing: '.08em', textTransform: 'uppercase', overflowWrap: 'anywhere' }}>Health check · {from}</span>
            <span style={{ color: 'var(--dim)' }}>{meta}</span>
          </div>
          <h1 style={{ margin: '16px 0 0', fontSize: 'clamp(40px,5.4vw,72px)', fontWeight: 500, letterSpacing: '-.045em', lineHeight: 1, textWrap: 'balance' }}>{headline}</h1>
          <p style={{ margin: '16px 0 0', maxWidth: '580px', fontSize: '16.5px', lineHeight: 1.6, color: 'var(--mute)', textWrap: 'pretty' }}>{summary}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '24px' }}>
            <button type="button" onClick={() => top && askFinding(top)} disabled={busy || !top} className="h-fill" style={{ ...btn, border: 0, background: 'var(--accent-fill)', color: '#0e1014', fontWeight: 600 }}>Ask iO where to start</button>
            <button type="button" onClick={onReset} style={{ ...btn, border: 0, background: 'rgba(var(--line-rgb),.07)' }}>Check another export</button>
            {onFleet && <button type="button" onClick={onFleet} title="Every vCenter in a vSphere-style console, with these checks on each cluster" className="h-accent" style={outline}>Open in Fleet Console</button>}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px 16px', marginTop: '16px', fontSize: '13.5px' }}>
            <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>Download</span>
            {downloads.map(([k, label]) => (
              <button key={k} type="button" onClick={() => download(k)} disabled={saving != null} title={k === 'anon' ? 'Your export with every name replaced, for sharing: drop it here again for the same scores' : undefined} className="h-text-accent" style={{ padding: 0, border: 0, background: 'none', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>
                {saving === k ? 'Preparing…' : label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{ position: 'relative', width: 'min(100%,280px)', aspectRatio: '300/236' }}>
            <svg viewBox="0 0 300 236" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
              <path d="M44.8 207.8 A120 120 0 0 1 44.8 92.2" strokeWidth="12" opacity=".22" style={{ fill: 'none', stroke: 'var(--red)' }} />
              <path d="M47.4 87.8 A120 120 0 0 1 147.5 30.0" strokeWidth="12" opacity=".22" style={{ fill: 'none', stroke: 'var(--orange)' }} />
              <path d="M152.5 30.0 A120 120 0 0 1 252.6 87.8" strokeWidth="12" opacity=".22" style={{ fill: 'none', stroke: 'var(--yellow)' }} />
              <path d="M255.2 92.2 A120 120 0 0 1 255.2 207.8" strokeWidth="12" opacity=".22" style={{ fill: 'none', stroke: 'var(--green)' }} />
              <path d="M46.1 210.0 A120 120 0 1 1 253.9 210.0" pathLength="100" strokeWidth="12" strokeLinecap="round" style={{ fill: 'none', stroke: estColor, strokeDasharray: `${Math.max(r.estateScore, 0.01)} 100` }} />
            </svg>
            <div style={{ position: 'absolute', left: 0, right: 0, top: '36%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '64px', fontWeight: 600, letterSpacing: '-.05em', lineHeight: 0.9, color: rated.length ? estColor : 'var(--dim)' }}>{rated.length ? r.estateScore : '–'}</span>
              <span style={{ marginTop: '8px', fontFamily: MONO, fontSize: '11px', lineHeight: 1.4, color: 'var(--mute)', textAlign: 'center' }}>estate score<br />{rated.length ? estBand : 'not scored'}</span>
            </div>
          </div>
          <NotOfficial style={{ maxWidth: '300px', textAlign: 'center', textWrap: 'balance' }} />
        </div>
      </div>

      <div className={`est-split${areas.length > 4 ? ' est-wide' : ''}`} style={{ marginTop: 'clamp(36px,5vw,56px)' }}>
        <section style={{ ...panel, overflow: 'hidden' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px', padding: '18px 22px', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
            <span style={{ fontSize: '18px', fontWeight: 600 }}>Health matrix</span>
            <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>worst check per area · click a cluster</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <div style={{ minWidth: `${250 + areas.length * 92}px`, padding: '6px 14px 14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: cols, gap: '6px', padding: '10px 8px 6px', fontFamily: MONO, fontSize: '10.5px', color: 'var(--mute)' }}>
                <span>CLUSTER</span>{areas.map((l) => <span key={l.id}>{l.label.toUpperCase()}</span>)}<span style={{ textAlign: 'right' }}>SCORE</span>
              </div>
              {C.map((c) => (
                <button key={c.key} type="button" onClick={() => set({ selC: c.key })} aria-pressed={c.key === sel.key} className="h-line30" style={{ display: 'grid', gridTemplateColumns: cols, gap: '6px', alignItems: 'stretch', width: '100%', padding: '6px 8px', border: `1px solid ${c.key === sel.key ? 'var(--accent)' : 'transparent'}`, borderRadius: '12px', background: 'none', textAlign: 'left' }}>
                  <span style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '6px 4px', minWidth: 0 }}>
                    <span title={c.name} style={{ fontSize: '15px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                    <span style={{ fontFamily: MONO, fontSize: '10.5px', color: 'var(--dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sizeLine(c)}{c.svc ? ` · ${svcName(c.svc)}` : ''}</span>
                  </span>
                  {areas.map((l) => {
                    const k = c.lenses[l.id];
                    return k && k.score != null ? (
                      <span key={l.id} title={k.title} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2px', minWidth: 0, padding: '10px', borderRadius: '8px', background: tint(k.score), fontFamily: MONO }}>
                        <span style={{ fontSize: '12.5px', color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cellText(k)}</span>
                        <span style={{ fontSize: '10.5px', color: bandOf(k.score)[1] }}>{k.score} · {bandOf(k.score)[0]}</span>
                      </span>
                    ) : (
                      <span key={l.id} style={{ display: 'flex', alignItems: 'center', padding: '10px', borderRadius: '8px', background: 'rgba(var(--line-rgb),.04)', fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>no data</span>
                    );
                  })}
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '4px', fontSize: '24px', fontWeight: 600, color: c.scored ? bandOf(c.score)[1] : 'var(--dim)' }}>{c.scored ? c.score : '–'}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="cluster-detail" style={{ ...panel, padding: '22px', scrollMarginTop: '96px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px' }}>
            <span style={{ fontSize: '24px', fontWeight: 500, letterSpacing: '-.02em', overflowWrap: 'anywhere' }}>{sel.name}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '7px', fontFamily: MONO, fontSize: '12px', whiteSpace: 'nowrap' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: sel.scored ? bandOf(sel.score)[1] : 'rgba(var(--line-rgb),.2)' }} />
              {sel.scored ? `${sel.score}/100 · ${bandOf(sel.score)[0]}` : 'not scored'}
            </span>
          </div>
          <p style={{ margin: '8px 0 0', fontFamily: MONO, fontSize: '11.5px', lineHeight: 1.6, color: 'var(--dim)' }}>
            {sel.hosts || sel.vms
              ? `${sel.hosts} hosts · ${sel.vmsOn} of ${sel.vms} VMs on · ${sel.vcpusOn.toLocaleString('en-GB')} vCPU on ${sel.threads.toLocaleString('en-GB')} threads · ${sel.vramOnGiB.toLocaleString('en-GB')} of ${sel.physGiB.toLocaleString('en-GB')} GiB RAM configured`
              : `${sel.readings} VMs in the counters; this cluster is not in an RVTools export`}
            {r.servers.length > 1 && sel.server ? ` · ${sel.server}` : ''}
          </p>
          {sel.hosts > 0 && (
            <div style={{ marginTop: '14px', padding: '12px 14px', borderRadius: '12px', background: 'rgba(var(--line-rgb),.04)' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 10px' }}>
                <span style={{ fontSize: '13.5px', marginRight: '4px' }}>Class of service</span>
                <span role="group" aria-label="Class of service" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {([null, ...CLASSES] as (ServiceClass | null)[]).map((c) => {
                    const on = sel.svc === c;
                    return (
                      <button key={c ?? 'none'} type="button" aria-pressed={on} onClick={() => setClass(c)} className="h-accent" style={{ padding: '5px 11px', border: `1px solid ${on ? 'var(--accent)' : 'rgba(var(--line-rgb),.16)'}`, borderRadius: '999px', background: on ? 'color-mix(in oklch, var(--accent-fill) 12%, transparent)' : 'none', fontSize: '12.5px', color: on ? 'var(--ink)' : 'var(--ink3)' }}>
                        {c ? svcName(c) : 'None'}
                      </button>
                    );
                  })}
                </span>
              </div>
              <p style={{ margin: '8px 0 0', fontSize: '12.5px', lineHeight: 1.5, color: 'var(--mute)' }}>
                {sel.svc
                  ? `Overcommit graded at ${CLASS_RATIO[sel.svc].cpu}:1 vCPU and ${CLASS_RATIO[sel.svc].mem}:1 memory${sel.svcFromName ? ', from the cluster\'s name' : ''}.`
                  : 'Pick the class this cluster is sold as and overcommit is graded against it.'}
                {' '}
                <Link href="/read/part-1/service-level-agreement#class-of-service" className="sig-btn h-text-accent" style={{ color: 'var(--accent)' }}>Classes of service →</Link>
              </p>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: '6px' }}>
            {areas.map((l) => {
              const checks = sel.checks.filter((k) => k.lens === l.id);
              const empty = checks.every((k) => k.score == null);
              const list = allChecks ? checks : checks.filter(needsWork);
              const status = allChecks || list.length ? null : empty ? 'no data' : 'all pass';
              return (
                <div key={l.id} style={{ paddingTop: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '10px', fontFamily: MONO, fontSize: '11px' }}>
                    <span style={{ letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>{l.label}</span>
                    {status && !(l.id === 'contention' && empty) && <span style={{ color: status === 'all pass' ? 'var(--green)' : 'var(--dim)' }}>{status}</span>}
                  </div>
                  {l.id === 'contention' && empty ? (
                    <p style={{ margin: '8px 0 4px', fontSize: '13.5px', lineHeight: 1.5, color: 'var(--mute)' }}>No VMs of this cluster are in the counters.</p>
                  ) : list.map((k) => (
                    <details key={k.id} style={{ borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
                      <summary style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 0', cursor: 'pointer', listStyle: 'none' }}>
                        <span style={{ width: '9px', height: '9px', flex: 'none', borderRadius: '2px', background: k.score == null ? 'rgba(var(--line-rgb),.2)' : bandOf(k.score)[1] }} />
                        <span style={{ flex: '1', minWidth: 0, fontSize: '14.5px' }}>{k.label}</span>
                        <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '45%' }}>{k.value}</span>
                        <span style={{ width: '28px', textAlign: 'right', fontFamily: MONO, fontSize: '12px', color: k.score == null ? 'var(--dim)' : bandOf(k.score)[1] }}>{k.score ?? '–'}</span>
                      </summary>
                      <div style={{ padding: '0 0 14px 19px' }}>
                        <p style={{ margin: 0, fontSize: '14px', fontWeight: 500, lineHeight: 1.45 }}>{k.title}</p>
                        <p style={{ margin: '6px 0 0', fontSize: '13.5px', lineHeight: 1.55, color: 'var(--ink3)' }}>{k.detail}</p>
                        {k.examples.length > 0 && <p style={{ margin: '6px 0 0', fontFamily: MONO, fontSize: '11.5px', lineHeight: 1.6, color: 'var(--mute)', overflowWrap: 'anywhere' }}>{k.examples.join(' · ')}</p>}
                        <p style={{ margin: '8px 0 0', fontSize: '12.5px', lineHeight: 1.55, color: 'var(--mute)' }}><BasisTag c={k} /> {k.rule}</p>
                        <Link href={k.cite.href} className="sig-btn h-accent" style={{ ...chip, marginTop: '10px' }}>{k.cite.label} →</Link>
                      </div>
                    </details>
                  ))}
                </div>
              );
            })}
          </div>
          {shownChecks.some((k) => !needsWork(k)) && (
            <button type="button" onClick={() => setAllChecks(!allChecks)} aria-expanded={allChecks} className="h-text-accent" style={{ marginTop: '12px', padding: 0, border: 0, background: 'none', fontSize: '13.5px', color: 'var(--ink3)' }}>
              {allChecks ? 'Show only what needs work' : `Show all ${shownChecks.length} checks`}
            </button>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
            {sel.worst && sel.worst.score != null && sel.worst.score < 75 && (
              <button type="button" onClick={() => ask(`In ${sel.name} (from ${source(sel.worst!.lens)}), the worst check is: ${sel.worst!.title}. ${sel.worst!.detail} Where do I start, according to the guide?`)} disabled={busy} className="h-fill" style={{ ...btn, flex: '1 1 180px', border: 0, background: 'var(--accent-fill)', color: '#0e1014', fontWeight: 600 }}>
                Ask iO about {sel.name}
              </button>
            )}
            {sel.signals.length > 0 && (
              <button type="button" onClick={() => showRoute('c_' + sel.name)} className="h-accent" style={{ ...outline, flex: '1 1 180px' }}>Show on the guide map</button>
            )}
          </div>
        </section>
      </div>

      <section style={{ marginTop: '16px', ...panel, overflow: 'hidden' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px', padding: '18px 22px', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
          <span style={{ fontSize: '18px', fontWeight: 600 }}>Fix in this order</span>
          {r.findings.length > 0 && <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{r.findings.length} {r.findings.length === 1 ? 'finding' : 'findings'}</span>}
        </div>
        {r.findings.length === 0 && <p style={{ margin: 0, padding: '18px 22px', fontSize: '15px', color: 'var(--mute)' }}>No findings: every check is green.</p>}
        {shown.map((f, i) => {
          const [b, color] = bandOf(f.score as number);
          return (
            <div key={f.clusterKey + f.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 22px', padding: '16px 22px', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
              <span style={{ alignSelf: 'flex-start', width: '34px', height: '34px', flex: 'none', borderRadius: '9px', display: 'grid', placeItems: 'center', background: `color-mix(in oklch, ${color} 16%, transparent)`, fontFamily: MONO, fontSize: '13px', fontWeight: 600, color }}>{i + 1}</span>
              <span style={{ flex: '1 1 220px', minWidth: 0 }}>
                <button type="button" onClick={() => inspect(f.clusterKey)} title={`Open ${f.cluster}`} className="h-text-accent" style={{ display: 'block', padding: 0, border: 0, background: 'none', fontSize: '16px', fontWeight: 500, textAlign: 'left', overflowWrap: 'anywhere' }}>{f.cluster} · {f.title}</button>
                <span style={{ display: 'block', marginTop: '4px', fontSize: '13.5px', lineHeight: 1.5, color: 'var(--mute)' }}>{f.detail}</span>
                <Link href={f.cite.href} className="sig-btn h-text-accent" style={{ marginTop: '8px', textAlign: 'left', fontFamily: MONO, fontSize: '11.5px', color: 'var(--accent)' }}>{f.cite.label} →</Link>
              </span>
              <span style={{ fontFamily: MONO, fontSize: '13px', color, whiteSpace: 'nowrap' }}>{f.score}/100 · {b}</span>
              <button type="button" onClick={() => askFinding(f)} disabled={busy} style={{ ...btn, padding: '9px 14px', fontSize: '13.5px', border: 0, background: 'rgba(var(--line-rgb),.07)' }}>Ask iO</button>
            </div>
          );
        })}
        {r.findings.length > FIRST && (
          <button type="button" onClick={() => setAllFindings(!allFindings)} aria-expanded={allFindings} className="h-text-accent" style={{ display: 'block', width: '100%', padding: '14px 22px', border: 0, background: 'none', fontSize: '14px', color: 'var(--ink3)', textAlign: 'left' }}>
            {allFindings ? 'Show fewer' : `Show all ${r.findings.length} findings`}
          </button>
        )}
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: '16px', marginTop: '16px', alignItems: 'start' }}>
        <section style={{ ...panel, padding: '20px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
            <span style={{ fontSize: '18px', fontWeight: 600 }}>To review</span>
            <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>not scored</span>
          </div>
          {r.review.length === 0 && <p style={{ margin: '12px 0 0', fontSize: '14.5px', color: 'var(--mute)' }}>{hasInventory ? 'Nothing to reclaim or redesign in this export.' : 'Reclamation and design come from the RVTools export.'}</p>}
          {[...groups].map(([kind, items]) => (
            <div key={kind} style={{ padding: '14px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
              <div style={{ fontSize: '15px', fontWeight: 500 }}>{REVIEW_TITLE[kind]}</div>
              <p style={{ margin: '4px 0 0', fontSize: '13.5px', lineHeight: 1.5, color: 'var(--mute)' }}>
                {items[0].detail}{' '}
                <Link href={items[0].cite.href} className="sig-btn h-text-accent" style={{ display: 'inline', color: 'var(--accent)' }}>{items[0].cite.label} →</Link>
              </p>
              <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', fontFamily: MONO, fontSize: '12px', lineHeight: 1.8, color: 'var(--ink3)' }}>
                {items.map((x) => <li key={x.cluster + x.title} style={{ overflowWrap: 'anywhere' }}>{kind === 'orphans' ? x.title : `${x.cluster} · ${x.title}`}</li>)}
              </ul>
            </div>
          ))}
        </section>
        <section style={{ ...panel, padding: '20px 22px' }}>
          {!r.contention ? (
            <>
              <span style={{ fontSize: '18px', fontWeight: 600 }}>Add the four counters</span>
              <p style={{ margin: '10px 0 0', fontSize: '14.5px', lineHeight: 1.6, color: 'var(--ink3)' }}>
                RVTools has no contention counters, so this is not an Operations Score. Add CPU ready, memory and disk latency and dropped packets per VM from VCF Operations (each one’s 99th percentile over a month), and each cluster gets a Contention score too.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px' }}>
                <button type="button" onClick={() => addRef.current?.click()} className="h-accent" style={{ ...outline, padding: '10px 15px', fontSize: '13.5px' }}>Add the counters (.csv)</button>
                <button type="button" onClick={onTemplate} className="h-accent" style={{ ...outline, padding: '10px 15px', fontSize: '13.5px' }}>Get the template ↓</button>
              </div>
            </>
          ) : !hasInventory ? (
            <>
              <span style={{ fontSize: '18px', fontWeight: 600 }}>Add the RVTools export</span>
              <p style={{ margin: '10px 0 0', fontSize: '14.5px', lineHeight: 1.6, color: 'var(--ink3)' }}>
                Scored on contention alone, from {r.contention.vms.toLocaleString('en-GB')} VMs {countersFrom(r)}. Add the RVTools export to check memory, CPU, storage and configuration too.
              </p>
              <button type="button" onClick={() => addRef.current?.click()} className="h-accent" style={{ ...outline, marginTop: '14px', padding: '10px 15px', fontSize: '13.5px' }}>Add the RVTools export</button>
            </>
          ) : (
            <>
              <span style={{ fontSize: '18px', fontWeight: 600 }}>Two sources, one report</span>
              <p style={{ margin: '10px 0 0', fontSize: '14.5px', lineHeight: 1.6, color: 'var(--ink3)' }}>
                {r.contention.live
                  ? `Contention: ${r.contention.vms.toLocaleString('en-GB')} VMs ${countersFrom(r)}, matched to clusters by name. Everything else is from RVTools.`
                  : `Contention: ${r.contention.vms.toLocaleString('en-GB')} VMs from VCF Operations, ${r.contention.matched === r.contention.vms ? 'all' : r.contention.matched.toLocaleString('en-GB')} matched to the RVTools export. Everything else is from RVTools.`}
                {r.contention.onlyInCounters.length > 0 && ` Only in the counters: ${r.contention.onlyInCounters.join(', ')}.`}
              </p>
            </>
          )}
          {(r.skipped.length > 0 || r.notes.length > 0) && (
            <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid rgba(var(--line-rgb),.08)' }}>
              <div style={{ fontFamily: MONO, fontSize: '11px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' }}>From this export</div>
              <ul style={{ margin: '8px 0 0', paddingLeft: '18px', fontSize: '13px', lineHeight: 1.6, color: 'var(--mute)' }}>
                {r.skipped.map((s) => <li key={s}>Not checked: {s}</li>)}
                {r.notes.slice(0, 6).map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
