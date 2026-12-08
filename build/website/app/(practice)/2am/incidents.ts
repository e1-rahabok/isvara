// The 2am incident bank, ported verbatim from the Claude Design prototype ("2am v2.dc.html").
// Ten fictional incidents told against the Commons reference estate; each night's run is three of
// them, seeded from the UTC day so everyone plays the same board. The words are in wording/2am.md; this file
// holds the structure: the counters' classes, which choice is right, the par and the clock.
// A debrief is short Markdown in the wording file, turned here into the trusted HTML the game's debrief reads
// (limited to <h3>, <p>, <b> and <span class="cite">); never interpolate user input into it.

import type { Wording } from '@/site-logic/wording/WordingProvider';

export type CounterClass = 'culprit' | 'support' | 'noise';
export type Counter = { id: string; l: string; v: string; cls: CounterClass; n: string };
export type Opt = { t: string; s: string; ok: boolean };
export type Incident = {
  no: number;
  hard?: boolean;
  chapter: string;
  em: string;
  eyebrow: string;
  h1: string;
  lede: string;
  sev: string;
  code: string;
  time: string;
  body: string;
  meta: string;
  chips: string[];
  counters: Counter[];
  dx: Opt[];
  act: Opt[];
  par: number;
  parline: string;
  hint: string;
  esc: string[];
  io: string[];
  debrief: string;
};


/** The incident clock of each incident, in the order of the bank. The game draws three by this time. */
export const INCIDENT_TIMES: readonly string[] = ['02:07', '02:44', '03:12', '01:41', '02:21', '02:58', '03:26', '03:47', '01:52', '02:33'];

/** A debrief of the wording file (a heading and a Markdown body) as the trusted HTML the debrief reads. */
export function debriefHtml(heading: string, md: string): string {
  const body = md
    .split(/\n\n+/)
    .map((block) => {
      const lines = block.split('\n');
      if (lines.every((l) => l.startsWith('- '))) return lines.map((l) => '<span class="cite">' + l.slice(2) + '</span>').join('');
      return '<p>' + block.replace(/\n/g, ' ').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') + '</p>';
    })
    .join('');
  return '<h3>' + heading + '</h3>' + body;
}

export function incidents(wording: Wording): Incident[] {
  return [
    {
      no: 1,
      chapter: wording('2am', 'incident-01-chapter'),
      em: wording('2am', 'incident-01-em'),
      eyebrow: wording('2am', 'incident-01-eyebrow'),
      h1: wording('2am', 'incident-01-h1'),
      lede: wording('2am', 'incident-01-lede'),
      sev: wording('2am', 'incident-01-sev'),
      code: wording('2am', 'incident-01-code'),
      time: INCIDENT_TIMES[0],
      body: wording('2am', 'incident-01-body'),
      meta: wording('2am', 'incident-01-meta'),
      chips: [wording('2am', 'incident-01-chip-1'), wording('2am', 'incident-01-chip-2'), wording('2am', 'incident-01-chip-3'), wording('2am', 'incident-01-chip-4')],
      counters: [
        { id: 'usage', l: wording('2am', 'incident-01-counter-usage-label'), v: wording('2am', 'incident-01-counter-usage-value'), cls: 'noise', n: wording('2am', 'incident-01-counter-usage-note') },
        { id: 'ready', l: wording('2am', 'incident-01-counter-ready-label'), v: wording('2am', 'incident-01-counter-ready-value'), cls: 'culprit', n: wording('2am', 'incident-01-counter-ready-note') },
        { id: 'balloon', l: wording('2am', 'incident-01-counter-balloon-label'), v: wording('2am', 'incident-01-counter-balloon-value'), cls: 'noise', n: wording('2am', 'incident-01-counter-balloon-note') },
        { id: 'disk', l: wording('2am', 'incident-01-counter-disk-label'), v: wording('2am', 'incident-01-counter-disk-value'), cls: 'noise', n: wording('2am', 'incident-01-counter-disk-note') },
        { id: 'net', l: wording('2am', 'incident-01-counter-net-label'), v: wording('2am', 'incident-01-counter-net-value'), cls: 'noise', n: wording('2am', 'incident-01-counter-net-note') },
        { id: 'maint', l: wording('2am', 'incident-01-counter-maint-label'), v: wording('2am', 'incident-01-counter-maint-value'), cls: 'support', n: wording('2am', 'incident-01-counter-maint-note') },
        { id: 'drs', l: wording('2am', 'incident-01-counter-drs-label'), v: wording('2am', 'incident-01-counter-drs-value'), cls: 'support', n: wording('2am', 'incident-01-counter-drs-note') },
        { id: 'snap', l: wording('2am', 'incident-01-counter-snap-label'), v: wording('2am', 'incident-01-counter-snap-value'), cls: 'noise', n: wording('2am', 'incident-01-counter-snap-note') },
      ],
      dx: [
        { t: wording('2am', 'incident-01-diagnosis-1-title'), s: wording('2am', 'incident-01-diagnosis-1-detail'), ok: true },
        { t: wording('2am', 'incident-01-diagnosis-2-title'), s: wording('2am', 'incident-01-diagnosis-2-detail'), ok: false },
        { t: wording('2am', 'incident-01-diagnosis-3-title'), s: wording('2am', 'incident-01-diagnosis-3-detail'), ok: false },
        { t: wording('2am', 'incident-01-diagnosis-4-title'), s: wording('2am', 'incident-01-diagnosis-4-detail'), ok: false },
      ],
      act: [
        { t: wording('2am', 'incident-01-action-1-title'), s: wording('2am', 'incident-01-action-1-detail'), ok: true },
        { t: wording('2am', 'incident-01-action-2-title'), s: wording('2am', 'incident-01-action-2-detail'), ok: false },
        { t: wording('2am', 'incident-01-action-3-title'), s: wording('2am', 'incident-01-action-3-detail'), ok: false },
        { t: wording('2am', 'incident-01-action-4-title'), s: wording('2am', 'incident-01-action-4-detail'), ok: false },
      ],
      par: 2,
      parline: wording('2am', 'incident-01-parline'),
      hint: wording('2am', 'incident-01-hint'),
      esc: [wording('2am', 'incident-01-alert-1'), wording('2am', 'incident-01-alert-2')],
      io: [
        wording('2am', 'incident-01-log-1'),
        wording('2am', 'incident-01-log-2'),
        '',
        wording('2am', 'incident-01-log-4'),
        wording('2am', 'incident-01-log-5'),
      ],
      debrief: debriefHtml(wording('2am', 'incident-01-debrief-heading'), wording('2am', 'incident-01-debrief')),
    },
    {
      no: 2,
      chapter: wording('2am', 'incident-02-chapter'),
      em: wording('2am', 'incident-02-em'),
      eyebrow: wording('2am', 'incident-02-eyebrow'),
      h1: wording('2am', 'incident-02-h1'),
      lede: wording('2am', 'incident-02-lede'),
      sev: wording('2am', 'incident-02-sev'),
      code: wording('2am', 'incident-02-code'),
      time: INCIDENT_TIMES[1],
      body: wording('2am', 'incident-02-body'),
      meta: wording('2am', 'incident-02-meta'),
      chips: [wording('2am', 'incident-02-chip-1'), wording('2am', 'incident-02-chip-2'), wording('2am', 'incident-02-chip-3'), wording('2am', 'incident-02-chip-4')],
      counters: [
        { id: 'ready2', l: wording('2am', 'incident-02-counter-ready2-label'), v: wording('2am', 'incident-02-counter-ready2-value'), cls: 'noise', n: wording('2am', 'incident-02-counter-ready2-note') },
        { id: 'usage2', l: wording('2am', 'incident-02-counter-usage2-label'), v: wording('2am', 'incident-02-counter-usage2-value'), cls: 'noise', n: wording('2am', 'incident-02-counter-usage2-note') },
        { id: 'disk2', l: wording('2am', 'incident-02-counter-disk2-label'), v: wording('2am', 'incident-02-counter-disk2-value'), cls: 'culprit', n: wording('2am', 'incident-02-counter-disk2-note') },
        { id: 'qd2', l: wording('2am', 'incident-02-counter-qd2-label'), v: wording('2am', 'incident-02-counter-qd2-value'), cls: 'support', n: wording('2am', 'incident-02-counter-qd2-note') },
        { id: 'balloon2', l: wording('2am', 'incident-02-counter-balloon2-label'), v: wording('2am', 'incident-02-counter-balloon2-value'), cls: 'noise', n: wording('2am', 'incident-02-counter-balloon2-note') },
        { id: 'backup2', l: wording('2am', 'incident-02-counter-backup2-label'), v: wording('2am', 'incident-02-counter-backup2-value'), cls: 'support', n: wording('2am', 'incident-02-counter-backup2-note') },
        { id: 'batch2', l: wording('2am', 'incident-02-counter-batch2-label'), v: wording('2am', 'incident-02-counter-batch2-value'), cls: 'support', n: wording('2am', 'incident-02-counter-batch2-note') },
        { id: 'net2', l: wording('2am', 'incident-02-counter-net2-label'), v: wording('2am', 'incident-02-counter-net2-value'), cls: 'noise', n: wording('2am', 'incident-02-counter-net2-note') },
      ],
      dx: [
        { t: wording('2am', 'incident-02-diagnosis-1-title'), s: wording('2am', 'incident-02-diagnosis-1-detail'), ok: true },
        { t: wording('2am', 'incident-02-diagnosis-2-title'), s: wording('2am', 'incident-02-diagnosis-2-detail'), ok: false },
        { t: wording('2am', 'incident-02-diagnosis-3-title'), s: wording('2am', 'incident-02-diagnosis-3-detail'), ok: false },
        { t: wording('2am', 'incident-02-diagnosis-4-title'), s: wording('2am', 'incident-02-diagnosis-4-detail'), ok: false },
      ],
      act: [
        { t: wording('2am', 'incident-02-action-1-title'), s: wording('2am', 'incident-02-action-1-detail'), ok: true },
        { t: wording('2am', 'incident-02-action-2-title'), s: wording('2am', 'incident-02-action-2-detail'), ok: false },
        { t: wording('2am', 'incident-02-action-3-title'), s: wording('2am', 'incident-02-action-3-detail'), ok: false },
        { t: wording('2am', 'incident-02-action-4-title'), s: wording('2am', 'incident-02-action-4-detail'), ok: false },
      ],
      par: 2,
      parline: wording('2am', 'incident-02-parline'),
      hint: wording('2am', 'incident-02-hint'),
      esc: [wording('2am', 'incident-02-alert-1'), wording('2am', 'incident-02-alert-2')],
      io: [
        wording('2am', 'incident-02-log-1'),
        wording('2am', 'incident-02-log-2'),
        '',
        wording('2am', 'incident-02-log-4'),
        wording('2am', 'incident-02-log-5'),
      ],
      debrief: debriefHtml(wording('2am', 'incident-02-debrief-heading'), wording('2am', 'incident-02-debrief')),
    },
    {
      no: 3,
      hard: true,
      chapter: wording('2am', 'incident-03-chapter'),
      em: wording('2am', 'incident-03-em'),
      eyebrow: wording('2am', 'incident-03-eyebrow'),
      h1: wording('2am', 'incident-03-h1'),
      lede: wording('2am', 'incident-03-lede'),
      sev: wording('2am', 'incident-03-sev'),
      code: wording('2am', 'incident-03-code'),
      time: INCIDENT_TIMES[2],
      body: wording('2am', 'incident-03-body'),
      meta: wording('2am', 'incident-03-meta'),
      chips: [wording('2am', 'incident-03-chip-1'), wording('2am', 'incident-03-chip-2'), wording('2am', 'incident-03-chip-3'), wording('2am', 'incident-03-chip-4')],
      counters: [
        { id: 'ready3', l: wording('2am', 'incident-03-counter-ready3-label'), v: wording('2am', 'incident-03-counter-ready3-value'), cls: 'noise', n: wording('2am', 'incident-03-counter-ready3-note') },
        { id: 'memlat3', l: wording('2am', 'incident-03-counter-memlat3-label'), v: wording('2am', 'incident-03-counter-memlat3-value'), cls: 'noise', n: wording('2am', 'incident-03-counter-memlat3-note') },
        { id: 'disk3', l: wording('2am', 'incident-03-counter-disk3-label'), v: wording('2am', 'incident-03-counter-disk3-value'), cls: 'noise', n: wording('2am', 'incident-03-counter-disk3-note') },
        { id: 'net3', l: wording('2am', 'incident-03-counter-net3-label'), v: wording('2am', 'incident-03-counter-net3-value'), cls: 'noise', n: wording('2am', 'incident-03-counter-net3-note') },
        { id: 'guest3', l: wording('2am', 'incident-03-counter-guest3-label'), v: wording('2am', 'incident-03-counter-guest3-value'), cls: 'culprit', n: wording('2am', 'incident-03-counter-guest3-note') },
        { id: 'chg3', l: wording('2am', 'incident-03-counter-chg3-label'), v: wording('2am', 'incident-03-counter-chg3-value'), cls: 'support', n: wording('2am', 'incident-03-counter-chg3-note') },
        { id: 'host3', l: wording('2am', 'incident-03-counter-host3-label'), v: wording('2am', 'incident-03-counter-host3-value'), cls: 'noise', n: wording('2am', 'incident-03-counter-host3-note') },
        { id: 'vmo3', l: wording('2am', 'incident-03-counter-vmo3-label'), v: wording('2am', 'incident-03-counter-vmo3-value'), cls: 'noise', n: wording('2am', 'incident-03-counter-vmo3-note') },
      ],
      dx: [
        { t: wording('2am', 'incident-03-diagnosis-1-title'), s: wording('2am', 'incident-03-diagnosis-1-detail'), ok: true },
        { t: wording('2am', 'incident-03-diagnosis-2-title'), s: wording('2am', 'incident-03-diagnosis-2-detail'), ok: false },
        { t: wording('2am', 'incident-03-diagnosis-3-title'), s: wording('2am', 'incident-03-diagnosis-3-detail'), ok: false },
        { t: wording('2am', 'incident-03-diagnosis-4-title'), s: wording('2am', 'incident-03-diagnosis-4-detail'), ok: false },
      ],
      act: [
        { t: wording('2am', 'incident-03-action-1-title'), s: wording('2am', 'incident-03-action-1-detail'), ok: true },
        { t: wording('2am', 'incident-03-action-2-title'), s: wording('2am', 'incident-03-action-2-detail'), ok: false },
        { t: wording('2am', 'incident-03-action-3-title'), s: wording('2am', 'incident-03-action-3-detail'), ok: false },
        { t: wording('2am', 'incident-03-action-4-title'), s: wording('2am', 'incident-03-action-4-detail'), ok: false },
      ],
      par: 2,
      parline: wording('2am', 'incident-03-parline'),
      hint: wording('2am', 'incident-03-hint'),
      esc: [wording('2am', 'incident-03-alert-1'), wording('2am', 'incident-03-alert-2')],
      io: [
        wording('2am', 'incident-03-log-1'),
        wording('2am', 'incident-03-log-2'),
        '',
        wording('2am', 'incident-03-log-4'),
        wording('2am', 'incident-03-log-5'),
      ],
      debrief: debriefHtml(wording('2am', 'incident-03-debrief-heading'), wording('2am', 'incident-03-debrief')),
    },
    {
      no: 4,
      chapter: wording('2am', 'incident-04-chapter'),
      em: wording('2am', 'incident-04-em'),
      eyebrow: wording('2am', 'incident-04-eyebrow'),
      h1: wording('2am', 'incident-04-h1'),
      lede: wording('2am', 'incident-04-lede'),
      sev: wording('2am', 'incident-04-sev'),
      code: wording('2am', 'incident-04-code'),
      time: INCIDENT_TIMES[3],
      body: wording('2am', 'incident-04-body'),
      meta: wording('2am', 'incident-04-meta'),
      chips: [wording('2am', 'incident-04-chip-1'), wording('2am', 'incident-04-chip-2'), wording('2am', 'incident-04-chip-3'), wording('2am', 'incident-04-chip-4')],
      counters: [
        { id: 'hmem4', l: wording('2am', 'incident-04-counter-hmem4-label'), v: wording('2am', 'incident-04-counter-hmem4-value'), cls: 'noise', n: wording('2am', 'incident-04-counter-hmem4-note') },
        { id: 'bal4', l: wording('2am', 'incident-04-counter-bal4-label'), v: wording('2am', 'incident-04-counter-bal4-value'), cls: 'culprit', n: wording('2am', 'incident-04-counter-bal4-note') },
        { id: 'swap4', l: wording('2am', 'incident-04-counter-swap4-label'), v: wording('2am', 'incident-04-counter-swap4-value'), cls: 'support', n: wording('2am', 'incident-04-counter-swap4-note') },
        { id: 'ready4', l: wording('2am', 'incident-04-counter-ready4-label'), v: wording('2am', 'incident-04-counter-ready4-value'), cls: 'noise', n: wording('2am', 'incident-04-counter-ready4-note') },
        { id: 'disk4', l: wording('2am', 'incident-04-counter-disk4-label'), v: wording('2am', 'incident-04-counter-disk4-value'), cls: 'noise', n: wording('2am', 'incident-04-counter-disk4-note') },
        { id: 'chg4', l: wording('2am', 'incident-04-counter-chg4-label'), v: wording('2am', 'incident-04-counter-chg4-value'), cls: 'support', n: wording('2am', 'incident-04-counter-chg4-note') },
        { id: 'net4', l: wording('2am', 'incident-04-counter-net4-label'), v: wording('2am', 'incident-04-counter-net4-value'), cls: 'noise', n: wording('2am', 'incident-04-counter-net4-note') },
        { id: 'ha4', l: wording('2am', 'incident-04-counter-ha4-label'), v: wording('2am', 'incident-04-counter-ha4-value'), cls: 'noise', n: wording('2am', 'incident-04-counter-ha4-note') },
      ],
      dx: [
        { t: wording('2am', 'incident-04-diagnosis-1-title'), s: wording('2am', 'incident-04-diagnosis-1-detail'), ok: true },
        { t: wording('2am', 'incident-04-diagnosis-2-title'), s: wording('2am', 'incident-04-diagnosis-2-detail'), ok: false },
        { t: wording('2am', 'incident-04-diagnosis-3-title'), s: wording('2am', 'incident-04-diagnosis-3-detail'), ok: false },
        { t: wording('2am', 'incident-04-diagnosis-4-title'), s: wording('2am', 'incident-04-diagnosis-4-detail'), ok: false },
      ],
      act: [
        { t: wording('2am', 'incident-04-action-1-title'), s: wording('2am', 'incident-04-action-1-detail'), ok: true },
        { t: wording('2am', 'incident-04-action-2-title'), s: wording('2am', 'incident-04-action-2-detail'), ok: false },
        { t: wording('2am', 'incident-04-action-3-title'), s: wording('2am', 'incident-04-action-3-detail'), ok: false },
        { t: wording('2am', 'incident-04-action-4-title'), s: wording('2am', 'incident-04-action-4-detail'), ok: false },
      ],
      par: 2,
      parline: wording('2am', 'incident-04-parline'),
      hint: wording('2am', 'incident-04-hint'),
      esc: [wording('2am', 'incident-04-alert-1'), wording('2am', 'incident-04-alert-2')],
      io: [
        wording('2am', 'incident-04-log-1'),
        wording('2am', 'incident-04-log-2'),
        '',
        wording('2am', 'incident-04-log-4'),
        wording('2am', 'incident-04-log-5'),
      ],
      debrief: debriefHtml(wording('2am', 'incident-04-debrief-heading'), wording('2am', 'incident-04-debrief')),
    },
    {
      no: 5,
      chapter: wording('2am', 'incident-05-chapter'),
      em: wording('2am', 'incident-05-em'),
      eyebrow: wording('2am', 'incident-05-eyebrow'),
      h1: wording('2am', 'incident-05-h1'),
      lede: wording('2am', 'incident-05-lede'),
      sev: wording('2am', 'incident-05-sev'),
      code: wording('2am', 'incident-05-code'),
      time: INCIDENT_TIMES[4],
      body: wording('2am', 'incident-05-body'),
      meta: wording('2am', 'incident-05-meta'),
      chips: [wording('2am', 'incident-05-chip-1'), wording('2am', 'incident-05-chip-2'), wording('2am', 'incident-05-chip-3'), wording('2am', 'incident-05-chip-4')],
      counters: [
        { id: 'net5', l: wording('2am', 'incident-05-counter-net5-label'), v: wording('2am', 'incident-05-counter-net5-value'), cls: 'culprit', n: wording('2am', 'incident-05-counter-net5-note') },
        { id: 'link5', l: wording('2am', 'incident-05-counter-link5-label'), v: wording('2am', 'incident-05-counter-link5-value'), cls: 'support', n: wording('2am', 'incident-05-counter-link5-note') },
        { id: 'vmo5', l: wording('2am', 'incident-05-counter-vmo5-label'), v: wording('2am', 'incident-05-counter-vmo5-value'), cls: 'support', n: wording('2am', 'incident-05-counter-vmo5-note') },
        { id: 'ready5', l: wording('2am', 'incident-05-counter-ready5-label'), v: wording('2am', 'incident-05-counter-ready5-value'), cls: 'noise', n: wording('2am', 'incident-05-counter-ready5-note') },
        { id: 'usage5', l: wording('2am', 'incident-05-counter-usage5-label'), v: wording('2am', 'incident-05-counter-usage5-value'), cls: 'noise', n: wording('2am', 'incident-05-counter-usage5-note') },
        { id: 'disk5', l: wording('2am', 'incident-05-counter-disk5-label'), v: wording('2am', 'incident-05-counter-disk5-value'), cls: 'noise', n: wording('2am', 'incident-05-counter-disk5-note') },
        { id: 'bal5', l: wording('2am', 'incident-05-counter-bal5-label'), v: wording('2am', 'incident-05-counter-bal5-value'), cls: 'noise', n: wording('2am', 'incident-05-counter-bal5-note') },
        { id: 'chg5', l: wording('2am', 'incident-05-counter-chg5-label'), v: wording('2am', 'incident-05-counter-chg5-value'), cls: 'noise', n: wording('2am', 'incident-05-counter-chg5-note') },
      ],
      dx: [
        { t: wording('2am', 'incident-05-diagnosis-1-title'), s: wording('2am', 'incident-05-diagnosis-1-detail'), ok: true },
        { t: wording('2am', 'incident-05-diagnosis-2-title'), s: wording('2am', 'incident-05-diagnosis-2-detail'), ok: false },
        { t: wording('2am', 'incident-05-diagnosis-3-title'), s: wording('2am', 'incident-05-diagnosis-3-detail'), ok: false },
        { t: wording('2am', 'incident-05-diagnosis-4-title'), s: wording('2am', 'incident-05-diagnosis-4-detail'), ok: false },
      ],
      act: [
        { t: wording('2am', 'incident-05-action-1-title'), s: wording('2am', 'incident-05-action-1-detail'), ok: true },
        { t: wording('2am', 'incident-05-action-2-title'), s: wording('2am', 'incident-05-action-2-detail'), ok: false },
        { t: wording('2am', 'incident-05-action-3-title'), s: wording('2am', 'incident-05-action-3-detail'), ok: false },
        { t: wording('2am', 'incident-05-action-4-title'), s: wording('2am', 'incident-05-action-4-detail'), ok: false },
      ],
      par: 2,
      parline: wording('2am', 'incident-05-parline'),
      hint: wording('2am', 'incident-05-hint'),
      esc: [wording('2am', 'incident-05-alert-1'), wording('2am', 'incident-05-alert-2')],
      io: [
        wording('2am', 'incident-05-log-1'),
        wording('2am', 'incident-05-log-2'),
        '',
        wording('2am', 'incident-05-log-4'),
        wording('2am', 'incident-05-log-5'),
      ],
      debrief: debriefHtml(wording('2am', 'incident-05-debrief-heading'), wording('2am', 'incident-05-debrief')),
    },
    {
      no: 6,
      chapter: wording('2am', 'incident-06-chapter'),
      em: wording('2am', 'incident-06-em'),
      eyebrow: wording('2am', 'incident-06-eyebrow'),
      h1: wording('2am', 'incident-06-h1'),
      lede: wording('2am', 'incident-06-lede'),
      sev: wording('2am', 'incident-06-sev'),
      code: wording('2am', 'incident-06-code'),
      time: INCIDENT_TIMES[5],
      body: wording('2am', 'incident-06-body'),
      meta: wording('2am', 'incident-06-meta'),
      chips: [wording('2am', 'incident-06-chip-1'), wording('2am', 'incident-06-chip-2'), wording('2am', 'incident-06-chip-3'), wording('2am', 'incident-06-chip-4')],
      counters: [
        { id: 'snap6', l: wording('2am', 'incident-06-counter-snap6-label'), v: wording('2am', 'incident-06-counter-snap6-value'), cls: 'culprit', n: wording('2am', 'incident-06-counter-snap6-note') },
        { id: 'grow6', l: wording('2am', 'incident-06-counter-grow6-label'), v: wording('2am', 'incident-06-counter-grow6-value'), cls: 'support', n: wording('2am', 'incident-06-counter-grow6-note') },
        { id: 'bak6', l: wording('2am', 'incident-06-counter-bak6-label'), v: wording('2am', 'incident-06-counter-bak6-value'), cls: 'support', n: wording('2am', 'incident-06-counter-bak6-note') },
        { id: 'disk6', l: wording('2am', 'incident-06-counter-disk6-label'), v: wording('2am', 'incident-06-counter-disk6-value'), cls: 'noise', n: wording('2am', 'incident-06-counter-disk6-note') },
        { id: 'ready6', l: wording('2am', 'incident-06-counter-ready6-label'), v: wording('2am', 'incident-06-counter-ready6-value'), cls: 'noise', n: wording('2am', 'incident-06-counter-ready6-note') },
        { id: 'bal6', l: wording('2am', 'incident-06-counter-bal6-label'), v: wording('2am', 'incident-06-counter-bal6-value'), cls: 'noise', n: wording('2am', 'incident-06-counter-bal6-note') },
        { id: 'net6', l: wording('2am', 'incident-06-counter-net6-label'), v: wording('2am', 'incident-06-counter-net6-value'), cls: 'noise', n: wording('2am', 'incident-06-counter-net6-note') },
        { id: 'chg6', l: wording('2am', 'incident-06-counter-chg6-label'), v: wording('2am', 'incident-06-counter-chg6-value'), cls: 'noise', n: wording('2am', 'incident-06-counter-chg6-note') },
      ],
      dx: [
        { t: wording('2am', 'incident-06-diagnosis-1-title'), s: wording('2am', 'incident-06-diagnosis-1-detail'), ok: true },
        { t: wording('2am', 'incident-06-diagnosis-2-title'), s: wording('2am', 'incident-06-diagnosis-2-detail'), ok: false },
        { t: wording('2am', 'incident-06-diagnosis-3-title'), s: wording('2am', 'incident-06-diagnosis-3-detail'), ok: false },
        { t: wording('2am', 'incident-06-diagnosis-4-title'), s: wording('2am', 'incident-06-diagnosis-4-detail'), ok: false },
      ],
      act: [
        { t: wording('2am', 'incident-06-action-1-title'), s: wording('2am', 'incident-06-action-1-detail'), ok: true },
        { t: wording('2am', 'incident-06-action-2-title'), s: wording('2am', 'incident-06-action-2-detail'), ok: false },
        { t: wording('2am', 'incident-06-action-3-title'), s: wording('2am', 'incident-06-action-3-detail'), ok: false },
        { t: wording('2am', 'incident-06-action-4-title'), s: wording('2am', 'incident-06-action-4-detail'), ok: false },
      ],
      par: 2,
      parline: wording('2am', 'incident-06-parline'),
      hint: wording('2am', 'incident-06-hint'),
      esc: [wording('2am', 'incident-06-alert-1'), wording('2am', 'incident-06-alert-2')],
      io: [
        wording('2am', 'incident-06-log-1'),
        wording('2am', 'incident-06-log-2'),
        '',
        wording('2am', 'incident-06-log-4'),
        wording('2am', 'incident-06-log-5'),
      ],
      debrief: debriefHtml(wording('2am', 'incident-06-debrief-heading'), wording('2am', 'incident-06-debrief')),
    },
    {
      no: 7,
      hard: true,
      chapter: wording('2am', 'incident-07-chapter'),
      em: wording('2am', 'incident-07-em'),
      eyebrow: wording('2am', 'incident-07-eyebrow'),
      h1: wording('2am', 'incident-07-h1'),
      lede: wording('2am', 'incident-07-lede'),
      sev: wording('2am', 'incident-07-sev'),
      code: wording('2am', 'incident-07-code'),
      time: INCIDENT_TIMES[6],
      body: wording('2am', 'incident-07-body'),
      meta: wording('2am', 'incident-07-meta'),
      chips: [wording('2am', 'incident-07-chip-1'), wording('2am', 'incident-07-chip-2'), wording('2am', 'incident-07-chip-3'), wording('2am', 'incident-07-chip-4')],
      counters: [
        { id: 'rule7', l: wording('2am', 'incident-07-counter-rule7-label'), v: wording('2am', 'incident-07-counter-rule7-value'), cls: 'culprit', n: wording('2am', 'incident-07-counter-rule7-note') },
        { id: 'usage7', l: wording('2am', 'incident-07-counter-usage7-label'), v: wording('2am', 'incident-07-counter-usage7-value'), cls: 'support', n: wording('2am', 'incident-07-counter-usage7-note') },
        { id: 'ready7', l: wording('2am', 'incident-07-counter-ready7-label'), v: wording('2am', 'incident-07-counter-ready7-value'), cls: 'support', n: wording('2am', 'incident-07-counter-ready7-note') },
        { id: 'drs7', l: wording('2am', 'incident-07-counter-drs7-label'), v: wording('2am', 'incident-07-counter-drs7-value'), cls: 'noise', n: wording('2am', 'incident-07-counter-drs7-note') },
        { id: 'disk7', l: wording('2am', 'incident-07-counter-disk7-label'), v: wording('2am', 'incident-07-counter-disk7-value'), cls: 'noise', n: wording('2am', 'incident-07-counter-disk7-note') },
        { id: 'bal7', l: wording('2am', 'incident-07-counter-bal7-label'), v: wording('2am', 'incident-07-counter-bal7-value'), cls: 'noise', n: wording('2am', 'incident-07-counter-bal7-note') },
        { id: 'net7', l: wording('2am', 'incident-07-counter-net7-label'), v: wording('2am', 'incident-07-counter-net7-value'), cls: 'noise', n: wording('2am', 'incident-07-counter-net7-note') },
        { id: 'chg7', l: wording('2am', 'incident-07-counter-chg7-label'), v: wording('2am', 'incident-07-counter-chg7-value'), cls: 'noise', n: wording('2am', 'incident-07-counter-chg7-note') },
      ],
      dx: [
        { t: wording('2am', 'incident-07-diagnosis-1-title'), s: wording('2am', 'incident-07-diagnosis-1-detail'), ok: true },
        { t: wording('2am', 'incident-07-diagnosis-2-title'), s: wording('2am', 'incident-07-diagnosis-2-detail'), ok: false },
        { t: wording('2am', 'incident-07-diagnosis-3-title'), s: wording('2am', 'incident-07-diagnosis-3-detail'), ok: false },
        { t: wording('2am', 'incident-07-diagnosis-4-title'), s: wording('2am', 'incident-07-diagnosis-4-detail'), ok: false },
      ],
      act: [
        { t: wording('2am', 'incident-07-action-1-title'), s: wording('2am', 'incident-07-action-1-detail'), ok: true },
        { t: wording('2am', 'incident-07-action-2-title'), s: wording('2am', 'incident-07-action-2-detail'), ok: false },
        { t: wording('2am', 'incident-07-action-3-title'), s: wording('2am', 'incident-07-action-3-detail'), ok: false },
        { t: wording('2am', 'incident-07-action-4-title'), s: wording('2am', 'incident-07-action-4-detail'), ok: false },
      ],
      par: 2,
      parline: wording('2am', 'incident-07-parline'),
      hint: wording('2am', 'incident-07-hint'),
      esc: [wording('2am', 'incident-07-alert-1'), wording('2am', 'incident-07-alert-2')],
      io: [
        wording('2am', 'incident-07-log-1'),
        wording('2am', 'incident-07-log-2'),
        '',
        wording('2am', 'incident-07-log-4'),
        wording('2am', 'incident-07-log-5'),
      ],
      debrief: debriefHtml(wording('2am', 'incident-07-debrief-heading'), wording('2am', 'incident-07-debrief')),
    },
    {
      no: 8,
      hard: true,
      chapter: wording('2am', 'incident-08-chapter'),
      em: wording('2am', 'incident-08-em'),
      eyebrow: wording('2am', 'incident-08-eyebrow'),
      h1: wording('2am', 'incident-08-h1'),
      lede: wording('2am', 'incident-08-lede'),
      sev: wording('2am', 'incident-08-sev'),
      code: wording('2am', 'incident-08-code'),
      time: INCIDENT_TIMES[7],
      body: wording('2am', 'incident-08-body'),
      meta: wording('2am', 'incident-08-meta'),
      chips: [wording('2am', 'incident-08-chip-1'), wording('2am', 'incident-08-chip-2'), wording('2am', 'incident-08-chip-3'), wording('2am', 'incident-08-chip-4')],
      counters: [
        { id: 'sess8', l: wording('2am', 'incident-08-counter-sess8-label'), v: wording('2am', 'incident-08-counter-sess8-value'), cls: 'culprit', n: wording('2am', 'incident-08-counter-sess8-note') },
        { id: 'edge8', l: wording('2am', 'incident-08-counter-edge8-label'), v: wording('2am', 'incident-08-counter-edge8-value'), cls: 'support', n: wording('2am', 'incident-08-counter-edge8-note') },
        { id: 'vpn8', l: wording('2am', 'incident-08-counter-vpn8-label'), v: wording('2am', 'incident-08-counter-vpn8-value'), cls: 'support', n: wording('2am', 'incident-08-counter-vpn8-note') },
        { id: 'ready8', l: wording('2am', 'incident-08-counter-ready8-label'), v: wording('2am', 'incident-08-counter-ready8-value'), cls: 'noise', n: wording('2am', 'incident-08-counter-ready8-note') },
        { id: 'disk8', l: wording('2am', 'incident-08-counter-disk8-label'), v: wording('2am', 'incident-08-counter-disk8-value'), cls: 'noise', n: wording('2am', 'incident-08-counter-disk8-note') },
        { id: 'net8', l: wording('2am', 'incident-08-counter-net8-label'), v: wording('2am', 'incident-08-counter-net8-value'), cls: 'noise', n: wording('2am', 'incident-08-counter-net8-note') },
        { id: 'usage8', l: wording('2am', 'incident-08-counter-usage8-label'), v: wording('2am', 'incident-08-counter-usage8-value'), cls: 'noise', n: wording('2am', 'incident-08-counter-usage8-note') },
        { id: 'chg8', l: wording('2am', 'incident-08-counter-chg8-label'), v: wording('2am', 'incident-08-counter-chg8-value'), cls: 'noise', n: wording('2am', 'incident-08-counter-chg8-note') },
      ],
      dx: [
        { t: wording('2am', 'incident-08-diagnosis-1-title'), s: wording('2am', 'incident-08-diagnosis-1-detail'), ok: true },
        { t: wording('2am', 'incident-08-diagnosis-2-title'), s: wording('2am', 'incident-08-diagnosis-2-detail'), ok: false },
        { t: wording('2am', 'incident-08-diagnosis-3-title'), s: wording('2am', 'incident-08-diagnosis-3-detail'), ok: false },
        { t: wording('2am', 'incident-08-diagnosis-4-title'), s: wording('2am', 'incident-08-diagnosis-4-detail'), ok: false },
      ],
      act: [
        { t: wording('2am', 'incident-08-action-1-title'), s: wording('2am', 'incident-08-action-1-detail'), ok: true },
        { t: wording('2am', 'incident-08-action-2-title'), s: wording('2am', 'incident-08-action-2-detail'), ok: false },
        { t: wording('2am', 'incident-08-action-3-title'), s: wording('2am', 'incident-08-action-3-detail'), ok: false },
        { t: wording('2am', 'incident-08-action-4-title'), s: wording('2am', 'incident-08-action-4-detail'), ok: false },
      ],
      par: 2,
      parline: wording('2am', 'incident-08-parline'),
      hint: wording('2am', 'incident-08-hint'),
      esc: [wording('2am', 'incident-08-alert-1'), wording('2am', 'incident-08-alert-2')],
      io: [
        wording('2am', 'incident-08-log-1'),
        wording('2am', 'incident-08-log-2'),
        '',
        wording('2am', 'incident-08-log-4'),
        wording('2am', 'incident-08-log-5'),
      ],
      debrief: debriefHtml(wording('2am', 'incident-08-debrief-heading'), wording('2am', 'incident-08-debrief')),
    },
    {
      no: 9,
      hard: true,
      chapter: wording('2am', 'incident-09-chapter'),
      em: wording('2am', 'incident-09-em'),
      eyebrow: wording('2am', 'incident-09-eyebrow'),
      h1: wording('2am', 'incident-09-h1'),
      lede: wording('2am', 'incident-09-lede'),
      sev: wording('2am', 'incident-09-sev'),
      code: wording('2am', 'incident-09-code'),
      time: INCIDENT_TIMES[8],
      body: wording('2am', 'incident-09-body'),
      meta: wording('2am', 'incident-09-meta'),
      chips: [wording('2am', 'incident-09-chip-1'), wording('2am', 'incident-09-chip-2'), wording('2am', 'incident-09-chip-3'), wording('2am', 'incident-09-chip-4')],
      counters: [
        { id: 'path9', l: wording('2am', 'incident-09-counter-path9-label'), v: wording('2am', 'incident-09-counter-path9-value'), cls: 'culprit', n: wording('2am', 'incident-09-counter-path9-note') },
        { id: 'disk9', l: wording('2am', 'incident-09-counter-disk9-label'), v: wording('2am', 'incident-09-counter-disk9-value'), cls: 'support', n: wording('2am', 'incident-09-counter-disk9-note') },
        { id: 'arr9', l: wording('2am', 'incident-09-counter-arr9-label'), v: wording('2am', 'incident-09-counter-arr9-value'), cls: 'support', n: wording('2am', 'incident-09-counter-arr9-note') },
        { id: 'qd9', l: wording('2am', 'incident-09-counter-qd9-label'), v: wording('2am', 'incident-09-counter-qd9-value'), cls: 'noise', n: wording('2am', 'incident-09-counter-qd9-note') },
        { id: 'ready9', l: wording('2am', 'incident-09-counter-ready9-label'), v: wording('2am', 'incident-09-counter-ready9-value'), cls: 'noise', n: wording('2am', 'incident-09-counter-ready9-note') },
        { id: 'bal9', l: wording('2am', 'incident-09-counter-bal9-label'), v: wording('2am', 'incident-09-counter-bal9-value'), cls: 'noise', n: wording('2am', 'incident-09-counter-bal9-note') },
        { id: 'net9', l: wording('2am', 'incident-09-counter-net9-label'), v: wording('2am', 'incident-09-counter-net9-value'), cls: 'noise', n: wording('2am', 'incident-09-counter-net9-note') },
        { id: 'usage9', l: wording('2am', 'incident-09-counter-usage9-label'), v: wording('2am', 'incident-09-counter-usage9-value'), cls: 'noise', n: wording('2am', 'incident-09-counter-usage9-note') },
      ],
      dx: [
        { t: wording('2am', 'incident-09-diagnosis-1-title'), s: wording('2am', 'incident-09-diagnosis-1-detail'), ok: true },
        { t: wording('2am', 'incident-09-diagnosis-2-title'), s: wording('2am', 'incident-09-diagnosis-2-detail'), ok: false },
        { t: wording('2am', 'incident-09-diagnosis-3-title'), s: wording('2am', 'incident-09-diagnosis-3-detail'), ok: false },
        { t: wording('2am', 'incident-09-diagnosis-4-title'), s: wording('2am', 'incident-09-diagnosis-4-detail'), ok: false },
      ],
      act: [
        { t: wording('2am', 'incident-09-action-1-title'), s: wording('2am', 'incident-09-action-1-detail'), ok: true },
        { t: wording('2am', 'incident-09-action-2-title'), s: wording('2am', 'incident-09-action-2-detail'), ok: false },
        { t: wording('2am', 'incident-09-action-3-title'), s: wording('2am', 'incident-09-action-3-detail'), ok: false },
        { t: wording('2am', 'incident-09-action-4-title'), s: wording('2am', 'incident-09-action-4-detail'), ok: false },
      ],
      par: 2,
      parline: wording('2am', 'incident-09-parline'),
      hint: wording('2am', 'incident-09-hint'),
      esc: [wording('2am', 'incident-09-alert-1'), wording('2am', 'incident-09-alert-2')],
      io: [
        wording('2am', 'incident-09-log-1'),
        wording('2am', 'incident-09-log-2'),
        '',
        wording('2am', 'incident-09-log-4'),
        wording('2am', 'incident-09-log-5'),
      ],
      debrief: debriefHtml(wording('2am', 'incident-09-debrief-heading'), wording('2am', 'incident-09-debrief')),
    },
    {
      no: 10,
      hard: true,
      chapter: wording('2am', 'incident-10-chapter'),
      em: wording('2am', 'incident-10-em'),
      eyebrow: wording('2am', 'incident-10-eyebrow'),
      h1: wording('2am', 'incident-10-h1'),
      lede: wording('2am', 'incident-10-lede'),
      sev: wording('2am', 'incident-10-sev'),
      code: wording('2am', 'incident-10-code'),
      time: INCIDENT_TIMES[9],
      body: wording('2am', 'incident-10-body'),
      meta: wording('2am', 'incident-10-meta'),
      chips: [wording('2am', 'incident-10-chip-1'), wording('2am', 'incident-10-chip-2'), wording('2am', 'incident-10-chip-3'), wording('2am', 'incident-10-chip-4')],
      counters: [
        { id: 'ha10', l: wording('2am', 'incident-10-counter-ha10-label'), v: wording('2am', 'incident-10-counter-ha10-value'), cls: 'culprit', n: wording('2am', 'incident-10-counter-ha10-note') },
        { id: 'host10', l: wording('2am', 'incident-10-counter-host10-label'), v: wording('2am', 'incident-10-counter-host10-value'), cls: 'support', n: wording('2am', 'incident-10-counter-host10-note') },
        { id: 'up10', l: wording('2am', 'incident-10-counter-up10-label'), v: wording('2am', 'incident-10-counter-up10-value'), cls: 'support', n: wording('2am', 'incident-10-counter-up10-note') },
        { id: 'ready10', l: wording('2am', 'incident-10-counter-ready10-label'), v: wording('2am', 'incident-10-counter-ready10-value'), cls: 'noise', n: wording('2am', 'incident-10-counter-ready10-note') },
        { id: 'disk10', l: wording('2am', 'incident-10-counter-disk10-label'), v: wording('2am', 'incident-10-counter-disk10-value'), cls: 'noise', n: wording('2am', 'incident-10-counter-disk10-note') },
        { id: 'net10', l: wording('2am', 'incident-10-counter-net10-label'), v: wording('2am', 'incident-10-counter-net10-value'), cls: 'noise', n: wording('2am', 'incident-10-counter-net10-note') },
        { id: 'bal10', l: wording('2am', 'incident-10-counter-bal10-label'), v: wording('2am', 'incident-10-counter-bal10-value'), cls: 'noise', n: wording('2am', 'incident-10-counter-bal10-note') },
        { id: 'chg10', l: wording('2am', 'incident-10-counter-chg10-label'), v: wording('2am', 'incident-10-counter-chg10-value'), cls: 'noise', n: wording('2am', 'incident-10-counter-chg10-note') },
      ],
      dx: [
        { t: wording('2am', 'incident-10-diagnosis-1-title'), s: wording('2am', 'incident-10-diagnosis-1-detail'), ok: true },
        { t: wording('2am', 'incident-10-diagnosis-2-title'), s: wording('2am', 'incident-10-diagnosis-2-detail'), ok: false },
        { t: wording('2am', 'incident-10-diagnosis-3-title'), s: wording('2am', 'incident-10-diagnosis-3-detail'), ok: false },
        { t: wording('2am', 'incident-10-diagnosis-4-title'), s: wording('2am', 'incident-10-diagnosis-4-detail'), ok: false },
      ],
      act: [
        { t: wording('2am', 'incident-10-action-1-title'), s: wording('2am', 'incident-10-action-1-detail'), ok: true },
        { t: wording('2am', 'incident-10-action-2-title'), s: wording('2am', 'incident-10-action-2-detail'), ok: false },
        { t: wording('2am', 'incident-10-action-3-title'), s: wording('2am', 'incident-10-action-3-detail'), ok: false },
        { t: wording('2am', 'incident-10-action-4-title'), s: wording('2am', 'incident-10-action-4-detail'), ok: false },
      ],
      par: 2,
      parline: wording('2am', 'incident-10-parline'),
      hint: wording('2am', 'incident-10-hint'),
      esc: [wording('2am', 'incident-10-alert-1'), wording('2am', 'incident-10-alert-2')],
      io: [
        wording('2am', 'incident-10-log-1'),
        wording('2am', 'incident-10-log-2'),
        '',
        wording('2am', 'incident-10-log-4'),
        wording('2am', 'incident-10-log-5'),
      ],
      debrief: debriefHtml(wording('2am', 'incident-10-debrief-heading'), wording('2am', 'incident-10-debrief')),
    },
  ];
}
