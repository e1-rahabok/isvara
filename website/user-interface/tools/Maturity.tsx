'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { DIMENSIONS, JOURNEY, READS, SCALE, assessMaturity, maturityMarkdown, maturityReport, maturitySeed, readNextLabel, stageFor, type Answers, type Maturity } from '@/site-logic/calculators/maturity';
import { hrefFor } from '../frame/model';
import { MONO } from '../frame/ui';
import { Actions, AskIoButton, Cites, Columns, CopyButton, Instrument, Kicker, Note, Panel, PdfButton, Stack, TONE, ToolScreen, Verdict, type Tone } from './kit';

// Tool 02 in the Signal design. Same questions, scoring and documents as /tools/maturity
// (site-logic/calculators/maturity): the stage and the five-area radar are the instrument, the fifteen
// questions drive it, and the weakest area says where to read next.

const hair = 'rgba(var(--line-rgb),.12)';
const ease = 'cubic-bezier(.2,.8,.2,1)';

/** A stage's place on the journey (0 Complaint, 1 KPI, 2 SLA), matched as the live strip matches it. */
const stageIndex = (name: string) => Math.max(0, JOURNEY.findIndex((s) => name.toLowerCase().startsWith(s.n.toLowerCase())));
const STAGE_TONE: Tone[] = ['red', 'yellow', 'green'];
/** Any percentage coloured by the stage it would sit in (stageFor's own cut-offs). */
const toneFor = (pct: number): Tone => STAGE_TONE[stageIndex(stageFor(pct).name)];
const pctOf = (score: number) => Math.round(score * 100);
const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const jump = (id: string) => { try { document.getElementById(`area-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch {} };

// Question numbers run 01-15 across the five areas.
const FIRST_NO = DIMENSIONS.reduce<number[]>((acc, d, i) => [...acc, i ? acc[i - 1] + DIMENSIONS[i - 1].questions.length : 1], []);

/** The five SP5 areas on a radar, drawn in the design's palette. Values floor at 4% so an empty
 *  area still shows a point, as the live radar does. */
function AreaRadar({ m }: { m: Maturity }) {
  const n = m.dims.length, cx = 150, cy = 150, R = 104;
  const ang = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const at = (i: number, r: number) => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))];
  const path = (rs: number[]) => rs.map((r, i) => { const [x, y] = at(i, r); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ') + ' Z';
  const radii = m.dims.map((d) => R * Math.max(0.04, Math.min(1, d.score)));
  const showWeak = m.answered > 0;
  return (
    <svg viewBox="-46 0 392 286" role="img" aria-label={`Radar of the five SP5 areas: ${m.dims.map((d) => `${d.name} ${pctOf(d.score)}%`).join(', ')}`} style={{ display: 'block', width: '100%', maxWidth: '430px', margin: '0 auto', overflow: 'visible' }}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <path key={f} d={path(Array(n).fill(R * f))} strokeWidth={1} style={{ fill: 'none', stroke: `rgba(var(--line-rgb),${f === 1 ? 0.22 : 0.09})` }} />
      ))}
      {m.dims.map((d, i) => { const [x, y] = at(i, R); return <line key={d.id} x1={cx} y1={cy} x2={x} y2={y} strokeWidth={1} style={{ stroke: 'rgba(var(--line-rgb),.09)' }} />; })}
      <path d={path(radii)} strokeWidth={2} strokeLinejoin="round" style={{ fill: 'color-mix(in oklch, var(--accent-fill) 20%, transparent)', stroke: 'var(--accent)', transition: `d .5s ${ease}` }} />
      {radii.map((r, i) => {
        const [x, y] = at(i, r);
        const weak = showWeak && m.dims[i].id === m.weakest.id;
        return <circle key={i} cx={x} cy={y} r={weak ? 5 : 4} strokeWidth={weak ? 2.5 : 0} style={{ fill: weak ? 'var(--card-b)' : 'var(--accent)', stroke: 'var(--red)', transition: `cx .5s ${ease}, cy .5s ${ease}` }} />;
      })}
      {m.dims.map((d, i) => {
        const [x, y] = at(i, R + 22);
        const anchor = Math.abs(x - cx) < 8 ? 'middle' : x > cx ? 'start' : 'end';
        const lift = y < cy - R ? -10 : y > cy + R / 2 ? 8 : 0;
        const pct = pctOf(d.score);
        const weak = showWeak && d.id === m.weakest.id;
        return (
          <text key={d.id} x={x} y={y + lift} textAnchor={anchor}>
            <tspan x={x} dy="-.1em" style={{ fontSize: '13px', fill: weak ? 'var(--ink)' : 'var(--ink3)', fontWeight: weak ? 600 : 400 }}>{d.name}</tspan>
            <tspan x={x} dy="1.25em" style={{ fontFamily: MONO, fontSize: '12px', fill: d.answered ? TONE[toneFor(pct)] : 'var(--dim)' }}>{pct}%</tspan>
          </text>
        );
      })}
    </svg>
  );
}

/** The guide's journey as a 0-100 track, cut where stageFor cuts it, with you marked on it. */
function JourneyTrack({ pct, idx, tone }: { pct: number; idx: number; tone: Tone }) {
  const segs = JOURNEY.map((s, i) => ({ ...s, to: JOURNEY[i + 1]?.from ?? 100, tone: STAGE_TONE[i] }));
  return (
    <div>
      <div style={{ position: 'relative', display: 'flex', gap: '3px', height: '8px' }}>
        {segs.map((s, i) => (
          <span key={s.n} style={{ flex: `${s.to - s.from} 1 0`, borderRadius: '999px', background: i === idx ? TONE[s.tone] : `color-mix(in oklch, ${TONE[s.tone]} 22%, transparent)`, transition: 'background .3s' }} />
        ))}
        <span aria-hidden style={{ position: 'absolute', top: '50%', left: `${Math.min(100, Math.max(0, pct))}%`, width: '16px', height: '16px', boxSizing: 'border-box', borderRadius: '50%', transform: 'translate(-50%,-50%)', background: 'var(--card-b)', border: `3px solid ${TONE[tone]}`, transition: `left .5s ${ease}, border-color .3s` }} />
      </div>
      <div style={{ display: 'flex', gap: '3px', marginTop: '12px' }}>
        {segs.map((s, i) => (
          <span key={s.n} style={{ flex: `${s.to - s.from} 1 0`, minWidth: 0 }}>
            <span style={{ display: 'block', fontFamily: MONO, fontSize: '11px', letterSpacing: '.08em', textTransform: 'uppercase', color: i === idx ? 'var(--ink)' : 'var(--mute)', fontWeight: i === idx ? 600 : 400 }}>{s.n}</span>
            <span style={{ display: 'block', marginTop: '3px', fontFamily: MONO, fontSize: '10.5px', color: 'var(--dim)' }}>{s.from}-{s.to === 100 ? 100 : s.to - 1}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** The four answers, in the self-assessment's style: four across, or two by two when narrow. */
function ScalePicker({ value, onPick, label }: { value: number | undefined; onPick: (i: number) => void; label: string }) {
  const option = (i: number) => {
    const on = value === i;
    const base: React.CSSProperties = { minWidth: 0, padding: '10px 6px', border: 0, borderRadius: '6px', fontSize: '14px', whiteSpace: 'nowrap', transition: 'background .15s' };
    return on ? (
      <button key={i} type="button" role="radio" aria-checked="true" onClick={() => onPick(i)} style={{ ...base, background: 'var(--accent-fill)', color: '#0e1014', fontWeight: 600 }}>{SCALE[i]}</button>
    ) : (
      <button key={i} type="button" role="radio" aria-checked="false" onClick={() => onPick(i)} className="h-chip" style={{ ...base, background: 'none', color: 'var(--ink3)' }}>{SCALE[i]}</button>
    );
  };
  return (
    <div role="radiogroup" aria-label={label} style={{ flex: '1 1 440px', minWidth: 0, maxWidth: '520px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,210px),1fr))', gap: '4px', padding: '4px', boxSizing: 'border-box', border: '1px solid rgba(var(--line-rgb),.1)', borderRadius: '9px', background: 'var(--bg)' }}>
      {[[0, 1], [2, 3]].map((pair) => (
        <div key={pair[0]} style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '4px' }}>{pair.map(option)}</div>
      ))}
    </div>
  );
}

/** One SP5 area: its name and blurb, a live score, then its three questions. */
function AreaCard({ d, i, answers, onPick }: { d: Maturity['dims'][number]; i: number; answers: Answers; onPick: (id: string, v: number) => void }) {
  const pct = pctOf(d.score);
  const tone: Tone = d.answered ? toneFor(pct) : 'mute';
  return (
    <section id={`area-${d.id}`} style={{ scrollMarginTop: '150px', minWidth: 0, border: `1px solid ${hair}`, borderRadius: '18px', background: 'var(--panel)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '14px 32px', padding: '20px 22px', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
        <div style={{ flex: '1 1 300px', minWidth: 0 }}>
          <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>{'0' + (i + 1)} · SP5 area</span>
          <span style={{ display: 'block', marginTop: '8px', fontSize: '22px', fontWeight: 600, letterSpacing: '-.02em' }}>{d.name}</span>
          <span style={{ display: 'block', marginTop: '4px', fontSize: '14.5px', lineHeight: 1.5, color: 'var(--mute)' }}>{d.blurb}</span>
        </div>
        <div style={{ flex: '0 1 240px', minWidth: '180px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px' }}>
            <span style={{ fontFamily: MONO, fontSize: '11px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mute)' }}>{d.answered} of {d.questions.length} answered</span>
            <span style={{ fontSize: '26px', fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1, color: TONE[tone], fontVariantNumeric: 'tabular-nums', transition: 'color .3s' }}>
              {pct}<span style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 400, color: 'var(--mute)' }}>%</span>
            </span>
          </div>
          <div style={{ height: '6px', marginTop: '10px', borderRadius: '999px', background: 'rgba(var(--line-rgb),.08)', overflow: 'hidden' }}>
            <span style={{ display: 'block', height: '100%', width: `${pct}%`, borderRadius: '999px', background: TONE[tone], transition: `width .5s ${ease}, background .3s` }} />
          </div>
        </div>
      </div>
      {d.questions.map((q, j) => (
        <div key={q.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px 32px', padding: '18px 22px', borderTop: j ? '1px solid rgba(var(--line-rgb),.07)' : 0 }}>
          <div style={{ flex: '1 1 320px', minWidth: 0 }}>
            <span style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
              <span>{String(FIRST_NO[i] + j).padStart(2, '0')}</span>
              <Link href={hrefFor(q.href)} className="h-text-accent" style={{ color: 'var(--dim)' }}>in the guide →</Link>
            </span>
            <span style={{ display: 'block', marginTop: '6px', fontSize: '16.5px', lineHeight: 1.5, color: 'var(--ink)', textWrap: 'pretty' }}>{q.text}</span>
          </div>
          <ScalePicker value={answers[q.id]} onPick={(v) => onPick(q.id, v)} label={q.text} />
        </div>
      ))}
    </section>
  );
}

function SectionHead({ kicker, title, children }: { kicker: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px 48px', marginBottom: '22px' }}>
      <div style={{ flex: '1 1 380px', minWidth: 0 }}>
        <Kicker tone="accent">{kicker}</Kicker>
        <h2 style={{ margin: '12px 0 0', fontSize: 'clamp(28px,3.2vw,40px)', fontWeight: 500, letterSpacing: '-.03em', lineHeight: 1.05, textWrap: 'balance' }}>{title}</h2>
      </div>
      {children && <div style={{ flex: '1 1 340px', minWidth: 0, maxWidth: '600px' }}>{children}</div>}
    </div>
  );
}

export default function Maturity() {
  const [answers, setAnswers] = useState<Answers>({});
  const m = useMemo(() => assessMaturity(answers), [answers]);
  const stage = stageFor(m.overallPct);
  const md = maturityMarkdown(m, answers, stage);
  const idx = stageIndex(stage.name);
  const started = m.answered > 0;
  const tone: Tone = started ? STAGE_TONE[idx] : 'mute';
  const progress = m.done ? 'All fifteen answered' : `${m.answered} of ${m.total} answered`;
  const pick = (id: string, v: number) => setAnswers((a) => ({ ...a, [id]: v }));

  return (
    <ToolScreen
      notOfficial
      no="02" name="Operations Maturity"
      title="How mature are your operations?"
      lede="Fifteen questions across the guide's five SP5 areas, from complaint-based to SLA-based operations."
      aside={
        <Instrument>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
            <Kicker>Where you stand</Kicker>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)', whiteSpace: 'nowrap' }}>{progress}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '18px' }}>
            <span style={{ fontSize: 'clamp(64px,8vw,104px)', fontWeight: 500, letterSpacing: '-.05em', lineHeight: 0.9, color: TONE[tone], fontVariantNumeric: 'tabular-nums', transition: 'color .3s' }}>{m.overallPct}</span>
            <span style={{ fontFamily: MONO, fontSize: '15px', color: 'var(--mute)' }}>%</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginTop: '14px', fontSize: '20px', fontWeight: 500, letterSpacing: '-.01em' }}>
            <span style={{ width: '10px', height: '10px', flex: 'none', borderRadius: '2px', background: TONE[tone], transition: 'background .3s' }} />
            {stage.name} operations
          </div>
          <div style={{ marginTop: '6px', fontSize: '14px', color: 'var(--mute)' }}>
            {started ? 'The mean of the five SP5 areas, on the guide’s journey below.' : 'Answer below and the radar fills in as you go.'}
          </div>
          <div style={{ marginTop: '18px' }}><AreaRadar m={m} /></div>
          <div style={{ marginTop: '22px', paddingTop: '18px', borderTop: '1px solid rgba(var(--line-rgb),.08)' }}>
            <JourneyTrack pct={m.overallPct} idx={started ? idx : -1} tone={tone} />
          </div>
        </Instrument>
      }
    >
      <SectionHead kicker="Fifteen questions" title="Five areas, three questions each.">
        <Note>
          Answer for how you run the platform today. Leave out how you plan to run it. Each answer scores 0 to 3: an area scores the mean of its answers, and the overall is the mean of the five areas, so an area left blank counts as zero.
        </Note>
      </SectionHead>

      <Stack>
        {/* The live reading, kept in view while you answer. */}
        <div style={{ position: 'sticky', top: '81px', zIndex: 5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 18px', padding: '12px 16px', border: `1px solid ${hair}`, borderRadius: '14px', background: 'rgba(var(--bg-rgb),.86)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' }}>
          <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)', whiteSpace: 'nowrap' }}>
            Answered <span style={{ color: 'var(--ink)' }}>{m.answered}</span> of {m.total}
          </span>
          <span role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={m.total} aria-valuenow={m.answered} style={{ flex: '1 1 140px', height: '4px', borderRadius: '999px', background: 'rgba(var(--line-rgb),.1)', overflow: 'hidden' }}>
            <span style={{ display: 'block', height: '100%', width: `${(m.answered / m.total) * 100}%`, background: 'var(--accent-fill)', transition: `width .4s ${ease}` }} />
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: TONE[tone], transition: 'background .3s' }} />
            <span style={{ color: TONE[tone], transition: 'color .3s' }}>{m.overallPct}%</span> · {stage.name}
          </span>
        </div>
        {m.dims.map((d, i) => <AreaCard key={d.id} d={d} i={i} answers={answers} onPick={pick} />)}
      </Stack>

      <div style={{ marginTop: 'clamp(48px,6vw,80px)' }}>
        <SectionHead kicker="What to do next" title={started ? <>Start with {m.weakest.name}.</> : 'Answer a question to begin.'}>
          <Note>Your weakest area is the place to start reading. Copy the assessment, save it as a PDF, or take it to iO to plan the next step.</Note>
        </SectionHead>
        <Columns min={420}>
          <Panel title="Where you stand" note={`${m.answered} of ${m.total} answered`}>
            <Verdict tone={tone} title={<>{stage.name} operations · {m.overallPct}%</>}>{sentence(stage.desc)}</Verdict>
            <div style={{ marginTop: '14px' }}>
              {m.dims.map((d) => {
                const pct = pctOf(d.score);
                const t: Tone = d.answered ? toneFor(pct) : 'mute';
                const weak = started && d.id === m.weakest.id;
                return (
                  <button key={d.id} type="button" onClick={() => jump(d.id)} className="h-row" style={{ display: 'block', width: '100%', padding: '12px 4px', border: 0, borderBottom: '1px solid rgba(var(--line-rgb),.07)', background: 'none', textAlign: 'left' }}>
                    <span style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px' }}>
                      <span style={{ fontSize: '15px', color: 'var(--ink)' }}>
                        {d.name}
                        {weak && <span style={{ marginLeft: '10px', fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--red)' }}>weakest</span>}
                      </span>
                      <span style={{ fontFamily: MONO, fontSize: '13px', color: TONE[t], fontVariantNumeric: 'tabular-nums' }}>{pct}%</span>
                    </span>
                    <span style={{ display: 'block', height: '6px', marginTop: '8px', borderRadius: '999px', background: 'rgba(var(--line-rgb),.08)', overflow: 'hidden' }}>
                      <span style={{ display: 'block', height: '100%', width: `${pct}%`, borderRadius: '999px', background: TONE[t], transition: `width .5s ${ease}, background .3s` }} />
                    </span>
                  </button>
                );
              })}
            </div>
            <Note style={{ marginTop: '12px', fontSize: '13px' }}>Select an area to revisit its questions.</Note>
          </Panel>

          <Stack>
            {started && (
              <Link href={hrefFor(m.weakest.href)} className="h-tint10" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 16px', padding: '22px', border: '1px solid color-mix(in oklch, var(--accent-fill) 40%, transparent)', borderRadius: '14px', background: 'color-mix(in oklch, var(--accent-fill) 6%, transparent)', color: 'var(--ink)' }}>
                <span style={{ flex: '1 1 260px', minWidth: 0 }}>
                  <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>Read next: {m.weakest.name}</span>
                  <span style={{ display: 'block', marginTop: '6px', fontSize: '19px', fontWeight: 500 }}>{readNextLabel(m.weakest.name).replace(/\s*→$/, '')}</span>
                  <span style={{ display: 'block', marginTop: '6px', fontSize: '14.5px', color: 'var(--mute)' }}>Your weakest area, at {pctOf(m.weakest.score)}%. Start there in the guide.</span>
                </span>
                <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent)', whiteSpace: 'nowrap' }}>Open the chapter →</span>
              </Link>
            )}
            <Actions>
              <CopyButton primary text={md} label="Copy my assessment" />
              {started && <PdfButton get={() => maturityReport(m, stage)} label="Download PDF" />}
              <AskIoButton seed={maturitySeed(m, stage)} label="Plan the next step with iO" />
            </Actions>
            <Panel title="In the guide" note="the maturity model">
              <Note>
                The guide defines no named maturity levels. Its Maturity Model scores you across the five SP5 areas, and its progression is the journey from complaint-based to KPI-based to SLA-based operations. Every question here is drawn from what the text prescribes.
              </Note>
              <div style={{ marginTop: '16px' }}><Cites links={READS} label="Open the chapter" /></div>
            </Panel>
          </Stack>
        </Columns>
      </div>
    </ToolScreen>
  );
}
