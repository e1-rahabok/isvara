'use client';

import { TEAM, type Member } from '@/site-logic/common/team';
import { MONO } from '../frame/ui';
import { WriteToUsSection } from '../learn/WriteToUsSection';

// The team, drawn as the design's full page. People and copy come from the site's Team modal, so
// the two cannot drift; only the role hues are re-mapped onto this design's palette.
const HUE: Record<Member['role'], string> = { Creator: 'var(--yellow)', Builder: 'var(--accent)', Challenger: 'var(--red)' };
const VERB: Record<Member['role'], string> = { Creator: 'Create', Builder: 'Build', Challenger: 'Challenge' };

export function Team() {
  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(40px,6vw,88px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: MONO, fontSize: '12px', letterSpacing: '.24em', textTransform: 'uppercase' }}>
        <span style={{ width: '26px', height: '1px', background: 'var(--accent)' }} />
        <span style={{ color: 'var(--accent)', fontWeight: '600' }}>ISV</span>
        <span style={{ marginLeft: '-8px', color: 'var(--dim)' }}>ara</span>
      </div>
      <h1 style={{ margin: '20px 0 0', fontSize: 'clamp(46px,6.5vw,92px)', fontWeight: '500', letterSpacing: '-.045em', lineHeight: '.95' }}>The Team</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: '1px', marginTop: 'clamp(40px,6vw,72px)', borderRadius: '18px', overflow: 'hidden', background: 'rgba(var(--line-rgb),.1)', border: '1px solid rgba(var(--line-rgb),.1)' }}>
        {TEAM.map((m, i) => {
          const color = HUE[m.role];
          const last = i === TEAM.length - 1;
          return (
            <article key={m.idx} style={{ position: 'relative', display: 'flex', flexDirection: 'column', minHeight: '540px', padding: 'clamp(24px,3vw,36px)', background: 'var(--panel)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', fontFamily: MONO, fontSize: '12px' }}>
                <span style={{ display: 'flex', gap: '10px' }}>
                  <span style={{ color: 'var(--accent)', fontWeight: '600' }}>{m.idx}</span>
                  <span style={{ letterSpacing: '.2em', textTransform: 'uppercase', color }}>{m.role}</span>
                </span>
                <span style={{ color: 'var(--dim)' }}>{last ? '↻ back to 01' : '→ next'}</span>
              </div>
              {/* The name, and on its right the photo: round, ringed in the role's hue, a link to LinkedIn.
                  Sized so the widest name (Vincent) and the photo share a row down to a three-column 1024px. */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: 'clamp(24px,4vw,48px)' }}>
                <h2 style={{ display: 'flex', alignItems: 'baseline', minWidth: 0, margin: '0', fontSize: 'inherit', fontWeight: 'inherit', lineHeight: '.8' }}>
                  <span style={{ fontSize: 'clamp(104px,11.5vw,176px)', fontWeight: '600', letterSpacing: '-.06em', color: 'var(--accent)' }}>{m.initial}</span>
                  <span style={{ fontSize: 'clamp(36px,3.8vw,56px)', fontWeight: '500', letterSpacing: '-.04em', color: 'var(--ink)' }}>{m.name}</span>
                </h2>
                <a href={m.linkedin} target="_blank" rel="noopener noreferrer" title={`${m.initial}${m.name} on LinkedIn`} className="h-lift2" style={{ flex: 'none', display: 'block', borderRadius: '50%', transition: 'transform .15s' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a small fixed-size square, already sized for its slot */}
                  <img src={m.photo} alt={`${m.initial}${m.name} on LinkedIn`} width={104} height={104} loading="lazy" decoding="async"
                    style={{ display: 'block', width: 'clamp(64px,6.6vw,104px)', height: 'clamp(64px,6.6vw,104px)', borderRadius: '50%', objectFit: 'cover', boxShadow: `0 0 0 3px var(--panel), 0 0 0 5px ${color}` }} />
                </a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '22px' }}>
                <span style={{ height: '2px', flex: '1', background: `linear-gradient(90deg,${color},transparent)` }} />
                <span style={{ fontFamily: MONO, fontSize: '11px', letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--mute)' }}>{VERB[m.role]}</span>
              </div>
              <p style={{ margin: '20px 0 0', fontSize: '15.5px', lineHeight: '1.65', color: 'var(--ink3)', textWrap: 'pretty' }}>{m.desc}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '20px' }}>
                {m.tags.map((t) => (
                  <span key={t} style={{ padding: '4px 10px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', fontFamily: MONO, fontSize: '11px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{t}</span>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', marginTop: 'auto', paddingTop: '28px', fontFamily: MONO, fontSize: '12px' }}>
                <a href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.initial}${m.name} on LinkedIn`} className="h-text-accent" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--ink3)' }}>
                  <span style={{ padding: '1px 5px', border: '1px solid currentColor', borderRadius: '3px', fontSize: '10px', fontWeight: '600' }}>in</span>
                  {m.handle}
                </a>
                {m.blog && <a href={m.blog} target="_blank" rel="noopener noreferrer" aria-label={`${m.initial}${m.name}’s blog, Architecture to Autonomy`} className="h-text-accent" style={{ color: 'var(--ink3)' }}>Architecture to Autonomy blog ↗</a>}
              </div>
            </article>
          );
        })}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 20px', marginTop: '22px', fontFamily: MONO, fontSize: '12px', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--dim)' }}>
        <span style={{ fontSize: '16px', color: 'var(--accent)' }}>↻</span>
        <span style={{ color: 'var(--ink3)' }}>Create → Build → Challenge</span>
        <span>then repeat, every iteration</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: 'clamp(36px,5vw,56px)', fontSize: 'clamp(16px,1.4vw,19px)', lineHeight: '1.65', color: 'var(--mute)', textWrap: 'pretty' }}>
        <p style={{ margin: '0' }}>
          Isvara is built by three people, each bringing a different strength to the table. Iwan brings deep technical expertise and drives the book’s content, Samir is the architect and builder behind the entire platform, from its design and development to its AI capabilities and user experience, while Vincent challenges assumptions, tests features, and helps ensure everything works as intended.
        </p>
        <p style={{ margin: '0' }}>
          Even the name has a story behind it -{' '}
          {TEAM.map((m, i) => (
            <span key={m.idx}>
              <span style={{ color: 'var(--accent)' }}>{m.initial}</span>{m.name}{i < TEAM.length - 1 ? ', ' : '.'}
            </span>
          ))}{' '}
          The{' '}
          {TEAM.map((m, i) => (
            <span key={m.idx}>
              <span style={{ color: 'var(--accent)' }}>{m.initial}</span>{i < TEAM.length - 2 ? ', ' : i === TEAM.length - 2 ? ', and ' : ''}
            </span>
          ))}{' '}
          in <b style={{ color: 'var(--ink)', fontWeight: '600' }}><span style={{ color: 'var(--accent)' }}>{TEAM.map((m) => m.initial).join('')}</span>ara</b>.
        </p>
        <p data-privacy style={{ margin: '0' }}>
          This site sets no cookie, and its visitor counter keeps one count for each country and one total, and no address or identifier of a visitor.
        </p>
      </div>
      <WriteToUsSection />
    </main>
  );
}
