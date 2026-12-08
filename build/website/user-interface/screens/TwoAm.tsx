'use client';

import React from 'react';
import Link from '@/user-interface/frame/PageLink';
import { incidents, INCIDENT_TIMES, type Counter, type Incident, type Opt } from '@/app/(practice)/2am/incidents';
import { useWording, type Wording } from '@/site-logic/wording/WordingProvider';
import { MONO } from '../frame/ui';
import { citeHref } from '@/site-logic/practice/twoAmCites.mjs';

// The 2am incident game in the Signal design, ported from the Claude Design file "Isvara 2am"
// (the redesign of the live /2am). Same rules as the design: three incidents drawn at random per
// load, every counter read costs a read and four minutes, a hint costs two reads, the bridge
// escalates at four and six reads, and the diagnosis must come before the action. The data is the
// live game's (app/(practice)/2am/incidents.ts, which the design's own asset was copied from), the handle is
// shared with /2am, and a finished shift posts to the real nightly board (/api/2am/score), falling
// back to a labelled sample board when the board is offline (always, in local dev). Debrief
// citations open the matching chapter in the reader.

const SERIF = 'var(--sig-serif),Georgia,serif';
const SANS = 'var(--sig-sans),system-ui,sans-serif';
const HANDLE_KEY = 'iops:2am:handle'; // shared with the live game

// Each debrief citation names a concept; site-logic/practice/twoAmCites.mjs names the section of the Book that explains it.

// ---- pure helpers ------------------------------------------------------------------------------
const toMin = (t: string) => { const p = t.split(':'); return +p[0] * 60 + +p[1]; };
const hm = (m: number) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function pick(salt: number): number[] {
  let x = (salt % 2147483646) + 1;
  const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647;
  const ids = INCIDENT_TIMES.map((_, i) => i);
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  return ids.slice(0, 3).sort((a, b) => toMin(INCIDENT_TIMES[a]) - toMin(INCIDENT_TIMES[b]));
}
const band = (s: number): [string, string] => (s >= 75 ? ['green', 'var(--green)'] : s >= 50 ? ['yellow', 'var(--yellow)'] : s >= 25 ? ['orange', 'var(--orange)'] : ['red', 'var(--red)']);
const clean = (raw: string) => (raw || '').replace(/[\u0000-\u001f<>{}|\\`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
function genName() {
  const a = ['quiet', 'late', 'calm', 'stray', 'lone', 'cold', 'spare', 'dry', 'odd', 'last'], b = ['pager', 'daemon', 'beacon', 'probe', 'relay', 'kernel', 'cursor', 'socket', 'uplink', 'owl'];
  return a[Math.floor(Math.random() * 10)] + '-' + b[Math.floor(Math.random() * 10)] + '-' + (10 + Math.floor(Math.random() * 90));
}
const cellBg = (c: string) => (c === 'culprit' ? 'var(--green)' : c === 'support' ? 'var(--yellow)' : c === 'fail' ? 'var(--red)' : 'rgba(var(--line-rgb),.18)');

/** The debrief copy is trusted HTML in the incident bank, limited to <h3>, <p>, <b> and
 *  <span class="cite">; this tokenizer renders exactly those, never via innerHTML. */
function parseDebrief(html: string) {
  const blocks: ({ h: string } | { parts: { b: boolean; t: string }[] })[] = [], cites: string[] = [];
  for (const m of html.matchAll(/<h3>([\s\S]*?)<\/h3>|<p>([\s\S]*?)<\/p>|<span class="cite">([\s\S]*?)<\/span>/g)) {
    if (m[1] !== undefined) blocks.push({ h: m[1] });
    else if (m[2] !== undefined) blocks.push({ parts: m[2].split(/(<b>[\s\S]*?<\/b>)/).filter(Boolean).map((p) => (p.startsWith('<b>') ? { b: true, t: p.slice(3, -4) } : { b: false, t: p })) });
    else cites.push(m[3]);
  }
  return { blocks, cites };
}

// The cover's backdrop: three counter traces, one of them spiking at "02:07".
const BG = (() => {
  const g = (t: number, c: number, w: number) => Math.exp(-Math.pow((t - c) / w, 2)), N = 110;
  const mk = (f: (t: number) => number) => 'M' + Array.from({ length: N }, (_, k) => { const t = k / (N - 1); return Math.round(t * 1200) + ' ' + (290 - f(t) * 26).toFixed(1); }).join('L');
  return {
    a: mk((t) => 1.6 + 0.4 * Math.sin(t * 17) + 0.25 * Math.sin(t * 41 + 1) + 7.4 * g(t, 0.78, 0.035)),
    b: mk((t) => 1 + 0.3 * Math.sin(t * 9 + 2) + 2.2 * g(t, 0.8, 0.06)),
    c: mk((t) => 2.4 + 0.5 * Math.sin(t * 6) + 0.3 * Math.sin(t * 27 + 1) + 3 * g(t, 0.79, 0.05)),
  };
})();

const SAMPLE_BOARD: [string, number][] = [['owl-on-call', 96], ['late-kernel-42', 91], ['quiet-uplink-17', 88], ['stray-beacon-88', 80], ['calm-daemon-23', 72], ['dry-socket-61', 64], ['cold-probe-09', 52]];

// ---- state -------------------------------------------------------------------------------------
type Done = { score: number; reads: number; ok: boolean; cells: string[]; name: string; par: number; kind: 'wrongdx' | 'wrongact' | 'solved'; nudged: boolean; first: boolean };
type IoLine = { k: 'p' | 'v' | 'c' | 'gap'; t?: string; items?: string[] };
type BoardData = { rank: number; total: number; beaten: number; best: number; top: { handle: string; score: number }[] };
type Shift = { avg: number; total: number; solved: number; grade: string; gline: string; badges: string[]; sub: string };
type Round = {
  idx: number; reads: number; read: Record<string, boolean>; order: Counter[]; dxIdx: number | null; actIdx: number | null;
  done: boolean; nudged: boolean; nudgeUsed: boolean; nudgeText: string; escal: string[];
  res: { score: number; title: string; sub: string; ok: boolean } | null; disp: number; showPar: boolean;
  ioShown: boolean; ioLines: IoLine[]; ioTyping: boolean; debriefShown: boolean; typed: number; typing: boolean;
};
type State = Round & {
  phase: 'cover' | 'play' | 'shift'; run: number[] | null; shiftDone: (Done | undefined)[]; playerName: string; nameInput: string;
  sound: boolean; toast: string; sec: number; shDisp: number; shift: Shift | null; finalClock: string;
  board: { status: 'idle' | 'loading' | 'live' | 'offline'; data?: BoardData };
};
const fresh = (i: number): Round => ({
  idx: i, reads: 0, read: {}, order: [], dxIdx: null, actIdx: null, done: false, nudged: false, nudgeUsed: false, nudgeText: '', escal: [],
  res: null, disp: 0, showPar: false, ioShown: false, ioLines: [], ioTyping: false, debriefShown: false, typed: 0, typing: false,
});

class TwoAmGame extends React.Component<{ wording: Wording }, State> {
  state: State = { ...fresh(0), phase: 'cover', run: null, shiftDone: [], playerName: '', nameInput: '', sound: false, toast: '', sec: 0, shDisp: 0, shift: null, finalClock: '', board: { status: 'idle' } };
  resRef = React.createRef<HTMLDivElement>();
  actRef = React.createRef<HTMLDivElement>();
  debriefRef = React.createRef<HTMLElement>();
  timers: number[] = [];
  salt = 1;
  typT?: number;
  raf = 0;
  tick?: number;
  toastT?: number;
  ac?: AudioContext;
  hum?: GainNode;
  shareText = '';
  shiftText = '';
  postSeq = 0;

  private bankOf: { source: Wording; list: Incident[] } | null = null;
  /** The ten incidents, read from the wording once for each wording the page was given. */
  bank(): Incident[] {
    const source = this.props.wording;
    if (!this.bankOf || this.bankOf.source !== source) this.bankOf = { source, list: incidents(source) };
    return this.bankOf.list;
  }
  inc(i?: number): Incident { const run = this.state.run ?? pick(1); return this.bank()[run[i ?? this.state.idx]]; }
  clockAt(reads: number, nudged: boolean) { return hm(toMin(this.inc().time) + reads * 4 + (nudged ? 8 : 0)); }
  later(fn: () => void, ms: number) { this.timers.push(window.setTimeout(fn, ms)); }
  clearTimers() { this.timers.forEach(clearTimeout); this.timers = []; clearInterval(this.typT); cancelAnimationFrame(this.raf); }
  scrollTo(el: HTMLElement | null) { if (el) try { window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 170, behavior: 'smooth' }); } catch {} }

  componentDidMount() {
    try { const h = localStorage.getItem(HANDLE_KEY); if (h) this.setState({ nameInput: h }); } catch {}
    this.salt = Math.floor(Math.random() * 2147483645) + 1;
    this.setState({ run: pick(this.salt) });
    this.tick = window.setInterval(() => this.setState((s) => ({ sec: s.sec + 1 })), 1000);
    window.addEventListener('keydown', this.onKey);
  }
  componentWillUnmount() {
    this.clearTimers(); clearInterval(this.tick); clearTimeout(this.toastT);
    window.removeEventListener('keydown', this.onKey);
    try { this.ac?.close(); } catch {}
  }
  // 1-8 read a tile; never while typing in a field or with a modifier held (⌘K, ⌘I stay free).
  onKey = (e: KeyboardEvent) => {
    const s = this.state;
    if (s.phase !== 'play' || s.done || e.metaKey || e.ctrlKey || e.altKey) return;
    const tg = e.target as HTMLElement | null;
    if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 8) this.readTile(n - 1);
  };

  toastMsg(m: string) { this.setState({ toast: m }); clearTimeout(this.toastT); this.toastT = window.setTimeout(() => this.setState({ toast: '' }), 1600); }
  copy(t: string) {
    const wording = this.props.wording;
    navigator.clipboard?.writeText(t).catch(() => {});
    this.toastMsg(wording('2am', 'toast-copied'));
  }

  beep(f: number, t0: number, d: number, type: OscillatorType, v: number) {
    const ac = this.ac; if (!ac) return;
    const t = ac.currentTime + t0, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.05);
  }
  sfx(k: 'read' | 'esc' | 'accept' | 'good' | 'bad') {
    if (!this.state.sound || !this.ac) return;
    if (k === 'read') this.beep(1250, 0, 0.05, 'sine', 0.035);
    else if (k === 'esc') { this.beep(880, 0, 0.09, 'square', 0.04); this.beep(660, 0.13, 0.12, 'square', 0.04); }
    else if (k === 'accept') [0, 0.14, 0.28].forEach((t) => this.beep(140, t, 0.09, 'square', 0.05));
    else if (k === 'good') { this.beep(520, 0, 0.09, 'sine', 0.05); this.beep(780, 0.11, 0.16, 'sine', 0.05); }
    else { this.beep(420, 0, 0.1, 'sine', 0.05); this.beep(280, 0.12, 0.18, 'sine', 0.05); }
  }
  toggleSound = () => {
    const on = !this.state.sound;
    this.setState({ sound: on });
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.ac) this.ac = new AC();
      this.ac.resume?.();
      if (!this.hum) {
        const g = this.ac.createGain(); g.gain.value = 0; g.connect(this.ac.destination);
        [50, 60.7].forEach((fq) => { const o = this.ac!.createOscillator(); o.frequency.value = fq; o.connect(g); o.start(); });
        this.hum = g;
      }
      this.hum.gain.value = on ? 0.012 : 0;
    } catch {}
  };

  startTyping(i: number) {
    clearInterval(this.typT);
    const body = this.inc(i).body;
    this.setState({ typed: 0, typing: true });
    this.typT = window.setInterval(() => {
      const t = Math.min(body.length, this.state.typed + 3);
      this.setState({ typed: t, typing: t < body.length });
      if (t >= body.length) clearInterval(this.typT);
    }, 16);
  }
  start(name: string, announce: boolean) {
    try { localStorage.setItem(HANDLE_KEY, name); } catch {}
    this.clearTimers();
    this.setState({ ...fresh(0), phase: 'play', playerName: name, shiftDone: [], board: { status: 'idle' } });
    try { window.scrollTo({ top: 0 }); } catch {}
    const wording = this.props.wording;
    if (announce) this.toastMsg(wording('2am', 'toast-on-shift', { name }));
    this.sfx('accept');
    this.startTyping(0);
  }
  accept = () => { const c = clean(this.state.nameInput); this.start(c || genName(), !c); };

  escFor(prev: number, reads: number, nudged: boolean) {
    const I = this.inc(), t = this.clockAt(reads, nudged), out: string[] = [];
    if (prev < 4 && reads >= 4 && I.esc[0]) out.push(t + ' · ' + I.esc[0]);
    if (prev < 6 && reads >= 6 && I.esc[1]) out.push(t + ' · ' + I.esc[1]);
    return out;
  }
  readTile(k: number) {
    const s = this.state, c = this.inc().counters[k];
    if (!c || s.done || s.read[c.id]) return;
    const reads = s.reads + 1, fr = this.escFor(s.reads, reads, s.nudged);
    this.setState({ reads, read: { ...s.read, [c.id]: true }, order: s.order.concat([c]), escal: s.escal.concat(fr) });
    try { navigator.vibrate?.(fr.length ? [30, 40, 30] : 8); } catch {}
    this.sfx('read');
    if (fr.length) this.sfx('esc');
  }
  nudge = () => {
    const s = this.state;
    if (s.done || s.nudgeUsed) return;
    const reads = s.reads + 2, fr = this.escFor(s.reads, reads, true);
    const wording = this.props.wording;
    const hint = this.inc().hint;
    this.setState({ nudgeUsed: true, nudged: true, reads, escal: s.escal.concat(fr), nudgeText: wording('2am', 'nudge-hint', { hint }) });
    if (fr.length) this.sfx('esc');
  };
  pickDx(k: number) {
    const s = this.state;
    if (s.done || s.dxIdx !== null || s.reads === 0) return;
    const o = this.inc().dx[k];
    this.setState({ dxIdx: k });
    if (o.ok) this.later(() => this.scrollTo(this.actRef.current), 80);
    else this.finish(o, null);
  }
  pickAct(k: number) {
    const s = this.state;
    if (s.done || s.actIdx !== null || s.dxIdx === null) return;
    this.setState({ actIdx: k });
    this.finish(this.inc().dx[s.dxIdx], this.inc().act[k]);
  }
  finish(dx: Opt, act: Opt | null) {
    const s = this.state, I = this.inc(), reads = s.reads;
    const wording = this.props.wording;
    const unitRead = wording('2am', 'unit-read'), unitReads = wording('2am', 'unit-reads');
    const countText = reads + ' ' + (reads === 1 ? unitRead : unitReads);
    const named = dx.t.toLowerCase(), par = I.par;
    let score: number, title: string, sub: string;
    if (!dx.ok) { score = 16; title = wording('2am', 'result-wrong-culprit'); sub = wording('2am', 'result-wrong-culprit-sub', { named, par }); }
    else if (act && !act.ok) { score = 40; title = wording('2am', 'result-wrong-action'); sub = wording('2am', 'result-wrong-action-sub'); }
    else {
      score = reads <= I.par + 1 ? 96 : reads <= I.par + 3 ? 64 : 40;
      title = reads <= I.par + 1 ? wording('2am', 'result-solved-quiet', { reads: countText }) : reads <= I.par + 3 ? wording('2am', 'result-solved', { reads: countText }) : wording('2am', 'result-solved-late');
      sub = reads <= I.par + 1 ? wording('2am', 'result-solved-quiet-sub') : wording('2am', 'result-solved-sub');
    }
    const ok = dx.ok && !!act && act.ok;
    const cells: string[] = s.order.map((c) => c.cls);
    if (!ok) cells.push('fail');
    const clock = this.clockAt(reads, s.nudged);
    const shiftDone = s.shiftDone.slice();
    shiftDone[s.idx] = { score, reads, ok, cells, name: I.chapter, par: I.par, kind: !dx.ok ? 'wrongdx' : act && !act.ok ? 'wrongact' : 'solved', nudged: s.nudged, first: s.order[0]?.cls === 'culprit' };
    const sq = cells.map((c) => (c === 'culprit' ? '🟩' : c === 'support' ? '🟨' : c === 'fail' ? '🟥' : '⬛')).join('');
    const no = I.no;
    const head = ok ? wording('2am', 'share-solved', { no, reads: countText, clock }) : wording('2am', 'share-unsolved', { no, clock });
    this.shareText = head + '\n' + sq + '\n' + window.location.origin + '/2am';
    this.setState({ done: true, res: { score, title, sub, ok }, disp: 0, showPar: false, shiftDone, finalClock: clock });
    this.sfx(score >= 50 ? 'good' : 'bad');
    this.later(() => this.scrollTo(this.resRef.current), 40);
    this.later(() => this.countUp('disp', score), 160);
    this.later(() => this.setState({ showPar: true }), 1250);
  }
  countUp(key: 'disp' | 'shDisp', target: number) {
    cancelAnimationFrame(this.raf);
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 1000), e = 1 - Math.pow(1 - p, 3);
      this.setState({ [key]: Math.round(target * e) } as Pick<State, typeof key>);
      if (p < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
  race = () => {
    if (this.state.ioShown) return;
    this.setState({ ioShown: true, ioTyping: true, ioLines: [] });
    const lines = this.inc().io;
    let i = 0;
    const step = () => {
      if (i >= lines.length) { this.setState({ ioTyping: false }); return; }
      const ln = lines[i++];
      const e: IoLine = ln.startsWith('V:') ? { k: 'v', t: ln.slice(2) } : ln.startsWith('C:') ? { k: 'c', items: ln.slice(2).split('|') } : ln === '' ? { k: 'gap' } : { k: 'p', t: ln };
      this.setState((st) => ({ ioLines: st.ioLines.concat([e]) }));
      this.later(step, 650);
    };
    step();
  };
  next = () => {
    if (this.state.idx < 2) {
      const i = this.state.idx + 1;
      this.clearTimers();
      this.setState(fresh(i));
      try { window.scrollTo({ top: 0 }); } catch {}
      this.startTyping(i);
    } else this.endShift();
  };
  endShift() {
    const wording = this.props.wording;
    this.clearTimers();
    const s = this.state, done = s.shiftDone.filter((d): d is Done => !!d);
    const total = done.reduce((a, d) => a + d.reads, 0), avg = Math.round(done.reduce((a, d) => a + d.score, 0) / Math.max(1, done.length));
    const solved = done.filter((d) => d.ok).length, allok = solved === 3;
    const hard = (s.run ?? []).map((ix) => this.bank()[ix]).filter((x) => x.hard).length;
    let g: string, gl: string;
    if (solved === 3 && avg >= 90 && hard >= 2) { g = wording('2am', 'grade-architect'); gl = wording('2am', 'grade-architect-line'); }
    else if (solved === 3 && avg >= 90) { g = wording('2am', 'grade-principal'); gl = wording('2am', 'grade-principal-line'); }
    else if (solved === 3) { g = wording('2am', 'grade-senior'); gl = wording('2am', 'grade-senior-line'); }
    else if (solved === 2) { g = wording('2am', 'grade-operator'); gl = wording('2am', 'grade-operator-line'); }
    else if (solved === 1) { g = wording('2am', 'grade-junior'); gl = wording('2am', 'grade-junior-line'); }
    else { g = wording('2am', 'grade-trainee'); gl = wording('2am', 'grade-trainee-line'); }
    const badges: string[] = [];
    if (solved === 3) badges.push(wording('2am', 'badge-clean-sweep'));
    if (hard >= 2 && solved === 3) badges.push(wording('2am', 'badge-hard-board'));
    if (done.some((d) => d.kind === 'solved' && d.reads <= d.par)) badges.push(wording('2am', 'badge-at-par'));
    if (done.some((d) => d.first)) badges.push(wording('2am', 'badge-first-strike'));
    if (done.every((d) => !d.nudged)) badges.push(wording('2am', 'badge-no-nudges'));
    if (total <= 8) badges.push(wording('2am', 'badge-lean-shift'));
    const sq = done.map((d) => { const b = band(d.score)[0]; return b === 'green' ? '🟩' : b === 'yellow' ? '🟨' : b === 'orange' ? '🟧' : '🟥'; }).join('');
    this.shiftText = wording('2am', 'share-shift', { squares: sq, total, avg }) + '\n' + window.location.origin + '/2am';
    this.setState({
      phase: 'shift', shDisp: 0, board: { status: 'loading' },
      shift: { avg, total, solved, grade: g, gline: gl, badges, sub: allok ? wording('2am', 'report-all-solved') : wording('2am', 'report-some-solved') },
    });
    try { window.scrollTo({ top: 0 }); } catch {}
    this.later(() => this.countUp('shDisp', avg), 200);
    this.postScore(avg, total, solved);
  }
  // The real nightly board; any failure (or local dev, which has no Redis) shows the sample board.
  async postScore(score: number, reads: number, solved: number) {
    const seq = ++this.postSeq;
    try {
      const res = await fetch('/api/2am/score', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ handle: this.state.playerName || 'guest', score, reads, solved }),
      });
      const d = await res.json();
      if (seq !== this.postSeq) return;
      this.setState({ board: d && d.ok ? { status: 'live', data: { rank: d.rank, total: d.total, beaten: d.beaten, best: d.best, top: d.top ?? [] } } : { status: 'offline' } });
    } catch {
      if (seq === this.postSeq) this.setState({ board: { status: 'offline' } });
    }
  }
  runAgain = () => {
    this.salt++;
    this.clearTimers();
    this.setState({ run: pick(this.salt), phase: 'cover', shiftDone: [] });
    try { window.scrollTo({ top: 0 }); } catch {}
  };

  // ---- render ----------------------------------------------------------------------------------
  render() {
    const S = this.state;
    const playing = S.phase === 'play' && !!S.run;
    return (
      <div className="sig-2am">
        {this.renderBar(playing)}
        {S.phase === 'cover' || !S.run ? this.renderCover() : S.phase === 'shift' ? this.renderShift() : this.renderPlay()}
        {S.toast && (
          <div role="status" style={{ position: 'fixed', left: '50%', bottom: '28px', zIndex: 60, transform: 'translateX(-50%)', padding: '10px 16px', borderRadius: '9px', background: 'var(--ink)', color: 'var(--bg)', fontFamily: MONO, fontSize: '12.5px', animation: 's2-rise .25s ease both' }}>{S.toast}</div>
        )}
      </div>
    );
  }

  // The game's own bar, under the site header: the shift HUD while playing, the sound toggle always.
  renderBar(playing: boolean) {
    const wording = this.props.wording;
    const S = this.state;
    const tier = (i: number) => (i <= 3 ? 'var(--green)' : i <= 5 ? 'var(--yellow)' : 'var(--orange)');
    return (
      <div style={{ position: 'sticky', top: '69px', zIndex: 25, background: 'rgba(var(--bg-rgb),.86)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px clamp(12px,2.4vw,28px)', maxWidth: '1360px', margin: '0 auto', padding: '10px clamp(18px,4vw,56px)' }}>
          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
            <span style={{ fontSize: '17px', fontWeight: 600, letterSpacing: '-.02em' }}>{wording('2am', 'ui-2am')}</span>
            <span style={{ fontFamily: MONO, fontSize: '9.5px', letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--mute2)' }}>{wording('2am', 'ui-a-game-by-isvara')}</span>
          </span>
          <span style={{ flex: 1 }} />
          {playing && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: '8px 18px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>
              {S.playerName && <span style={{ whiteSpace: 'nowrap' }}>{wording('2am', 'ui-op')} <b style={{ fontWeight: 500, color: 'var(--ink3)' }}>{S.playerName}</b></span>}
              <span style={{ whiteSpace: 'nowrap' }}>{wording('2am', 'ui-incident')} <b style={{ fontWeight: 500, color: 'var(--accent)' }}>{S.idx + 1}</b>/3</span>
              <span style={{ fontSize: '17px', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>{this.clockAt(S.reads, S.nudged)}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '7px', whiteSpace: 'nowrap' }}>
                {wording('2am', 'ui-reads')} <b style={{ fontWeight: 500, color: 'var(--accent)' }}>{String(S.reads).padStart(2, '0')}</b>
                <span style={{ display: 'flex', gap: '3px' }}>
                  {Array.from({ length: Math.max(8, S.reads) }, (_, i) => (
                    <span key={i} style={{ width: '6px', height: '6px', borderRadius: '2px', boxSizing: 'border-box', background: i < S.reads ? tier(i + 1) : 'transparent', border: `1px solid ${i < S.reads ? 'transparent' : 'rgba(var(--line-rgb),.3)'}` }} />
                  ))}
                </span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--red)', letterSpacing: '.12em', textTransform: 'uppercase', fontSize: '10px', whiteSpace: 'nowrap' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--red)', animation: 's2-pulse 1.8s infinite' }} />{wording('2am', 'ui-pager-live')}
              </span>
            </div>
          )}
          <button type="button" onClick={this.toggleSound} title={wording('2am', 'ui-ambient-sound')} aria-pressed={S.sound} style={{ height: '36px', padding: '0 12px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '7px', background: 'none', fontFamily: MONO, fontSize: '11px', color: S.sound ? 'var(--accent)' : 'var(--mute)', whiteSpace: 'nowrap' }}>
            {S.sound ? wording('2am', 'sound-on') : wording('2am', 'sound-off')}
          </button>
        </div>
        {playing && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '3px', maxWidth: '1360px', margin: '0 auto', padding: '0 clamp(18px,4vw,56px) 10px' }}>
            {[0, 1, 2].map((i) => {
              const d = S.shiftDone[i];
              const bg = i < S.idx || (i === S.idx && S.done) ? (d ? band(d.score)[1] : 'var(--accent)') : i === S.idx ? 'rgba(var(--line-rgb),.35)' : 'rgba(var(--line-rgb),.1)';
              return <span key={i} style={{ height: '3px', borderRadius: '2px', background: bg, transition: 'background .4s' }} />;
            })}
          </div>
        )}
      </div>
    );
  }

  renderCover() {
    const wording = this.props.wording;
    const S = this.state;
    const cm = 7 * 60 + 2 * 3600 + S.sec; // 02:07:00 and counting
    const two = (n: number) => String(n).padStart(2, '0');
    const big = { fontSize: 'clamp(84px,12vw,168px)' };
    return (
      <main style={{ position: 'relative', overflow: 'hidden', minHeight: 'calc(100vh - 128px)', display: 'flex', flexDirection: 'column', isolation: 'isolate' }}>
        <div style={{ position: 'absolute', inset: 0, zIndex: -1, background: 'radial-gradient(900px 600px at 70% 45%,color-mix(in oklch,var(--red) 7%,transparent),transparent 70%),radial-gradient(700px 500px at 20% 90%,color-mix(in oklch,var(--accent-fill) 6%,transparent),transparent 70%)' }} />
        <svg viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: '44px', width: '100%', height: '42%', zIndex: -1, pointerEvents: 'none', overflow: 'visible' }}>
          <path d={BG.c} pathLength={1} strokeWidth="1.2" vectorEffect="non-scaling-stroke" style={{ fill: 'none', stroke: 'rgba(var(--line-rgb),.12)', strokeDasharray: 1, strokeDashoffset: 1, animation: 's2-draw 4s ease .6s forwards' }} />
          <path d={BG.b} pathLength={1} strokeWidth="1.2" vectorEffect="non-scaling-stroke" style={{ fill: 'none', stroke: 'rgba(var(--line-rgb),.2)', strokeDasharray: 1, strokeDashoffset: 1, animation: 's2-draw 4s ease .4s forwards' }} />
          <path d={BG.a} pathLength={1} strokeWidth="1.6" vectorEffect="non-scaling-stroke" style={{ fill: 'none', stroke: 'var(--red)', opacity: 0.55, strokeDasharray: 1, strokeDashoffset: 1, animation: 's2-draw 4s cubic-bezier(.3,.6,.2,1) .2s forwards' }} />
        </svg>
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,460px),1fr))', gap: 'clamp(32px,5vw,80px)', alignItems: 'center', width: '100%', maxWidth: '1360px', margin: '0 auto', padding: 'clamp(40px,6vw,80px) clamp(18px,4vw,56px)', boxSizing: 'border-box' }}>
          <div style={{ minWidth: 0, animation: 's2-rise .6s ease both' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: MONO, fontSize: '12px', letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--red)' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--red)', animation: 's2-pulse 1.6s infinite' }} />{wording('2am', 'ui-incoming-night-shift')}
            </div>
            <div aria-label="02:07" style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '22px', fontFamily: MONO, fontWeight: 500, lineHeight: 0.85, letterSpacing: '-.04em', fontVariantNumeric: 'tabular-nums' }}>
              <span style={big}>{two(Math.floor(cm / 3600) % 24)}</span>
              <span style={{ ...big, color: 'var(--red)', animation: 's2-blink 1s steps(1) infinite' }}>:</span>
              <span style={big}>{two(Math.floor(cm / 60) % 60)}</span>
              <span style={{ fontSize: 'clamp(20px,2.4vw,32px)', color: 'var(--mute)' }}>{two(cm % 60)}</span>
            </div>
            <h1 style={{ margin: '28px 0 0', fontSize: 'clamp(34px,4.4vw,58px)', fontWeight: 600, letterSpacing: '-.035em', lineHeight: 1.04 }}>{wording('2am', 'ui-your-phone-is-buzzing')}</h1>
            <p style={{ margin: '16px 0 0', maxWidth: '520px', fontFamily: SERIF, fontSize: 'clamp(17px,1.5vw,19px)', lineHeight: 1.6, color: 'var(--mute)', textWrap: 'pretty' }}>
              {wording('2am', 'ui-three-private-cloud-incidents-find')}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '32px', maxWidth: '520px' }}>
              <input value={S.nameInput} onChange={(e) => this.setState({ nameInput: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') this.accept(); }} maxLength={24} placeholder={wording('2am', 'ui-your-handle')} aria-label={wording('2am', 'ui-your-handle-2')} style={{ flex: '1 1 200px', minWidth: 0, padding: '15px 18px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '10px', background: 'var(--panel2)', outline: 0, fontFamily: MONO, fontSize: '15px' }} />
              <button type="button" onClick={this.accept} className="h-fill" style={{ padding: '15px 24px', border: 0, borderRadius: '10px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '16px', fontWeight: 600, whiteSpace: 'nowrap' }}>{wording('2am', 'ui-take-the-pager')}</button>
            </div>
            <button type="button" onClick={() => this.start(genName(), true)} style={{ marginTop: '14px', padding: 0, border: 0, borderBottom: '1px dashed rgba(var(--line-rgb),.3)', background: 'none', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{wording('2am', 'ui-continue-as-guest')}</button>
            <div style={{ marginTop: '40px', fontFamily: MONO, fontSize: '11px', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--dim)' }}>{wording('2am', 'ui-tonight-s-pager-queue')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: '10px', maxWidth: '560px', borderTop: '1px solid rgba(var(--line-rgb),.12)' }}>
              {(S.run ?? []).map((i) => {
                const x = this.bank()[i];
                return (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '52px 34px minmax(0,1fr) auto', gap: '12px', alignItems: 'baseline', padding: '11px 0', borderBottom: '1px solid rgba(var(--line-rgb),.08)', fontSize: '14.5px' }}>
                    <span style={{ fontFamily: MONO, fontSize: '13px', color: 'var(--ink3)' }}>{x.time}</span>
                    <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--red)' }}>{x.sev}</span>
                    <span aria-hidden="true" style={{ minWidth: 0, color: 'var(--mute)', filter: 'blur(3.5px)', userSelect: 'none' }}>{x.code}</span>
                    <span style={{ fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.1em', textTransform: 'uppercase', color: x.hard ? 'var(--orange)' : 'var(--dim)' }}>{x.hard ? wording('2am', 'queue-hard') : wording('2am', 'queue-standard')}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ minWidth: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', animation: 's2-rise .6s .15s ease both' }}>
            <div style={{ position: 'relative', width: 'clamp(170px,18vw,230px)' }}>
              {[0, 1.2].map((d) => (
                <span key={d} style={{ position: 'absolute', left: '50%', top: '38%', width: '260px', height: '260px', margin: '-130px 0 0 -130px', borderRadius: '50%', border: '1px solid color-mix(in oklch,var(--red) 45%,transparent)', animation: `s2-ring 2.4s ease-out ${d}s infinite`, pointerEvents: 'none' }} />
              ))}
              <button type="button" onClick={this.accept} aria-label={wording('2am', 'ui-take-the-pager-and-start')} style={{ position: 'relative', display: 'block', width: '100%', padding: 0, border: 0, background: 'none', transformOrigin: '50% 80%', animation: 's2-shake 2.6s ease-in-out infinite', filter: 'drop-shadow(0 40px 50px rgba(var(--shadow-rgb),calc(.7 * var(--shadow-k))))' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/2am/handset.webp" alt="" width={460} height={1081} draggable={false} style={{ display: 'block', width: '100%', height: 'auto' }} />
                <span style={{ position: 'absolute', left: '14.68%', top: '26.44%', width: '70.36%', height: '21.66%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '7% 8%', boxSizing: 'border-box', background: '#6c9577', borderRadius: '3px', boxShadow: 'inset 0 0 18px rgba(23,38,29,.35)', color: '#17261d', fontFamily: MONO }}>
                  <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '12%' }}>
                    <span style={{ display: 'flex', gap: '2px', alignItems: 'flex-end', height: '100%' }}>
                      {['30%', '55%', '78%', '100%'].map((h) => <i key={h} style={{ width: '3px', height: h, background: '#17261d' }} />)}
                    </span>
                    <span style={{ width: '18px', height: '8px', border: '1.5px solid #17261d', borderRadius: '1px' }} />
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 6px', borderRadius: '2px', fontSize: 'clamp(11px,1.1vw,14px)', fontWeight: 600, lineHeight: 1.1, textTransform: 'uppercase', letterSpacing: '.04em', animation: 's2-invert 1.8s steps(1) infinite' }}>
                    <svg viewBox="0 0 16 11" width="18" height="13" strokeWidth="1.4" style={{ flex: 'none', fill: 'none', stroke: 'currentColor' }}><rect x="0.75" y="0.75" width="14.5" height="9.5" rx="1" /><path d="M1 1.5l7 5 7-5" /></svg>
                    {wording('2am', 'ui-take-the-pager-2')}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  renderOpt(o: Opt, k: number, picked: number | null, locked: boolean, fn: () => void) {
    const on = picked === k;
    return (
      <button key={k} type="button" onClick={fn} disabled={locked && !on} className="h-border-accent" style={{ display: 'flex', gap: '12px', alignItems: 'baseline', padding: '14px 16px', border: `1px solid ${on ? (o.ok ? 'var(--accent)' : 'var(--red)') : 'rgba(var(--line-rgb),.14)'}`, borderRadius: '10px', background: on ? (o.ok ? 'color-mix(in oklch, var(--accent-fill) 10%, transparent)' : 'color-mix(in oklch, var(--red) 9%, transparent)') : 'var(--panel)', color: on ? (o.ok ? 'var(--accent)' : 'var(--red)') : 'var(--ink)', opacity: !on && locked ? 0.42 : 1, textAlign: 'left', cursor: locked ? 'default' : 'pointer', transition: 'all .2s' }}>
        <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>{String.fromCharCode(65 + k)}</span>
        <span>
          <span style={{ display: 'block', fontSize: '16px', fontWeight: 500 }}>{o.t}</span>
          <span style={{ display: 'block', marginTop: '4px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>{o.s}</span>
        </span>
      </button>
    );
  }

  renderPlay() {
    const wording = this.props.wording;
    const S = this.state, I = this.inc(), clock = this.clockAt(S.reads, S.nudged);
    const emSplit = I.h1.endsWith(I.em), eye = I.eyebrow.split(' · ');
    const dxLocked = S.done || S.dxIdx !== null || S.reads === 0, actLocked = S.done || S.actIdx !== null;
    const res = S.res, rb = res ? band(res.score) : ['', 'var(--mute)'];
    const deb = parseDebrief(I.debrief);
    const h2: React.CSSProperties = { fontSize: '20px', fontWeight: 600, letterSpacing: '-.02em' };
    const hint: React.CSSProperties = { fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' };
    const squares = S.shiftDone[S.idx]?.cells ?? [];
    const readsText = S.reads + ' ' + (S.reads === 1 ? wording('2am', 'unit-read') : wording('2am', 'unit-reads'));
    const bandWord = { green: wording('2am', 'band-green'), yellow: wording('2am', 'band-yellow'), orange: wording('2am', 'band-orange'), red: wording('2am', 'band-red') };
    const bandName = bandWord[rb[0] as keyof typeof bandWord];
    return (
      <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(24px,4vw,44px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
        <div key={S.idx} style={{ animation: 's2-rise .5s ease both' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', fontFamily: MONO, fontSize: '11.5px', letterSpacing: '.2em', textTransform: 'uppercase' }}>
            <span style={{ color: 'var(--accent)' }}>{eye[0]}</span>
            <span style={{ width: '26px', height: '1px', background: 'rgba(var(--line-rgb),.3)' }} />
            <span style={{ color: 'var(--mute)' }}>{eye.slice(1).join(' · ')}</span>
            {I.hard && <span style={{ padding: '2px 8px', border: '1px solid var(--orange)', borderRadius: '999px', color: 'var(--orange)', letterSpacing: '.12em' }}>{wording('2am', 'ui-hard')}</span>}
          </div>
          <h1 data-source="author" style={{ margin: '12px 0 0', maxWidth: '24ch', fontSize: 'clamp(28px,3.8vw,48px)', fontWeight: 600, letterSpacing: '-.035em', lineHeight: 1.08, textWrap: 'balance' }}>
            {emSplit ? I.h1.slice(0, I.h1.length - I.em.length) : I.h1}
            {emSplit && <em style={{ fontFamily: SERIF, fontWeight: 500, letterSpacing: '-.01em', color: 'var(--accent)' }}>{I.em}</em>}
          </h1>
          <p data-source="author" style={{ margin: '12px 0 0', maxWidth: '62ch', fontFamily: SERIF, fontSize: '18px', lineHeight: 1.55, color: 'var(--mute)' }}>{I.lede}</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(16px,2.4vw,28px)', marginTop: '28px', alignItems: 'flex-start' }}>
          <section className="s2-ticket" style={{ flex: '1 1 400px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '16px', background: 'var(--panel)', overflow: 'hidden', boxShadow: '0 30px 60px -36px rgba(var(--shadow-rgb),calc(.8 * var(--shadow-k)))', animation: 's2-rise .5s .08s ease both' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 18px', borderBottom: '1px dashed rgba(var(--line-rgb),.16)', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '7px', color: 'var(--red)', fontWeight: 600, letterSpacing: '.08em' }}><span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--red)', animation: 's2-pulse 1.6s infinite' }} />{I.sev}</span>
                <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{I.code}</span>
                <span style={{ marginLeft: 'auto', color: 'var(--ink3)' }}>{I.time}</span>
              </div>
              <div style={{ padding: '20px 20px 10px', minHeight: '120px', fontFamily: SERIF, fontSize: '19px', lineHeight: 1.6, color: 'var(--ink)', textWrap: 'pretty' }}>
                <span data-source="author">{I.body.slice(0, S.typed)}</span>
                {S.typing && <span style={{ color: 'var(--accent)', animation: 's2-blink .8s steps(1) infinite' }}>▍</span>}
              </div>
              <div style={{ padding: '0 20px 16px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{I.meta}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '0 20px 18px' }}>
                {I.chips.map((c) => <span key={c} style={{ padding: '4px 9px', borderRadius: '6px', background: 'rgba(var(--line-rgb),.06)', fontFamily: MONO, fontSize: '11px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{c}</span>)}
              </div>
              <div style={{ padding: '12px 20px 16px', borderTop: '1px dashed rgba(var(--line-rgb),.16)' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', fontFamily: MONO, fontSize: '10px', letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--dim)' }}>
                  {wording('2am', 'ui-bridge-feed')}{S.escal.length === 0 && <span style={{ letterSpacing: 0, textTransform: 'none', fontSize: '11.5px', color: 'var(--faint)' }}>{wording('2am', 'ui-quiet')}</span>}
                </div>
                {S.escal.map((e) => <div key={e} style={{ marginTop: '8px', padding: '7px 12px', borderLeft: '2px solid var(--orange)', borderRadius: '0 8px 8px 0', background: 'color-mix(in oklch,var(--orange) 8%,transparent)', fontFamily: MONO, fontSize: '12px', color: 'var(--orange)', animation: 's2-rise .3s ease both' }}>{e}</div>)}
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 16px', padding: '14px 18px', border: '1px solid rgba(var(--line-rgb),.1)', borderRadius: '12px', background: 'var(--panel)' }}>
              <span style={{ width: '28px', height: '28px', flex: 'none', borderRadius: '6px', background: 'var(--accent-fill)', color: '#0e1014', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: '10.5px', fontWeight: 600 }}>?</span>
              {!S.nudgeUsed && !S.done && (
                <>
                  <span style={{ flex: '1 1 200px', fontSize: '14px', color: 'var(--mute)' }}>{wording('2am', 'ui-stuck-a-hint-costs-two')}</span>
                  <button type="button" onClick={this.nudge} className="h-tint10" style={{ padding: '8px 14px', border: '1px solid color-mix(in oklch,var(--accent-fill) 50%,transparent)', borderRadius: '8px', background: 'none', fontSize: '13.5px', fontWeight: 500, color: 'var(--accent)', whiteSpace: 'nowrap' }}>{wording('2am', 'ui-ask-for-a-nudge-2')}</button>
                </>
              )}
              {S.nudgeText && <span style={{ flex: '1 1 200px', fontFamily: SERIF, fontStyle: 'italic', fontSize: '16px', lineHeight: 1.5, color: 'var(--ink3)' }}>{S.nudgeText}</span>}
              {S.done && !S.nudgeText && <span style={{ flex: 1, fontSize: '14px', color: 'var(--dim)' }}>{wording('2am', 'ui-commit-when-you-re-sure')}</span>}
            </div>
          </section>

          <section style={{ flex: '1.3 1 520px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <div style={{ animation: 's2-rise .5s .16s ease both' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                <span style={h2}>{wording('2am', 'ui-counter-board')}</span>
                <span style={hint}>{wording('2am', 'ui-tap-a-tile-or-press')}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,190px),1fr))', gap: '10px', marginTop: '14px', perspective: '900px' }}>
                {I.counters.map((c, k) => {
                  if (!S.read[c.id]) {
                    return (
                      <button key={c.id} type="button" onClick={() => this.readTile(k)} disabled={S.done} className="h-tile" style={{ display: 'flex', flexDirection: 'column', minHeight: '146px', padding: '16px', border: '1px dashed rgba(var(--line-rgb),.22)', borderRadius: '12px', background: 'var(--panel)', textAlign: 'left', opacity: S.done ? 0.5 : 1, transition: 'border-color .2s,transform .2s' }}>
                        <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                          <span style={{ width: '22px', height: '22px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '5px', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: '11px', color: 'var(--mute)' }}>{k + 1}</span>
                          <span style={{ fontFamily: MONO, fontSize: '10.5px', color: 'var(--dim)' }}>{wording('2am', 'ui-4-min')}</span>
                        </span>
                        <span style={{ marginTop: '14px', fontSize: '15.5px', fontWeight: 500, lineHeight: 1.3 }} data-source="author">{c.l}</span>
                        <span style={{ marginTop: 'auto', paddingTop: '12px', fontFamily: MONO, fontSize: '20px', letterSpacing: '.2em', color: 'var(--faint)' }}>····</span>
                      </button>
                    );
                  }
                  const tag: [string, string] = !S.done ? ['', 'var(--mute)'] : c.cls === 'culprit' ? [wording('2am', 'tile-culprit'), 'var(--green)'] : c.cls === 'support' ? [wording('2am', 'tile-support'), 'var(--yellow)'] : [wording('2am', 'tile-noise'), 'var(--dim)'];
                  const bc = !S.done ? 'rgba(var(--line-rgb),.16)' : c.cls === 'culprit' ? 'var(--green)' : c.cls === 'support' ? 'color-mix(in oklch, var(--yellow) 60%, transparent)' : 'rgba(var(--line-rgb),.12)';
                  const bg = !S.done ? 'var(--panel2)' : c.cls === 'culprit' ? 'color-mix(in oklch, var(--green) 10%, var(--panel))' : c.cls === 'support' ? 'color-mix(in oklch, var(--yellow) 7%, var(--panel))' : 'var(--panel)';
                  return (
                    <div key={c.id} style={{ display: 'flex', flexDirection: 'column', minHeight: '146px', padding: '16px', border: `1px solid ${bc}`, borderRadius: '12px', background: bg, animation: 's2-flip .35s ease both', transition: 'border-color .4s,background .4s' }}>
                      <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--mute)' }}>{k + 1} {wording('2am', 'ui-read')} {S.order.indexOf(c) + 1}</span>
                        <span style={{ fontFamily: MONO, fontSize: '10px', letterSpacing: '.12em', textTransform: 'uppercase', color: tag[1] }}>{tag[0]}</span>
                      </span>
                      <span style={{ marginTop: '10px', fontSize: '14px', color: 'var(--mute)' }} data-source="author">{c.l}</span>
                      <span style={{ marginTop: '4px', fontSize: '24px', fontWeight: 600, letterSpacing: '-.02em', lineHeight: 1.15 }} data-source="author">{c.v}</span>
                      <span style={{ marginTop: 'auto', paddingTop: '10px', fontFamily: SERIF, fontSize: '14px', lineHeight: 1.45, color: 'var(--ink3)' }} data-source="author">{c.n}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                <span style={h2}>{wording('2am', 'ui-diagnosis')}</span>
                <span style={hint}>{S.reads === 0 ? wording('2am', 'diagnosis-hint-none') : S.reads < 2 ? wording('2am', 'diagnosis-hint-one') : wording('2am', 'diagnosis-hint-more')}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: '8px', marginTop: '12px' }}>
                {I.dx.map((o, k) => this.renderOpt(o, k, S.dxIdx, dxLocked, () => this.pickDx(k)))}
              </div>
            </div>

            {S.dxIdx !== null && I.dx[S.dxIdx].ok && (
              <div ref={this.actRef} style={{ animation: 's2-rise .4s ease both' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <span style={h2}>{wording('2am', 'ui-right-culprit-now-the-action')}</span>
                  <span style={hint}>{wording('2am', 'ui-the-action-follows-the-cause')}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: '8px', marginTop: '12px' }}>
                  {I.act.map((o, k) => this.renderOpt(o, k, S.actIdx, actLocked, () => this.pickAct(k)))}
                </div>
              </div>
            )}

            {res && (
              <div ref={this.resRef} style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 36px', alignItems: 'center', padding: 'clamp(20px,3vw,32px)', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '18px', background: 'linear-gradient(160deg,var(--card-a),var(--card-b))', boxShadow: '0 40px 80px -40px rgba(var(--shadow-rgb),calc(.85 * var(--shadow-k)))', animation: 's2-rise .45s ease both' }}>
                <ScoreArc shown={S.disp} color={rb[1]} label={wording('2am', 'band-label', { band: bandName })} width="220px" knobFill="var(--card-b)" />
                <div style={{ flex: '1 1 300px', minWidth: 0 }}>
                  <div style={{ fontSize: 'clamp(22px,2.4vw,30px)', fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.15 }}>{res.title}</div>
                  <p style={{ margin: '10px 0 0', fontFamily: SERIF, fontSize: '17px', lineHeight: 1.55, color: 'var(--mute)' }}>{res.sub}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', marginTop: '16px' }}>
                    <span style={{ display: 'flex', gap: '4px' }}>{squares.map((c, i) => <span key={i} style={{ width: '16px', height: '16px', borderRadius: '4px', background: cellBg(c) }} />)}</span>
                    <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{wording('2am', 'result-reads-clock', { reads: readsText, clock })}</span>
                  </div>
                  {S.showPar && <div style={{ marginTop: '14px', padding: '10px 14px', borderRadius: '8px', background: 'rgba(var(--line-rgb),.05)', fontFamily: MONO, fontSize: '12.5px', color: 'var(--ink3)', animation: 's2-rise .35s ease both' }}>{wording('2am', 'result-par', { par: I.par, line: I.parline })}</div>}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '18px' }}>
                    <button type="button" onClick={this.race} className="h-accent" style={{ padding: '11px 16px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '9px', background: 'none', fontSize: '14px', fontWeight: 500, whiteSpace: 'nowrap' }}>{wording('2am', 'ui-watch-a-replay')}</button>
                    <button type="button" onClick={() => { this.setState({ debriefShown: true }); this.later(() => this.scrollTo(this.debriefRef.current), 60); }} className="h-accent" style={{ padding: '11px 16px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '9px', background: 'none', fontSize: '14px', fontWeight: 500, whiteSpace: 'nowrap' }}>{wording('2am', 'ui-debrief')}</button>
                    <button type="button" onClick={() => this.copy(this.shareText)} className="h-soft12" style={{ padding: '11px 16px', border: 0, borderRadius: '9px', background: 'rgba(var(--line-rgb),.07)', fontSize: '14px', fontWeight: 500, whiteSpace: 'nowrap' }}>{wording('2am', 'ui-copy-result')}</button>
                    <button type="button" onClick={this.next} className="h-fill" style={{ padding: '11px 18px', border: 0, borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '14px', fontWeight: 600, whiteSpace: 'nowrap' }}>{S.idx < 2 ? wording('2am', 'next-incident') : wording('2am', 'shift-report-button')}</button>
                  </div>
                </div>
              </div>
            )}

            {S.ioShown && (
              <div style={{ padding: '20px 22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: '#0b0d10', color: '#dfe3dc', fontFamily: MONO, fontSize: '13.5px', lineHeight: 1.7, animation: 's2-rise .35s ease both' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '11px', color: '#7d828a' }}>
                  <span>{wording('2am', 'ui-replay-same-board-same-counters')}</span>
                  <span>{S.ioTyping ? wording('2am', 'replay-running') : wording('2am', 'replay-done', { par: I.par })}</span>
                </div>
                {S.ioLines.map((l, i) =>
                  l.k === 'gap' ? <div key={i} style={{ height: '10px' }} />
                    : l.k === 'v' ? <div key={i} style={{ padding: '10px 14px', borderLeft: '2px solid #cfef46', background: 'rgba(207,239,70,.08)', color: '#eceee8', fontFamily: SANS, fontSize: '15.5px', lineHeight: 1.55, animation: 's2-rise .25s ease both' }}>{l.t}</div>
                      : l.k === 'c' ? (
                        <div key={i} style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                          {l.items!.map((it) => <span key={it} style={{ padding: '3px 9px', border: '1px solid rgba(236,238,232,.18)', borderRadius: '999px', fontSize: '11px', color: '#cfef46' }}>{it}</span>)}
                        </div>
                      ) : <div key={i} style={{ color: '#9ba0a7', animation: 's2-rise .25s ease both' }}>{l.t}</div>,
                )}
              </div>
            )}

            {S.debriefShown && (
              <article ref={this.debriefRef} style={{ padding: 'clamp(20px,3vw,32px)', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '16px', background: 'var(--panel)', animation: 's2-rise .35s ease both' }}>
                <div style={{ fontFamily: MONO, fontSize: '11.5px', letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--accent)' }}>{wording('2am', 'debrief-title', { chapter: I.chapter })}</div>
                {deb.blocks.map((b, i) =>
                  'h' in b ? <h3 key={i} style={{ margin: '14px 0 0', fontSize: '24px', fontWeight: 600, letterSpacing: '-.02em' }}>{b.h}</h3>
                    : <p key={i} style={{ margin: '14px 0 0', maxWidth: '72ch', fontFamily: SERIF, fontSize: '17.5px', lineHeight: 1.7, color: 'var(--ink2)', textWrap: 'pretty' }}>
                      {b.parts.map((p, j) => (p.b ? <b key={j} style={{ fontWeight: 600, color: 'var(--ink)' }}>{p.t}</b> : <span key={j}>{p.t}</span>))}
                    </p>,
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '20px' }}>
                  {deb.cites.map((c) => {
                    const href = citeHref(c);
                    const chip: React.CSSProperties = { padding: '6px 12px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '999px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--ink3)', whiteSpace: 'nowrap' };
                    return href ? <Link key={c} href={href} data-cite className="h-accent" style={chip}>{c} →</Link> : <span key={c} style={chip}>{c}</span>;
                  })}
                </div>
              </article>
            )}
          </section>
        </div>
      </main>
    );
  }

  renderShift() {
    const wording = this.props.wording;
    const S = this.state, sh = S.shift ?? { avg: 0, total: 0, solved: 0, grade: '', gline: '', badges: [], sub: '' }, b = band(sh.avg);
    const live = S.board.status === 'live' && S.board.data;
    const bandWord = { green: wording('2am', 'band-green'), yellow: wording('2am', 'band-yellow'), orange: wording('2am', 'band-orange'), red: wording('2am', 'band-red') };
    const bandName = bandWord[b[0] as keyof typeof bandWord];
    const me = S.playerName || 'guest';
    // Live: tonight's real top of the board, plus your row when you sit below it. Offline: the
    // design's scripted sample, labelled as such.
    let rows: { rank: number; handle: string; score: number; you: boolean }[];
    if (live) {
      const d = S.board.data!;
      rows = d.top.map((r, i) => ({ rank: i + 1, handle: r.handle, score: r.score, you: r.handle === me }));
      if (!rows.some((r) => r.you)) rows.push({ rank: d.rank, handle: me, score: d.best, you: true });
    } else {
      rows = [...SAMPLE_BOARD.map(([handle, score]) => ({ handle, score, you: false })), { handle: wording('2am', 'board-you', { handle: me }), score: sh.avg, you: true }]
        .sort((x, y) => y.score - x.score).map((r, i) => ({ ...r, rank: i + 1 }));
    }
    const board = S.board.data;
    const rank = board ? board.rank : 0, total = board ? board.total : 0, beaten = board ? board.beaten : 0;
    const shiftRows = S.shiftDone.filter((d): d is Done => !!d).map((d) => ({ d, readsText: d.reads + ' ' + (d.reads === 1 ? wording('2am', 'unit-read') : wording('2am', 'unit-reads')) }));
    const boardNote = S.board.status === 'loading' ? wording('2am', 'board-posting') : live ? wording('2am', 'board-live', { rank, total, beaten }) : wording('2am', 'board-offline');
    return (
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: 'clamp(36px,5vw,72px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
        <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--accent)' }}>{wording('2am', 'ui-shift-report')} {S.finalClock}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: 'clamp(28px,5vw,64px)', marginTop: '20px', alignItems: 'center' }}>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: 'clamp(40px,5.5vw,72px)', fontWeight: 600, letterSpacing: '-.045em', lineHeight: 1 }}>{sh.grade}</h1>
            <p style={{ margin: '16px 0 0', fontFamily: SERIF, fontSize: '19px', lineHeight: 1.55, color: 'var(--mute)', textWrap: 'pretty' }}>{sh.gline}</p>
            <p style={{ margin: '12px 0 0', fontSize: '15px', lineHeight: 1.6, color: 'var(--mute)' }}>{sh.sub}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '20px' }}>
              {sh.badges.map((x) => <span key={x} style={{ padding: '6px 12px', border: '1px solid color-mix(in oklch,var(--accent-fill) 45%,transparent)', borderRadius: '999px', background: 'color-mix(in oklch,var(--accent-fill) 8%,transparent)', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)', whiteSpace: 'nowrap' }}>✓ {x}</span>)}
            </div>
          </div>
          <div style={{ justifySelf: 'center', width: '100%', maxWidth: '340px' }}>
            <ScoreArc shown={S.shDisp} color={b[1]} label={wording('2am', 'shift-score-label', { band: bandName })} width="100%" knobFill="var(--bg)" big />
          </div>
        </div>
        <div style={{ marginTop: 'clamp(36px,5vw,56px)', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
          {shiftRows.map(({ d, readsText }, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '40px minmax(0,1fr) auto auto', gap: '16px', alignItems: 'center', padding: '18px 4px', borderBottom: '1px solid rgba(var(--line-rgb),.1)' }}>
              <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>{'0' + (i + 1)}</span>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: '17px', fontWeight: 500 }}>{d.name}</span>
                <span style={{ display: 'flex', gap: '3px', marginTop: '8px' }}>{d.cells.map((c, j) => <span key={j} style={{ width: '12px', height: '12px', borderRadius: '3px', background: cellBg(c) }} />)}</span>
              </span>
              <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)', whiteSpace: 'nowrap' }}>{wording('2am', 'shift-row-reads', { reads: readsText, par: d.par })}</span>
              <span style={{ minWidth: '44px', textAlign: 'right', fontSize: '24px', fontWeight: 600, color: band(d.score)[1] }}>{d.score}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,380px),1fr))', gap: '16px', marginTop: '28px' }}>
          <div style={{ padding: '22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontSize: '18px', fontWeight: 600 }}>{wording('2am', 'ui-tonight-s-board')}</span>
              <span style={{ fontFamily: MONO, fontSize: '11px', color: live ? 'var(--accent)' : 'var(--dim)' }}>{boardNote}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: '12px' }}>
              {rows.map((r) => (
                <div key={r.rank + r.handle} style={{ display: 'grid', gridTemplateColumns: '34px minmax(0,1fr) auto', gap: '12px', alignItems: 'center', padding: '9px 10px', borderRadius: '8px', background: r.you ? 'color-mix(in oklch, var(--accent-fill) 10%, transparent)' : 'transparent', fontFamily: MONO, fontSize: '13px' }}>
                  <span style={{ color: 'var(--dim)' }}>{String(r.rank).padStart(2, '0')}</span>
                  <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: r.you ? 'var(--accent)' : 'var(--ink3)' }}>{r.handle}</span>
                  <span style={{ color: band(r.score)[1] }}>{r.score}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', padding: '22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)' }}>
            <span style={{ fontSize: '18px', fontWeight: 600 }}>{wording('2am', 'ui-share-the-shift')}</span>
            <pre style={{ margin: '14px 0 0', padding: '16px', borderRadius: '10px', background: 'var(--bg)', fontFamily: MONO, fontSize: '13px', lineHeight: 1.7, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', color: 'var(--ink3)' }}>{this.shiftText}</pre>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: 'auto', paddingTop: '16px' }}>
              <button type="button" onClick={() => this.copy(this.shiftText)} className="h-soft12" style={{ padding: '12px 18px', border: 0, borderRadius: '9px', background: 'rgba(var(--line-rgb),.08)', fontSize: '14px', fontWeight: 500 }}>{wording('2am', 'ui-copy')}</button>
              <button type="button" onClick={this.runAgain} className="h-fill" style={{ padding: '12px 18px', border: 0, borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '14px', fontWeight: 600 }}>{wording('2am', 'ui-run-it-again')}</button>
              <Link href="/" className="h-accent" style={{ padding: '12px 18px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '9px', fontSize: '14px', fontWeight: 500 }}>{wording('2am', 'ui-back-to-isvara')}</Link>
            </div>
          </div>
        </div>
      </main>
    );
  }
}

/** The 2am game. The words come from wording/2am.md through the page's provider. */
export function TwoAm() {
  const wording = useWording();
  return <TwoAmGame wording={wording} />;
}

/** The four-band score arc the result card and the shift report share. */
function ScoreArc({ shown, color, label, width, knobFill, big }: { shown: number; color: string; label: string; width: string; knobFill: string; big?: boolean }) {
  const ARCS: [string, string][] = [
    ['M44.8 207.8 A120 120 0 0 1 44.8 92.2', 'var(--red)'], ['M47.4 87.8 A120 120 0 0 1 147.5 30.0', 'var(--orange)'],
    ['M152.5 30.0 A120 120 0 0 1 252.6 87.8', 'var(--yellow)'], ['M255.2 92.2 A120 120 0 0 1 255.2 207.8', 'var(--green)'],
  ];
  return (
    <div style={{ position: 'relative', flex: big ? undefined : '0 0 220px', width, aspectRatio: '300/236' }}>
      <svg viewBox="0 0 300 236" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
        {ARCS.map(([d, c]) => <path key={d} d={d} strokeWidth="10" opacity=".2" style={{ fill: 'none', stroke: c }} />)}
        <path d="M46.1 210.0 A120 120 0 1 1 253.9 210.0" pathLength={100} strokeWidth="10" style={{ fill: 'none', stroke: color, strokeDasharray: `${Math.max(shown, 0.01)} 100` }} />
        <g style={{ transformOrigin: '150px 150px', transform: `rotate(${(shown * 2.4).toFixed(1)}deg)` }}>
          <circle cx="46.1" cy="210" r="9" strokeWidth="3" style={{ fill: knobFill, stroke: color }} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: big ? '34%' : '36%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <span style={{ fontSize: big ? 'clamp(64px,8vw,96px)' : '64px', fontWeight: 600, letterSpacing: '-.05em', lineHeight: 0.9, fontVariantNumeric: 'tabular-nums' }}>{shown}</span>
        <span style={{ marginTop: big ? '10px' : '8px', fontFamily: MONO, fontSize: big ? '12px' : '11.5px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{label}</span>
      </div>
    </div>
  );
}
