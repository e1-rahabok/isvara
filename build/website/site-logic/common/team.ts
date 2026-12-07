// The team behind Isvara: a loop, not a hierarchy (Create -> Build -> Challenge). One list, read by
// the Team screen (user-interface/screens/Team.tsx) and the /team page's structured data, so the
// names, roles and links cannot drift apart. `color` is the role's hue as a CSS variable; `photo` is a
// square 360px crop under public/team/, drawn round. The description and the tags of each person, and the
// role words, are in wording/team.md.
export type Member = {
  idx: string; role: 'Creator' | 'Builder' | 'Challenger'; initial: string; name: string;
  color: string; photo: string; linkedin: string; handle: string; blog?: string;
};

export const TEAM: Member[] = [
  {
    idx: '01', role: 'Creator', initial: 'I', name: 'wan', color: 'var(--warn)', photo: '/team/iwan.jpg',
    linkedin: 'https://www.linkedin.com/in/e1ang/', handle: 'in/e1ang',
  },
  {
    idx: '02', role: 'Builder', initial: 'S', name: 'amir', color: 'var(--accent)', photo: '/team/samir.jpg',
    linkedin: 'https://www.linkedin.com/in/samirroshan/', handle: 'in/samirroshan',
    blog: 'https://code4freedom.github.io/architecture-to-autonomy/',
  },
  {
    idx: '03', role: 'Challenger', initial: 'V', name: 'incent', color: 'var(--alert)', photo: '/team/vincent.jpg',
    linkedin: 'https://www.linkedin.com/in/vincent-han-11298424/', handle: 'in/vincent-han',
  },
];
