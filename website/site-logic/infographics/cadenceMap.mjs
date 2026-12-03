// The cadence map (R-DIAGRAM-003, R-DIAGRAM-005): the author's own page, docs/cadence-map/index.html of the author's repository
// private-cloud-explained, ported as HTML with its own panels and the author's words. Nothing here redesigns it: the grid, the
// bars, the colours, the popups, the escalation arrows and the four panels are the original's. What differs is listed in CORRECTED.
// The review times come from facts.json, which `npm run check:diagram-facts` compares with Agent E2.
import facts from './facts.json' with { type: 'json' };

const T = facts.cadence;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The author's popup and panel text, word for word (POPUP_TEXT of the original). */
export const POP = {
  'cadence.live': 'NOC wall display, auto-refreshing. Shows big picture, not just alerts, as the goal is proactive and not waiting for alerts. Using a purpose built dashboard, L1 Staff is empowered to perform L1 analysis to reduce escalation to L2',
  'cadence.daily': 'Quick 5 minutes else human will fall back to reactive. Focus on insight with the sole goal to prevent alerts coming during the next 24 hours. Defer deep analysis to the weekly review.',
  'cadence.weekly': "About 1 hour at start of week. Review last week's alerts and insight to ensure the week will be fine. Confirm next week's maintenance windows and changes. Output: actions with named owners and due dates.",
  'cadence.monthly': 'Full team meeting to ensure cross team collaboration. Review the 4 SLA types (Availability, Performance, Security, Service). Review major, recurring incidents, capacity forecast against headroom. Output: actions for the next month with named owners and due dates.',
  'noc.live': 'Watches the live screen and AI alerts. Acknowledges each alert, confirms severity, and opens or updates an incident. Runs the first-line runbook for known alerts. Triggers API-driven for L2 escalation. Also logs and routes help desk requests.',
  'noc.dashboard': 'Shift handover record for AI analysis. Using the Shift Handover dashboard, the outgoing shift explains open incidents, acknowledged alerts, pending changes, and watch items. The incoming shift confirms receipt.',
  'escalation.note': 'API-driven escalation, with L1 Exit Criteria and L2 Entry Criteria form filled. This captures knowledge for AI analysis.',
  'team.l2': 'Diagnoses and resolves incidents escalated from NOC across platform, storage, network, Kubernetes, AI workloads, and QA of changes. Owns the change plan and post-change checks for its domains. Opens a problem record when an incident recurs.',
  'team.capacity': 'Tracks utilization and headroom for clusters, hosts, datastores, and networks against defined usable capacity. Forecasts when expansion is needed. Reviews cloud cost reports and assigns cost drivers to owners.',
  'team.l3': 'Handles escalations L2 cannot resolve: product defects, design faults, and deep troubleshooting. Opens and tracks vendor support cases with Broadcom. Owns root cause analysis for major incidents.',
  'team.security': 'Monitors security events from vDefend and NSX and responds to security incidents. Checks firewall rules and access configuration against policy. Validates infrastructure compliance against MAS TRM and AI risk guidelines using continuous drift detection.',
  'team.dr': 'Checks backup job results each day and resolves failed jobs. Manages VMware Site Recovery Manager (SRM). Validates RPO/RTO SLA compliance via automated non-disruptive DR testing.',
  'dash.sample': 'Try a sample dashboard',
  'team.it.dashboard': 'Using the Executive Dashboard, reviews service availability, major incidents, and capacity risks. Approves changes with significant business risk and sets priorities for the next period.',
  'team.it.reports': 'Automated reporting on infrastructure ROI, hardware lifecycle milestones, aggregated security posture, availability against target, incident and change summary, capacity forecast, cost against budget, and open risks',
};

export const PANELS = {
  alert: {
    id: 'alert-panel', node: 'Why 3 colors?', title: 'Why 3 colors?', intro: '',
    rows: [
      { label: 'Yellow', color: '#FFFF00', text: ['Symptom. Non-urgent. Leading indicators. Symptoms. Could be important, could also be a false positive'] },
      { label: 'Orange', color: '#FFC000', text: ['Alert. Urgent, but importance is not high. Attend by end of day, do not delay until tomorrow.'] },
      { label: 'Red', color: '#FF0000', text: [
        'Alert. Urgent and important. However, it does not always mean you must drop everything you do and start firefighting in seconds. Attend within 1-2 hours.',
        'There is a small subset of Red where you need to drop everything. Think of it as an emergency. It may not be important, but it is definitely urgent. If you get the alert at 0200 hours, you attend to it at 02:00, as each minute matters.',
        'An analogy we can relate to in life is that you accidentally cut yourself. Even though it is not life-threatening, you want to stop the bleeding immediately, not 1 minute later. The good part is that such emergency situations rarely happen. There is no alert defined for it in VCF yet. I am keen to hear a real-world suggestion!',
      ] },
    ],
  },
  dash: {
    id: 'dash-panel', node: 'Design Best Practices', title: 'Design Best Practices', intro: 'Answer these five questions for each dashboard before building it.',
    rows: [
      ['Who', 'Begin with the end in mind. Who are actually using the dashboards you create? What specific role and persona is going to use it?', 'Start by creating a list of all users who would be accessing and using information in the dashboard.', 'Against this list mention the kind of information they would find useful for the specific persona.'],
      ['What', 'What is the type of activity (granular vs. high level) they will perform?', 'List next to the task if the information needs to be granular or high level. Sometimes users are looking for just a KPI number, sometimes they are looking for trends. Sometimes users might want to interact with the information, create drill downs etc.', 'The complexity of the activity will help you identify if you need a complex widget or a simple one.'],
      ['How', 'How (workflow) will they use the dashboard?', 'List down what happens after they view the information, do they need to use another application, another visualization. Plan accordingly and place navigation to enable this to happen.'],
      ['When', 'How often (hourly, daily, weekly, monthly, quarterly) will they use the dashboard?', 'Think about the usage of the dashboard, is it a frequent use case needed for daily use to perform work, or is it for monitoring on an irregular basis.'],
      ['Why', 'Why (outcome) do they need the dashboard?', 'Also list down outcomes from the dashboard usage. What is the usefulness of using the dashboard and what goals or outcomes the user is likely to achieve.'],
    ],
  },
  live: {
    id: 'live-panel', node: 'Best practice for a NOC screen', title: 'Best practice for a NOC screen', intro: 'Many NOC screens display static and non-urgent content, so people stop looking at them after a while. Follow these rules:',
    rows: [
      ['0 interaction', 'Think of TV, not monitor. NOC screen does not have keyboard and mouse for user to click and type. So the information is auto-refresh and auto-rotate.', "If your TV has a touch screen, that's a bonus. This should not replace the basic need of being useful from afar.", 'Toolbars & buttons on screen should not be used. They add confusion, plus there is no way to use them from afar.', 'Most widgets are not suitable as a result.'],
      ['Large number', 'As the information is seen from a distance, the font used is much larger than the standard font used in laptop or desktop monitor. This also means the screen real estate is relatively less. When designing, use a 14" screen instead of 24" screen.'],
      ['Now', 'It is placed strategically because it displays a time sensitive information. As such, many operational use cases are actually not suitable for these. For examples, Capacity, Cost, and Sustainability management are not highly time sensitive. They tend to stay static for hours, rendering them unsuitable for live screen.', "It's showing the latest 5-minute data. The past is less relevant. Ideally, project the next 1 hour.", 'The information auto-refresh frequently. Think 1 minute, not 10 minutes. If the display is static for 300 seconds, users will not be drawn into it.', 'The information presented is more urgent in nature than alerts (otherwise you simply use alerts!) and is used to complement alerts.'],
      ['Color', "Heavy use of color. Color is easier to digest than text, as you don't even need to read. Lots of text can confuse viewers. Text can be hard to read from afar.", 'Use key colors (green, yellow, amber, and red) to classify the severity of the issue.', 'By default, all should be green. If you display something that is red most of the time, after a while the viewer will ignore it. This defeats the very purpose of displaying on the big screen. Use alerts for something less urgent.', 'Ideally, all the numbers are in %, with 0 being bad and 100 being perfect.'],
      ['5 second', 'KISS (Keep It Simple Show). Remember the 5-second test.', 'The screen should be easy to interpret, user friendly and do not require an explanation.'],
    ],
  },
  reports: {
    id: 'rep-panel', node: 'Where a report beats a dashboard', title: 'Where a report beats a dashboard', intro: 'The nature of report means it is better than dashboards in certain situations or use cases, such as:',
    rows: [
      ['Offline', 'A typical example is the user is travelling, such as in a plane.', 'If the user is not offline, but has limited network bandwidth, a text-based AI-powered chat could be better than report.', 'Typical audience: Senior IT Leaders.'],
      ['No access', "The users don't have network access or security clearance to login to VCF Operations.", 'Typical audience: external users who cannot reach VCF Operations.'],
      ['Casual user', 'Both PDF files and CSV files require less training to users than a system. There is no login required, and usage is generally much simpler.'],
      ['Export', 'Export into spreadsheet for further analysis & reporting. Typically, the Finance team or Audit Team want the data as part of their spreadsheet report or PowerPoint presentation.', 'If it makes sense, educate and empower users on using a dashboard instead. They will need to know how to filter a table and do data transformation.'],
      ['Legal requirement', 'Legal requirement may dictate that the information is pushed to the user.', "Politically, in some situations you can say you've done your job when the report is delivered to the user inbox, regardless whether the user actually reads it or not.", 'Typical audience: different legal entity. Paying customer.'],
      ['Printed document', "In some meetings, stack of printed documents can complement laptop as it's easier to pass around.", 'In some situations, government policy may require the report to be signed.', 'Limitation: you need to manually design the widget size to fit the paper.'],
      ['Historical copies', 'You need to keep an external copy of the data. This is applicable for functions such as capacity management and compliance management.', "If you want to compare at fixed and regular intervals, such as every week from Monday 00:00 hours to Sunday 00:00 hours, then it's more convenient via report. Comparing a specific date (e.g. each month of the year) is also easier on a report.", 'This is best done via a simple CSV file as files can be compared in a spreadsheet if they have identical layout. Since many historical data is stored, be specific on the information as changing the format makes comparison difficult.'],
      ['Attachment', 'A file can easily be attached to email or other system.'],
    ],
  },
};

export const HEADER = {
  title: 'Private Cloud Management',
  lead: ['Who does what when, and how. Transforming from reactive to proactive operations management.', 'Beyond role-based, each person has a personalized AI dashboard that is tailored. Daily, Weekly, and Monthly follow different SOPs, as different questions are answered.'],
  timeline: 'Cadence with Standard Operating Procedure',
  footer: ['Empty cells mean no defined use case at that cadence.', 'Note: Ad hoc tasks are not shown. Longer cadences, such as quarterly, are not shown.'],
};

export const CADENCES = [
  { name: 'Live', time: T.live, pop: POP['cadence.live'] },
  { name: 'Daily', time: T.daily, pop: POP['cadence.daily'] },
  { name: 'Weekly', time: T.weekly, pop: POP['cadence.weekly'] },
  { name: 'Monthly', time: T.monthly, pop: POP['cadence.monthly'] },
];

export const ROWS = [
  { name: 'Live Screen', panel: 'live', control: 'Show best practice for a NOC screen' },
  { name: 'Alerts', panel: 'alert', control: 'Show how to handle an alert' },
  { name: 'Dashboard', panel: 'dash', control: 'Show how to design a dashboard' },
  { name: 'Reports', panel: 'reports', control: 'Show where a report beats a dashboard' },
];

/** Teams: the box name (as diagram-map.json has it), the label drawn, the cadence where its bar starts, its rows and its popups. */
export const TEAMS = [
  { node: 'NOC and Help Desk', label: 'NOC + Help Desk', starts: 'Live', rows: ['Live Screen', 'Alerts', 'Dashboard'], pop: [POP['noc.live'], POP['noc.live'], POP['noc.dashboard']] },
  { node: 'L2 Team', label: 'L2 Team (Platform, Storage, Network, Kubernetes, AI, QA)', starts: 'Daily', rows: ['Dashboard'], pop: [POP['team.l2']] },
  { node: 'Security and Compliance Team', label: 'Security + Compliance Team', starts: 'Daily', rows: ['Dashboard'], pop: [POP['team.security']] },
  { node: 'Capacity and FinOps Team', label: 'Capacity + FinOps Team', starts: 'Weekly', rows: ['Dashboard'], pop: [POP['team.capacity']] },
  { node: 'L3 Team', label: 'L3 Team (Engineering)', starts: 'Weekly', rows: ['Dashboard'], pop: [POP['team.l3']] },
  { node: 'Backup and DR Team', label: 'Backup + DR Team', starts: 'Weekly', rows: ['Dashboard'], pop: [POP['team.dr']] },
  { node: 'IT Leaders', label: 'IT Leaders', starts: 'Monthly', rows: ['Dashboard', 'Reports'], startsIn: { Reports: 'Weekly' }, pop: [POP['team.it.dashboard'], POP['team.it.reports']] },
];

/** What differs from the author's page, each with its reason (R-DIAGRAM-005). Shown on the drawing's page. */
export const CORRECTED = [
  { what: `The Monthly review time reads "${T.monthly}"`, why: 'The original card shows half a day. Agent E2, the knowledge base that answers questions on this site, says the monthly review takes about 1 day. The author confirmed it on 2026-12-03, and the knowledge base wins over the original.' },
  { what: `The Live and Daily review times read "${T.live}" and "${T.daily}"`, why: 'The original card says "5 sec" and "5 min". The values are the same and are written in full, as the knowledge base writes them.' },
  { what: 'A small book icon sits on the corner of every box', why: 'It opens the section of the Book that the box is about. It takes no room in the layout.' },
  { what: 'The word "Source" at the foot links to the Book of this site', why: 'The original links to isvara.io, which is this site once the author has switched over.' },
  { what: 'The alert panel draws its decision flow and its colour legend as SVG', why: 'The original holds them as two bitmaps. This site draws no bitmap in a diagram; the words, shapes and colours are the same.' },
  { what: 'Below 720 pixels the cadences stack, each with the teams that start there', why: 'The drawing is 1,280 pixels wide and its text would be unreadable on a phone.' },
  { what: 'The gallery "Technical details" under the original is not on this page', why: 'The author, 2026-12-03: the gallery is for the Book pages of the SP5 framework part, not a part of this page.' },
];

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
const DECISION_FLOW = `<svg class="alert-flow-img" viewBox="0 0 999 393" role="img" aria-label="Alert decision flow: urgent, act now, importance" xmlns="http://www.w3.org/2000/svg">
<defs>${MARK('k', '#000000')}${MARK('o', '#FF8C00')}${MARK('r', '#FF0000')}${MARK('y', '#FFC000')}${MARK('yy', '#FFFF00')}</defs>
<rect x="10" y="85" width="158" height="93" fill="#D9D9D9"/>
<g font-size="19" fill="#595959" text-anchor="middle"><text x="89" y="118">Something</text><text x="89" y="138">happened or</text><text x="89" y="158">changed</text></g>
<g font-size="15.5" fill="#1F2A44"><text x="5" y="198">Above is about an object. It</text><text x="5" y="220">may have its metric crossed</text><text x="5" y="242">a threshold, its</text><text x="5" y="264">configuration changed, or its</text><text x="5" y="286">state changed.</text></g>
<circle cx="168" cy="131" r="5.5" fill="#000000"/><path d="M168 131H266" stroke="#000000" stroke-width="3" marker-end="url(#cm-ah-k)"/>
<path d="M268 131L350 76L432 131L350 186z" fill="#FFFFFF" stroke="#A6A6A6" stroke-width="2"/>
<text x="350" y="138" font-size="19" fill="#595959" text-anchor="middle">Urgent?</text>
<g font-size="15.5" fill="#000000"><text x="270" y="164">Do you need to act on</text><text x="270" y="184">it today?</text></g>
<circle cx="440" cy="131" r="5.5" fill="#FF8C00"/><path d="M440 131H522" stroke="#FF8C00" stroke-width="3" marker-end="url(#cm-ah-o)"/>
<text x="446" y="122" font-size="15.5" font-weight="700" fill="#000000">Yes.</text><text x="446" y="153" font-size="15.5" font-weight="700" fill="#000000">Buzz me now</text>
<path d="M528 131L612 80L697 131L612 182z" fill="#FFFFFF" stroke="#A6A6A6" stroke-width="2"/>
<g font-size="19" fill="#595959" text-anchor="middle"><text x="612" y="112">ACK.</text><text x="612" y="133">When do I</text><text x="612" y="154">act on it?</text></g>
<g font-size="15.5" fill="#1F2A44"><text x="530" y="200">The wider the impact,</text><text x="530" y="221">the higher the</text><text x="530" y="242">importance.</text></g>
<circle cx="697" cy="131" r="5.5" fill="#FF8C00"/>
<path d="M702 128L822 62" stroke="#FF0000" stroke-width="3" marker-end="url(#cm-ah-r)"/><path d="M702 134L822 198" stroke="#FFC000" stroke-width="3" marker-end="url(#cm-ah-y)"/>
<text x="738" y="105" font-size="15.5" font-weight="700" fill="#000000">ASAP</text>
<g font-size="15.5" font-weight="700" fill="#000000"><text x="716" y="168">Sometimes</text><text x="738" y="189">today</text></g>
<rect x="830" y="13" width="158" height="95" fill="#FF0000"/><g font-size="19" fill="#595959" text-anchor="middle"><text x="909" y="52">High</text><text x="909" y="82">Importance</text></g>
<rect x="830" y="153" width="158" height="95" fill="#F79A1E"/><g font-size="19" fill="#595959" text-anchor="middle"><text x="909" y="192">Medium</text><text x="909" y="222">Importance</text></g>
<circle cx="352" cy="186" r="5" fill="#FFFF00"/><path d="M352 186V340H822" fill="none" stroke="#FFFF00" stroke-width="3" marker-end="url(#cm-ah-yy)"/>
<g font-size="15.5" font-weight="700" fill="#000000"><text x="360" y="331">No. Next Business Day is better.</text><text x="360" y="363">Don't buzz me as it's better for me to see them as</text><text x="360" y="385">a group as part of Daily Health Check.</text></g>
<rect x="830" y="293" width="158" height="95" fill="#FFFF00"/><text x="909" y="347" font-size="19" fill="#595959" text-anchor="middle">Low Importance</text>
</svg>`;
const LEGEND = `<svg class="alert-legend-img" viewBox="0 0 496 168" role="img" aria-label="Colour legend: red, orange, yellow, green" xmlns="http://www.w3.org/2000/svg">
<rect x="5" y="5" width="48" height="39" fill="#FF0000"/><rect x="5" y="45" width="48" height="39" fill="#FFC000"/><rect x="5" y="85" width="48" height="39" fill="#FFFF00"/><rect x="5" y="125" width="48" height="39" fill="#92D050"/>
<g font-size="18" fill="#000000"><text x="62" y="31">Review it today (the sooner the better)</text><text x="62" y="71">Review it today</text><text x="62" y="111">Review it tomorrow (could be a false positive)</text><text x="62" y="151">Great!</text></g>
</svg>`;

const rowsHtml = (p) => p.rows.map((r) => {
  const obj = !Array.isArray(r);
  const label = obj ? r.label : r[0];
  const body = (obj ? r.text : r.slice(1)).map((t) => `<p>${esc(t)}</p>`).join('');
  const sw = obj && r.color ? `<span class="rep-swatch" style="background:${r.color}"></span>` : '';
  return `<div class="rep-row"><div class="rep-label">${sw}${esc(label)}</div><div class="rep-body">${body}</div></div>`;
}).join('');
const panelBody = (p) => `<div class="rep-head">${esc(p.title)}</div>${p.intro ? `<div class="rep-intro">${esc(p.intro)}</div>` : ''}${rowsHtml(p)}`;

const bookLink = (node, href, heading) => href
  ? `<a class="cm-book" href="${esc(href)}" data-box="${esc(node)}" aria-label="Open in the Book: ${esc(heading ?? node)}" title="Open in the Book">${BOOK}</a>`
  : '';

/** The text of every box, for the list under the drawing and for the checks. `name` is the box as diagram-map.json calls it. */
export function cadenceNodes() {
  const teamsAt = (row) => TEAMS.filter((t) => t.rows.includes(row)).map((t) => `${t.label}, from the ${t.startsIn?.[row] ?? t.starts} cadence`);
  const panelText = (p) => [p.intro, ...p.rows.map((r) => (Array.isArray(r) ? `${r[0]}: ${r.slice(1).join(' ')}` : `${r.label}: ${r.text.join(' ')}`))].filter(Boolean).join(' ');
  return [
    ...CADENCES.map((c) => ({ name: c.name, label: [c.name, c.time], text: `Review time ${c.time}. ${c.pop}` })),
    ...ROWS.map((r) => ({ name: r.name, label: [r.name], text: `A surface the teams watch. Teams on it: ${teamsAt(r.name).join('; ')}.` })),
    ...TEAMS.map((t) => ({ name: t.node, label: [t.label], text: `${t.startsIn ? `Starts at the ${t.starts} cadence on the Dashboard row and at the ${Object.values(t.startsIn)[0]} cadence on the Reports row.` : `Starts at the ${t.starts} cadence.`} ${[...new Set(t.pop)].join(' ')}` })),
    ...Object.values(PANELS).map((p) => ({ name: p.node, label: [p.title], text: panelText(p) })),
  ];
}

/** The drawing as HTML: the original's markup under `cm-canvas`, and the stacked view for a narrow screen. `links` maps a box to its Book href. */
export function drawCadence(links = {}, headings = {}) {
  const L = (node) => bookLink(node, links[node], headings[node]);
  const cadence = CADENCES.map((c) => `<div class="cadence" tabindex="0"><h2>${c.name}</h2><span class="time"><span class="lbl">Review time</span><span class="val">${CLOCK}${esc(c.time)}</span></span><button class="info" type="button" aria-label="Show details">${INFO}</button><div class="pop">${esc(c.pop)}</div>${L(c.name)}</div>`).join('\n  ');
  const tag = (t, i, extra = '', style = '') => `<span class="tag ${extra}" tabindex="0"${style ? ` style="${style}"` : ''}>${esc(t.label)}<button class="info" type="button" aria-label="Show details">${INFO}</button><span class="pop">${esc(t.pop[i])}</span>${L(t.node)}</span>`;
  const team = Object.fromEntries(TEAMS.map((t) => [t.node, t]));
  const noc = team['NOC and Help Desk'];
  const row = (n) => ROWS.find((r) => r.name === n);
  const rowLabel = (r) => `<div class="rowlabel"><span style="display:flex; margin-right:10px">${ICONS[r.name]}</span>${r.name}<button class="info rep-btn" type="button" aria-label="${esc(r.control)}" aria-expanded="false" aria-controls="${PANELS[r.panel].id}">${INFO}</button>${L(r.name)}</div>`;
  const dashLabel = `<div class="rowlabel" style="flex-direction:column; align-items:flex-start; position:relative"><div style="display:flex; align-items:center"><span style="display:flex; margin-right:10px">${ICONS.Dashboard}</span>Dashboard<button class="info rep-btn" type="button" aria-label="${esc(row('Dashboard').control)}" aria-expanded="false" aria-controls="dash-panel" style="position:absolute; right:10px; top:14px; margin:0">${INFO}</button></div>${L('Dashboard')}</div>`;
  const it = team['IT Leaders'];
  const itDash = `<span class="tag it it-dash" tabindex="0" style="grid-column:4 / 5; grid-row:7">${esc(it.label)}<a class="dash-link" href="https://e1-rahabok.github.io/VMW-Executive-Dashboard/design/export/" target="_blank" rel="noopener" aria-label="Open executive dashboard"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.2" fill="currentColor" stroke="none"/></svg><span class="dash-pop">${esc(POP['dash.sample'])}</span></a><button class="info" type="button" aria-label="Show details">${INFO}</button><span class="pop">${esc(it.pop[0])}</span>${L(it.node)}</span>`;
  const more = (p) => (links[p.node] ? `<a class="cm-more" href="${esc(links[p.node])}" data-box="${esc(p.node)}">${esc(`Read more in the Book: ${headings[p.node] ?? p.title}`)}</a>` : '');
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
    <div class="esc-info"><button class="info" type="button" aria-label="Show escalation note">${INFO}</button><span class="pop">${esc(POP['escalation.note'])}</span></div>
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
<footer>Source: <a href="/guide" style="color:inherit; text-decoration:underline">Private Cloud Management, 5th edition</a>. ${esc(HEADER.footer[0])}<br>${esc(HEADER.footer[1])}</footer>
<svg id="esc" width="1280" height="720" style="position:absolute; left:0; top:0; pointer-events:none; overflow:visible" aria-hidden="true"></svg>
<div id="vcf" aria-hidden="true"><div class="vcf-line"></div><div class="vcf-title">VCF Operations</div></div>
</div>`;

  // The stacked view: each cadence as a card, and under it the teams whose bar starts there.
  const colour = { 'NOC and Help Desk': '#9CC8EE', 'L2 Team': '#2F6FB0', 'Security and Compliance Team': '#2D6BAA', 'Capacity and FinOps Team': '#2960A0', 'L3 Team': '#22518A', 'Backup and DR Team': '#1C4478', 'IT Leaders': '#13325E' };
  const cardBg = { Live: '#D9725F', Daily: '#3A3A3A', Weekly: '#2E2E2E', Monthly: '#111111' };
  const steps = CADENCES.map((c) => {
    const bars = TEAMS.filter((t) => t.starts === c.name || Object.values(t.startsIn ?? {}).includes(c.name)).map((t) => {
      const where = t.rows.filter((r) => (t.startsIn?.[r] ?? t.starts) === c.name);
      const flag = t.node === 'NOC and Help Desk' ? ' It sends alerts to the L2 Team and to the Security + Compliance Team.' : '';
      return `<li class="cm-bar" style="background:${colour[t.node]};${t.node === 'NOC and Help Desk' ? 'color:#0B2545' : ''}" data-stack-team="${esc(t.node)}">${esc(t.label)}<small>On: ${esc(where.join(', '))}.${flag}</small>${L(t.node)}</li>`;
    }).join('');
    return `<div class="cm-step" data-stack-cadence="${c.name}"><div class="cm-card" style="background:${cardBg[c.name]}"><h3>${c.name}</h3><div class="cm-time"><small>Review time</small>${esc(c.time)}</div>${L(c.name)}</div>${bars ? `<ul class="cm-bars">${bars}</ul>` : ''}</div>`;
  }).join('');
  const surfaces = ROWS.map((r) => `<li>${esc(r.name)}${L(r.name)}</li>`).join('');
  const stack = `<div class="cm-stack" data-cadence-stack><h2>${esc(HEADER.title)}</h2><p class="cm-lead">${esc(HEADER.lead[0])} ${esc(HEADER.lead[1])}</p><p class="cm-note">${esc(HEADER.timeline)}</p>${steps}<p class="cm-note">Surfaces:</p><ul class="cm-surfaces">${surfaces}</ul><p class="cm-foot">${esc(HEADER.footer[0])} ${esc(HEADER.footer[1])}</p></div>`;

  return `<div class="cm"><div class="cm-fit" data-cadence-fit>${canvas}</div>${stack}</div>\n`;
}
