'use client';

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  CUSTOM, CUSTOM_PLACEHOLDER, HIER, METRICS, METRIC_REFERENCE, OBJECTS, PATTERNS, PRESETS, SOURCES, TECHDOCS, TECHDOCS_NOTE,
  codeString, metricCitations, resolveMetric, superMetricMarkdown, superMetricPdf, superMetricSeed, type Pattern, type Preset,
} from '@/site-logic/calculators/superMetric';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { MONO } from '../frame/ui';
import { Actions, AskButton, Cites, Columns, CopyButton, Docs, PdfButton, Instrument, Kicker, Note, NumberRow, Panel, Segmented, Stack, ToolScreen } from './kit';

// Tool 05 in the Signal design. Same data and the same generator as /tools/super-metric
// (site-logic/calculators/superMetric): the formula is the instrument, the builder below composes it.

// The four parts of a super metric, each in its own token colour, in the formula and in the builder.
/** A wording entry read with each {name} filled as [name], then swapped for a piece of the page. */
const rich = (text: string, parts: Record<string, React.ReactNode>) =>
  text.split(/(\[\w+\])/).map((p, i) => <Fragment key={i}>{parts[p.slice(1, -1)] ?? p}</Fragment>);

// The syntax of a super metric, not words of the page.
const KEY_OBJECT = 'objecttype=';
const KEY_METRIC = 'metric=';
const KEY_DEPTH = 'depth=';
const COUNT_CALL = 'count()';

const SYN = {
  fn: 'var(--accent)',
  metric: 'var(--green)',
  depth: 'var(--yellow)',
  where: 'var(--orange)',
  attr: 'var(--dim)',
  punct: 'var(--mute)',
  plain: 'var(--ink)',
};

type Tok = { t: string; c?: string; bold?: boolean; ghost?: boolean };
// ${ and }, a function call, `this`, an attribute=value pair, or the whole where=(...) clause.
const RE = /\$\{|\}|\b(?:max|min|avg|sum|count)(?=\()|\bthis\b|(adaptertype|objecttype|metric|depth)=([^,}]*)|where=\(([^)]*)\)/g;

/** Split the generated formula into tinted tokens. Every character of `code` lands in exactly one
 *  token, so what is shown is byte for byte what is copied. */
function tokens(code: string, ghostKey: boolean): Tok[] {
  const out: Tok[] = [];
  let last = 0;
  for (const m of code.matchAll(RE)) {
    const i = m.index ?? 0;
    const s = m[0];
    if (i > last) out.push({ t: code.slice(last, i) });
    if (m[1]) {
      out.push({ t: m[1] + '=', c: SYN.attr });
      const v = m[2] ?? '';
      if (m[1] === 'metric') out.push({ t: v, c: SYN.metric, ghost: ghostKey && v === CUSTOM_PLACEHOLDER });
      else if (m[1] === 'depth') out.push({ t: v, c: SYN.depth, bold: true });
      else out.push({ t: v, c: SYN.plain });
    } else if (s.startsWith('where=')) {
      out.push({ t: 'where=', c: SYN.attr });
      out.push({ t: s.slice(6), c: SYN.where });
    } else if (s === '${' || s === '}') {
      out.push({ t: s, c: SYN.punct });
    } else if (s === 'this') {
      out.push({ t: s, c: 'var(--ink3)' });
    } else {
      out.push({ t: s, c: SYN.fn, bold: true });
    }
    last = i + s.length;
  }
  if (last < code.length) out.push({ t: code.slice(last) });
  return out;
}

function Formula({ code, ghostKey }: { code: string; ghostKey: boolean }) {
  const wording = useWording();
  const toks = useMemo(() => tokens(code, ghostKey), [code, ghostKey]);
  return (
    <pre aria-label={wording('tool-super-metric', 'formula-label')} style={{ margin: 0, minHeight: 'calc(1.65em * 4)', padding: 'clamp(16px,2.2vw,22px)', border: '1px solid rgba(var(--line-rgb),.08)', borderRadius: '12px', background: 'var(--bg)', fontFamily: MONO, fontSize: 'clamp(15px,1.45vw,18px)', lineHeight: 1.65, color: SYN.plain, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
      <code style={{ fontFamily: 'inherit' }}>
        {toks.map((o, i) => (o.c
          ? <span key={i} style={{ color: o.c, fontWeight: o.bold ? 600 : undefined, opacity: o.ghost ? 0.55 : undefined, fontStyle: o.ghost ? 'italic' : undefined }}>{o.t}</span>
          : <span key={i}>{o.t}</span>))}
      </code>
    </pre>
  );
}

function Swatch({ c }: { c: string }) {
  return <span aria-hidden style={{ width: '8px', height: '8px', flex: 'none', borderRadius: '2px', background: c }} />;
}

/** One part of the builder: a numbered mono kicker, the part as it appears in the formula on the right. */
function Step({ n, title, token, children, first }: { n: string; title: string; token?: React.ReactNode; children: React.ReactNode; first?: boolean }) {
  return (
    <div style={{ padding: first ? '2px 0 20px' : '20px 0', borderTop: first ? 0 : '1px solid rgba(var(--line-rgb),.07)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 14px' }}>
        <Kicker><span style={{ color: 'var(--accent)' }}>{n}</span> · {title}</Kicker>
        {token && <span style={{ minWidth: 0, fontFamily: MONO, fontSize: '12.5px', overflowWrap: 'anywhere' }}>{token}</span>}
      </div>
      <div style={{ marginTop: '12px' }}>{children}</div>
    </div>
  );
}

/** A selectable tile (presets, metric keys): the well look, the accent edge when chosen. */
const tile = (on: boolean): React.CSSProperties => ({
  display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px', minWidth: 0, padding: '11px 13px', textAlign: 'left',
  border: `1px solid ${on ? 'color-mix(in oklch, var(--accent-fill) 60%, transparent)' : 'rgba(var(--line-rgb),.12)'}`,
  borderRadius: '10px', background: on ? 'color-mix(in oklch, var(--accent-fill) 9%, transparent)' : 'var(--bg)', transition: 'border-color .15s, background .15s',
});

/** Group to VM is depth 3: the inventory ladder, each step one level down. */
function Ladder() {
  const last = HIER.length - 1;
  return (
    <div aria-hidden style={{ display: 'grid', gridTemplateColumns: HIER.map((_, i) => (i ? 'minmax(18px,1fr) auto' : 'auto')).join(' '), alignItems: 'center', gap: '4px', marginTop: '14px' }}>
      {HIER.map((h, i) => (
        <Fragment key={h}>
          {i > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px', minWidth: 0 }}>
              <span style={{ flex: 1, height: '1px', background: 'rgba(var(--line-rgb),.2)' }} />
              <span style={{ fontFamily: MONO, fontSize: '10px', color: SYN.depth }}>{i}</span>
              <span style={{ flex: 1, height: '1px', background: 'rgba(var(--line-rgb),.2)' }} />
            </span>
          )}
          <span style={{ padding: '4px 7px', border: `1px solid ${i === last ? 'color-mix(in oklch, var(--accent-fill) 55%, transparent)' : 'rgba(var(--line-rgb),.14)'}`, borderRadius: '999px', fontFamily: MONO, fontSize: '10.5px', whiteSpace: 'nowrap', color: i === last ? 'var(--accent)' : 'var(--ink3)' }}>{h}</span>
        </Fragment>
      ))}
    </div>
  );
}

const linkStyle: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' };

export default function SuperMetric() {
  const wording = useWording();
  const SHORT: Record<string, string> = { worst: wording('tool-super-metric', 'short-worst'), average: wording('tool-super-metric', 'short-average'), sum: wording('tool-super-metric', 'short-sum'), count: wording('tool-super-metric', 'short-count') };
  const DIM: Record<Pattern['dim'], string> = { depth: wording('tool-super-metric', 'dim-depth'), breadth: wording('tool-super-metric', 'dim-breadth'), total: wording('tool-super-metric', 'dim-total') };
  const MEASURES: { dim: Pattern['dim']; sub: string }[] = [
    { dim: 'depth', sub: wording('tool-super-metric', 'measure-depth') },
    { dim: 'breadth', sub: wording('tool-super-metric', 'measure-breadth') },
    { dim: 'total', sub: wording('tool-super-metric', 'measure-total') },
  ];
  const [patternId, setPatternId] = useState('worst');
  const [obj, setObj] = useState('VirtualMachine');
  const [metricSel, setMetricSel] = useState('mem|usage_average');
  const [customKey, setCustomKey] = useState('');
  const [depth, setDepth] = useState(3);
  const [thr, setThr] = useState(1);

  const pattern = PATTERNS.find((p) => p.id === patternId)!;
  const { key, label: metricLabel } = resolveMetric(metricSel, customKey);
  const objDef = OBJECTS.find((o) => o.key === obj)!;
  const code = useMemo(() => codeString(pattern, obj, key, depth, thr), [pattern, obj, key, depth, thr]);
  const isCustom = metricSel === CUSTOM;
  const ghostKey = isCustom && !customKey.trim();
  // The preset the builder currently matches, if any (the threshold only counts when it is in the formula).
  const activePreset = PRESETS.find((p) => p.pattern === patternId && p.obj === obj && p.key === metricSel && p.depth === depth && (!pattern.needsWhere || p.thr === thr));

  const applyPreset = (p: Preset) => {
    setPatternId(p.pattern);
    setObj(p.obj);
    setMetricSel(p.key);
    setDepth(p.depth);
    setThr(p.thr);
  };

  // Choosing "Custom key" puts the cursor straight in the field.
  const customRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (metricSel === CUSTOM) customRef.current?.focus(); }, [metricSel]);

  const seed = superMetricSeed(code);
  const whereToken = pattern.needsWhere ? `where=($value > ${thr})` : null;

  return (
    <ToolScreen
      no="05" name={wording('tool-super-metric', 'page-name')}
      title={wording('tool-super-metric', 'page-title')}
      lede={wording('tool-super-metric', 'page-intro')}
      aside={
        <Instrument>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px' }}>
            <Kicker>{wording('tool-super-metric', 'formula-kicker')}</Kicker>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontFamily: MONO, fontSize: '12.5px', color: 'var(--ink3)' }}>
              <Swatch c="var(--accent)" />{pattern.name}
            </span>
          </div>
          <div style={{ marginTop: '18px' }}>
            <Formula code={code} ghostKey={ghostKey} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', marginTop: '12px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>
            {([[wording('tool-super-metric', 'legend-function'), SYN.fn, true], [wording('tool-super-metric', 'legend-metric'), SYN.metric, true], [wording('tool-super-metric', 'legend-depth'), SYN.depth, true], [wording('tool-super-metric', 'legend-where'), SYN.where, pattern.needsWhere]] as const).map(([l, c, on]) => (
              <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', opacity: on ? 1 : 0.4 }}><Swatch c={c} />{l}</span>
            ))}
          </div>
          <Note style={{ marginTop: '18px', fontSize: '13.5px' }}>{wording('tool-super-metric', 'formula-note')}</Note>
          <div style={{ marginTop: '18px' }}>
            <Actions>
              <CopyButton primary text={code} label={wording('tool-super-metric', 'copy-formula')} />
              <AskButton seed={seed} label={wording('tool-super-metric', 'ask-label')} />
            </Actions>
          </div>
          <div style={{ marginTop: '18px', paddingTop: '14px', borderTop: '1px solid rgba(var(--line-rgb),.08)', fontFamily: MONO, fontSize: '11.5px', lineHeight: 1.5, color: activePreset ? 'var(--ink3)' : 'var(--dim)' }}>
            {activePreset ? <><span style={{ color: 'var(--accent)' }}>{wording('tool-super-metric', 'worked-example')}</span> · {activePreset.note}</> : wording('tool-super-metric', 'own-composition')}
          </div>
        </Instrument>
      }
    >
      <Panel title={wording('tool-super-metric', 'examples-title')} note={wording('tool-super-metric', 'examples-tag')}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,210px),1fr))', gap: '8px' }}>
          {PRESETS.map((p) => {
            const on = p === activePreset;
            return (
              <button key={p.name} type="button" aria-pressed={on} onClick={() => applyPreset(p)} title={p.note} className={on ? undefined : 'h-tint-border50'} style={tile(on)}>
                <span style={{ fontSize: '14.5px', fontWeight: 500, lineHeight: 1.3, color: on ? 'var(--ink)' : 'var(--ink3)' }}>{p.name}</span>
                <span style={{ fontFamily: MONO, fontSize: '11px', lineHeight: 1.4, color: on ? 'var(--accent)' : 'var(--dim)' }}>{p.note}</span>
              </button>
            );
          })}
        </div>
      </Panel>

      <div style={{ marginTop: '16px' }}>
        <Columns min={440}>
          <Panel title={wording('tool-super-metric', 'compose-title')} note={wording('tool-super-metric', 'compose-tag')}>
            <Note style={{ fontSize: '13.5px', marginBottom: '18px' }}>{wording('tool-super-metric', 'compose-intro')}</Note>

            <Step first n="01" title={wording('tool-super-metric', 'step-function')} token={<span style={{ color: SYN.fn, fontWeight: 600 }}>{pattern.fn}()</span>}>
              <Segmented
                label={wording('tool-super-metric', 'pattern-label')}
                value={patternId}
                onChange={setPatternId}
                options={PATTERNS.map((p) => ({
                  value: p.id,
                  label: (
                    <>
                      <span style={{ display: 'block', color: p.id === patternId ? SYN.fn : undefined, fontWeight: p.id === patternId ? 600 : undefined }}>{p.fn}()</span>
                      <span style={{ display: 'block', marginTop: '2px', fontSize: '10.5px', color: 'var(--dim)' }}>{SHORT[p.id]}</span>
                    </>
                  ),
                }))}
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 12px', marginTop: '12px' }}>
                <span style={{ fontSize: '14.5px', color: 'var(--ink3)' }}>{pattern.name}</span>
                <span style={{ fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mute)', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '5px', padding: '2px 7px' }}>{DIM[pattern.dim]}</span>
              </div>
            </Step>

            <Step n="02" title={wording('tool-super-metric', 'step-object')} token={<><span style={{ color: SYN.attr }}>{KEY_OBJECT}</span>{obj}</>}>
              <Segmented
                label={wording('tool-super-metric', 'object-label')}
                value={obj}
                onChange={setObj}
                options={OBJECTS.map((o) => ({
                  value: o.key,
                  label: (
                    <>
                      <span style={{ display: 'block' }}>{o.key}</span>
                      <span style={{ display: 'block', marginTop: '2px', fontSize: '10.5px', color: 'var(--dim)' }}>{o.plural}</span>
                    </>
                  ),
                }))}
              />
            </Step>

            <Step n="03" title={wording('tool-super-metric', 'step-metric')} token={<><span style={{ color: SYN.attr }}>{KEY_METRIC}</span><span style={{ color: SYN.metric, opacity: ghostKey ? 0.55 : 1 }}>{key}</span></>}>
              <div role="radiogroup" aria-label={wording('tool-super-metric', 'metric-label')} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,190px),1fr))', gap: '8px' }}>
                {METRICS.map((mm) => {
                  const on = mm.key === metricSel;
                  return (
                    <button key={mm.key} type="button" role="radio" aria-checked={on} onClick={() => setMetricSel(mm.key)} className={on ? undefined : 'h-tint-border50'} style={tile(on)}>
                      <span style={{ fontFamily: MONO, fontSize: '12.5px', lineHeight: 1.3, color: on ? SYN.metric : 'var(--ink3)', overflowWrap: 'anywhere' }}>{mm.key}</span>
                      <span style={{ fontSize: '11.5px', color: 'var(--dim)', overflowWrap: 'anywhere' }}>{wording('tool-super-metric', 'metric-named-in', { file: mm.files[0] })}</span>
                    </button>
                  );
                })}
                <button type="button" role="radio" aria-checked={isCustom} onClick={() => setMetricSel(CUSTOM)} className={isCustom ? undefined : 'h-tint-border50'} style={{ ...tile(isCustom), borderStyle: isCustom ? 'solid' : 'dashed' }}>
                  <span style={{ fontSize: '14px', lineHeight: 1.3, color: isCustom ? 'var(--ink)' : 'var(--ink3)' }}>{wording('tool-super-metric', 'custom-key')}</span>
                  <span style={{ fontFamily: MONO, fontSize: '11.5px', color: isCustom ? SYN.metric : 'var(--dim)' }}>{wording('tool-super-metric', 'custom-key-hint')}</span>
                </button>
              </div>
              {isCustom ? (
                <div style={{ marginTop: '12px' }}>
                  <input
                    ref={customRef} value={customKey} onChange={(e) => setCustomKey(e.target.value)}
                    placeholder={wording('tool-super-metric', 'custom-key-placeholder')} aria-label={wording('tool-super-metric', 'custom-key-label')} spellCheck={false} autoComplete="off" className="sig-field"
                    style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: '14.5px', outline: 0 }}
                  />
                  <Note style={{ marginTop: '8px', fontSize: '13px' }}>
                    {rich(wording('tool-super-metric', 'custom-key-note', { link: '[link]' }), {
                      link: <a href={METRIC_REFERENCE.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>{wording('tool-super-metric', 'custom-key-link')}</a>,
                    })}
                  </Note>
                </div>
              ) : null}
            </Step>

            <Step n="04" title={wording('tool-super-metric', 'step-depth')} token={<><span style={{ color: SYN.attr }}>{KEY_DEPTH}</span><span style={{ color: SYN.depth, fontWeight: 600 }}>{depth}</span></>}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <input type="range" min={1} max={8} step={1} value={depth} aria-label={wording('tool-super-metric', 'depth-label')} onChange={(e) => setDepth(Number(e.target.value))} style={{ flex: 1, minWidth: 0, margin: 0 }} />
                <span style={{ minWidth: '2ch', fontSize: '22px', fontWeight: 500, letterSpacing: '-.02em', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{depth}</span>
              </div>
              <Ladder />
              <Note style={{ marginTop: '10px', fontSize: '13px' }}>{wording('tool-super-metric', 'depth-note')}</Note>
            </Step>

            <Step n="05" title={wording('tool-super-metric', 'step-where')} token={whereToken ? <span style={{ color: SYN.where }}>{whereToken}</span> : <span style={{ color: 'var(--dim)' }}>{wording('tool-super-metric', 'where-none')}</span>}>
              {pattern.needsWhere ? (
                <NumberRow label={wording('tool-super-metric', 'threshold-label')} hint={<span style={{ fontFamily: MONO }}>{whereToken}</span>} value={thr} onChange={setThr} step={0.5} unit={wording('tool-super-metric', 'threshold-unit')} />
              ) : (
                <Note style={{ fontSize: '13.5px' }}>
                  {rich(wording('tool-super-metric', 'no-where-note', { plural: objDef.plural, count: '[count]' }), {
                    count: <button type="button" onClick={() => setPatternId('count')} className="h-ink" style={{ padding: 0, border: 0, background: 'none', fontFamily: MONO, fontSize: '12.5px', color: 'var(--accent)' }}>{COUNT_CALL}</button>,
                  })}
                </Note>
              )}
            </Step>
          </Panel>

          <Stack>
            <Panel title={wording('tool-super-metric', 'computes-title')} note={wording('tool-super-metric', 'computes-tag', { fn: pattern.fn, plural: objDef.plural })}>
              <div role="list" aria-label={wording('tool-super-metric', 'computes-label')} style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '6px' }}>
                {MEASURES.map((m) => {
                  const on = m.dim === pattern.dim;
                  return (
                    <div key={m.dim} role="listitem" aria-current={on || undefined} style={{ minWidth: 0, padding: '10px 12px', border: `1px solid ${on ? 'color-mix(in oklch, var(--accent-fill) 55%, transparent)' : 'rgba(var(--line-rgb),.1)'}`, borderRadius: '10px', background: on ? 'color-mix(in oklch, var(--accent-fill) 8%, transparent)' : 'none' }}>
                      <div style={{ fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.08em', textTransform: 'uppercase', color: on ? 'var(--accent)' : 'var(--dim)' }}>{DIM[m.dim]}</div>
                      <div style={{ marginTop: '3px', fontSize: '12.5px', lineHeight: 1.35, color: on ? 'var(--ink3)' : 'var(--dim)' }}>{m.sub}</div>
                    </div>
                  );
                })}
              </div>
              <p style={{ margin: '18px 0 0', fontSize: '16px', lineHeight: 1.6, color: 'var(--ink3)', textWrap: 'pretty' }}>{pattern.reads(metricLabel, objDef.plural, thr)}</p>
              <div style={{ marginTop: '20px' }}>
                <Actions>
                  <AskButton primary seed={seed} label={wording('tool-super-metric', 'ask-label')} />
                  <CopyButton text={code} label={wording('tool-super-metric', 'copy-formula')} />
                  <CopyButton text={superMetricMarkdown(code, pattern.name, metricLabel, objDef.plural, metricCitations(metricSel))} label={wording('tool-super-metric', 'copy-markdown')} />
                  <PdfButton get={() => superMetricPdf(code, pattern.name, metricLabel, objDef.plural, metricCitations(metricSel))} label={wording('tool-super-metric', 'print-result')} />
                </Actions>
                {metricCitations(metricSel).length > 0 && <div style={{ marginTop: '16px' }}><Cites links={metricCitations(metricSel)} label={wording('tool-super-metric', 'knowledge-behind')} /></div>}
              </div>
            </Panel>

            <Panel title={wording('tool-super-metric', 'sources-title')} note={wording('tool-super-metric', 'sources-tag')}>
              <Note>{wording('tool-super-metric', 'sources-note')}</Note>
              <ul style={{ margin: '16px 0 0', paddingLeft: '18px', fontSize: '14px', lineHeight: 1.7, color: 'var(--ink3)' }}>
                {SOURCES.map((x) => (
                  <li key={x.h}>{rich(wording('tool-super-metric', 'source-line', { title: '[title]', by: x.by, where: x.where }), { title: <a href={x.h} target="_blank" rel="noopener noreferrer" className="h-ink" style={linkStyle}>{x.t}</a> })}</li>
                ))}
              </ul>
            </Panel>

            <Docs links={TECHDOCS} note={TECHDOCS_NOTE} />
          </Stack>
        </Columns>
      </div>
    </ToolScreen>
  );
}
