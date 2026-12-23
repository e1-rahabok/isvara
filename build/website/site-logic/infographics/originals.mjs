// The drawings that are ported from the author's originals at the original's positions (R-DIAGRAM-005): the SP5 framework and the finding
// flow, whose originals are SVG files and are kept as they are; the proactive operations map and the consumer and provider view, whose
// originals are bitmaps, redrawn here as SVG with each element at the original's position. Every number below is a position in the
// original's own pixels (985 wide). What differs from an original is listed in `corrected`, each with its reason.
import { SP5_BODY, FINDING_FLOW_BODY } from './originalSvgs.mjs';
import { WIDTHS } from './originalWidths.mjs';
import { fileWording } from './diagramWords.mjs';
import { level0Original } from './healthCheckLevel0.mjs';
import { PILLARS_SIZE, PILLARS_BOXES, PILLARS_BODY } from './pillarsBody.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const FONT = "'Segoe UI', Helvetica, Arial, sans-serif";

const wording = fileWording;
const BOOK_PATH = '<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17H7.5A2.5 2.5 0 0 0 5 21.5z"/><path d="M5 4.5v17M9 7h6"/>';

/** Shared words of the differences every drawing has. */
const icons = (wording) => ({ what: wording('infographic-other', 'drawing-icons-a-small-book-icon-sits'), why: wording('infographic-other', 'drawing-icons-a-small-book-icon-sits-why') });
const narrow = (wording) => ({ what: wording('infographic-other', 'drawing-narrow-on-a-narrow-screen-the'), why: wording('infographic-other', 'drawing-narrow-on-a-narrow-screen-the-why') });

// ---- the proactive operations map (original: media/proactive-operations.png, 985 by 428) ----
const grad = '<defs><linearGradient id="po-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F7F7"/><stop offset="1" stop-color="#D4D4D4"/></linearGradient><linearGradient id="po-p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F4F4"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient><linearGradient id="po-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0F0F0"/><stop offset="1" stop-color="#D2D2D2"/></linearGradient><marker id="po-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#000"/></marker></defs>';
const stream = (y, h, title, sub) => `<rect x="105" y="${y}" width="580" height="${h}" fill="url(#po-p)" stroke="#E6E6E6"/><text x="395" y="${y + 20}" text-anchor="middle" font-size="17" font-weight="700" fill="#000">${esc(title)}</text><text x="395" y="${y + h - 13}" text-anchor="middle" font-size="14" fill="#000">${esc(sub)}</text>`;
const diamond = (cx, a, b) => `<path d="M${cx - 68} 90L${cx} 46L${cx + 68} 90L${cx} 134z" fill="#FFFFFF" fill-opacity=".6" stroke="#E4E4E4"/><text x="${cx}" y="86" text-anchor="middle" font-size="13" fill="#000">${esc(a)}</text><text x="${cx}" y="102" text-anchor="middle" font-size="13" fill="#000">${esc(b)}</text>`;
const proactiveBody = (wording) => [
  grad,
  `<rect x="10" y="12" width="79" height="140" fill="url(#po-l)" stroke="#C8C8C8"/><text x="49" y="92" text-anchor="middle" font-size="19" font-weight="700" fill="#FF0000">${esc(wording('infographic-other', 'proactive-reactive'))}</text>`,
  `<rect x="10" y="173" width="79" height="245" fill="url(#po-l)" stroke="#C8C8C8"/><text x="49" y="302" text-anchor="middle" font-size="19" font-weight="700" fill="#00B050">${esc(wording('infographic-other', 'proactive-proactive'))}</text>`,
  `<rect x="105" y="12" width="712" height="140" fill="url(#po-p)" stroke="#E6E6E6"/><text x="461" y="36" text-anchor="middle" font-size="17" font-weight="700" fill="#000">${esc(wording('infographic-other', 'proactive-manual-process-by-operations-team'))}</text>`,
  `<rect x="118" y="50" width="90" height="32" fill="#FFFFFF" stroke="#E8E8E8"/><text x="163" y="71" text-anchor="middle" font-size="15" fill="#FF0000">${esc(wording('infographic-other', 'proactive-complaint'))}</text>`,
  `<rect x="118" y="98" width="90" height="32" fill="#FFFFFF" stroke="#E8E8E8"/><text x="163" y="119" text-anchor="middle" font-size="15" fill="#FF0000">${esc(wording('infographic-other', 'proactive-alert'))}</text>`,
  '<path d="M208 66H222V114H208M222 90H236" fill="none" stroke="#000" stroke-width="3" marker-end="url(#po-a)"/>',
  diamond(305, wording('infographic-other', 'proactive-configuration'), wording('infographic-other', 'proactive-issue')), diamond(446, wording('infographic-other', 'proactive-availability'), wording('infographic-other', 'proactive-issue-2')), diamond(588, wording('infographic-other', 'proactive-known'), wording('infographic-other', 'proactive-bugs')), diamond(729, wording('infographic-other', 'proactive-consumption'), wording('infographic-other', 'proactive-issue-3')),
  '<path d="M797 90H842V195H864" fill="none" stroke="#000" stroke-width="3" marker-end="url(#po-a)"/>',
  stream(173, 53, wording('infographic-other', 'proactive-automated-process'), wording('infographic-other', 'proactive-morning-health-check-of-config')),
  stream(237, 53, wording('infographic-other', 'proactive-insight'), wording('infographic-other', 'proactive-important-but-not-urgent-symptoms')),
  stream(302, 53, wording('infographic-other', 'proactive-modelling'), wording('infographic-other', 'proactive-quantification-method-to-enable-observability')),
  stream(368, 50, wording('infographic-other', 'proactive-monthly-performance-baselining'), wording('infographic-other', 'proactive-monthly-overall-performance-analysis-cover')),
  '<path d="M685 198H705V388H685M685 263H705M685 328H705M705 296H722" fill="none" stroke="#000" stroke-width="3" marker-end="url(#po-a)"/>',
  `<rect x="724" y="238" width="93" height="116" fill="url(#po-g)" stroke="#C8C8C8"/><text x="770" y="293" text-anchor="middle" font-size="15" fill="#000">${esc(wording('infographic-other', 'proactive-human'))}</text><text x="770" y="311" text-anchor="middle" font-size="15" fill="#000">${esc(wording('infographic-other', 'proactive-expert'))}</text>`,
  '<path d="M817 296H842V90" fill="none" stroke="#000" stroke-width="3"/>',
  `<rect x="866" y="163" width="111" height="64" fill="url(#po-g)" stroke="#C8C8C8"/><text x="921" y="200" text-anchor="middle" font-size="15" fill="#000">${esc(wording('infographic-other', 'proactive-remediation'))}</text>`,
  `<g font-size="12" fill="#000"><text x="869" y="244">${esc(wording('infographic-other', 'proactive-vmotion-vm'))}</text><text x="869" y="257">${esc(wording('infographic-other', 'proactive-reboot-windows'))}</text><text x="869" y="270">${esc(wording('infographic-other', 'proactive-restart-pod'))}</text></g>`,
].join('\n');

// ---- the consumer and provider view (original: the gallery's first drawing, 985 by 542) ----
const BLUE = '#2E75B6';
const leaf = (x, y, w, t, h = 24) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#D6D6D6"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="11.5" fill="#262626">${esc(t)}</text>`;
const col = (x, ys, items) => items.map((t, i) => leaf(x, ys + i * 27.6, 90, t)).join('');
const bar = (x, y, w, t, fill) => `<rect x="${x}" y="${y}" width="${w}" height="24" fill="${fill}"/><text x="${x + w / 2}" y="${y + 16}" text-anchor="middle" font-size="11.5" fill="#FFFFFF">${esc(t)}</text>`;
const lane = (y, t, ds) => `<line x1="0" y1="${y}" x2="981" y2="${y}" stroke="${BLUE}" stroke-width="1.6"/><text x="6" y="${y + 14}" font-size="14" font-weight="700" fill="#000">${esc(t)}</text>${ds.map((d, i) => `<text x="6" y="${y + 30 + i * 12.5}" font-size="11" fill="#7F7F7F">${esc(d)}</text>`).join('')}`;
const heads = (x, y, t) => `<text x="${x}" y="${y}" font-size="12" font-weight="700" fill="#000">${esc(t)}</text>`;
const sub = (x, y, t) => `<text x="${x}" y="${y}" font-size="11.5" font-weight="700" fill="#000">${esc(t)}</text>`;
const consumerBody = (wording) => [
  lane(7, wording('infographic-other', 'consumer-private-cloud-consumer'), [wording('infographic-other', 'consumer-tenant-organizations-consume-and-pay'), wording('infographic-other', 'consumer-the-iaas-via-self-service')]),
  lane(95, wording('infographic-other', 'consumer-private-cloud-provider'), [wording('infographic-other', 'consumer-using-the-virtualized-infrastructure-as'), wording('infographic-other', 'consumer-building-blocks-it-defines-a'), wording('infographic-other', 'consumer-cloud-and-allocate-to-tenants'), wording('infographic-other', 'consumer-it-comes-with-operations-at'), wording('infographic-other', 'consumer-capabilities')]),
  lane(447, wording('infographic-other', 'consumer-virtualization'), [wording('infographic-other', 'consumer-physical-machines-is-virtualized-deep'), wording('infographic-other', 'consumer-hardware-integration-including-tor'), wording('infographic-other', 'consumer-rack-backup-and-physical-array')]),
  '<rect x="225" y="19" width="756" height="64" fill="#E7F0FB"/>', heads(233, 34, wording('infographic-other', 'consumer-tenant-s-portal')),
  ...[[wording('infographic-other', 'consumer-sla-monitoring'), 316, 74], [wording('infographic-other', 'consumer-inventory'), 406, 76], [wording('infographic-other', 'consumer-project'), 497, 76], [wording('infographic-other', 'consumer-troubleshooting'), 589, 77], [wording('infographic-other', 'consumer-security'), 680, 76], [wording('infographic-other', 'consumer-team'), 771, 76], [wording('infographic-other', 'consumer-bill'), 862, 76]].map(([t, x, w]) => `<rect x="${x}" y="42" width="${w}" height="23" fill="#C9DCF2"/><text x="${x + w / 2}" y="57" text-anchor="middle" font-size="11.5" fill="#262626">${esc(t)}</text>`),
  '<rect x="225" y="106" width="756" height="63" fill="#EDEDED"/>', heads(233, 121, wording('infographic-other', 'consumer-iaas-management')),
  `<text x="233" y="134" font-size="10.5" fill="#7F7F7F">${esc(wording('infographic-other', 'consumer-defining-and-managing-the-services'))}</text>`,
  ...[[wording('infographic-other', 'consumer-kubernetes'), 316, 108], [wording('infographic-other', 'consumer-database'), 434, 108], [wording('infographic-other', 'consumer-desktop'), 553, 108], [wording('infographic-other', 'consumer-private-ai'), 672, 108], [wording('infographic-other', 'consumer-virtual-machine'), 791, 110]].map(([t, x, w]) => leaf(x, 142, w, t, 23)),
  '<rect x="225" y="185" width="370" height="250" rx="9" fill="#EDEDED"/>', heads(235, 202, wording('infographic-other', 'consumer-private-cloud-operations')),
  `<g font-size="10.5" fill="#7F7F7F"><text x="235" y="216">${esc(wording('infographic-other', 'consumer-end-to-end-governance-of'))}</text><text x="235" y="229">${esc(wording('infographic-other', 'consumer-troubleshooting-2'))}</text></g>`,
  sub(240, 254, wording('infographic-other', 'consumer-day-to-day-running')), sub(355, 254, wording('infographic-other', 'consumer-ops-management')), sub(471, 254, wording('infographic-other', 'consumer-inventory-management')),
  '<path d="M343 240V430M459 240V430" stroke="#FFFFFF" stroke-width="1.4"/>',
  col(240, 263, [wording('infographic-other', 'consumer-noc-live'), wording('infographic-other', 'consumer-alert-symptom'), wording('infographic-other', 'consumer-tasks'), wording('infographic-other', 'consumer-events'), wording('infographic-other', 'consumer-health-check'), wording('infographic-other', 'consumer-sla')]),
  col(355, 263, [wording('infographic-other', 'consumer-availability'), wording('infographic-other', 'consumer-capacity'), wording('infographic-other', 'consumer-performance'), wording('infographic-other', 'consumer-cost-price'), wording('infographic-other', 'consumer-configuration'), wording('infographic-other', 'consumer-sustainability')]),
  col(471, 263, [wording('infographic-other', 'consumer-inventory-2'), wording('infographic-other', 'consumer-tag'), wording('infographic-other', 'consumer-group'), wording('infographic-other', 'consumer-folder')]),
  '<rect x="606" y="185" width="225" height="250" rx="9" fill="#EDEDED"/>', heads(616, 202, wording('infographic-other', 'consumer-cloud-platform-management')),
  `<g font-size="10.5" fill="#7F7F7F"><text x="616" y="216">${esc(wording('infographic-other', 'consumer-managing-the-software-that-defines'))}</text><text x="616" y="229">${esc(wording('infographic-other', 'consumer-cloud-this-is-vcf-as'))}</text></g>`,
  sub(620, 254, wording('infographic-other', 'consumer-identity')), sub(726, 254, wording('infographic-other', 'consumer-platform')),
  col(620, 263, [wording('infographic-other', 'consumer-user'), wording('infographic-other', 'consumer-password'), wording('infographic-other', 'consumer-role'), wording('infographic-other', 'consumer-single-sign-on')]), col(726, 263, [wording('infographic-other', 'consumer-license'), wording('infographic-other', 'consumer-certificates'), wording('infographic-other', 'consumer-lifecycle'), wording('infographic-other', 'consumer-appliance')]),
  '<rect x="845" y="185" width="136" height="250" rx="9" fill="#EDEDED"/>', heads(853, 201, wording('infographic-other', 'consumer-security-operations')),
  col(865, 263, [wording('infographic-other', 'consumer-threat'), wording('infographic-other', 'consumer-compliance'), wording('infographic-other', 'consumer-audit'), wording('infographic-other', 'consumer-events-2')]),
  bar(225, 456, 756, wording('infographic-other', 'consumer-virtualization-manager'), '#7F7F7F'), bar(319, 485, 188, wording('infographic-other', 'consumer-server'), '#7F7F7F'), bar(517, 485, 188, wording('infographic-other', 'consumer-storage'), '#7F7F7F'), bar(714, 485, 188, wording('infographic-other', 'consumer-network'), '#7F7F7F'),
  bar(225, 514, 756, wording('infographic-other', 'consumer-hardware-hardware-management'), '#7F7F7F'),
].join('\n');

export function originals(wording) {
  const ICONS = icons(wording), NARROW = narrow(wording);
  return {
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
      { what: wording('infographic-other', 'sp5-note-the-fourth-pillar-is-named'), why: wording('infographic-other', 'sp5-note-the-fourth-pillar-is-named-why') },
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
      { what: wording('infographic-other', 'pillars-note-the-drawing-is-drawn-from'), why: wording('infographic-other', 'pillars-note-the-drawing-is-drawn-from-why') },
      { what: wording('infographic-other', 'pillars-note-a-box-lights-its-arrows'), why: wording('infographic-other', 'pillars-note-a-box-lights-its-arrows-why') },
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
      { name: 'Finding', label: [wording('infographic-other', 'alert-box-label-finding')], text: wording('infographic-other', 'alert-box-text-the-source-is-logs-events') },
      { name: 'Insight', label: [wording('infographic-other', 'alert-box-label-insight')], text: wording('infographic-other', 'alert-box-text-not-urgent-it-requires-a') },
      { name: 'Daily Check', label: [wording('infographic-other', 'alert-box-label-daily-check')], text: wording('infographic-other', 'alert-box-text-the-start-of-day-and') },
      { name: 'Issue', label: [wording('infographic-other', 'alert-box-label-issue')], text: wording('infographic-other', 'alert-box-text-a-symptom-every-issue-goes') },
      { name: 'Alert', label: [wording('infographic-other', 'alert-box-label-alert')], text: wording('infographic-other', 'alert-box-text-the-noc-team-watches-the') },
      { name: 'Notification', label: [wording('infographic-other', 'alert-box-label-notification')], text: wording('infographic-other', 'alert-box-text-immediately-pushed-to-mobile-or') },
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
    width: 985, height: 428, font: FONT, body: proactiveBody(wording),
    source: 'media/proactive-operations.png in e1-rahabok/private-cloud-explained',
    boxes: [
      { name: 'Complaint', x: 118, y: 50, w: 90, h: 32 }, { name: 'Alert', x: 118, y: 98, w: 90, h: 32 },
      { name: 'Manual Process by Operations Team', x: 105, y: 12, w: 712, h: 140 },
      { name: 'Automated Process', x: 105, y: 173, w: 580, h: 53 }, { name: 'Insight', x: 105, y: 237, w: 580, h: 53 },
      { name: 'Modelling', x: 105, y: 302, w: 580, h: 53 }, { name: 'Monthly Performance Baselining', x: 105, y: 368, w: 580, h: 50 },
      { name: 'Human Expert', x: 724, y: 238, w: 93, h: 116 }, { name: 'Remediation', x: 866, y: 163, w: 111, h: 64 },
    ],
    corrected: [
      { what: wording('infographic-other', 'proactive-note-the-drawing-is-redrawn-as'), why: wording('infographic-other', 'proactive-note-the-drawing-is-redrawn-as-why') },
      ICONS, NARROW,
    ],
    nodes: [
      { name: 'Complaint', label: [wording('infographic-other', 'proactive-box-label-complaint')], text: wording('infographic-other', 'proactive-box-text-reactive-operations-start-from-a') },
      { name: 'Alert', label: [wording('infographic-other', 'proactive-box-label-alert')], text: wording('infographic-other', 'proactive-box-text-or-from-an-alert-a') },
      { name: 'Manual Process by Operations Team', label: [wording('infographic-other', 'proactive-box-label-manual-process-by-operations-team')], text: wording('infographic-other', 'proactive-box-text-four-questions-each-with-its') },
      { name: 'Automated Process', label: [wording('infographic-other', 'proactive-box-label-automated-process')], text: wording('infographic-other', 'proactive-box-text-the-morning-health-check-of') },
      { name: 'Insight', label: [wording('infographic-other', 'proactive-box-label-insight')], text: wording('infographic-other', 'proactive-box-text-important-but-not-urgent-symptoms') },
      { name: 'Modelling', label: [wording('infographic-other', 'proactive-box-label-modelling')], text: wording('infographic-other', 'proactive-box-text-a-quantification-method-to-enable') },
      { name: 'Monthly Performance Baselining', label: [wording('infographic-other', 'proactive-box-label-monthly-performance-baselining')], text: wording('infographic-other', 'proactive-box-text-the-monthly-overall-performance-analysis') },
      { name: 'Human Expert', label: [wording('infographic-other', 'proactive-box-label-human-expert')], text: wording('infographic-other', 'proactive-box-text-the-four-proactive-streams-go') },
      { name: 'Remediation', label: [wording('infographic-other', 'proactive-box-label-remediation')], text: wording('infographic-other', 'proactive-box-text-for-example-vmotion-a-vm') },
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
  'health-check-level-0': {
    ...level0Original(), font: FONT,
    source: 'project/sources/Health.drawio in e1-rahabok/agent-e2 (the author\'s file)',
    corrected: [
      { what: wording('infographic-other', 'level0-note-three-small-changes-of-words'), why: wording('infographic-other', 'level0-note-three-small-changes-of-words-why') },
      ICONS, NARROW,
    ],
  },
  'consumer-provider': {
    width: 985, height: 542, font: FONT, body: consumerBody(wording),
    source: 'the first drawing of the gallery in docs/cadence-map/index.html in e1-rahabok/private-cloud-explained',
    boxes: [
      { name: 'Tenant portal', x: 225, y: 19, w: 756, h: 64 }, { name: 'IaaS management', x: 225, y: 106, w: 756, h: 63 },
      { name: 'Private cloud operations', x: 225, y: 185, w: 370, h: 250 }, { name: 'Cloud platform management', x: 606, y: 185, w: 225, h: 250 },
      { name: 'Security operations', x: 845, y: 185, w: 136, h: 250 }, { name: 'Virtualization', x: 225, y: 456, w: 756, h: 82 },
    ],
    corrected: [
      { what: wording('infographic-other', 'consumer-note-the-drawing-is-redrawn-as'), why: wording('infographic-other', 'consumer-note-the-drawing-is-redrawn-as-why') },
      { what: wording('infographic-other', 'consumer-note-the-drawing-is-a-page'), why: wording('infographic-other', 'consumer-note-the-drawing-is-a-page-why') },
      ICONS, NARROW,
    ],
  },
  };
}
export const ORIGINALS = originals(fileWording);

/** Gives each single-line word of a redrawn bitmap the width it has in the original, so that a font of another width does not push it out of its box. */
const fitWords = (body, widths) => !widths ? body : body.replace(/<text ([^>]*)>([^<]*)<\/text>/g, (m, attrs, label) => {
  const w = widths[label.replace(/&(amp|lt|gt);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>' })[e])];
  return w && !/textLength/.test(attrs) ? `<text ${attrs} textLength="${w}" lengthAdjust="spacingAndGlyphs">${label}</text>` : m;
});

/** The pillars drawing: each box of the file, between its markers, becomes a link to its section of the Book, so a pick on the box lights its arrows. */
const pboxLinks = (body, links, d) => body.replace(/<!--pbox:([^>]*?)-->([\s\S]*?)<!--\/pbox-->/g, (m, name, inner) => links[name]
  ? `<a href="${esc(links[name])}" data-box="${esc(name)}" tabindex="0" aria-label="${esc(wording('infographic-other', 'box-link-label', { label: name }))}" class="dg-pbox">${inner}</a>`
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
    return `<a href="${esc(links[b.name])}" data-box="${esc(b.name)}" tabindex="0" aria-label="${esc(/^\/infographics\//.test(links[b.name]) ? wording('infographic-other', 'box-drawing-label', { label }) : wording('infographic-other', 'box-link-label', { label }))}" class="dg-icon"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="#0F7B8A" stroke-width="1.5"/><g transform="translate(${cx} ${cy}) scale(${r / 14}) translate(-12 -12)" fill="none" stroke="#0F7B8A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${BOOK_PATH}</g></a>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.width} ${o.height}" width="${o.width}" height="${o.height}" role="group" aria-label="${esc(d.title)}" font-family="${esc(o.font)}" class="dg dg-original" data-diagram="${esc(d.id)}" data-original="${o.width}">
<rect x="0" y="0" width="${o.width}" height="${o.height}" fill="#FFFFFF"/>
${o.pboxes ? pboxLinks(o.body, links, d) : fitWords(o.body, WIDTHS[d.id])}
${icons.join('\n')}
</svg>
`;
}
