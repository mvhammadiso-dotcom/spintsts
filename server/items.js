// Creator: sovg'a, butilka, ramka va chat/ism ramkalari uchun o'z rasmlari.
// Rasmlar DATA_DIR/items da saqlanadi (deploydan keyin ham qoladi) va /img/x/<fayl> orqali beriladi.
// Fayl nomi: <asos>~<xesh>[_L|_M|_R].<kengaytma>, masalan g044_1_drk~a1b2c3d4e5f6.png
// (asos sovg'a fayli nomi bo'lgani uchun _kis, _hop va ovoz turi kabi belgilar saqlanadi)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { DIR } = require('./db');
const XDIR = path.join(DIR, 'items'); try { fs.mkdirSync(XDIR, { recursive: true }); } catch {}
const EXT = { 'image/png': '.png', 'image/webp': '.webp', 'image/jpeg': '.jpg' }, CT = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const NAME = /^[a-z0-9_]{1,48}~[0-9a-f]{12}(_[LMR])?\.(png|webp|jpg)$/;
const base = s => String(s || '').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9_]/g, '').slice(0, 48);
const exists = f => NAME.test(String(f || '')) && fs.existsSync(path.join(XDIR, f));
// to'g'ri fayl va to'g'ri asos (boshqa narsaning rasmi aralashib ketmasin)
const okFile = (f, b, part = '') => exists(f) && String(f).startsWith(b + '~') && (part ? String(f).includes('_' + part + '.') : !/_[LMR]\./.test(f));

function upload(req, res, json, b0, part) {
  const ext = EXT[String(req.headers['content-type'] || '').split(';')[0].trim()], b = base(b0), pt = /^[LMR]$/.test(part || '') ? part : '';
  if (!ext) { req.resume(); return json(res, { ok: false, msg: 'Faqat rasm (png, webp, jpg)' }, 415); }
  if (!b) { req.resume(); return json(res, { ok: false, msg: 'Nom xato' }, 400); }
  const LIM = 2 * 1024 * 1024, chunks = []; let n = 0, bad = false;
  req.on('data', c => { n += c.length; if (n > LIM) { if (!bad) { bad = true; json(res, { ok: false, msg: 'Rasm 2 MB dan katta' }, 413); req.destroy(); } } else chunks.push(c); });
  req.on('end', () => {
    if (bad) return; const buf = Buffer.concat(chunks); if (buf.length < 100) return json(res, { ok: false, msg: "Rasm bo'sh" }, 400);
    const file = `${b}~${crypto.createHash('sha1').update(buf).digest('hex').slice(0, 12)}${pt ? '_' + pt : ''}${ext}`;
    try { fs.writeFileSync(path.join(XDIR, file), buf); } catch { return json(res, { ok: false, msg: "Saqlab bo'lmadi" }, 500); }
    json(res, { ok: true, file, url: 'img/x/' + file });
  });
}
function serve(req, res, name) {
  if (!NAME.test(name)) { res.writeHead(404); return res.end(); }
  fs.readFile(path.join(XDIR, name), (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': CT[path.extname(name)], 'Cache-Control': 'public, max-age=31536000, immutable' }); res.end(d); });
}
// PNG o'lchami (sarlavhadan): ramka ma'lumoti rasmning o'ziga mos kelishini tekshirish uchun
function dims(f) { try { const fd = fs.openSync(path.join(XDIR, f), 'r'), b = Buffer.alloc(24); fs.readSync(fd, b, 0, 24, 0); fs.closeSync(fd);
  return b.toString('ascii', 1, 4) === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; } catch { return null; } }
module.exports = { upload, serve, exists, okFile, base, dims, XDIR };
