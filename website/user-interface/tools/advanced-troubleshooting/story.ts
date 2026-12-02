// The talk's spine: where each card sits in the 10200x6600 world, which cards are wired to which,
// and the ordered beats the camera walks. Geometry is copied verbatim from the design; the engine
// measures rendered heights at mount (they depend on text reflow) but never the x/y/width.

export type NodeId =
  | 'premise' | 'incident' | 'availability' | 'codifying-incident'
  | 'performance-troubleshooting' | 'performance' | 'performance-metrics'
  | 'capacity' | 'configuration' | 'capacity-management' | 'stop-provisioning'
  | 'risk-metrics' | 'cluster-imbalance' | 'advanced-ops' | 'alerts';

export type Geom = { x: number; y: number; w: number };

export const WORLD = { w: 10200, h: 6600 } as const;

export const GEOM: Record<NodeId, Geom> = {
  premise: { x: 160, y: 2500, w: 980 },
  incident: { x: 1400, y: 340, w: 760 },
  availability: { x: 1400, y: 1500, w: 760 },
  'codifying-incident': { x: 2640, y: 1500, w: 760 },
  'performance-troubleshooting': { x: 1400, y: 2660, w: 760 },
  performance: { x: 2640, y: 2660, w: 760 },
  'performance-metrics': { x: 3880, y: 1720, w: 760 },
  capacity: { x: 3880, y: 3000, w: 760 },
  configuration: { x: 3880, y: 4200, w: 760 },
  'capacity-management': { x: 5120, y: 3000, w: 760 },
  'stop-provisioning': { x: 6360, y: 3000, w: 760 },
  'risk-metrics': { x: 7600, y: 3000, w: 760 },
  'cluster-imbalance': { x: 8840, y: 3000, w: 760 },
  'advanced-ops': { x: 1400, y: 5200, w: 760 },
  alerts: { x: 2640, y: 5200, w: 760 },
};

/** Detail panels are wider than their cards and hang below them. */
export const DETAIL_W = 1180;
export const DETAIL_GAP = 20;

/**
 * The wire graph. It is a tree (every node has at most one parent), which is what lets the orb
 * route between any two cards by climbing to the common ancestor and descending again.
 */
export const EDGES: [NodeId, NodeId][] = [
  ['premise', 'incident'], ['premise', 'availability'], ['availability', 'codifying-incident'],
  ['premise', 'performance-troubleshooting'], ['performance-troubleshooting', 'performance'],
  ['performance', 'performance-metrics'], ['performance', 'capacity'], ['performance', 'configuration'],
  ['capacity', 'capacity-management'], ['capacity-management', 'stop-provisioning'],
  ['stop-provisioning', 'risk-metrics'], ['risk-metrics', 'cluster-imbalance'],
  ['premise', 'advanced-ops'], ['advanced-ops', 'alerts'],
];

export const ACTS = ['Premise', 'Incident', 'Availability', 'Performance', 'Operating Model'] as const;
export type Act = (typeof ACTS)[number];

/** Ghost numerals painted behind the cards, one per region. */
export const REGION_LABELS: { text: string; x: number; y: number }[] = [
  { text: '01 · The incident', x: 1400, y: 120 },
  { text: '02 · Availability', x: 1400, y: 1290 },
  { text: '03 · Performance', x: 1400, y: 2450 },
  { text: '04 · The operating model', x: 1400, y: 4980 },
];

export type Beat = {
  act: Act;
  title: string;
  note: string;
  /** Frame this single card, or its detail panel when `detail` is set. */
  node?: NodeId;
  /** Frame this group of cards together (a pull-back beat). */
  nodes?: NodeId[];
  /** Frame the whole world. */
  mode?: 'all';
  detail?: boolean;
  finale?: boolean;
  qa?: boolean;
  /**
   * How the camera travels to this beat. Every move pulls back before it pushes in; this says how
   * far back. 'map' swings out through the whole world, which is what separates one region of the
   * argument from the next. The default frames just enough to hold both where you were and where
   * you are going, so a step within a region reads as a step rather than a jump.
   */
  via?: 'map';
};

/**
 * The walk. Three rules give it its rhythm, and they are why the same card appears more than once:
 *
 *  - Going deeper (a card, then its panel, or a card then its child) pulls back and pushes in.
 *  - Stepping to a SIBLING returns to the hub card they both hang off, then goes out and in again,
 *    so you see the branch you are choosing between rather than teleporting sideways.
 *  - Crossing between regions passes through the whole map (`via: 'map'`), which is the only time
 *    the camera goes all the way out.
 */
export const STORY: Beat[] = [
  { act: 'Premise', node: 'premise', title: 'Advanced Troubleshooting', note: 'Open cold. The audience came for a troubleshooting talk — tell them the goal is to need less of it. Pause after the headline.' },
  { act: 'Premise', node: 'premise', detail: true, title: 'The premise', note: 'If a slowness was avoidable, troubleshooting it later is a symptom. Then clear the two obvious objections: security is forensics, capacity shortfall is prevented by policy.' },
  { act: 'Premise', mode: 'all', title: 'The whole argument', note: 'Pull all the way out. Four regions, one loop that returns to where it started. Tell them you will walk it left to right and end back here.' },

  { act: 'Incident', node: 'incident', title: 'Incident', note: 'The incident is the unit of cost in this talk. Only the first one is forgiven — by customers and by leadership.' },
  { act: 'Incident', node: 'incident', detail: true, title: 'First and second occurrence', note: 'The RCA has exactly one required output: an alert. Say it twice. The whole cost of the first incident is the price of not having had one yet.' },

  { act: 'Availability', node: 'availability', via: 'map', title: 'Availability', note: 'Out through the whole map, then down into the other half of the problem space. Input is a log message. Up or down — black and white, even when it flips.' },
  { act: 'Availability', node: 'availability', detail: true, title: 'Three maturity levels', note: 'Point at the length of the rails, not the words. Six steps, then four, then two. In the ideal row there is no Issue box at all.' },
  { act: 'Availability', node: 'availability', title: 'Availability', note: 'Surface again before branching. The three rungs are behind you; what follows hangs off this card.' },
  { act: 'Availability', node: 'codifying-incident', title: 'Codifying an incident', note: 'How the lesson actually gets closed out. A recommendation on file is not an implementation.' },
  { act: 'Availability', node: 'codifying-incident', detail: true, title: 'Alert and health check', note: 'If it happened on VM 007, nobody analysed your other thousand VMs. And watch for alert storms — review the whole set top-down every time you add one.' },

  { act: 'Performance', mode: 'all', title: 'The whole argument', note: 'Availability is closed out. Show where you are before opening the half of the talk that carries the weight.' },
  { act: 'Performance', node: 'performance-troubleshooting', title: 'Performance', note: 'The second problem type, and the one actually within your control. Input is a metric, not a log.' },
  { act: 'Performance', node: 'performance-troubleshooting', detail: true, title: 'Three maturity levels', note: 'Same three rungs, deliberately parallel to availability. The manual row has no RCA at the end of it — that is the whole failure.' },
  { act: 'Performance', node: 'performance', title: 'The five checks', note: 'The structural claim of the talk. When slowness happens, the list of things to check is finite.' },
  { act: 'Performance', node: 'performance', detail: true, title: 'One check, then four', note: 'Monitoring covers exactly one of the five. Observable does not mean debuggable — you cannot step through a private cloud like code.' },

  { act: 'Performance', node: 'performance', title: 'The five checks', note: 'This card is the hub for everything that follows. Come back to it each time so the branch you take next is obvious.' },
  { act: 'Performance', node: 'performance-metrics', detail: true, title: 'Contention — Performance (%)', note: 'This is the artefact people photograph. How deep is the single worst VM; how broad is the 90th percentile. Different fixes.' },
  { act: 'Performance', node: 'performance', title: 'The five checks', note: 'One check down. Return to the hub before taking the next one.' },
  { act: 'Performance', node: 'capacity', title: 'Consumption', note: 'Check two. Consumption is the why behind contention.' },
  { act: 'Performance', node: 'capacity', detail: true, title: 'Consumption — four shapes', note: 'The one that surprises people is concurrent peak: security scans across hundreds of guests at the same hour.' },

  // The consumption chain walks the same shape as the five checks: surface on the card the next one
  // hangs off, drop into it, open its panel, surface again. Here each card is the parent of the next
  // rather than all of them sharing one hub, so the return lands one step back down the chain and
  // the narrative order survives the rhythm.
  { act: 'Performance', node: 'capacity', title: 'Consumption', note: 'Consumption has a chain of its own hanging off it. Surface here, then walk it to the bottom before returning to the five checks.' },
  { act: 'Performance', node: 'capacity-management', title: 'Capacity management', note: 'Maximise consumption, minimise contention, stay under the SLA.' },
  { act: 'Performance', node: 'capacity-management', detail: true, title: 'Two dimensions', note: 'Counter-intuitive ideal: LOW capacity remaining with HIGH time remaining. Well used, no risk of running out.' },
  { act: 'Performance', node: 'capacity-management', title: 'Capacity management', note: 'Surface again. The decision that follows is the one these two dimensions feed.' },
  { act: 'Performance', node: 'stop-provisioning', title: 'Stop provisioning', note: 'The decision the whole chain has been building to. Is this cluster full?' },
  { act: 'Performance', node: 'stop-provisioning', detail: true, title: 'The rule, and the 36th minute', note: 'Dwell on 36 — the 36th-worst minute, not the average. Then let the room play the machine below before revealing its answer.' },
  { act: 'Performance', node: 'stop-provisioning', title: 'Stop provisioning', note: 'That rule consults one more number when both dimensions are orange. Surface before going after it.' },
  { act: 'Performance', node: 'risk-metrics', title: 'Risk (%)', note: 'Reality versus risk. Actual versus potential.' },
  { act: 'Performance', node: 'risk-metrics', detail: true, title: 'Red thresholds', note: 'Read early enough and you never troubleshoot at all. The last row is the least obvious number in the set.' },
  { act: 'Performance', node: 'risk-metrics', title: 'Risk (%)', note: 'One row in that table earns a card of its own. Surface, then go to it.' },
  { act: 'Performance', node: 'cluster-imbalance', title: 'Cluster imbalance', note: 'That last row gets its own card: high hosts against low hosts, collapsed to one score.' },
  { act: 'Performance', node: 'cluster-imbalance', detail: true, title: 'High, low, and everything between', note: 'Deliberately asymmetric bars. 90 not 100, because a host pegged for 300 seconds is already too late. Everything between counts for neither, on purpose.' },

  { act: 'Performance', node: 'performance', title: 'The five checks', note: 'That is consumption walked all the way to the bottom. Back to the hub for the check that is left.' },
  { act: 'Performance', node: 'configuration', title: 'Configuration', note: 'Check three, and the one nobody budgets for.' },
  { act: 'Performance', node: 'configuration', detail: true, title: 'Configuration — three kinds', note: 'Land the last one: complexity may never cost latency, it quietly costs money. Track it even when nothing is slow.' },
  { act: 'Performance', nodes: ['performance', 'performance-metrics', 'capacity', 'configuration', 'capacity-management', 'stop-provisioning', 'risk-metrics', 'cluster-imbalance'], title: 'All of that was one branch', note: 'Pull back over the performance region. Everything they just saw hangs off two of the five checks. That is the scale of the thing.' },

  { act: 'Operating Model', mode: 'all', title: 'The whole argument', note: 'Diagnosis is done. One region left, and it is the one that makes the rest rarer.' },
  { act: 'Operating Model', node: 'advanced-ops', title: 'Advanced operations', note: 'Everything so far was diagnosis. This is the model that makes diagnosis rarer.' },
  { act: 'Operating Model', node: 'advanced-ops', detail: true, title: 'Reactive and proactive', note: 'Both tracks land on the same finite set of remediations. Reactive shrinks only if you keep codifying.' },
  { act: 'Operating Model', node: 'alerts', title: 'Alerts', note: 'The backstop at the end of the line.' },
  { act: 'Operating Model', node: 'alerts', detail: true, title: 'Alerts, first to last', note: 'Land this hard. If your operations day starts with the alert queue, the order is inverted.' },
  { act: 'Operating Model', mode: 'all', finale: true, title: 'The closed loop', note: 'Back to the whole map. Each pass around the loop moves work out of the reactive track. Close on the premise: good troubleshooting means you rarely have to troubleshoot.' },
  { act: 'Operating Model', mode: 'all', qa: true, title: 'Questions', note: 'Free roam: click any card, anywhere, to jump to it and pick the walk up from there. Scroll or drag to move, 0 returns to the whole map. The arrow on a card opens that section of the guide.' },
];

/** Which maturity dot lights up per act. */
export const ACT_LEVEL: Record<Act, number> = {
  Premise: 0, Incident: 0, Availability: 1, Performance: 2, 'Operating Model': 3,
};

export const LEVEL_NAMES = ['Manual', 'Codified', 'Proactive', 'Self-Driving'] as const;

/** Orb appearance per stage of the incident's journey. */
export const ORB_STAGES = {
  premise: { core: 'var(--at-accent, #35e3a1)', glow: 'rgba(var(--at-accent-rgb, 53,227,161),.5)', tag: 'The premise' },
  issue: { core: 'var(--at-red, #ff6f64)', glow: 'rgba(var(--at-red-rgb, 255,111,100),.62)', tag: 'Issue!' },
  diagnose: { core: 'var(--at-amber, #ffce6a)', glow: 'rgba(var(--at-amber-rgb, 255,206,106),.55)', tag: 'Diagnosing' },
  quantify: { core: 'var(--at-orange, #ffa64d)', glow: 'rgba(var(--at-orange-rgb, 255,166,77),.55)', tag: 'Quantifying' },
  codify: { core: 'var(--at-accent, #35e3a1)', glow: 'rgba(var(--at-accent-rgb, 53,227,161),.55)', tag: 'Codified' },
  prevent: { core: 'var(--at-accent, #35e3a1)', glow: 'rgba(var(--at-accent-rgb, 53,227,161),.78)', tag: 'Prevented · Self-driving' },
} as const;

export const STAGE_BY_ACT: Record<Act, keyof typeof ORB_STAGES> = {
  Premise: 'premise', Incident: 'issue', Availability: 'diagnose',
  Performance: 'quantify', 'Operating Model': 'codify',
};
