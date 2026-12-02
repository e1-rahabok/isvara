// Dashboard Blueprint: the data behind /tools/dashboard-blueprint. Kept apart from the layout
// (user-interface/tools) and free of React, so the maths can be reused (an MCP tool, a test) without
// dragging the UI along. Pure data and string builders only: no JSX.
//
// Every dashboard name, widget list, alert threshold and design rule below comes from Part 2 of the
// guide ("Consumption"); each block carries its citation href. Where the book marks something as
// not-yet-built or design-intent, the blueprint says so rather than inventing detail.

import { esc } from '@/site-logic/calculators/format';

export type Wire = { label: string; kind: 'score' | 'heat' | 'trend' | 'table' | 'cols'; flex?: number };
export type Dash = { name: string; answers: string; points: string[]; href: string };
export type Persona = {
  id: string;
  name: string;
  sub: string;
  href: string;
  dashboards: Dash[];
  rules: string[];
  alerts?: { points: string[]; href: string };
  reports?: { points: string[]; href: string };
  wire: Wire[][];
  wireCaption: string;
  ask: string;
};

export const PERSONAS: Persona[] = [
  {
    id: 'leadership',
    name: 'IT Leadership',
    sub: 'summary and the big picture, with no details',
    href: '/read/part-2/role-based-contents#it-leadership-team',
    dashboards: [
      {
        name: 'Inventory Summary',
        answers: 'What do we have, and what runs on it?',
        points: ['Available resources and what is running on these resources', 'Presented live to senior management, not self-service'],
        href: '/read/part-2/role-based-contents#sample-dashboards',
      },
      {
        name: 'Capacity Summary',
        answers: 'Do we have enough, and when do we act?',
        points: [
          'Top: summary at world level, with weekly average of VM growth and the overcommit ratio',
          'Bottom: two identical columns, Compute and Storage, each a heat map sized by capacity and coloured by time remaining (days), drilling down per cluster',
          'Network deliberately excluded (interconnect, not nodes); capacity remaining deliberately not shown at world level',
        ],
        href: '/read/part-2/role-based-contents#sample-dashboards',
      },
    ],
    rules: [
      'Summary and the big picture, with no details; data averaged so a 5-minute spike does not show',
      'Business terms, not IT jargon; round numbers; the 5-second test',
      'Middle management: daily one-screen mobile summary. Senior leadership: weekly mobile, monthly 4 pages, and a wall screen with no interaction',
      'A self-service portal for them should not require a password',
    ],
    reports: {
      points: [
        'Business Applications report: per mission-critical app, grouped by business unit, with name, actual uptime %, performance and compliance',
        'Operations Overview report: inventory, configuration, capacity (enough? when to act?), performance vs SLA',
      ],
      href: '/read/part-2/role-based-contents#it-leadership-team',
    },
    wire: [
      [{ label: 'VM growth (weekly avg)', kind: 'trend' }, { label: 'Overcommit ratio', kind: 'score' }],
      [{ label: 'Compute · time remaining', kind: 'heat' }, { label: 'Storage · time remaining', kind: 'heat' }],
    ],
    wireCaption: 'Capacity Summary: world-level headline, then compute and storage heat maps coloured by time remaining.',
    ask: 'Design a monthly IT leadership summary for my private cloud following the guide: what belongs on the Inventory Summary and Capacity Summary dashboards, and what should the Operations Overview report contain?',
  },
  {
    id: 'noc',
    name: 'Level 1 / NOC',
    sub: 'the live wall: it shows what to act on',
    href: '/read/part-2/role-based-contents#level-1-team',
    dashboards: [
      {
        name: 'Live! vSphere VM Changes',
        answers: 'What just changed?',
        points: [
          'Summary scoreboard with per-number thresholds, then 20 types of VM change in 3 sets: inventory, location (hot before cold migration) and state changes (Reset first, as least desired)',
          'Each set pairs a trend line with a scoreboard, sorted least-desired first',
        ],
        href: '/read/part-2/role-based-contents#live-vsphere-vm-changes',
      },
      {
        name: 'Live! Heavy Hitter VMs',
        answers: 'Who is misusing the shared infrastructure?',
        points: [
          'Four heat maps: CPU, disk IOPS, disk throughput and network. The villain is the largest box; the victim is the red box',
          'Memory and disk space deliberately excluded (they show capacity problems, and performance problems show elsewhere)',
        ],
        href: '/read/part-2/role-based-contents#live-heavy-hitter-vms',
      },
      {
        name: 'Live! Cluster Performance + Live! Cluster Utilization',
        answers: 'Is our IaaS performing? Is it working hard?',
        points: [
          'Performance: heat maps of the % of VMs facing CPU ready, CPU co-stop and RAM contention, with fixed box positions so they cross-compare; 10% of the population unserved shows full red as an early warning',
          'Utilization: ESXi CPU and memory saturation with two memory metrics, Consumed and Ballooned (ideal: Consumed red, Ballooned green)',
        ],
        href: '/read/part-2/role-based-contents#cluster-dashboards',
      },
    ],
    rules: [
      'Think of a TV and not a monitor: zero interaction, auto-refresh about every minute, auto-rotate',
      'Large fonts (design for a 14-inch screen); numbers ideally in % where 0 is bad and 100 perfect',
      'All green by default: if the wall is red most of the time, viewers ignore it',
      'The wall shows what to act on: the NOC screen is not your to-do list; park planned downtime in a "planned down time" group so the wall is not red for hours',
    ],
    wire: [
      [{ label: 'Changes scoreboard', kind: 'score' }],
      [{ label: 'CPU', kind: 'heat' }, { label: 'Disk IOPS', kind: 'heat' }, { label: 'Disk MB/s', kind: 'heat' }, { label: 'Network', kind: 'heat' }],
    ],
    wireCaption: 'The wall: a threshold scoreboard on top, the four heavy-hitter heat maps below.',
    ask: 'Help me design a NOC wall for my private cloud following the guide: the Live VM Changes, Heavy Hitters and Cluster Performance dashboards, with the TV-not-monitor rules.',
  },
  {
    id: 'platform',
    name: 'Platform Team',
    sub: 'the default target of the pillar dashboards',
    href: '/read/part-2/the-art-of-dashboard#implementation',
    dashboards: [
      {
        name: 'The five pillar dashboard sets',
        answers: 'Inventory, Performance, Capacity, Configuration, Availability',
        points: [
          'Inventory: VM Inventory (scoreboards, change health charts, popular VM size / OS / disk-count pies) and Compute-Storage-Network inventory',
          'Performance: VM Performance and the compute / storage / vSAN / network performance set',
          'Capacity: compute, datastore, vSAN, VM, reclamation and rightsizing',
          'Configuration and Availability sets (the book calls the availability pair "rather limited": VM availability effectively tracks VMware Tools uptime)',
        ],
        href: '/read/part-2/performance#performance',
      },
      {
        name: 'Daily Health Check',
        answers: 'The L2 morning routine: anything brewing?',
        points: [
          'Alert trend, then a worst-first cluster list on 9 KPI metrics',
          'Performance trends (CPU, memory, disk), the affected-VMs distribution on 20-second peaks, a configuration check, VM changes and utilisation',
        ],
        href: '/read/part-2/proactive-operations#daily-health-check',
      },
    ],
    rules: [
      'Organise dashboards by the pillars of operations, not by objects; separate consumer (VM) from provider (infrastructure)',
      'Summary, then list, then detail: scoreboard or distribution up top, a filtered list, then the drill-down',
      'Colour scale: yellow is 2x green, orange 2x yellow, red 2x orange (red is 8x green)',
      'Display per physical data centre in large environments: global averages hide problems',
    ],
    wire: [
      [{ label: 'Alert trend', kind: 'trend' }, { label: 'Worst clusters (9 KPIs)', kind: 'table', flex: 2 }],
      [{ label: 'CPU', kind: 'trend' }, { label: 'Memory', kind: 'trend' }, { label: 'Disk', kind: 'trend' }],
      [{ label: 'Affected VMs by band (20-sec peaks)', kind: 'cols' }],
    ],
    wireCaption: 'Daily Health Check: alerts and worst clusters first, then the trend row and the affected-VM bands.',
    ask: 'Walk me through building the Daily Health Check dashboard from the guide for my platform team: the worst-first cluster list, which 9 KPI metrics, and the affected-VMs distribution.',
  },
  {
    id: 'appteam',
    name: 'VM Owner / App Team',
    sub: 'contention, never utilisation',
    href: '/read/part-2/performance#vm-performance',
    dashboards: [
      {
        name: 'VM KPI view (in VM Performance)',
        answers: 'Is my VM being served well?',
        points: [
          'CPU panel in urgency order: peak CPU run queue, peak vCPU ready, co-stop, overlap; CPU Usage is rendered grey, not red-coded (it correlates negatively with performance)',
          'Memory: contention is the only colour-coded metric, with balloon and paging as leading indicators',
          'Storage: peak virtual-disk read and write latency, IOPS, throughput. Network: packet dropped %, broadcast, multicast',
          'The VM KPI super metric is 9 contention metrics; no consumption metrics at all',
        ],
        href: '/read/part-2/performance#vm-performance',
      },
      {
        name: 'Self-service portal',
        answers: 'Let owners answer it themselves',
        points: [
          'Login-less portal scoped to their VMs via role + dashboard + tenant-group mapping, so tenants cannot see each other',
          'Business application view flows Business Applications to Tier to VM, sorted worst-first',
        ],
        href: '/read/part-2/proactive-operations#dashboard-design',
      },
    ],
    rules: [
      'The book’s pattern: VM-facing performance views exclude utilisation entirely; contention is what proves slowness',
      'Give the app team red only, at a higher threshold than infra (e.g. CPU ready above 8% for the app team vs 6% for infrastructure), so both sides stop blamestorming',
    ],
    alerts: {
      points: [
        'Start at the Guest OS layer, closest to the app: Guest OS CPU contention (red: peak CPU queue above 20 and net run above 75% for 15 minutes; orange omitted to reduce noise)',
        'Guest OS disk contention: 20-second peak disk queue above 10,000 with CPU usage above 1 GHz for 5 minutes',
        'No consumption alerts: they create false positives; cover consumption with proactive checks instead',
      ],
      href: '/read/part-2/proactive-operations#application-team',
    },
    wire: [
      [{ label: 'CPU (run queue, ready, co-stop)', kind: 'cols' }, { label: 'Memory (contention)', kind: 'cols' }],
      [{ label: 'Storage (peak latency, IOPS)', kind: 'cols' }, { label: 'Network (dropped %)', kind: 'cols' }],
    ],
    wireCaption: 'The VM KPI view: four contention panels; utilisation appears only in grey, if at all.',
    ask: 'Design the VM owner self-service view from the guide for my tenants: the VM KPI panels, why utilisation is excluded, and the red-only alert policy for app teams.',
  },
  {
    id: 'storage',
    name: 'Storage Team',
    sub: 'end the ping-pong game in one minute',
    href: '/read/part-2/role-based-contents#storage-team',
    dashboards: [
      {
        name: 'Storage Heavy Hitters',
        answers: 'Which VMs hit storage the hardest?',
        points: [
          'Show IOPS and throughput together: a throughput spike without an IOPS spike means large block size',
          'A most-demanding-VMs table to identify the villain VM; add the physical array and switch metrics for the hardware layer',
          'Shared read-only visibility across storage, platform and VM owner, so everyone can agree whether it is a storage issue within one minute',
        ],
        href: '/read/part-2/role-based-contents#storage-heavy-hitters',
      },
    ],
    rules: [
      'Show the VM to datastore to cluster to data-centre relationship with drill-down',
      'All VMs’ allocated vs used space, and the physical-array to vSphere mapping',
    ],
    alerts: {
      points: [
        'VM storage contention split read vs write (red: average read latency above 80 ms with 20-second peaks above 320 ms, CPU above 1 GHz and read IOPS above 100; orange halves the latency thresholds)',
        'Datastore used space above 90% is red',
        'Infrastructure-side storage contention and datastore-cluster consumption are marked "not yet implemented" in the guide: treat as guidance, not shipped content',
      ],
      href: '/read/part-2/proactive-operations#storage-alerts',
    },
    wire: [
      [{ label: 'Total demand (IOPS + MB/s)', kind: 'trend' }],
      [{ label: 'Heaviest VMs', kind: 'table', flex: 2 }, { label: 'Array / switch', kind: 'cols' }],
    ],
    wireCaption: 'Storage Heavy Hitters: demand trend up top, the villain table and the hardware layer below.',
    ask: 'Build the Storage Heavy Hitters dashboard from the guide for my team: IOPS plus throughput together, the villain-VM table, and the read-vs-write contention alerts.',
  },
  {
    id: 'network',
    name: 'Network Team',
    sub: 'what have I got, is it healthy, is it optimised',
    href: '/read/part-2/role-based-contents#network-team',
    dashboards: [
      {
        name: 'Network Top Talkers',
        answers: 'Who is talking, and how hard?',
        points: [
          'Current total network load (rx + tx) across all monitored vSphere, with a data-centre selector (clusters, ESXi, VM counts)',
          'Total demand line chart showing the 5-minute peak and the hourly average on one chart',
          'Top talkers table filtered to VMs above 1 MB/s sustained in the last cycle',
        ],
        href: '/read/part-2/role-based-contents#network-top-talkers',
      },
    ],
    rules: [
      'Answer the three question groups in order: what have I got (NSX, DVS, port groups, consumers), are they healthy (drops, broadcast, bandwidth, latency), are they optimised (right-sizing)',
    ],
    alerts: {
      points: [
        'VM transmitted packet drop above 4% is red; orange is deliberately omitted to avoid an alert storm',
        'ESXi transmit drops above 50 packets (virtual and physical); distributed port group drops above 10% red',
        'Network consumption is hard to alert on: there is no true 100%',
      ],
      href: '/read/part-2/proactive-operations#network-alerts',
    },
    wire: [
      [{ label: 'DC selector', kind: 'score' }, { label: 'Total demand (peak + avg)', kind: 'trend', flex: 2 }],
      [{ label: 'Top talkers > 1 MB/s sustained', kind: 'table' }],
    ],
    wireCaption: 'Network Top Talkers: pick the data centre, read the demand, find the talker.',
    ask: 'Design the Network Top Talkers dashboard from the guide: the demand chart with 5-minute peak and hourly average, the 1 MB/s sustained filter, and the packet-drop alert set.',
  },
  {
    id: 'migration',
    name: 'Migration Team',
    sub: 'prove the move with contention, then sign off',
    href: '/read/part-2/role-based-contents#migration-team',
    dashboards: [
      {
        name: 'Migration Sign Off',
        answers: 'Did the VMs land well enough for the owner to sign?',
        points: [
          'One VCF Operations group per migration batch (up to 100 VMs), kept constant before and after for an apple-to-apple comparison',
          'Two super metrics: Migration Group Performance (the group average) over VM Migration KPI (9 contention metrics, utilisation excluded to avoid confusion)',
          'Contention (CPU ready, co-stop, memory contention) should drop after the move; anything under 2% is not something to worry about',
        ],
        href: '/read/part-2/role-based-contents#migration-sign-off',
      },
      {
        name: 'Migration Tracking',
        answers: 'Where is the programme, for senior leadership?',
        points: [
          'Two equal columns: the old data centre vs the new',
          'Summary row per side: running VM count, overall CPU and memory utilisation, disk IOPS and throughput, network throughput and packets per second; then clusters, VMs and datastores with drill-down',
        ],
        href: '/read/part-2/role-based-contents#migration-tracking',
      },
    ],
    rules: ['Expect the same or better after migration; present progress in business terms to leadership'],
    wire: [
      [{ label: 'OLD DC · summary', kind: 'score' }, { label: 'NEW DC · summary', kind: 'score' }],
      [{ label: 'Old clusters / VMs', kind: 'table' }, { label: 'New clusters / VMs', kind: 'table' }],
    ],
    wireCaption: 'Migration Tracking: the two-column old-vs-new layout leadership actually reads.',
    ask: 'Set up the Migration Sign Off method from the guide: batch groups, the VM Migration KPI super metric, and what "landed well" looks like before the owner signs.',
  },
];

// Cross-persona principles and the alert doctrine, cited once for the whole tool.
export const PRINCIPLES = [
  { text: 'One question per dashboard; be specific about the metric and its visualisation', href: '/read/part-2/the-art-of-dashboard#design-consideration' },
  { text: 'The 5-second test, and KISS: remove anything you can', href: '/read/part-2/the-art-of-dashboard#design-consideration' },
  { text: 'Colour as meaning: green to red for performance; dark grey means wastage on capacity; grey means data error', href: '/read/part-2/the-art-of-dashboard#color-as-meaning' },
  { text: 'Summary, then list, then detail; heat maps and scoreboards show the present only', href: '/read/part-2/the-art-of-dashboard#summary-list-detail' },
  { text: 'Headline with 3 to 5 numbers; NOC screens never scroll', href: '/read/part-2/proactive-operations#live-screen' },
  { text: 'Alerts are Rapid, Real, Rare: for each one ask what action must be taken today by the person seeing it', href: '/read/part-2/proactive-operations#alert' },
];

export const TECHDOCS_LINKS = [
  { label: 'Dashboards in VCF Operations (create and manage)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/dashboards-and-widgets/using-dashboards.html' },
  { label: 'Widgets in VCF Operations (the widget vocabulary)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/dashboards-and-widgets/using-widgets.html' },
  { label: 'Creating and configuring a View (list, summary, trend, distribution)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/reports-and-views/using-vcops-views/create-and-modify-a-view.html' },
  { label: 'Alert definition best practices', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/configuring-alerts-and-actions/defining-alerts-best-practices.html' },
  { label: 'Understanding alerts (health, risk, efficiency)', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/configuring-alerts-and-actions/understanding-alerts.html' },
  { label: 'Create a new alert definition', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/configuring-alerts-and-actions/create-a-new-alert-definition.html' },
  { label: 'Reports in VCF Operations', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/reports-and-views/using-vcops-reports.html' },
  { label: 'Create a report template', url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/reports-and-views/using-vcops-reports/create-a-report-template.html' },
];

export function blueprintMarkdown(p: Persona): string {
  const L: string[] = [];
  L.push(`# Dashboard blueprint: ${p.name}`);
  L.push('');
  L.push(`> Generated from the Isvara guide (Part 2, Consumption). Read: https://isvara.io${p.href}`);
  for (const d of p.dashboards) {
    L.push('', `## ${d.name}`, `*Answers: ${d.answers}*`, '');
    for (const pt of d.points) L.push(`- ${pt}`);
    L.push(`- Reference: https://isvara.io${d.href}`);
  }
  L.push('', '## Design rules');
  for (const r of p.rules) L.push(`- ${r}`);
  if (p.alerts) {
    L.push('', '## Alerts');
    for (const a of p.alerts.points) L.push(`- ${a}`);
    L.push(`- Reference: https://isvara.io${p.alerts.href}`);
  }
  if (p.reports) {
    L.push('', '## Reports');
    for (const r of p.reports.points) L.push(`- ${r}`);
    L.push(`- Reference: https://isvara.io${p.reports.href}`);
  }
  L.push('', '## Build it in VCF Operations (official docs)');
  for (const t of TECHDOCS_LINKS.slice(0, 4)) L.push(`- ${t.label}: ${t.url}`);
  return L.join('\n');
}

// Each persona maps to one ready-to-import example dashboard from the VCF Operations vCommunity
// Management Pack (github.com/vmbro/VCF-Operations-vCommunity, CC BY-NC 4.0). `sm` lists the super
// metrics that dashboard needs (the full transitive closure, since some are composed of others);
// those are merged into one import file per persona. The JSON artifacts live in public/dashboards/.
export type DlMeta = { dash: string; sm: string[] };
export const DOWNLOADS: Record<string, DlMeta> = {
  leadership: {
    dash: 'Critical Business Applications',
    sm: ['Business Application Performance', 'Business Application Tier Performance', 'Business Applications Performance', 'Memory Zipped and Swapped', 'VM Performance'],
  },
  noc: {
    dash: 'Cluster Performance 2.0',
    sm: ['Bad Network Packets', 'CPU Co-Stop', 'CPU Ready', 'Cluster Performance', 'Count of Non-green Clusters', 'Memory Ballooned', 'Memory Contention', 'Memory Zip Swap', 'Total vMotions', 'Worst ESXi Bad Network Packets', 'Worst VM CPU Co-Stop', 'Worst VM CPU Ready', 'Worst VM Memory Contention'],
  },
  platform: { dash: 'ESXi Host Details', sm: [] },
  appteam: { dash: 'VM Performance 2.0', sm: ['Memory Zipped and Swapped', 'VM Performance'] },
  storage: { dash: 'VM Storage Configuration', sm: [] },
  network: {
    dash: 'vSphere Network Configuration 2.0',
    sm: ['Network Speed Degradation', 'Number of VM', 'Total Network Configuration Issues', 'Total Network Speed Degradation', 'Total Non-default Settings'],
  },
  migration: { dash: 'VM Details', sm: [] },
};

// ---- Helpers for the layout --------------------------------------------------------------------

/** The two import files for a persona, as public/dashboards/ names them, with their save-as names. */
export function dashboardFiles(id: string) {
  const d = DOWNLOADS[id];
  if (!d) return null;
  return {
    ...d,
    dashHref: `/dashboards/${id}-dashboard.json`,
    dashSaveAs: `${d.dash}.json`,
    smHref: d.sm.length > 0 ? `/dashboards/${id}-supermetrics.json` : null,
    smSaveAs: `${d.dash} super metrics.json`,
  };
}

/** The blueprint as a printable report: the same content as blueprintMarkdown, as HTML. */
export function blueprintPdf(p: Persona) {
  const link = (href: string) => `<a href="https://isvara.io${esc(href)}">isvara.io${esc(href)}</a>`;
  const list = (items: string[]) => `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const H: string[] = [];
  H.push(`<h1>Dashboard blueprint: ${esc(p.name)}</h1>`);
  H.push(`<p><em>${esc(p.sub)}</em>. Generated from the Isvara guide (Part 2, Consumption). Read: ${link(p.href)}</p>`);
  H.push('<h2>The dashboards</h2>');
  for (const d of p.dashboards) {
    H.push(`<h3>${esc(d.name)}</h3>`, `<p><em>Answers: ${esc(d.answers)}</em></p>`, list(d.points), `<p>Reference: ${link(d.href)}</p>`);
  }
  H.push('<h2>Design rules</h2>', list(p.rules));
  if (p.alerts) H.push('<h2>Alerts</h2>', list(p.alerts.points), `<p>Reference: ${link(p.alerts.href)}</p>`);
  if (p.reports) H.push('<h2>Reports</h2>', list(p.reports.points), `<p>Reference: ${link(p.reports.href)}</p>`);
  H.push('<h2>Build it in VCF Operations (official docs)</h2>');
  H.push(`<ul>${TECHDOCS_LINKS.slice(0, 4).map((t) => `<li><a href="${esc(t.url)}">${esc(t.label)}</a></li>`).join('')}</ul>`);
  return { title: 'Dashboard Blueprint', subtitle: `${p.name} dashboard blueprint`, html: H.join('') };
}
