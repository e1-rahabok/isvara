// Operations Maturity: the data, scoring and documents behind /tools/maturity. Kept apart from the
// layout (user-interface/tools) and free of React, so the maths can be reused (an MCP tool, a test)
// without dragging the UI along.
//
// The guide's own maturity framing, used faithfully: score yourself across the five SP5 areas
// (Policy, People, Process, Pillar, Platform - part-1, "Maturity Model") and read the result on the
// journey it describes: complaint-based -> KPI/insight-based -> SLA-based operations ("KPIs as a
// Stepping Stone"). The guide does not define named maturity levels; the stages below are that
// progression, and every question is drawn from what the text actually prescribes.

import { esc, radarSvgString } from '@/site-logic/calculators/format';
import { NOT_OFFICIAL } from '@/site-logic/common/notOfficial';

export type Q = { id: string; text: string; href: string };
export type Dimension = { id: string; name: string; blurb: string; href: string; questions: Q[] };
/** answer per question id: 0..3 (index into SCALE), undefined = unanswered */
export type Answers = Record<string, number>;

export const SCALE = ['Not yet', 'Starting', 'Established', 'Leading'];

export const DIMENSIONS: Dimension[] = [
  {
    id: 'policy',
    name: 'Policy',
    blurb: 'Is your policy outdated? Have you defined good?',
    href: '/read/part-1/your-private-cloud#maturity-model',
    questions: [
      { id: 'p1', text: 'We have written SLAs per class of service, with financial remedy, that tenants can hold us to', href: '/read/part-1/service-level-agreement#service-level-agreement' },
      { id: 'p2', text: 'Performance thresholds are defined per VM (the four indicators), one shared benchmark across classes', href: '/read/exec-summary/service-level-agreements#performance-sla' },
      { id: 'p3', text: 'Classes of service differ by price, overcommit and nines; the threshold is the same for all', href: '/read/part-1/service-level-agreement#class-of-service' },
    ],
  },
  {
    id: 'people',
    name: 'People',
    blurb: 'How skilful is the team vs the need, and how is it organised?',
    href: '/read/part-1/sp5-framework-people#sp5-framework-people',
    questions: [
      { id: 'pe1', text: 'Level 1 (NOC) and Level 2 (platform specialists) are distinct roles with distinct duties', href: '/read/part-1/sp5-framework-people#sp5-framework-people' },
      { id: 'pe2', text: 'Level 2 works to prevent alerts as well as respond to them: insight over alerts', href: '/read/part-2/proactive-operations#proactive-operations' },
      { id: 'pe3', text: 'An operations manager owns the SLA conversation with tenants', href: '/read/part-1/sp5-framework-people#sp5-framework-people' },
    ],
  },
  {
    id: 'process',
    name: 'Process',
    blurb: 'How effective are the key processes?',
    href: '/read/part-1/your-private-cloud#maturity-model',
    questions: [
      { id: 'pr1', text: 'A daily health check runs every morning with the goal of preventing the day’s alerts', href: '/read/part-2/proactive-operations#proactive-operations' },
      { id: 'pr2', text: 'Alerts are guard rails; operations start elsewhere, and alerts are rapid, real and rare', href: '/read/part-2/proactive-operations#alert' },
      { id: 'pr3', text: 'Operations are driven by measured SLIs, and user complaints do not drive them', href: '/read/part-1/your-private-cloud#complaint-based-operations' },
    ],
  },
  {
    id: 'pillar',
    name: 'Pillar',
    blurb: 'How mature is each pillar: availability, performance, capacity, compliance, cost?',
    href: '/read/part-1/sp5-framework-pillars#sp5-framework-pillars',
    questions: [
      { id: 'pi1', text: 'Performance is quantified as a KPI (0-100), tracked at 20-second granularity and never argued from anecdote', href: '/read/exec-summary/operations-management#key-performance-indicators' },
      { id: 'pi2', text: 'Availability is measured per VM (operational vs actual), with exclusions agreed in writing', href: '/read/part-1/service-level-agreement#the-4-slas-of-iaas' },
      { id: 'pi3', text: 'Capacity decisions use measured demand and time remaining, with no gut feel', href: '/read/part-2/capacity#capacity' },
    ],
  },
  {
    id: 'platform',
    name: 'Platform',
    blurb: 'The technology under the workloads, and the tools the team operates with.',
    href: '/read/part-1/your-private-cloud#maturity-model',
    questions: [
      { id: 'pl1', text: 'VCF Operations dashboards are purpose-built per persona (NOC, platform, leadership) and none is generic', href: '/read/part-2/role-based-contents#role-based-contents' },
      { id: 'pl2', text: 'The 20-second peak metrics are in use, so short bursts are not missed', href: '/read/part-3/consumer-objects#performance-guest-os--vm' },
      { id: 'pl3', text: 'KPIs and SLIs are implemented as super metrics, computed by the platform without hand calculation', href: '/read/part-4/part-4' },
    ],
  },
];

export type Stage = { name: string; desc: string; color: string };

// The guide's progression: Complaint -> KPI -> SLA (part-1, "KPIs as a Stepping Stone").
export function stageFor(pct: number): Stage {
  if (pct < 45)
    return { name: 'Complaint-based', desc: 'metrics based on user complaints; alert-driven, reactive and firefighting. The first step out is a KPI: one common policy for all.', color: 'var(--alert)' };
  if (pct < 75)
    return { name: 'KPI-based', desc: 'insight-based with SOPs and one common policy - the guide’s stepping stone. The next step is the SLA: classes of service in a business contract.', color: 'var(--warn)' };
  return { name: 'SLA-based', desc: 'measured, class-of-service operations in a business contract. Maturity now means refining: proactive and automated over reactive and manual.', color: 'var(--signal)' };
}

/** The journey strip: the three stages, each with the overall % it starts at (stageFor's cut-offs). */
export const JOURNEY = [
  { n: 'Complaint', c: 'var(--alert)', from: 0 },
  { n: 'KPI', c: 'var(--warn)', from: 45 },
  { n: 'SLA', c: 'var(--signal)', from: 75 },
];

/** Score the answers: per area, the mean of its answered questions (0..1); overall, the mean of the
 *  five areas (an area with no answers counts as 0); the weakest area is the lowest-scoring one. */
export function assessMaturity(answers: Answers) {
  const dims = DIMENSIONS.map((d) => {
    const vals = d.questions.map((q) => answers[q.id]).filter((v): v is number => v !== undefined);
    const score = vals.length ? vals.reduce((a, b) => a + b, 0) / (vals.length * 3) : 0;
    return { ...d, score, answered: vals.length };
  });
  const answered = dims.reduce((a, d) => a + d.answered, 0);
  const total = DIMENSIONS.reduce((a, d) => a + d.questions.length, 0);
  const overall = dims.reduce((a, d) => a + d.score, 0) / dims.length;
  const weakest = [...dims].sort((a, b) => a.score - b.score)[0];
  return { dims, answered, total, overallPct: Math.round(overall * 100), weakest, done: answered === total };
}
export type Maturity = ReturnType<typeof assessMaturity>;

/** The "Read next" link text for the weakest area. */
export const readNextLabel = (name: string) =>
  name === 'Policy' ? 'The Maturity Model and the SLA chapter →' :
  name === 'People' ? 'SP5 Framework: People →' :
  name === 'Process' ? 'Proactive Operations →' :
  name === 'Pillar' ? 'The Pillars of operations management →' :
  'The Maturity Model →';

/** The chapters behind the framing. */
export const READS = [
  { label: 'The Maturity Model: score yourself across the five areas', href: '/read/part-1/your-private-cloud#maturity-model' },
  { label: 'SP5 Framework: Policy, Pillars, Process, People, Platform', href: '/read/part-1/sp5-framework#sp5-framework' },
  { label: 'KPIs as a stepping stone: Complaint to KPI to SLA', href: '/read/part-1/performance-management#kpis-as-a-stepping-stone' },
];

/** The copy-as-Markdown self assessment. */
export function maturityMarkdown(m: Maturity, answers: Answers, stage: Stage): string {
  const L: string[] = ['# Private-cloud operations maturity - self assessment', ''];
  L.push(`Overall: ${m.overallPct}% -> ${stage.name} operations (the guide's Complaint -> KPI -> SLA journey)`, '');
  for (const d of m.dims) {
    L.push(`## ${d.name} - ${Math.round(d.score * 100)}%`);
    for (const q of d.questions) {
      const a = answers[q.id];
      L.push(`- [${a !== undefined ? SCALE[a] : 'unanswered'}] ${q.text}`);
    }
    L.push('');
  }
  L.push(`Weakest area: ${m.weakest.name}. Read: https://isvara.io${m.weakest.href}`);
  L.push('', 'Assessed with the Isvara Maturity Assessment: https://isvara.io/tools/maturity', NOT_OFFICIAL);
  return L.join('\n');
}

export function maturityReportHtml(
  dims: { name: string; score: number }[],
  overallPct: number,
  stage: { name: string; desc: string },
  weakest: { name: string; href: string },
): string {
  const svg = radarSvgString(dims.map((d) => d.name), dims.map((d) => d.score));
  const rows = dims.map((d) => `<tr><td><strong>${esc(d.name)}</strong></td><td>${Math.round(d.score * 100)}%</td></tr>`).join('');
  return (
    `<h1>Operations maturity assessment</h1>` +
    `<p><span class="chip">${esc(stage.name)} operations &middot; ${overallPct}%</span></p>` +
    `<div style="text-align:center;margin:14px 0">${svg}</div>` +
    `<h2>By SP5 area</h2><table><thead><tr><th>Area</th><th>Score</th></tr></thead><tbody>${rows}</tbody></table>` +
    `<h2>Where you stand</h2><p>${esc(stage.desc)}</p>` +
    `<h2>Read next</h2><p>Your weakest area is <strong>${esc(weakest.name)}</strong>. Start there in the guide: isvara.io${esc(weakest.href)}</p>`
  );
}

/** The PDF report, built at click time from the current answers. */
export const maturityReport = (m: Maturity, stage: Stage) => ({
  title: 'Operations Maturity Assessment',
  subtitle: 'Operations maturity self-assessment',
  html: maturityReportHtml(m.dims, m.overallPct, stage, m.weakest),
  note: NOT_OFFICIAL,
});

/** The question handed to iO from either layout. */
export const maturitySeed = (m: Maturity, stage: Stage) =>
  `My operations maturity self-assessment: overall ${m.overallPct}% (${stage.name}); per SP5 area: ${m.dims.map((d) => `${d.name} ${Math.round(d.score * 100)}%`).join(', ')}. Weakest is ${m.weakest.name}. What should we tackle first, per the guide?`;
