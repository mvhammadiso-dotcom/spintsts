// Statik fayllar — tez yuklanishi uchun:
//  • matnli fayllar (js/css/html/svg/json) brotli yoki gzip bilan siqiladi (bir marta, xotirada saqlanadi)
//  • ETag + 304: o'zgarmagan fayl qayta yuklanmaydi
//  • index.html ichidagi css/js havolalariga mazmun xeshi qo'shiladi (?v=…) — ular 1 yil keshlanadi,
//    fayl o'zgarsa xesh ham o'zgaradi va Telegram darhol yangisini oladi
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const TXT = /\.(js|css|html|svg|json|txt|md)$/i;
const cache = new Map();   // fayl -> { mt, size, body, etag, br, gz }
const hash = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);
function entry(f, st, transform) {
  let c = cache.get(f);
  if (c && c.mt === st.mtimeMs && c.size === st.size && !transform) return c;
  let body = fs.readFileSync(f); if (transform) body = Buffer.from(transform(body.toString('utf8')));
  if (c && c.etag === '"' + hash(body) + '"') { c.mt = st.mtimeMs; c.size = st.size; return c; }
  c = { mt: st.mtimeMs, size: st.size, body, etag: '"' + hash(body) + '"', br: null, gz: null }; cache.set(f, c); return c;
}
// index.html: <link href="css/app.css"> va <script src="js/x.js"> -> ?v=<xesh>
function verOf(pub, rel) { try { const f = path.join(pub, rel), st = fs.statSync(f); return hash(entry(f, st).body); } catch { return ''; } }
const indexT = pub => s => s.replace(/(href|src)="((?:css|js)\/[^"?]+\.(?:css|js))"/g, (m, a, rel) => { const v = verOf(pub, rel); return v ? `${a}="${rel}?v=${v}"` : m; })
  .replace(/'(js\/[^'?]+\.js)'/g, (m, rel) => { const v = verOf(pub, rel); return v ? `'${rel}?v=${v}'` : m; });   // ichki skriptdagi lug'at fayllari
function serve(req, res, pub, p, mime, query) {
  const f = path.join(pub, p);
  if (!f.startsWith(pub)) { res.writeHead(403); return res.end(); }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end('404'); }
    const ext = path.extname(f).toLowerCase(), type = mime[ext] || 'application/octet-stream', isIdx = p === '/index.html';
    const cc = isIdx ? 'no-cache' : (/[?&]v=/.test(query || '') && /\.(js|css)$/.test(ext)) ? 'public, max-age=31536000, immutable'
      : /^\/(img|sfx|fonts)\//.test(p) ? 'public, max-age=604800' : 'no-cache';
    const h = { 'Content-Type': type, 'Cache-Control': cc };
    if (!TXT.test(ext)) {   // rasm/ovoz: oqim bilan, ETag — hajm+vaqt
      const etag = '"' + st.size.toString(36) + '-' + Math.floor(st.mtimeMs).toString(36) + '"'; h.ETag = etag;
      if (req.headers['if-none-match'] === etag) { res.writeHead(304, h); return res.end(); }
      h['Content-Length'] = st.size; res.writeHead(200, h); if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(f).on('error', () => res.end()).pipe(res);
    }
    let c; try { c = entry(f, st, isIdx ? indexT(pub) : null); } catch { res.writeHead(404); return res.end('404'); }
    h.ETag = c.etag; h.Vary = 'Accept-Encoding';
    if (req.headers['if-none-match'] === c.etag) { res.writeHead(304, h); return res.end(); }
    const ae = String(req.headers['accept-encoding'] || ''); let b = c.body;
    if (b.length > 600) {
      if (/\bbr\b/.test(ae)) { c.br = c.br || zlib.brotliCompressSync(c.body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 10, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: c.body.length } }); b = c.br; h['Content-Encoding'] = 'br'; }
      else if (/\bgzip\b/.test(ae)) { c.gz = c.gz || zlib.gzipSync(c.body, { level: 9 }); b = c.gz; h['Content-Encoding'] = 'gzip'; }
    }
    h['Content-Length'] = b.length; res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : b);
  });
}
module.exports = { serve };
