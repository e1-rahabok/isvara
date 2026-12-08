'use client';

import { useEffect, useRef } from 'react';
import type { VmReading } from '@/site-logic/health-check/counters';
import { FLEET_PREFIX, fleetExports, parseFleet } from '@/site-logic/health-check/fleet';
import { readDeflatedHash } from '../health-check/live';
import { useSig } from '../frame/store';
import { useWording, type Wording } from '@/site-logic/wording/WordingProvider';

// Fleet Console (build/your-own-vcenter/, built into public/fleet-console/ by a build that no longer exists: the page waits for its removal (R-TOOL-007)): every
// vCenter from a set of RVTools exports in a vSphere-style console. It stays self-contained and owns
// its viewport, so it runs in a full-height iframe under the site header. What crosses between the
// frames stays in memory on the reader's machine, never uploaded:
// - the workbooks a reader opened on the health check ("Open in Fleet Console"), handed over once;
// - a fleet view from VCF Operations (site-logic/health-check/fleet.ts): the MCP server's fleet_view link
//   (/fleet#fleet=...), or its JSON dropped on the console, turned here into the same RVTools-shaped
//   tables, one export per vCenter, with the VMs' four counters kept for the analysis;
// - each export Fleet Console loads, which this page runs through the site's own engine
//   (site-logic/health-check) so every cluster also carries Isvara's guide-grounded checks and score.

type Sheets = Record<string, { cols: unknown[]; rows: unknown[][] }>;
type Ask = { type: 'isvara:analyse'; id: string; file?: string; sheets: Sheets };
type Ready = { file: string; raw: { meta: { sourceFile: string; server: string }; sheets: Sheets } }[];
const MAX_FILE = 32 * 1024 * 1024;

/** One export through the health check engine, slimmed to what Fleet Console shows. Contention
 *  scores only where counters came with it (a VCF Operations fleet view); RVTools carries none. */
async function isvaraReport(d: Ask, readings: VmReading[], wording: Wording) {
  const reply = { type: 'isvara:report', id: d.id };
  try {
    const [{ parseInventory }, { analyse, checkInfo }] = await Promise.all([import('@/site-logic/health-check/parse'), import('@/site-logic/health-check/analyse')]);
    const tables = Object.entries(d.sheets ?? {}).map(([name, s]) => ({ name, rows: [s.cols, ...s.rows] }));
    const r = analyse(parseInventory(tables), { readings }, wording);
    if (!r.inventory.vms.length && !r.inventory.hosts.length) return { ...reply, ok: false, error: 'No VMs or hosts the health check could read.' };
    const shown = <T extends { lens: string }>(x: T) => x.lens !== 'contention' || !!r.contention;
    return {
      ...reply, ok: true, estate: r.estateScore, band: r.estateBand, skipped: r.skipped,
      checks: checkInfo(wording).filter(shown).map(({ id, label, rule, cite }) => ({ id, label, rule, cite })),
      clusters: r.clusters.map((c) => ({
        // The cluster's own name (the key is vCenter|datacenter|name), which Fleet Console matches on.
        match: c.key.split('|').slice(2).join('|'),
        name: c.name, score: c.score, band: c.band, scored: c.scored,
        checks: c.checks.filter(shown).map((k) => ({ id: k.id, label: k.label, score: k.score, band: k.band, value: k.value, title: k.title, detail: k.detail, rule: k.rule, cite: k.cite })),
      })),
    };
  } catch (e) {
    return { ...reply, ok: false, error: e instanceof Error ? e.message : 'The health check could not read this export.' };
  }
}

export function Fleet() {
  const wording = useRef(useWording());
  const { S, set } = useSig();
  const frame = useRef<HTMLIFrameElement>(null);
  // The workbooks from the health check, taken once; the store lets go of them straight away.
  const handed = useRef<File[] | null>(S.fleetFiles);
  useEffect(() => { if (S.fleetFiles) set({ fleetFiles: null }); }, [S.fleetFiles, set]);
  // A fleet view waiting for the console to be ready, and each fleet export's counters, by file.
  const pending = useRef<Promise<Ready> | null>(null);
  const readings = useRef(new Map<string, VmReading[]>());

  useEffect(() => {
    const win = () => frame.current?.contentWindow ?? null;
    const post = (msg: unknown) => win()?.postMessage(msg, window.location.origin);
    const fromJson = (json: unknown): Ready => fleetExports(parseFleet(json, wording.current), wording.current).map((x) => {
      readings.current.set(x.file, x.readings);
      return { file: x.file, raw: x.raw };
    });
    if (window.location.hash.startsWith(FLEET_PREFIX)) {
      pending.current = readDeflatedHash(window.location.hash, FLEET_PREFIX, 'fleet view link', wording.current).then(fromJson);
    }
    const onMessage = async (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !win() || e.source !== win() || !e.data) return;
      const d = e.data;
      if (d.type === 'isvara:ready') {
        if (handed.current?.length) post({ type: 'isvara:files', files: handed.current });
        handed.current = null;
        const p = pending.current;
        pending.current = null;
        if (p) p.then((exports) => post({ type: 'isvara:exports', exports }), (err: unknown) => post({ type: 'isvara:error', message: err instanceof Error ? err.message : 'That fleet view link could not be opened.' }));
      } else if (d.type === 'isvara:json' && typeof d.text === 'string') {
        try {
          if (d.text.length > MAX_FILE) throw new Error(`${d.name} is too large to be a fleet view.`);
          post({ type: 'isvara:exports', exports: fromJson(JSON.parse(d.text)) });
        } catch (err) {
          post({ type: 'isvara:error', message: err instanceof SyntaxError ? `${d.name} is not a fleet view (it is not JSON).` : err instanceof Error ? err.message : `${d.name} could not be read.` });
        }
      } else if (d.type === 'isvara:analyse') {
        post(await isvaraReport(d as Ask, readings.current.get((d as Ask).file ?? '') ?? [], wording.current));
      }
    };
    window.addEventListener('message', onMessage);
    // On a direct visit the console can load (and announce itself) before this listens: ask again.
    // Its "ready" arriving twice is harmless, since what it hands over is taken once.
    post({ type: 'isvara:hello' });
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <main style={{ height: 'calc(100dvh - 69px)' }}>
      <iframe ref={frame} src="/fleet-console/index.html" title="Fleet Console" onLoad={() => frame.current?.contentWindow?.postMessage({ type: 'isvara:hello' }, window.location.origin)} style={{ display: 'block', width: '100%', height: '100%', border: 0 }} />
    </main>
  );
}
