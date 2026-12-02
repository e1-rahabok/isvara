'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { Panel, D, INK, SEV } from '../shared';

type Scenario = { c: readonly [string, string, string, string]; stop: boolean; why: string };

// Verbatim from the prototype's setupPoll(): the audience-poll scenarios for the provisioning rule.
const POLLS: readonly Scenario[] = [
  {
    c: ['Capacity · Orange', 'Performance · Orange', 'Risk · 55%', 'Prod cluster'],
    stop: true,
    why: 'both dimensions orange and Prod risk is above 50%. STOP.',
  },
  {
    c: ['Capacity · Green', 'Performance · Orange', 'Risk · 40%', 'Prod cluster'],
    stop: false,
    why: 'only one dimension is orange, so risk is never consulted. PROVISION.',
  },
  {
    c: ['Capacity · Orange', 'Performance · Orange', 'Risk · 80% red', 'Non-prod cluster'],
    stop: true,
    why: 'non-prod tolerates orange risk, but 80% is red. STOP.',
  },
];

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

const PERCENTILE =
  '144 data points in 12 hours, so the 95th percentile lands on the 36th-worst minute. ' +
  "An average would smooth away exactly the spike you're trying to catch.";

export default function StopProvisioningDetail() {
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
        <div style={label(SEV.red)}>No</div>
        <div style={BODY}>
          Either Capacity or Performance is <span style={{ color: SEV.red }}>red</span>.
        </div>
      </div>
      <div style={ROW_NEXT}>
        <div style={label(SEV.orange)}>Check</div>
        <div style={BODY}>
          Both <span style={{ color: SEV.orange }}>orange</span> → go to Performance Risk. Prod:{' '}
          <span style={{ color: SEV.orange }}>orange</span> or{' '}
          <span style={{ color: SEV.red }}>red</span> → no. Non-prod:{' '}
          <span style={{ color: SEV.red }}>red</span> → no.
        </div>
      </div>
      <div style={ROW_NEXT}>
        <div style={label(INK.accent)}>Yes</div>
        <div style={BODY}>Every other permutation.</div>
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
          36
        </div>
        <div style={{ flex: 1, fontSize: 26, lineHeight: 1.45, color: INK.text2 }}>
          {PERCENTILE}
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
              Play the machine
            </div>
            <span style={{ fontFamily: D, fontSize: 27, color: INK.faint }}>
              Scenario {i + 1} of {POLLS.length}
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
            next scenario ▸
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
            Provision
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
            Stop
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
            ? (verdict.ok ? '✓ You matched the machine — ' : '✗ The machine disagrees — ') +
              verdict.why
            : 'Poll the room, then answer.'}
        </div>
      </div>
    </Panel>
  );
}
