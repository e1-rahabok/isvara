'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { MCP_CFG, MCP_URL, hrefFor } from '../frame/model';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';

const panel: React.CSSProperties = { padding: '20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '12px', background: 'var(--panel)' };
const copyBtn: React.CSSProperties = { padding: '6px 12px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '5px', background: 'none', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' };
const line: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 14px 14px 16px', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: '14px' };
const h2: React.CSSProperties = { margin: '0', fontSize: 'clamp(28px,3vw,40px)', fontWeight: '500', letterSpacing: '-.03em' };
const section: React.CSSProperties = { marginTop: 'clamp(56px,7vw,88px)', paddingTop: '28px', borderTop: '1px solid rgba(var(--line-rgb),.14)' };
const card: React.CSSProperties = { display: 'flex', flexDirection: 'column', padding: '24px', border: '1px solid rgba(var(--line-rgb),.1)', borderRadius: '12px', background: 'var(--panel)' };
const body: React.CSSProperties = { margin: '12px 0 0', fontSize: '15px', lineHeight: '1.6', color: 'var(--ink3)' };
// The guide's measure: a month of 5-minute values per VM, summed up by the 99th percentile (not the peak).
// The whole estate, opened in Fleet Console (the fleet_view tool), the same counters measured the same way.
const ASK_FLEET = 'Read every vCenter, cluster, host, VM and datastore from VCF Operations, with the four counters for each VM (the 99th percentile of its 5-minute values over the last 30 days), and open them in the Isvara fleet view.';
const ASK_VCF = 'Read CPU ready, memory contention, disk latency and transmit dropped packets for every VM over the last 30 days from VCF Operations, take the 99th percentile of each VM\'s 5-minute values, and run the Isvara health check on them.';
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
const pathCode: React.CSSProperties = { fontFamily: MONO, fontSize: '13px', color: 'var(--ink)' };
// The signatures follow the zod schemas in app/api/[transport]/route.ts; an agent reads the full
// schemas from the server, so the page only says what each tool is for.
const TOOLS: [string, string][] = [
  ['search_book(query, kind?, regex?)', 'Search the Book, its notes, figures and terms with the site’s own search. Up to 10 results, each with its section ID and link. No model.'],
  ['read_section(id, next?)', 'Read one section, note or figure by its ID, exactly as the Book has it, in parts of up to 24,000 characters. No model.'],
  ['ask_isvara(question, chapter?)', 'Ask iO a question. It answers from the guide and links the sections it used.'],
  ['ops_score(metric, value)', 'Turn one reading (CPU ready, memory latency, disk latency or dropped packets) into a 0 to 100 score. Plain maths, no model.'],
  ['health_check(vms, period?, source?)', 'Give it the four counters for each VM and every cluster is scored, with a link to the full report.'],
  ['fleet_view(vms, hosts?, clusters?, datastores?)', 'Give it the estate from VCF Operations and it opens in Fleet Console, every vCenter as if from RVTools, with the checks and contention scored.'],
];
const RESOURCES: [string, string][] = [
  ['isvara://index', 'Every chapter, with its link.'],
  ['isvara://thresholds', 'The four indicators, their thresholds and how the score works.'],
  ['isvara://book/{id}', 'The outline of one Part: each section’s ID, title and word count. Ids: exec-summary, part-1 to part-4. Read a section with read_section.'],
];

export function Mcp() {
  const { S, copy } = useSig();
  const label = (k: string) => (S.copied === k ? 'Copied ✓' : 'Copy');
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
    ['Install the VCF Operations connector',
      <>On a machine that can reach VCF Operations. It needs <a href="https://docs.astral.sh/uv/" target="_blank" rel="noopener noreferrer" className="h-text-accent" style={{ color: 'var(--accent)' }}>uv</a>.</>,
      code('s-install', 'uv tool install vmware-aria')],
    ['Give it your login',
      <>Save this as <code style={pathCode}>~/.vmware-aria/config.yaml</code>, with your VCF Operations address and a read-only user:</>,
      <>
        {code('s-yaml', VCF_YAML)}
        <p style={{ margin: '14px 0 0' }}>Put the password in <code style={pathCode}>~/.vmware-aria/.env</code>:</p>
        {code('s-env', VCF_ENV)}
        <p style={{ margin: '14px 0 0' }}>Then run <code style={pathCode}>vmware-aria doctor</code> to check it connects.</p>
      </>],
    ['Add both servers to your agent',
      'In Claude Code, run:',
      <>
        {code('s-cc', CLAUDE_CODE)}
        <p style={{ margin: '14px 0 0' }}>
          In Claude Desktop, put both in <code style={pathCode}>claude_desktop_config.json</code> instead{' '}
          <button type="button" onClick={() => copy('s-desk', DESKTOP_BOTH)} style={{ ...copyBtn, marginLeft: '6px' }}>{S.copied === 's-desk' ? 'Copied ✓' : 'Copy config'}</button>
        </p>
        <p style={{ margin: '10px 0 0' }}>Restart the agent.</p>
      </>],
    ['Ask it',
      'Paste this, then open the link it returns to see every cluster scored:',
      <>
        {code('s-ask', ASK_VCF, true)}
        <p style={{ margin: '14px 0 0' }}>Or, for the whole estate in Fleet Console, every vCenter as if from RVTools:</p>
        {code('s-fleet', ASK_FLEET, true)}
      </>],
  ];

  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(48px,7vw,96px) clamp(18px,4vw,56px)' }}>
      <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>Model Context Protocol</div>
      <h1 style={{ margin: '16px 0 0', fontSize: 'clamp(46px,6.5vw,88px)', fontWeight: '500', letterSpacing: '-.045em', lineHeight: '.98' }}>Isvara, in your agent.</h1>
      <p style={{ margin: '24px 0 0', maxWidth: '720px', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: '1.6', color: 'var(--mute)', textWrap: 'pretty' }}>
        Add one URL and any MCP client can ask iO, run the health check on live counters and read the guide.
      </p>
      <div style={{ ...panel, maxWidth: '720px', marginTop: '40px', border: '1px solid color-mix(in oklch, var(--accent-fill) 40%, transparent)' }}>
        <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>Add as a custom connector in Claude, or in any MCP client</div>
        <div style={{ ...line, marginTop: '12px' }}>
          <span style={{ flex: '1', minWidth: '0', overflowWrap: 'anywhere' }}>{MCP_URL}</span>
          <button type="button" onClick={() => copy('url', MCP_URL)} style={copyBtn}>{label('url')}</button>
        </div>
        <details style={{ marginTop: '14px' }}>
          <summary className="h-text-accent" style={{ cursor: 'pointer', fontSize: '14px', color: 'var(--ink3)' }}>Client without remote servers?</summary>
          <p style={{ margin: '10px 0 0', fontSize: '14px', lineHeight: '1.6', color: 'var(--mute)' }}>Bridge it locally with mcp-remote:</p>
          <div style={{ ...line, marginTop: '10px' }}>
            <span style={{ color: 'var(--dim)' }}>$</span>
            <span style={{ flex: '1', minWidth: '0', overflowWrap: 'anywhere' }}>npx mcp-remote {MCP_URL}</span>
            <button type="button" onClick={() => copy('npx', 'npx mcp-remote ' + MCP_URL)} style={copyBtn}>{label('npx')}</button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', marginTop: '14px' }}>
            <span style={{ minWidth: '0', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)', overflowWrap: 'anywhere' }}>claude_desktop_config.json</span>
            <button type="button" onClick={() => copy('cfg', MCP_CFG)} style={copyBtn}>{label('cfg')}</button>
          </div>
          <pre style={{ margin: '10px 0 0', padding: '16px', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: '13px', lineHeight: '1.7', color: 'var(--ink3)', overflow: 'auto' }}>{MCP_CFG}</pre>
        </details>
      </div>

      <section style={section}>
        <h2 style={h2}>Four tools.</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap: '12px', marginTop: '24px' }}>
          {TOOLS.map(([sig, desc]) => (
            <div key={sig} style={card}>
              <code style={{ fontFamily: MONO, fontSize: '14px', color: 'var(--accent)', overflowWrap: 'anywhere' }}>{sig}</code>
              <p style={body}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="vcf-operations" style={{ ...section, scrollMarginTop: '96px' }}>
        <h2 style={h2}>Connect VCF Operations.</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: '12px', marginTop: '24px' }}>
          <div style={card}>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>01</span>
            <p style={body}>Add Isvara to your agent with the URL above.</p>
          </div>
          <div style={card}>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>02</span>
            <p style={body}>
              Add a VCF Operations MCP server to the same agent, such as the community{' '}
              <a href="https://github.com/zw008/VMware-Aria" target="_blank" rel="noopener noreferrer" className="h-text-accent" style={{ color: 'var(--accent)' }}>VMware-Aria</a>{' '}
              (not a Broadcom product).
            </p>
          </div>
          <div style={card}>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>03</span>
            <p style={body}>Ask it: &ldquo;{ASK_VCF}&rdquo;</p>
            <button type="button" onClick={() => copy('vcf', ASK_VCF)} style={{ ...copyBtn, alignSelf: 'flex-start', marginTop: '14px' }}>{label('vcf')}</button>
          </div>
        </div>
        <details open={steps} onToggle={(e) => setSteps(e.currentTarget.open)} style={{ ...panel, marginTop: '12px', padding: '0' }}>
          <summary className="h-text-accent" style={{ padding: '18px 22px', cursor: 'pointer', fontSize: '15px', fontWeight: '500' }}>Step-by-step setup</summary>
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
            No agent? Export the four counters per VM (each one’s 99th percentile over the last month) from a VCF Operations list view as CSV and drop it on the{' '}
            <Link href={hrefFor('healthCheck')} className="sig-btn h-text-accent" style={{ display: 'inline', color: 'var(--accent)' }}>health check</Link>.
          </p>
        </details>
        <p style={{ margin: '16px 0 0', fontSize: '14px', lineHeight: '1.6', color: 'var(--mute)' }}>
          Your credentials stay with your agent. Isvara only sees the counters and stores nothing.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>Three resources.</h2>
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '720px', marginTop: '20px', borderTop: '1px solid rgba(var(--line-rgb),.1)' }}>
          {RESOURCES.map(([uri, desc]) => (
            <div key={uri} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 20px', padding: '14px 0', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
              <code style={{ flex: '0 0 200px', fontFamily: MONO, fontSize: '14px', color: 'var(--accent)' }}>{uri}</code>
              <span style={{ flex: '1 1 260px', fontSize: '14.5px', color: 'var(--mute)' }}>{desc}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
