import { MONO } from '../frame/ui';

/** A fenced block of a question, such as an esxtop table: monospace, spaces kept, scrolling inside itself (R-PRACTICE-013). */
function CodeBlock({ lines }: { lines: string[] }) {
  return (
    <pre data-code tabIndex={0} style={{ margin: '0 0 12px', padding: '12px 14px', overflowX: 'auto', maxWidth: '100%', borderRadius: '8px', border: '1px solid rgba(var(--line-rgb),.18)', background: 'var(--panel)', fontFamily: MONO, fontSize: '13px', lineHeight: 1.5, color: 'var(--ink)', whiteSpace: 'pre' }}>
      <code>{lines.join('\n')}</code>
    </pre>
  );
}

/** A line with inline code in single backticks: the code shows in monospace, with no backtick marks. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/`([^`]+)`/);
  return <>{parts.map((t, i) => (i % 2 ? <code key={i} style={{ fontFamily: MONO, fontSize: '.92em' }}>{t}</code> : t))}</>;
}

/** Text of Agent E2's question as written: lines that start with a dash are list items, a fenced block (three backticks) is a code block, the rest are paragraphs. */
export function Lines({ text, size }: { text: string; size: string }) {
  const out: React.ReactNode[] = [];
  let items: string[] = [];
  const flush = () => {
    if (items.length) out.push(<ul key={`u${out.length}`} style={{ margin: '0 0 12px', paddingLeft: '22px', fontSize: size, lineHeight: 1.6, color: 'var(--ink2)' }}>{items.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ul>);
    items = [];
  };
  let code: string[] | null = null;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      if (code === null) {
        flush();
        code = [];
      } else {
        out.push(<CodeBlock key={`c${out.length}`} lines={code} />);
        code = null;
      }
      continue;
    }
    if (code !== null) {
      code.push(line);
      continue;
    }
    const m = /^\s*[-*]\s+(.*\S)\s*$/.exec(line);
    if (m) items.push(m[1]);
    else {
      flush();
      if (line.trim()) out.push(<p key={`p${out.length}`} style={{ margin: '0 0 12px', fontSize: size, lineHeight: 1.6, color: 'var(--ink)' }}><Inline text={line.trim()} /></p>);
    }
  }
  if (code !== null) out.push(<CodeBlock key={`c${out.length}`} lines={code} />);
  flush();
  return <>{out}</>;
}
