// The six diagrams of the Book's doors (R-DIAGRAM-003), as data, and the one function that draws any of them (R-DIAGRAM-001).
// A diagram is a grid of boxes and the arrows between them. The words of every box are in this file, taken from Agent E2's knowledge
// and the Book's own chapter names; every box opens a section of the Book through book/diagram-map.json (R-DIAGRAM-002).
// Review times and pillar names come from facts.json, which `npm run check:diagram-facts` compares with Agent E2's export (R-DIAGRAM-003).
import facts from './facts.json' with { type: 'json' };

export const SOURCE = 'Source: Private Cloud Management, 5th edition. Not an official Broadcom or VMware publication.';
const W = 440;           // the width of every drawing: at 375 px it shows at 78%, so a 15-unit font reads at 11.7 px
const PAD = 14, GAP = 12, ROW_GAP = 36, TOP = 44;
const LINE = 20;

const { cadence, pillars: P } = facts;

/** name: the box as the author's review and diagram-map.json call it. label: the lines drawn in the box. text: what a tap shows and the list repeats. */
export const DIAGRAMS = [
  {
    id: 'sp5',
    title: 'The IT business strategy',
    description: 'The SP5 Framework, the IT business strategy supported by five components: Policy, Pillars, Process, People, Platform. The drawing puts strategy, policy, people and process on one timeline, the five pillars, inventory and configuration under them, and the platform.',
    cols: 6,
    nodes: [
      { name: 'Strategy', label: ['Strategy', 'SLA-backed enterprise private cloud'], row: 0, col: 0, span: 6, tone: 'a', text: 'The IT private cloud business strategy: an SLA-backed enterprise private cloud, which the framework implements with five Ps: policy, pillars, process, people, platform.' },
      { name: 'Policy', label: ['Policy'], row: 1, col: 0, span: 2, tone: 'b', text: 'Business and IT policy, set along one timeline with process and people. A full set of policies and SOPs answers who does what, when, where and how.' },
      { name: 'People', label: ['People'], row: 1, col: 2, span: 2, tone: 'b', text: 'Users, application teams, the infrastructure team and leadership. People are organized around the pillars.' },
      { name: 'Process', label: ['Process'], row: 1, col: 4, span: 2, tone: 'b', text: 'The process runs Day 2, then Day 0, then Day 1, on the same timeline as policy and people.' },
      { name: 'Availability', label: ['Availability'], row: 2, col: 0, span: 2, tone: 'c', text: `${P[0]}: a unit of management with its own discipline. Each extra nine shrinks the margin of error tenfold.` },
      { name: 'Performance', label: ['Performance'], row: 2, col: 2, span: 2, tone: 'c', text: `${P[1]}: the most important pillar in day-to-day operations.` },
      { name: 'Security', label: ['Security'], row: 2, col: 4, span: 2, tone: 'c', text: `${P[2]}: operational, proactive and dynamic. Compliance belongs to the description of Security and is left out of its name.` },
      { name: 'Capacity', label: ['Capacity'], row: 3, col: 0, span: 3, tone: 'c', text: `${P[3]}: is there enough supply for the demand to come, in two stages (planning, running) and two horizons (short term, long term).` },
      { name: 'Value', label: ['Value'], row: 3, col: 3, span: 3, tone: 'c', text: `${P[4]}: cost and price, which allocation, reservation, commitment and share justify.` },
      { name: 'Inventory and Configuration', label: ['Inventory and Configuration'], row: 4, col: 0, span: 6, tone: 'd', text: 'Not pillars: they sit under all five, and the pillars feed them.' },
      { name: 'Platform', label: ['Platform', 'Compute, storage, network, security, management'], row: 5, col: 0, span: 6, tone: 'e', text: 'The system architecture, implemented with a product such as VCF: compute, storage, network, security, management and the portal.' },
    ],
    arrows: [
      { from: 'Strategy', to: 'Policy' }, { from: 'Strategy', to: 'People' }, { from: 'Strategy', to: 'Process' },
      { from: 'Capacity', to: 'Inventory and Configuration' }, { from: 'Value', to: 'Inventory and Configuration' },
      { from: 'Inventory and Configuration', to: 'Platform' },
    ],
  },
  {
    id: 'proactive',
    title: 'Reactive and proactive operations',
    description: 'The reactive path beside the four proactive streams. A complaint or alert goes to the manual process and straight to remediation; the Live Screen, Daily, Weekly and Monthly checks go to a human expert, who decides the remediation.',
    cols: 6,
    nodes: [
      { name: 'Complaint or alert', label: ['Reactive:', 'complaint or alert'], row: 0, col: 0, span: 3, tone: 'f', text: 'Reactive operations start from a complaint or an alert, at random times, day and night.' },
      { name: 'Manual process', label: ['Manual process:', 'down, slow or', 'breached'], row: 1, col: 0, span: 3, tone: 'f', text: 'Three types of problem, each with its own order of checks, the what before the why. Down and slow are troubleshooting; breached is a forensic investigation.' },
      { name: 'Live Screen', label: ['Live Screen'], row: 0, col: 3, span: 3, tone: 'b', text: 'Real-time data on the NOC wall, always on. It covers the hours after the morning check.' },
      { name: 'Daily check', label: ['Daily check'], row: 1, col: 3, span: 3, tone: 'b', text: `A morning health check of configuration and state, about ${cadence.daily} when there is no problem, with remediation by rules IT sets.` },
      { name: 'Weekly check', label: ['Weekly check'], row: 2, col: 3, span: 3, tone: 'b', text: `Deeper analysis over a longer data range, about ${cadence.weekly}.` },
      { name: 'Monthly review', label: ['Monthly review'], row: 3, col: 3, span: 3, tone: 'b', text: `Overall performance analysis and baselining of consumer and provider, about ${cadence.monthly}.` },
      { name: 'Human expert', label: ['Human expert'], row: 4, col: 3, span: 3, tone: 'a', text: 'Proactive findings go to a human expert, who knows the business context and decides the remediation.' },
      { name: 'Remediation', label: ['Remediation'], row: 5, col: 0, span: 6, tone: 'e', text: 'For example vMotion a VM, reboot Windows, restart a pod. Reactive findings go straight to remediation.' },
    ],
    arrows: [
      { from: 'Complaint or alert', to: 'Manual process' },
      { from: 'Manual process', to: 'Remediation', via: 'left' },
      { from: 'Live Screen', to: 'Human expert', via: 'right' }, { from: 'Daily check', to: 'Human expert', via: 'right' },
      { from: 'Weekly check', to: 'Human expert', via: 'right' }, { from: 'Monthly review', to: 'Human expert', via: 'right' },
      { from: 'Human expert', to: 'Remediation' },
    ],
  },
  {
    id: 'cadence',
    title: 'The cadence map',
    description: 'Who reviews what, and when each team starts: the cadences Live, Daily, Weekly and Monthly, the teams under them and the surfaces they watch.',
    cols: 4,
    nodes: [
      { name: 'Live', label: ['Live', 'always on'], row: 0, col: 0, tone: 'b', text: `Live, always on: the NOC wall. Teams: NOC and Help Desk. Day-to-day, the Live Screen is always on and covers the hours after the morning check.` },
      { name: 'Daily', label: ['Daily', cadence.daily], row: 0, col: 1, tone: 'b', text: `Daily, about ${cadence.daily} when there is no problem: the morning health check. Teams: NOC and Help Desk, L2, Security and Compliance. A problem found makes the check longer, as long as that problem needs.` },
      { name: 'Weekly', label: ['Weekly', cadence.weekly], row: 0, col: 2, tone: 'b', text: `Weekly, about ${cadence.weekly}: deeper analysis over a longer data range. Teams: Capacity and FinOps, L3 and Backup and DR.` },
      { name: 'Monthly', label: ['Monthly', cadence.monthly], row: 0, col: 3, tone: 'b', text: `Monthly, about ${cadence.monthly}: overall performance analysis and baselining. Team: IT Leaders.` },
      { name: 'NOC and Help Desk', label: ['NOC and', 'Help Desk'], row: 1, col: 0, span: 2, tone: 'f', text: 'Starts with the Live Screen and joins the daily check. It sends an alert to L2 and to Security.' },
      { name: 'L2', label: ['L2'], row: 2, col: 1, tone: 'c', text: 'Starts at the daily check and takes the alerts the NOC sends.' },
      { name: 'Security and Compliance', label: ['Security and', 'Compliance'], row: 3, col: 1, tone: 'c', text: 'Starts at the daily check and takes the alerts the NOC sends.' },
      { name: 'Capacity and FinOps', label: ['Capacity', 'and FinOps'], row: 1, col: 2, tone: 'c', text: 'Starts at the weekly check.' },
      { name: 'L3 and Backup and DR', label: ['L3, Backup', 'and DR'], row: 2, col: 2, tone: 'c', text: 'Starts at the weekly check.' },
      { name: 'IT Leaders', label: ['IT Leaders'], row: 1, col: 3, tone: 'c', text: 'Starts at the monthly review.' },
      { name: 'Live Screen', label: ['Live', 'Screen'], row: 4, col: 0, tone: 'd', text: 'A surface a team watches, at the Live cadence: real-time data, always on.' },
      { name: 'AI Alerts', label: ['AI', 'Alerts'], row: 4, col: 1, tone: 'd', text: 'A surface a team watches, at the Daily cadence: alerts, the guard rails that catch what a person forgets.' },
      { name: 'AI Dashboard', label: ['AI', 'Dashboard'], row: 4, col: 2, tone: 'd', text: 'A surface a team watches, at the Weekly cadence.' },
      { name: 'Reports', label: ['Reports'], row: 4, col: 3, tone: 'd', text: 'A surface a team watches, at the Monthly cadence.' },
    ],
    arrows: [
      { from: 'NOC and Help Desk', to: 'L2', tone: 'alert' }, { from: 'NOC and Help Desk', to: 'Security and Compliance', tone: 'alert', via: 'left' },
    ],
  },
  {
    id: 'alert-flow',
    title: 'From a finding to an alert',
    description: 'One drawing of how a finding becomes an alert: finding, insight or issue, alert, urgent or not, importance, notification, and the Daily Health Check.',
    cols: 6,
    nodes: [
      { name: 'Finding', label: ['Finding'], row: 0, col: 0, span: 6, tone: 'a', text: 'What monitoring turns up: a symptom, a deviation, a change.' },
      { name: 'Insight or issue', label: ['Insight or issue'], row: 1, col: 0, span: 6, tone: 'b', text: 'A finding is an insight (an opportunity, not yet a problem) or an issue. Insight is the main driver of operations; the alert plays the secondary role.' },
      { name: 'Alert', label: ['Alert'], row: 2, col: 0, span: 6, tone: 'f', text: 'A better name for an alert is guard rail: it catches what a person forgets or what fails without warning. A well-run operation has a low number of alerts.' },
      { name: 'Urgent or not', label: ['Urgent or not?', 'Act today?'], row: 3, col: 0, span: 6, tone: 'b', text: 'The question asked of each alert: urgent, and must it be acted on today.' },
      { name: 'High importance', label: ['High', 'importance'], row: 4, col: 0, span: 2, tone: 'c', text: 'High importance: notify at once.' },
      { name: 'Medium importance', label: ['Medium', 'importance'], row: 4, col: 2, span: 2, tone: 'c', text: 'Medium importance: notify.' },
      { name: 'Low importance', label: ['Low', 'importance'], row: 4, col: 4, span: 2, tone: 'c', text: 'Low importance: no notification; it waits for the Daily Health Check.' },
      { name: 'Notification', label: ['Notification'], row: 5, col: 0, span: 4, tone: 'e', text: 'The alert reaches the person or the team who acts on it.' },
      { name: 'Daily Health Check', label: ['Daily Health', 'Check'], row: 5, col: 4, span: 2, tone: 'e', text: 'The low-importance alerts are reviewed top down by someone who knows the environment, in the morning check.' },
    ],
    arrows: [
      { from: 'Finding', to: 'Insight or issue' }, { from: 'Insight or issue', to: 'Alert' }, { from: 'Alert', to: 'Urgent or not' },
      { from: 'Urgent or not', to: 'High importance' }, { from: 'Urgent or not', to: 'Medium importance' }, { from: 'Urgent or not', to: 'Low importance' },
      { from: 'High importance', to: 'Notification' }, { from: 'Medium importance', to: 'Notification' }, { from: 'Low importance', to: 'Daily Health Check' },
    ],
  },
  {
    id: 'pillars',
    title: 'How the pillars relate',
    description: `The five pillars (${P.join(', ')}), what sits under them, and the six drivers that feed them. Pick a box to light its links.`,
    cols: 6,
    nodes: [
      { name: 'Share', label: ['Share'], row: 0, col: 0, span: 2, tone: 'd', text: 'Share leads to contention, the quality of service. Reservation in the planning stage becomes share in the running stage.' },
      { name: 'Reservation', label: ['Reservation'], row: 0, col: 2, span: 2, tone: 'd', text: 'Reservation and commitment feed capacity, and justify cost and price.' },
      { name: 'Commitment', label: ['Commitment'], row: 0, col: 4, span: 2, tone: 'd', text: 'Commitment and reservation feed capacity, and justify cost and price.' },
      { name: 'Contention', label: ['Contention'], row: 1, col: 0, span: 2, tone: 'd', text: 'Contention is what the VM waits for. It leads to the performance pillar.' },
      { name: 'Utilization', label: ['Utilization'], row: 1, col: 2, span: 2, tone: 'd', text: 'Utilization feeds capacity, and causes contention.' },
      { name: 'Allocation', label: ['Allocation'], row: 1, col: 4, span: 2, tone: 'd', text: 'Allocation feeds capacity only in the plan, and justifies cost and price.' },
      { name: 'Availability', label: ['Availability'], row: 2, col: 0, span: 2, tone: 'c', text: `${P[0]} feeds performance, capacity and cost and price.` },
      { name: 'Performance', label: ['Performance'], row: 2, col: 2, span: 2, tone: 'c', text: `${P[1]} depends on capacity, and on cost and price.` },
      { name: 'Capacity', label: ['Capacity'], row: 2, col: 4, span: 2, tone: 'c', text: `${P[3]} affects performance in a non-linear way: the more it fills, the faster performance falls.` },
      { name: 'Security', label: ['Security'], row: 3, col: 0, span: 3, tone: 'c', text: `${P[2]} feeds cost and price. Compliance is in its description, not its name.` },
      { name: 'Value', label: ['Value'], row: 3, col: 3, span: 3, tone: 'c', text: `${P[4]} is cost and price, which feed performance and capacity.` },
      { name: 'Cost', label: ['Cost'], row: 4, col: 0, span: 3, tone: 'e', text: 'Cost sits under the value pillar.' },
      { name: 'Price', label: ['Price'], row: 4, col: 3, span: 3, tone: 'e', text: 'Price sits under the value pillar.' },
      { name: 'Inventory', label: ['Inventory'], row: 5, col: 0, span: 2, tone: 'e', text: 'Not a pillar: it sits under all five and the pillars feed it.' },
      { name: 'Configuration', label: ['Configuration'], row: 5, col: 2, span: 2, tone: 'e', text: 'Not a pillar: it sits under all five. A performance problem can come from configuration.' },
      { name: 'Sustainability', label: ['Sustain-', 'ability'], row: 5, col: 4, span: 2, tone: 'e', text: 'Not a pillar. Configuration impacts sustainability.' },
    ],
    arrows: [
      { from: 'Share', to: 'Contention' }, { from: 'Utilization', to: 'Contention' }, { from: 'Contention', to: 'Performance' },
      { from: 'Utilization', to: 'Capacity' }, { from: 'Reservation', to: 'Capacity' }, { from: 'Commitment', to: 'Capacity' },
      { from: 'Capacity', to: 'Performance', tone: 'alert' }, { from: 'Availability', to: 'Performance' }, { from: 'Availability', to: 'Value' },
      { from: 'Security', to: 'Value' }, { from: 'Value', to: 'Performance' }, { from: 'Value', to: 'Capacity' },
      { from: 'Value', to: 'Cost' }, { from: 'Value', to: 'Price' }, { from: 'Configuration', to: 'Sustainability' },
    ],
  },
  {
    id: 'consumer-provider',
    title: 'The consumer and the provider',
    description: 'Tenants consume IaaS through a portal; the provider runs IaaS management, private cloud operations, the cloud platform, security operations and virtualization.',
    cols: 6,
    nodes: [
      { name: 'Tenant portal', label: ['Tenant portal', 'The consumer side'], row: 0, col: 0, span: 6, tone: 'a', text: 'Tenants consume and pay for IaaS through a self-service portal and API: KPI and SLA reports, inventory, projects, troubleshooting, security, team and bill.' },
      { name: 'IaaS management', label: ['IaaS management'], row: 1, col: 0, span: 6, tone: 'b', text: 'The services above the platform (Kubernetes, database, desktop, private AI, VM), each managed by its persona: SRE, DBA, the VDI team.' },
      { name: 'Private cloud operations', label: ['Private cloud', 'operations'], row: 2, col: 0, span: 4, tone: 'c', text: 'Day-to-day running (NOC live screen, alerts, tasks, events, health check, KPI), operations management and inventory management.' },
      { name: 'Security operations', label: ['Security', 'operations'], row: 2, col: 4, span: 2, tone: 'c', text: 'Threat, compliance, audit and events.' },
      { name: 'Cloud platform management', label: ['Cloud platform management'], row: 3, col: 0, span: 6, tone: 'd', text: 'VCF as a Broadcom product: identity (users, roles, single sign-on) and platform (licenses, certificates, life cycle, appliances).' },
      { name: 'Virtualization', label: ['Virtualization', 'Servers, storage and network'], row: 4, col: 0, span: 6, tone: 'e', text: 'The virtualization manager over servers, storage and network, integrated with hardware management: top-of-rack switches, racks, backup, arrays.' },
    ],
    arrows: [
      { from: 'Tenant portal', to: 'IaaS management' }, { from: 'IaaS management', to: 'Private cloud operations' },
      { from: 'IaaS management', to: 'Security operations' },
      { from: 'Private cloud operations', to: 'Cloud platform management' }, { from: 'Security operations', to: 'Cloud platform management' },
      { from: 'Cloud platform management', to: 'Virtualization' },
    ],
  },
];

export const ids = () => DIAGRAMS.map((d) => d.id);
export const diagramOf = (id) => DIAGRAMS.find((d) => d.id === id);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const TONE = { a: 'var(--accent)', b: 'var(--ink3)', c: 'var(--ink2)', d: 'var(--mute)', e: 'var(--ink3)', f: 'var(--danger, #b3261e)' };

/** The laid-out boxes: x, y, w, h of each node. Columns share the width; a row is as tall as its tallest box. */
export function layout(d, drawn = d.nodes) {
  const colW = (W - 2 * PAD - (d.cols - 1) * GAP) / d.cols;
  const rows = [...new Set(drawn.map((n) => n.row))].sort((a, b) => a - b);
  const heightOf = Object.fromEntries(rows.map((r) => [r, Math.max(...drawn.filter((n) => n.row === r).map((n) => n.label.length * LINE + 14))]));
  let y = TOP;
  const top = {};
  for (const r of rows) { top[r] = y; y += heightOf[r] + ROW_GAP; }
  const boxes = Object.fromEntries(drawn.map((n) => {
    const span = n.span ?? 1;
    return [n.name, { ...n, x: PAD + n.col * (colW + GAP), y: top[n.row], w: span * colW + (span - 1) * GAP, h: heightOf[n.row] }];
  }));
  const bottom = rows.length ? top[rows[rows.length - 1]] + heightOf[rows[rows.length - 1]] : TOP;
  return { boxes, height: bottom + 16 };
}

const edge = (b, tx, ty) => {
  // Where the line from the centre of box b towards (tx, ty) leaves b.
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, dx = tx - cx, dy = ty - cy;
  if (dx === 0 && dy === 0) return [cx, cy];
  const k = Math.min(dx === 0 ? Infinity : (b.w / 2) / Math.abs(dx), dy === 0 ? Infinity : (b.h / 2) / Math.abs(dy));
  return [cx + dx * k, cy + dy * k];
};
const f = (n) => Math.round(n * 10) / 10;

function arrowPath(a, A, B) {
  if (a.via === 'right' || a.via === 'left') {
    const right = a.via === 'right';
    const x = right ? W - 6 : 6;
    const [x1] = [right ? A.x + A.w : A.x];
    const x2 = right ? B.x + B.w : B.x;
    const y1 = A.y + A.h / 2, y2 = B.y + B.h / 2;
    return `M ${f(x1)} ${f(y1)} H ${x} V ${f(y2)} H ${f(x2 + (right ? 5 : -5))}`;
  }
  const [x1, y1] = edge(A, B.x + B.w / 2, B.y + B.h / 2);
  const [x2, y2] = edge(B, A.x + A.w / 2, A.y + A.h / 2);
  return `M ${f(x1)} ${f(y1)} L ${f(x2)} ${f(y2)}`;
}

/**
 * The SVG of one diagram. `links` maps a box name to the href of its section; a box with no link is not drawn (R-DIAGRAM-002), and
 * neither is an arrow to it. Every word is SVG text. Colours are the site's variables, so both themes follow.
 */
export function drawDiagram(d, links) {
  const drawn = d.nodes.filter((n) => links[n.name]);
  const { boxes, height } = layout(d, drawn);
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${f(height)}" width="${W}" height="${f(height)}" role="group" aria-label="${esc(d.title)}" font-family="inherit" class="dg" data-diagram="${esc(d.id)}">`);
  out.push('<defs><marker id="dg-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="context-stroke"/></marker></defs>');
  out.push(`<text x="${PAD}" y="26" font-size="17" font-weight="700" fill="var(--ink)">${esc(d.title)}</text>`);
  for (const a of d.arrows) {
    const A = boxes[a.from], B = boxes[a.to];
    if (!A || !B) continue;
    const stroke = a.tone === 'alert' ? 'var(--danger, #b3261e)' : 'var(--mute)';
    out.push(`<path data-link="${esc(a.from)}|${esc(a.to)}" d="${arrowPath(a, A, B)}" fill="none" stroke="${stroke}" stroke-width="1.6" marker-end="url(#dg-head)"/>`);
  }
  for (const n of Object.values(boxes)) {
    const lines = n.label.map((t, i) => `<text x="${f(n.x + n.w / 2)}" y="${f(n.y + 22 + i * LINE)}" text-anchor="middle" font-size="${i === 0 ? 16 : 15}" font-weight="${i === 0 ? 700 : 400}" fill="var(--ink)">${esc(t)}</text>`).join('');
    out.push(`<a href="${esc(links[n.name])}" data-box="${esc(n.name)}" tabindex="0" aria-label="${esc(n.label.join(' '))}: open its section of the Book" class="dg-box"><rect x="${f(n.x)}" y="${f(n.y)}" width="${f(n.w)}" height="${f(n.h)}" rx="8" fill="var(--panel2)" stroke="${TONE[n.tone] ?? 'var(--mute)'}" stroke-width="1.6"/>${lines}</a>`);
  }
  out.push('</svg>');
  return out.join('\n') + '\n';
}

/** The text of every drawn box, for the list under the drawing and for the checks. */
export const diagramTexts = (d, links = Object.fromEntries(d.nodes.map((n) => [n.name, true]))) =>
  d.nodes.filter((n) => links[n.name]).map((n) => ({ name: n.name, label: n.label.join(' '), text: n.text }));

/** The boxes with no section: they are left out of the drawing, and the page says where it stops. */
export const omitted = (d, links) => d.nodes.filter((n) => !links[n.name]).map((n) => n.name);
