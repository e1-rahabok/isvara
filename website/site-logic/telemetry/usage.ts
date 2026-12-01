import { TOOL_GROUPS } from '@/user-interface/frame/model';

// Tool usage telemetry: which instruments people open and use, what the health check is fed, and
// which MCP tools agents call. Counts only: never a file, a name or a number from what was analysed
// (the health check still reads files in the browser and uploads nothing). This module is the one
// list the API route accepts (anything else is dropped, so a crafted request cannot invent keys),
// the shell tracks and the admin digest names; the counters themselves are site-logic/telemetry/usageLog.ts.
// A tool added to TOOL_GROUPS is tracked with no change here.

const INSTRUMENTS = TOOL_GROUPS.flatMap((g) => g.tools).map(([, , name, , , slug]) => [slug, name] as const);

export const USAGE_NAMES: Record<string, string> = {
  estate: 'Health check',
  assess: 'Score assessment',
  '2am': '2am game',
  ...Object.fromEntries(INSTRUMENTS),
  mcp: 'MCP server',
};

/** What each tracked surface may report. `open` = the page opened, `use` = a control on it was
 *  used at least once during that visit. */
export const USAGE_EVENTS: Record<string, readonly string[]> = {
  estate: ['open', 'use', 'rvtools', 'counters', 'sample', 'live', 'dl-xlsx', 'dl-csv', 'dl-pdf', 'dl-anon', 'fleet'],
  assess: ['open', 'use', 'complete'],
  '2am': ['open', 'use'],
  ...Object.fromEntries(INSTRUMENTS.map(([slug]) => [slug, ['open', 'use']])),
  mcp: ['ask_isvara', 'ops_score', 'health_check', 'fleet_view'],
};

const own = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
export const isUsage = (tool: string, event: string) => own(USAGE_EVENTS, tool) && USAGE_EVENTS[tool].includes(event);

/** The tracked surface a path belongs to, or null. */
export function usageTool(pathname: string | null): string | null {
  if (!pathname) return null;
  // The health check is counted under its first key, estate, so its stored counts stay one series.
  if (/^\/health-check\/?$/.test(pathname)) return 'estate';
  const top = pathname.match(/^\/(assess|2am)\/?$/);
  if (top) return top[1];
  const tool = pathname.match(/^\/tools\/([a-z0-9-]+)\/?$/);
  return tool && own(USAGE_EVENTS, tool[1]) ? tool[1] : null;
}

/** Browser only. Fire and forget: a beacon survives navigation, and a failure is never seen. */
export function track(tool: string, event: string): void {
  try {
    if (!isUsage(tool, event)) return;
    const body = JSON.stringify({ t: tool, e: event });
    if (navigator.sendBeacon?.('/api/usage', new Blob([body], { type: 'application/json' }))) return;
    void fetch('/api/usage', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {});
  } catch {
    /* telemetry never affects the page */
  }
}
