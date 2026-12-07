// The drawings that are ported from the author's originals at the original's positions (R-DIAGRAM-005): the SP5 framework and the finding
// flow, whose originals are SVG files and are kept as they are; the proactive operations map and the consumer and provider view, whose
// originals are bitmaps, redrawn here as SVG with each element at the original's position. Every number below is a position in the
// original's own pixels (985 wide). What differs from an original is listed in `corrected`, each with its reason.
import { SP5_BODY, FINDING_FLOW_BODY } from './originalSvgs.mjs';
import { WIDTHS } from './originalWidths.mjs';
import { PILLARS_SIZE, PILLARS_BOXES, PILLARS_BODY } from './pillarsBody.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const FONT = "'Segoe UI', Helvetica, Arial, sans-serif";

const BOOK_PATH = '<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17H7.5A2.5 2.5 0 0 0 5 21.5z"/><path d="M5 4.5v17M9 7h6"/>';

/** Shared words of the differences every drawing has. */
const ICONS = { what: 'A small book icon sits on the corner of every linked box', why: 'It opens the section of the Book that the box is about. It takes no room in the layout.' };
const NARROW = { what: 'On a narrow screen the drawing keeps its size and scrolls inside its frame', why: 'The drawing is wider than a phone and its words would be unreadable if it shrank.' };

// ---- the proactive operations map (original: media/proactive-operations.png, 985 by 428) ----
const grad = '<defs><linearGradient id="po-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F7F7"/><stop offset="1" stop-color="#D4D4D4"/></linearGradient><linearGradient id="po-p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F4F4"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient><linearGradient id="po-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0F0F0"/><stop offset="1" stop-color="#D2D2D2"/></linearGradient><marker id="po-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#000"/></marker></defs>';
const stream = (y, h, title, sub) => `<rect x="105" y="${y}" width="580" height="${h}" fill="url(#po-p)" stroke="#E6E6E6"/><text x="395" y="${y + 20}" text-anchor="middle" font-size="17" font-weight="700" fill="#000">${esc(title)}</text><text x="395" y="${y + h - 13}" text-anchor="middle" font-size="14" fill="#000">${esc(sub)}</text>`;
const diamond = (cx, a, b) => `<path d="M${cx - 68} 90L${cx} 46L${cx + 68} 90L${cx} 134z" fill="#FFFFFF" fill-opacity=".6" stroke="#E4E4E4"/><text x="${cx}" y="86" text-anchor="middle" font-size="13" fill="#000">${esc(a)}</text><text x="${cx}" y="102" text-anchor="middle" font-size="13" fill="#000">${esc(b)}</text>`;
const PROACTIVE_BODY = [
  grad,
  '<rect x="10" y="12" width="79" height="140" fill="url(#po-l)" stroke="#C8C8C8"/><text x="49" y="92" text-anchor="middle" font-size="19" font-weight="700" fill="#FF0000">Reactive</text>',
  '<rect x="10" y="173" width="79" height="245" fill="url(#po-l)" stroke="#C8C8C8"/><text x="49" y="302" text-anchor="middle" font-size="19" font-weight="700" fill="#00B050">Proactive</text>',
  '<rect x="105" y="12" width="712" height="140" fill="url(#po-p)" stroke="#E6E6E6"/><text x="461" y="36" text-anchor="middle" font-size="17" font-weight="700" fill="#000">Manual Process by Operations Team</text>',
  '<rect x="118" y="50" width="90" height="32" fill="#FFFFFF" stroke="#E8E8E8"/><text x="163" y="71" text-anchor="middle" font-size="15" fill="#FF0000">Complaint</text>',
  '<rect x="118" y="98" width="90" height="32" fill="#FFFFFF" stroke="#E8E8E8"/><text x="163" y="119" text-anchor="middle" font-size="15" fill="#FF0000">Alert</text>',
  '<path d="M208 66H222V114H208M222 90H236" fill="none" stroke="#000" stroke-width="3" marker-end="url(#po-a)"/>',
  diamond(305, 'Configuration', 'Issue?'), diamond(446, 'Availability', 'Issue?'), diamond(588, 'Known', 'Bugs?'), diamond(729, 'Consumption', 'Issue?'),
  '<path d="M797 90H842V195H864" fill="none" stroke="#000" stroke-width="3" marker-end="url(#po-a)"/>',
  stream(173, 53, 'Automated Process', 'Morning health check of config and state, with remediation following rules set by IT'),
  stream(237, 53, 'Insight', 'Important-but-not-urgent symptoms that are best reviewed top down, by someone familiar'),
  stream(302, 53, 'Modelling', 'Quantification method to enable observability at scale'),
  stream(368, 50, 'Monthly Performance Baselining', 'Monthly overall performance analysis. Cover both Guest OS and VM'),
  '<path d="M685 198H705V388H685M685 263H705M685 328H705M705 296H722" fill="none" stroke="#000" stroke-width="3" marker-end="url(#po-a)"/>',
  '<rect x="724" y="238" width="93" height="116" fill="url(#po-g)" stroke="#C8C8C8"/><text x="770" y="293" text-anchor="middle" font-size="15" fill="#000">Human</text><text x="770" y="311" text-anchor="middle" font-size="15" fill="#000">Expert</text>',
  '<path d="M817 296H842V90" fill="none" stroke="#000" stroke-width="3"/>',
  '<rect x="866" y="163" width="111" height="64" fill="url(#po-g)" stroke="#C8C8C8"/><text x="921" y="200" text-anchor="middle" font-size="15" fill="#000">Remediation</text>',
  '<g font-size="12" fill="#000"><text x="869" y="244">vMotion VM</text><text x="869" y="257">Reboot Windows</text><text x="869" y="270">Restart Pod</text></g>',
].join('\n');

// ---- the consumer and provider view (original: the gallery's first drawing, 985 by 542) ----
const BLUE = '#2E75B6';
const leaf = (x, y, w, t, h = 24) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#D6D6D6"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="11.5" fill="#262626">${esc(t)}</text>`;
const col = (x, ys, items) => items.map((t, i) => leaf(x, ys + i * 27.6, 90, t)).join('');
const bar = (x, y, w, t, fill) => `<rect x="${x}" y="${y}" width="${w}" height="24" fill="${fill}"/><text x="${x + w / 2}" y="${y + 16}" text-anchor="middle" font-size="11.5" fill="#FFFFFF">${esc(t)}</text>`;
const lane = (y, t, ds) => `<line x1="0" y1="${y}" x2="981" y2="${y}" stroke="${BLUE}" stroke-width="1.6"/><text x="6" y="${y + 14}" font-size="14" font-weight="700" fill="#000">${esc(t)}</text>${ds.map((d, i) => `<text x="6" y="${y + 30 + i * 12.5}" font-size="11" fill="#7F7F7F">${esc(d)}</text>`).join('')}`;
const heads = (x, y, t) => `<text x="${x}" y="${y}" font-size="12" font-weight="700" fill="#000">${esc(t)}</text>`;
const sub = (x, y, t) => `<text x="${x}" y="${y}" font-size="11.5" font-weight="700" fill="#000">${esc(t)}</text>`;
const CONSUMER_BODY = [
  lane(7, 'Private Cloud: Consumer', ['Tenant Organizations consume and pay', 'the IaaS via self-service portal and API']),
  lane(95, 'Private Cloud: Provider', ['Using the virtualized infrastructure as', 'building blocks, it defines a private', 'cloud and allocate to tenants.', 'It comes with operations at scale', 'capabilities.']),
  lane(447, 'Virtualization', ['Physical machines is virtualized. Deep', 'hardware integration, including TOR,', 'rack, backup and physical array.']),
  '<rect x="225" y="19" width="756" height="64" fill="#E7F0FB"/>', heads(233, 34, "Tenant's Portal"),
  ...[['SLA Monitoring', 316, 74], ['Inventory', 406, 76], ['Project', 497, 76], ['Troubleshooting', 589, 77], ['Security', 680, 76], ['Team', 771, 76], ['Bill', 862, 76]].map(([t, x, w]) => `<rect x="${x}" y="42" width="${w}" height="23" fill="#C9DCF2"/><text x="${x + w / 2}" y="57" text-anchor="middle" font-size="11.5" fill="#262626">${esc(t)}</text>`),
  '<rect x="225" y="106" width="756" height="63" fill="#EDEDED"/>', heads(233, 121, 'IaaS Management'),
  '<text x="233" y="134" font-size="10.5" fill="#7F7F7F">Defining and managing the services that sit on top of the platform. Different persona (e.g., SRE, DBA, VDI) manage their respective services.</text>',
  ...[['Kubernetes', 316, 108], ['Database', 434, 108], ['Desktop', 553, 108], ['Private AI', 672, 108], ['Virtual Machine', 791, 110]].map(([t, x, w]) => leaf(x, 142, w, t, 23)),
  '<rect x="225" y="185" width="370" height="250" rx="9" fill="#EDEDED"/>', heads(235, 202, 'Private Cloud Operations'),
  '<g font-size="10.5" fill="#7F7F7F"><text x="235" y="216">End to end governance of the private cloud, from planning to monitoring to</text><text x="235" y="229">troubleshooting.</text></g>',
  sub(240, 254, 'Day-to-Day Running'), sub(355, 254, 'Ops Management'), sub(471, 254, 'Inventory Management'),
  '<path d="M343 240V430M459 240V430" stroke="#FFFFFF" stroke-width="1.4"/>',
  col(240, 263, ['NOC (Live!)', 'Alert | Symptom', 'Tasks', 'Events', 'Health Check', 'SLA']),
  col(355, 263, ['Availability', 'Capacity', 'Performance', 'Cost | Price', 'Configuration', 'Sustainability']),
  col(471, 263, ['Inventory', 'Tag', 'Group', 'Folder']),
  '<rect x="606" y="185" width="225" height="250" rx="9" fill="#EDEDED"/>', heads(616, 202, 'Cloud Platform Management'),
  '<g font-size="10.5" fill="#7F7F7F"><text x="616" y="216">Managing the software that defines the private</text><text x="616" y="229">cloud. This is VCF as a software product of Broadcom</text></g>',
  sub(620, 254, 'Identity'), sub(726, 254, 'Platform'),
  col(620, 263, ['User', 'Password', 'Role', 'Single Sign-On']), col(726, 263, ['License', 'Certificates', 'Lifecycle', 'Appliance']),
  '<rect x="845" y="185" width="136" height="250" rx="9" fill="#EDEDED"/>', heads(853, 201, 'Security Operations'),
  col(865, 263, ['Threat', 'Compliance', 'Audit', 'Events']),
  bar(225, 456, 756, 'Virtualization Manager', '#7F7F7F'), bar(319, 485, 188, 'Server', '#7F7F7F'), bar(517, 485, 188, 'Storage', '#7F7F7F'), bar(714, 485, 188, 'Network', '#7F7F7F'),
  bar(225, 514, 756, 'Hardware  |  Hardware Management', '#7F7F7F'),
].join('\n');

export const ORIGINALS = {
  sp5: {
    width: 985, height: 661, font: FONT, body: SP5_BODY,
    source: 'media/sp5-framework.svg in e1-rahabok/private-cloud-explained',
    boxes: [
      { name: 'Strategy', x: 157, y: 36, w: 823, h: 80 }, { name: 'Policy', x: 157, y: 122, w: 240, h: 82 },
      { name: 'Process', x: 740, y: 122, w: 240, h: 82 }, { name: 'People', x: 398, y: 204, w: 342, h: 81 },
      { name: 'Availability', x: 157, y: 341, w: 137, h: 40 }, { name: 'Performance', x: 328, y: 341, w: 137, h: 40 },
      { name: 'Security', x: 500, y: 341, w: 137, h: 40 }, { name: 'Capacity', x: 672, y: 341, w: 137, h: 40 },
      { name: 'Value', x: 843, y: 341, w: 137, h: 40 }, { name: 'Inventory and Configuration', x: 157, y: 389, w: 823, h: 40 },
      { name: 'Platform', x: 157, y: 458, w: 823, h: 198 },
    ],
    corrected: [
      { what: 'The fourth pillar is named "Security"', why: 'The original names it "Compliance". The author, 2026-12-03: the pillars are Availability, Performance, Security, Capacity and Value, in the drawings, the quiz and all text. Compliance belongs to the description of Security.' },
      ICONS, NARROW,
    ],
  },
  pillars: {
    width: PILLARS_SIZE[0], height: PILLARS_SIZE[1], font: FONT, body: PILLARS_BODY, pboxes: true,
    source: 'project/sources/Ops Management.drawio in e1-rahabok/agent-e2 (the author\'s file, 2026-12-03)',
    boxes: PILLARS_BOXES.map(({ name, x, y, w, h }) => ({ name, x, y, w, h })),
    nodes: PILLARS_BOXES.map((b) => ({ name: b.name, label: [b.name], text: b.tip })),
    map: {
      Contention: { book: 'part-1', page: 'performance-management', heading: 'Performance Management' },
      Performance: { book: 'part-1', page: 'your-private-cloud/sp5-framework-pillars', heading: 'Performance', under: ['SP5 Framework: Pillars'] },
      Availability: { book: 'part-1', page: 'your-private-cloud/sp5-framework-pillars', heading: 'Availability', under: ['SP5 Framework: Pillars'] },
      Compliance: { book: 'part-1', page: 'your-private-cloud/sp5-framework-pillars', heading: 'Compliance and Security', under: ['SP5 Framework: Pillars'] },
      Utilization: { book: 'part-1', page: 'capacity-management', heading: 'Capacity Model', under: ['Capacity Management'] },
      Reservation: { book: 'part-1', page: 'capacity-management', heading: 'Capacity Model', under: ['Capacity Management'] },
      Capacity: { book: 'part-1', page: 'your-private-cloud/sp5-framework-pillars', heading: 'Capacity', under: ['SP5 Framework: Pillars'] },
      Cost: { book: 'part-1', page: 'value-management', heading: 'Cost', under: ['Value Management'] },
      Allocation: { book: 'part-1', page: 'capacity-management', heading: 'Capacity Model', under: ['Capacity Management'] },
      Commitment: { book: 'part-1', page: 'capacity-management', heading: 'Capacity Model', under: ['Capacity Management'] },
      Price: { book: 'part-1', page: 'value-management', heading: 'Price', under: ['Value Management'] },
      Configuration: { book: 'part-1', page: 'your-private-cloud/sp5-framework-pillars', heading: 'Non-Pillars', under: ['SP5 Framework: Pillars'] },
      Security: { book: 'part-1', page: 'your-private-cloud/sp5-framework-pillars', heading: 'Compliance and Security', under: ['SP5 Framework: Pillars'] },
      Inventory: { book: 'part-1', page: 'your-private-cloud/sp5-framework-pillars', heading: 'Non-Pillars', under: ['SP5 Framework: Pillars'] },
      Sustainability: { book: 'part-1', page: 'your-private-cloud/sp5-framework-pillars', heading: 'Non-Pillars', under: ['SP5 Framework: Pillars'] },
      Buffer: { book: 'part-1', page: 'capacity-management', heading: 'Capacity Model', under: ['Capacity Management'] },
      Share: { book: 'part-1', page: 'capacity-management', heading: 'Capacity Model', under: ['Capacity Management'] },
      Value: { book: 'part-1', page: 'your-private-cloud/sp5-framework-pillars', heading: 'Cost and Price', under: ['SP5 Framework: Pillars'] },
    },
    corrected: [
      { what: 'The drawing is drawn from the author\'s file Ops Management.drawio', why: 'The file replaces the earlier picture of the pillars, which lacked Share. Its boxes, colour groups and arrows are the file\'s, in the file\'s positions.' },
      { what: 'A box lights its arrows when it is picked', why: 'Eighteen boxes and 32 arrows cross each other. Lighting the arrows of one box lets the reader follow them. The arrows keep their routes.' },
      ICONS, NARROW,
    ],
  },
  'alert-flow': {
    width: 1080, height: 360, font: FONT, body: FINDING_FLOW_BODY,
    source: 'media/finding-flow.svg in e1-rahabok/private-cloud-explained',
    boxes: [
      { name: 'Finding', x: 30, y: 30, w: 180, h: 110 }, { name: 'Insight', x: 590, y: 30, w: 180, h: 110 },
      { name: 'Daily Check', x: 870, y: 30, w: 180, h: 110 }, { name: 'Issue', x: 310, y: 220, w: 180, h: 110 },
      { name: 'Alert', x: 590, y: 220, w: 180, h: 110 }, { name: 'Notification', x: 870, y: 220, w: 180, h: 110 },
    ],
    corrected: [ICONS, NARROW],
    nodes: [
      { name: 'Finding', label: ['Finding'], text: 'The source is logs, events, metrics and tasks. A positive finding goes to Insight. A negative finding goes to Issue.' },
      { name: 'Insight', label: ['Insight'], text: 'Not urgent. It requires a subject matter expert. An insight goes to the Daily Check.' },
      { name: 'Daily Check', label: ['Daily Check'], text: 'The start-of-day and end-of-day check, where the non-important issues and the insights are reviewed.' },
      { name: 'Issue', label: ['Issue'], text: 'A symptom. Every issue goes to Insight. An urgent issue also becomes an Alert.' },
      { name: 'Alert', label: ['Alert'], text: 'The NOC team watches the alerts multiple times a day. A non-important issue goes to the Daily Check. An urgent issue becomes a Notification.' },
      { name: 'Notification', label: ['Notification'], text: 'Immediately pushed to mobile or email.' },
    ],
    map: {
      Finding: { book: 'part-2', page: 'proactive-operations', heading: 'Alert', under: ['Proactive Operations'] },
      Insight: { book: 'part-2', page: 'proactive-operations', heading: 'Proactive Operations' },
      'Daily Check': { book: 'part-2', page: 'proactive-operations', heading: 'Daily Health Check', under: ['Proactive Operations'] },
      Issue: { book: 'part-2', page: 'proactive-operations', heading: 'Alert', under: ['Proactive Operations'] },
      Alert: { book: 'part-2', page: 'proactive-operations', heading: 'Alert', under: ['Proactive Operations'] },
      Notification: { book: 'part-2', page: 'proactive-operations', heading: 'Alert', under: ['Proactive Operations'] },
    },
  },
  proactive: {
    width: 985, height: 428, font: FONT, body: PROACTIVE_BODY,
    source: 'media/proactive-operations.png in e1-rahabok/private-cloud-explained',
    boxes: [
      { name: 'Complaint', x: 118, y: 50, w: 90, h: 32 }, { name: 'Alert', x: 118, y: 98, w: 90, h: 32 },
      { name: 'Manual Process by Operations Team', x: 105, y: 12, w: 712, h: 140 },
      { name: 'Automated Process', x: 105, y: 173, w: 580, h: 53 }, { name: 'Insight', x: 105, y: 237, w: 580, h: 53 },
      { name: 'Modelling', x: 105, y: 302, w: 580, h: 53 }, { name: 'Monthly Performance Baselining', x: 105, y: 368, w: 580, h: 50 },
      { name: 'Human Expert', x: 724, y: 238, w: 93, h: 116 }, { name: 'Remediation', x: 866, y: 163, w: 111, h: 64 },
    ],
    corrected: [
      { what: 'The drawing is redrawn as SVG', why: 'The original is a bitmap. Its words cannot be searched or enlarged without blur. Every box, word and arrow is at the original\'s position.' },
      ICONS, NARROW,
    ],
    nodes: [
      { name: 'Complaint', label: ['Complaint'], text: 'Reactive operations start from a complaint, at random times, day and night.' },
      { name: 'Alert', label: ['Alert'], text: 'Or from an alert. A complaint and an alert both go to the manual process.' },
      { name: 'Manual Process by Operations Team', label: ['Manual Process by Operations Team'], text: 'Four questions, each with its own order of checks: configuration issue, availability issue, known bugs, consumption issue. The answer goes to remediation.' },
      { name: 'Automated Process', label: ['Automated Process'], text: 'The morning health check of configuration and state, with remediation following rules set by IT.' },
      { name: 'Insight', label: ['Insight'], text: 'Important-but-not-urgent symptoms that are best reviewed top down, by someone familiar.' },
      { name: 'Modelling', label: ['Modelling'], text: 'A quantification method to enable observability at scale.' },
      { name: 'Monthly Performance Baselining', label: ['Monthly Performance Baselining'], text: 'The monthly overall performance analysis. It covers both the guest operating system and the VM.' },
      { name: 'Human Expert', label: ['Human Expert'], text: 'The four proactive streams go to a human expert, who decides the remediation.' },
      { name: 'Remediation', label: ['Remediation'], text: 'For example vMotion a VM, reboot Windows, restart a pod. The reactive findings go straight to remediation.' },
    ],
    map: {
      Complaint: { book: 'part-2', page: 'proactive-operations', heading: 'Alert', under: ['Proactive Operations'] },
      Alert: { book: 'part-2', page: 'proactive-operations', heading: 'Alert', under: ['Proactive Operations'] },
      'Manual Process by Operations Team': { book: 'part-2', page: 'proactive-operations', heading: 'Proactive Operations' },
      'Automated Process': { book: 'part-2', page: 'proactive-operations', heading: 'Daily Health Check', under: ['Proactive Operations'] },
      Insight: { book: 'part-2', page: 'proactive-operations', heading: 'Proactive Operations' },
      Modelling: { book: 'part-2', page: 'proactive-operations', heading: 'Proactive Operations' },
      'Monthly Performance Baselining': { book: 'part-1', page: 'performance-management', heading: 'Baseline Profiling' },
      'Human Expert': { book: 'part-2', page: 'proactive-operations', heading: 'Proactive Operations' },
      Remediation: { book: 'part-2', page: 'proactive-operations', heading: 'Proactive Operations' },
    },
  },
  'consumer-provider': {
    width: 985, height: 542, font: FONT, body: CONSUMER_BODY,
    source: 'the first drawing of the gallery in docs/cadence-map/index.html in e1-rahabok/private-cloud-explained',
    boxes: [
      { name: 'Tenant portal', x: 225, y: 19, w: 756, h: 64 }, { name: 'IaaS management', x: 225, y: 106, w: 756, h: 63 },
      { name: 'Private cloud operations', x: 225, y: 185, w: 370, h: 250 }, { name: 'Cloud platform management', x: 606, y: 185, w: 225, h: 250 },
      { name: 'Security operations', x: 845, y: 185, w: 136, h: 250 }, { name: 'Virtualization', x: 225, y: 456, w: 756, h: 82 },
    ],
    corrected: [
      { what: 'The drawing is redrawn as SVG', why: 'The original is a bitmap inside the page\'s gallery. Its words cannot be searched or enlarged without blur. Every box and word is at the original\'s position.' },
      { what: 'The drawing is a page of its own', why: 'The author, 2026-12-03: the gallery is for the Book pages of the SP5 framework part. This drawing is one of the six doors into the Book.' },
      ICONS, NARROW,
    ],
  },
};

/** Gives each single-line word of a redrawn bitmap the width it has in the original, so that a font of another width does not push it out of its box. */
const fitWords = (body, widths) => !widths ? body : body.replace(/<text ([^>]*)>([^<]*)<\/text>/g, (m, attrs, label) => {
  const w = widths[label.replace(/&(amp|lt|gt);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>' })[e])];
  return w && !/textLength/.test(attrs) ? `<text ${attrs} textLength="${w}" lengthAdjust="spacingAndGlyphs">${label}</text>` : m;
});

/** The pillars drawing: each box of the file, between its markers, becomes a link to its section of the Book, so a pick on the box lights its arrows. */
const pboxLinks = (body, links, d) => body.replace(/<!--pbox:([^>]*?)-->([\s\S]*?)<!--\/pbox-->/g, (m, name, inner) => links[name]
  ? `<a href="${esc(links[name])}" data-box="${esc(name)}" tabindex="0" aria-label="${esc(name)}: open its section of the Book" class="dg-pbox">${inner}</a>`
  : inner);

/** The drawing of an original, as one SVG: its markup as the original has it, then a book icon at the corner of each linked box. */
export function drawOriginal(d, links) {
  const o = ORIGINALS[d.id];
  const icons = o.boxes.filter((b) => links[b.name]).map((b) => {
    // A small box keeps its words clear: the icon sits on its top right corner. A larger box holds it inside that corner.
    const small = b.h <= 40, r = small ? 8 : 10;
    const edge = d.id === 'sp5' && b.h === 40 && b.y === 341;
    const cx = Math.min(small ? b.x + b.w : b.x + b.w - r - 4, o.width - r - 2), cy = edge ? b.y + b.h / 2 : small ? b.y : b.y + r + 4;
    const label = (d.nodes.find((n) => n.name === b.name)?.label ?? [b.name]).join(' ');
    return `<a href="${esc(links[b.name])}" data-box="${esc(b.name)}" tabindex="0" aria-label="${esc(label)}: open its section of the Book" class="dg-icon"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="#0F7B8A" stroke-width="1.5"/><g transform="translate(${cx} ${cy}) scale(${r / 14}) translate(-12 -12)" fill="none" stroke="#0F7B8A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${BOOK_PATH}</g></a>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.width} ${o.height}" width="${o.width}" height="${o.height}" role="group" aria-label="${esc(d.title)}" font-family="${esc(o.font)}" class="dg dg-original" data-diagram="${esc(d.id)}" data-original="${o.width}">
<rect x="0" y="0" width="${o.width}" height="${o.height}" fill="#FFFFFF"/>
${o.pboxes ? pboxLinks(o.body, links, d) : fitWords(o.body, WIDTHS[d.id])}
${icons.join('\n')}
</svg>
`;
}
