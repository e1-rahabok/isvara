// The talk's speaker notes, kept as the short "From the talk" list inside each open box (R-TOOL-010).
// They were reachable only in presentation mode, which the page no longer has. The words are in
// wording/tool-advanced-troubleshooting.md; this file only gathers them by box.

import type { NodeId } from './story';
import type { Wording } from '@/site-logic/wording/WordingProvider';

export function talkNotes(wording: Wording): Record<NodeId, { title: string; note: string }[]> {
  return {
    premise: [
      { title: wording('tool-advanced-troubleshooting', 'premise-1-title'), note: wording('tool-advanced-troubleshooting', 'premise-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'premise-2-title'), note: wording('tool-advanced-troubleshooting', 'premise-2-note') },
      { title: wording('tool-advanced-troubleshooting', 'premise-3-title'), note: wording('tool-advanced-troubleshooting', 'premise-3-note') },
      { title: wording('tool-advanced-troubleshooting', 'premise-4-title'), note: wording('tool-advanced-troubleshooting', 'premise-4-note') },
    ],
    incident: [
      { title: wording('tool-advanced-troubleshooting', 'incident-1-title'), note: wording('tool-advanced-troubleshooting', 'incident-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'incident-2-title'), note: wording('tool-advanced-troubleshooting', 'incident-2-note') },
    ],
    availability: [
      { title: wording('tool-advanced-troubleshooting', 'availability-1-title'), note: wording('tool-advanced-troubleshooting', 'availability-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'availability-2-title'), note: wording('tool-advanced-troubleshooting', 'availability-2-note') },
      { title: wording('tool-advanced-troubleshooting', 'availability-3-title'), note: wording('tool-advanced-troubleshooting', 'availability-3-note') },
    ],
    'codifying-incident': [
      { title: wording('tool-advanced-troubleshooting', 'codifying-incident-1-title'), note: wording('tool-advanced-troubleshooting', 'codifying-incident-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'codifying-incident-2-title'), note: wording('tool-advanced-troubleshooting', 'codifying-incident-2-note') },
    ],
    'performance-troubleshooting': [
      { title: wording('tool-advanced-troubleshooting', 'performance-troubleshooting-1-title'), note: wording('tool-advanced-troubleshooting', 'performance-troubleshooting-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'performance-troubleshooting-2-title'), note: wording('tool-advanced-troubleshooting', 'performance-troubleshooting-2-note') },
      { title: wording('tool-advanced-troubleshooting', 'performance-troubleshooting-3-title'), note: wording('tool-advanced-troubleshooting', 'performance-troubleshooting-3-note') },
    ],
    performance: [
      { title: wording('tool-advanced-troubleshooting', 'performance-1-title'), note: wording('tool-advanced-troubleshooting', 'performance-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'performance-2-title'), note: wording('tool-advanced-troubleshooting', 'performance-2-note') },
      { title: wording('tool-advanced-troubleshooting', 'performance-3-title'), note: wording('tool-advanced-troubleshooting', 'performance-3-note') },
      { title: wording('tool-advanced-troubleshooting', 'performance-4-title'), note: wording('tool-advanced-troubleshooting', 'performance-4-note') },
      { title: wording('tool-advanced-troubleshooting', 'performance-5-title'), note: wording('tool-advanced-troubleshooting', 'performance-5-note') },
      { title: wording('tool-advanced-troubleshooting', 'performance-6-title'), note: wording('tool-advanced-troubleshooting', 'performance-6-note') },
    ],
    'performance-metrics': [
      { title: wording('tool-advanced-troubleshooting', 'performance-metrics-1-title'), note: wording('tool-advanced-troubleshooting', 'performance-metrics-1-note') },
    ],
    capacity: [
      { title: wording('tool-advanced-troubleshooting', 'capacity-1-title'), note: wording('tool-advanced-troubleshooting', 'capacity-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'capacity-2-title'), note: wording('tool-advanced-troubleshooting', 'capacity-2-note') },
      { title: wording('tool-advanced-troubleshooting', 'capacity-3-title'), note: wording('tool-advanced-troubleshooting', 'capacity-3-note') },
    ],
    configuration: [
      { title: wording('tool-advanced-troubleshooting', 'configuration-1-title'), note: wording('tool-advanced-troubleshooting', 'configuration-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'configuration-2-title'), note: wording('tool-advanced-troubleshooting', 'configuration-2-note') },
    ],
    'capacity-management': [
      { title: wording('tool-advanced-troubleshooting', 'capacity-management-1-title'), note: wording('tool-advanced-troubleshooting', 'capacity-management-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'capacity-management-2-title'), note: wording('tool-advanced-troubleshooting', 'capacity-management-2-note') },
      { title: wording('tool-advanced-troubleshooting', 'capacity-management-3-title'), note: wording('tool-advanced-troubleshooting', 'capacity-management-3-note') },
    ],
    'stop-provisioning': [
      { title: wording('tool-advanced-troubleshooting', 'stop-provisioning-1-title'), note: wording('tool-advanced-troubleshooting', 'stop-provisioning-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'stop-provisioning-2-title'), note: wording('tool-advanced-troubleshooting', 'stop-provisioning-2-note') },
      { title: wording('tool-advanced-troubleshooting', 'stop-provisioning-3-title'), note: wording('tool-advanced-troubleshooting', 'stop-provisioning-3-note') },
    ],
    'risk-metrics': [
      { title: wording('tool-advanced-troubleshooting', 'risk-metrics-1-title'), note: wording('tool-advanced-troubleshooting', 'risk-metrics-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'risk-metrics-2-title'), note: wording('tool-advanced-troubleshooting', 'risk-metrics-2-note') },
      { title: wording('tool-advanced-troubleshooting', 'risk-metrics-3-title'), note: wording('tool-advanced-troubleshooting', 'risk-metrics-3-note') },
    ],
    'cluster-imbalance': [
      { title: wording('tool-advanced-troubleshooting', 'cluster-imbalance-1-title'), note: wording('tool-advanced-troubleshooting', 'cluster-imbalance-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'cluster-imbalance-2-title'), note: wording('tool-advanced-troubleshooting', 'cluster-imbalance-2-note') },
    ],
    'advanced-ops': [
      { title: wording('tool-advanced-troubleshooting', 'advanced-ops-1-title'), note: wording('tool-advanced-troubleshooting', 'advanced-ops-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'advanced-ops-2-title'), note: wording('tool-advanced-troubleshooting', 'advanced-ops-2-note') },
      { title: wording('tool-advanced-troubleshooting', 'advanced-ops-3-title'), note: wording('tool-advanced-troubleshooting', 'advanced-ops-3-note') },
    ],
    alerts: [
      { title: wording('tool-advanced-troubleshooting', 'alerts-1-title'), note: wording('tool-advanced-troubleshooting', 'alerts-1-note') },
      { title: wording('tool-advanced-troubleshooting', 'alerts-2-title'), note: wording('tool-advanced-troubleshooting', 'alerts-2-note') },
    ],
  };
}
