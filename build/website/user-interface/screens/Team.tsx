'use client';

import { Fragment } from 'react';
import { TEAM, type Member } from '@/site-logic/common/team';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { MONO } from '../frame/ui';
import { WriteToUsSection } from '../learn/WriteToUsSection';

// The team, drawn as the design's full page. People and copy come from the site's Team modal, so
// the two cannot drift; only the role hues are re-mapped onto this design's palette.
const HUE: Record<Member['role'], string> = { Creator: 'var(--yellow)', Builder: 'var(--accent)', Challenger: 'var(--red)' };
const BRAND_START = 'ISV';
const BRAND_END = 'ara';
const IN_BADGE = 'in';
const NAME_SEPARATOR = ', ';
const LAST_SEPARATOR = ', and ';
/** A wording entry read with each {name} filled as [name], then swapped for a piece of the page. */
const rich = (text: string, parts: Record<string, React.ReactNode>) =>
  text.split(/(\[\w+\])/).map((p, i) => <Fragment key={i}>{parts[p.slice(1, -1)] ?? p}</Fragment>);

export function Team() {
  const wording = useWording();
  const role: Record<Member['role'], string> = { Creator: wording('team', 'role-creator'), Builder: wording('team', 'role-builder'), Challenger: wording('team', 'role-challenger') };
  const verb: Record<Member['role'], string> = { Creator: wording('team', 'verb-creator'), Builder: wording('team', 'verb-builder'), Challenger: wording('team', 'verb-challenger') };
  const member: Record<string, { desc: string; tags: string }> = {
    iwan: { desc: wording('team', 'member-iwan-desc'), tags: wording('team', 'member-iwan-tags') },
    samir: { desc: wording('team', 'member-samir-desc'), tags: wording('team', 'member-samir-tags') },
    vincent: { desc: wording('team', 'member-vincent-desc'), tags: wording('team', 'member-vincent-tags') },
  };
  const accent = (t: string) => <span style={{ color: 'var(--accent)' }}>{t}</span>;
  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(40px,6vw,88px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: MONO, fontSize: '12px', letterSpacing: '.24em', textTransform: 'uppercase' }}>
        <span style={{ width: '26px', height: '1px', background: 'var(--accent)' }} />
        <span style={{ color: 'var(--accent)', fontWeight: '600' }}>{BRAND_START}</span>
        <span style={{ marginLeft: '-8px', color: 'var(--dim)' }}>{BRAND_END}</span>
      </div>
      <h1 style={{ margin: '20px 0 0', fontSize: 'clamp(46px,6.5vw,92px)', fontWeight: '500', letterSpacing: '-.045em', lineHeight: '.95' }}>{wording('team', 'title')}</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: '1px', marginTop: 'clamp(40px,6vw,72px)', borderRadius: '18px', overflow: 'hidden', background: 'rgba(var(--line-rgb),.1)', border: '1px solid rgba(var(--line-rgb),.1)' }}>
        {TEAM.map((m, i) => {
          const color = HUE[m.role];
          const last = i === TEAM.length - 1;
          const who = `${m.initial}${m.name}`;
          const person = who.toLowerCase();
          return (
            <article key={m.idx} style={{ position: 'relative', display: 'flex', flexDirection: 'column', minHeight: '540px', padding: 'clamp(24px,3vw,36px)', background: 'var(--panel)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', fontFamily: MONO, fontSize: '12px' }}>
                <span style={{ display: 'flex', gap: '10px' }}>
                  <span style={{ color: 'var(--accent)', fontWeight: '600' }}>{m.idx}</span>
                  <span style={{ letterSpacing: '.2em', textTransform: 'uppercase', color }}>{role[m.role]}</span>
                </span>
                <span style={{ color: 'var(--dim)' }}>{last ? wording('team', 'back-to-first') : wording('team', 'next-card')}</span>
              </div>
              {/* The name, and on its right the photo: round, ringed in the role's hue, a link to LinkedIn.
                  Sized so the widest name (Vincent) and the photo share a row down to a three-column 1024px. */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: 'clamp(24px,4vw,48px)' }}>
                <h2 style={{ display: 'flex', alignItems: 'baseline', minWidth: 0, margin: '0', fontSize: 'inherit', fontWeight: 'inherit', lineHeight: '.8' }}>
                  <span style={{ fontSize: 'clamp(104px,11.5vw,176px)', fontWeight: '600', letterSpacing: '-.06em', color: 'var(--accent)' }}>{m.initial}</span>
                  <span style={{ fontSize: 'clamp(36px,3.8vw,56px)', fontWeight: '500', letterSpacing: '-.04em', color: 'var(--ink)' }}>{m.name}</span>
                </h2>
                <a href={m.linkedin} target="_blank" rel="noopener noreferrer" title={wording('team', 'photo-label', { name: who })} className="h-lift2" style={{ flex: 'none', display: 'block', borderRadius: '50%', transition: 'transform .15s' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a small fixed-size square, already sized for its slot */}
                  <img src={m.photo} alt={wording('team', 'photo-label', { name: who })} width={104} height={104} loading="lazy" decoding="async"
                    style={{ display: 'block', width: 'clamp(64px,6.6vw,104px)', height: 'clamp(64px,6.6vw,104px)', borderRadius: '50%', objectFit: 'cover', boxShadow: `0 0 0 3px var(--panel), 0 0 0 5px ${color}` }} />
                </a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '22px' }}>
                <span style={{ height: '2px', flex: '1', background: `linear-gradient(90deg,${color},transparent)` }} />
                <span style={{ fontFamily: MONO, fontSize: '11px', letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--mute)' }}>{verb[m.role]}</span>
              </div>
              <p style={{ margin: '20px 0 0', fontSize: '15.5px', lineHeight: '1.65', color: 'var(--ink3)', textWrap: 'pretty' }}>{member[person].desc}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '20px' }}>
                {member[person].tags.split('\n').map((t) => (
                  <span key={t} style={{ padding: '4px 10px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', fontFamily: MONO, fontSize: '11px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{t}</span>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', marginTop: 'auto', paddingTop: '28px', fontFamily: MONO, fontSize: '12px' }}>
                <a href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={wording('team', 'photo-label', { name: who })} className="h-text-accent" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--ink3)' }}>
                  <span style={{ padding: '1px 5px', border: '1px solid currentColor', borderRadius: '3px', fontSize: '10px', fontWeight: '600' }}>{IN_BADGE}</span>
                  {m.handle}
                </a>
                {m.blog && <a href={m.blog} target="_blank" rel="noopener noreferrer" aria-label={wording('team', 'blog-label', { name: who })} className="h-text-accent" style={{ color: 'var(--ink3)' }}>{wording('team', 'blog-link')}</a>}
              </div>
            </article>
          );
        })}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 20px', marginTop: '22px', fontFamily: MONO, fontSize: '12px', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--dim)' }}>
        <span style={{ fontSize: '16px', color: 'var(--accent)' }}>↻</span>
        <span style={{ color: 'var(--ink3)' }}>{wording('team', 'loop')}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: 'clamp(36px,5vw,56px)', fontSize: 'clamp(16px,1.4vw,19px)', lineHeight: '1.65', color: 'var(--mute)', textWrap: 'pretty' }}>
        <p style={{ margin: '0' }}>{wording('team', 'who')}</p>
        <p style={{ margin: '0' }}>
          {rich(wording('team', 'name-from-team', { names: '[names]' }), {
            names: TEAM.map((m, i) => (
              <span key={m.idx}>{accent(m.initial)}{m.name}{i < TEAM.length - 1 ? NAME_SEPARATOR : ''}</span>
            )),
          })}{' '}
          {rich(wording('team', 'name-from-letters', { letters: '[letters]', name: '[name]' }), {
            letters: TEAM.map((m, i) => (
              <span key={m.idx}>{accent(m.initial)}{i < TEAM.length - 2 ? NAME_SEPARATOR : i === TEAM.length - 2 ? LAST_SEPARATOR : ''}</span>
            )),
            name: <b style={{ color: 'var(--ink)', fontWeight: '600' }}>{accent(TEAM.map((m) => m.initial).join(''))}{BRAND_END}</b>,
          })}
        </p>
        <p data-privacy style={{ margin: '0' }}>{wording('team', 'privacy')}</p>
      </div>
      <WriteToUsSection />
    </main>
  );
}
