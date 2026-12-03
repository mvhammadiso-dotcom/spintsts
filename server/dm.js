// Shaxsiy xabarlar (bot ichida): suhbatlar ro'yxati, reply, tahrirlash, reaksiya, rasm, ovozli xabar, qidiruv, shaxsiy blok
const { db, touch, user, find } = require('./db');
const core = require('./core');
const MAXM = 300;                                   // bitta suhbatda saqlanadigan xabarlar
const REACTS = ['❤️', '😂', '😮', '😢', '👍', '🔥', '😍', '👎'];
const MEDIA_RE = /^\/media\/dm\/dm_[0-9a-f]{16}\.(jpg|png|webp|webm|ogg|m4a|mp3|aac)$/;
const EMO_RE = /[\p{Extended_Pictographic}\p{Emoji_Modifier}‍️⃣\u{1F1E6}-\u{1F1FF}]/gu;
let seq = Date.now();
const nid = () => (++seq).toString(36);
const key = (a, b) => [String(a), String(b)].sort().join('_');
const dms = () => db.dms || (db.dms = {});
const blocks = uid => (find(uid) && find(uid).blk) || [];
const hasBlocked = (by, who) => blocks(by).includes(String(who));
let onlineOf = () => null;                          // game.js dan: uid -> {room}
const setOnline = f => { onlineOf = f; };
let invHook = () => ({ ok: true });   // stolga taklif: maxfiy xona uchun o'yin moduli tekshiradi
const setInvHook = f => { invHook = f; };
function peerView(id) {
  const u = find(id); if (!u) return { id: String(id), name: 'Foydalanuvchi', photo: '' };
  const o = onlineOf(id);
  return { id: u.id, name: u.name, photo: u.photo, gender: u.gender || '', age: core.ageOf(u), vip: core.hasVip(u), online: !!o, room: o && o.room ? o.room : 0 };
}
const preview = m => m.inv ? `🍾 ${m.invn || m.inv + '-stol'}ga taklif` : m.v ? '🎤 Ovozli xabar' : m.img ? '📷 Rasm' + (m.t ? ': ' + m.t : '') : m.t;
function idx(uid, k) { const u = user(uid); u.dmc = [k, ...(u.dmc || []).filter(x => x !== k)].slice(0, 300); }
function conv(a, b, create) { const k = key(a, b), D = dms(); if (!D[k] && create) D[k] = { m: [], r: {} }; return [k, D[k]]; }

function send(from, to, p) {
  from = String(from); to = String(to || '');
  if (!to || to === from || !find(to)) return { ok: false, msg: 'Foydalanuvchi topilmadi' };
  if (hasBlocked(from, to)) return { ok: false, msg: 'Siz bu foydalanuvchini bloklagansiz' };
  if (hasBlocked(to, from)) return { ok: false, msg: "Bu foydalanuvchiga xabar yuborib bo'lmaydi" };
  if (!core.mutual(from, to)) return { ok: false, mutual: 0, msg: "💘 Shaxsiy xabar — faqat ikkalangiz bir-biringizga maftun bo'lgandan keyin. Hozircha umumiy chatda gaplashing" };
  let t = String(p.text || '').slice(0, 1000).trim();
  if (t && !core.canEmoji(from)) t = t.replace(EMO_RE, '').trim();   // emoji — VIP / Premium pass / admin
  const img = MEDIA_RE.test(p.img || '') && /\.(jpg|png|webp)$/.test(p.img) ? p.img : '';
  const v = MEDIA_RE.test(p.voice || '') && !/\.(jpg|png|webp)$/.test(p.voice) ? p.voice : '';
  const inv = parseInt(p.inv) > 0 ? parseInt(p.inv) : 0; let invn = '';
  if (inv) { const h = invHook(String(from), String(to), inv); if (!h.ok) return { ok: false, msg: h.msg || "Taklif yuborib bo'lmaydi" }; invn = h.name || ''; }
  if (!t && !img && !v && !inv) return { ok: false, msg: p.text ? '🔒 Emoji faqat VIP / Premium pass uchun' : "Bo'sh xabar" };
  const [k, c] = conv(from, to, true);
  const m = { id: nid(), f: from, at: Date.now() };
  if (t) m.t = t; if (img) m.img = img; if (v) { m.v = v; m.d = Math.min(300, Math.max(1, parseInt(p.d) || 1)); } if (inv) { m.inv = inv; if (invn) m.invn = invn; }
  if (p.reply) { const q = c.m.find(x => x.id === String(p.reply)); if (q) m.rp = { id: q.id, f: q.f, t: String(preview(q) || '').slice(0, 80) }; }
  c.m.push(m); if (c.m.length > MAXM) c.m.splice(0, c.m.length - MAXM);
  c.r[from] = m.at; idx(from, k); idx(to, k); touch();
  return { ok: true, k, m };
}
function edit(uid, peer, id, text) {
  const [, c] = conv(uid, peer); if (!c) return null; const m = c.m.find(x => x.id === String(id));
  if (!m || m.f !== String(uid) || m.inv || m.v) return null;
  let t = String(text || '').slice(0, 1000).trim(); if (t && !core.canEmoji(uid)) t = t.replace(EMO_RE, '').trim();
  if (!t && !m.img) return null; m.t = t; m.e = 1; touch(); return m;
}
function react(uid, peer, id, e) {
  const [, c] = conv(uid, peer); if (!c) return null; const m = c.m.find(x => x.id === String(id)); if (!m) return null;
  m.rc = m.rc || {}; uid = String(uid);
  if (!e || m.rc[uid] === e || !REACTS.includes(e)) delete m.rc[uid]; else m.rc[uid] = e;
  if (!Object.keys(m.rc).length) delete m.rc; touch(); return m;
}
function read(uid, peer) { const [, c] = conv(uid, peer); if (!c) return 0; c.r[String(uid)] = Date.now(); touch(); return c.r[String(uid)]; }
const unread = (uid, c) => c.m.filter(m => m.f !== String(uid) && m.at > (c.r[String(uid)] || 0)).length;
function list(uid) {
  uid = String(uid); const u = user(uid), out = [];
  for (const k of u.dmc || []) {
    const c = dms()[k]; if (!c || !c.m.length) continue; const peer = k.split('_').find(x => x !== uid) || uid;
    const l = c.m[c.m.length - 1];
    out.push({ peer: peerView(peer), last: { t: preview(l), f: l.f, at: l.at }, unread: unread(uid, c), blk: hasBlocked(uid, peer) });
  }
  return out;
}
const unreadTotal = uid => (user(uid).dmc || []).reduce((s, k) => s + (dms()[k] ? unread(uid, dms()[k]) : 0), 0);
function history(uid, peer, before) {
  const [, c] = conv(uid, peer); const p = peerView(peer);
  if (!find(peer)) return { ok: false, msg: 'Foydalanuvchi topilmadi' };
  let msgs = c ? c.m : [];
  if (before) { const i = msgs.findIndex(x => x.id === String(before)); if (i > 0) msgs = msgs.slice(0, i); }
  return { ok: true, peer: p, msgs: msgs.slice(-60), more: msgs.length > 60, seen: c ? (c.r[String(peer)] || 0) : 0, blk: hasBlocked(uid, peer), blkMe: hasBlocked(peer, uid), reacts: REACTS };
}
function search(uid, q) {
  uid = String(uid); q = String(q || '').trim().toLowerCase().slice(0, 50); if (q.length < 2) return { ok: true, people: [], msgs: [] };
  const people = [], msgs = [];
  for (const k of user(uid).dmc || []) {
    const c = dms()[k]; if (!c) continue; const peer = k.split('_').find(x => x !== uid) || uid, pu = find(peer);
    if (pu && String(pu.name || '').toLowerCase().includes(q)) people.push(peerView(peer));
    for (let i = c.m.length - 1; i >= 0 && msgs.length < 40; i--) { const m = c.m[i]; if (m.t && m.t.toLowerCase().includes(q)) msgs.push({ peer: peerView(peer), id: m.id, t: m.t.slice(0, 120), f: m.f, at: m.at }); }
  }
  // stolda/onlayn bo'lgan odamlarni ham ism bo'yicha topamiz
  for (const u of Object.values(db.users)) { if (people.length >= 20) break; if (u.id !== uid && u.gender && String(u.name || '').toLowerCase().includes(q) && !people.some(p => p.id === u.id)) people.push(peerView(u.id)); }
  return { ok: true, people: people.slice(0, 20), msgs };
}
function block(uid, peer, on) {
  const u = user(uid); peer = String(peer); if (!find(peer) || peer === String(uid)) return { ok: false, msg: 'Foydalanuvchi topilmadi' };
  u.blk = (u.blk || []).filter(x => x !== peer); if (on) u.blk.push(peer); touch();
  return { ok: true, msg: on ? `🚫 ${find(peer).name} bloklandi — sizga yoza olmaydi, chatda xabarlari ko'rinmaydi` : `✅ ${find(peer).name} blokdan chiqarildi`, blk: u.blk };
}
module.exports = { send, edit, react, read, list, history, search, block, unreadTotal, preview, setOnline, setInvHook, REACTS, hasBlocked };
