import type { ReactNode } from 'react';
import { Fragment } from 'react';
import { Chip, BlockGrid, SEV, INK, D } from './shared';
import { useWording, type Wording } from '@/site-logic/wording/WordingProvider';
import type { NodeId } from './story';

// The card fronts. Every card shares one shape (kicker + guide link, title, lede, footer), so they
// are data rather than fifteen components; only the premise card, which opens the talk, is bespoke.

export type CardDef = {
  kicker: string;
  kickerColor: string;
  border: string;
  title: string;
  titleSize: number;
  titleLead?: number;
  lede: ReactNode;
  footer: ReactNode;
};

const accentChip = { color: INK.accent, border: 'rgba(var(--at-accent-rgb, 53,227,161),.35)' };
const redChip = { color: SEV.red, border: 'rgba(var(--at-red-rgb, 255,111,100),.35)' };
const amberChip = { color: SEV.amber, border: 'rgba(var(--at-amber-rgb, 255,206,106),.35)' };

/** The four-band severity ramp used as the contention card's footer. */
function Ramp() {
  return (
    <div style={{ display: 'flex', gap: 6, marginTop: 24 }}>
      {[
        'rgba(var(--at-green-rgb, 76,227,147),.85)',
        'rgba(var(--at-yellow-rgb, 232,210,77),.8)',
        'rgba(var(--at-orange-rgb, 255,166,77),.85)',
        'rgba(var(--at-red-rgb, 255,111,100),.9)',
      ].map((bg) => (
        <div key={bg} style={{ flex: 1, height: 14, background: bg, borderRadius: 2 }} />
      ))}
    </div>
  );
}

type Sev = keyof typeof SEV;
const G = 'green', Y = 'yellow', O = 'orange', R = 'red', P = 'pink', X = 'grey';

// Read the stop-provisioning matrix bottom-left to top-right: capacity worsens rightwards,
// performance worsens upwards, and the red column is the "production is stricter" edge.
const STOP_CELLS: Sev[] = [
  R, R, R, R,
  O, O, O, R,
  Y, Y, O, R,
  G, Y, O, R,
];

// The imbalance grid: pink is "high hosts with nowhere to migrate to", grey is wasted capacity.
const IMBALANCE_CELLS: Sev[] = [
  R, P, P, P, P, O,
  R, P, P, P, O, Y,
  R, P, P, O, Y, Y,
  R, P, O, Y, Y, Y,
  R, O, Y, Y, Y, Y,
  G, X, X, X, X, X,
];

/** A wording entry read with each {name} filled as [name], then swapped for a piece of the card. */
const rich = (text: string, parts: Record<string, ReactNode>) =>
  text.split(/(\[\w+\])/).map((p, i) => <Fragment key={i}>{parts[p.slice(1, -1)] ?? p}</Fragment>);

const chips = (items: (string | { t: string; c: { color: string; border: string } })[]) => (
  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 24 }}>
    {items.map((it) =>
      typeof it === 'string' ? <Chip key={it}>{it}</Chip> : <Chip key={it.t} {...it.c}>{it.t}</Chip>,
    )}
  </div>
);

export function cards(wording: Wording): Record<Exclude<NodeId, 'premise'>, CardDef> {
  return {
    incident: {
      kicker: wording('tool-advanced-troubleshooting', 'card-incident-kicker'), kickerColor: SEV.red, border: 'rgba(var(--at-red-rgb, 255,111,100),.3)',
      title: wording('tool-advanced-troubleshooting', 'card-incident-title'), titleSize: 58,
      lede: wording('tool-advanced-troubleshooting', 'card-incident-lede'),
      footer: chips([{ t: wording('tool-advanced-troubleshooting', 'card-incident-chip-1'), c: { color: INK.text2, border: INK.edge } }, { t: wording('tool-advanced-troubleshooting', 'card-incident-chip-2'), c: accentChip }]),
    },
    availability: {
      kicker: wording('tool-advanced-troubleshooting', 'card-availability-kicker'), kickerColor: INK.accent2, border: 'rgba(var(--at-accent2-rgb, 92,234,208),.28)',
      title: wording('tool-advanced-troubleshooting', 'card-availability-title'), titleSize: 58,
      lede: wording('tool-advanced-troubleshooting', 'card-availability-lede'),
      footer: chips([{ t: wording('tool-advanced-troubleshooting', 'card-availability-chip-1'), c: redChip }, { t: wording('tool-advanced-troubleshooting', 'card-availability-chip-2'), c: amberChip }, { t: wording('tool-advanced-troubleshooting', 'card-availability-chip-3'), c: accentChip }]),
    },
    'codifying-incident': {
      kicker: wording('tool-advanced-troubleshooting', 'card-codifying-incident-kicker'), kickerColor: INK.accent2, border: 'rgba(var(--at-accent2-rgb, 92,234,208),.22)',
      title: wording('tool-advanced-troubleshooting', 'card-codifying-incident-title'), titleSize: 52, titleLead: 1.06,
      lede: rich(wording('tool-advanced-troubleshooting', 'card-codifying-incident-lede', { emphasis: '[emphasis]' }), { emphasis: <em style={{ fontStyle: 'italic', color: INK.text }}>{wording('tool-advanced-troubleshooting', 'card-codifying-incident-lede-emphasis')}</em> }),
      footer: chips([{ t: wording('tool-advanced-troubleshooting', 'card-codifying-incident-chip-1'), c: accentChip }, { t: wording('tool-advanced-troubleshooting', 'card-codifying-incident-chip-2'), c: accentChip }]),
    },
    'performance-troubleshooting': {
      kicker: wording('tool-advanced-troubleshooting', 'card-performance-troubleshooting-kicker'), kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.28)',
      title: wording('tool-advanced-troubleshooting', 'card-performance-troubleshooting-title'), titleSize: 58,
      lede: wording('tool-advanced-troubleshooting', 'card-performance-troubleshooting-lede'),
      footer: chips([{ t: wording('tool-advanced-troubleshooting', 'card-performance-troubleshooting-chip-1'), c: redChip }, { t: wording('tool-advanced-troubleshooting', 'card-performance-troubleshooting-chip-2'), c: amberChip }, { t: wording('tool-advanced-troubleshooting', 'card-performance-troubleshooting-chip-3'), c: accentChip }]),
    },
    performance: {
      kicker: wording('tool-advanced-troubleshooting', 'card-performance-kicker'), kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.34)',
      title: wording('tool-advanced-troubleshooting', 'card-performance-title'), titleSize: 58,
      lede: wording('tool-advanced-troubleshooting', 'card-performance-lede'),
      footer: chips([{ t: wording('tool-advanced-troubleshooting', 'card-performance-chip-1'), c: accentChip }, wording('tool-advanced-troubleshooting', 'card-performance-chip-2'), wording('tool-advanced-troubleshooting', 'card-performance-chip-3'), wording('tool-advanced-troubleshooting', 'card-performance-chip-4'), wording('tool-advanced-troubleshooting', 'card-performance-chip-5')]),
    },
    'performance-metrics': {
      kicker: wording('tool-advanced-troubleshooting', 'card-performance-metrics-kicker'), kickerColor: INK.accent, border: 'rgba(var(--at-accent-rgb, 53,227,161),.3)',
      title: wording('tool-advanced-troubleshooting', 'card-performance-metrics-title'), titleSize: 58,
      lede: wording('tool-advanced-troubleshooting', 'card-performance-metrics-lede'),
      footer: <Ramp />,
    },
    capacity: {
      kicker: wording('tool-advanced-troubleshooting', 'card-capacity-kicker'), kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.28)',
      title: wording('tool-advanced-troubleshooting', 'card-capacity-title'), titleSize: 58,
      lede: rich(wording('tool-advanced-troubleshooting', 'card-capacity-lede', { emphasis: '[emphasis]' }), { emphasis: <em style={{ fontStyle: 'italic', color: INK.text }}>{wording('tool-advanced-troubleshooting', 'card-capacity-lede-emphasis')}</em> }),
      footer: chips([wording('tool-advanced-troubleshooting', 'card-capacity-chip-1'), wording('tool-advanced-troubleshooting', 'card-capacity-chip-2'), wording('tool-advanced-troubleshooting', 'card-capacity-chip-3'), wording('tool-advanced-troubleshooting', 'card-capacity-chip-4')]),
    },
    configuration: {
      kicker: wording('tool-advanced-troubleshooting', 'card-configuration-kicker'), kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.22)',
      title: wording('tool-advanced-troubleshooting', 'card-configuration-title'), titleSize: 58,
      lede: wording('tool-advanced-troubleshooting', 'card-configuration-lede'),
      footer: chips([wording('tool-advanced-troubleshooting', 'card-configuration-chip-1'), wording('tool-advanced-troubleshooting', 'card-configuration-chip-2'), wording('tool-advanced-troubleshooting', 'card-configuration-chip-3')]),
    },
    'capacity-management': {
      kicker: wording('tool-advanced-troubleshooting', 'card-capacity-management-kicker'), kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.28)',
      title: wording('tool-advanced-troubleshooting', 'card-capacity-management-title'), titleSize: 52, titleLead: 1.06,
      lede: rich(wording('tool-advanced-troubleshooting', 'card-capacity-management-lede', { first: '[first]', second: '[second]' }), { first: <span style={{ color: INK.accent }}>{wording('tool-advanced-troubleshooting', 'card-capacity-management-lede-first')}</span>, second: <span style={{ color: SEV.red }}>{wording('tool-advanced-troubleshooting', 'card-capacity-management-lede-second')}</span> }),
      footer: chips([{ t: wording('tool-advanced-troubleshooting', 'card-capacity-management-chip-1'), c: accentChip }, { t: wording('tool-advanced-troubleshooting', 'card-capacity-management-chip-2'), c: accentChip }, { t: wording('tool-advanced-troubleshooting', 'card-capacity-management-chip-3'), c: redChip }, { t: wording('tool-advanced-troubleshooting', 'card-capacity-management-chip-4'), c: redChip }]),
    },
    'stop-provisioning': {
      kicker: wording('tool-advanced-troubleshooting', 'card-stop-provisioning-kicker'), kickerColor: SEV.red, border: 'rgba(var(--at-red-rgb, 255,111,100),.3)',
      title: wording('tool-advanced-troubleshooting', 'card-stop-provisioning-title'), titleSize: 52, titleLead: 1.06,
      lede: wording('tool-advanced-troubleshooting', 'card-stop-provisioning-lede'),
      footer: <BlockGrid cells={STOP_CELLS} cols={4} rowHeight={26} gap={4} width={230} alpha={{ red: 0.85, orange: 0.8, yellow: 0.75, green: 0.8 }} />,
    },
    'risk-metrics': {
      kicker: wording('tool-advanced-troubleshooting', 'card-risk-metrics-kicker'), kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.28)',
      title: wording('tool-advanced-troubleshooting', 'card-risk-metrics-title'), titleSize: 58,
      lede: wording('tool-advanced-troubleshooting', 'card-risk-metrics-lede'),
      footer: chips([wording('tool-advanced-troubleshooting', 'card-risk-metrics-chip-1'), wording('tool-advanced-troubleshooting', 'card-risk-metrics-chip-2'), wording('tool-advanced-troubleshooting', 'card-risk-metrics-chip-3'), { t: wording('tool-advanced-troubleshooting', 'card-risk-metrics-chip-4'), c: accentChip }]),
    },
    'cluster-imbalance': {
      kicker: wording('tool-advanced-troubleshooting', 'card-cluster-imbalance-kicker'), kickerColor: SEV.pink, border: 'rgba(var(--at-pink-rgb, 255,92,196),.3)',
      title: wording('tool-advanced-troubleshooting', 'card-cluster-imbalance-title'), titleSize: 52, titleLead: 1.06,
      lede: wording('tool-advanced-troubleshooting', 'card-cluster-imbalance-lede'),
      footer: <BlockGrid cells={IMBALANCE_CELLS} cols={6} rowHeight={20} gap={3} width={230} alpha={{ red: 0.85, pink: 0.65, orange: 0.8, yellow: 0.75, green: 0.85, grey: 0.5 }} />,
    },
    'advanced-ops': {
      kicker: wording('tool-advanced-troubleshooting', 'card-advanced-ops-kicker'), kickerColor: INK.accent, border: 'rgba(var(--at-accent-rgb, 53,227,161),.32)',
      title: wording('tool-advanced-troubleshooting', 'card-advanced-ops-title'), titleSize: 52, titleLead: 1.06,
      lede: wording('tool-advanced-troubleshooting', 'card-advanced-ops-lede'),
      footer: chips([{ t: wording('tool-advanced-troubleshooting', 'card-advanced-ops-chip-1'), c: redChip }, { t: wording('tool-advanced-troubleshooting', 'card-advanced-ops-chip-2'), c: accentChip }]),
    },
    alerts: {
      kicker: wording('tool-advanced-troubleshooting', 'card-alerts-kicker'), kickerColor: INK.accent, border: 'rgba(var(--at-accent-rgb, 53,227,161),.24)',
      title: wording('tool-advanced-troubleshooting', 'card-alerts-title'), titleSize: 58,
      lede: wording('tool-advanced-troubleshooting', 'card-alerts-lede'),
      footer: chips([wording('tool-advanced-troubleshooting', 'card-alerts-chip-1'), wording('tool-advanced-troubleshooting', 'card-alerts-chip-2'), wording('tool-advanced-troubleshooting', 'card-alerts-chip-3'), { t: wording('tool-advanced-troubleshooting', 'card-alerts-chip-4'), c: redChip }]),
    },
  };
}

/** The opening card: wider, taller type, and it carries the talk's thesis rather than chips. */
export function PremiseCard({ link }: { link: ReactNode }) {
  const wording = useWording();
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 20 }}>
        <div style={{ fontFamily: D, fontSize: 27, fontWeight: 600, letterSpacing: '.16em', textTransform: 'uppercase', color: INK.accent }}>
          {wording('tool-advanced-troubleshooting', 'premise-kicker')}
        </div>
        {link}
      </div>
      <div style={{ fontFamily: D, fontSize: 76, fontWeight: 600, letterSpacing: '-.03em', lineHeight: 1.02, color: INK.text, marginTop: 20 }}>
        {wording('tool-advanced-troubleshooting', 'premise-title')}
      </div>
      <div style={{ fontFamily: D, fontSize: 30, fontWeight: 500, color: INK.text3, marginTop: 14 }}>
        {wording('tool-advanced-troubleshooting', 'premise-subtitle')}
      </div>
      <div style={{ height: 1, background: 'rgba(var(--at-line, 255,255,255),.12)', margin: '30px 0 26px' }} />
      <div style={{ fontSize: 38, lineHeight: 1.3, color: INK.text }}>
        {rich(wording('tool-advanced-troubleshooting', 'premise-thesis', { emphasis: '[emphasis]' }), { emphasis: <em style={{ color: INK.accent, fontStyle: 'italic' }}>{wording('tool-advanced-troubleshooting', 'premise-thesis-emphasis')}</em> })}
      </div>
    </>
  );
}
