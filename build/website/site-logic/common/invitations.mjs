// The pages a phone shows as one invitation to the desktop (R-SITE-008, PRINCIPLE-8): what the page does, a screenshot taken from the page itself,
// Copy link and Share. The list follows the section On a phone of design/visitor-experience.md: the tools (except Advanced troubleshooting, which reads on a phone: R-TOOL-010) and the health check, the quiz and its
// rounds, the mastery map, the 2am game, the manual and the downloads. Practice is the page that leads to those rounds.
// A page of the phone set (the Book, Ask, today's question, What's New) is not here.
/** @typedef {{ path: string; name: string; what: string; shot: string }} Invitation */

/** @type {Invitation[]} */
export const INVITATIONS = [
  { path: '/tools', name: 'The tools page', shot: '/invite/tools.png',
    what: 'Six tools for running a private cloud: a super metric builder, a dashboard blueprint, a capacity planner, a failover capacity model, a total cost of ownership (TCO) calculator and a troubleshooting map.' },
  { path: '/tools/capacity-planner', name: 'The capacity planner', shot: '/invite/capacity-planner.png',
    what: 'It sizes Gold, Silver and Bronze VM classes on your hosts and shows planned consumption under the allocation, reservation and utilisation models. Each number cites the Book.' },
  { path: '/tools/tco-calculator', name: 'The TCO calculator', shot: '/invite/tco-calculator.png',
    what: 'It takes you through six steps, from your VMs to the saving, and shows the arithmetic of each number. TCO means total cost of ownership.' },
  { path: '/tools/super-metric', name: 'The super metric builder', shot: '/invite/super-metric.png',
    what: 'You pick a function, a metric and a scope, and it writes the exact VCF Operations super metric syntax, using the depth and breadth patterns of the Book.' },
  { path: '/tools/dashboard-blueprint', name: 'The dashboard blueprint', shot: '/invite/dashboard-blueprint.png',
    what: 'You pick a persona and it lists the dashboards, widgets, alerts and reports the Book recommends for that persona, with citations.' },
  { path: '/tools/failover-capacity', name: 'The failover capacity model', shot: '/invite/failover-capacity.png',
    what: 'It answers whether a vSphere cluster can lose one or two hosts at peak. It shows the admission control reserve, the headroom after the failure and the verdict for each resource.' },
  { path: '/health-check', name: 'The health check', shot: '/invite/health-check.png',
    what: 'It reads an RVTools export in your browser and checks every cluster against the Book. The findings come ranked worst first and can be downloaded. Nothing leaves your browser.' },
  { path: '/2am', name: 'The 2am game', shot: '/invite/2am.png',
    what: 'Three private cloud incidents, a pager and a board of scores. You find each cause in as few reads as you can, then post your score to tonight’s board.' },
  { path: '/practice', name: 'Practice', shot: '/invite/practice.png',
    what: 'The quiz, the quiz of the week, the mastery map, the daily question and the 2am game.' },
  { path: '/practice/quiz', name: 'The quiz', shot: '/practice-quiz-shot.png',
    what: 'Rounds of ten multiple-choice questions on running a private cloud. You tick every option that applies, then read why each is right or wrong.' },
  { path: '/practice/week', name: 'The quiz of the week', shot: '/practice-quiz-shot.png',
    what: 'Five questions on the quote of the week, the same five for every visitor that week. You see your score, the reasons and a card to share.' },
  { path: '/practice/mastery', name: 'The mastery map', shot: '/invite/mastery.png',
    what: 'Your quiz answers by topic and by lens, so you see which part to study next. The map is kept only in this browser.' },
  { path: '/manual', name: 'The manual', shot: '/invite/manual.png',
    what: 'The two ways to deploy Agent E2, the VCF vCommunity Adapter and Private Cloud Manager, how to copy each repository privately, and where each install guide is.' },
  { path: '/download', name: 'The downloads page', shot: '/invite/download.png',
    what: 'The five books as PDF files, the calculator workbooks, the editable diagrams and the sample VCF Operations reports, each with its date.' },
];

/** The invitation for a path, or null when the page is of the phone set or is not listed. The address must match exactly. */
/** @param {string | null} pathname @returns {Invitation | null} */
export function invitationFor(pathname) {
  const p = (pathname ?? '').replace(/\/+$/, '') || '/';
  return INVITATIONS.find((i) => i.path === p) ?? null;
}
