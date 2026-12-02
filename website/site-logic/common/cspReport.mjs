// A script-policy violation report (R-PROTECT-009), reduced to one log line: the directive and the blocked
// address without its query or fragment. The page's address, the sample of the blocked text and the visitor's
// address are never read into the line.

const DIRECTIVE = /^[a-z][a-z-]{1,40}$/;
const KEYWORD = /^[a-z]{2,16}$/;

/** The report's own fields, from the old report-uri body or the Reporting API's, or null for anything else. */
function fieldsOf(body) {
  if (body && typeof body === 'object' && !Array.isArray(body) && body['csp-report'] && typeof body['csp-report'] === 'object') {
    const r = body['csp-report'];
    return { directive: r['effective-directive'] ?? r['violated-directive'], blocked: r['blocked-uri'] };
  }
  const first = Array.isArray(body) ? body.find((e) => e && e.type === 'csp-violation' && e.body && typeof e.body === 'object') : null;
  if (first) return { directive: first.body.effectiveDirective ?? first.body.violatedDirective, blocked: first.body.blockedURL };
  return null;
}

/** The blocked thing as an address without query and fragment, or a keyword (inline, eval, data, blob) the browser gives. */
export function blockedAddress(blocked) {
  if (typeof blocked !== 'string' || !blocked) return 'unknown';
  if (KEYWORD.test(blocked)) return blocked;
  try {
    const u = new URL(blocked);
    if (u.protocol === 'data:' || u.protocol === 'blob:') return u.protocol.slice(0, -1);
    return `${u.origin}${u.pathname}`.slice(0, 200);
  } catch {
    return 'unknown';
  }
}

/** The log line of a report body, or null when the body is no violation report. */
export function reportLine(body) {
  const f = fieldsOf(body);
  if (!f) return null;
  const directive = typeof f.directive === 'string' ? f.directive.split(/\s+/)[0] : '';
  return `csp-violation directive=${DIRECTIVE.test(directive) ? directive : 'unknown'} blocked=${blockedAddress(f.blocked)}`;
}
