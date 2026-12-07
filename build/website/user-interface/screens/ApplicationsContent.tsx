import Link from '@/user-interface/frame/PageLink';
import type { CardsProps } from './ApplicationCards';
import { readWording as wording } from '@/site-logic/wording/server';

// The page /applications (R-SITE-021): one sentence, a drawing, a table that compares the two applications row by row.
// Pure of props, so a test can render it with and without the hosted copy of Your own vCenter.

const INK = 'var(--ink)';
const MUTE = 'var(--mute)';
const LINE = 'rgba(var(--line-rgb),.4)';

function Box({ x, y, w, h, title, sub, strong }: { x: number; y: number; w: number; h: number; title: string; sub?: string; strong?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="10" fill="var(--panel)" stroke={strong ? 'var(--accent)' : LINE} strokeWidth={strong ? 2 : 1.2} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 3 : h / 2 + 5)} textAnchor="middle" fontSize="16" fontWeight={strong ? 600 : 500} fill={INK}>{title}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 16} textAnchor="middle" fontSize="12.5" fill={MUTE}>{sub}</text>}
    </g>
  );
}

function Drawing({ both }: { both: boolean }) {
  const h = both ? 400 : 300;
  return (
    <svg viewBox={`0 0 460 ${h}`} role="img" aria-labelledby="apps-title" style={{ width: '100%', maxWidth: '560px', height: 'auto', display: 'block' }}>
      <title id="apps-title">{both ? wording('applications', 'drawing-title-both') : wording('applications', 'drawing-title-one')}</title>
      <Box x={130} y={8} w={200} h={46} title={wording('applications', 'box-site')} sub={wording('applications', 'box-site-sub')} />
      <rect x="6" y="84" width="448" height={h - 92} rx="16" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="7 5" />
      <text x="22" y="108" fontSize="14" fontWeight="600" fill="var(--accent)">{wording('applications', 'boundary-label')}</text>
      <Box x={22} y={130} w={170} h={72} title={wording('applications', 'name-pcm')} sub={wording('applications', 'box-pcm-sub')} strong />
      <Box x={268} y={118} w={170} h={40} title={wording('applications', 'box-vcops')} />
      <Box x={268} y={174} w={170} h={40} title={wording('applications', 'box-agent')} />
      <path d="M192 156 L268 138 M192 176 L268 194" stroke={LINE} strokeWidth="1.4" fill="none" />
      {both && (
        <>
          <Box x={22} y={256} w={170} h={72} title={wording('applications', 'name-vcenter')} strong />
          <Box x={268} y={264} w={170} h={56} title={wording('applications', 'box-vcenters')} sub={wording('applications', 'box-vcenters-sub')} />
          <path d="M192 292 L268 292" stroke={LINE} strokeWidth="1.4" fill="none" />
        </>
      )}
    </svg>
  );
}

const th: React.CSSProperties = { textAlign: 'left', verticalAlign: 'top' };

export function ApplicationsContent({ pcmDemo, vcenter }: CardsProps) {
  const both = !!vcenter;
  const rows: { label: string; pcm: React.ReactNode; vc: React.ReactNode }[] = [
    {
      label: wording('applications', 'row-what-label'),
      pcm: wording('applications', 'row-what-pcm'),
      vc: wording('applications', 'row-what-vcenter'),
    },
    {
      label: wording('applications', 'row-who-label'),
      pcm: wording('applications', 'row-who-pcm'),
      vc: wording('applications', 'row-who-vcenter'),
    },
    {
      label: wording('applications', 'row-where-label'),
      pcm: wording('applications', 'row-where-pcm'),
      vc: wording('applications', 'row-where-vcenter'),
    },
    {
      label: wording('applications', 'row-reads-label'),
      pcm: wording('applications', 'row-reads-pcm'),
      vc: wording('applications', 'row-reads-vcenter'),
    },
    {
      label: wording('applications', 'row-get-label'),
      pcm: <>{wording('applications', 'row-get-pcm-before')} <Link href="/manual">{wording('applications', 'row-get-pcm-link')}</Link> {wording('applications', 'row-get-pcm-after')}</>,
      vc: vcenter ? <>{wording('applications', 'row-get-vcenter')} <a href={vcenter.source} target="_blank" rel="noopener">{wording('applications', 'row-get-vcenter-link')}</a>{wording('applications', 'row-get-vcenter-end')}</> : null,
    },
    {
      label: wording('applications', 'row-try-label'),
      pcm: pcmDemo ? <a href={pcmDemo} target="_blank" rel="noopener" data-pcm-demo>{wording('applications', 'row-try-link')}</a> : wording('applications', 'row-try-closed'),
      vc: vcenter ? <a href={vcenter.hosted} target="_blank" rel="noopener">{wording('applications', 'row-try-link')}</a> : null,
    },
  ];
  return (
    <>
      <p data-apps-sentence>
        {both
          ? wording('applications', 'sentence-both')
          : wording('applications', 'sentence-one')}
      </p>
      <div data-apps-drawing style={{ margin: '24px 0' }}>
        <Drawing both={both} />
        <p style={{ marginTop: '12px', fontSize: '15px', color: MUTE }}>
          {wording('applications', 'caption')}
          {both && <> {wording('applications', 'caption-both')}</>}
        </p>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table data-apps-table>
          <thead>
            <tr>
              <th style={th} scope="col"><span style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{wording('applications', 'row-heading')}</span></th>
              <th style={th} scope="col">{wording('applications', 'name-pcm')}</th>
              {both && <th style={th} scope="col">{wording('applications', 'name-vcenter')}</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} data-apps-row={r.label}>
                <th style={th} scope="row">{r.label}</th>
                <td>{r.pcm}</td>
                {both && <td>{r.vc}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
