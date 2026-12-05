// The method as the contents page of the tutorial draws it (R-CONTENT-022, T-CONTENT-022e): the steps, who leads each,
// and the chapter each links to. Pure data, so a test can check that every chapter exists.

export const LEADS = {
  you: 'You',
  architect: 'Architect',
  both: 'You and the architect',
  implementer: 'Implementer',
  qa: 'QA',
};

/** The seven steps that write the specification. `slug` is the chapter the step opens. */
export const SPECIFY = [
  { name: 'Map', ask: 'What exists today?', lead: 'architect', slug: '03-map' },
  { name: 'Goals and scope', ask: 'What must it achieve, and what is out?', lead: 'you', slug: '04-goals-and-scope' },
  { name: 'Interview', ask: 'What does the agent still need to know?', lead: 'both', slug: '05-the-interview' },
  { name: 'Conditions', ask: 'What limits the work, and what could go wrong?', lead: 'both', slug: '06-constraints-assumptions-risks-dependencies' },
  { name: 'Requirements', ask: 'What must each part do, and how is it accepted?', lead: 'both', slug: '07-requirements-and-acceptance' },
  { name: 'Design', ask: 'How do the parts meet the requirements, and why?', lead: 'architect', slug: '08-design' },
  { name: 'Test plan', ask: 'How is each requirement proven, and where?', lead: 'both', slug: '10-test-plan-and-traceability' },
];

/** The seven steps of one piece of work, repeated for every piece. */
export const LOOP = [
  { name: 'Your input', ask: 'A goal, an answer or a correction', lead: 'you', slug: '13-working-with-the-agent' },
  { name: 'Specification changes', ask: 'The files change first, never the code', lead: 'architect', slug: '12-slices-and-sessions' },
  { name: 'Hand-offs', ask: 'The implementer and QA each get a written hand-off', lead: 'architect', slug: '13-working-with-the-agent' },
  { name: 'Build', ask: 'On a branch, from the specification only', lead: 'implementer', slug: '12-slices-and-sessions' },
  { name: 'QA', ask: 'Runs every test and shows the proof', lead: 'qa', slug: '13-working-with-the-agent' },
  { name: 'Merge', ask: 'After QA passes and the checks pass', lead: 'implementer', slug: '11-checks' },
  { name: 'Report', ask: 'The architect says what QA saw', lead: 'architect', slug: '12-slices-and-sessions' },
];

/** Chapters linked beside the two rows. */
export const ALSO = [
  { name: 'Why small chats fail', slug: '01-why-small-chats-fail' },
  { name: 'The method', slug: '02-the-method' },
  { name: 'Your first project', slug: '17-your-first-project' },
  { name: 'Signs of failure', slug: '18-signs-of-failure' },
];

/** The slugs the drawing links to that no chapter has: an empty list when every link opens. */
export function missingChapters(slugs) {
  const have = new Set(slugs);
  const wanted = [...SPECIFY, ...LOOP, ...ALSO].map((s) => s.slug).concat('start-here');
  return [...new Set(wanted)].filter((s) => !have.has(s));
}
