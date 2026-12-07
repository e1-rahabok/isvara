'use client';

import Link from '@/user-interface/frame/PageLink';
import { TOOL_GROUPS, toolTarget, hrefFor } from '../frame/model';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { COUNT_WORDS, toolCardWords, toolStepWords } from '@/site-logic/common/toolWords';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';

// The instruments, grouped along the operational journey. Every card opens its tool page.
export function Tools() {
  const { S, set } = useSig();
  const wording = useWording();
  const cardWords = toolCardWords(wording);
  const stepWords = toolStepWords(wording);
  const st = S.toolStage;
  const count = TOOL_GROUPS.reduce((a, g) => a + g.tools.length, 0);
  const cards = TOOL_GROUPS.flatMap((g, i) => g.tools.map((t) => ({ t, g, i })))
    .filter((x) => st == null || x.i === st);

  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(40px,6vw,88px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,440px),1fr))', gap: 'clamp(20px,4vw,64px)', alignItems: 'end' }}>
        <div>
          <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>{wording('tools', 'eyebrow')}</div>
          <h1 style={{ margin: '16px 0 0', fontSize: 'clamp(48px,7vw,96px)', fontWeight: '500', letterSpacing: '-.05em', lineHeight: '.95' }}>{wording('tools', 'title', { count: COUNT_WORDS[count] ?? count })}</h1>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,230px),1fr))', gap: '10px', marginTop: 'clamp(36px,5vw,56px)' }}>
        {TOOL_GROUPS.map((g, i) => {
          const on = st === i;
          return (
            <button key={stepWords[i].name} type="button" onClick={() => set({ toolStage: on ? null : i })} aria-pressed={on} className="h-border-var" style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '6px', padding: '18px 20px', border: `1px solid ${on ? g.color : 'rgba(var(--line-rgb),.12)'}`, borderRadius: '14px', background: on ? 'var(--panel2)' : 'var(--panel)', textAlign: 'left', transition: 'border-color .25s,background .25s', '--hv': g.color } as React.CSSProperties}>
              <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: MONO, fontSize: '11.5px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: g.color }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: g.color }} />
                  {wording('tools', 'step-label', { number: '0' + (i + 1) })}
                </span>
                <span style={{ color: 'var(--dim)', whiteSpace: 'nowrap' }}>{g.tools.length === 1 ? wording('tools', 'instruments-one', { count: g.tools.length }) : wording('tools', 'instruments-many', { count: g.tools.length })}</span>
              </span>
              <span style={{ marginTop: '6px', fontSize: '20px', fontWeight: '500', letterSpacing: '-.02em' }}>{stepWords[i].name}</span>
              <span style={{ fontSize: '13.5px', lineHeight: '1.5', color: 'var(--mute)' }}>{stepWords[i].short}</span>
              <span style={{ position: 'absolute', left: '20px', right: '20px', bottom: '0', height: '3px', borderRadius: '3px 3px 0 0', background: g.color, opacity: on ? 1 : 0, transition: 'opacity .25s' }} />
            </button>
          );
        })}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginTop: '14px', fontFamily: MONO, fontSize: '12px', color: 'var(--dim)' }}>
        <span style={{ flex: '1 1 auto' }}>
          {st == null ? wording('tools', 'filter-hint') : wording('tools', 'step-selected', { number: '0' + (st + 1), name: stepWords[st].name })}
        </span>
        {st != null && <button type="button" onClick={() => set({ toolStage: null })} style={{ padding: '0', border: '0', background: 'none', font: 'inherit', color: 'var(--accent)', whiteSpace: 'nowrap' }}>{wording('tools', 'show-all', { count })}</button>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,300px),1fr))', gap: '14px', marginTop: '22px' }}>
        {cards.map(({ t, g, i }) => {
          const [n, name, slug] = t;
          return (
            <Link key={n} href={hrefFor(toolTarget(slug))} className="sig-btn h-card-var" style={{ display: 'flex', flexDirection: 'column', minHeight: '250px', padding: '22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '16px', background: 'var(--panel)', textAlign: 'left', animation: 'isv-rise .35s ease both', transition: 'transform .25s,border-color .25s', '--hv': g.color } as React.CSSProperties}>
              <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', fontFamily: MONO, fontSize: '11.5px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--mute)', whiteSpace: 'nowrap' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: g.color }} />
                  {stepWords[i].name}
                </span>
                <span style={{ fontSize: '26px', fontWeight: '500', letterSpacing: '-.04em', color: 'rgba(var(--line-rgb),.22)' }}>{n}</span>
              </span>
              <span style={{ marginTop: '12px', fontSize: '21px', fontWeight: '500', letterSpacing: '-.02em' }}>{name}</span>
              <span style={{ marginTop: '10px', fontSize: '14.5px', lineHeight: '1.55', color: 'var(--mute)' }}>{cardWords[slug].line}</span>
              <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginTop: 'auto', paddingTop: '20px' }}>
                <span style={{ padding: '4px 10px', borderRadius: '999px', background: 'rgba(var(--line-rgb),.07)', fontFamily: MONO, fontSize: '11px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{wording('tools', 'you-get', { output: cardWords[slug].gets })}</span>
              </span>
            </Link>
          );
        })}
      </div>
      <p style={{ marginTop: '28px', fontSize: '15px', color: 'var(--mute)' }}>{wording('tools', 'mcp-before')}{' '}<Link href="/mcp" className="h-text-accent" style={{ color: 'var(--accent)' }}>{wording('tools', 'mcp-link')}</Link></p>

    </main>
  );
}
