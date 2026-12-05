'use client';

import Link from '@/user-interface/frame/PageLink';
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/user-interface/frame/ThemeProvider';
import { recordVisit } from '@/site-logic/telemetry/visits';
import { track, usageTool } from '@/site-logic/telemetry/usage';
import { useShortcutLabel } from '@/site-logic/common/useShortcutLabel';
import { PATH } from './model';
import { PCM_DEMO_HREF, PCM_DEMO_LABEL } from '@/site-logic/common/pcmDemo';
import { STACK } from './stack';
import { MAIN, MORE, PHONE_DESKTOP, PHONE_SET, footerRows, isOn, type Entry } from './menus';
import type { BuiltLinks } from '@/site-logic/common/builtPages';
import { invitationFor } from '@/site-logic/common/invitations.mjs';
import { DesktopInvitation } from './DesktopInvitation';
import { SigProvider, useSig } from './store';
import { MONO, SANS } from './ui';
import dynamic from 'next/dynamic';
import { useModalFocus } from './useModalFocus';

// The palette is code of its own, fetched when it is opened or when the browser is idle (R-PERF-001).
const Palette = dynamic(() => import('./Palette').then((m) => m.Palette), { ssr: false });

/** The site chrome around every route: header, footer, palette. Rendered
 *  once by app/layout.tsx, so its state persists across screens. Everything that navigates is a
 *  real link (next/link), so crawlers can follow the header and footer. */
export function SignalShell({ children, built }: { children: React.ReactNode; built: BuiltLinks }) {
  return (
    <SigProvider>
      <Shell built={built}>{children}</Shell>
    </SigProvider>
  );
}

/** A page you move to opens at its top. The router usually does this itself, but it skips the
 *  scroll when it judges the new page's first element already in view, and readers saw Next and
 *  Previous open a chapter at its bottom. So every forward move to a new path ends at the top, unless
 *  the URL names a #section (the router and HashResolver take it there). Back and forward keep the
 *  position the router restores, and "Continue reading" still resumes: it scrolls frames later. */
function useTopOnNewPage() {
  const pathname = usePathname();
  const last = useRef(pathname);
  // When the last Back/Forward happened: only one that just changed the path counts.
  const popped = useRef(0);
  useEffect(() => {
    // A click on an in-page #anchor fires popstate too; only a move to another path counts.
    const onPop = () => { if (window.location.pathname !== last.current) popped.current = Date.now(); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useLayoutEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    if (Date.now() - popped.current < 1500) return;
    if (window.location.hash) return;
    window.scrollTo(0, 0);
  }, [pathname]);
}

/** Tool usage (site-logic/telemetry/usage.ts): a tracked page counts an open, and the first time a control in its
 *  <main> is used (a button, input, slider, the canvas), one use for that visit. Counts only. */
function useToolUsage() {
  const pathname = usePathname();
  useEffect(() => {
    const tool = usageTool(pathname);
    if (!tool) return;
    track(tool, 'open');
    let used = false;
    const onUse = (e: Event) => {
      const el = e.target instanceof Element ? e.target : null;
      if (used || !el?.closest('main') || !el.closest('button,input,select,textarea,[role=slider],[role=switch],[role=tab],[tabindex]')) return;
      used = true;
      track(tool, 'use');
    };
    document.addEventListener('click', onUse, true);
    document.addEventListener('input', onUse, true);
    return () => {
      document.removeEventListener('click', onUse, true);
      document.removeEventListener('input', onUse, true);
    };
  }, [pathname]);
}

function Shell({ children, built }: { children: React.ReactNode; built: BuiltLinks }) {
  const { S, page } = useSig();
  const invitation = invitationFor(usePathname());
  useTopOnNewPage();
  useToolUsage();
  // The palette's code is fetched once the page is quiet, so that opening it is not a wait (it is not in the first load, R-PERF-001).
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
    const load = () => { void import('./Palette'); };
    if (w.requestIdleCallback) w.requestIdleCallback(load, { timeout: 4000 }); else window.setTimeout(load, 2000);
  }, []);
  return (
    <>
      <Header />
      {invitation ? (
        // A page built for the desktop: below 768 pixels the visitor sees the invitation alone, and the page's own layout is hidden, never squeezed down (R-SITE-008).
        <>
          <DesktopInvitation key={invitation.path} name={invitation.name} what={invitation.what} shot={invitation.shot} path={invitation.path} whatsNew={built.whatsNew} />
          <div className="desktop-only">{children}</div>
        </>
      ) : children}
      {/* Fleet Console fills the screen under the header; a footer below it would let the page scroll. */}
      {page !== 'fleet' && <Footer built={built} />}
      {S.palette && <Palette />}
      {S.stack && <Stack />}
    </>
  );
}

const Mark = ({ size }: { size: number }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ display: 'block', flex: 'none', fill: 'none' }} aria-hidden="true">
    <path d="M26.67,73.33 A33,33 0 1 1 73.33,73.33" strokeWidth="7.5" strokeLinecap="round" style={{ stroke: 'var(--accent)' }} />
    <circle cx="73.33" cy="73.33" r="4.4" style={{ fill: 'var(--accent)' }} />
    <circle cx="50" cy="50" r="8.5" style={{ fill: 'var(--accent)' }} />
  </svg>
);

// The entries are in menus.ts. A sub-page lights its parent entry: a tool or the health check lights Tools, a chapter lights Read, and so on.

const menuLink: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', padding: '16px 0', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.08)', background: 'none', fontSize: '20px', fontWeight: '500', textAlign: 'left' };
const arrow: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' };

function PhoneLink({ e, pathname }: { e: Entry; pathname: string | null }) {
  return (
    <Link href={e.href} aria-current={isOn(e, pathname) ? 'page' : undefined} data-write-link={e.label === 'Write to us' ? true : undefined} className="sig-btn" style={menuLink}>
      {e.label}
      <span style={arrow}>→</span>
    </Link>
  );
}

function Header() {
  const { S, set, openPalette } = useSig();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const sc = useShortcutLabel();
  const [visits, setVisits] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    recordVisit().then((c) => { if (live && Number.isFinite(c)) setVisits(c); });
    return () => { live = false; };
  }, []);

  const dark = theme !== 'light';
  const themeIcon = dark ? '☀' : '☾';
  const themeLabel = dark ? 'Switch to light theme' : 'Switch to dark theme';
  const toggleTheme = () => setTheme(dark ? 'light' : 'dark');
  const toggleMenu = () => set((s) => ({ menu: !s.menu }));
  const nav = MAIN.map((e) => ({ label: e.label, href: e.href, active: isOn(e, pathname), inactive: !isOn(e, pathname) }));
  const visitsPill = (pad: string) => (
    <span title="Total visits to Isvara" className="sig-hide-phone" style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', height: '40px', padding: pad, boxSizing: 'border-box', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '7px', fontFamily: MONO, fontSize: '12px', whiteSpace: 'nowrap', flex: 'none' }}>
      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--accent)', animation: 'isv-pulse 2.4s infinite' }} />
      <b style={{ fontWeight: '600', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>{visits == null ? '·' : visits.toLocaleString('en-GB')}</b>
      <span style={{ color: 'var(--mute)' }}>visits</span>
    </span>
  );
  const themeBtn = (
    <button type="button" onClick={toggleTheme} title={themeLabel} aria-label={themeLabel} className="h-line32" style={{ width: '40px', height: '40px', flex: 'none', display: 'grid', placeItems: 'center', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '7px', background: 'none', fontSize: '16px', lineHeight: '1' }}>
      {themeIcon}
    </button>
  );

  return (
    <header style={{ position: 'sticky', top: '0', zIndex: '30', background: 'rgba(var(--bg-rgb),.84)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(16px,3vw,40px)', maxWidth: '1360px', margin: '0 auto', padding: '14px clamp(18px,4vw,56px)' }}>
        <Link href={PATH.home} className="sig-btn" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0', border: '0', background: 'none' }}>
          <Mark size={28} />
          <span style={{ fontSize: '21px', fontWeight: '600', letterSpacing: '-.02em' }}>Isvara</span>
        </Link>
        <div className="sig-hdr-wide" style={{ display: 'contents' }}>
          <nav style={{ display: 'flex', gap: '4px', flex: '1' }}>
            {nav.map((n) => (
              <Fragment key={n.label}>
                {n.active && (
                  <Link href={n.href} aria-current="page" className="sig-btn" style={{ padding: '8px 10px', border: '0', borderRadius: '6px', background: 'rgba(var(--line-rgb),.08)', fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink)', whiteSpace: 'nowrap' }}>
                    {n.label}
                  </Link>
                )}
                {n.inactive && (
                  <Link href={n.href} className="sig-btn h-nav" style={{ padding: '8px 10px', border: '0', borderRadius: '6px', background: 'none', fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)', whiteSpace: 'nowrap' }}>
                    {n.label}
                  </Link>
                )}
              </Fragment>
            ))}
          </nav>
          <button type="button" onClick={openPalette} className="h-line28" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 10px 8px 14px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '7px', background: 'var(--panel)', fontFamily: MONO, fontSize: '12.5px', color: 'var(--mute)', textAlign: 'left' }}>
            <span style={{ flex: '1' }}>Search</span>
            <span style={{ padding: '2px 6px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '4px', fontSize: '11px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{sc('K')}</span>
          </button>
          {themeBtn}
          {visitsPill('0 12px')}
        </div>
        <div className="sig-hdr-narrow" style={{ display: 'contents' }}>
          <span style={{ flex: '1' }} />
          <button type="button" onClick={openPalette} style={{ padding: '10px 14px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '7px', background: 'none', fontFamily: MONO, fontSize: '12px' }}>
            SEARCH
          </button>
          {themeBtn}
          <button type="button" onClick={toggleMenu} aria-expanded={S.menu} style={{ padding: '10px 14px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '7px', background: 'none', fontFamily: MONO, fontSize: '12px' }}>
            {S.menu ? 'CLOSE' : 'MENU'}
          </button>
          {visitsPill('0 10px')}
        </div>
      </div>
      {S.menu && (
        <nav className="sig-hdr-narrow" aria-label="Menu" style={{ display: 'flex', flexDirection: 'column', padding: '8px clamp(18px,4vw,56px) 20px', borderTop: '1px solid rgba(var(--line-rgb),.08)' }}>
          <div className="m-tab" style={{ display: 'flex', flexDirection: 'column' }}>
            {nav.map((n) => (
              <Link key={n.label} href={n.href} aria-current={n.active ? 'page' : undefined} className="sig-btn" style={menuLink}>
                {n.label}
                <span style={arrow}>→</span>
              </Link>
            ))}
            {MORE.map((e) => (
              <Link key={e.label} href={e.href} className="sig-btn" data-write-link={e.label === 'Write to us' ? true : undefined} style={menuLink}>
                {e.label}
                <span style={arrow}>→</span>
              </Link>
            ))}
            {PCM_DEMO_HREF && (
              <a href={PCM_DEMO_HREF} target="_blank" rel="noopener" className="sig-btn" data-pcm-demo style={menuLink}>
                {PCM_DEMO_LABEL}
                <span style={arrow}>↗</span>
              </a>
            )}
          </div>
          <div className="m-phone" style={{ display: 'flex', flexDirection: 'column' }}>
            {PHONE_SET.map((e) => <PhoneLink key={e.label} e={e} pathname={pathname} />)}
            <span style={{ margin: '22px 0 0', fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' }}>Best on a desktop</span>
            {PHONE_DESKTOP.map((e) => <PhoneLink key={e.label} e={e} pathname={pathname} />)}
          </div>
        </nav>
      )}
    </header>
  );
}

function Footer({ built }: { built: BuiltLinks }) {
  const { set } = useSig();
  const link: React.CSSProperties = { padding: '0', border: '0', background: 'none', font: 'inherit', color: 'var(--ink3)' };
  const [first, second] = footerRows(built);
  const cut = second.findIndex((e) => e.label === 'Downloads');
  const one = (e: Entry) => (
    <Link key={e.label} href={e.href} className="sig-btn h-text-accent" data-write-link={e.label === 'Write to us' ? true : undefined} style={link}>{e.label}</Link>
  );
  return (
    <footer style={{ borderTop: '1px solid rgba(var(--line-rgb),.08)' }}>
      <div className="sig-foot" style={{ maxWidth: '1360px', margin: '0 auto', padding: '28px clamp(18px,4vw,56px)', fontFamily: MONO, fontSize: '12px', color: 'var(--mute2)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: SANS, fontSize: '17px', fontWeight: '600', color: 'var(--ink)' }}>
          <Mark size={20} />
          Isvara
        </span>
        <nav style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px 18px', whiteSpace: 'nowrap' }}>
          {first.map(one)}
          {second.slice(0, cut).map(one)}
          {PCM_DEMO_HREF && (
            <a href={PCM_DEMO_HREF} target="_blank" rel="noopener" className="sig-btn h-text-accent" data-pcm-demo style={link}>{PCM_DEMO_LABEL}</a>
          )}
          {second.slice(cut).map(one)}
          <button type="button" onClick={() => set({ stack: true })} className="h-text-accent" style={link}>Powered by</button>
        </nav>
        <span className="sig-foot-copy">© 2026 Isvara</span>
      </div>
    </footer>
  );
}

function Stack() {
  const { set } = useSig();
  const closeRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  useModalFocus(boxRef);
  useEffect(() => { closeRef.current?.focus(); }, []);
  const close = () => set({ stack: false });
  return (
    <div onClick={close} style={{ position: 'fixed', inset: '0', zIndex: 60, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: 'min(10vh,96px) 16px 16px', background: 'rgba(6,7,9,.66)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}>
      <div ref={boxRef} role="dialog" aria-modal="true" aria-labelledby="sig-stack-title" onClick={(e) => e.stopPropagation()} style={{ width: 'min(760px,100%)', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '18px', background: 'var(--panel2)', boxShadow: '0 40px 100px rgba(var(--shadow-rgb),calc(.6 * var(--shadow-k)))', overflow: 'hidden', animation: 'isv-rise .2s ease both' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', padding: '26px 26px 22px', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
          <div style={{ flex: '1', minWidth: '0' }}>
            <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>Powered by</div>
            <h2 id="sig-stack-title" style={{ margin: '12px 0 0', fontSize: 'clamp(26px,3vw,34px)', fontWeight: 500, letterSpacing: '-.03em', lineHeight: 1.05 }}>The stack behind Isvara.</h2>
            <p style={{ margin: '10px 0 0', maxWidth: '560px', fontSize: '15.5px', lineHeight: 1.6, color: 'var(--mute)' }}>A thin, modern stack: the platform, the model, live search, and the pipeline that keeps it current.</p>
          </div>
          <button ref={closeRef} type="button" onClick={close} aria-label="Close" className="h-line32" style={{ width: '36px', height: '36px', flex: 'none', display: 'grid', placeItems: 'center', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '8px', background: 'none', fontSize: '15px', lineHeight: 1 }}>✕</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: '10px', padding: '20px 22px 22px' }}>
          {STACK.map((s) => (
            <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" className="h-tint-border60" style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '12px', background: 'var(--panel)', color: 'var(--ink)' }}>
              <span style={{ width: '44px', height: '44px', flex: 'none', display: 'grid', placeItems: 'center', overflow: 'hidden', border: '1px solid rgba(var(--line-rgb),.1)', borderRadius: '10px', background: 'var(--bg)', color: 'var(--ink)' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {s.img ? <img src={s.img} alt="" width={44} height={44} style={{ display: 'block', objectFit: 'cover' }} /> : s.mark}
              </span>
              <span style={{ minWidth: '0' }}>
                <span style={{ display: 'block', fontSize: '16px', fontWeight: 600, letterSpacing: '-.01em' }}>{s.name}</span>
                <span style={{ display: 'block', marginTop: '3px', fontSize: '13.5px', lineHeight: 1.45, color: 'var(--mute)' }}>{s.desc}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
