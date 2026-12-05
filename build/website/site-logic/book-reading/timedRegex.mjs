// A reader's regular expression runs inside a V8 context with a time limit (R-CONTENT-013), so a pattern that backtracks
// without end, such as (a|aa)+$, is stopped and never blocks the server. Server only: it uses node:vm.
import vm from 'node:vm'

/** Returns test(re, text). The whole search shares `budgetMs`; when it is spent the next call throws. */
export function timedTest(budgetMs = 1000) {
  const ctx = vm.createContext({ re: null, s: '' })
  const script = new vm.Script('re.test(s)')
  const end = Date.now() + budgetMs
  const run = (re, text) => {
    const left = end - Date.now()
    if (left <= 0) throw new Error('regex budget spent')
    ctx.re = re
    ctx.s = text
    return script.runInContext(ctx, { timeout: left })
  }
  // Each run with a time limit starts a watchdog (about 0.1 ms), so a scan of thousands of texts one by one spent its budget on that
  // alone on a slow runner. matchAll tests every text in one run, under the same shared limit.
  const loop = new vm.Script('(function () { var o = new Array(all.length); for (var i = 0; i < all.length; i++) o[i] = re.test(all[i]); return o })()')
  run.matchAll = (re, texts) => {
    const left = end - Date.now()
    if (left <= 0) throw new Error('regex budget spent')
    ctx.re = re
    ctx.all = texts
    return loop.runInContext(ctx, { timeout: left })
  }
  return run
}
