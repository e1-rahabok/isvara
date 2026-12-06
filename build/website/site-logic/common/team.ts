// The team behind Isvara: a loop, not a hierarchy (Create -> Build -> Challenge). One list, read by
// the Team screen (user-interface/screens/Team.tsx) and the /team page's structured data, so the
// names, roles and links cannot drift apart. `color` is the role's hue as a CSS variable; `photo` is a
// square 360px crop under public/team/, drawn round.
export type Member = {
  idx: string; role: 'Creator' | 'Builder' | 'Challenger'; initial: string; name: string;
  color: string; photo: string; desc: string; tags: string[]; linkedin: string; handle: string; blog?: string;
};

export const TEAM: Member[] = [
  {
    idx: '01', role: 'Creator', initial: 'I', name: 'wan', color: 'var(--warn)', photo: '/team/iwan.jpg',
    desc: 'Originates the knowledge the system stands on. Gathers and curates the source material that becomes the knowledge base, and sets the ground truth everything else answers to.',
    tags: ['Knowledge base', 'Source material', 'Ground truth', 'Curation', 'Taxonomy'],
    linkedin: 'https://www.linkedin.com/in/e1ang/', handle: 'in/e1ang',
  },
  {
    idx: '02', role: 'Builder', initial: 'S', name: 'amir', color: 'var(--accent)', photo: '/team/samir.jpg',
    desc: 'Architects the platform and the agentic operations layer, where agents work over the knowledge base and do more than search it. From the data model up to the agents running in production, this is his build, and the engine the product runs on.',
    tags: ['Agentic ops', 'Retrieval-augmented generation', 'Platform architecture', 'Orchestration', 'FastAPI', 'pgvector'],
    linkedin: 'https://www.linkedin.com/in/samirroshan/', handle: 'in/samirroshan',
    blog: 'https://code4freedom.github.io/architecture-to-autonomy/',
  },
  {
    idx: '03', role: 'Challenger', initial: 'V', name: 'incent', color: 'var(--alert)', photo: '/team/vincent.jpg',
    desc: 'Breaks it on purpose. Stress-tests the platform under load and scrutiny, challenges the assumptions behind it, and holds the bar for what is allowed to ship.',
    tags: ['Stress testing', 'Critique', 'Assurance', 'Red-teaming', 'Evals'],
    linkedin: 'https://www.linkedin.com/in/vincent-han-11298424/', handle: 'in/vincent-han',
  },
];
