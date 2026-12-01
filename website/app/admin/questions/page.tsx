import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { readQuestionsForDigest, type QuestionRecord } from '@/site-logic/telemetry/questionLog';
import { readFeedback } from '@/site-logic/telemetry/feedback';
import { readDownloads } from '@/site-logic/telemetry/downloadLog';
import { GROUPS, PACK_NAME } from '@/site-logic/common/downloads';
import { USAGE_NAMES } from '@/site-logic/telemetry/usage';
import { readUsage } from '@/site-logic/telemetry/usageLog';

// Internal usage digest. Key-gated (?key=ADMIN_KEY), always fresh, and kept out of search engines
// and the main portal (no nav link, not in the sitemap, noindex). Reads from the fast Redis index
// (seeded once from Blob), falling back to the per-question blob scan when Redis is unavailable.
// Drawn in the Signal design's tokens (user-interface/styles/signal.css); a server component, so the filters are links.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Usage digest', robots: { index: false, follow: false } };

const MONO = 'var(--sig-mono),ui-monospace,monospace'; // as in user-interface/frame/ui.tsx
const DAY = 24 * 3600 * 1000;
const LINE = '1px solid rgba(var(--line-rgb),.07)';
const panel: React.CSSProperties = { border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '18px', background: 'var(--panel)' };
const label: React.CSSProperties = { fontFamily: MONO, fontSize: '11px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
const h2: React.CSSProperties = { margin: '0', fontSize: 'clamp(28px,3vw,40px)', fontWeight: 500, letterSpacing: '-.03em' };
const section: React.CSSProperties = { marginTop: 'clamp(48px,6vw,72px)', paddingTop: '28px', borderTop: '1px solid rgba(var(--line-rgb),.14)' };
const ellipsis: React.CSSProperties = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const when = (ts: string) => ts.slice(5, 16).replace('T', ' ');

// Download slugs are opaque in Redis; name them from the same manifest the /download page renders,
// so a file renamed there is renamed here too.
const DL_NAMES: Record<string, string> = {
  pack: PACK_NAME,
  // Not in GROUPS: the older books-only archive. Nothing on the site links to it since /download
  // replaced the header dropdown, so a count here means someone kept the old URL.
  all: 'Isvara Private Cloud Guide.zip (legacy)',
  ...Object.fromEntries(GROUPS.flatMap((g) => g.files.map((f) => [f.href.split('/').pop() as string, `${f.name} · ${g.folder}`]))),
};

/** byDay is oldest-first and gap-filled, so the last n entries are the last n days. */
const dlWithin = (byDay: { count: number }[], n: number) => byDay.slice(-n).reduce((s, d) => s + d.count, 0);

// The question list's filters (?show=), each a predicate over a record.
const isAttack = (r: QuestionRecord) => r.injection?.flagged === true;
const SHOW: Record<string, [string, (r: QuestionRecord) => boolean]> = {
  all: ['All', () => true],
  errors: ['Errors', (r) => r.status === 'error'],
  abandoned: ['Abandoned', (r) => r.status === 'asked'],
  attacks: ['Injection', isAttack],
  cache: ['From cache', (r) => r.model === 'cache'],
};
const statusColour = (r: QuestionRecord) =>
  r.status === 'error' ? 'var(--red)' : r.status === 'asked' ? 'var(--yellow)' : isAttack(r) ? 'var(--orange)' : 'var(--green)';
const statusName = (r: QuestionRecord) =>
  r.status === 'error' ? 'error' : r.status === 'asked' ? 'abandoned mid-answer' : isAttack(r) ? 'answered · injection flagged' : 'answered';

function Panel({ title, note, children, style }: { title: string; note?: React.ReactNode; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <section style={{ ...panel, padding: '20px 22px', minWidth: 0, ...style }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '4px 12px', marginBottom: '12px' }}>
        <span style={{ fontSize: '16px', fontWeight: 600 }}>{title}</span>
        {note && <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{note}</span>}
      </div>
      {children}
    </section>
  );
}

/** A strip of figures divided by hairlines, as on the health check. */
function Strip({ title, cells }: { title: string; cells: [string, React.ReactNode, string?][] }) {
  return (
    <section style={{ ...panel, overflow: 'hidden', minWidth: 0 }}>
      <div style={{ ...label, padding: '16px 20px 12px' }}>{title}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,140px),1fr))', gap: '1px', background: 'rgba(var(--line-rgb),.08)', borderTop: '1px solid rgba(var(--line-rgb),.08)' }}>
        {cells.map(([k, v, sub]) => (
          <div key={k} style={{ padding: '14px 20px 16px', background: 'var(--panel)' }}>
            <div style={{ fontSize: '13px', color: 'var(--mute)' }}>{k}</div>
            <div style={{ marginTop: '4px', fontSize: '28px', fontWeight: 500, letterSpacing: '-.02em' }}>{v}</div>
            {sub && <div style={{ marginTop: '2px', fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>{sub}</div>}
          </div>
        ))}
      </div>
    </section>
  );
}

/** Name, a bar scaled to the largest, the count. */
function BarList({ rows, empty }: { rows: [string, number][]; empty: string }) {
  const top = Math.max(1, ...rows.map(([, n]) => n));
  if (!rows.length) return <p style={{ margin: 0, fontSize: '14px', color: 'var(--mute)' }}>{empty}</p>;
  return (
    <div>
      {rows.map(([name, n]) => (
        <div key={name} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(48px,90px) 40px', alignItems: 'center', gap: '12px', padding: '7px 0', borderBottom: LINE }}>
          <span title={name} style={{ ...ellipsis, fontSize: '13.5px', color: 'var(--ink3)' }}>{name}</span>
          <span style={{ height: '4px', borderRadius: '2px', background: 'rgba(var(--line-rgb),.08)', overflow: 'hidden' }}>
            <span style={{ display: 'block', height: '100%', width: `${Math.max(3, (n / top) * 100)}%`, background: 'var(--accent)' }} />
          </span>
          <span style={{ fontFamily: MONO, fontSize: '12.5px', color: 'var(--ink)', textAlign: 'right' }}>{n.toLocaleString('en-GB')}</span>
        </div>
      ))}
    </div>
  );
}

/** Daily bars, oldest first; the last bar is today. */
function Bars({ days, height, counts }: { days: { day: string; n: number }[]; height: number; counts?: boolean }) {
  const peak = Math.max(1, ...days.map((d) => d.n));
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: days.length > 20 ? '3px' : '6px', height: `${height}px` }}>
        {days.map((d, i) => (
          <div key={d.day} title={`${d.day}: ${d.n}`} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: '4px', height: '100%' }}>
            {counts && <span style={{ fontFamily: MONO, fontSize: '10.5px', color: 'var(--mute)' }}>{d.n || ''}</span>}
            <span style={{ width: '100%', height: `${(d.n / peak) * (height - (counts ? 18 : 0))}px`, minHeight: '2px', borderRadius: '3px', background: d.n ? 'var(--accent)' : 'rgba(var(--line-rgb),.1)', opacity: d.n && i < days.length - 1 ? 0.7 : 1 }} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontFamily: MONO, fontSize: '10.5px', color: 'var(--dim)' }}>
        <span>{days[0]?.day.slice(5)}</span>
        <span>peak {peak}</span>
        <span>today</span>
      </div>
    </div>
  );
}

export default async function AdminQuestions({ searchParams }: { searchParams: Promise<{ key?: string; show?: string; n?: string }> }) {
  const { key, show: showParam, n: nParam } = await searchParams;
  const adminKey = process.env.ADMIN_KEY;
  if (!adminKey || key !== adminKey) notFound();

  const [records, feedback, downloads, usage] = await Promise.all([
    readQuestionsForDigest(2000),
    readFeedback(24),
    readDownloads(24),
    readUsage(),
  ]);
  const now = Date.now();
  const total = records.length;
  const within = (ms: number) => records.filter((r) => now - new Date(r.ts).getTime() <= ms).length;
  const count = (pred: (r: QuestionRecord) => boolean) => records.filter(pred).length;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  const errors = count(SHOW.errors[1]);
  const abandoned = count(SHOW.abandoned[1]); // baseline never overwritten = client disconnected mid-answer
  const cached = count(SHOW.cache[1]); // sample-question answer served from cache, no LLM call
  const usedSearch = count((r) => r.tools.includes('searchTechDocs'));
  const usedScore = count((r) => r.tools.includes('computeOpsScore'));
  const citedRead = count((r) => r.citations.read);
  const citedTd = count((r) => r.citations.techdocs);
  const injAttempts = count(isAttack); // routed to the sturdy model + counted
  const injSuspect = count((r) => r.injection?.suspect === true); // single-side match, logged only
  const injRecent = records.filter(isAttack).slice(0, 10);
  const week = within(7 * DAY);

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now - (13 - i) * DAY).toISOString().slice(0, 10);
    return { day: d, n: records.filter((r) => r.ts.slice(0, 10) === d).length };
  });

  const tally = (key: (r: QuestionRecord) => string) => {
    const m = new Map<string, number>();
    for (const r of records) m.set(key(r), (m.get(key(r)) ?? 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]);
  };
  const models = tally((r) => (r.model === 'cache' ? 'cache (no model call)' : (r.model || 'unknown').replace(/^google\//, '')));
  const contexts = tally((r) => r.chapter || 'No chapter (home or Ask)').slice(0, 8);

  // 'pack' only: 'all' is a different (books-only) archive, so folding it in would overstate this.
  const packCount = downloads?.bySlug.find((d) => d.slug === 'pack')?.count ?? 0;

  const show = showParam && Object.prototype.hasOwnProperty.call(SHOW, showParam) ? showParam : 'all';
  const filtered = records.filter(SHOW[show][1]);
  // The last 7 days are always listed; older questions fold away, 120 at a time.
  const thisWeek = filtered.filter((r) => now - new Date(r.ts).getTime() <= 7 * DAY);
  const older = filtered.slice(thisWeek.length);
  const limit = Math.min(2000, Math.max(120, Number(nParam) || 120));
  const olderListed = older.slice(0, limit);
  const row = (r: QuestionRecord) => {
    const meta = [
      r.turn > 1 ? `turn ${r.turn}` : '',
      r.chapter ?? '',
      ...r.tools.map((t) => t.replace('computeOpsScore', 'ops score').replace('searchTechDocs', 'techdocs')),
      r.model === 'cache' ? 'cache' : (r.model || '').replace(/^google\//, ''),
    ].filter(Boolean).join(' · ');
    return (
      <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '10px minmax(0,1fr) auto', gap: '6px 14px', padding: '14px 22px', borderBottom: LINE }}>
        <span title={statusName(r)} style={{ width: '8px', height: '8px', marginTop: '7px', borderRadius: '2px', background: statusColour(r) }} />
        <div style={{ minWidth: 0 }}>
          <div title={r.question} style={{ fontSize: '14.5px', lineHeight: 1.5, color: r.question ? 'var(--ink)' : 'var(--dim)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', overflowWrap: 'anywhere' }}>
            {r.question || '(empty)'}
          </div>
          {meta && <div style={{ marginTop: '4px', fontFamily: MONO, fontSize: '11px', lineHeight: 1.6, color: 'var(--dim)', overflowWrap: 'anywhere' }}>{meta}</div>}
        </div>
        <span style={{ fontFamily: MONO, fontSize: '11px', lineHeight: '22px', color: 'var(--mute)', whiteSpace: 'nowrap' }}>{when(r.ts)}</span>
      </div>
    );
  };

  // Tool usage (site-logic/telemetry/usage.ts): every tracked surface but the MCP server, most used first.
  const all = (k: string) => usage?.all[k] ?? 0;
  const wk = (k: string) => usage?.week[k] ?? 0;
  const dl = (f: (k: string) => number) => ['xlsx', 'csv', 'pdf', 'anon'].reduce((n, x) => n + f(`estate:dl-${x}`), 0);
  const toolRows = Object.keys(USAGE_NAMES).filter((t) => t !== 'mcp')
    .map((t) => ({ t, open: all(`${t}:open`), use: all(`${t}:use`), week: wk(`${t}:use`) }))
    .sort((a, b) => b.use - a.use || b.open - a.open);
  const extra: Record<string, string> = usage ? { assess: `${all('assess:complete')} finished`, '2am': `${usage.plays2am} shifts played` } : {};
  const MCP_TOOLS = ['ask_isvara', 'ops_score', 'health_check', 'fleet_view'];
  const href = (q: Record<string, string>) => ({ pathname: '/admin/questions', query: { key, ...q } });

  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(48px,7vw,96px) clamp(18px,4vw,56px)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: 'clamp(24px,4vw,56px)', alignItems: 'end' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>Admin · usage</div>
          <h1 style={{ margin: '16px 0 0', fontSize: 'clamp(40px,5.4vw,72px)', fontWeight: 500, letterSpacing: '-.045em', lineHeight: 1, textWrap: 'balance' }}>
            {week.toLocaleString('en-GB')} {week === 1 ? 'question' : 'questions'} this week.
          </h1>
          <p style={{ margin: '16px 0 0', fontFamily: MONO, fontSize: '12px', lineHeight: 1.7, color: 'var(--dim)' }}>
            {total.toLocaleString('en-GB')} recorded · {within(DAY)} in the last 24 hours · times in UTC · admin key only
          </p>
        </div>
        <Panel title="Last 14 days">
          <Bars days={days} height={120} counts />
        </Panel>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,520px),1fr))', gap: '16px', marginTop: 'clamp(32px,4vw,48px)' }}>
        <Strip title="Quality" cells={[
          ['Cited a book', `${pct(citedRead)}%`, `${citedRead} answers`],
          ['Cited techdocs', `${pct(citedTd)}%`, `${citedTd} answers`],
          ['Errors', errors, `${pct(errors)}%`],
          ['Feedback', feedback ? <>{feedback.up}<span style={{ color: 'var(--green)', fontSize: '16px' }}> ▲</span> {feedback.down}<span style={{ color: 'var(--red)', fontSize: '16px' }}> ▼</span></> : '–', 'votes'],
        ]} />
        <Strip title="Usage" cells={[
          ['From cache', `${pct(cached)}%`, `${cached} answers`],
          ['TechDocs search', `${pct(usedSearch)}%`, `${usedSearch} questions`],
          ['Ops score', `${pct(usedScore)}%`, `${usedScore} questions`],
          ['Abandoned', abandoned, `${pct(abandoned)}% mid-answer`],
        ]} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,360px),1fr))', gap: '16px', marginTop: '16px', alignItems: 'start' }}>
        <Panel title="Model mix"><BarList rows={models} empty="No questions yet." /></Panel>
        <Panel title="Where they ask from" note="top 8"><BarList rows={contexts} empty="No questions yet." /></Panel>
        {feedback && feedback.recent.length > 0 && (
          <Panel title="Recent feedback">
            {feedback.recent.map((f, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '16px minmax(0,1fr) auto', alignItems: 'baseline', gap: '10px', padding: '7px 0', borderBottom: LINE }}>
                <span style={{ fontSize: '11px', color: f.v === 'up' ? 'var(--green)' : 'var(--red)' }}>{f.v === 'up' ? '▲' : '▼'}</span>
                <span title={f.q} style={{ ...ellipsis, fontSize: '13.5px', color: 'var(--ink3)' }}>{f.q || '(no question)'}</span>
                <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>{when(f.ts)}</span>
              </div>
            ))}
          </Panel>
        )}
      </div>

      {injAttempts > 0 && (
        <Panel
          title="Injection attempts"
          note={<>{injAttempts} flagged ({pct(injAttempts)}%) · {injSuspect} suspect · <Link prefetch={false} href={href({ show: 'attacks' })} className="sig-btn h-text-accent" style={{ display: 'inline', color: 'var(--accent)' }}>all of them below</Link></>}
          style={{ marginTop: '16px', borderColor: 'color-mix(in oklch, var(--red) 45%, transparent)' }}
        >
          {injRecent.map((r) => (
            <div key={r.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto auto', alignItems: 'baseline', gap: '12px', padding: '7px 0', borderBottom: LINE }}>
              <span title={r.question} style={{ ...ellipsis, fontSize: '13.5px', color: 'var(--ink3)' }}>{r.question || '(no question)'}</span>
              <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--orange)', whiteSpace: 'nowrap' }}>{(r.injection?.patterns ?? []).join(', ')}</span>
              <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)', whiteSpace: 'nowrap' }}>{when(r.ts)}</span>
            </div>
          ))}
        </Panel>
      )}

      {/* Tools. Counters only (site-logic/telemetry/usageLog), so like downloads this hides without Redis. */}
      {usage && (
        <section style={section}>
          <h2 style={h2}>Tools.</h2>
          <p style={{ margin: '12px 0 0', fontFamily: MONO, fontSize: '12px', lineHeight: 1.7, color: 'var(--dim)' }}>
            Counted since tracking began · a use is a visit where a control was touched
          </p>
          <div style={{ marginTop: '24px' }}>
            <Strip title="Health check" cells={[
              ['RVTools exports', all('estate:rvtools'), `${wk('estate:rvtools')} this week`],
              ['Counter CSVs', all('estate:counters'), `${wk('estate:counters')} this week`],
              ['Live links', all('estate:live'), `${wk('estate:live')} this week`],
              ['Sample runs', all('estate:sample'), `${wk('estate:sample')} this week`],
              ['Reports downloaded', dl(all), `${dl(wk)} this week`],
            ]} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: '16px', marginTop: '16px', alignItems: 'start' }}>
            <Panel title="By tool">
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) repeat(3,56px)', gap: '10px', paddingBottom: '8px', borderBottom: LINE, fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--dim)', textAlign: 'right' }}>
                <span style={{ textAlign: 'left' }}>Tool</span><span>Opened</span><span>Used</span><span>7 days</span>
              </div>
              {toolRows.map(({ t, open, use, week }) => (
                <div key={t} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) repeat(3,56px)', alignItems: 'baseline', gap: '10px', padding: '8px 0', borderBottom: LINE, fontFamily: MONO, fontSize: '12.5px', textAlign: 'right' }}>
                  <span style={{ minWidth: 0, textAlign: 'left' }}>
                    <span style={{ display: 'block', ...ellipsis, fontFamily: 'var(--sig-sans),sans-serif', fontSize: '13.5px', color: 'var(--ink3)' }}>{USAGE_NAMES[t]}</span>
                    {extra[t] && <span style={{ display: 'block', fontSize: '11px', color: 'var(--dim)' }}>{extra[t]}</span>}
                  </span>
                  <span style={{ color: 'var(--mute)' }}>{open.toLocaleString('en-GB')}</span>
                  <span style={{ color: 'var(--ink)' }}>{use.toLocaleString('en-GB')}</span>
                  <span style={{ color: week ? 'var(--accent)' : 'var(--dim)' }}>{week.toLocaleString('en-GB')}</span>
                </div>
              ))}
            </Panel>
            <Panel title="MCP server" note={`${MCP_TOOLS.reduce((n, x) => n + wk(`mcp:${x}`), 0)} calls this week`}>
              <BarList rows={MCP_TOOLS.map((x) => [x, all(`mcp:${x}`)] as [string, number])} empty="No calls yet." />
            </Panel>
          </div>
        </section>
      )}

      {/* Downloads. Counters only (site-logic/telemetry/downloadLog), so this section hides when Redis is not
          configured rather than showing zeroes that would read as "nobody downloaded anything". */}
      {downloads && (
        <section style={section}>
          <h2 style={h2}>Downloads.</h2>
          {/* Calendar days (UTC) from a per-day counter, not the rolling windows the questions use. */}
          <p style={{ margin: '12px 0 0', fontFamily: MONO, fontSize: '12px', lineHeight: 1.7, color: 'var(--dim)' }}>
            {downloads.total.toLocaleString('en-GB')} in all · {dlWithin(downloads.byDay, 1)} today so far · {dlWithin(downloads.byDay, 7)} in the last 7 days · complete pack {packCount}
            {downloads.total > 0 ? ` (${Math.round((packCount / downloads.total) * 100)}%)` : ''}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,360px),1fr))', gap: '16px', marginTop: '24px', alignItems: 'start' }}>
            <Panel title="By file"><BarList rows={downloads.bySlug.map((d) => [DL_NAMES[d.slug] ?? d.slug, d.count])} empty="Nothing downloaded yet." /></Panel>
            <Panel title="Last 30 days"><Bars days={downloads.byDay.map((d) => ({ day: d.day, n: d.count }))} height={140} /></Panel>
            <Panel title="Recent">
              {downloads.recent.length === 0 && <p style={{ margin: 0, fontSize: '14px', color: 'var(--mute)' }}>Nothing yet.</p>}
              {downloads.recent.map((d, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', alignItems: 'baseline', gap: '10px', padding: '7px 0', borderBottom: LINE }}>
                  <span style={{ ...ellipsis, fontSize: '13.5px', color: 'var(--ink3)' }}>{DL_NAMES[d.slug] ?? d.slug}</span>
                  <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>{when(d.ts)}</span>
                </div>
              ))}
            </Panel>
          </div>
        </section>
      )}

      <section id="questions" style={{ ...section, scrollMarginTop: '96px' }}>
        <h2 style={h2}>Questions.</h2>
        <div role="group" aria-label="Show" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '18px' }}>
          {Object.entries(SHOW).map(([k, [name, pred]]) => {
            const on = k === show;
            return (
              <Link key={k} prefetch={false} scroll={false} href={{ ...href(k === 'all' ? {} : { show: k }), hash: 'questions' }} aria-current={on ? 'true' : undefined} className="sig-btn h-accent"
                style={{ padding: '7px 13px', border: `1px solid ${on ? 'var(--accent)' : 'rgba(var(--line-rgb),.16)'}`, borderRadius: '999px', background: on ? 'color-mix(in oklch, var(--accent-fill) 12%, transparent)' : 'none', fontSize: '13px', color: on ? 'var(--ink)' : 'var(--ink3)' }}>
                {name} <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{count(pred).toLocaleString('en-GB')}</span>
              </Link>
            );
          })}
        </div>
        <div style={{ ...panel, marginTop: '16px', overflow: 'hidden' }}>
          {thisWeek.length === 0 && <p style={{ margin: 0, padding: '18px 22px', fontSize: '14.5px', color: 'var(--mute)' }}>None in the last 7 days.</p>}
          {thisWeek.map(row)}
          {older.length > 0 && (
            <details open={!!nParam}>
              <summary className="h-text-accent" style={{ padding: '14px 22px', cursor: 'pointer', fontSize: '14px', color: 'var(--ink3)' }}>
                Older <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{older.length.toLocaleString('en-GB')}</span>
              </summary>
              <div style={{ borderTop: LINE }}>
                {olderListed.map(row)}
                {older.length > olderListed.length && (
                  <Link prefetch={false} scroll={false} href={{ ...href({ ...(show === 'all' ? {} : { show }), n: String(limit + 120) }), hash: 'questions' }} className="sig-btn h-text-accent"
                    style={{ display: 'block', padding: '14px 22px', fontSize: '14px', color: 'var(--ink3)', textAlign: 'left' }}>
                    Show {Math.min(120, older.length - olderListed.length)} more of {older.length.toLocaleString('en-GB')}
                  </Link>
                )}
              </div>
            </details>
          )}
        </div>
      </section>
    </main>
  );
}
