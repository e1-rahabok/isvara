'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { analyse, type Report } from '@/site-logic/health-check/analyse';
import { TEMPLATE } from '@/site-logic/health-check/counters';
import { parseInventory } from '@/site-logic/health-check/parse';
import { SAMPLE_SIZE, sampleReadings, sampleTables } from '@/site-logic/health-check/sample';
import { ACCEPT } from '../health-check/files';
import { isLiveHash, readLiveHash } from '../health-check/live';
import { readFiles } from '../health-check/readFiles';
import { track } from '@/site-logic/telemetry/usage';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';
import { HealthCheckReport } from './HealthCheckReport';

// The health check. Its main input is an RVTools export (.xlsx, .xls, or the per-tab .csv files),
// checked against the guide's configuration and capacity rules by site-logic/health-check (in a Web Worker, in
// the browser: nothing is uploaded) and shown by HealthCheckReport. The second, optional input is a per-VM
// export of the four contention counters (VCF Operations), which RVTools cannot carry: dropped with
// the export, or on its own, or added to a report already showing, it gives the clusters a
// Contention area scored on the Operations Score curve. Both go into one report. The counters can also
// arrive live: an agent reads them from VCF Operations and sends them to the MCP server's
// health_check tool, whose link (/health-check#live=...) opens the result here. The sample estate is an
// RVTools-shaped export plus matching counters, run through the same engine, and says so on screen.
const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' };
const panel: React.CSSProperties = { border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '18px', background: 'var(--panel)' };

export function HealthCheck() {
  const { S, set, loadReport } = useSig();
  const fileRef = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  /** Read dropped files into a report; with `base`, add them to the report on screen. */
  async function readFile(list: FileList | File[] | null | undefined, base?: Report) {
    const files = list ? Array.from(list) : [];
    if (!files.length) return;
    setErr(null);
    const named = files.length === 1 ? files[0].name : `${files.length} files`;
    const source = base ? `${S.source ?? 'export'} + ${named}` : named;
    const back = S.estate;
    set({ estate: 'reading', stage: `Opening ${named}` });
    try {
      const r = await readFiles(files, (stage) => set({ stage }), base);
      loadReport(r, source);
      // Fleet Console reads workbooks; kept in memory so "Open in Fleet Console" can hand them over.
      const books = files.filter((f) => /\.(xlsx|xlsm|xls)$/i.test(f.name));
      set({ estateFiles: base ? S.estateFiles : books });
      // Usage counts only: which kind of file came in, never anything from it.
      const size = (x?: Report) => (x ? x.inventory.vms.length + x.inventory.hosts.length : 0);
      if (size(r) > size(base)) track('estate', 'rvtools');
      if (r.readings.length > (base?.readings.length ?? 0)) track('estate', 'counters');
    } catch (e) {
      // A failed addition keeps the report it was added to.
      set({ estate: base ? back : 'none' });
      setErr(e instanceof Error ? e.message : 'That file could not be read.');
    }
  }
  // A live result from the MCP server's health_check tool, opened from its link (also when the
  // agent opens a second one in the same tab).
  useEffect(() => {
    async function openLive() {
      if (!isLiveHash(window.location.hash)) return;
      setErr(null);
      set({ estate: 'reading', stage: 'Opening the live result' });
      try {
        const p = await readLiveHash(window.location.hash);
        loadReport(analyse(parseInventory([]), { contention: p.clusters, live: { at: p.at, source: p.source } }), `${p.source} · live`);
        track('estate', 'live');
      } catch (e) {
        set({ estate: 'none' });
        setErr(e instanceof Error ? e.message : 'That live link could not be opened.');
      }
    }
    openLive();
    window.addEventListener('hashchange', openLive);
    return () => window.removeEventListener('hashchange', openLive);
  }, [set, loadReport]);
  const reset = () => {
    setErr(null);
    set({ estate: 'none', selC: null });
    // Drop a live link's fragment, keeping the router's own history state.
    if (isLiveHash(window.location.hash)) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  };
  const loadSample = () => {
    set({ estateFiles: [] });
    loadReport(analyse(parseInventory(sampleTables()), { readings: sampleReadings() }), 'sample estate');
    track('estate', 'sample');
  };
  /** The sample estate as the RVTools workbook it stands for. */
  async function sampleBook(): Promise<File> {
    const XLSX = await import('xlsx');
    const wb = XLSX.utils.book_new();
    for (const t of sampleTables()) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(t.rows, { cellDates: true }), t.name);
    return new File([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], 'isvara-sample-rvtools.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  async function sampleWorkbook() {
    const f = await sampleBook();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  // Fleet Console, with the same workbooks (or the sample's): handed over in memory, never uploaded.
  const router = useRouter();
  const sample = S.source === 'sample estate';
  const canFleet = sample || S.estateFiles.length > 0;
  async function openFleet() {
    set({ fleetFiles: sample ? [await sampleBook()] : S.estateFiles });
    track('estate', 'fleet');
    router.push('/fleet');
  }
  const template = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([TEMPLATE], { type: 'text/csv' }));
    a.download = 'isvara-health-check-template.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const R = S.report;
  const checksRun = R ? R.clusters.reduce((a, c) => a + c.checks.filter((k) => k.score != null).length, 0) : 0;
  const steps: [string, number, string][] = R
    ? [['VMs', R.totals.vms, 'VMs read'],
      R.totals.hosts || !R.contention ? ['hosts', R.totals.hosts, 'hosts read'] : ['counters', R.contention.vms * 4, 'readings scored'],
      ['clusters', R.totals.clusters, 'clusters read'], ['checks', checksRun, 'checks run']]
    : [];

  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(36px,5vw,72px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      {S.estate === 'none' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,440px),1fr))', gap: 'clamp(24px,4vw,64px)', alignItems: 'end' }}>
            <div>
              <div style={kicker}>Health check</div>
              <h1 style={{ margin: '16px 0 0', fontSize: 'clamp(44px,6vw,84px)', fontWeight: '500', letterSpacing: '-.045em', lineHeight: '.98', textWrap: 'balance' }}>Score every cluster you run.</h1>
            </div>
            <p style={{ margin: '0', maxWidth: '560px', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: '1.6', color: 'var(--mute)', textWrap: 'pretty' }}>
              Bring an RVTools export, and the four contention counters from VCF Operations if you have them.
            </p>
          </div>
          <input ref={fileRef} type="file" accept={ACCEPT} multiple hidden onChange={(e) => { readFile(e.target.files); e.target.value = ''; }} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); readFile(e.dataTransfer.files); }}
            className="h-border-accent"
            style={{ borderColor: over ? 'var(--accent)' : undefined, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px', width: '100%', minHeight: 'clamp(240px,26vw,320px)', marginTop: 'clamp(32px,4vw,48px)', padding: '32px', border: '1.5px dashed color-mix(in oklch, var(--accent-fill) 45%, transparent)', borderRadius: '22px', background: 'radial-gradient(60% 80% at 50% 100%,color-mix(in oklch, var(--accent-fill) 8%, transparent),transparent 70%),var(--panel)', textAlign: 'center', transition: 'border-color .25s,background .25s' }}>
            <svg width="52" height="52" viewBox="0 0 24 24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ fill: 'none', stroke: 'var(--accent)' }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
              <path d="M12 18v-6M9 15l3-3 3 3" />
            </svg>
            <span style={{ fontSize: 'clamp(22px,2.4vw,30px)', fontWeight: '500', letterSpacing: '-.025em' }}>Drop an RVTools export here</span>
            <span style={{ fontFamily: MONO, fontSize: '12.5px', lineHeight: '1.6', color: 'var(--mute)' }}>.xlsx, .xls or its per-tab .csv files · with the counters .csv alongside, if you have it · or click to choose</span>
            <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>read in your browser, never uploaded</span>
          </button>
          {err && <p role="alert" style={{ margin: '12px 0 0', padding: '12px 16px', border: '1px solid color-mix(in oklch, var(--red) 45%, transparent)', borderRadius: '12px', fontSize: '14.5px', lineHeight: '1.55', color: 'var(--ink2)' }}>{err}</p>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap: '12px', marginTop: '12px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px 20px', padding: '20px 22px', ...panel }}>
              <span style={{ flex: '1 1 200px' }}>
                <span style={{ display: 'block', fontFamily: MONO, fontSize: '11.5px', color: 'var(--accent)' }}>VCF Operations · MCP</span>
                <span style={{ display: 'block', marginTop: '6px', fontSize: '17px', fontWeight: '500' }}>Connect live data</span>
                <span style={{ display: 'block', marginTop: '4px', fontSize: '14px', lineHeight: '1.5', color: 'var(--mute)' }}>Your AI agent reads the four counters and opens the scores here.</span>
              </span>
              <Link href="/mcp#vcf-operations" className="sig-btn h-accent" style={{ padding: '11px 16px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '9px', background: 'none', fontSize: '14px', fontWeight: '500', whiteSpace: 'nowrap' }}>Connect →</Link>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px 20px', padding: '20px 22px', border: '1px solid color-mix(in oklch, var(--accent-fill) 40%, transparent)', borderRadius: '18px', background: 'color-mix(in oklch, var(--accent-fill) 6%, var(--panel))' }}>
              <span style={{ flex: '1 1 200px' }}>
                <span style={{ display: 'block', fontFamily: MONO, fontSize: '11.5px', color: 'var(--accent)' }}>No data to hand?</span>
                <span style={{ display: 'block', marginTop: '6px', fontSize: '17px', fontWeight: '500' }}>Try the sample estate</span>
                <span style={{ display: 'block', marginTop: '4px', fontSize: '14px', color: 'var(--mute)' }}>{SAMPLE_SIZE.clusters} clusters, {SAMPLE_SIZE.hosts} hosts, {SAMPLE_SIZE.vms} VMs, as an RVTools export with its counters. <button type="button" onClick={sampleWorkbook} className="h-text-accent" style={{ padding: 0, border: 0, background: 'none', font: 'inherit', color: 'var(--accent)' }}>Download it</button></span>
              </span>
              <button type="button" onClick={loadSample} className="h-fill" style={{ padding: '11px 16px', border: '0', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '14px', fontWeight: '600', whiteSpace: 'nowrap' }}>Load sample →</button>
            </div>
          </div>
          <p style={{ margin: '14px 0 0', fontFamily: MONO, fontSize: '12px', lineHeight: '1.6', color: 'var(--mute)' }}>
            No agent? Drop a CSV of the four counters with the export.{' '}
            <button type="button" onClick={template} className="h-text-accent" style={{ padding: 0, border: 0, background: 'none', font: 'inherit', color: 'var(--accent)' }}>Get the template ↓</button>
            <br />
            Several vCenters? <Link href="/fleet" className="sig-btn h-text-accent" style={{ display: 'inline', color: 'var(--accent)' }}>Open Fleet Console →</Link>
          </p>
        </>
      )}

      {S.estate === 'reading' && (
        <div style={{ maxWidth: '880px', margin: 'clamp(40px,8vw,100px) auto', textAlign: 'center' }}>
          <div style={kicker}>Reading the export</div>
          <div aria-live="polite" style={{ marginTop: '16px', fontSize: 'clamp(28px,3.4vw,44px)', fontWeight: '500', letterSpacing: '-.03em', lineHeight: '1.15', overflowWrap: 'anywhere' }}>{S.stage || 'Opening'}…</div>
          <div style={{ position: 'relative', height: '3px', maxWidth: '420px', margin: '28px auto 0', borderRadius: '2px', background: 'rgba(var(--line-rgb),.08)', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, bottom: 0, width: '30%', borderRadius: '2px', background: 'var(--accent)', animation: 'isv-sweep 1.1s ease-in-out infinite' }} />
          </div>
          <p style={{ margin: '18px 0 0', fontFamily: MONO, fontSize: '12px', color: 'var(--dim)' }}>in your browser · nothing is uploaded</p>
        </div>
      )}

      {S.estate === 'loading' && (
        <div style={{ maxWidth: '880px', margin: 'clamp(40px,8vw,100px) auto', textAlign: 'center' }}>
          <div style={kicker}>Reading the export</div>
          <div aria-live="polite" style={{ marginTop: '12px', fontSize: 'clamp(56px,8vw,96px)', fontWeight: '500', letterSpacing: '-.05em', lineHeight: '1', fontVariantNumeric: 'tabular-nums' }}>{S.prog}%</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,180px),1fr))', gap: '10px', marginTop: '36px', textAlign: 'left' }}>
            {steps.map(([tab, n, what], i) => {
              const f = Math.max(0, Math.min(1, (S.prog - i * 25) / 25));
              const fg = f >= 1 ? 'var(--accent)' : f > 0 ? 'var(--ink)' : 'var(--dim)';
              return (
                <div key={tab} style={{ padding: '16px 18px', border: `1px solid ${f > 0 && f < 1 ? 'var(--accent)' : 'rgba(var(--line-rgb),.12)'}`, borderRadius: '14px', background: 'var(--panel)', transition: 'border-color .3s' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: '11.5px' }}>
                    <span style={{ color: fg }}>{tab}</span>
                    <span style={{ color: fg }}>{f >= 1 ? '✓ done' : f > 0 ? 'reading…' : 'queued'}</span>
                  </div>
                  <div style={{ marginTop: '10px', fontSize: '26px', fontWeight: '500', letterSpacing: '-.03em', fontVariantNumeric: 'tabular-nums' }}>{Math.round(n * f).toLocaleString('en-GB')}</div>
                  <div style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>{what}</div>
                  <div style={{ height: '3px', marginTop: '12px', borderRadius: '2px', background: 'rgba(var(--line-rgb),.08)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.round(f * 100)}%`, background: 'var(--accent)' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {S.estate === 'ready' && R && (
        <>
          {err && <p role="alert" style={{ margin: '0 0 16px', padding: '12px 16px', border: '1px solid color-mix(in oklch, var(--red) 45%, transparent)', borderRadius: '12px', fontSize: '14.5px', lineHeight: '1.55', color: 'var(--ink2)' }}>{err}</p>}
          <HealthCheckReport
            report={R}
            source={S.source ?? 'RVTools export'}
            onReset={reset}
            onAdd={(files) => readFile(files, R)}
            onTemplate={template}
            onFleet={canFleet ? openFleet : undefined}
          />
        </>
      )}

    </main>
  );
}
