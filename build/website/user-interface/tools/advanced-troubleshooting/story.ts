// The talk's fifteen boxes and the four regions they sit in (R-TOOL-010). The page is a plain
// infographic: a visitor clicks a box to read more. The camera, the beats and the wires of the old
// talk canvas are gone.

export type NodeId =
  | 'premise' | 'incident' | 'availability' | 'codifying-incident'
  | 'performance-troubleshooting' | 'performance' | 'performance-metrics'
  | 'capacity' | 'configuration' | 'capacity-management' | 'stop-provisioning'
  | 'risk-metrics' | 'cluster-imbalance' | 'advanced-ops' | 'alerts';

/** The regions in reading order. The premise box stands above them. */
export const REGIONS: { no: string; name: string; ids: NodeId[] }[] = [
  { no: '01', name: 'The incident', ids: ['incident'] },
  { no: '02', name: 'Availability', ids: ['availability', 'codifying-incident'] },
  {
    no: '03', name: 'Performance',
    ids: ['performance-troubleshooting', 'performance', 'performance-metrics', 'capacity', 'configuration',
      'capacity-management', 'stop-provisioning', 'risk-metrics', 'cluster-imbalance'],
  },
  { no: '04', name: 'The operating model', ids: ['advanced-ops', 'alerts'] },
];

export const ALL_IDS: NodeId[] = ['premise', ...REGIONS.flatMap((r) => r.ids)];

/**
 * The old address #bN opened beat N of the talk. Each beat showed one box, so the address still
 * opens that box. Beat 2 was the premise.
 */
export const BEAT_BOX: NodeId[] = [
  'premise',
  'premise',
  'premise',
  'incident',
  'incident',
  'availability',
  'availability',
  'availability',
  'codifying-incident',
  'codifying-incident',
  'performance-troubleshooting',
  'performance-troubleshooting',
  'performance-troubleshooting',
  'performance',
  'performance',
  'performance',
  'performance-metrics',
  'performance',
  'capacity',
  'capacity',
  'capacity',
  'capacity-management',
  'capacity-management',
  'capacity-management',
  'stop-provisioning',
  'stop-provisioning',
  'stop-provisioning',
  'risk-metrics',
  'risk-metrics',
  'risk-metrics',
  'cluster-imbalance',
  'cluster-imbalance',
  'performance',
  'configuration',
  'configuration',
  'performance',
  'advanced-ops',
  'advanced-ops',
  'advanced-ops',
  'alerts',
  'alerts',
  'premise',
  'premise',
];
