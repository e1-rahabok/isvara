import type { Metadata } from 'next';
import Link from 'next/link';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { pageBuilt } from '@/site-logic/common/builtPages';
import { MONO } from '@/user-interface/frame/ui';

const TITLE = 'Practice: quiz, daily question and the 2am game';
const DESC = 'Every way to practise running a private cloud: the quiz, the quiz of the week, the mastery map, the daily question and the 2am game.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/practice' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/practice' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// Practice has one page (R-PRACTICE-001): it leads to the quiz, the quiz of the week, the mastery map, the daily question and the 2am game.
// The quiz of the week is built by another piece of work; its card shows once its page is in the build, so no link leads to a page that is not there.
const ROUNDS: { href: string; name: string; text: string; built: () => boolean }[] = [
  { href: '/practice/quiz', name: 'Quiz', text: 'A round of ten questions on a topic or a lens. You tick every option that applies, then read why each is right or wrong.', built: () => true },
  { href: '/practice/week', name: 'Quiz of the week', text: 'Five questions on the quote of the week, the same five for every visitor that week, with a score to share.', built: () => pageBuilt('/practice/week') },
  { href: '/practice/mastery', name: 'Mastery map', text: 'Your quiz answers by topic and by lens, so you see which part to study next.', built: () => true },
  { href: '/practice/daily', name: 'Daily question', text: 'One question a day, the same for every visitor, with the share of visitors who got it right.', built: () => true },
  { href: '/2am', name: 'The 2am game', text: 'Three private cloud incidents and a pager. Find each cause in as few reads as you can.', built: () => true },
];

export default function Page() {
  const rounds = ROUNDS.filter((r) => r.built());
  return (
    <main style={{ maxWidth: '1000px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(18px,4vw,40px) clamp(64px,8vw,104px)' }}>
      <h1 style={{ margin: 0, fontSize: 'clamp(34px,4.5vw,56px)', fontWeight: 500, letterSpacing: '-.03em' }}>Practice</h1>
      <p style={{ margin: '14px 0 0', maxWidth: '62ch', fontSize: '17px', lineHeight: 1.6, color: 'var(--mute)' }}>
        Test what you know about running a private cloud. Your answers stay in this browser.
      </p>
      <div data-practice-rounds style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,290px),1fr))', gap: '14px', marginTop: '28px' }}>
        {rounds.map((r) => (
          <Link key={r.href} href={r.href} className="h-tint-border60" style={{ display: 'block', padding: '22px 24px 24px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '16px', background: 'var(--panel)', color: 'var(--ink)' }}>
            <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>{r.name}</span>
            <span style={{ display: 'block', marginTop: '10px', fontSize: '15.5px', lineHeight: 1.55, color: 'var(--mute)' }}>{r.text}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
