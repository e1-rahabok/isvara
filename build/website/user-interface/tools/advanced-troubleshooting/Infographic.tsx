'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cards, PremiseCard } from './cards';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { DETAILS } from './details';
import { cites } from './cites';
import { talkNotes } from './talkNotes';
import { D, INK } from './shared';
import { ALL_IDS, BEAT_BOX, REGIONS, type NodeId } from './story';

// The Advanced Troubleshooting infographic (R-TOOL-010): fifteen boxes in four regions. A click on a
// box opens its detail in place; a second click closes it; one box is open at a time. There is no
// camera, no timer and no frame.
//
// The box fronts and the details were drawn in design pixels (body text 27px, titles 58px, details
// 1180px wide). Rather than redraw fifteen details, each is laid out at its design width and scaled
// to the width it is given: Scaled does that, and never scales below `min`, so text on a phone stays
// readable and the design width narrows instead.

const LINE = 'rgba(var(--at-line, 255,255,255),.14)';

function Scaled({ design, min, children }: { design: number; min: number; children: ReactNode }) {
  const outer = useRef<HTMLDivElement | null>(null);
  const inner = useRef<HTMLDivElement | null>(null);
  const [m, setM] = useState<{ s: number; w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const avail = o.clientWidth;
      if (!avail) return;
      const s = Math.min(1, Math.max(min, avail / design));
      const w = Math.max(avail / s, 1);
      i.style.width = `${w}px`;
      setM((p) => (p && p.s === s && p.w === w && p.h === i.offsetHeight ? p : { s, w, h: i.offsetHeight }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o); ro.observe(i);
    return () => ro.disconnect();
  }, [design, min]);

  return (
    <div ref={outer} style={{ width: '100%', height: m ? m.h * m.s : undefined, overflow: 'hidden', visibility: m ? 'visible' : 'hidden' }}>
      <div ref={inner} style={{ width: m ? m.w : design, transformOrigin: '0 0', transform: m ? `scale(${m.s})` : undefined }}>
        {children}
      </div>
    </div>
  );
}

function Front({ id }: { id: NodeId }) {
  const wording = useWording();
  if (id === 'premise') {
    return (
      <div style={{ padding: '44px 46px 40px' }}>
        <PremiseCard link={null} />
      </div>
    );
  }
  const c = cards(wording)[id];
  return (
    <div style={{ padding: '34px 36px 32px' }}>
      <div style={{ fontFamily: D, fontSize: 27, fontWeight: 600, letterSpacing: '.16em', textTransform: 'uppercase', color: c.kickerColor }}>{c.kicker}</div>
      <div style={{ fontFamily: D, fontSize: c.titleSize, fontWeight: 600, letterSpacing: '-.025em', lineHeight: c.titleLead, color: INK.text, marginTop: 16 }}>{c.title}</div>
      <div style={{ fontSize: 32, lineHeight: 1.3, color: INK.text2, marginTop: 14 }}>{c.lede}</div>
      {c.footer}
    </div>
  );
}

function Box({ id, open, onToggle }: { id: NodeId; open: boolean; onToggle: (id: NodeId) => void }) {
  const wording = useWording();
  const cite = cites(wording)[id];
  const Detail = DETAILS[id];
  const isPremise = id === 'premise';
  const border = isPremise ? 'rgba(var(--at-accent-rgb, 53,227,161),.35)' : cards(wording)[id].border;
  const notes = talkNotes(wording)[id];
  return (
    <article
      id={id}
      data-box={id}
      style={{ gridColumn: open || isPremise ? '1 / -1' : undefined, minWidth: 0, scrollMarginTop: 80 }}
    >
      <div style={{ border: `1px solid ${open ? INK.accent : border}`, borderRadius: 8, background: INK.surface, overflow: 'hidden' }}>
        <button
          type="button"
          id={`box-${id}`}
          aria-expanded={open}
          aria-controls={`detail-${id}`}
          onClick={() => onToggle(id)}
          style={{
            display: 'block', width: '100%', padding: 0, margin: 0, border: 0, background: 'none', color: INK.text,
            font: 'inherit', textAlign: 'left', cursor: 'pointer',
          }}
        >
          <Scaled design={isPremise ? 1100 : 760} min={isPremise ? 0.42 : 0.5}>
            <Front id={id} />
          </Scaled>
          <span
            aria-hidden
            style={{
              display: 'flex', justifyContent: 'space-between', padding: '10px 16px', borderTop: `1px solid ${LINE}`,
              fontFamily: D, fontSize: 13, letterSpacing: '.1em', textTransform: 'uppercase', color: INK.text2,
            }}
          >
            <span>{open ? wording('tool-advanced-troubleshooting', 'box-close') : wording('tool-advanced-troubleshooting', 'box-open')}</span>
            <span>{open ? '−' : '+'}</span>
          </span>
        </button>
        <div id={`detail-${id}`} role="region" aria-labelledby={`box-${id}`} hidden={!open} style={{ borderTop: `1px solid ${LINE}`, padding: 'clamp(10px,2vw,20px)' }}>
          <Scaled design={1180} min={0.5}>
            <Detail />
          </Scaled>
          <div style={{ marginTop: 14, fontSize: 14, lineHeight: 1.55, color: INK.text2 }}>
            <div style={{ fontFamily: D, fontSize: 12, fontWeight: 600, letterSpacing: '.14em', textTransform: 'uppercase', color: INK.text3 }}>{wording('tool-advanced-troubleshooting', 'talk-heading')}</div>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
              {notes.map((n) => (
                <li key={n.title + n.note} style={{ marginTop: 4 }}>
                  <strong style={{ color: INK.text, fontWeight: 600 }}>{n.title}.</strong> {n.note}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div style={{ padding: '8px 4px 0' }}>
        <a
          href={cite.href}
          className="hov-accent"
          style={{ fontFamily: D, fontSize: 13, color: INK.text2, textDecoration: 'none', borderBottom: `1px solid ${LINE}` }}
        >
          {wording('tool-advanced-troubleshooting', 'guide-link', { label: cite.label })}
        </a>
      </div>
    </article>
  );
}

/** `#b2` (the old beat address) and `#premise` (a box name) both name a box. */
function boxFromHash(): NodeId | null {
  if (typeof location === 'undefined') return null;
  const h = location.hash.slice(1);
  const m = h.match(/^b(\d+)$/);
  if (m) return BEAT_BOX[parseInt(m[1], 10) - 1] ?? null;
  return (ALL_IDS as string[]).includes(h) ? (h as NodeId) : null;
}

export default function Infographic() {
  const wording = useWording();
  const regionNames: Record<string, string> = {
    '01': wording('tool-advanced-troubleshooting', 'region-01-name'),
    '02': wording('tool-advanced-troubleshooting', 'region-02-name'),
    '03': wording('tool-advanced-troubleshooting', 'region-03-name'),
    '04': wording('tool-advanced-troubleshooting', 'region-04-name'),
  };
  const [open, setOpen] = useState<NodeId | null>(null);
  const wrap = useRef<HTMLDivElement | null>(null);

  const reveal = useCallback((id: NodeId) => {
    requestAnimationFrame(() => {
      const el = wrap.current?.querySelector(`[data-box="${id}"]`);
      if (el instanceof HTMLElement) el.scrollIntoView({ block: 'start' });
    });
  }, []);

  useEffect(() => {
    const apply = () => {
      const id = boxFromHash();
      if (id) { setOpen(id); reveal(id); }
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, [reveal]);

  const toggle = useCallback((id: NodeId) => {
    setOpen((cur) => {
      const next = cur === id ? null : id;
      try { history.replaceState(null, '', next ? `#${next}` : location.pathname + location.search); } catch { /* denied */ }
      return next;
    });
  }, []);

  return (
    <div ref={wrap} style={{ color: INK.text }}>
      <div style={{ display: 'grid', gap: 16 }}>
        <Box id="premise" open={open === 'premise'} onToggle={toggle} />
      </div>
      {REGIONS.map((r) => (
        <section key={r.no} aria-labelledby={`region-${r.no}`} style={{ marginTop: 'clamp(28px,4vw,44px)' }}>
          <h2 id={`region-${r.no}`} style={{ margin: '0 0 14px', fontFamily: D, fontSize: 13, fontWeight: 600, letterSpacing: '.16em', textTransform: 'uppercase', color: INK.text3 }}>
            {r.no} · {regionNames[r.no]}
          </h2>
          <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,300px),1fr))', alignItems: 'start' }}>
            {r.ids.map((id) => <Box key={id} id={id} open={open === id} onToggle={toggle} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
