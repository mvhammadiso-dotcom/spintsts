// Audio treklar: Telegram (profil musiqalari va botga yuborilgan audio) hamda telefondan yuklangan fayllar.
// Fayllar DATA_DIR/media ichida saqlanadi va <audio> uchun Range so'rovlari bilan beriladi.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { db, touch, DIR } = require('./db');
const MDIR = path.join(DIR, 'media');
try { fs.mkdirSync(MDIR, { recursive: true }); } catch {}
const MAX = 20 * 1024 * 1024;                                   // Telegram getFile ham 20 MB gacha beradi
const CAP = (+process.env.MEDIA_CAP_MB || 300) * 1024 * 1024;   // papka hajmi chegarasi
const EXT = { '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.mp4': 'audio/mp4', '.aac': 'audio/aac', '.ogg': 'audio/ogg', '.oga': 'audio/ogg', '.opus': 'audio/ogg', '.wav': 'audio/wav', '.flac': 'audio/flac', '.webm': 'audio/webm' };
const VEXT = { '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm', '.mkv': 'video/x-matroska' };
const tracks = () => db.tracks || (db.tracks = {});
const hid = k => crypto.createHash('sha1').update(k).digest('hex').slice(0, 12);
function reg(t) {
  const id = hid(t.key), T = tracks();
  if (!T[id]) T[id] = { title: String(t.title || 'Musiqa').slice(0, 120), perf: String(t.perf || '').slice(0, 80), dur: t.dur || 0 };
  if (t.fid) T[id].fid = t.fid; if (t.file) T[id].file = t.file;
  touch(); return id;
}
const view = id => { const t = tracks()[id]; return t ? { id, title: t.title, perf: t.perf || '', dur: t.dur || 0 } : null; };
const addTo = (u, key, id) => { u[key] = [id, ...(u[key] || []).filter(x => x !== id)].slice(0, 60); touch(); };
const listOf = (u, key) => (u[key] || []).map(view).filter(Boolean);
// musiqa kanali (m.): kanalga joylangan musiqalar — bot kanalda admin bo'lsa yangi postlar o'zi qo'shiladi
const mch = () => { const d = db.mch || (db.mch = {}); d.ch = d.ch || process.env.MUSIC_CHANNEL || '@mrlistm'; d.list = d.list || []; d.vlist = d.vlist || []; d.pos = d.pos || {}; return d; };
const chMatch = chat => { if (!chat) return false; const c = mch().ch; return /^@/.test(c) ? String(chat.username || '').toLowerCase() === c.slice(1).toLowerCase() : String(chat.id) === c; };
function chAdd(a, mid) { const id = fromTg(a), d = mch(); d.list = [id, ...d.list.filter(x => x !== id)].slice(0, 1000); if (mid) { d.pos[id] = mid; d.maxId = Math.max(d.maxId || 0, mid); } touch(); return id; }
// kanal videolari (20 MB gacha — bot yuklab bera oladi): video bo'limidagi «Kanal»ga
function chAddV(v, cap, mid) {
  if (!v || (v.file_size || 0) > MAX) return null; const d = mch();
  const title = String(cap || v.file_name || 'Video').split('\n')[0].replace(/\.[^.]+$/, '').trim().slice(0, 120) || 'Video';
  const id = reg({ key: 'tgv:' + (v.file_unique_id || v.file_id), fid: v.file_id, title, dur: v.duration || 0 }), T = tracks()[id];
  T.v = 1; const th = v.thumbnail || v.thumb; if (th) T.th = th.file_id;
  d.vlist = [id, ...d.vlist.filter(x => x !== id)].slice(0, 500); if (mid) { d.pos[id] = mid; d.maxId = Math.max(d.maxId || 0, mid); } touch(); return id;
}
// kanal tartibi: yangisi tepada (eski postlar import qilinganda ham)
function sortCh() { const d = mch(), P = d.pos, k = id => P[id] || 1e12; d.list.sort((a, b) => k(b) - k(a)); d.vlist.sort((a, b) => k(b) - k(a)); touch(); }
const vview = id => { const t = tracks()[id]; return t && t.v ? { id, title: t.title, dur: t.dur || 0, tg: 1, th: t.th ? 1 : 0 } : null; };
// musiqa: eng ko'p qo'yilganlar (🔥)
function aplay(id) { const P = db.aplays || (db.aplays = {}); P[id] = (P[id] || 0) + 1; touch(); }
const apop = () => Object.entries(db.aplays || {}).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([id, n]) => Object.assign(view(id) || {}, { n })).filter(x => x.id);
const fromTg = a => reg({ key: 'tg:' + (a.file_unique_id || a.file_id), fid: a.file_id, title: a.title || (a.file_name || 'Audio').replace(/\.[^.]+$/, ''), perf: a.performer || '', dur: a.duration || 0 });

function prune() {
  try {
    const fl = fs.readdirSync(MDIR).map(f => { const s = fs.statSync(path.join(MDIR, f)); return { f, size: s.size, t: s.mtimeMs }; }).sort((a, b) => a.t - b.t);
    let sum = fl.reduce((a, b) => a + b.size, 0);
    for (const x of fl) {
      if (sum <= CAP) break; fs.unlinkSync(path.join(MDIR, x.f)); sum -= x.size;
      for (const [id, t] of Object.entries(tracks())) if (t.file === x.f) delete t.file;   // telefon fayli o'chdi
    }
  } catch {}
}
// telefondan yuklash: so'rov tanasi = audio fayl (x-name sarlavhasida nomi)
function upload(req, res, u, json) {
  let name = 'Musiqa'; try { name = decodeURIComponent(String(req.headers['x-name'] || 'Musiqa')); } catch {}
  const ext = (path.extname(name) || '').toLowerCase();
  if (!EXT[ext]) { req.resume(); return json(res, { ok: false, msg: 'Faqat audio fayl (mp3, m4a, ogg, wav, flac)' }, 415); }
  if (+req.headers['content-length'] > MAX) { req.resume(); return json(res, { ok: false, msg: 'Fayl 20 MB dan katta' }, 413); }
  const tmp = path.join(MDIR, '.up_' + crypto.randomBytes(6).toString('hex')), out = fs.createWriteStream(tmp), h = crypto.createHash('sha1');
  let n = 0, bad = false;
  req.on('data', c => { n += c.length; if (n > MAX && !bad) { bad = true; req.unpipe(out); out.destroy(); fs.unlink(tmp, () => {}); json(res, { ok: false, msg: 'Fayl 20 MB dan katta' }, 413); req.destroy(); } else h.update(c); });
  req.pipe(out);
  out.on('finish', () => {
    if (bad) return; if (n < 1000) { fs.unlink(tmp, () => {}); return json(res, { ok: false, msg: "Fayl bo'sh" }, 400); }
    const dig = h.digest('hex').slice(0, 16), file = 'u_' + dig + ext;
    fs.rename(tmp, path.join(MDIR, file), e => {
      if (e) return json(res, { ok: false, msg: 'Saqlab bo\'lmadi' }, 500);
      const id = reg({ key: 'up:' + dig, file, title: name.replace(/\.[^.]+$/, '') });
      addTo(u, 'ups', id); prune(); json(res, { ok: true, track: view(id) });
    });
  });
  out.on('error', () => { if (!bad) { bad = true; json(res, { ok: false, msg: 'Yuklash xatosi' }, 500); } });
}
// Telegram faylini bir marta yuklab olib keshlaymiz
const pending = new Map();
async function local(id) {
  const t = tracks()[id]; if (!t) return null;
  if (t.file && fs.existsSync(path.join(MDIR, t.file))) return path.join(MDIR, t.file);
  if (!t.fid || !process.env.BOT_TOKEN) return null;
  if (pending.has(id)) return pending.get(id);
  const p = (async () => {
    const link = await require('./bot').fileLink(t.fid); if (!link) return null;
    const ex0 = (path.extname(link.path) || '').toLowerCase(), ext = t.v ? (VEXT[ex0] ? ex0 : '.mp4') : EXT[ex0] ? ex0 : '.mp3';
    const r = await fetch(link.url, { signal: AbortSignal.timeout(60000) }); if (!r.ok) return null;
    const buf = Buffer.from(await r.arrayBuffer()); if (buf.length > MAX) return null;
    const file = 'tg_' + id + ext; fs.writeFileSync(path.join(MDIR, file), buf); t.file = file; touch(); prune();
    return path.join(MDIR, file);
  })().catch(() => null).finally(() => pending.delete(id));
  pending.set(id, p); return p;
}
async function serve(req, res, id) {
  const f = /^[0-9a-f]{12}$/.test(id) ? await local(id) : null;
  if (!f) { res.writeHead(404); return res.end(); }
  let st; try { st = fs.statSync(f); } catch { res.writeHead(404); return res.end(); }
  const t0 = tracks()[id], ex = path.extname(f).toLowerCase(), type = (t0 && t0.v ? VEXT[ex] || 'video/mp4' : EXT[ex]) || 'audio/mpeg', m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  const head = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=3600' };
  if (m) {
    let s = m[1] ? +m[1] : st.size - (+m[2] || 0), e = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
    if (!(s >= 0 && s <= e)) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${s}-${e}/${st.size}`, 'Content-Length': e - s + 1 });
    return fs.createReadStream(f, { start: s, end: e }).pipe(res);
  }
  res.writeHead(200, { ...head, 'Content-Length': st.size }); fs.createReadStream(f).pipe(res);
}
// stol foni rasmi (telefondan): jpg/png/webp, 4 MB gacha
const BGX = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }, BGT = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const bgOk = url => { const mm = /^\/media\/bg\/(bg_[0-9a-f]{16}\.(jpg|png|webp))$/.exec(url || ''); return !!(mm && fs.existsSync(path.join(MDIR, mm[1]))); };
function bgUpload(req, res, json) {
  const ext = BGX[String(req.headers['content-type'] || '').split(';')[0].trim()];
  if (!ext) { req.resume(); return json(res, { ok: false, msg: 'Faqat rasm (jpg, png, webp)' }, 415); }
  const LIM = 4 * 1024 * 1024, chunks = []; let n = 0, bad = false;
  req.on('data', c => { n += c.length; if (n > LIM) { if (!bad) { bad = true; json(res, { ok: false, msg: 'Rasm 4 MB dan katta' }, 413); req.destroy(); } } else chunks.push(c); });
  req.on('end', () => {
    if (bad) return; const buf = Buffer.concat(chunks); if (buf.length < 500) return json(res, { ok: false, msg: "Rasm bo'sh" }, 400);
    const file = 'bg_' + crypto.createHash('sha1').update(buf).digest('hex').slice(0, 16) + ext;
    try { fs.writeFileSync(path.join(MDIR, file), buf); } catch { return json(res, { ok: false, msg: 'Saqlab bo\'lmadi' }, 500); }
    prune(); json(res, { ok: true, url: '/media/bg/' + file });
  });
}
// creator ikonlari: alohida papka (DATA_DIR/icons), avtomatik tozalanmaydi; 1 MB gacha, faqat rasm
const IDIR = path.join(DIR, 'icons'); try { fs.mkdirSync(IDIR, { recursive: true }); } catch {}
function icUpload(req, res, json) {
  const ext = BGX[String(req.headers['content-type'] || '').split(';')[0].trim()];
  if (!ext) { req.resume(); return json(res, { ok: false, msg: 'Faqat rasm (png, webp, jpg)' }, 415); }
  const LIM = 1024 * 1024, chunks = []; let n = 0, bad = false;
  req.on('data', c => { n += c.length; if (n > LIM) { if (!bad) { bad = true; json(res, { ok: false, msg: 'Ikon 1 MB dan katta' }, 413); req.destroy(); } } else chunks.push(c); });
  req.on('end', () => {
    if (bad) return; const buf = Buffer.concat(chunks); if (buf.length < 100) return json(res, { ok: false, msg: "Rasm bo'sh" }, 400);
    const file = 'ic_' + crypto.createHash('sha1').update(buf).digest('hex').slice(0, 16) + ext;
    try { fs.writeFileSync(path.join(IDIR, file), buf); } catch { return json(res, { ok: false, msg: "Saqlab bo'lmadi" }, 500); }
    json(res, { ok: true, url: '/media/ic/' + file });
  });
}
function icServe(req, res, name) {
  if (!/^ic_[0-9a-f]{16}\.(jpg|png|webp)$/.test(name)) { res.writeHead(404); return res.end(); }
  fs.readFile(path.join(IDIR, name), (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': BGT[path.extname(name)], 'Cache-Control': 'public, max-age=604800, immutable' }); res.end(d); });
}
function bgServe(req, res, name) {
  if (!/^bg_[0-9a-f]{16}\.(jpg|png|webp)$/.test(name)) { res.writeHead(404); return res.end(); }
  fs.readFile(path.join(MDIR, name), (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': BGT[path.extname(name)], 'Cache-Control': 'public, max-age=86400' }); res.end(d); });
}
// shaxsiy xabarlar uchun rasm va ovozli xabarlar (3 MB gacha)
const DMX = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'audio/webm': '.webm', 'audio/ogg': '.ogg', 'audio/mp4': '.m4a', 'audio/x-m4a': '.m4a', 'audio/mpeg': '.mp3', 'audio/aac': '.aac' };
const DMT = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.webm': 'audio/webm', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.aac': 'audio/aac' };
function dmUpload(req, res, json) {
  const ext = DMX[String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase()];
  if (!ext) { req.resume(); return json(res, { ok: false, msg: 'Fayl turi qo\'llab-quvvatlanmaydi' }, 415); }
  const LIM = 3 * 1024 * 1024, chunks = []; let n = 0, bad = false;
  req.on('data', c => { n += c.length; if (n > LIM) { if (!bad) { bad = true; json(res, { ok: false, msg: 'Fayl 3 MB dan katta' }, 413); req.destroy(); } } else chunks.push(c); });
  req.on('end', () => {
    if (bad) return; const buf = Buffer.concat(chunks); if (buf.length < 200) return json(res, { ok: false, msg: "Fayl bo'sh" }, 400);
    const file = 'dm_' + crypto.createHash('sha1').update(buf).digest('hex').slice(0, 16) + ext;
    try { fs.writeFileSync(path.join(MDIR, file), buf); } catch { return json(res, { ok: false, msg: 'Saqlab bo\'lmadi' }, 500); }
    prune(); json(res, { ok: true, url: '/media/dm/' + file });
  });
}
function rangeSend(req, res, f, type, extra) {
  let st; try { st = fs.statSync(f); } catch { res.writeHead(404); return res.end(); }
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || ''), head = Object.assign({ 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=86400' }, extra || {});
  if (m) {
    let s = m[1] ? +m[1] : st.size - (+m[2] || 0), e = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
    if (!(s >= 0 && s <= e)) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${s}-${e}/${st.size}`, 'Content-Length': e - s + 1 }); return fs.createReadStream(f, { start: s, end: e }).pipe(res);
  }
  res.writeHead(200, { ...head, 'Content-Length': st.size }); fs.createReadStream(f).pipe(res);
}
function dmServe(req, res, name) {
  if (!/^dm_[0-9a-f]{16}\.(jpg|png|webp|webm|ogg|m4a|mp3|aac)$/.test(name)) { res.writeHead(404); return res.end(); }
  // ?dl=1 — «Rasmni saqlash»: Telegram'ning yuklab olish oynasi uchun fayl sifatida beriladi
  const dl = /[?&]dl=1\b/.test(req.url || '') ? { 'Content-Disposition': `attachment; filename="spin_${name.slice(3)}"`, 'Access-Control-Allow-Origin': '*' } : null;
  rangeSend(req, res, path.join(MDIR, name), DMT[path.extname(name)], dl);
}
// video muqovasi (Telegram'dagi kichik rasm) — bir marta yuklab olinadi
const thPend = new Map();
async function thumb(req, res, id) {
  const t = /^[0-9a-f]{12}$/.test(id) && tracks()[id], file = path.join(MDIR, 'th_' + id + '.jpg');
  const send = () => { res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=604800' }); fs.createReadStream(file).pipe(res); };
  if (t && fs.existsSync(file)) return send();
  if (!t || !t.th || !process.env.BOT_TOKEN) { res.writeHead(404); return res.end(); }
  if (!thPend.has(id)) thPend.set(id, (async () => { const l = await require('./bot').fileLink(t.th); if (!l) return false; const r = await fetch(l.url, { signal: AbortSignal.timeout(15000) }); if (!r.ok) return false; const b = Buffer.from(await r.arrayBuffer()); if (b.length > 512 * 1024) return false; fs.writeFileSync(file, b); return true; })().catch(() => false).finally(() => thPend.delete(id)));
  const ok = await thPend.get(id); if (ok) return send(); res.writeHead(404); res.end();
}
module.exports = { chAddV, sortCh, vview, aplay, apop, thumb, mch, chMatch, chAdd, icUpload, icServe, dmUpload, dmServe, bgOk, bgUpload, bgServe, upload, serve, fromTg, addTo, listOf, view, tracks, MAX };
