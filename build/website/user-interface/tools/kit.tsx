'use client';

import { useState } from 'react';
import Link from '@/user-interface/frame/PageLink';
import { printReport } from './report';
import { hrefFor } from '../frame/model';
import { useSig } from '../frame/store';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { MONO, NotOfficial } from '../frame/ui';

// The calculator kit: the shapes the design uses on the dial, the health check
// and the result card, made reusable so all eight calculators read as one family. Each calculator's
// maths lives in site-logic/calculators/* and is shared with the live page; only the layout here is new.

export type Tone = 'green' | 'yellow' | 'orange' | 'red' | 'accent' | 'mute';
export const TONE: Record<Tone, string> = {
  green: 'var(--green)', yellow: 'var(--yellow)', orange: 'var(--orange)', red: 'var(--red)', accent: 'var(--accent)', mute: 'var(--mute)',
};
/** The site tools' three-way band ('green' | 'amber' | 'red') in this design's palette. */
export const bandTone = (b: 'green' | 'amber' | 'red' | null | undefined): Tone => (b === 'green' ? 'green' : b === 'amber' ? 'yellow' : b === 'red' ? 'red' : 'mute');

const hair = 'rgba(var(--line-rgb),.12)';

/** The page: breadcrumb, headline and lede, then the calculator below. `aside` sits beside
 *  the headline on wide screens (the hero result), as the dial's instrument card does. */
export function ToolScreen({ no, name, title, lede, aside, notOfficial, plain, children }: {
  no?: string; name?: string; title: React.ReactNode; lede?: React.ReactNode; aside?: React.ReactNode;
  /** A tool that scores (Cluster KPI, Maturity) says it is not an official assessment. */
  notOfficial?: boolean;
  /** A page with no trail above the title and no sentence under it: the title runs on one line across the page. */
  plain?: boolean; children: React.ReactNode;
}) {
  const wording = useWording();
  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(40px,6vw,80px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      {!plain && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
          <Link href="/tools" className="h-ink" style={{ color: 'var(--mute)' }}>{wording('common', 'breadcrumb-tools')}</Link>
          <span>/</span>
          <span style={{ color: 'var(--ink)' }}>{no} · {name}</span>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: plain ? 'minmax(0,1fr)' : 'repeat(auto-fit,minmax(min(100%,460px),1fr))', gap: 'clamp(28px,5vw,72px)', marginTop: plain ? 0 : '28px', alignItems: 'start' }}>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: '0', fontSize: plain ? 'clamp(30px,4.6vw,68px)' : 'clamp(42px,5.5vw,72px)', fontWeight: 500, letterSpacing: '-.04em', lineHeight: 1, textWrap: 'balance', whiteSpace: plain ? 'nowrap' : undefined }}>{title}</h1>
          {lede && <p style={{ margin: '20px 0 0', maxWidth: '560px', fontSize: '17px', lineHeight: 1.6, color: 'var(--mute)', textWrap: 'pretty' }}>{lede}</p>}
          {notOfficial && <NotOfficial style={{ marginTop: '14px' }} />}
        </div>
        {aside && <div style={{ minWidth: 0 }}>{aside}</div>}
      </div>
      <div style={{ marginTop: plain ? 'clamp(24px,3vw,36px)' : 'clamp(36px,5vw,56px)' }}>{children}</div>
    </main>
  );
}

/** Two (or more) columns of panels that stack on narrow screens. */
export function Columns({ min = 440, children }: { min?: number; children: React.ReactNode }) {
  return <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,${min}px),1fr))`, gap: '16px', alignItems: 'start' }}>{children}</div>;
}
export function Stack({ gap = 16, children }: { gap?: number; children: React.ReactNode }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: `${gap}px`, minWidth: 0 }}>{children}</div>;
}

/** A card with the design's header row (title left, a mono note right) over a hairline. */
export function Panel({ title, note, tone, children, pad = true, style }: { title?: React.ReactNode; note?: React.ReactNode; tone?: Tone; children: React.ReactNode; pad?: boolean; style?: React.CSSProperties }) {
  const border = tone ? `color-mix(in oklch, ${TONE[tone]} 45%, transparent)` : hair;
  return (
    <section style={{ minWidth: 0, border: `1px solid ${border}`, borderRadius: '18px', background: 'var(--panel)', overflow: 'hidden', ...style }}>
      {(title || note) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px', padding: '18px 22px', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
          {title && <span style={{ fontSize: '18px', fontWeight: 600, letterSpacing: '-.01em' }}>{title}</span>}
          {note && <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{note}</span>}
        </div>
      )}
      <div style={pad ? { padding: '18px 22px 22px' } : undefined}>{children}</div>
    </section>
  );
}

/** The instrument card the dial uses: gradient, generous padding, the hero result inside. */
export function Instrument({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ border: `1px solid ${hair}`, borderRadius: '18px', background: 'linear-gradient(180deg,var(--card-a),var(--card-b))', padding: 'clamp(20px,3vw,32px)', boxShadow: '0 40px 80px -48px rgba(var(--shadow-rgb),calc(.8 * var(--shadow-k)))', ...style }}>
      {children}
    </div>
  );
}

export function Kicker({ children, tone = 'mute' }: { children: React.ReactNode; tone?: Tone }) {
  return <div style={{ fontFamily: MONO, fontSize: '11px', letterSpacing: '.1em', textTransform: 'uppercase', color: TONE[tone] }}>{children}</div>;
}
export function Note({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, color: 'var(--mute)', textWrap: 'pretty', ...style }}>{children}</p>;
}

/** A labelled number field: the label (and hint) left, the value in a mono box, the unit after.
 *  Out-of-range typing is clamped on blur, so the field never fights the keyboard mid-edit. */
export function NumberRow({ label, hint, value, onChange, min, max, step = 1, unit }: {
  label: React.ReactNode; hint?: React.ReactNode; value: number; onChange: (n: number) => void; min?: number; max?: number; step?: number; unit?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  return (
    <label style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 112px 56px', gap: '12px', alignItems: 'center', padding: '11px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: '14.5px', color: 'var(--ink3)', lineHeight: 1.35 }}>{label}</span>
        {hint && <span style={{ display: 'block', marginTop: '3px', fontSize: '12px', color: 'var(--dim)', lineHeight: 1.4 }}>{hint}</span>}
      </span>
      <input
        type="number" inputMode="decimal" min={min} max={max} step={step}
        value={draft ?? (Number.isFinite(value) ? String(value) : '')}
        onChange={(e) => { setDraft(e.target.value); const n = Number(e.target.value); if (e.target.value !== '' && Number.isFinite(n)) onChange(clamp(n)); }}
        onBlur={() => setDraft(null)}
        className="sig-num"
        style={{ width: '100%', boxSizing: 'border-box', padding: '9px 11px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: '14.5px', textAlign: 'right', outline: 0 }}
      />
      <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>{unit ?? ''}</span>
    </label>
  );
}

/** A reading on a slider, as on the dial: name left, the value large on the right. */
export function SliderRow({ label, value, onChange, min, max, step = 1, unit, display }: {
  label: React.ReactNode; value: number; onChange: (n: number) => void; min: number; max: number; step?: number; unit?: string; display?: string;
}) {
  return (
    <div style={{ padding: '12px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px' }}>
        <span style={{ fontSize: '14.5px', color: 'var(--ink3)' }}>{label}</span>
        <span style={{ fontSize: '22px', fontWeight: 500, letterSpacing: '-.02em', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
          {display ?? value} {unit && <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{unit}</span>}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={typeof label === 'string' ? label : undefined} onChange={(e) => onChange(parseFloat(e.target.value))} style={{ margin: '8px 0 0' }} />
    </div>
  );
}

/** The dial's segmented control. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: { value: T; label: React.ReactNode }[]; value: T; onChange: (v: T) => void; label?: string }) {
  return (
    <div role="tablist" aria-label={label} style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit,minmax(${options.length > 4 ? 96 : 110}px,1fr))`, gap: '4px', padding: '4px', border: '1px solid rgba(var(--line-rgb),.07)', borderRadius: '9px', background: 'var(--bg)' }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button key={o.value} type="button" role="tab" aria-selected={on} onClick={() => onChange(o.value)} className={on ? undefined : 'h-ink'} style={{ padding: '10px 8px', border: 0, borderRadius: '6px', background: on ? 'var(--raised)' : 'none', color: on ? 'var(--ink)' : 'var(--mute)', fontFamily: MONO, fontSize: '12px', lineHeight: 1.3 }}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** An on/off switch with its label. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: React.ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: 0, border: 0, background: 'none', fontSize: '14.5px', color: on ? 'var(--ink)' : 'var(--mute)' }}>
      <span style={{ position: 'relative', width: '34px', height: '20px', flex: 'none', borderRadius: '999px', background: on ? 'var(--accent-fill)' : 'rgba(var(--line-rgb),.16)', transition: 'background .2s' }}>
        <span style={{ position: 'absolute', top: '3px', left: on ? '17px' : '3px', width: '14px', height: '14px', borderRadius: '50%', background: on ? '#0e1014' : 'var(--ink3)', transition: 'left .2s' }} />
      </span>
      {label}
    </button>
  );
}

/** The health check's tile grid: hairline-separated stat tiles. */
export type StatItem = { label: string; value: React.ReactNode; unit?: string; tone?: Tone; sub?: React.ReactNode };
export function StatGrid({ items, min = 150 }: { items: StatItem[]; min?: number }) {
  return (
    // Hairlines are each tile's inset right/bottom edge, and the grid overhangs its frame by 1px so
    // the outer ones are clipped. A short last row then ends in plain panel, not a grey hole.
    <div style={{ borderRadius: '14px', overflow: 'hidden', border: `1px solid ${hair}`, background: 'var(--panel)' }}>
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,${min}px),1fr))`, margin: '0 -1px -1px 0' }}>
      {items.map((s) => (
        <div key={s.label} style={{ minWidth: 0, padding: '14px 16px', boxShadow: `inset -1px 0 0 ${hair}, inset 0 -1px 0 ${hair}` }}>
          <div style={{ fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mute)' }}>{s.label}</div>
          <div style={{ marginTop: '4px', fontSize: '28px', fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1.15, color: s.tone ? TONE[s.tone] : 'var(--ink)', fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }}>
            {s.value}{s.unit && <span style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 400, color: 'var(--mute)' }}> {s.unit}</span>}
          </div>
          {s.sub && <div style={{ marginTop: '4px', fontSize: '12.5px', lineHeight: 1.4, color: 'var(--dim)' }}>{s.sub}</div>}
        </div>
      ))}
    </div>
    </div>
  );
}

/** A labelled value row, for breakdowns under a stat grid. */
export function OutRow({ label, value, unit, tone, strong }: { label: React.ReactNode; value: React.ReactNode; unit?: string; tone?: Tone; strong?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', padding: '10px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
      <span style={{ flex: '1', minWidth: 0, fontSize: '14.5px', color: 'var(--ink3)' }}>{label}</span>
      <span style={{ fontFamily: MONO, fontSize: strong ? '16px' : '14px', fontWeight: strong ? 600 : 500, color: tone ? TONE[tone] : 'var(--ink)', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
        {value}{unit && <span style={{ fontSize: '11.5px', fontWeight: 400, color: 'var(--mute)' }}> {unit}</span>}
      </span>
    </div>
  );
}

/** The verdict banner: a tinted panel with a band dot, the bold verdict, then the reasoning. */
export function Verdict({ tone, title, children }: { tone: Tone; title: React.ReactNode; children?: React.ReactNode }) {
  const c = TONE[tone];
  return (
    <div role="status" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '16px 18px', border: `1px solid color-mix(in oklch, ${c} 45%, transparent)`, borderRadius: '14px', background: `color-mix(in oklch, ${c} 8%, transparent)` }}>
      <span style={{ width: '10px', height: '10px', flex: 'none', marginTop: '6px', borderRadius: '50%', background: c }} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '16.5px', fontWeight: 600, lineHeight: 1.35 }}>{title}</div>
        {children && <div style={{ marginTop: '4px', fontSize: '14.5px', lineHeight: 1.55, color: 'var(--ink3)' }}>{children}</div>}
      </div>
    </div>
  );
}

// ---- actions ---------------------------------------------------------------------------------
const btnBase: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 18px', borderRadius: '9px', fontSize: '14.5px', whiteSpace: 'nowrap' };
export function Actions({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>{children}</div>;
}
/** Hand a question to Ask: it lands in the Ask screen's composer, ready to send or edit. */
export function AskButton({ seed, label, primary }: { seed: string; label?: string; primary?: boolean }) {
  const { set, go } = useSig();
  const wording = useWording();
  return (
    <button type="button" onClick={() => { set({ draft: seed }); go('ask', true); }} className={primary ? 'h-fill' : 'h-tint10'} style={primary ? { ...btnBase, border: 0, background: 'var(--accent-fill)', color: '#0e1014', fontWeight: 600 } : { ...btnBase, border: '1px solid color-mix(in oklch, var(--accent-fill) 50%, transparent)', background: 'none', color: 'var(--accent)', fontWeight: 500 }}>
      {label ?? wording('common', 'ask-default')} →
    </button>
  );
}
export function CopyButton({ text, label, primary }: { text: string; label?: string; primary?: boolean }) {
  const [done, setDone] = useState(false);
  const wording = useWording();
  return (
    <button type="button" onClick={() => { navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1600); }).catch(() => {}); }} className={primary ? 'h-fill' : 'h-soft12'} style={primary ? { ...btnBase, border: 0, background: 'var(--accent-fill)', color: '#0e1014', fontWeight: 600 } : { ...btnBase, border: 0, background: 'rgba(var(--line-rgb),.07)', fontWeight: 500 }}>
      {done ? wording('common', 'copied') : (label ?? wording('common', 'copy-default'))}
    </button>
  );
}
export function PdfButton({ get, label }: { get: () => { title: string; subtitle?: string; html: string; note?: string }; label?: string }) {
  const wording = useWording();
  return (
    <button type="button" onClick={() => { const r = get(); printReport(r.title, r.subtitle ?? '', r.html, new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' }), r.note); }} className="h-accent" style={{ ...btnBase, border: '1px solid rgba(var(--line-rgb),.2)', background: 'none', fontWeight: 500 }}>
      {label ?? wording('common', 'pdf-default')}
    </button>
  );
}

/** Chapters in the guide, as chips that open the reader. */
export function Cites({ links, label }: { links: { label: string; href: string }[]; label?: string }) {
  const wording = useWording();
  if (!links.length) return null;
  return (
    <div>
      <Kicker tone="accent">{label ?? wording('common', 'cites-default')}</Kicker>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
        {links.map((l) => (
          <Link key={l.href + l.label} href={hrefFor(l.href)} className="h-accent" style={{ padding: '7px 12px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', fontSize: '13px', color: 'var(--ink3)' }}>{l.label}</Link>
        ))}
      </div>
    </div>
  );
}

/** Verified techdocs.broadcom.com pages. */
export function Docs({ links, note }: { links: { label: string; url: string }[]; note?: React.ReactNode }) {
  const wording = useWording();
  if (!links.length) return null;
  return (
    <Panel title={wording('common', 'docs-title')} note={wording('common', 'docs-host')}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {links.map((d) => (
          <a key={d.url} href={d.url} target="_blank" rel="noopener noreferrer" className="h-text-accent" style={{ display: 'flex', gap: '10px', alignItems: 'baseline', padding: '9px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)', fontSize: '14px', lineHeight: 1.45, color: 'var(--ink3)' }}>
            <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--accent)' }}>↗</span>{d.label}
          </a>
        ))}
      </div>
      {note && <Note style={{ marginTop: '12px', fontSize: '12.5px' }}>{note}</Note>}
    </Panel>
  );
}
