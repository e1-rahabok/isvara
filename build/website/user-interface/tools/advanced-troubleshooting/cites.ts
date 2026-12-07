import type { NodeId } from './story';
import type { Wording } from '@/site-logic/wording/WordingProvider';

// Where each card sends you in the guide. The design prototype linked to mocked-up site pages; on
// the real site every card has to resolve to a section that exists, so each href below appears
// verbatim in book/chapter-index.json. Re-check them after `npm run reindex` whenever the book
// Markdown changes, the same discipline as Ask's own citations.

export function cites(wording: Wording): Record<NodeId, { href: string; label: string }> {
  return {
  premise: { href: '/read/part-1/your-private-cloud/overview#complaint-based-operations', label: wording('tool-advanced-troubleshooting', 'cite-premise') },
  incident: { href: '/read/part-1/your-private-cloud/purpose-driven-architecture', label: wording('tool-advanced-troubleshooting', 'cite-incident') },
  availability: { href: '/read/part-2/availability', label: wording('tool-advanced-troubleshooting', 'cite-availability') },
  'codifying-incident': { href: '/read/part-2/proactive-operations/alert#alerts-planning', label: wording('tool-advanced-troubleshooting', 'cite-codifying-incident') },
  'performance-troubleshooting': { href: '/read/part-1/performance-management/a-day-in-the-life-of-a-cloud-admin', label: wording('tool-advanced-troubleshooting', 'cite-performance-troubleshooting') },
  // Part 3's Performance chapter, where the checks are enumerated. This pointed at that chapter's
  // "Troubleshooting" subsection until the 2026-07-30 content refresh restructured Part 3 and
  // dropped the heading; the anchor stopped resolving, which is why these are re-verified on every
  // refresh rather than trusted.
  performance: { href: '/read/part-3/provider-objects/performance', label: wording('tool-advanced-troubleshooting', 'cite-performance') },
  'performance-metrics': { href: '/read/part-3/consumer-objects/performance-guest-os--vm', label: wording('tool-advanced-troubleshooting', 'cite-performance-metrics') },
  capacity: { href: '/read/part-1/your-private-cloud/performance--capacity#contention-vs-consumption', label: wording('tool-advanced-troubleshooting', 'cite-capacity') },
  configuration: { href: '/read/part-1/configuration-management', label: wording('tool-advanced-troubleshooting', 'cite-configuration') },
  'capacity-management': { href: '/read/part-1/capacity-management', label: wording('tool-advanced-troubleshooting', 'cite-capacity-management') },
  // These two pointed at "Cluster Capacity Planning" and "4 Inputs to Capacity", headings that
  // exist nowhere in the guide — so the arrow loaded the right chapter but scrolled nowhere, the
  // silent failure this file's header warns about. Repointed 2026-08-30 to the sections that
  // actually carry the argument: the model behind the provisioning rule, and the dimensions the
  // risk metrics are read from.
  'stop-provisioning': { href: '/read/part-1/capacity-management/capacity-model', label: wording('tool-advanced-troubleshooting', 'cite-stop-provisioning') },
  'risk-metrics': { href: '/read/part-1/capacity-management/capacity-model#4-dimensions-of-capacity', label: wording('tool-advanced-troubleshooting', 'cite-risk-metrics') },
  // Imbalance is read off ESXi core/thread utilisation, which the guide files under consumption.
  'cluster-imbalance': { href: '/read/part-3/cpu/esxi#consumption-metrics', label: wording('tool-advanced-troubleshooting', 'cite-cluster-imbalance') },
  'advanced-ops': { href: '/read/part-2/proactive-operations', label: wording('tool-advanced-troubleshooting', 'cite-advanced-ops') },
  alerts: { href: '/read/part-2/proactive-operations/alert', label: wording('tool-advanced-troubleshooting', 'cite-alerts') },
  };
}
