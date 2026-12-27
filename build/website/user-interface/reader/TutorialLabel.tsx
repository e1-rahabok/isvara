import { MONO } from '@/user-interface/frame/ui';

/** The small line above the title of a page of the tutorial (R-CONTENT-035): the step it belongs to, or the way back to the front page. */
export function TutorialLabel({ children }: { children: React.ReactNode }) {
  return <div data-step-label style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)', marginBottom: '14px' }}>{children}</div>;
}
