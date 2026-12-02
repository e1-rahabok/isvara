import type { Metadata } from 'next';
import Link from 'next/link';
import { OG_IMAGE } from '@/site-logic/common/seo';
import exam from '@/site-logic/practice/exam.json';

const TITLE = 'Practice: exam and games';
const DESC = 'Test what you know about running a private cloud: the ten-question exam and the 2am incident game, and more rounds to come.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/practice' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/practice' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const ITEMS: { href: string; name: string; line: string }[] = [
  { href: '/practice/quiz', name: 'The quiz', line: 'Rounds of five questions on one topic or where two topics meet. A wrong answer shows the correction and the Book section behind it.' },
  { href: '/practice/mastery', name: 'The mastery map', line: 'A grid of topics against four lenses, filled in from the questions you answer, showing the lens to study next.' },
  { href: '/exam', name: 'The exam', line: `Ten short questions, set of ${exam.set}. A wrong answer loses marks and a skipped one scores 0.` },
  { href: '/2am', name: 'The 2am game', line: 'Three incidents, a pager and a board of counters: find each cause in as few reads as you can.' },
];

export default function Page() {
  return (
    <main style={{ maxWidth: '860px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(18px,4vw,40px) clamp(64px,8vw,104px)' }}>
      <h1 style={{ margin: 0, fontSize: 'clamp(34px,4.5vw,56px)', fontWeight: 500, letterSpacing: '-.03em' }}>Practice</h1>
      <p style={{ margin: '16px 0 0', maxWidth: '620px', fontSize: '17px', lineHeight: 1.6, color: 'var(--mute)' }}>Ways to find out what you know about running a private cloud, and what to read next.</p>
      <div style={{ display: 'grid', gap: '12px', marginTop: '32px' }}>
        {ITEMS.map((i) => (
          <Link key={i.href} href={i.href} style={{ display: 'block', padding: '22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)', color: 'inherit', textDecoration: 'none' }}>
            <span style={{ display: 'block', fontSize: '20px', fontWeight: 500 }}>{i.name}</span>
            <span style={{ display: 'block', marginTop: '6px', color: 'var(--mute)', lineHeight: 1.5 }}>{i.line}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
