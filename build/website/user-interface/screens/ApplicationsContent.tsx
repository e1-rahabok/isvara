import Link from '@/user-interface/frame/PageLink';
import type { CardsProps } from './ApplicationCards';
import { readWording as wording } from '@/site-logic/wording/server';
import { ApplicationsDrawing } from './ApplicationsDrawing';

// The page /applications (R-SITE-021): one sentence, a drawing, a table that compares the two applications row by row.
// Pure of props, so a test can render it with and without the hosted copy of Your own vCenter.

const MUTE = 'var(--mute)';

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
        <ApplicationsDrawing both={both} pcmDemo={!!pcmDemo} />
        <p style={{ marginTop: '12px', fontSize: '15px', color: MUTE }}>
          {wording('applications', 'caption')}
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
