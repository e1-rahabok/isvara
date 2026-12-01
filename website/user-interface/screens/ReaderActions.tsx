'use client';

import Link from 'next/link';
import type { Metric } from '@/site-logic/calculators/opsScore';
import { SLI, hrefFor } from '../frame/model';
import { useShortcutLabel } from '@/site-logic/common/useShortcutLabel';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';

// The reader's side-rail actions: ask iO about this chapter (sent with the same chapter hint the
// live reader registers, so the answer is grounded in the page being read), and, on the chapter of
// one of the four counters, score a reading of it on the dial (opened on that counter).
export function ReaderActions({ question, chapter, metric }: { question: string; chapter: string; metric?: Metric }) {
  const { ask, busy, set } = useSig();
  const sc = useShortcutLabel();
  return (
    <>
      <button type="button" onClick={() => ask(question, chapter)} disabled={busy} className="h-tint12" style={{ marginTop: '12px', padding: '16px', border: '1px solid color-mix(in oklch, var(--accent-fill) 40%, transparent)', borderRadius: '10px', background: 'color-mix(in oklch, var(--accent-fill) 6%, transparent)', textAlign: 'left' }}>
        <span style={{ display: 'block', fontFamily: MONO, fontSize: '11.5px', color: 'var(--accent)' }}>{sc('I')}</span>
        <span style={{ display: 'block', marginTop: '6px', fontSize: '15px', fontWeight: '500' }}>Ask iO about this chapter</span>
      </button>
      {metric && (
        <Link href={hrefFor('score')} onClick={() => set({ metric })} className="sig-btn h-line30" style={{ padding: '16px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px', background: 'var(--panel)', textAlign: 'left' }}>
          <span style={{ display: 'block', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>The dial</span>
          <span style={{ display: 'block', marginTop: '6px', fontSize: '15px', fontWeight: '500' }}>Score your {SLI[metric].name.toLowerCase()}</span>
        </Link>
      )}
    </>
  );
}
