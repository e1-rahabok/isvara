'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { Panel, D, INK, SEV } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

type Scenario = { c: readonly [string, string, string, string]; stop: boolean; why: string };

// Verbatim from the prototype's setupPoll(): the audience-poll scenarios for the provisioning rule.
function polls(wording: ReturnType<typeof useWording>): readonly Scenario[] {
  return [
    {
      c: [wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-1-a'), wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-1-b'), wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-1-c'), wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-1-d')],
      stop: true,
      why: wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-1-why'),
    },
    {
      c: [wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-2-a'), wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-2-b'), wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-2-c'), wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-2-d')],
      stop: false,
      why: wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-2-why'),
    },
    {
      c: [wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-3-a'), wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-3-b'), wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-3-c'), wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-3-d')],
      stop: true,
      why: wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-poll-3-why'),
    },
  ];
}

const ROW: CSSProperties = { display: 'flex', gap: 24, alignItems: 'flex-start' };
const ROW_NEXT: CSSProperties = {
  ...ROW,
  marginTop: 12,
  paddingTop: 12,
  borderTop: `1px solid ${INK.hairSoft}`,
};
const BODY: CSSProperties = { flex: 1, fontSize: 27, lineHeight: 1.4, color: INK.text };
const CHIP: CSSProperties = {
  fontFamily: D,
  fontSize: 27,
  padding: '6px 15px',
  border: '1px solid rgba(var(--at-line, 255,255,255),.18)',
  borderRadius: 100,
  color: INK.text,
};
const ANSWER: CSSProperties = {
  fontFamily: D,
  fontSize: 26,
  fontWeight: 600,
  padding: '8px 22px',
  borderRadius: 100,
  cursor: 'pointer',
};

function label(color: string): CSSProperties {
  return { fontFamily: D, fontSize: 30, fontWeight: 600, color, flex: '0 0 110px', textTransform: 'uppercase' };
}

export default function StopProvisioningDetail() {
  const wording = useWording();
  const POLLS = polls(wording);
  const [i, setI] = useState(0);
  // `turn` only exists to remount the verdict line so the riseIn keyframe replays, as the
  // prototype does by clearing and reassigning style.animation.
  const [turn, setTurn] = useState(0);
  const [verdict, setVerdict] = useState<{ ok: boolean; why: string } | null>(null);

  const p = POLLS[i];

  function answer(saidStop: boolean) {
    setVerdict({ ok: saidStop === p.stop, why: p.why });
    setTurn((t) => t + 1);
  }

  function next() {
    setI((n) => (n + 1) % POLLS.length);
    setVerdict(null);
    setTurn((t) => t + 1);
  }

  return (
    <Panel style={{ padding: '32px 36px' }}>
      <div style={ROW}>
        <div style={label(SEV.red)}>{wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-01')}</div>
        <div style={BODY}>
          {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-02')} <span style={{ color: SEV.red }}>{wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-03')}</span>{wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-04')}
        </div>
      </div>
      <div style={ROW_NEXT}>
        <div style={label(SEV.orange)}>{wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-05')}</div>
        <div style={BODY}>
          {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-06')} <span style={{ color: SEV.orange }}>{wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-07')}</span> {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-08')}{' '}
          <span style={{ color: SEV.orange }}>{wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-09')}</span> {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-10')}{' '}
          <span style={{ color: SEV.red }}>{wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-11')}</span> {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-12')}{' '}
          <span style={{ color: SEV.red }}>{wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-13')}</span> {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-14')}
        </div>
      </div>
      <div style={ROW_NEXT}>
        <div style={label(INK.accent)}>{wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-15')}</div>
        <div style={BODY}>{wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-16')}</div>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 30,
          alignItems: 'center',
          marginTop: 16,
          paddingTop: 16,
          borderTop: '1px solid rgba(var(--at-line, 255,255,255),.12)',
        }}
      >
        <div
          style={{
            fontFamily: D,
            fontSize: 84,
            fontWeight: 600,
            letterSpacing: '-.04em',
            lineHeight: 0.9,
            color: INK.accent,
          }}
        >
          {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-17')}
        </div>
        <div style={{ flex: 1, fontSize: 26, lineHeight: 1.45, color: INK.text2 }}>
          {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-percentile')}
        </div>
      </div>

      <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid rgba(var(--at-accent-rgb, 53,227,161),.3)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
            <div
              style={{
                fontFamily: D,
                fontSize: 27,
                fontWeight: 600,
                letterSpacing: '.14em',
                textTransform: 'uppercase',
                color: INK.accent,
              }}
            >
              {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-18')}
            </div>
            <span style={{ fontFamily: D, fontSize: 27, color: INK.faint }}>
              {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-19')} {i + 1} {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-20')} {POLLS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={next}
            style={{
              fontFamily: D,
              fontSize: 27,
              color: INK.text3,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              letterSpacing: '.06em',
              padding: '4px 0',
            }}
          >
            {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-21')}
          </button>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            marginTop: 12,
          }}
        >
          {p.c.map((c) => (
            <span key={c} style={CHIP}>
              {c}
            </span>
          ))}
          <span style={{ flex: 1 }} />
          <button
            type="button"
            onClick={() => answer(false)}
            style={{
              ...ANSWER,
              border: '1px solid rgba(var(--at-accent-rgb, 53,227,161),.45)',
              background: 'rgba(var(--at-accent-rgb, 53,227,161),.1)',
              color: INK.accent,
            }}
          >
            {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-22')}
          </button>
          <button
            type="button"
            onClick={() => answer(true)}
            style={{
              ...ANSWER,
              border: '1px solid rgba(var(--at-red-rgb, 255,111,100),.45)',
              background: 'rgba(var(--at-red-rgb, 255,111,100),.1)',
              color: SEV.red,
            }}
          >
            {wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-23')}
          </button>
        </div>
        <div
          key={turn}
          style={{
            fontSize: 27,
            lineHeight: 1.4,
            color: verdict ? (verdict.ok ? INK.accent : SEV.red) : INK.text3,
            marginTop: 10,
            minHeight: 34,
            animation: verdict ? 'atRiseIn .35s ease' : undefined,
          }}
        >
          {verdict
            ? (verdict.ok ? wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-matched') : wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-disagrees')) +
              ' ' +
              verdict.why
            : wording('tool-advanced-troubleshooting', 'detail-stop-provisioning-idle')}
        </div>
      </div>
    </Panel>
  );
}
