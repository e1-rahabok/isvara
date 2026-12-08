// The cadence map (R-DIAGRAM-003, R-DIAGRAM-005): the author's own page, docs/cadence-map/index.html of the author's repository
// private-cloud-explained, ported as HTML with its own panels and the author's words. Nothing here redesigns it: the grid, the
// bars, the colours, the popups, the escalation arrows and the four panels are the original's. What differs is listed in CORRECTED.
// The review times come from facts.json, which `npm run check:diagram-facts` compares with Agent E2.
import facts from './facts.json' with { type: 'json' };
import { fileWording } from './diagramWords.mjs';

const T = facts.cadence;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * The cadence map with the words of wording/infographic-other.md (R-WORDING-001). `wording` reads one entry of a wording file. The author's
 * popups and panels are the author's words; they are in the file for the author to edit.
 */
export function cadenceMap(wording) {
  const POP = {
    'cadence.live': wording('infographic-other', 'pop-cadence-live'),
    'cadence.daily': wording('infographic-other', 'pop-cadence-daily'),
    'cadence.weekly': wording('infographic-other', 'pop-cadence-weekly'),
    'cadence.monthly': wording('infographic-other', 'pop-cadence-monthly'),
    'noc.live': wording('infographic-other', 'pop-noc-live'),
    'noc.dashboard': wording('infographic-other', 'pop-noc-dashboard'),
    'escalation.note': wording('infographic-other', 'pop-escalation-note'),
    'team.l2': wording('infographic-other', 'pop-team-l2'),
    'team.capacity': wording('infographic-other', 'pop-team-capacity'),
    'team.l3': wording('infographic-other', 'pop-team-l3'),
    'team.security': wording('infographic-other', 'pop-team-security'),
    'team.dr': wording('infographic-other', 'pop-team-dr'),
    'dash.sample': wording('infographic-other', 'pop-dash-sample'),
    'team.it.dashboard': wording('infographic-other', 'pop-team-it-dashboard'),
    'team.it.reports': wording('infographic-other', 'pop-team-it-reports'),
  };

  const PANELS = {
    alert: {
      id: 'alert-panel', node: 'Why 3 colors?', title: wording('infographic-other', 'panel-alert-title'), intro: '',
      rows: [
        { label: wording('infographic-other', 'panel-alert-yellow-label'), color: '#FFFF00', text: wording('infographic-other', 'panel-alert-yellow-text').split('\n\n') },
        { label: wording('infographic-other', 'panel-alert-orange-label'), color: '#FFC000', text: wording('infographic-other', 'panel-alert-orange-text').split('\n\n') },
        { label: wording('infographic-other', 'panel-alert-red-label'), color: '#FF0000', text: wording('infographic-other', 'panel-alert-red-text').split('\n\n') },
      ],
    },
    dash: {
      id: 'dash-panel', node: 'Design Best Practices', title: wording('infographic-other', 'panel-dash-title'), intro: wording('infographic-other', 'panel-dash-intro'),
      rows: [
        [wording('infographic-other', 'panel-dash-who-label'), ...wording('infographic-other', 'panel-dash-who-text').split('\n\n')],
        [wording('infographic-other', 'panel-dash-what-label'), ...wording('infographic-other', 'panel-dash-what-text').split('\n\n')],
        [wording('infographic-other', 'panel-dash-how-label'), ...wording('infographic-other', 'panel-dash-how-text').split('\n\n')],
        [wording('infographic-other', 'panel-dash-when-label'), ...wording('infographic-other', 'panel-dash-when-text').split('\n\n')],
        [wording('infographic-other', 'panel-dash-why-label'), ...wording('infographic-other', 'panel-dash-why-text').split('\n\n')],
      ],
    },
    live: {
      id: 'live-panel', node: 'Best practice for a NOC screen', title: wording('infographic-other', 'panel-live-title'), intro: wording('infographic-other', 'panel-live-intro'),
      rows: [
        [wording('infographic-other', 'panel-live-0-interaction-label'), ...wording('infographic-other', 'panel-live-0-interaction-text').split('\n\n')],
        [wording('infographic-other', 'panel-live-large-number-label'), ...wording('infographic-other', 'panel-live-large-number-text').split('\n\n')],
        [wording('infographic-other', 'panel-live-now-label'), ...wording('infographic-other', 'panel-live-now-text').split('\n\n')],
        [wording('infographic-other', 'panel-live-color-label'), ...wording('infographic-other', 'panel-live-color-text').split('\n\n')],
        [wording('infographic-other', 'panel-live-5-second-label'), ...wording('infographic-other', 'panel-live-5-second-text').split('\n\n')],
      ],
    },
    reports: {
      id: 'rep-panel', node: 'Where a report beats a dashboard', title: wording('infographic-other', 'panel-reports-title'), intro: wording('infographic-other', 'panel-reports-intro'),
      rows: [
        [wording('infographic-other', 'panel-reports-offline-label'), ...wording('infographic-other', 'panel-reports-offline-text').split('\n\n')],
        [wording('infographic-other', 'panel-reports-no-access-label'), ...wording('infographic-other', 'panel-reports-no-access-text').split('\n\n')],
        [wording('infographic-other', 'panel-reports-casual-user-label'), ...wording('infographic-other', 'panel-reports-casual-user-text').split('\n\n')],
        [wording('infographic-other', 'panel-reports-export-label'), ...wording('infographic-other', 'panel-reports-export-text').split('\n\n')],
        [wording('infographic-other', 'panel-reports-legal-requirement-label'), ...wording('infographic-other', 'panel-reports-legal-requirement-text').split('\n\n')],
        [wording('infographic-other', 'panel-reports-printed-document-label'), ...wording('infographic-other', 'panel-reports-printed-document-text').split('\n\n')],
        [wording('infographic-other', 'panel-reports-historical-copies-label'), ...wording('infographic-other', 'panel-reports-historical-copies-text').split('\n\n')],
        [wording('infographic-other', 'panel-reports-attachment-label'), ...wording('infographic-other', 'panel-reports-attachment-text').split('\n\n')],
      ],
    },
  };

  const HEADER = {
    title: wording('infographic-other', 'header-title'),
    lead: [wording('infographic-other', 'header-lead-1'), wording('infographic-other', 'header-lead-2')],
    timeline: wording('infographic-other', 'header-timeline'),
    footer: [wording('infographic-other', 'header-footer-1'), wording('infographic-other', 'header-footer-2')],
  };

  const CADENCES = [
    { name: 'Live', title: wording('infographic-other', 'cadence-live-title'), time: T.live, pop: POP['cadence.live'] },
    { name: 'Daily', title: wording('infographic-other', 'cadence-daily-title'), time: T.daily, pop: POP['cadence.daily'] },
    { name: 'Weekly', title: wording('infographic-other', 'cadence-weekly-title'), time: T.weekly, pop: POP['cadence.weekly'] },
    { name: 'Monthly', title: wording('infographic-other', 'cadence-monthly-title'), time: T.monthly, pop: POP['cadence.monthly'] },
  ];

  const ROWS = [
    { name: 'Live Screen', title: wording('infographic-other', 'row-live-screen-title'), panel: 'live', control: wording('infographic-other', 'row-live-screen-control') },
    { name: 'Alerts', title: wording('infographic-other', 'row-alerts-title'), panel: 'alert', control: wording('infographic-other', 'row-alerts-control') },
    { name: 'Dashboard', title: wording('infographic-other', 'row-dashboard-title'), panel: 'dash', control: wording('infographic-other', 'row-dashboard-control') },
    { name: 'Reports', title: wording('infographic-other', 'row-reports-title'), panel: 'reports', control: wording('infographic-other', 'row-reports-control') },
  ];

  const TEAMS = [
    { node: 'NOC and Help Desk', label: wording('infographic-other', 'team-noc-and-help-desk-label'), starts: 'Live', rows: ['Live Screen', 'Alerts', 'Dashboard'], pop: [POP['noc.live'], POP['noc.live'], POP['noc.dashboard']] },
    { node: 'L2 Team', label: wording('infographic-other', 'team-l2-team-label'), starts: 'Daily', rows: ['Dashboard'], pop: [POP['team.l2']] },
    { node: 'Security and Compliance Team', label: wording('infographic-other', 'team-security-and-compliance-team-label'), starts: 'Daily', rows: ['Dashboard'], pop: [POP['team.security']] },
    { node: 'Capacity and FinOps Team', label: wording('infographic-other', 'team-capacity-and-finops-team-label'), starts: 'Weekly', rows: ['Dashboard'], pop: [POP['team.capacity']] },
    { node: 'L3 Team', label: wording('infographic-other', 'team-l3-team-label'), starts: 'Weekly', rows: ['Dashboard'], pop: [POP['team.l3']] },
    { node: 'Backup and DR Team', label: wording('infographic-other', 'team-backup-and-dr-team-label'), starts: 'Weekly', rows: ['Dashboard'], pop: [POP['team.dr']] },
    { node: 'IT Leaders', label: wording('infographic-other', 'team-it-leaders-label'), starts: 'Monthly', rows: ['Dashboard', 'Reports'], startsIn: {'Reports': 'Weekly'}, pop: [POP['team.it.dashboard'], POP['team.it.reports']] },
  ];

  const CORRECTED = [
    { what: wording('infographic-other', 'corrected-1-what', { monthly: T.monthly }), why: wording('infographic-other', 'corrected-1-why') },
    { what: wording('infographic-other', 'corrected-2-what', { live: T.live, daily: T.daily }), why: wording('infographic-other', 'corrected-2-why') },
    { what: wording('infographic-other', 'corrected-3-what'), why: wording('infographic-other', 'corrected-3-why') },
    { what: wording('infographic-other', 'corrected-4-what'), why: wording('infographic-other', 'corrected-4-why') },
    { what: wording('infographic-other', 'corrected-5-what'), why: wording('infographic-other', 'corrected-5-why') },
    { what: wording('infographic-other', 'corrected-6-what'), why: wording('infographic-other', 'corrected-6-why') },
    { what: wording('infographic-other', 'corrected-7-what'), why: wording('infographic-other', 'corrected-7-why') },
    { what: wording('infographic-other', 'corrected-8-what'), why: wording('infographic-other', 'corrected-8-why') },
    { what: wording('infographic-other', 'corrected-9-what'), why: wording('infographic-other', 'corrected-9-why') },
  ];
  const CN = Object.fromEntries(CADENCES.map((c) => [c.name, c.title]));
  const RN = Object.fromEntries(ROWS.map((r) => [r.name, r.title]));

const INFO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 10.5v7.5"/><circle cx="12" cy="6.6" r="1.5" fill="currentColor" stroke="none"/></svg>';
const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const BOOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17H7.5A2.5 2.5 0 0 0 5 21.5z"/><path d="M5 4.5v17M9 7h6"/></svg>';
const ICONS = {
  'Live Screen': '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="13" rx="2" fill="#2F6FB0"/><rect x="4" y="5" width="16" height="9" rx="1" fill="#DCEBFA"/><path d="M5 10.5h3l1.5-3 2 6 1.5-3H19" fill="none" stroke="#E8786B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="10" y="16" width="4" height="2" fill="#2F6FB0"/><rect x="7" y="18.5" width="10" height="2" rx="1" fill="#2F6FB0"/></svg>',
  Alerts: '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a6 6 0 0 0-6 6v4l-2 3h16l-2-3v-4a6 6 0 0 0-6-6z" fill="#E0A526"/><path d="M9.5 19a2.5 2.5 0 0 0 5 0z" fill="#B7791F"/><circle cx="18" cy="5.5" r="3.6" fill="#D7261E"/><rect x="17.2" y="3.6" width="1.6" height="2.9" fill="#FFFFFF"/><rect x="17.2" y="7" width="1.6" height="1.3" fill="#FFFFFF"/></svg>',
  Dashboard: '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17a9 9 0 0 1 18 0" fill="none" stroke="#2A9D8F" stroke-width="3.4" stroke-linecap="round"/><path d="M12 17l4.5-5" stroke="#14213D" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="2" fill="#14213D"/><path d="M19.5 1.8l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="#7A4E9C"/></svg>',
  Reports: '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2h10l5 5v15H5z" fill="#7A4E9C"/><path d="M15 2v5h5z" fill="#C9B3E0"/><rect x="8" y="12" width="2.5" height="6" fill="#FFFFFF"/><rect x="11.5" y="9" width="2.5" height="9" fill="#FFFFFF"/><rect x="15" y="14" width="2.5" height="4" fill="#FFFFFF"/></svg>',
};

// The two pictures of the alert panel, redrawn as SVG at the positions of the original's bitmaps (999 by 393 and 496 by 168).
const MARK = (id, c) => `<marker id="cm-ah-${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
const DECISION_FLOW = `<svg class="alert-flow-img" viewBox="0 0 999 393" role="img" aria-label="${wording('infographic-other', 'flow-label')}" xmlns="http://www.w3.org/2000/svg">
<defs>${MARK('k', '#000000')}${MARK('o', '#FF8C00')}${MARK('r', '#FF0000')}${MARK('y', '#FFC000')}${MARK('yy', '#FFFF00')}</defs>
<rect x="10" y="85" width="158" height="93" fill="#D9D9D9"/>
<g font-size="19" fill="#595959" text-anchor="middle"><text x="89" y="118">${wording('infographic-other', 'flow-1')}</text><text x="89" y="138">${wording('infographic-other', 'flow-2')}</text><text x="89" y="158">${wording('infographic-other', 'flow-3')}</text></g>
<g font-size="15.5" fill="#1F2A44"><text x="5" y="198">${wording('infographic-other', 'flow-4')}</text><text x="5" y="220">${wording('infographic-other', 'flow-5')}</text><text x="5" y="242">${wording('infographic-other', 'flow-6')}</text><text x="5" y="264">${wording('infographic-other', 'flow-7')}</text><text x="5" y="286">${wording('infographic-other', 'flow-8')}</text></g>
<circle cx="168" cy="131" r="5.5" fill="#000000"/><path d="M168 131H266" stroke="#000000" stroke-width="3" marker-end="url(#cm-ah-k)"/>
<path d="M268 131L350 76L432 131L350 186z" fill="#FFFFFF" stroke="#A6A6A6" stroke-width="2"/>
<text x="350" y="138" font-size="19" fill="#595959" text-anchor="middle">${wording('infographic-other', 'flow-9')}</text>
<g font-size="15.5" fill="#000000"><text x="270" y="164">${wording('infographic-other', 'flow-10')}</text><text x="270" y="184">${wording('infographic-other', 'flow-11')}</text></g>
<circle cx="440" cy="131" r="5.5" fill="#FF8C00"/><path d="M440 131H522" stroke="#FF8C00" stroke-width="3" marker-end="url(#cm-ah-o)"/>
<text x="446" y="122" font-size="15.5" font-weight="700" fill="#000000">${wording('infographic-other', 'flow-12')}</text><text x="446" y="153" font-size="15.5" font-weight="700" fill="#000000">${wording('infographic-other', 'flow-13')}</text>
<path d="M528 131L612 80L697 131L612 182z" fill="#FFFFFF" stroke="#A6A6A6" stroke-width="2"/>
<g font-size="19" fill="#595959" text-anchor="middle"><text x="612" y="112">${wording('infographic-other', 'flow-14')}</text><text x="612" y="133">${wording('infographic-other', 'flow-15')}</text><text x="612" y="154">${wording('infographic-other', 'flow-16')}</text></g>
<g font-size="15.5" fill="#1F2A44"><text x="530" y="200">${wording('infographic-other', 'flow-17')}</text><text x="530" y="221">${wording('infographic-other', 'flow-18')}</text><text x="530" y="242">${wording('infographic-other', 'flow-19')}</text></g>
<circle cx="697" cy="131" r="5.5" fill="#FF8C00"/>
<path d="M702 128L822 62" stroke="#FF0000" stroke-width="3" marker-end="url(#cm-ah-r)"/><path d="M702 134L822 198" stroke="#FFC000" stroke-width="3" marker-end="url(#cm-ah-y)"/>
<text x="738" y="105" font-size="15.5" font-weight="700" fill="#000000">${wording('infographic-other', 'flow-20')}</text>
<g font-size="15.5" font-weight="700" fill="#000000"><text x="716" y="168">${wording('infographic-other', 'flow-21')}</text><text x="738" y="189">${wording('infographic-other', 'flow-22')}</text></g>
<rect x="830" y="13" width="158" height="95" fill="#FF0000"/><g font-size="19" fill="#595959" text-anchor="middle"><text x="909" y="52">${wording('infographic-other', 'flow-23')}</text><text x="909" y="82">${wording('infographic-other', 'flow-24')}</text></g>
<rect x="830" y="153" width="158" height="95" fill="#F79A1E"/><g font-size="19" fill="#595959" text-anchor="middle"><text x="909" y="192">${wording('infographic-other', 'flow-25')}</text><text x="909" y="222">${wording('infographic-other', 'flow-26')}</text></g>
<circle cx="352" cy="186" r="5" fill="#FFFF00"/><path d="M352 186V340H822" fill="none" stroke="#FFFF00" stroke-width="3" marker-end="url(#cm-ah-yy)"/>
<g font-size="15.5" font-weight="700" fill="#000000"><text x="360" y="331">${wording('infographic-other', 'flow-27')}</text><text x="360" y="363">${wording('infographic-other', 'flow-28')}</text><text x="360" y="385">${wording('infographic-other', 'flow-29')}</text></g>
<rect x="830" y="293" width="158" height="95" fill="#FFFF00"/><text x="909" y="347" font-size="19" fill="#595959" text-anchor="middle">${wording('infographic-other', 'flow-30')}</text>
</svg>`;
const LEGEND = `<svg class="alert-legend-img" viewBox="0 0 496 168" role="img" aria-label="${wording('infographic-other', 'legend-label')}" xmlns="http://www.w3.org/2000/svg">
<rect x="5" y="5" width="48" height="39" fill="#FF0000"/><rect x="5" y="45" width="48" height="39" fill="#FFC000"/><rect x="5" y="85" width="48" height="39" fill="#FFFF00"/><rect x="5" y="125" width="48" height="39" fill="#92D050"/>
<g font-size="18" fill="#000000"><text x="62" y="31">${wording('infographic-other', 'legend-1')}</text><text x="62" y="71">${wording('infographic-other', 'legend-2')}</text><text x="62" y="111">${wording('infographic-other', 'legend-3')}</text><text x="62" y="151">${wording('infographic-other', 'legend-4')}</text></g>
</svg>`;

const rowsHtml = (p) => p.rows.map((r) => {
  const obj = !Array.isArray(r);
  const label = obj ? r.label : r[0];
  const body = (obj ? r.text : r.slice(1)).map((t) => `<p>${esc(t)}</p>`).join('');
  const sw = obj && r.color ? `<span class="rep-swatch" style="background:${r.color}"></span>` : '';
  return `<div class="rep-row"><div class="rep-label">${sw}${esc(label)}</div><div class="rep-body">${body}</div></div>`;
}).join('');
const panelBody = (p) => `<div class="rep-head">${esc(p.title)}</div>${p.intro ? `<div class="rep-intro">${esc(p.intro)}</div>` : ''}${rowsHtml(p)}`;

const bookLink = (node, href, heading) => {
  if (!href) return '';
  const label = wording('infographic-other', 'book-link-label', { heading: heading ?? node });
  const title = wording('infographic-other', 'book-link-title');
  return `<a class="cm-book" href="${esc(href)}" data-box="${esc(node)}" aria-label="${esc(label)}" title="${esc(title)}">${BOOK}</a>`;
};

/** The text of every box, for the list under the drawing and for the checks. `name` is the box as diagram-map.json calls it. */
function cadenceNodes() {
  const teamsAt = (row) => TEAMS.filter((t) => t.rows.includes(row)).map((t) => wording('infographic-other', 'node-team-from', { label: t.label, cadence: CN[t.startsIn?.[row] ?? t.starts] }));
  const rowText = (r) => {
    const label = Array.isArray(r) ? r[0] : r.label;
    const text = (Array.isArray(r) ? r.slice(1) : r.text).join(' ');
    return wording('infographic-other', 'node-panel-row', { label, text });
  };
  const panelText = (p) => [p.intro, ...p.rows.map(rowText)].filter(Boolean).join(' ');
  const cadenceText = (c) => wording('infographic-other', 'node-cadence-text', { time: c.time, pop: c.pop });
  const rowLine = (r) => { const teams = teamsAt(r.name).join('; '); return wording('infographic-other', 'node-row-text', { teams }); };
  const teamLine = (t) => {
    const first = CN[t.starts];
    const starts = t.startsIn
      ? wording('infographic-other', 'node-team-starts-two', { first, second: CN[Object.values(t.startsIn)[0]], firstRow: RN.Dashboard, secondRow: RN.Reports })
      : wording('infographic-other', 'node-team-starts', { cadence: first });
    return `${starts} ${[...new Set(t.pop)].join(' ')}`;
  };
  return [
    ...CADENCES.map((c) => ({ name: c.name, label: [c.title, c.time], text: cadenceText(c) })),
    ...ROWS.map((r) => ({ name: r.name, label: [r.title], text: rowLine(r) })),
    ...TEAMS.map((t) => ({ name: t.node, label: [t.label], text: teamLine(t) })),
    ...Object.values(PANELS).map((p) => ({ name: p.node, label: [p.title], text: panelText(p) })),
  ];
}

/** The drawing as HTML: the original's markup under `cm-canvas`, and the stacked view for a narrow screen. `links` maps a box to its Book href. */
function drawCadence(links = {}, headings = {}) {
  const L = (node) => bookLink(node, links[node], headings[node]);
  const reviewTime = wording('infographic-other', 'review-time');
  const showDetails = wording('infographic-other', 'show-details');
  const showEscalation = wording('infographic-other', 'show-escalation');
  const openDashboard = wording('infographic-other', 'open-executive-dashboard');
  const sourceLead = wording('infographic-other', 'footer-source');
  const sourceLink = wording('infographic-other', 'footer-source-link');
  const vcfTitle = wording('infographic-other', 'vcf-title');
  const surfacesLabel = wording('infographic-other', 'stack-surfaces');
  const nocFlag = wording('infographic-other', 'stack-noc-flag');
  const cadence = CADENCES.map((c) => `<div class="cadence" tabindex="0"><h2>${esc(c.title)}</h2><span class="time"><span class="lbl">${esc(reviewTime)}</span><span class="val">${CLOCK}${esc(c.time)}</span></span><button class="info" type="button" aria-label="${esc(showDetails)}">${INFO}</button><div class="pop">${esc(c.pop)}</div>${L(c.name)}</div>`).join('\n  ');
  const tag = (t, i, extra = '', style = '') => `<span class="tag ${extra}" tabindex="0"${style ? ` style="${style}"` : ''}>${esc(t.label)}<button class="info" type="button" aria-label="${esc(showDetails)}">${INFO}</button><span class="pop">${esc(t.pop[i])}</span>${L(t.node)}</span>`;
  const team = Object.fromEntries(TEAMS.map((t) => [t.node, t]));
  const noc = team['NOC and Help Desk'];
  const row = (n) => ROWS.find((r) => r.name === n);
  const rowLabel = (r) => `<div class="rowlabel"><span style="display:flex; margin-right:10px">${ICONS[r.name]}</span>${esc(r.title)}<button class="info rep-btn" type="button" aria-label="${esc(r.control)}" aria-expanded="false" aria-controls="${PANELS[r.panel].id}">${INFO}</button>${L(r.name)}</div>`;
  const dashLabel = `<div class="rowlabel" style="flex-direction:column; align-items:flex-start; position:relative"><div style="display:flex; align-items:center"><span style="display:flex; margin-right:10px">${ICONS.Dashboard}</span>${esc(row('Dashboard').title)}<button class="info rep-btn" type="button" aria-label="${esc(row('Dashboard').control)}" aria-expanded="false" aria-controls="dash-panel" style="position:absolute; right:10px; top:14px; margin:0">${INFO}</button></div>${L('Dashboard')}</div>`;
  const it = team['IT Leaders'];
  const itDash = `<span class="tag it it-dash" tabindex="0" style="grid-column:4 / 5; grid-row:7">${esc(it.label)}<a class="dash-link" href="https://e1-rahabok.github.io/VMW-Executive-Dashboard/design/export/" target="_blank" rel="noopener" aria-label="${esc(openDashboard)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.2" fill="currentColor" stroke="none"/></svg><span class="dash-pop">${esc(POP['dash.sample'])}</span></a><button class="info" type="button" aria-label="${esc(showDetails)}">${INFO}</button><span class="pop">${esc(it.pop[0])}</span>${L(it.node)}</span>`;
  const more = (p) => {
    if (!links[p.node]) return '';
    const text = wording('infographic-other', 'read-more', { heading: headings[p.node] ?? p.title });
    return `<a class="cm-more" href="${esc(links[p.node])}" data-box="${esc(p.node)}">${esc(text)}</a>`;
  };
  const panel = (p) => `<div class="rep-panel" id="${p.id}">${p === PANELS.alert ? `<div class="alert-diagram">${DECISION_FLOW}${LEGEND}</div>` : ''}${panelBody(p)}${more(p)}</div>`;

  const canvas = `<div class="cm-canvas" data-cadence-canvas>
<header>
  <h1>${esc(HEADER.title)}</h1>
  <p>${esc(HEADER.lead[0])}<br>${esc(HEADER.lead[1])}</p>
</header>

<div class="timeline">
  <div class="tl-label">${esc(HEADER.timeline)}</div>
  <div class="tl-track">
    <span class="dot" style="left:106.6px"></span>
    <span class="dot" style="left:346.8px"></span>
    <span class="dot" style="left:605.6px"></span>
    <span class="dot" style="left:864.5px"></span>
  </div>
</div>

<div class="grid">
  <div class="corner"></div>
  ${cadence}

  ${rowLabel(row('Live Screen'))}
  <div class="cell">
    ${tag(noc, 0, 'noc')}
  </div>
  <div class="cell empty"></div>
  <div class="cell empty"></div>
  <div class="cell empty"></div>

  ${rowLabel(row('Alerts'))}
  <div class="cell">
    ${tag(noc, 1, 'noc')}
  </div>
  <div class="cell empty"></div>
  <div class="cell empty"></div>
  <div class="cell empty"></div>

  ${dashLabel}
  <div class="dash">
    <div class="esc-info"><button class="info" type="button" aria-label="${esc(showEscalation)}">${INFO}</button><span class="pop">${esc(POP['escalation.note'])}</span></div>
    ${tag(noc, 2, 'noc', 'grid-column:1 / 2; grid-row:1; justify-self:start; margin-left:114px; width:180px; justify-content:flex-start; padding-left:34px')}
    ${tag(team['L2 Team'], 0, 'l2', 'grid-column:2 / 5; grid-row:2')}
    ${tag(team['Security and Compliance Team'], 0, 'sec', 'grid-column:2 / 5; grid-row:3')}
    ${tag(team['Capacity and FinOps Team'], 0, 'cap', 'grid-column:3 / 5; grid-row:4')}
    ${tag(team['L3 Team'], 0, 'l3', 'grid-column:3 / 5; grid-row:5')}
    ${tag(team['Backup and DR Team'], 0, 'dr', 'grid-column:3 / 5; grid-row:6')}
    ${itDash}
  </div>

  ${rowLabel(row('Reports'))}
  <div class="cell empty"></div>
  <div class="cell empty"></div>
  <div class="cell" style="grid-column:4 / 6">
    ${tag(it, 1, 'it')}
  </div>
</div>

${panel(PANELS.alert)}
${panel(PANELS.dash)}
${panel(PANELS.live)}
${panel(PANELS.reports)}
<footer>${esc(sourceLead)} <a href="/guide" style="color:inherit; text-decoration:underline">${esc(sourceLink)}</a>. ${esc(HEADER.footer[0])}<br>${esc(HEADER.footer[1])}</footer>
<svg id="esc" width="1280" height="720" style="position:absolute; left:0; top:0; pointer-events:none; overflow:visible" aria-hidden="true"></svg>
<div id="vcf" aria-hidden="true"><div class="vcf-line"></div><div class="vcf-title">${esc(vcfTitle)}</div></div>
</div>`;

  // The stacked view: each cadence as a card, and under it the teams whose bar starts there.
  const colour = { 'NOC and Help Desk': '#9CC8EE', 'L2 Team': '#2F6FB0', 'Security and Compliance Team': '#2D6BAA', 'Capacity and FinOps Team': '#2960A0', 'L3 Team': '#22518A', 'Backup and DR Team': '#1C4478', 'IT Leaders': '#13325E' };
  const cardBg = { Live: '#D9725F', Daily: '#3A3A3A', Weekly: '#2E2E2E', Monthly: '#111111' };
  const steps = CADENCES.map((c) => {
    const bars = TEAMS.filter((t) => t.starts === c.name || Object.values(t.startsIn ?? {}).includes(c.name)).map((t) => {
      const where = t.rows.filter((r) => (t.startsIn?.[r] ?? t.starts) === c.name);
      const flag = t.node === 'NOC and Help Desk' ? ` ${nocFlag}` : '';
      const rows = where.map((r) => RN[r]).join(', ');
      return `<li class="cm-bar" style="background:${colour[t.node]};${t.node === 'NOC and Help Desk' ? 'color:#0B2545' : ''}" data-stack-team="${esc(t.node)}">${esc(t.label)}<small>${esc(wording('infographic-other', 'stack-on', { rows }))}${flag}</small>${L(t.node)}</li>`;
    }).join('');
    return `<div class="cm-step" data-stack-cadence="${c.name}"><div class="cm-card" style="background:${cardBg[c.name]}"><h3>${esc(c.title)}</h3><div class="cm-time"><small>${esc(reviewTime)}</small>${esc(c.time)}</div>${L(c.name)}</div>${bars ? `<ul class="cm-bars">${bars}</ul>` : ''}</div>`;
  }).join('');
  const surfaces = ROWS.map((r) => `<li>${esc(r.title)}${L(r.name)}</li>`).join('');
  const stack = `<div class="cm-stack" data-cadence-stack><h2>${esc(HEADER.title)}</h2><p class="cm-lead">${esc(HEADER.lead[0])} ${esc(HEADER.lead[1])}</p><p class="cm-note">${esc(HEADER.timeline)}</p>${steps}<p class="cm-note">${esc(surfacesLabel)}</p><ul class="cm-surfaces">${surfaces}</ul><p class="cm-foot">${esc(HEADER.footer[0])} ${esc(HEADER.footer[1])}</p></div>`;

  return `<div class="cm"><div class="cm-fit" data-cadence-fit>${canvas}</div>${stack}</div>\n`;
}

return { POP, PANELS, HEADER, CADENCES, ROWS, TEAMS, CORRECTED, cadenceNodes, drawCadence };
}

/** The same, with the words read from the wording folder, for the checks and the scripts that import this file. */
export const { POP, PANELS, HEADER, CADENCES, ROWS, TEAMS, CORRECTED, cadenceNodes, drawCadence } = cadenceMap(fileWording);
