// To'liq zaxira: baza (db.json) + creator yuklagan rasmlar (sovg'a/butilka/ramka/chat ramka), ikonlar va stol fonlari — bitta zip.
// Tiklash: zip (yoki eski db.json) faylini botga «/restore» izohi bilan yuborish.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), D = require('./db'), { zip, unzip } = require('./zip');
// papka va ruxsat etilgan fayl nomlari (boshqa narsa yozilmaydi — xavfsizlik)
const DIRS = [['items', /^[a-z0-9_]{1,48}~[0-9a-f]{12}(_[LMR])?\.(png|webp|jpg)$/], ['icons', /^ic_[0-9a-f]{16}\.(png|webp|jpg)$/], ['media', /^bg_[0-9a-f]{16}\.(png|webp|jpg)$/]];
const LIM = 19 * 1024 * 1024;   // Telegram bot 20 MB gacha faylni yuklab ola oladi — tiklash ishlashi uchun
function build() {
  D.save(); const files = [{ name: 'db.json', data: Buffer.from(JSON.stringify(D.db)) }]; let tot = files[0].data.length, n = 0, skipped = 0;
  for (const [d, rx] of DIRS) {
    let list = []; try { list = fs.readdirSync(path.join(D.DIR, d)).filter(f => rx.test(f)); } catch {}
    for (const f of list) { let b; try { b = fs.readFileSync(path.join(D.DIR, d, f)); } catch { continue; }
      if (tot + b.length > LIM) { skipped++; continue; } files.push({ name: d + '/' + f, data: b }); tot += b.length; n++; }
  }
  return { buf: zip(files), n, skipped };
}
// rasm papkalaridagi fayllar ro'yxati — o'zgarganini bilish uchun (to'liq zaxira faqat shunda qayta yuboriladi)
function list() { const out = []; for (const [d, rx] of DIRS) { try { for (const f of fs.readdirSync(path.join(D.DIR, d))) if (rx.test(f)) out.push(d + '/' + f); } catch {} } return out.sort(); }
const sig = () => { const l = list(); return l.length ? crypto.createHash('sha1').update(l.join('|')).digest('hex').slice(0, 16) : ''; };
// avto-nusxa: faqat baza, siqilgan (kichik — tez-tez yangilanadi)
function dbGz() { const s = JSON.stringify(D.db), hash = crypto.createHash('sha1').update(s).digest('hex');   // siqish alohida oqimda — server qotmaydi
  return new Promise((ok, no) => zlib.gzip(s, (e, buf) => e ? no(e) : ok({ buf, hash }))); }
// opt.merge — tiklash paytida yangi kirganlar o'chmaydi; opt.filesOnly — faqat rasmlar (baza tegilmaydi)
function restore(buf, name, opt = {}) {
  let j, files = 0;
  if (buf[0] === 0x1f && buf[1] === 0x8b) buf = zlib.gunzipSync(buf);   // avto-nusxa (.json.gz)
  if (/\.json(\.gz)?$/i.test(name || '') || buf[0] === 0x7b) { if (opt.filesOnly) return { users: 0, files: 0 }; j = JSON.parse(buf.toString('utf8')); }   // eski zaxira: faqat db.json
  else {
    const ents = unzip(buf), dbe = ents.find(e => e.name === 'db.json'); if (!dbe) throw new Error("zip ichida db.json yo'q");
    if (!opt.filesOnly) { j = JSON.parse(dbe.data.toString('utf8')); if (!j || typeof j.users !== 'object') throw new Error('db.json emas'); }
    for (const e of ents) {
      const parts = e.name.split('/'); if (parts.length !== 2) continue; const [d, f] = parts, def = DIRS.find(x => x[0] === d);
      if (!def || !def[1].test(f)) continue;
      fs.mkdirSync(path.join(D.DIR, d), { recursive: true }); fs.writeFileSync(path.join(D.DIR, d, f), e.data); files++;
    }
  }
  if (opt.filesOnly) return { users: 0, files };
  if (!j || typeof j.users !== 'object') throw new Error('db.json emas');
  const cur = opt.merge ? D.db.users : null;
  D.replaceAll(j);
  if (cur) for (const k of Object.keys(cur)) if (!D.db.users[k]) D.db.users[k] = cur[k];
  return { users: Object.keys(D.db.users).length, files };
}
module.exports = { build, restore, sig, dbGz };
