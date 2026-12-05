// T-PROTECT-009e (R-PROTECT-009): a violation report with a query string and a page text in it is logged with neither.
import { reportLine } from '../build/website/site-logic/common/cspReport.mjs'

let bad = 0
const expect = (ok, msg) => { if (!ok) { bad++; console.error('FAIL ' + msg) } }

const old = {
  'csp-report': {
    'document-uri': 'https://isvara.io/page?q=secret-question#frag',
    'blocked-uri': 'https://evil.example/x.js?token=abc123&u=me',
    'effective-directive': 'script-src-elem',
    'violated-directive': "script-src-elem 'self'",
    'script-sample': 'alert("the visitor typed my-password-123")',
    'original-policy': "default-src 'self'",
  },
}
let line = reportLine(old)
expect(line === 'csp-violation directive=script-src-elem blocked=https://evil.example/x.js', '009e: old format gave ' + line)
for (const secret of ['secret-question', 'abc123', 'my-password', 'token', 'q=', 'isvara.io', 'frag']) expect(!String(line).includes(secret), `009e: the line holds "${secret}": ${line}`)

const modern = [{ type: 'csp-violation', url: 'https://isvara.io/ask?draft=hello', body: { effectiveDirective: 'img-src', blockedURL: 'https://cdn.example/a.png?x=1#y', sample: 'page text', documentURL: 'https://isvara.io/ask?draft=hello' } }]
line = reportLine(modern)
expect(line === 'csp-violation directive=img-src blocked=https://cdn.example/a.png', '009e: Reporting API format gave ' + line)
for (const secret of ['hello', 'page text', 'x=1', 'draft', 'isvara.io']) expect(!String(line).includes(secret), `009e: the line holds "${secret}": ${line}`)

expect(reportLine({ 'csp-report': { 'blocked-uri': 'inline', 'effective-directive': 'script-src-elem' } }) === 'csp-violation directive=script-src-elem blocked=inline', '009e: an inline violation was not logged as inline')
expect(reportLine({ 'csp-report': { 'blocked-uri': 'data:text/javascript,alert(1)', 'effective-directive': 'script-src' } }) === 'csp-violation directive=script-src blocked=data', '009e: a data address kept its content')
line = reportLine({ 'csp-report': { 'blocked-uri': 'https://x.example/a\nforged', 'effective-directive': 'script-src\nforged log line' } })
expect(line && !line.includes('\n'), '009e: a newline reached the log line: ' + JSON.stringify(line))
expect(reportLine('not a report') === null && reportLine(null) === null && reportLine([]) === null && reportLine({}) === null, '009e: a body that is no report gave a line')
if (bad) process.exit(1)
console.log('test:csp-report: a report is logged with its directive and the blocked address, and with no query, fragment, page address or page text')
