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

function Box({ x, y, w, h, title, sub, strong, size = 16 }: { x: number; y: number; w: number; h: number; title: string; sub?: string; strong?: boolean; size?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="10" fill="var(--panel)" stroke={strong ? 'var(--accent)' : LINE} strokeWidth={strong ? 2.2 : 1.3} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 4 : h / 2)} dominantBaseline="central" textAnchor="middle" fontSize={size} fontWeight={strong ? 600 : 500} fill={INK}>{title}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 16} dominantBaseline="central" textAnchor="middle" fontSize={size - 3.5} fill={MUTE}>{sub}</text>}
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

function Label({ x, y, text, anchor = 'middle', max = 17 }: { x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end'; max?: number }) {
  const lines = wrap(text, max);
  return (
    <text textAnchor={anchor} fontSize="12.5" fill={MUTE}>
      {lines.map((l, i) => <tspan key={l} x={x} y={y + i * 15}>{l}</tspan>)}
    </text>
  );
}

function Zone({ x, y, w, h, title, tone }: { x: number; y: number; w: number; h: number; title: string; tone: 'accent' | 'mute' }) {
  const c = tone === 'accent' ? 'var(--accent)' : MUTE;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="18" fill="none" stroke={c} strokeWidth="1.7" strokeDasharray="8 6" />
      <text x={x + 22} y={y + 30} fontSize="15" fontWeight="600" letterSpacing=".04em" fill={c}>{title}</text>
    </g>
  );
}

function Vcf({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="10" style={{ fill: 'color-mix(in srgb, var(--accent) 14%, var(--panel))' }} stroke="var(--accent)" strokeWidth="1.6" />
      <text x={x + w / 2} y={y + h / 2 - 8} textAnchor="middle" dominantBaseline="central" fontSize="17" fontWeight="600" fill={INK}>{wording('applications', 'box-vcf')}</text>
      <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" dominantBaseline="central" fontSize="13" fill={MUTE}>{wording('applications', 'box-vcf-sub')}</text>
    </g>
  );
}

function Wide({ both, pcmDemo }: Props) {
  const mark = 'apps-arrow-wide';
  return (
    <svg data-apps-wide viewBox="0 0 1160 590" role="img" aria-labelledby="apps-title-wide" focusable="false" style={{ width: '100%', height: 'auto' }}>
      <title id="apps-title-wide">{both ? wording('applications', 'drawing-title-both') : wording('applications', 'drawing-title-one')}</title>
      <Defs id={mark} />
      <g>
        <Zone x={8} y={8} w={880} h={574} title={wording('applications', 'zone-private')} tone="accent" />
        <Zone x={910} y={8} w={242} h={466} title={wording('applications', 'zone-internet')} tone="mute" />
        <g>
          <Link mark={mark} d="M228 130 H348" />
          <Label x={288} y={118} text={wording('applications', 'link-http')} />
          <Link mark={mark} d="M550 130 H670" />
          <Label x={610} y={112} text={wording('applications', 'link-llm')} max={16} />
          <Link mark={mark} d="M128 172 V268 H348" />
          <Label x={238} y={260} text={wording('applications', 'link-suite')} />
          <Link mark={mark} d="M672 268 H552" />
          <Label x={612} y={242} text={wording('applications', 'link-publish')} max={14} />
          <Link mark={mark} d="M772 312 V372" />
          <Label x={782} y={346} text={wording('applications', 'link-reads')} anchor="start" />
          {both && <Link mark={mark} d="M228 410 H670" dashed />}
          {both && <Label x={449} y={402} text={wording('applications', 'link-imitates')} />}
          {pcmDemo && <Link mark={mark} d="M1031 312 V372" />}
          {pcmDemo && <Label x={1021} y={338} text={wording('applications', 'link-secret')} anchor="end" max={14} />}
        </g>
        <Box x={28} y={88} w={200} h={84} title={wording('applications', 'name-pcm')} sub={wording('applications', 'box-pcm-sub')} strong size={15.5} />
        <Box x={350} y={88} w={200} h={84} title={wording('applications', 'box-agent')} sub={wording('applications', 'box-agent-sub')} />
        <Box x={672} y={88} w={200} h={84} title={wording('applications', 'box-llm')} sub={wording('applications', 'box-llm-sub')} />
        <Box x={350} y={226} w={200} h={86} title={wording('applications', 'box-vcops')} />
        <Box x={672} y={226} w={200} h={86} title={wording('applications', 'box-adapter')} sub={wording('applications', 'box-adapter-sub')} size={15.5} />
        <Box x={672} y={372} w={200} h={84} title={wording('applications', 'box-vcenters')} />
        {both && <Box x={28} y={368} w={200} h={84} title={wording('applications', 'name-vcenter')} sub={wording('applications', 'box-vcenter-sub')} strong />}
        <Vcf x={28} y={492} w={844} h={66} />
        <Box x={930} y={88} w={202} h={84} title={wording('applications', 'box-site')} sub={wording('applications', 'box-site-sub')} />
        {pcmDemo && <Box x={930} y={226} w={202} h={86} title={wording('applications', 'box-pcm-demo')} sub={wording('applications', 'box-pcm-demo-sub')} />}
        {pcmDemo && <Box x={930} y={372} w={202} h={84} title={wording('applications', 'box-agent')} sub={wording('applications', 'box-agent-public-sub')} />}
      </g>
    </svg>
  );
}

function Link({ d, dashed, mark }: { d: string; dashed?: boolean; mark: string }) {
  return <path d={d} fill="none" stroke={MUTE} strokeWidth="1.6" strokeDasharray={dashed ? '5 4' : undefined} markerEnd={`url(#${mark})`} />;
}

// A phone: one column, the chain read from the top: the local LLM, Agent E2, PCM, VCF Operations, the adapter, the vCenters, Your own vCenter.
function Narrow({ both, pcmDemo }: Props) {
  const mark = 'apps-arrow-narrow';
  const X = 44;
  const BW = 252;
  const BH = 58;
  const STEP = 104;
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
  // links[i] joins item i and item i + 1; "up" points the arrow at item i.
  const links: { text: string; up: boolean; dashed?: boolean }[] = [
    { text: wording('applications', 'link-llm'), up: true },
    { text: wording('applications', 'link-http'), up: true },
    { text: wording('applications', 'link-suite'), up: false },
    { text: wording('applications', 'link-publish'), up: true },
    { text: wording('applications', 'link-reads'), up: false },
    { text: wording('applications', 'link-imitates'), up: true, dashed: true },
  ];
  const yOf = (i: number) => top + i * STEP;
  const lastY = yOf(items.length - 1) + BH;
  const vcfY = lastY + 36;
  const privEnd = vcfY + 66 + 20;
  const netY = privEnd + 24;
  const netItems = pcmDemo ? 3 : 1;
  const netEnd = netY + 52 + (netItems - 1) * STEP + BH + 22;
  const nY = (i: number) => netY + 52 + i * STEP;
  return (
    <svg data-apps-narrow viewBox={`0 0 340 ${netEnd + 6}`} role="img" aria-labelledby="apps-title-narrow" focusable="false" style={{ width: '100%', maxWidth: '520px', height: 'auto', margin: '0 auto' }}>
      <title id="apps-title-narrow">{both ? wording('applications', 'drawing-title-both') : wording('applications', 'drawing-title-one')}</title>
      <Defs id={mark} />
      <Zone x={6} y={6} w={328} h={privEnd - 6} title={wording('applications', 'zone-private')} tone="accent" />
      {items.map((it, i) => <Box key={it.title} x={X} y={yOf(i)} w={BW} h={BH} title={it.title} sub={it.sub} strong={it.strong} size={15} />)}
      {links.slice(0, items.length - 1).map((l, i) => {
        const y1 = yOf(i) + BH;
        const y2 = yOf(i + 1);
        const d = l.up ? `M170 ${y2 - 1} V${y1 + 1}` : `M170 ${y1 + 1} V${y2 - 1}`;
        return (
          <g key={l.text}>
            <Link mark={mark} d={d} dashed={l.dashed} />
            <Label x={182} y={y1 + 24} text={l.text} anchor="start" max={26} />
          </g>
        );
      })}
      <Vcf x={X - 24} y={vcfY} w={BW + 48} h={66} />
      <Zone x={6} y={netY} w={328} h={netEnd - netY} title={wording('applications', 'zone-internet')} tone="mute" />
      <Box x={X} y={nY(0)} w={BW} h={BH} title={wording('applications', 'box-site')} sub={wording('applications', 'box-site-sub')} size={15} />
      {pcmDemo && (
        <>
          <Box x={X} y={nY(1)} w={BW} h={BH} title={wording('applications', 'box-pcm-demo')} sub={wording('applications', 'box-pcm-demo-sub')} size={15} />
          <Box x={X} y={nY(2)} w={BW} h={BH} title={wording('applications', 'box-agent')} sub={wording('applications', 'box-agent-public-sub')} size={15} />
          <Link mark={mark} d={`M170 ${nY(1) + BH + 1} V${nY(2) - 1}`} />
          <Label x={182} y={nY(1) + BH + 24} text={wording('applications', 'link-secret')} anchor="start" max={26} />
        </>
      )}
    </svg>
  );
}

export function ApplicationsDrawing(props: Props) {
  return (
    <div data-apps-figure>
      <style>{'[data-apps-narrow]{display:block}[data-apps-wide]{display:none}@media (min-width:860px){[data-apps-narrow]{display:none}[data-apps-wide]{display:block}}'}</style>
      <Wide {...props} />
      <Narrow {...props} />
    </div>
  );
}
