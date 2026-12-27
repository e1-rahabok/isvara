// Draws the low-fidelity wireframes of design/visitor-experience.md from one list of parts per page,
// and writes the same parts as text under each image (R-SITE-002, design choice "The wireframes are
// drawn from one list of parts"). Edit PAGES below, never an SVG or a generated text block.
//
//   node build/website/scripts/draw-wireframes.mjs          redraw design/wireframes/*.svg and the text blocks
//   node build/website/scripts/draw-wireframes.mjs --check  exit 1 if an image or a text block is out of date (CI)
//
// A desktop page is a 1,440 by 900 pixel screen with a 12-column grid inside a 1,200 pixel content
// width; a phone page is a 390 pixel wide screen with a 4-column grid. Each part names its columns
// (c = first column, w = columns wide) and its top and height in screen pixels, so the drawing shows
// what lines up with what. Grey boxes only: the look is the Signal design's, set elsewhere.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const DOC = join(ROOT, 'design', 'visitor-experience.md');
const OUT = join(ROOT, 'design', 'wireframes');

const DESKTOP = { w: 1440, cols: 12, content: 1200, gap: 24, scale: 2 / 3 };
const PHONE = { w: 390, cols: 4, content: 358, gap: 12, scale: 0.8 };

// Kinds: part (a block of content), input (a field or button the visitor uses), when (shown only in
// the case its title names), header (the site header).
const HEADER = { c: 1, w: 12, y: 0, h: 64, kind: 'header', t: 'Header', l: ['isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme'] };
const PHONE_HEADER = { c: 1, w: 4, y: 0, h: 56, kind: 'header', t: 'Header', l: ['isvara · Search · Menu'] };

const PAGES = [
  {
    id: 'home-first-visit', title: 'Home, first visit', address: '/', screen: DESKTOP, h: 1560,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 84, h: 36, t: 'Title on one line', l: ['Private Cloud Management'] },
      { c: 1, w: 7, y: 132, h: 110, t: 'Main text (the text is in requirements/pages/home.md)', l: ['Best practices for running a VMware-based private cloud for enterprises. This site offers tools, applications and an AI agent …'] },
      { c: 8, w: 5, y: 132, h: 110, t: 'The Big Picture (second column, at the height of the main text)', l: ['One drawing: The Book · The AI Brain · The Site · The Data · The Demo · The Workshop, last, at the right end; the drawing is wider than tall', 'One link to the whole concept'] },
      { c: 1, w: 12, y: 252, h: 76, kind: 'input', t: 'Search and Ask, each across the full width', l: ['Search box: the Book, figures, metrics, misreadings', 'Ask box: "Ask Agent E2 about your environment"  [Ask]'] },
      { c: 1, w: 6, y: 340, h: 190, t: 'Application card: Private Cloud Manager (half the width)', l: ['The KPIs of a lab, explained by Agent E2', 'One link as a whole; a small screenshot of the real application on the right, the text beside it'] },
      { c: 7, w: 6, y: 340, h: 190, t: 'Application card: Your own vCenter (half the width, once its hosted copy is live)', l: ['A rebuilt vCenter, sample data', 'One link as a whole; a small screenshot of the real application on the right, the text beside it'] },
      { c: 1, w: 5, y: 546, h: 190, t: 'Tools: Capacity planner card (desktop only), inside the large Tools section', l: ['Heading "Tools" at the top of the section, no small label', 'A picture of the tool, a name and one line', 'The whole card is one link'] },
      { c: 6, w: 5, y: 546, h: 190, t: 'Tools: TCO calculator card (desktop only)', l: ['A picture of the tool, a name and one line', 'The whole card is one link'] },
      { c: 11, w: 2, y: 546, h: 190, t: 'Tools: "More tools" card, half the width (desktop only)', l: ['A picture, says there are more tools', 'The whole card is one link to /tools'] },
      { c: 1, w: 6, y: 752, h: 150, kind: 'input', t: 'Quote of the week (half the width, as high as the quiz)', l: ['One quote: the common belief, in red', 'Correction block: "The above is wrong. Reason is …", two to three sentences, no label', 'Click: the detail', 'CIO brief: the eleven corrections on one page'] },
      { c: 7, w: 6, y: 752, h: 150, kind: 'input', t: 'Test your skills: quiz of the week (half the width, as high as the quote)', l: ['Five questions for the week', 'A score to share'] },
      { c: 1, w: 12, y: 918, h: 200, t: 'The Book', l: ['Left, wide: The SP5 Framework · By Objects: Guest OS · VM · ESXi · Cluster · Datastore', 'By Technologies: CPU · Memory · Storage · Network · By Operations: Performance · Capacity · Availability · Configuration', 'Right, narrow: Read as a book (a link): Executive Summary · Part 1 · Part 2 · Part 3 · Part 4'] },
      { c: 1, w: 12, y: 1134, h: 190, t: 'Spec-driven Development (full width)', l: ['Tutorial on building', 'with an AI agent', 'Diagram: Set up, State the need, Specify, Build, Test, Correct', 'The whole box is one link'] },
      { c: 1, w: 12, y: 1340, h: 190, t: 'Build Your AI (full width, desktop only)', l: ['Label, title and two sentences', 'Diagram: Find, Recall, Shape, Share', 'The whole box is one link to /build-your-ai'] },
    ],
  },
  {
    id: 'home-return', title: 'Home, return visit', address: '/', screen: DESKTOP, h: 1580,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 84, h: 36, t: 'Title on one line', l: ['Private Cloud Management'] },
      { c: 1, w: 7, y: 132, h: 110, t: 'Main text', l: ['Best practices for running a VMware-based private cloud for enterprises. …'] },
      { c: 8, w: 5, y: 132, h: 110, t: 'The Big Picture (second column, at the height of the main text)', l: ['One drawing of six names, one link to the whole concept'] },
      { c: 1, w: 12, y: 252, h: 76, kind: 'input', t: 'Search and Ask, each across the full width', l: ['Search box  ·  Ask box, with "Continue your last thread" when one is kept'] },
      { c: 1, w: 6, y: 340, h: 190, t: 'Application card: Private Cloud Manager (half the width)', l: ['One link as a whole; a small screenshot of the real application on the right, the text beside it'] },
      { c: 7, w: 6, y: 340, h: 190, t: 'Application card: Your own vCenter (half the width, once its hosted copy is live)', l: ['One link as a whole; a small screenshot of the real application on the right, the text beside it'] },
      { c: 1, w: 5, y: 546, h: 190, t: 'Tools: Capacity planner card (desktop only), inside the large Tools section', l: ['Heading "Tools" at the top of the section, no small label', 'A picture of the tool, a name and one line', 'The whole card is one link'] },
      { c: 6, w: 5, y: 546, h: 190, t: 'Tools: TCO calculator card (desktop only)', l: ['A picture of the tool, a name and one line', 'The whole card is one link'] },
      { c: 11, w: 2, y: 546, h: 190, t: 'Tools: "More tools" card, half the width (desktop only)', l: ['A picture, says there are more tools', 'The whole card is one link to /tools'] },
      { c: 1, w: 6, y: 752, h: 150, kind: 'input', t: 'Quote of the week (half the width, as high as the quiz)', l: ['One quote: the common belief, in red', 'Correction block: "The above is wrong. Reason is …", two to three sentences, no label', 'Click: the detail', 'CIO brief: the eleven corrections on one page'] },
      { c: 7, w: 6, y: 752, h: 150, kind: 'input', t: 'Test your skills: quiz of the week (half the width, as high as the quote)', l: ['Five questions for the week', 'Your last score'] },
      { c: 1, w: 12, y: 918, h: 60, kind: 'when', t: 'Continue reading (return visit only)', l: ['The last page of the Book read, at its section'] },
      { c: 1, w: 12, y: 994, h: 140, t: 'The Book', l: ['The SP5 Framework · By Objects · By Technologies · By Operations · Read as a book (right)'] },
      { c: 1, w: 12, y: 1150, h: 190, t: 'Spec-driven Development (full width)', l: ['The tutorial', 'Diagram: Set up, State the need, Specify, Build, Test, Correct', 'The whole box is one link'] },
      { c: 1, w: 12, y: 1356, h: 190, t: 'Build Your AI (full width, desktop only)', l: ['Label, title and two sentences', 'Diagram: Find, Recall, Shape, Share', 'The whole box is one link to /build-your-ai'] },
    ],
  },
  {
    id: 'learn', title: 'The Book: the framework and three starts', address: '/learn', screen: DESKTOP, h: 700,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 96, h: 60, t: 'Title and trail', l: ['The Book · in its order, the SP5 framework, or from three starts that branch into each other'] },
      { c: 1, w: 3, y: 180, h: 300, t: 'The SP5 framework, in order', l: ['Executive Summary', 'Strategy, SLA, SP5 framework', 'Value management', 'Proactive operations, roles', 'SDDC vs IaaS, Epilogue'] },
      { c: 4, w: 3, y: 180, h: 300, t: 'Start from an object', l: ['Guest OS', 'VM', 'ESXi', 'Cluster', 'Datastore'] },
      { c: 7, w: 3, y: 180, h: 300, t: 'Start from a technology', l: ['CPU', 'Memory', 'Storage', 'Network'] },
      { c: 10, w: 3, y: 180, h: 300, t: 'Start from an operation', l: ['Performance', 'Capacity', 'Availability', 'Configuration'] },
      { c: 1, w: 12, y: 504, h: 60, t: 'Read first, and the tools', l: ['The World of Metrics · VM, it is not what you think  ·  Dashboards · Reports · Logs · esxtop'] },
      { c: 1, w: 12, y: 588, h: 76, t: 'One book', l: ['Every route opens the same pages; each page links to the pages it names', 'In the Book\'s own order: Executive Summary, Parts 1 to 4, then the technical notes'] },
    ],
  },
  {
    id: 'topic', title: 'A course: CPU', address: '/learn/cpu', screen: DESKTOP, h: 760,
    parts: [
      HEADER,
      { c: 1, w: 9, y: 96, h: 60, t: 'Trail and title', l: ['The Book / Technology / CPU'] },
      { c: 10, w: 3, y: 96, h: 60, kind: 'input', t: 'Ask about CPU', l: ['Opens Ask about the topic'] },
      { c: 1, w: 12, y: 172, h: 56, kind: 'input', t: 'Branch to', l: ['An object: Guest OS · VM · ESXi · Cluster · Datastore   An operation: Performance · Capacity …', 'Lessons: each with its group names and technical notes as links into the lesson'] },
      { c: 1, w: 12, y: 244, h: 76, t: 'How CPU works in a virtual world', l: ['You will be able to: tell the Guest OS CPU from the VM and the host', 'Part 3, CPU: Architecture  ·  Technical note: NUMA →'] },
      { c: 1, w: 12, y: 330, h: 76, t: 'How CPU is measured, at each layer', l: ['You will be able to: read contention, wait and consumption counters', 'Part 3, CPU: VM, ESXi  ·  MS Windows: CPU  ·  esxtop →'] },
      { c: 1, w: 12, y: 416, h: 76, t: 'How CPU performance is managed', l: ['You will be able to: set and score a CPU promise per class of service', 'Part 1, Performance Management  ·  Part 3, Consumer Objects, Provider Objects →'] },
      { c: 1, w: 12, y: 502, h: 76, t: 'How CPU capacity is managed', l: ['You will be able to: rightsize a VM and size a cluster', 'Part 1, Capacity Management  ·  Part 3, Capacity  ·  Technical notes: VM CPU sizing, NUMA →'] },
      { c: 1, w: 12, y: 588, h: 76, t: 'When CPU goes wrong', l: ['Part 3: Performance Troubleshooting, Imbalance →', 'No walk-through from symptom to cause yet. Know this area? Write to us →'] },
      { c: 1, w: 12, y: 674, h: 56, t: 'Check yourself', l: ['The Book\'s quizzes · a practice round on CPU'] },
    ],
  },
  {
    id: 'leaders', title: 'CIO brief', address: '/leaders', screen: DESKTOP, h: 900,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 84, h: 80, t: 'The answer', l: ['From reactive to proactive, from alert-driven to insight-driven', 'The author\'s SP5 corrections, on one page'] },
      { c: 1, w: 8, y: 180, h: 560, t: 'The corrections, one row each', l: ['The mistake, struck through (a method shows none)', 'The author\'s line, word for word', 'Read it in the Book →', '… eleven rows, the SLA first'] },
      { c: 9, w: 4, y: 180, h: 200, kind: 'input', t: 'To take away', l: ['Print this page', 'Send to my team: copy the link', 'Write to us'] },
      { c: 9, w: 4, y: 396, h: 344, t: 'Who stands behind it', l: ['Operationalize Your World: a framework,', 'workshops and a curriculum for VCF', 'The author\'s books', 'Not an official Broadcom publication'] },
      { c: 1, w: 12, y: 756, h: 96, t: 'Next', l: ['This week\'s quote · The SP5 framework, in order · Ask Agent E2'] },
    ],
  },
  {
    id: 'article', title: 'A page of the Book', address: '/read/part-1/performance-management/baseline-profiling', screen: DESKTOP, h: 900,
    parts: [
      HEADER,
      { c: 1, w: 3, y: 112, h: 584, t: 'Left column: The Guide', l: ['Parts, chapters and the sections of the open chapter, on one line each', 'Under the section in view: its lower headings, folded to "Headings in this section" above 8'] },
      { c: 4, w: 9, y: 112, h: 70, t: 'Title', l: ['Baseline Profiling, 33 px, 1.5 times the headings below it'] },
      { c: 4, w: 9, y: 198, h: 498, t: 'The page', l: ['The section\'s text, with a link wherever it names another page', 'Its tables and figures, as in Word; a figure opens full size', 'Previous and next section; the lesson and next lesson from a course'] },
      { c: 1, w: 12, y: 720, h: 110, t: 'Footer of the page', l: ['With thanks to: the senders of accepted corrections', 'Part 1 Concepts, from the Word book · Downloads'] },
    ],
  },
  {
    id: 'ask', title: 'Ask', address: '/ask', screen: DESKTOP, h: 940,
    parts: [
      HEADER,
      { c: 1, w: 9, y: 96, h: 60, t: 'Title', l: ['Ask Agent E2 · Day 2 operations of VCF and vSphere'] },
      { c: 10, w: 3, y: 96, h: 60, kind: 'input', t: 'New thread', l: [''] },
      { c: 1, w: 12, y: 172, h: 44, kind: 'when', t: 'About: CPU Ready (opened from a page of the Book)', l: [''] },
      { c: 1, w: 12, y: 232, h: 360, t: 'The thread', l: ['You: Why is this VM slow? [screenshot.png]', 'Agent E2: Reading the knowledge base · 1 min 20 s', 'Agent E2: the answer', 'Sources: [CPU Ready] [Co-stop] · thumbs up, thumbs down', 'Agent E2 asks: can you add the 7-day chart?'] },
      { c: 1, w: 12, y: 608, h: 70, kind: 'when', t: 'First visit: four sample questions, answered at once', l: [''] },
      { c: 1, w: 10, y: 694, h: 70, kind: 'input', t: 'Question box', l: ['Ask a question…'] },
      { c: 11, w: 2, y: 694, h: 70, kind: 'input', t: 'Send', l: [''] },
      { c: 1, w: 12, y: 780, h: 80, kind: 'input', t: 'Files and the privacy box', l: ['+ Screenshot (up to 5 × 5 MB) · + CSV (up to 3 × 2 MB)', 'I removed IP addresses and host names (Send stays off until ticked)'] },
      { c: 1, w: 12, y: 876, h: 40, t: 'Link under the page', l: ['How Ask is kept safe (shown once that page is built)'] },
    ],
  },
  {
    id: 'practice', title: 'Practice', address: '/practice', screen: DESKTOP, h: 720,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 96, h: 60, t: 'Title', l: ['Practice · quizzes and a game on private cloud operations'] },
      { c: 1, w: 4, y: 180, h: 200, kind: 'input', t: 'Mastery map', l: ['Paths × lenses; pick a cell to play up to 10 questions', 'Open'] },
      { c: 5, w: 4, y: 180, h: 200, kind: 'input', t: 'Quiz of the week', l: ['Five questions for the week', 'Play'] },
      { c: 9, w: 4, y: 180, h: 200, kind: 'input', t: '2am game', l: ['Three incidents', 'Play'] },
    ],
  },
  {
    id: 'tool', title: 'A tool page', address: '/tools/capacity-planner', screen: DESKTOP, h: 760,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 96, h: 60, t: 'Trail and title', l: ['Tools / Capacity planner'] },
      { c: 1, w: 5, y: 180, h: 480, kind: 'input', t: 'Inputs', l: ['Hosts, cores, memory', 'Class of service', 'The values are kept in the address'] },
      { c: 6, w: 7, y: 180, h: 320, t: 'Result', l: ['VMs per cluster, headroom, the verdict'] },
      { c: 6, w: 7, y: 516, h: 144, t: 'Where each number comes from', l: ['The page and catalog row behind each number', 'Ask about this result · Copy link · PDF'] },
    ],
  },
  {
    id: 'tool-flow', title: 'The TCO calculator, a flow of six steps', address: '/tools/tco-calculator', screen: DESKTOP, h: 1000,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 96, h: 60, t: 'Trail and title', l: ['Tools / TCO calculator'] },
      { c: 1, w: 12, y: 176, h: 96, t: 'The map', l: ['Public price → Host → VMs per host → Budget of a host → Cost and price of a VM → Saving', 'Each box shows its headline number and opens its step'] },
      { c: 1, w: 12, y: 292, h: 150, kind: 'input', t: 'Step 1, What the public cloud charges', l: ['Price of the reference VM at three providers · extras · service plan · standard VM'] },
      { c: 1, w: 12, y: 458, h: 150, kind: 'input', t: 'Steps 2 and 3, One host and the VMs on it', l: ['Cores, memory, tiering, HA, buffer · overcommit'] },
      { c: 1, w: 12, y: 624, h: 120, kind: 'input', t: 'Steps 4 and 5, Budget and price', l: ['Years, discount, licence, server, network, admin, support, facility', 'Each number shows its formula with the values filled in, and a drawing that follows the numbers'] },
      { c: 1, w: 12, y: 760, h: 150, kind: 'input', t: 'Step 6, What you save', l: ['Number of VMs · hosts, public and private cost, the saving a year', 'Last update of the cloud prices and the next one'] },
      { c: 1, w: 12, y: 926, h: 56, t: 'Exports', l: ['Ask about this result · Copy as Markdown · Print report · Reset to the defaults'] },
    ],
  },
  {
    id: 'tool-advanced-troubleshooting', title: 'Advanced troubleshooting', address: '/tools/advanced-troubleshooting', screen: DESKTOP, h: 900,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 96, h: 96, t: 'Trail and title', l: ['Tools / Advanced Troubleshooting', 'Click a box to read more'] },
      { c: 1, w: 12, y: 212, h: 120, kind: 'input', t: 'The premise box', l: ['Click to open the detail in place'] },
      { c: 1, w: 4, y: 360, h: 120, kind: 'input', t: 'Region 01, the incident: one box', l: ['Click to open'] },
      { c: 1, w: 4, y: 500, h: 120, kind: 'input', t: 'Region 02, availability: two boxes', l: ['Each with its link to the Book'] },
      { c: 5, w: 4, y: 500, h: 120, kind: 'input', t: 'Region 03, performance: nine boxes', l: ['Three to a row'] },
      { c: 9, w: 4, y: 500, h: 120, kind: 'input', t: 'Region 04, the operating model: two boxes', l: ['A box opens one at a time'] },
      { c: 1, w: 12, y: 660, h: 100, t: 'The four regions in short, and the link to ask', l: ['No frame, no Present button, no timer, no bottom menu'] },
    ],
  },
  {
    id: 'how-its-built', title: 'Spec-driven Development contents', address: '/how-its-built', screen: DESKTOP, h: 1080,
    parts: [
      HEADER,
      { c: 1, w: 12, y: 96, h: 120, t: 'Title and introduction', l: ['Spec-driven Development', 'One line on what it is, a short paragraph · Start with step 1'] },
      { c: 1, w: 12, y: 232, h: 150, kind: 'input', t: 'Six step cards, with no sidebar', l: ['Once, at the start: Set up the agent · Say what you need', 'Again for each piece of work: Write the specification · Build one slice · Test before the merge · Correct and repeat', 'Each card: number, small drawing, one sentence, links to its chapters', 'More to read: one line of links'] },
      { c: 1, w: 12, y: 404, h: 44, t: 'How Isvara works: heading and one sentence', l: ['Replaces Powered by. Two pictures; open a box to read more'] },
      { c: 1, w: 12, y: 460, h: 220, t: 'Picture 1, from files to a running site', l: ['Key of the four system colours', 'Written: The Book, as above · Agent E2 knowledge · The specification', 'Built and checked: The pinned copies · The site code · Checks · Hosting', 'Straight lines in rounded corners, with an arrowhead and a shaft'] },
      { c: 1, w: 12, y: 692, h: 210, t: 'Picture 2, what runs when a visitor arrives', l: ['Key of the four system colours', 'Where it runs: Hosting · Served and used: Reading, Tools, MCP server, Ask guard', 'Kept and answered: Stores · Agent E2 answers · Agent E2 knowledge'] },
      { c: 1, w: 12, y: 912, h: 60, kind: 'input', t: 'The same, as text (closed)', l: ['Every box and every arrow as plain text'] },
      { c: 1, w: 12, y: 984, h: 70, t: 'Built with', l: ['Next.js · React · Vercel · Upstash Redis · GitHub · SheetJS · Model Context Protocol SDK: owner, use, licence'] },
    ],
  },
  {
    id: 'phone-how-its-built', title: 'Spec-driven Development contents on a phone', address: '/how-its-built', screen: PHONE, h: 844,
    parts: [
      PHONE_HEADER,
      { c: 1, w: 4, y: 76, h: 90, t: 'Title and introduction', l: ['Spec-driven Development'] },
      { c: 1, w: 4, y: 180, h: 110, kind: 'input', t: 'Six step cards in one column', l: ['Each links to its page and its chapters'] },
      { c: 1, w: 4, y: 304, h: 60, t: 'How Isvara works', l: ['Open a box to read more'] },
      { c: 1, w: 4, y: 376, h: 130, kind: 'input', t: 'Picture 1: bands Written and Built and checked, boxes full width', l: ['Key of colours; arrow down between bands'] },
      { c: 1, w: 4, y: 520, h: 160, kind: 'input', t: 'Picture 2: bands Served and used and Kept and answered', l: ['Key of colours; arrow down between bands'] },
      { c: 1, w: 4, y: 694, h: 130, kind: 'input', t: 'The same, as text, and Built with', l: ['No lines on a phone'] },
    ],
  },
  {
    id: 'phone-home', title: 'Home on a phone', address: '/', screen: PHONE, h: 844,
    parts: [
      PHONE_HEADER,
      { c: 1, w: 4, y: 76, h: 120, kind: 'input', t: 'Ask box', l: ['A typed question or a photo'] },
      { c: 1, w: 4, y: 212, h: 56, kind: 'input', t: 'Search', l: [''] },
      { c: 1, w: 4, y: 284, h: 120, t: 'This week', l: ['The three newest titles'] },
      { c: 1, w: 4, y: 420, h: 130, t: 'The invitation', l: ['Tools, Practice and the health check', 'are built for a desktop screen', 'Copy link · Share'] },
    ],
  },
  {
    id: 'phone-invitation', title: 'A desktop page opened on a phone', address: '/tools/capacity-planner', screen: PHONE, h: 844,
    parts: [
      PHONE_HEADER,
      { c: 1, w: 4, y: 76, h: 110, t: 'What the page does', l: ['The capacity planner is built', 'for a desktop screen. It sizes', 'a cluster and cites each number.'] },
      { c: 1, w: 4, y: 202, h: 220, t: 'Screenshot of the tool', l: [''] },
      { c: 1, w: 2, y: 438, h: 56, kind: 'input', t: 'Copy link', l: [''] },
      { c: 3, w: 2, y: 438, h: 56, kind: 'input', t: 'Share', l: [''] },
      { c: 1, w: 4, y: 510, h: 120, t: 'On this phone', l: ['Read the Book · Ask'] },
    ],
  },
];

const STYLE = {
  part: { fill: '#f3f3f3', stroke: '#8a8a8a', dash: '' },
  input: { fill: '#dcdcdc', stroke: '#5c5c5c', dash: '' },
  when: { fill: '#ffffff', stroke: '#5c5c5c', dash: '6 4' },
  header: { fill: '#e6e6e6', stroke: '#8a8a8a', dash: '' },
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function svg(page) {
  const S = page.screen, k = S.scale;
  const margin = (S.w - S.content) / 2, col = (S.content - S.gap * (S.cols - 1)) / S.cols;
  const W = Math.max(Math.round(S.w * k) + 40, 560), H = Math.round(page.h * k) + 96;
  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif">`);
  o.push(`<rect width="${W}" height="${H}" fill="#ffffff"/>`);
  o.push(`<text x="20" y="26" font-size="15" font-weight="bold" fill="#222">${esc(page.title)}</text>`);
  o.push(`<text x="20" y="44" font-size="11.5" fill="#555">${esc(page.address)} · ${S === DESKTOP ? 'desktop, 1,440 px wide' : 'phone, 390 px wide'}</text>`);
  o.push(`<text x="${W - 20}" y="26" font-size="11" fill="#555" text-anchor="end">Dashed: shown only in the case it names</text>`);
  o.push(`<text x="${W - 20}" y="44" font-size="11" fill="#555" text-anchor="end">Darker: something the visitor uses</text>`);
  const ox = 20, oy = 60;
  o.push(`<rect x="${ox}" y="${oy}" width="${S.w * k}" height="${page.h * k}" rx="8" fill="#fafafa" stroke="#333" stroke-width="1.5"/>`);
  for (const p of page.parts) {
    const st = STYLE[p.kind || 'part'];
    const full = p.kind === 'header';
    const x = full ? 0 : margin + (p.c - 1) * (col + S.gap);
    const w = full ? S.w : p.w * col + (p.w - 1) * S.gap;
    const X = ox + x * k, Y = oy + p.y * k, Wd = w * k, Hd = p.h * k;
    o.push(`<rect x="${X.toFixed(1)}" y="${Y.toFixed(1)}" width="${Wd.toFixed(1)}" height="${Hd.toFixed(1)}" rx="5" fill="${st.fill}" stroke="${st.stroke}" stroke-width="1.2"${st.dash ? ` stroke-dasharray="${st.dash}"` : ''}/>`);
    o.push(`<text x="${(X + 8).toFixed(1)}" y="${(Y + 17).toFixed(1)}" font-size="12" font-weight="bold" fill="#222">${esc(p.t)}</text>`);
    p.l.filter(Boolean).forEach((line, i) => {
      if (17 + 15 * (i + 1) < Hd) o.push(`<text x="${(X + 8).toFixed(1)}" y="${(Y + 17 + 15 * (i + 1)).toFixed(1)}" font-size="10.5" fill="#333">${esc(line)}</text>`);
    });
  }
  o.push(`<text x="20" y="${H - 14}" font-size="10.5" fill="#777">Drawn by build/website/scripts/draw-wireframes.mjs; the same parts are listed as text under the image.</text>`);
  o.push('</svg>');
  return o.join('\n') + '\n';
}

function textBlock(page) {
  const S = page.screen;
  const lines = [`<!-- wireframe ${page.id}: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->`,
    `![${page.title}, ${S === DESKTOP ? 'desktop' : 'phone'}](wireframes/${page.id}.svg)`, '',
    '<details><summary>The parts, top to bottom</summary>', ''];
  const order = [...page.parts].sort((a, b) => a.y - b.y || a.c - b.c);
  order.forEach((p, i) => {
    const where = p.kind === 'header' ? 'full width' : `columns ${p.c} to ${p.c + p.w - 1} of ${S.cols}`;
    const what = p.l.filter(Boolean).join('; ');
    lines.push(`${i + 1}. **${p.t}** (${where}${p.kind === 'input' ? ', to use' : ''}${p.kind === 'when' ? ', only in that case' : ''})${what ? `: ${what}` : ''}`);
  });
  lines.push('', '</details>', `<!-- end wireframe ${page.id} -->`);
  return lines.join('\n');
}

const check = process.argv.includes('--check');
let doc = readFileSync(DOC, 'utf8'), stale = [];
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });
for (const page of PAGES) {
  const file = join(OUT, `${page.id}.svg`), body = svg(page);
  if (!existsSync(file) || readFileSync(file, 'utf8') !== body) { stale.push(`design/wireframes/${page.id}.svg`); if (!check) writeFileSync(file, body); }
  const re = new RegExp(`<!-- wireframe ${page.id}:[\\s\\S]*?<!-- end wireframe ${page.id} -->`);
  if (!re.test(doc)) { console.error(`design/visitor-experience.md has no block for wireframe ${page.id}`); process.exit(1); }
  const next = doc.replace(re, textBlock(page));
  if (next !== doc) { stale.push(`text of ${page.id}`); doc = next; }
}
if (check) {
  if (stale.length) { console.error(`Out of date, run node build/website/scripts/draw-wireframes.mjs: ${stale.join(', ')}`); process.exit(1); }
  console.log(`${PAGES.length} wireframes and their text are up to date`);
} else {
  writeFileSync(DOC, doc);
  console.log(`${PAGES.length} wireframes drawn; ${stale.length} changed`);
}
