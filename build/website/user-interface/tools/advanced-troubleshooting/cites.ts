import type { NodeId } from './story';

// Where each card sends you in the guide. The design prototype linked to mocked-up site pages; on
// the real site every card has to resolve to a section that exists, so each href below appears
// verbatim in book/chapter-index.json. Re-check them after `npm run reindex` whenever the book
// Markdown changes, the same discipline as Ask's own citations.

export const CITES: Record<NodeId, { href: string; label: string }> = {
  premise: { href: '/read/part-1/your-private-cloud#complaint-based-operations', label: 'Complaint-based Operations' },
  incident: { href: '/read/part-1/purpose-driven-architecture#purpose-driven-architecture', label: 'Day 2' },
  availability: { href: '/read/part-2/availability#availability', label: 'Availability' },
  'codifying-incident': { href: '/read/part-2/proactive-operations#alerts-planning', label: 'Alerts Planning' },
  'performance-troubleshooting': { href: '/read/part-1/performance-management#a-day-in-the-life-of-a-cloud-admin', label: 'A Day in the Life of a Cloud Admin' },
  // Part 3's Performance chapter, where the checks are enumerated. This pointed at that chapter's
  // "Troubleshooting" subsection until the 2026-07-30 content refresh restructured Part 3 and
  // dropped the heading; the anchor stopped resolving, which is why these are re-verified on every
  // refresh rather than trusted.
  performance: { href: '/read/part-3/performance#performance', label: 'Performance · vSphere metrics' },
  'performance-metrics': { href: '/read/part-3/consumer-objects#performance-guest-os--vm', label: 'VM Performance (%)' },
  capacity: { href: '/read/part-1/performance--capacity#contention-vs-consumption', label: 'Contention vs Consumption' },
  configuration: { href: '/read/part-1/configuration-management#configuration-management', label: 'Configuration Management' },
  'capacity-management': { href: '/read/part-1/capacity-management#capacity-management', label: 'Capacity Management' },
  // These two pointed at "Cluster Capacity Planning" and "4 Inputs to Capacity", headings that
  // exist nowhere in the guide — so the arrow loaded the right chapter but scrolled nowhere, the
  // silent failure this file's header warns about. Repointed 2026-08-30 to the sections that
  // actually carry the argument: the model behind the provisioning rule, and the dimensions the
  // risk metrics are read from.
  'stop-provisioning': { href: '/read/part-1/capacity-management#capacity-model', label: 'Capacity Model' },
  'risk-metrics': { href: '/read/part-1/capacity-management#4-dimensions-of-capacity', label: '4 Dimensions of Capacity' },
  // Imbalance is read off ESXi core/thread utilisation, which the guide files under consumption.
  'cluster-imbalance': { href: '/read/part-3/cpu#consumption-metrics-1', label: 'CPU Consumption Metrics' },
  'advanced-ops': { href: '/read/part-2/proactive-operations#proactive-operations', label: 'Proactive Operations' },
  alerts: { href: '/read/part-2/proactive-operations#alert', label: 'Alert' },
};
