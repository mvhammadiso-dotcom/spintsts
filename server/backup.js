// To'liq zaxira: baza (db.json) + creator yuklagan rasmlar (sovg'a/butilka/ramka/chat ramka), ikonlar va stol fonlari — bitta zip.
// Tiklash: zip (yoki eski db.json) faylini botga «/restore» izohi bilan yuborish.
const fs = require('fs'), path = require('path'), D = require('./db'), { zip, unzip } = require('./zip');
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
function restore(buf, name) {
  let j, files = 0;
  if (/\.json$/i.test(name || '') || buf[0] === 0x7b) j = JSON.parse(buf.toString('utf8'));   // eski zaxira: faqat db.json
  else {
    const ents = unzip(buf), dbe = ents.find(e => e.name === 'db.json'); if (!dbe) throw new Error("zip ichida db.json yo'q");
    j = JSON.parse(dbe.data.toString('utf8')); if (!j || typeof j.users !== 'object') throw new Error('db.json emas');
    for (const e of ents) {
      const parts = e.name.split('/'); if (parts.length !== 2) continue; const [d, f] = parts, def = DIRS.find(x => x[0] === d);
      if (!def || !def[1].test(f)) continue;
      fs.mkdirSync(path.join(D.DIR, d), { recursive: true }); fs.writeFileSync(path.join(D.DIR, d, f), e.data); files++;
    }
  }
  if (!j || typeof j.users !== 'object') throw new Error('db.json emas');
  D.replaceAll(j); return { users: Object.keys(j.users).length, files };
}
module.exports = { build, restore };
