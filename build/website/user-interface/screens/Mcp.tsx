'use client';

import Link from '@/user-interface/frame/PageLink';
import { Fragment, useEffect, useState } from 'react';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { MCP_CFG, MCP_URL, hrefFor } from '../frame/model';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';
import { GROUPS, OFFERED } from '../../site-logic/mcp/serverList.mjs';

const panel: React.CSSProperties = { padding: '20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '12px', background: 'var(--panel)' };
const copyBtn: React.CSSProperties = { padding: '6px 12px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '5px', background: 'none', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' };
const line: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 14px 14px 16px', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: '14px' };
const h2: React.CSSProperties = { margin: '0', fontSize: 'clamp(28px,3vw,40px)', fontWeight: '500', letterSpacing: '-.03em' };
const section: React.CSSProperties = { marginTop: 'clamp(56px,7vw,88px)', paddingTop: '28px', borderTop: '1px solid rgba(var(--line-rgb),.14)' };
const card: React.CSSProperties = { display: 'flex', flexDirection: 'column', padding: '24px', border: '1px solid rgba(var(--line-rgb),.1)', borderRadius: '12px', background: 'var(--panel)' };
const body: React.CSSProperties = { margin: '12px 0 0', fontSize: '15px', lineHeight: '1.6', color: 'var(--ink3)' };
// The guide's measure: a month of 5-minute values per VM, summed up by the 99th percentile (not the peak).
// The whole estate, opened in Fleet Console (the fleet_view tool), the same counters measured the same way.
// The VCF Operations setup, step by step, for the community VMware-Aria server (its README:
// github.com/zw008/VMware-Aria). The password lives in .env, never in config.yaml.
const VCF_YAML = 'targets:\n  prod:\n    host: vcf-ops.example.com\n    username: readonly-user\n    port: 443\n    verify_ssl: true\n    auth_source: LOCAL\ndefault_target: prod';
const VCF_ENV = 'VMWARE_ARIA_PROD_PASSWORD=your-password';
// No VMWARE_ARIA_CONFIG: VMware-Aria reads ~/.vmware-aria/config.yaml by default, and the variable
// (an override) only added a way to get the path wrong, which a reader's setup did.
const CLAUDE_CODE = `claude mcp add --transport http isvara ${MCP_URL}\nclaude mcp add vmware-aria -- vmware-aria mcp`;
const DESKTOP_BOTH = JSON.stringify({
  mcpServers: {
    isvara: { command: 'npx', args: ['-y', 'mcp-remote', MCP_URL] },
    'vmware-aria': { command: 'vmware-aria', args: ['mcp'] },
  },
}, null, 2);
// Names of files, commands and tools: code, not words of the page.
const PATH_CONFIG = '~/.vmware-aria/config.yaml';
const PATH_ENV = '~/.vmware-aria/.env';
const CMD_DOCTOR = 'vmware-aria doctor';
const FILE_DESKTOP = 'claude_desktop_config.json';
const TOOL_ASK = 'ask_isvara';
const EXAMPLE_ID = 'part-3/cpu#cpu-vs-vcpu';
const CMD_BRIDGE = `npx mcp-remote ${MCP_URL}`;
const NAME_UV = 'uv';
const pathCode: React.CSSProperties = { fontFamily: MONO, fontSize: '13px', color: 'var(--ink)' };
/** A wording entry read with each {name} filled as [name], then swapped for a piece of the page, such as a link. */
const rich = (text: string, parts: Record<string, React.ReactNode>) =>
  text.split(/(\[\w+\])/).map((p, i) => <Fragment key={i}>{parts[p.slice(1, -1)] ?? p}</Fragment>);

export function Mcp() {
  const { S, copy } = useSig();
  const wording = useWording();
  const ASK_FLEET = wording('mcp', 'ask-fleet');
  const ASK_VCF = wording('mcp', 'ask-vcf');
  const label = (k: string) => (S.copied === k ? wording('mcp', 'copied') : wording('mcp', 'copy'));
  // `kind?` is read as "kind (optional)".
  const inputsText = (inputs: string) => inputs.replace(/(\w+)\?/g, (_m, name: string) => wording('mcp', 'optional', { name }));
  // The health check's "Connect" lands on #vcf-operations: open the steps for it.
  const [steps, setSteps] = useState(false);
  useEffect(() => {
    const check = () => { if (window.location.hash === '#vcf-operations') setSteps(true); };
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, []);
  // Commands scroll sideways rather than break mid-word; the prompt (prose) wraps.
  const code = (k: string, text: string, wrap = false) => (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginTop: '10px', padding: '10px 10px 10px 16px', borderRadius: '8px', background: 'var(--bg)' }}>
      <pre style={{ flex: '1', minWidth: 0, margin: 0, padding: '4px 0', fontFamily: MONO, fontSize: '13px', lineHeight: '1.6', color: 'var(--ink3)', ...(wrap ? { whiteSpace: 'pre-wrap' } : { whiteSpace: 'pre', overflowX: 'auto' }) }}>{text}</pre>
      <button type="button" onClick={() => copy(k, text)} style={{ ...copyBtn, flex: 'none' }}>{label(k)}</button>
    </div>
  );
  const SETUP: [title: string, how: React.ReactNode, blocks: React.ReactNode][] = [
    [wording('mcp', 'setup-1-title'),
      <>{rich(wording('mcp', 'setup-1-how', { uv: '[uv]' }), { uv: <a href="https://docs.astral.sh/uv/" target="_blank" rel="noopener noreferrer" className="h-text-accent" style={{ color: 'var(--accent)' }}>{NAME_UV}</a> })}</>,
      code('s-install', 'uv tool install vmware-aria')],
    [wording('mcp', 'setup-2-title'),
      <>{rich(wording('mcp', 'setup-2-how', { path: '[path]' }), { path: <code style={pathCode}>{PATH_CONFIG}</code> })}</>,
      <>
        {code('s-yaml', VCF_YAML)}
        <p style={{ margin: '14px 0 0' }}>{rich(wording('mcp', 'setup-2-password', { path: '[path]' }), { path: <code style={pathCode}>{PATH_ENV}</code> })}</p>
        {code('s-env', VCF_ENV)}
        <p style={{ margin: '14px 0 0' }}>{rich(wording('mcp', 'setup-2-doctor', { command: '[command]' }), { command: <code style={pathCode}>{CMD_DOCTOR}</code> })}</p>
      </>],
    [wording('mcp', 'setup-3-title'),
      wording('mcp', 'setup-3-how'),
      <>
        {code('s-cc', CLAUDE_CODE)}
        <p style={{ margin: '14px 0 0' }}>
          {rich(wording('mcp', 'setup-3-desktop', { file: '[file]' }), { file: <code style={pathCode}>{FILE_DESKTOP}</code> })}{' '}
          <button type="button" onClick={() => copy('s-desk', DESKTOP_BOTH)} style={{ ...copyBtn, marginLeft: '6px' }}>{S.copied === 's-desk' ? wording('mcp', 'copied') : wording('mcp', 'copy-config')}</button>
        </p>
        <p style={{ margin: '10px 0 0' }}>{wording('mcp', 'setup-3-restart')}</p>
      </>],
    [wording('mcp', 'setup-4-title'),
      wording('mcp', 'setup-4-how'),
      <>
        {code('s-ask', ASK_VCF, true)}
        <p style={{ margin: '14px 0 0' }}>{wording('mcp', 'setup-4-fleet')}</p>
        {code('s-fleet', ASK_FLEET, true)}
      </>],
  ];

  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(48px,7vw,96px) clamp(18px,4vw,56px)' }}>
      <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>{wording('mcp', 'kicker')}</div>
      <h1 style={{ margin: '16px 0 0', fontSize: 'clamp(46px,6.5vw,88px)', fontWeight: '500', letterSpacing: '-.045em', lineHeight: '.98' }}>{wording('mcp', 'title')}</h1>
      <p style={{ margin: '24px 0 0', maxWidth: '720px', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: '1.6', color: 'var(--mute)', textWrap: 'pretty' }}>
        {wording('mcp', 'intro')}
      </p>
      <div style={{ ...panel, maxWidth: '720px', marginTop: '40px', border: '1px solid color-mix(in oklch, var(--accent-fill) 40%, transparent)' }}>
        <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{wording('mcp', 'connector-label')}</div>
        <div style={{ ...line, marginTop: '12px' }}>
          <span style={{ flex: '1', minWidth: '0', overflowWrap: 'anywhere' }}>{MCP_URL}</span>
          <button type="button" onClick={() => copy('url', MCP_URL)} style={copyBtn}>{label('url')}</button>
        </div>
        <details style={{ marginTop: '14px' }}>
          <summary className="h-text-accent" style={{ cursor: 'pointer', fontSize: '14px', color: 'var(--ink3)' }}>{wording('mcp', 'bridge-summary')}</summary>
          <p style={{ margin: '10px 0 0', fontSize: '14px', lineHeight: '1.6', color: 'var(--mute)' }}>{wording('mcp', 'bridge-text')}</p>
          <div style={{ ...line, marginTop: '10px' }}>
            <span style={{ color: 'var(--dim)' }}>$</span>
            <span style={{ flex: '1', minWidth: '0', overflowWrap: 'anywhere' }}>{CMD_BRIDGE}</span>
            <button type="button" onClick={() => copy('npx', 'npx mcp-remote ' + MCP_URL)} style={copyBtn}>{label('npx')}</button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', marginTop: '14px' }}>
            <span style={{ minWidth: '0', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)', overflowWrap: 'anywhere' }}>{FILE_DESKTOP}</span>
            <button type="button" onClick={() => copy('cfg', MCP_CFG)} style={copyBtn}>{label('cfg')}</button>
          </div>
          <pre style={{ margin: '10px 0 0', padding: '16px', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: '13px', lineHeight: '1.7', color: 'var(--ink3)', overflow: 'auto' }}>{MCP_CFG}</pre>
        </details>
      </div>

      <section style={section}>
        <h2 style={h2}>{wording('mcp', 'offers-heading')}</h2>
        <p style={{ ...body, maxWidth: '720px' }}>
          {rich(wording('mcp', 'offers-model', { tool: '[tool]' }), { tool: <code style={pathCode}>{TOOL_ASK}</code> })}
        </p>
        <p style={{ ...body, maxWidth: '720px' }}>
          {rich(wording('mcp', 'offers-terms', { example: '[example]' }), { example: <code style={pathCode}>{EXAMPLE_ID}</code> })}
        </p>
        {GROUPS.map((g) => (
          <div key={g} style={{ marginTop: '32px' }}>
            <h3 style={{ margin: '0', fontSize: '20px', fontWeight: '500', letterSpacing: '-.02em' }}>{g}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap: '12px', marginTop: '16px' }}>
              {OFFERED.filter((e: { group: string }) => e.group === g).map((e: { name: string; kind: string; model: boolean; inputs: string; call: string; sample: string }) => (
                <div key={e.name} style={card}>
                  <code style={{ fontFamily: MONO, fontSize: '14px', color: 'var(--accent)', overflowWrap: 'anywhere' }}>{e.name}</code>
                  <span style={{ marginTop: '6px', fontFamily: MONO, fontSize: '11.5px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mute)' }}>
                    {e.kind === 'template' ? wording('mcp', 'kind-template') : e.kind}, {e.model ? wording('mcp', 'uses-model') : wording('mcp', 'no-model')}
                  </span>
                  <p style={body}>{wording('mcp', 'inputs', { inputs: inputsText(e.inputs) })}</p>
                  <pre style={{ margin: '10px 0 0', padding: '10px 12px', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: '12.5px', lineHeight: '1.6', color: 'var(--ink3)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{e.call}</pre>
                  <p style={body}>{e.sample}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section id="vcf-operations" style={{ ...section, scrollMarginTop: '96px' }}>
        <h2 style={h2}>{wording('mcp', 'vcf-heading')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: '12px', marginTop: '24px' }}>
          <div style={card}>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>01</span>
            <p style={body}>{wording('mcp', 'step-1')}</p>
          </div>
          <div style={card}>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>02</span>
            <p style={body}>
              {rich(wording('mcp', 'step-2', { link: '[link]' }), { link: <a href="https://github.com/zw008/VMware-Aria" target="_blank" rel="noopener noreferrer" className="h-text-accent" style={{ color: 'var(--accent)' }}>{wording('mcp', 'step-2-link')}</a> })}
            </p>
          </div>
          <div style={card}>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>03</span>
            <p style={body}>{wording('mcp', 'step-3', { prompt: ASK_VCF })}</p>
            <button type="button" onClick={() => copy('vcf', ASK_VCF)} style={{ ...copyBtn, alignSelf: 'flex-start', marginTop: '14px' }}>{label('vcf')}</button>
          </div>
        </div>
        <details open={steps} onToggle={(e) => setSteps(e.currentTarget.open)} style={{ ...panel, marginTop: '12px', padding: '0' }}>
          <summary className="h-text-accent" style={{ padding: '18px 22px', cursor: 'pointer', fontSize: '15px', fontWeight: '500' }}>{wording('mcp', 'setup-summary')}</summary>
          <ol style={{ margin: '0', padding: '0 22px 22px', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {SETUP.map(([title, how, blocks], i) => (
              <li key={title} style={{ display: 'grid', gridTemplateColumns: '28px minmax(0,1fr)', gap: '0 8px', maxWidth: '760px' }}>
                <span style={{ fontFamily: MONO, fontSize: '13px', lineHeight: '1.5', color: 'var(--accent)' }}>{i + 1}</span>
                <div style={{ fontSize: '14.5px', lineHeight: '1.6', color: 'var(--ink3)' }}>
                  <div style={{ fontSize: '15.5px', fontWeight: '500', lineHeight: '1.5', color: 'var(--ink)' }}>{title}</div>
                  <p style={{ margin: '4px 0 0' }}>{how}</p>
                  {blocks}
                </div>
              </li>
            ))}
          </ol>
          <p style={{ margin: '0', padding: '16px 22px 20px', borderTop: '1px solid rgba(var(--line-rgb),.08)', fontSize: '14px', lineHeight: '1.6', color: 'var(--mute)' }}>
            {rich(wording('mcp', 'no-agent', { link: '[link]' }), { link: <Link href={hrefFor('healthCheck')} className="sig-btn h-text-accent" style={{ display: 'inline', color: 'var(--accent)' }}>{wording('mcp', 'no-agent-link')}</Link> })}
          </p>
        </details>
        <p style={{ margin: '16px 0 0', fontSize: '14px', lineHeight: '1.6', color: 'var(--mute)' }}>
          {wording('mcp', 'credentials')}
        </p>
      </section>
    </main>
  );
}
