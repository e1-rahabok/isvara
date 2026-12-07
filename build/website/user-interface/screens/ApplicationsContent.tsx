import Link from '@/user-interface/frame/PageLink';
import type { CardsProps } from './ApplicationCards';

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
      <title id="apps-title">{`isvara.io stands outside the boundary named Your private cloud. Inside it, Private Cloud Manager stands beside VCF Operations and Agent E2${both ? ', and Your own vCenter beside the vCenters it imitates' : ''}.`}</title>
      <Box x={130} y={8} w={200} h={46} title="isvara.io" sub="outside" />
      <rect x="6" y="84" width="448" height={h - 92} rx="16" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="7 5" />
      <text x="22" y="108" fontSize="14" fontWeight="600" fill="var(--accent)">Your private cloud</text>
      <Box x={22} y={130} w={170} h={72} title="Private Cloud Manager" sub="Web application" strong />
      <Box x={268} y={118} w={170} h={40} title="VCF Operations" />
      <Box x={268} y={174} w={170} h={40} title="Agent E2" />
      <path d="M192 156 L268 138 M192 176 L268 194" stroke={LINE} strokeWidth="1.4" fill="none" />
      {both && (
        <>
          <Box x={22} y={256} w={170} h={72} title="Your own vCenter" strong />
          <Box x={268} y={264} w={170} h={56} title="The vCenters" sub="it imitates" />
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
      label: 'What it is',
      pcm: 'Private Cloud Manager: a rebuilt VCF Operations screen for performance and capacity, with Agent E2 explaining each score.',
      vc: 'A rebuilt vCenter screen with an overview of all your vCenters above it.',
    },
    {
      label: 'Who it is for',
      pcm: 'Administrators who run performance and capacity in VCF Operations.',
      vc: 'Administrators who want a vCenter screen they can change to fit their own work.',
    },
    {
      label: 'Where it runs',
      pcm: 'On a Linux virtual machine in your private cloud.',
      vc: 'In a browser, served from a web server in your private cloud.',
    },
    {
      label: 'What it reads',
      pcm: 'VCF Operations, through the VCF vCommunity Adapter.',
      vc: 'Sample data, and files from RVTools, a free program that exports a vSphere inventory to a spreadsheet. You drop them into the browser.',
    },
    {
      label: 'How to get it',
      pcm: <>Take it with the workspace, as <Link href="/manual">the manual</Link> says.</>,
      vc: vcenter ? <>Fork the isvara repository, build it, deploy it and take updates from it. <a href={vcenter.source} target="_blank" rel="noopener">The application&apos;s folder and its read-me file</a>.</> : null,
    },
    {
      label: 'Try it online',
      pcm: pcmDemo ? <a href={pcmDemo} target="_blank" rel="noopener" data-pcm-demo>Try the hosted copy</a> : 'The hosted copy is not open yet.',
      vc: vcenter ? <a href={vcenter.hosted} target="_blank" rel="noopener">Try the hosted copy</a> : null,
    },
  ];
  return (
    <>
      <p data-apps-sentence>
        {both
          ? 'isvara.io has two web applications that are meant to run in your own private cloud: Private Cloud Manager and Your own vCenter. Private Cloud Manager reads the performance data that VMware Cloud Foundation (VCF) collects.'
          : 'isvara.io has a web application that is meant to run in your own private cloud: Private Cloud Manager.'}
      </p>
      <div data-apps-drawing style={{ margin: '24px 0' }}>
        <Drawing both={both} />
        <p style={{ marginTop: '12px', fontSize: '15px', color: MUTE }}>
          isvara.io is outside the boundary. Inside your private cloud, Private Cloud Manager stands beside VCF Operations and Agent E2, which it reads from.
          {both && ' Your own vCenter stands beside the vCenters it imitates.'}
        </p>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table data-apps-table>
          <thead>
            <tr>
              <th style={th} scope="col"><span style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Row</span></th>
              <th style={th} scope="col">Private Cloud Manager</th>
              {both && <th style={th} scope="col">Your own vCenter</th>}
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
