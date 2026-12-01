import type { ComponentType } from 'react';
import type { NodeId } from '../story';

import AdvancedOps from './advanced-ops';
import Alerts from './alerts';
import Availability from './availability';
import Capacity from './capacity';
import CapacityManagement from './capacity-management';
import ClusterImbalance from './cluster-imbalance';
import CodifyingIncident from './codifying-incident';
import Configuration from './configuration';
import Incident from './incident';
import Performance from './performance';
import PerformanceMetrics from './performance-metrics';
import PerformanceTroubleshooting from './performance-troubleshooting';
import Premise from './premise';
import RiskMetrics from './risk-metrics';
import StopProvisioning from './stop-provisioning';

// The panel that opens under each card. Keyed by node id so the canvas can render them generically.
export const DETAILS: Record<NodeId, ComponentType> = {
  premise: Premise,
  incident: Incident,
  availability: Availability,
  'codifying-incident': CodifyingIncident,
  'performance-troubleshooting': PerformanceTroubleshooting,
  performance: Performance,
  'performance-metrics': PerformanceMetrics,
  capacity: Capacity,
  configuration: Configuration,
  'capacity-management': CapacityManagement,
  'stop-provisioning': StopProvisioning,
  'risk-metrics': RiskMetrics,
  'cluster-imbalance': ClusterImbalance,
  'advanced-ops': AdvancedOps,
  alerts: Alerts,
};
