import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { MONO } from '@/user-interface/frame/ui';
import { OG_IMAGE } from '@/site-logic/common/seo';

const TITLE = 'Practice: quizzes and a game';
const DESC = 'A quiz round, the quiz of the week, the mastery map, the daily question and the 2am game, to test what you know about running a private cloud.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/practice' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/practice' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// The five parts of the Practice wireframe, in its order (R-PRACTICE-001, design/visitor-experience.md section Practice).
const TILES: { href: string; name: string; text: string; action: string }[] = [
  { href: '/practice/quiz', name: 'Quiz', text: 'Pick a topic, or a topic and a lens. A round has 10 questions.', action: 'Start a round' },
  { href: '/practice/mastery', name: 'Mastery map', text: 'Topics against the four lenses, filled in as you answer. Shows the lens to study next.', action: 'Open the map' },
  { href: '/practice/daily', name: "Today's question", text: 'One question for every visitor each day, with the share who got it right.', action: 'Answer' },
  { href: '/practice/week', name: 'Quiz of the week', text: 'Five questions on the quote of the week, the same for everyone, with a score to share.', action: 'Play' },
  { href: '/2am', name: '2am game', text: 'Work three incident tickets as the engineer on call.', action: 'Play' },
];

export default function Page() {
  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(40px,6vw,88px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>Practice</div>
      <h1 style={{ margin: '16px 0 0', fontSize: 'clamp(40px,6vw,80px)', fontWeight: 500, letterSpacing: '-.05em', lineHeight: 0.98 }}>Quizzes and a game on private cloud operations</h1>
      <p style={{ maxWidth: '62ch', marginTop: '18px', fontSize: '17px', lineHeight: 1.6, color: 'var(--mute)' }}>
        Every question comes from Agent E2&rsquo;s reviewed set. Your answers stay in this browser.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,300px),1fr))', gap: '14px', marginTop: '36px' }}>
        {TILES.map((t) => (
          <Link key={t.href} href={t.href} className="sig-btn h-card-var" style={{ display: 'flex', flexDirection: 'column', minHeight: '210px', padding: '22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '16px', background: 'var(--panel)', textAlign: 'left' }}>
            <span style={{ fontSize: '21px', fontWeight: 500, letterSpacing: '-.02em' }}>{t.name}</span>
            <span style={{ marginTop: '10px', fontSize: '14.5px', lineHeight: 1.55, color: 'var(--mute)' }}>{t.text}</span>
            <span style={{ marginTop: 'auto', paddingTop: '20px', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>{t.action} →</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
