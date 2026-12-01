'use client';

import Link from 'next/link';
import { MAP_EDGES, MAP_GROUP, MAP_NODES, routesFor, hrefFor } from '../frame/model';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';

/** The book a Part node stands for ("book:part-1" -> "part-1"), or null for a concept. */
export const bookOfNode = (id: string | null) => {
  const to = id ? MAP_NODES[id]?.to : '';
  return to && to.startsWith('book:') ? to.slice(5) : null;
};

// The guide as a graph of Parts and concepts, the top of the Guide page (user-interface/screens/
// GuideHome.tsx), with the chapters below it. Tracing a question lights its route one node at a time;
// selecting a concept offers its real chapter or a question about it, and selecting a Part lights
// its chapters below and offers to scroll to them.
export function GuideMapPanel() {
  const { S, set, ask, busy, setRoute } = useSig();
  const ROUTES = routesFor(S.clusters);
  const route = S.route && ROUTES[S.route] ? ROUTES[S.route].nodes : null;
  const reached = route ? route.slice(0, S.rs) : [];
  const inR = (id: string) => reached.includes(id);

  let litD = '', dimD = '';
  for (const [a, b] of MAP_EDGES) {
    const d = `M${MAP_NODES[a].x} ${MAP_NODES[a].y}L${MAP_NODES[b].x} ${MAP_NODES[b].y}`;
    if (inR(a) && inR(b)) litD += d; else dimD += d;
  }
  const nodes = Object.entries(MAP_NODES).map(([id, n]) => {
    const lit = inR(id), on = S.node === id, dim = !!route && !route.includes(id);
    return {
      id, n, isPart: !!n.part,
      label: (lit ? reached.indexOf(id) + 1 + ' · ' : '') + n.l,
      bc: on ? 'var(--ink)' : lit ? 'var(--accent)' : dim ? 'rgba(var(--line-rgb),.08)' : 'rgba(var(--line-rgb),.16)',
      bg: lit ? 'linear-gradient(color-mix(in oklch, var(--accent-fill) 14%, transparent),color-mix(in oklch, var(--accent-fill) 14%, transparent)),var(--panel2)' : n.part ? 'var(--raised)' : 'var(--panel2)',
      fg: lit ? 'var(--accent)' : dim ? 'var(--faint)' : 'var(--ink3)',
      numColor: lit ? 'var(--accent)' : dim ? 'var(--faint2)' : 'var(--dim)',
      pick: () => {
        set({ node: id });
        // On a phone the details sit below the question list, out of sight: bring them into view.
        try {
          if (window.matchMedia('(max-width:699.98px)').matches) requestAnimationFrame(() => document.getElementById('map-detail')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        } catch { /* old browsers */ }
      },
    };
  });
  const groups = ['exec', 'p1', 'p2', 'p3', 'p4'].map((pid) => ({ part: nodes.find((x) => x.id === pid)!, kids: nodes.filter((x) => MAP_GROUP[x.id] === pid) }));
  const nd = S.node ? MAP_NODES[S.node] : null;
  const book = bookOfNode(S.node);
  const routeKeys = Object.keys(ROUTES).filter((k) => k[0] === 'q' || k === S.route);
  // The Guide page opens the picked Part's book; scroll once it has (two frames: the open, then layout).
  const toChapters = (id: string) => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      try { document.getElementById(`chapters-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* old browsers */ }
    }));
  };
  const action: React.CSSProperties = { flex: '1 1 120px', padding: '11px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '8px', background: 'none', fontSize: '14px', fontWeight: '500', whiteSpace: 'nowrap', textAlign: 'center' };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
      <div className="sig-map-wide" style={{ flex: '1 1 640px', minWidth: '0', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '16px', backgroundColor: 'var(--panel-deep)', backgroundImage: 'radial-gradient(rgba(var(--line-rgb),.07) 1px,transparent 1px)', backgroundSize: '22px 22px', overflowX: 'auto' }}>
        <div style={{ position: 'relative', minWidth: '760px', aspectRatio: '1000/620' }}>
          <svg viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', inset: '0', width: '100%', height: '100%' }}>
            <path d={dimD} strokeWidth="1.2" style={{ stroke: 'rgba(var(--line-rgb),.16)', fill: 'none' }} />
            <path d={litD} strokeWidth="2.4" style={{ stroke: 'var(--accent)', fill: 'none', strokeDasharray: '7 5', animation: 'isv-dash .8s linear infinite' }} />
          </svg>
          {nodes.map((x) =>
            x.isPart ? (
              <button key={x.id} type="button" onClick={x.pick} aria-pressed={S.node === x.id} style={{ position: 'absolute', left: `${x.n.x / 10}%`, top: `${x.n.y / 6.2}%`, transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 15px', border: `1px solid ${x.bc}`, borderRadius: '10px', background: x.bg, color: x.fg, fontSize: '15px', fontWeight: '500', whiteSpace: 'nowrap', boxShadow: '0 10px 30px -10px rgba(var(--shadow-rgb),calc(.6 * var(--shadow-k)))', transition: 'opacity .3s,border-color .3s,background .3s' }}>
                <span style={{ fontFamily: MONO, fontSize: '11px', color: x.numColor }}>{x.n.part}</span>
                {x.label}
              </button>
            ) : (
              <button key={x.id} type="button" onClick={x.pick} aria-pressed={S.node === x.id} style={{ position: 'absolute', left: `${x.n.x / 10}%`, top: `${x.n.y / 6.2}%`, transform: 'translate(-50%,-50%)', padding: '7px 12px', border: `1px solid ${x.bc}`, borderRadius: '999px', background: x.bg, fontSize: '13px', color: x.fg, whiteSpace: 'nowrap', transition: 'opacity .3s,border-color .3s,background .3s' }}>
                {x.label}
              </button>
            ),
          )}
        </div>
      </div>
      <div className="sig-map-compact" style={{ flex: '1 1 100%', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {groups.map((g) => (
          <div key={g.part.id} style={{ padding: '16px', border: `1px solid ${g.part.bc}`, borderRadius: '12px', background: 'var(--panel)' }}>
            <button type="button" onClick={g.part.pick} style={{ display: 'flex', gap: '10px', alignItems: 'baseline', padding: '0', border: '0', background: 'none', fontSize: '17px', fontWeight: '500', color: g.part.fg, textAlign: 'left' }}>
              <span style={{ fontFamily: MONO, fontSize: '11px', color: g.part.numColor }}>{g.part.n.part}</span>
              {g.part.label}
            </button>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
              {g.kids.map((n) => (
                <button key={n.id} type="button" onClick={n.pick} style={{ padding: '8px 12px', border: `1px solid ${n.bc}`, borderRadius: '999px', background: n.bg, fontSize: '13px', color: n.fg, whiteSpace: 'nowrap', transition: 'background .3s,border-color .3s' }}>{n.label}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <aside style={{ flex: '1 1 320px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ padding: '20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>Trace a question</span>
            <button type="button" onClick={() => setRoute(null)} className="h-ink" style={{ padding: '0', border: '0', background: 'none', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>Clear</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '12px' }}>
            {routeKeys.map((k) => {
              const on = S.route === k;
              return (
                <button key={k} type="button" onClick={() => setRoute(k)} aria-pressed={on} className="h-tint-border50" style={{ padding: '11px 13px', border: `1px solid ${on ? 'var(--accent)' : 'rgba(var(--line-rgb),.1)'}`, borderRadius: '8px', background: on ? 'color-mix(in oklch, var(--accent-fill) 8%, transparent)' : 'transparent', fontSize: '14px', lineHeight: '1.4', color: on ? 'var(--ink)' : 'var(--ink3)', textAlign: 'left' }}>
                  {ROUTES[k].label}
                </button>
              );
            })}
          </div>
          {reached.length > 0 && (
            <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(var(--line-rgb),.1)', fontFamily: MONO, fontSize: '12px', lineHeight: '1.7', color: 'var(--accent)' }}>
              {reached.map((id) => MAP_NODES[id].l).join(' → ')}
            </div>
          )}
        </div>
        <div id="map-detail" style={{ padding: '20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)' }}>
          {!nd && <div style={{ fontSize: '14.5px', lineHeight: '1.55', color: 'var(--mute)' }}>Select a Part or a concept.</div>}
          {nd && (
            <>
              <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>{nd.part ? (nd.part === '00' ? 'Executive summary' : 'Part ' + Number(nd.part)) : 'Concept'}</div>
              <div style={{ marginTop: '8px', fontSize: '22px', fontWeight: '500', letterSpacing: '-.02em' }}>{nd.l}</div>
              <p style={{ margin: '10px 0 0', fontSize: '15px', lineHeight: '1.6', color: 'var(--ink3)' }}>{nd.d}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
                {book ? (
                  <>
                    <button type="button" onClick={() => toChapters(book)} className="h-fill" style={{ ...action, border: '0', background: 'var(--accent-fill)', color: '#0e1014', fontWeight: '600' }}>Its chapters ↓</button>
                    <Link href={hrefFor(nd.to)} className="sig-btn h-accent" style={action}>Overview</Link>
                  </>
                ) : (
                  <>
                    <Link href={hrefFor(nd.to)} className="sig-btn h-accent" style={action}>{nd.to === 'score' ? 'Open the dial' : 'Read it'}</Link>
                    <button type="button" onClick={() => ask('Explain ' + nd.l.toLowerCase() + ' and why it matters for a private cloud.')} disabled={busy} className="h-fill" style={{ ...action, border: '0', background: 'var(--accent-fill)', color: '#0e1014', fontWeight: '600' }}>Ask iO</button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
