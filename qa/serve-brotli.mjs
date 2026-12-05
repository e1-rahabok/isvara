// Serves a running `next start` the way Vercel serves a visitor: text answers are compressed with Brotli when the browser accepts it
// (R-PERF-001: the limits are measured as production serves the pages). `next start` itself only knows gzip.
//
//   node qa/serve-brotli.mjs <listen port> <next start port>
//
// Lighthouse asks for gzip, deflate and Brotli; the page gets Brotli. Anything that is not text goes through as it is.
import http from 'node:http'
import http2 from 'node:http2'
import { readFileSync } from 'node:fs'
import zlib from 'node:zlib'

const [listen, upstream] = process.argv.slice(2, 4).map(Number)
const [keyFile, certFile] = process.argv.slice(4)
if (!listen || !upstream) { console.error('usage: node qa/serve-brotli.mjs <listen port> <next start port>'); process.exit(2) }
const TEXT = /^(text\/|application\/(javascript|json|xml|manifest\+json)|image\/svg\+xml)/

const handler = (req, res) => {
  const wantsBrotli = /\bbr\b/.test(String(req.headers['accept-encoding'] ?? ''))
  const headers = Object.fromEntries(Object.entries(req.headers).filter(([k]) => !k.startsWith(':')))
  Object.assign(headers, { host: `localhost:${upstream}`, 'accept-encoding': 'identity' })
  const up = http.request({ host: '127.0.0.1', port: upstream, path: req.url, method: req.method, headers }, (r) => {
    const out = { ...r.headers }
    for (const h of ['connection', 'keep-alive', 'transfer-encoding', 'upgrade', 'proxy-connection']) delete out[h]
    if (!wantsBrotli || !TEXT.test(String(out['content-type'] ?? '')) || out['content-encoding'] || r.statusCode === 204 || r.statusCode === 304 || req.method === 'HEAD') {
      res.writeHead(r.statusCode ?? 502, out)
      r.pipe(res)
      return
    }
    delete out['content-length']
    out['content-encoding'] = 'br'
    out.vary = [out.vary, 'Accept-Encoding'].filter(Boolean).join(', ')
    res.writeHead(r.statusCode ?? 502, out)
    r.pipe(zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 } })).pipe(res)
  })
  up.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end() })
  req.pipe(up)
}
const server = keyFile && certFile
  ? http2.createSecureServer({ key: readFileSync(keyFile), cert: readFileSync(certFile), allowHTTP1: true }, handler)
  : http.createServer(handler)
server.listen(listen, () => console.log(`${keyFile ? 'HTTP/2 + ' : ''}brotli front on ${listen}, next start on ${upstream}`))
