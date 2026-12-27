import { chapters, steps } from '@/site-logic/tutorial/load';
import { BASE } from '@/site-logic/tutorial/tutorial.mjs';
import { readWording as wording } from '@/site-logic/wording/server';
import { TutorialNav } from '@/user-interface/reader/TutorialNav';

// The tutorial's frame (R-CONTENT-022, R-CONTENT-035): the six steps beside each page but the front page, which shows them itself.
export default function TutorialLayout({ children }: { children: React.ReactNode }) {
  const titles = new Map(chapters().map((c) => [c.slug, c.title]));
  const entry = (slug: string) => ({ slug, title: titles.get(slug) ?? slug });
  const { before, steps: six, more } = steps();
  return (
    <main style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,4vw,64px)', maxWidth: '1360px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)', alignItems: 'flex-start' }}>
      <TutorialNav
        base={BASE}
        title={wording('how-its-built', 'page-title')}
        contents={wording('how-its-built-chapter', 'contents')}
        moreLabel={wording('how-its-built-chapter', 'more')}
        steps={six.map((s) => ({ ...entry(s.page), chapters: s.chapters.map(entry) }))}
        more={[...[...before, ...more].map(entry), { slug: 'templates', title: wording('how-its-built', 'templates-link') }]}
      />
      <article style={{ flex: '1 1 560px', minWidth: 0 }}>{children}</article>
    </main>
  );
}
