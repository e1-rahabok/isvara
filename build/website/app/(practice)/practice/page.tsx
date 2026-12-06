import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { MONO } from '@/user-interface/frame/ui';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { loadWording } from '@/site-logic/wording/load';

// The words of the page are in wording/practice.md (R-WORDING-001); this page is server code, so it reads the file here.
const wording = (file: string, entry: string) => loadWording([file])[file][entry];
const TITLE = wording('practice', 'browser-title');
const DESC = wording('practice', 'browser-description');

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/practice' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/practice' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// The five parts of the Practice wireframe, in its order (R-PRACTICE-001, design/visitor-experience.md section Practice).
const tiles = (): { href: string; name: string; text: string; action: string }[] => [
  { href: '/practice/quiz', name: wording('practice', 'quiz-name'), text: wording('practice', 'quiz-text'), action: wording('practice', 'quiz-action') },
  { href: '/practice/mastery', name: wording('practice', 'mastery-name'), text: wording('practice', 'mastery-text'), action: wording('practice', 'mastery-action') },
  { href: '/practice/daily', name: wording('practice', 'daily-name'), text: wording('practice', 'daily-text'), action: wording('practice', 'daily-action') },
  { href: '/practice/week', name: wording('practice', 'week-name'), text: wording('practice', 'week-text'), action: wording('practice', 'week-action') },
  { href: '/2am', name: wording('practice', 'game-name'), text: wording('practice', 'game-text'), action: wording('practice', 'game-action') },
];

export default function Page() {
  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(40px,6vw,88px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>{wording('practice', 'eyebrow')}</div>
      <h1 style={{ margin: '16px 0 0', fontSize: 'clamp(40px,6vw,80px)', fontWeight: 500, letterSpacing: '-.05em', lineHeight: 0.98 }}>{wording('practice', 'title')}</h1>
      <p style={{ maxWidth: '62ch', marginTop: '18px', fontSize: '17px', lineHeight: 1.6, color: 'var(--mute)' }}>
        {wording('practice', 'intro')}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,300px),1fr))', gap: '14px', marginTop: '36px' }}>
        {tiles().map((t) => (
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
