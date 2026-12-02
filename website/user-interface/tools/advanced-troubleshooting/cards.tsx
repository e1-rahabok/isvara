import type { ReactNode } from 'react';
import { Chip, BlockGrid, SEV, INK, D } from './shared';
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

const chips = (items: (string | { t: string; c: { color: string; border: string } })[]) => (
  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 24 }}>
    {items.map((it) =>
      typeof it === 'string' ? <Chip key={it}>{it}</Chip> : <Chip key={it.t} {...it.c}>{it.t}</Chip>,
    )}
  </div>
);

export const CARDS: Record<Exclude<NodeId, 'premise'>, CardDef> = {
  incident: {
    kicker: 'The Problem', kickerColor: SEV.red, border: 'rgba(var(--at-red-rgb, 255,111,100),.3)',
    title: 'Incident', titleSize: 58,
    lede: 'Only the first outage is forgiven.',
    footer: chips([{ t: '1st: troubleshoot + RCA', c: { color: INK.text2, border: INK.edge } }, { t: '2nd: alert → minutes', c: accentChip }]),
  },
  availability: {
    kicker: 'Type of problem · input: logs', kickerColor: INK.accent2, border: 'rgba(var(--at-accent2-rgb, 92,234,208),.28)',
    title: 'Availability', titleSize: 58,
    lede: 'Up or down. Black and white, even when it flips intermittently.',
    footer: chips([{ t: 'Manual · 6', c: redChip }, { t: 'Optimized · 4', c: amberChip }, { t: 'Ideal · 2', c: accentChip }]),
  },
  'codifying-incident': {
    kicker: 'Availability → Codifying', kickerColor: INK.accent2, border: 'rgba(var(--at-accent2-rgb, 92,234,208),.22)',
    title: 'Codifying an Incident', titleSize: 52, titleLead: 1.06,
    lede: <>A lesson only counts once it&rsquo;s closed with an alert <em style={{ fontStyle: 'italic', color: INK.text }}>and</em> a health check.</>,
    footer: chips([{ t: 'Alert set-up', c: accentChip }, { t: 'Health check', c: accentChip }]),
  },
  'performance-troubleshooting': {
    kicker: 'Type of problem · input: metric', kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.28)',
    title: 'Performance', titleSize: 58,
    lede: 'Up, just slow. Random, may not reproduce — and within your control.',
    footer: chips([{ t: 'Manual · no RCA', c: redChip }, { t: 'Optimized · 5', c: amberChip }, { t: 'Ideal · no incident', c: accentChip }]),
  },
  performance: {
    kicker: 'Deep dive', kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.34)',
    title: 'The Five Checks', titleSize: 58,
    lede: 'Any slowness reduces to five checks. No more.',
    footer: chips([{ t: 'Contention', c: accentChip }, 'Consumption', 'Configuration', 'Availability', 'Bugs']),
  },
  'performance-metrics': {
    kicker: 'Check 01 · Contention', kickerColor: INK.accent, border: 'rgba(var(--at-accent-rgb, 53,227,161),.3)',
    title: 'Performance (%)', titleSize: 58,
    lede: 'How deep? How broad? Green → yellow → orange → red.',
    footer: <Ramp />,
  },
  capacity: {
    kicker: 'Check 02 · Consumption', kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.28)',
    title: 'Capacity', titleSize: 58,
    lede: <>Consumption explains <em style={{ fontStyle: 'italic', color: INK.text }}>why</em> contention happens — four shapes.</>,
    footer: chips(['High consumption', 'Imbalance', 'Concurrent peak', 'Monster consumer']),
  },
  configuration: {
    kicker: 'Check 03 · Configuration', kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.22)',
    title: 'Configuration', titleSize: 58,
    lede: 'Three kinds, and some are harder to see than others.',
    footer: chips(['Incorrect', 'Outdated', 'Complex']),
  },
  'capacity-management': {
    kicker: 'Capacity → Management', kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.28)',
    title: 'Capacity Management', titleSize: 52, titleLead: 1.06,
    lede: <><span style={{ color: INK.accent }}>Maximize consumption.</span> <span style={{ color: SEV.red }}>Minimize contention.</span> Stay under the SLA.</>,
    footer: chips([
      { t: 'Capacity remaining', c: accentChip }, { t: 'Time remaining', c: accentChip },
      { t: 'Performance %', c: redChip }, { t: 'Risk %', c: redChip },
    ]),
  },
  'stop-provisioning': {
    kicker: 'The Decision', kickerColor: SEV.red, border: 'rgba(var(--at-red-rgb, 255,111,100),.3)',
    title: 'Stop Provisioning', titleSize: 52, titleLead: 1.06,
    lede: 'Is this cluster full? Production is held to a stricter bar.',
    footer: <BlockGrid cells={STOP_CELLS} cols={4} rowHeight={26} gap={4} width={230} alpha={{ red: 0.85, orange: 0.8, yellow: 0.75, green: 0.8 }} />,
  },
  'risk-metrics': {
    kicker: 'Leading indicator', kickerColor: SEV.orange, border: 'rgba(var(--at-orange-rgb, 255,166,77),.28)',
    title: 'Risk (%)', titleSize: 58,
    lede: 'Reality vs. risk. Read early enough, you never troubleshoot at all.',
    footer: chips(['Utilization', 'Allocation', 'Monster VM', { t: 'Cluster balance', c: accentChip }]),
  },
  'cluster-imbalance': {
    kicker: 'Risk → Cluster balance', kickerColor: SEV.pink, border: 'rgba(var(--at-pink-rgb, 255,92,196),.3)',
    title: 'Cluster Imbalance', titleSize: 52, titleLead: 1.06,
    lede: 'High hosts vs. low hosts, collapsed to one score — any cluster size.',
    footer: <BlockGrid cells={IMBALANCE_CELLS} cols={6} rowHeight={20} gap={3} width={230} alpha={{ red: 0.85, pink: 0.65, orange: 0.8, yellow: 0.75, green: 0.85, grey: 0.5 }} />,
  },
  'advanced-ops': {
    kicker: 'The Solution', kickerColor: INK.accent, border: 'rgba(var(--at-accent-rgb, 53,227,161),.32)',
    title: 'Advanced Operations', titleSize: 52, titleLead: 1.06,
    lede: 'Two tracks, same endpoint — reactive shrinks as proactive grows.',
    footer: chips([{ t: 'Reactive · complaint-driven', c: redChip }, { t: 'Proactive · scheduled', c: accentChip }]),
  },
  alerts: {
    kicker: 'Operating model → Alerts', kickerColor: INK.accent, border: 'rgba(var(--at-accent-rgb, 53,227,161),.24)',
    title: 'Alerts', titleSize: 58,
    lede: 'The backstop at the end of the line.',
    footer: chips(['NOC: now', 'Daily check: 2×', 'Business app: 4×', { t: 'Alerts: negative', c: redChip }]),
  },
};

/** The opening card: wider, taller type, and it carries the talk's thesis rather than chips. */
export function PremiseCard({ link }: { link: ReactNode }) {
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 20 }}>
        <div style={{ fontFamily: D, fontSize: 27, fontWeight: 600, letterSpacing: '.16em', textTransform: 'uppercase', color: INK.accent }}>
          VMware Cloud Foundation 9
        </div>
        {link}
      </div>
      <div style={{ fontFamily: D, fontSize: 76, fontWeight: 600, letterSpacing: '-.03em', lineHeight: 1.02, color: INK.text, marginTop: 20 }}>
        Advanced Troubleshooting
      </div>
      <div style={{ fontFamily: D, fontSize: 30, fontWeight: 500, color: INK.text3, marginTop: 14 }}>
        How to architect a self-driving private cloud
      </div>
      <div style={{ height: 1, background: 'rgba(var(--at-line, 255,255,255),.12)', margin: '30px 0 26px' }} />
      <div style={{ fontSize: 38, lineHeight: 1.3, color: INK.text }}>
        The best practice for troubleshooting turns out to be{' '}
        <em style={{ color: INK.accent, fontStyle: 'italic' }}>not to troubleshoot</em> in the first place.
      </div>
    </>
  );
}
