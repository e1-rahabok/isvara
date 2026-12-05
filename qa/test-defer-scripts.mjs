// R-PERF-001, T-PERF-001d: a built Book page holds its async scripts until the first frame is drawn, and nothing else about its scripts changes.
import { deferScripts, LOADER } from '../build/website/site-logic/common/deferScripts.mjs'
import { loadsOf } from './check-bundle-size.mjs'
import { scriptHashes } from '../build/website/site-logic/common/cspHashes.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const page = '<html><head><link rel="preload" as="script" fetchPriority="low" href="/_next/static/chunks/webpack-1.js"/><script src="/_next/static/chunks/webpack-1.js" id="_R_" async=""></script><script src="/_next/static/chunks/poly.js" noModule=""></script></head><body><p>text</p><script>self.__next_f.push([1,"x"])</script><script src="/_next/static/chunks/main-2.js" async=""></script></body></html>'
const out = deferScripts(page)
expect(!/<script src=/.test(out.replace(/<script src="\/_next\/static\/chunks\/poly\.js" noModule=""><\/script>/, '')), 'no async script is left as a script that runs at once')
expect((out.match(/<script type="text\/deferred"/g) ?? []).length === 2, 'both async scripts are held')
expect(out.includes('id="_R_"'), 'the id of a held script is kept')
expect(out.includes('noModule=""'), 'a noModule script is left as it was')
expect(!/rel="preload" as="script"/.test(out), 'the early fetch of a script is removed')
expect(out.indexOf('self.__next_f') < out.indexOf(LOADER), 'the loader comes after the page data')
expect(scriptHashes(out).length === 2, 'the loader is an inline script the policy can hash')
expect(deferScripts(out) === out, 'a second run changes nothing')
expect(deferScripts('<html><body><p>x</p></body></html>') === '<html><body><p>x</p></body></html>', 'a page with no async script is returned as it is')
expect(new Set((out.match(/src="[^"]+"/g) ?? [])).size === 3, 'the same three files are named')
if (problems.length) { for (const p of problems) console.error(`FAIL ${p}`); process.exit(1) }
console.log('test:defer-scripts: T-PERF-001d passes')
