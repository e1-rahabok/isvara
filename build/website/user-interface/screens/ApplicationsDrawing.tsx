import { readWording as wording } from '@/site-logic/wording/server';

// The drawing of /applications (R-SITE-021): two zones, Private Cloud and Internet. Inside the private cloud the applications, Agent E2,
// the local LLM, VCF Operations, the adapter and the vCenters stand on a bar that names VMware Cloud Foundation. Every word comes from
// wording/applications.md. Two drawings of the same facts: a wide one, and a single column for a phone; a style rule shows one of them.
// Every colour is a variable of the theme.

const INK = 'var(--ink)';
const MUTE = 'var(--mute)';
const LINE = 'rgba(var(--line-rgb),.55)';

type Props = { both: boolean; pcmDemo: boolean };

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill={MUTE} />
      </marker>
    </defs>
  );
}

function Box({ x, y, w, h, title, sub, strong, size = 17, subSize = 14.5 }: { x: number; y: number; w: number; h: number; title: string; sub?: string; strong?: boolean; size?: number; subSize?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="10" fill="var(--panel)" stroke={strong ? 'var(--accent)' : LINE} strokeWidth={strong ? 2.2 : 1.3} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 7 : h / 2)} dominantBaseline="central" textAnchor="middle" fontSize={size} fontWeight={strong ? 600 : 500} fill={INK}>{title}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 15} dominantBaseline="central" textAnchor="middle" fontSize={subSize} fill={MUTE}>{sub}</text>}
    </g>
  );
}

function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  for (const word of text.split(' ')) {
    const last = out[out.length - 1];
    if (last !== undefined && (last + ' ' + word).length <= max) out[out.length - 1] = last + ' ' + word;
    else out.push(word);
  }
  return out;
}

function Label({ x, y, text, anchor = 'middle', max = 17, size = 14 }: { x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end'; max?: number; size?: number }) {
  const lines = wrap(text, max);
  return (
    <text textAnchor={anchor} fontSize={size} fill={MUTE}>
      {lines.map((l, i) => <tspan key={l} x={x} y={y + i * (size + 2)}>{l}</tspan>)}
    </text>
  );
}

function Zone({ x, y, w, h, title, tone }: { x: number; y: number; w: number; h: number; title: string; tone: 'accent' | 'mute' }) {
  const c = tone === 'accent' ? 'var(--accent)' : MUTE;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="18" fill="none" stroke={c} strokeWidth="1.7" strokeDasharray="8 6" />
      <text x={x + 22} y={y + 30} fontSize="17" fontWeight="600" letterSpacing=".04em" fill={c}>{title}</text>
    </g>
  );
}

function Vcf({ x, y, w, h, size = 18, subSize = 14.5 }: { x: number; y: number; w: number; h: number; size?: number; subSize?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="10" style={{ fill: 'color-mix(in srgb, var(--accent) 14%, var(--panel))' }} stroke="var(--accent)" strokeWidth="1.6" />
      <text x={x + w / 2} y={y + h / 2 - 9} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight="600" fill={INK}>{wording('applications', 'box-vcf')}</text>
      <text x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle" dominantBaseline="central" fontSize={subSize} fill={MUTE}>{wording('applications', 'box-vcf-sub')}</text>
    </g>
  );
}

function Link({ d, dashed, mark }: { d: string; dashed?: boolean; mark: string }) {
  return <path d={d} fill="none" stroke={MUTE} strokeWidth="1.7" strokeDasharray={dashed ? '5 4' : undefined} markerEnd={`url(#${mark})`} />;
}

function Title({ both, id }: { both: boolean; id: string }) {
  return <title id={id}>{both ? wording('applications', 'drawing-title-both') : wording('applications', 'drawing-title-one')}</title>;
}

const SVG_STYLE = { width: '100%', height: 'auto' } as const;

// 1,100 pixels and wider: three columns inside the Private Cloud zone, the Internet zone beside it.
function Wide({ both, pcmDemo }: Props) {
  const m = 'apps-arrow-wide';
  const L = 15;
  return (
    <svg data-apps-wide viewBox="0 0 1220 604" role="img" aria-labelledby="apps-title-wide" focusable="false" style={SVG_STYLE}>
      <Title both={both} id="apps-title-wide" />
      <Defs id={m} />
      <Zone x={8} y={8} w={936} h={588} title={wording('applications', 'zone-private')} tone="accent" />
      <Zone x={966} y={8} w={246} h={476} title={wording('applications', 'zone-internet')} tone="mute" />
      <Link mark={m} d="M238 132 H370" />
      <Label x={304} y={120} text={wording('applications', 'link-http')} size={L} />
      <Link mark={m} d="M582 132 H714" />
      <Label x={648} y={104} text={wording('applications', 'link-llm')} max={17} size={L} />
      <Link mark={m} d="M133 176 V274 H370" />
      <Label x={252} y={264} text={wording('applications', 'link-suite')} size={L} />
      <Link mark={m} d="M716 274 H584" />
      <Label x={650} y={240} text={wording('applications', 'link-publish')} max={12} size={L} />
      <Link mark={m} d="M821 318 V374" />
      <Label x={832} y={352} text={wording('applications', 'link-reads')} anchor="start" size={L} />
      {both && <Link mark={m} d="M238 420 H714" dashed />}
      {both && <Label x={476} y={410} text={wording('applications', 'link-imitates')} size={L} />}
      {pcmDemo && <Link mark={m} d="M1089 318 V374" />}
      {pcmDemo && <Label x={1079} y={340} text={wording('applications', 'link-secret')} anchor="end" max={13} size={L} />}
      <Box x={28} y={88} w={210} h={88} title={wording('applications', 'name-pcm')} sub={wording('applications', 'box-pcm-sub')} strong size={17} />
      <Box x={372} y={88} w={210} h={88} title={wording('applications', 'box-agent')} sub={wording('applications', 'box-agent-sub')} />
      <Box x={716} y={88} w={210} h={88} title={wording('applications', 'box-llm')} sub={wording('applications', 'box-llm-sub')} />
      <Box x={372} y={230} w={210} h={88} title={wording('applications', 'box-vcops')} />
      <Box x={716} y={230} w={210} h={88} title={wording('applications', 'box-adapter')} sub={wording('applications', 'box-adapter-sub')} size={16.5} />
      <Box x={716} y={376} w={210} h={88} title={wording('applications', 'box-vcenters')} />
      {both && <Box x={28} y={376} w={210} h={88} title={wording('applications', 'name-vcenter')} sub={wording('applications', 'box-vcenter-sub')} strong />}
      <Vcf x={28} y={510} w={898} h={70} />
      <Box x={984} y={88} w={210} h={88} title={wording('applications', 'box-site')} sub={wording('applications', 'box-site-sub')} />
      {pcmDemo && <Box x={984} y={230} w={210} h={88} title={wording('applications', 'box-pcm-demo')} sub={wording('applications', 'box-pcm-demo-sub')} />}
      {pcmDemo && <Box x={984} y={376} w={210} h={88} title={wording('applications', 'box-agent')} sub={wording('applications', 'box-agent-public-sub')} />}
    </svg>
  );
}

// 640 to 1,099 pixels: two columns, the zones one above the other.
function Medium({ both, pcmDemo }: Props) {
  const m = 'apps-arrow-medium';
  const L = 14.5;
  const BH = 64;
  const c1 = 24;
  const c2 = 386;
  const BW = 290;
  const r = (i: number) => 70 + i * 118;
  const rows = both ? 4 : 3;
  const vcfY = r(rows - 1) + BH + 40;
  const privEnd = vcfY + 70 + 22;
  const netY = privEnd + 24;
  const nY = (i: number) => netY + 52 + i * 118;
  const netEnd = nY(pcmDemo ? 1 : 0) + BH + 22;
  return (
    <svg data-apps-medium viewBox={`0 0 700 ${netEnd + 6}`} role="img" aria-labelledby="apps-title-medium" focusable="false" style={{ ...SVG_STYLE, maxWidth: '780px', margin: '0 auto' }}>
      <Title both={both} id="apps-title-medium" />
      <Defs id={m} />
      <Zone x={6} y={6} w={688} h={privEnd - 6} title={wording('applications', 'zone-private')} tone="accent" />
      <Link mark={m} d={`M${c1 + BW + 2} ${r(0) + 32} H${c2 - 2}`} />
      <Label x={(c1 + BW + c2) / 2} y={r(0) + 22} text={wording('applications', 'link-http')} size={L} />
      <Link mark={m} d={`M169 ${r(0) + BH + 2} V${r(1) - 2}`} />
      <Label x={181} y={r(0) + BH + 30} text={wording('applications', 'link-suite')} anchor="start" max={24} size={L} />
      <Link mark={m} d={`M531 ${r(0) + BH + 2} V${r(1) - 2}`} />
      <Label x={543} y={r(0) + BH + 30} text={wording('applications', 'link-llm')} anchor="start" max={17} size={L} />
      <Link mark={m} d={`M169 ${r(2) - 2} V${r(1) + BH + 2}`} />
      <Label x={181} y={r(1) + BH + 30} text={wording('applications', 'link-publish')} anchor="start" max={24} size={L} />
      <Link mark={m} d={`M${c1 + BW + 2} ${r(2) + 32} H${c2 - 2}`} />
      <Label x={(c1 + BW + c2) / 2} y={r(2) + 22} text={wording('applications', 'link-reads')} size={L} />
      {both && <Link mark={m} d={`M531 ${r(3) - 2} V${r(2) + BH + 2}`} dashed />}
      {both && <Label x={543} y={r(2) + BH + 30} text={wording('applications', 'link-imitates')} anchor="start" size={L} />}
      <Box x={c1} y={r(0)} w={BW} h={BH} title={wording('applications', 'name-pcm')} sub={wording('applications', 'box-pcm-sub')} strong />
      <Box x={c2} y={r(0)} w={BW} h={BH} title={wording('applications', 'box-agent')} sub={wording('applications', 'box-agent-sub')} />
      <Box x={c1} y={r(1)} w={BW} h={BH} title={wording('applications', 'box-vcops')} />
      <Box x={c2} y={r(1)} w={BW} h={BH} title={wording('applications', 'box-llm')} sub={wording('applications', 'box-llm-sub')} />
      <Box x={c1} y={r(2)} w={BW} h={BH} title={wording('applications', 'box-adapter')} sub={wording('applications', 'box-adapter-sub')} />
      <Box x={c2} y={r(2)} w={BW} h={BH} title={wording('applications', 'box-vcenters')} />
      {both && <Box x={c2} y={r(3)} w={BW} h={BH} title={wording('applications', 'name-vcenter')} sub={wording('applications', 'box-vcenter-sub')} strong />}
      <Vcf x={c1} y={vcfY} w={c2 + BW - c1} h={70} />
      <Zone x={6} y={netY} w={688} h={netEnd - netY} title={wording('applications', 'zone-internet')} tone="mute" />
      <Box x={c1} y={nY(0)} w={BW} h={BH} title={wording('applications', 'box-site')} sub={wording('applications', 'box-site-sub')} />
      {pcmDemo && <Box x={c2} y={nY(0)} w={BW} h={BH} title={wording('applications', 'box-pcm-demo')} sub={wording('applications', 'box-pcm-demo-sub')} />}
      {pcmDemo && <Box x={c2} y={nY(1)} w={BW} h={BH} title={wording('applications', 'box-agent')} sub={wording('applications', 'box-agent-public-sub')} />}
      {pcmDemo && <Link mark={m} d={`M531 ${nY(0) + BH + 2} V${nY(1) - 2}`} />}
      {pcmDemo && <Label x={543} y={nY(0) + BH + 30} text={wording('applications', 'link-secret')} anchor="start" max={24} size={L} />}
    </svg>
  );
}

// Under 640 pixels: one column, the chain read from the top: the local LLM, Agent E2, PCM, VCF Operations, the adapter, the vCenters, Your own vCenter.
function Narrow({ both, pcmDemo }: Props) {
  const m = 'apps-arrow-narrow';
  const L = 13.5;
  const X = 44;
  const BW = 252;
  const BH = 60;
  const STEP = 108;
  const top = 64;
  const items: { title: string; sub?: string; strong?: boolean }[] = [
    { title: wording('applications', 'box-llm'), sub: wording('applications', 'box-llm-sub') },
    { title: wording('applications', 'box-agent'), sub: wording('applications', 'box-agent-sub') },
    { title: wording('applications', 'name-pcm'), sub: wording('applications', 'box-pcm-sub'), strong: true },
    { title: wording('applications', 'box-vcops') },
    { title: wording('applications', 'box-adapter'), sub: wording('applications', 'box-adapter-sub') },
    { title: wording('applications', 'box-vcenters') },
  ];
  if (both) items.push({ title: wording('applications', 'name-vcenter'), sub: wording('applications', 'box-vcenter-sub'), strong: true });
  const links: { text: string; up: boolean; dashed?: boolean }[] = [
    { text: wording('applications', 'link-llm'), up: true },
    { text: wording('applications', 'link-http'), up: true },
    { text: wording('applications', 'link-suite'), up: false },
    { text: wording('applications', 'link-publish'), up: true },
    { text: wording('applications', 'link-reads'), up: false },
    { text: wording('applications', 'link-imitates'), up: true, dashed: true },
  ];
  const yOf = (i: number) => top + i * STEP;
  const vcfY = yOf(items.length - 1) + BH + 36;
  const privEnd = vcfY + 70 + 20;
  const netY = privEnd + 24;
  const nY = (i: number) => netY + 52 + i * STEP;
  const netEnd = nY(pcmDemo ? 2 : 0) + BH + 22;
  return (
    <svg data-apps-narrow viewBox={`0 0 340 ${netEnd + 6}`} role="img" aria-labelledby="apps-title-narrow" focusable="false" style={{ ...SVG_STYLE, maxWidth: '520px', margin: '0 auto' }}>
      <Title both={both} id="apps-title-narrow" />
      <Defs id={m} />
      <Zone x={6} y={6} w={328} h={privEnd - 6} title={wording('applications', 'zone-private')} tone="accent" />
      {items.map((it, i) => <Box key={it.title} x={X} y={yOf(i)} w={BW} h={BH} title={it.title} sub={it.sub} strong={it.strong} size={16} subSize={13.5} />)}
      {links.slice(0, items.length - 1).map((l, i) => {
        const y1 = yOf(i) + BH;
        const y2 = yOf(i + 1);
        const d = l.up ? `M170 ${y2 - 1} V${y1 + 1}` : `M170 ${y1 + 1} V${y2 - 1}`;
        return (
          <g key={l.text}>
            <Link mark={m} d={d} dashed={l.dashed} />
            <Label x={182} y={y1 + 28} text={l.text} anchor="start" max={22} size={L} />
          </g>
        );
      })}
      <Vcf x={X - 24} y={vcfY} w={BW + 48} h={70} size={16} subSize={13.5} />
      <Zone x={6} y={netY} w={328} h={netEnd - netY} title={wording('applications', 'zone-internet')} tone="mute" />
      <Box x={X} y={nY(0)} w={BW} h={BH} title={wording('applications', 'box-site')} sub={wording('applications', 'box-site-sub')} size={16} subSize={13.5} />
      {pcmDemo && (
        <>
          <Box x={X} y={nY(1)} w={BW} h={BH} title={wording('applications', 'box-pcm-demo')} sub={wording('applications', 'box-pcm-demo-sub')} size={16} subSize={13.5} />
          <Box x={X} y={nY(2)} w={BW} h={BH} title={wording('applications', 'box-agent')} sub={wording('applications', 'box-agent-public-sub')} size={16} subSize={13.5} />
          <Link mark={m} d={`M170 ${nY(1) + BH + 1} V${nY(2) - 1}`} />
          <Label x={182} y={nY(1) + BH + 28} text={wording('applications', 'link-secret')} anchor="start" max={22} size={L} />
        </>
      )}
    </svg>
  );
}

export function ApplicationsDrawing(props: Props) {
  return (
    <div data-apps-figure>
      <style>{'[data-apps-narrow]{display:block}[data-apps-medium],[data-apps-wide]{display:none}@media (min-width:640px){[data-apps-narrow]{display:none}[data-apps-medium]{display:block}}@media (min-width:1100px){[data-apps-medium]{display:none}[data-apps-wide]{display:block}}'}</style>
      <Wide {...props} />
      <Medium {...props} />
      <Narrow {...props} />
    </div>
  );
}
