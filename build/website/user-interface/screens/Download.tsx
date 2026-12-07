'use client';

import { useEffect } from 'react';
import books from '@/book/books.json';
import { PACK_HREF, PACK_NAME } from '@/site-logic/common/downloads';
import type { LiveDownloads } from '@/site-logic/common/downloads-live';
import { readTime } from '../frame/model';
import { useSig } from '../frame/store';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { MONO } from '../frame/ui';

// Everything the site gives away, read from the files in the media store by site-logic/common/downloads-live.ts: every size,
// date, page count and file count is the file's own. Every folder's list is rendered (the inactive ones hidden), so every
// link is in the HTML, and the old page's folder anchors (/download#books, #tools, #diagrams, #reports) still open their tab.
const ORDER = ['books', 'reports', 'tools', 'diagrams'];
const COLOR: Record<string, string> = {
  books: 'var(--accent-fill)',
  reports: 'color-mix(in oklch, var(--accent-fill) 62%, var(--bg))',
  tools: 'color-mix(in oklch, var(--accent-fill) 38%, var(--bg))',
  diagrams: 'color-mix(in oklch, var(--accent-fill) 20%, var(--bg))',
};
const words = Object.fromEntries((books as { id: string; words: number }[]).map((b) => [b.id, b.words]));
const fmtSize = (b: number) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB');
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const SR_ONLY = { position: 'absolute', width: '1px', height: '1px', margin: '-1px', padding: '0', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: '0' } as const;

export function Download({ data }: { data: LiveDownloads }) {
  const { S, set } = useSig();
  const wording = useWording();
  const count = (n: number) => (n === 1 ? wording('download', 'count-one', { n }) : wording('download', 'count-many', { n }));
  const groups = ORDER.map((id) => data.groups.find((g) => g.id === id)).filter((g) => !!g).map((g) => {
    const rows = g!.rows.map((r) => ({ ...r, words: g!.id === 'books' ? words[r.slug] : undefined }));
    return { ...g!, color: COLOR[g!.id], rows, bytes: rows.reduce((a, r) => a + r.bytes, 0) };
  });
  const total = groups.reduce((a, g) => a + g.bytes, 0);
  const updated = groups.flatMap((g) => g.rows.map((r) => r.date)).filter(Boolean).sort().pop() ?? '';
  const metaOf = (x: { words?: number; pages?: number; kind: string }) => {
    if (!x.words) return '';
    const w = x.words.toLocaleString('en-GB');
    const time = readTime(x.words);
    return x.pages ? wording('download', 'book-meta', { words: w, pages: x.pages, time }) : wording('download', 'book-meta-no-pages', { words: w, time });
  };
  const cur = groups.find((g) => g.id === S.dlTab) ?? groups[0];
  const [sizeNum, sizeUnit] = data.packSize.split(' ');

  // A folder anchor in the URL picks that tab and brings the list into view.
  useEffect(() => {
    const pick = () => {
      const id = window.location.hash.slice(1);
      if (!ORDER.includes(id)) return;
      set({ dlTab: id });
      requestAnimationFrame(() => document.getElementById('dl-folders')?.scrollIntoView({ block: 'start' }));
    };
    pick();
    window.addEventListener('hashchange', pick);
    return () => window.removeEventListener('hashchange', pick);
  }, [set]);

  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(40px,6vw,88px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <h1 style={SR_ONLY}>{wording('download', 'title')}</h1>
      <div style={{ maxWidth: '560px' }}>
        <div style={{ border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '20px', background: 'linear-gradient(160deg,var(--card-a),var(--card-b))', boxShadow: '0 50px 100px -50px rgba(var(--shadow-rgb),calc(.85 * var(--shadow-k)))', overflow: 'hidden' }}>
          <div style={{ padding: 'clamp(22px,3vw,30px)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
              <span style={{ color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{PACK_NAME}</span>
              {updated && <span style={{ whiteSpace: 'nowrap' }}>{wording('download', 'updated', { date: fmtDate(updated) })}</span>}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginTop: '14px' }}>
              <span style={{ fontSize: 'clamp(56px,6vw,80px)', fontWeight: '600', letterSpacing: '-.05em', lineHeight: '.9' }}>
                {sizeNum}<span style={{ fontSize: '.45em', letterSpacing: '-.02em', color: 'var(--mute)' }}> {sizeUnit}</span>
              </span>
              <span style={{ fontFamily: MONO, fontSize: '13px', color: 'var(--mute)', whiteSpace: 'nowrap' }}>{wording('download', 'pack-count', { files: data.packFiles, folders: groups.length })}</span>
            </div>
            <div style={{ display: 'flex', gap: '3px', height: '14px', marginTop: '22px', borderRadius: '5px', overflow: 'hidden' }}>
              {groups.map((g) => (
                <button key={g.id} type="button" onClick={() => set({ dlTab: g.id })} title={wording('download', 'bar-title', { label: g.label, size: fmtSize(g.bytes) })} aria-label={wording('download', 'bar-label', { label: g.label, size: fmtSize(g.bytes) })} style={{ flex: `${Math.max((g.bytes / total) * 100, 0.6).toFixed(2)} 1 0`, minWidth: '6px', padding: '0', border: '0', background: g.color, opacity: g.id === cur.id ? 1 : 0.55, transition: 'opacity .3s' }} />
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: '18px', borderTop: '1px solid rgba(var(--line-rgb),.08)' }}>
              {groups.map((g) => (
                <button key={g.id} type="button" onClick={() => set({ dlTab: g.id })} className="h-row" style={{ display: 'grid', gridTemplateColumns: '14px minmax(0,1fr) auto auto', gap: '12px', alignItems: 'center', padding: '12px 4px', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.07)', background: 'none', textAlign: 'left' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: g.color }} />
                  <span style={{ minWidth: '0' }}>
                    <span style={{ fontSize: '15.5px', fontWeight: '500' }}>{g.label}</span>
                    <span style={{ marginLeft: '8px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{g.folder}/</span>
                  </span>
                  <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)', whiteSpace: 'nowrap' }}>{count(g.rows.length)}</span>
                  <span style={{ minWidth: '62px', textAlign: 'right', fontFamily: MONO, fontSize: '12.5px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{fmtSize(g.bytes)}</span>
                </button>
              ))}
            </div>
            <a href={PACK_HREF} download className="h-fill-dark" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginTop: '22px', padding: '16px', borderRadius: '12px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '16.5px', fontWeight: '600' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ fill: 'none', stroke: 'currentColor' }}>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
              </svg>
              {wording('download', 'download-all')}
            </a>
          </div>
        </div>
      </div>

      <section id="dl-folders" style={{ marginTop: 'clamp(56px,7vw,96px)', scrollMarginTop: '96px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '16px' }}>
          <div>
            <h2 style={{ margin: '0', fontSize: 'clamp(28px,3vw,40px)', fontWeight: '500', letterSpacing: '-.035em' }}>{wording('download', 'archive-heading')}</h2>
          </div>
          <div role="tablist" aria-label={wording('download', 'folder-tabs')} style={{ display: 'flex', gap: '4px', padding: '4px', border: '1px solid rgba(var(--line-rgb),.1)', borderRadius: '10px', background: 'var(--panel)', overflowX: 'auto' }}>
            {groups.map((g) => g.id === cur.id ? (
              <button key={g.id} id={`dl-tab-${g.id}`} type="button" role="tab" aria-selected="true" aria-controls={g.id} onClick={() => set({ dlTab: g.id })} style={{ padding: '9px 14px', border: '0', borderRadius: '7px', background: 'var(--raised)', fontSize: '14px', fontWeight: '500', whiteSpace: 'nowrap' }}>
                {g.label} <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--accent)' }}>{g.rows.length}</span>
              </button>
            ) : (
              <button key={g.id} id={`dl-tab-${g.id}`} type="button" role="tab" aria-selected="false" aria-controls={g.id} onClick={() => set({ dlTab: g.id })} className="h-ink" style={{ padding: '9px 14px', border: '0', borderRadius: '7px', background: 'none', fontSize: '14px', color: 'var(--mute)', whiteSpace: 'nowrap' }}>
                {g.label} <span style={{ fontFamily: MONO, fontSize: '11px' }}>{g.rows.length}</span>
              </button>
            ))}
          </div>
        </div>
        {groups.map((g) => (
          <div key={g.id} id={g.id} role="tabpanel" aria-labelledby={`dl-tab-${g.id}`} hidden={g.id !== cur.id}>
            <div style={{ marginTop: '16px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '16px', background: 'var(--panel)', overflow: 'hidden' }}>
              {g.rows.map((x, i) => (
                <div key={x.href} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 24px', padding: '18px clamp(16px,2.4vw,26px)', borderBottom: '1px solid rgba(var(--line-rgb),.07)', animation: 'isv-rise .3s ease both' }}>
                  <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)', width: '22px' }}>{String(i + 1).padStart(2, '0')}</span>
                  <span style={{ flex: '1 1 260px', minWidth: '0' }}>
                    <span style={{ display: 'block', fontSize: '17px', fontWeight: '500' }}>{x.name}</span>
                    {metaOf(x) && <span style={{ display: 'block', marginTop: '3px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{metaOf(x)}</span>}
                  </span>
                  <span style={{ padding: '3px 9px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', fontFamily: MONO, fontSize: '11px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{x.kind}</span>
                  <span style={{ minWidth: '70px', textAlign: 'right', fontFamily: MONO, fontSize: '12.5px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{x.bytes ? fmtSize(x.bytes) : ''}</span>
                  <span style={{ minWidth: '84px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)', whiteSpace: 'nowrap' }}>{x.date ? fmtDate(x.date) : ''}</span>
                  <a href={x.href} download aria-label={wording('download', 'download-file-label', { name: x.name, folder: g.label })} className="h-accent" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '9px 14px', border: '1px solid rgba(var(--line-rgb),.18)', borderRadius: '8px', fontSize: '13.5px', fontWeight: '500', whiteSpace: 'nowrap' }}>{wording('download', 'download-file')}</a>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
