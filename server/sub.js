// Kanal: obuna bonusi / cheklov va kanalda "mrbon tarqatish" (Olish tugmasi bilan).
// Bot kanalda ADMIN bo'lishi kerak: getChatMember (obunani tekshirish), sendMessage / editMessageText (tarqatish xabari).
const core = require('./core'), { db, touch, user, find } = require('./db');
const api = () => (process.env.TG_API || 'https://api.telegram.org') + '/bot' + process.env.BOT_TOKEN + '/';
async function tg(method, p = {}) {
  try { const r = await fetch(api() + method, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) }); return await r.json(); }
  catch (e) { return { ok: false, description: e.message }; }
}
const DEF = { on: true, ch: '@thespln', bonus: 100, bonusC: 0, lock: false };
const cfg = () => Object.assign({}, DEF, db.sub || {});
const link = ch => /^@/.test(ch) ? 'https://t.me/' + ch.slice(1) : '';
const enabled = () => { const c = cfg(); return !!(c.on && c.ch && process.env.BOT_TOKEN); };

// ---- obuna
const cache = new Map();   // "uid|kanal" -> { t, m }
async function isMember(uid, ch, fresh) {
  const k = uid + '|' + ch, c = cache.get(k); if (!fresh && c && Date.now() - c.t < 30000) return c.m;
  const r = await tg('getChatMember', { chat_id: ch, user_id: +uid });
  if (!r.ok) return null;   // aniqlab bo'lmadi (bot admin emas va h.k.) — hech kim bloklanmaydi
  const s = r.result && r.result.status, m = ['creator', 'administrator', 'member'].includes(s) || (s === 'restricted' && !!r.result.is_member);
  cache.set(k, { t: Date.now(), m }); return m;
}
// obunani tekshiradi; birinchi marta obuna bo'lganini ko'rsa — bonus (har kanal uchun bir marta)
async function check(uid, fresh) {
  const c = cfg(); if (!enabled()) return { on: false };
  const m = await isMember(String(uid), c.ch, fresh), u = user(uid); u.subB = u.subB || {}; let got = 0;
  let gotC = 0; if (m === true && !u.subB[c.ch]) { u.subB[c.ch] = Date.now(); if (c.bonus > 0) { u.hearts = (u.hearts || 0) + c.bonus; got = c.bonus; } if (c.bonusC > 0) { u.coins = require('./core').coinsOf(u) + c.bonusC; gotC = c.bonusC; } touch(); }
  return { on: true, ch: c.ch, url: link(c.ch), bonus: c.bonus, bonusC: c.bonusC || 0, lock: !!c.lock, member: m === true, unknown: m === null, got, gotC, claimed: !!u.subB[c.ch], hearts: u.hearts || 0, coins: u.coins };
}
// cheklov: obuna bo'lmaguncha o'yinga kira olmaydi (creator / CEO / adminlarga qo'llanmaydi)
const locked = uid => { const c = cfg(); return enabled() && !!c.lock && !core.isAdmin(uid); };
async function setCfg(actor, b) {
  if (!core.isCreator(actor)) return { ok: false, msg: 'Faqat creator' };
  const c = cfg(), ch = b.ch !== undefined ? String(b.ch).trim().replace(/^https?:\/\/t\.me\//, '@') : c.ch;
  if (ch && !/^@[A-Za-z0-9_]{4,32}$/.test(ch) && !/^-100\d{5,15}$/.test(ch)) return { ok: false, msg: 'Kanal: @username yoki -100… ID' };
  const bonus = b.bonus === undefined || b.bonus === '' ? c.bonus : Number(b.bonus);
  if (!Number.isInteger(bonus) || bonus < 0 || bonus > 1000000) return { ok: false, msg: "Bonus: 0 — 1 000 000" };
  const bonusC = b.bonusC === undefined || b.bonusC === '' ? (c.bonusC || 0) : Number(b.bonusC);
  if (!Number.isInteger(bonusC) || bonusC < 0 || bonusC > 1000000) return { ok: false, msg: "Mrcoin bonus: 0 — 1 000 000" };
  if (b.mch !== undefined && String(b.mch).trim()) { const mc = String(b.mch).trim().replace(/^https?:\/\/t\.me\//, '@'); if (!/^@[A-Za-z0-9_]{4,32}$/.test(mc) && !/^-100\d{5,15}$/.test(mc)) return { ok: false, msg: 'Musiqa kanali: @username' }; const M = require('./media').mch(); if (M.ch !== mc) { M.ch = mc; M.list = []; } }
  db.sub = { on: b.on === undefined ? c.on : !!b.on, ch, bonus, bonusC, lock: b.lock === undefined ? c.lock : !!b.lock }; touch(); cache.clear();
  return Object.assign({ ok: true, msg: '📢 Kanal sozlamalari saqlandi' }, await info(actor));
}
// creator uchun holat: bot kanalda adminmi
async function info(actor) {
  const c = cfg(); let bot = null;
  if (process.env.BOT_TOKEN && c.ch) { const me = await tg('getMe'); if (me.ok) { const r = await tg('getChatMember', { chat_id: c.ch, user_id: me.result.id }); bot = r.ok ? r.result.status : 'none'; } }
  const M = require('./media').mch();
  return { cfg: c, mch: M.ch, mn: M.list.length, url: link(c.ch), bot, token: !!process.env.BOT_TOKEN, gw: Object.values(db.gw || {}).sort((a, b) => b.at - a.at).slice(0, 5).map(g => ({ id: g.id, n: g.n, h: g.h, k: g.cl.length, at: g.at })) };
}

// ---- kanalda mrbon tarqatish
const botLink = () => { try { const n = require('./bot').botName(); return n ? 'https://t.me/' + n : ''; } catch { return ''; } };
function gwText(g) {
  const k = g.cl.length, MAX = 40, names = g.cl.slice(-MAX).map((x, i) => `${k - Math.min(k, MAX) + i + 1}. ${x.n}`);
  return `🎁 Mrbon tarqatish!\n\n${g.txt ? g.txt + '\n\n' : ''}❤ ${g.h} mrbon — ${g.n} kishiga\n\nIshlatildi: ${k}/${g.n}` +
    (k ? '\n' + (k > MAX ? `… va yana ${k - MAX} kishi\n` : '') + names.join('\n') : '') + (k >= g.n ? '\n\n✅ Tugadi' : '\n\n👇 «Olish» tugmasini bosing');
}
function gwKb(g) {
  const rows = [], bl = botLink(); if (g.cl.length < g.n) rows.push([{ text: `🎁 Olish (${g.cl.length}/${g.n})`, callback_data: 'gw:' + g.id }]);
  if (bl) rows.push([{ text: "🍾 O'yinga kirish", url: bl }]); return { inline_keyboard: rows };
}
async function gwCreate(actor, b) {
  if (!core.isCreator(actor)) return { ok: false, msg: 'Faqat creator' };
  if (!process.env.BOT_TOKEN) return { ok: false, msg: 'BOT_TOKEN yo\'q' };
  const n = Number(b.n), h = Number(b.h), txt = String(b.txt || '').trim().slice(0, 300), c = cfg();
  if (!Number.isInteger(n) || n < 1 || n > 1000) return { ok: false, msg: 'Necha odamga: 1 — 1000' };
  if (!Number.isInteger(h) || h < 1 || h > 100000) return { ok: false, msg: 'Nechta mrbon: 1 — 100 000' };
  if (!c.ch) return { ok: false, msg: 'Avval kanalni kiriting' };
  const g = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ch: c.ch, n, h, txt, cl: [], at: Date.now() };
  const r = await tg('sendMessage', { chat_id: c.ch, text: gwText(g), reply_markup: gwKb(g) });
  if (!r.ok) return { ok: false, msg: `Kanalga yuborib bo'lmadi: ${r.description || 'xato'}. Bot kanalda admin (xabar yozish huquqi bilan) bo'lishi kerak.` };
  g.chat = r.result.chat.id; g.mid = r.result.message_id;
  db.gw = db.gw || {}; db.gw[g.id] = g; const ids = Object.values(db.gw).sort((a, b) => b.at - a.at).map(x => x.id); for (const id of ids.slice(50)) delete db.gw[id]; touch();
  return { ok: true, msg: `🎁 Kanalga yuborildi: ${n} kishiga ❤ ${h}`, id: g.id };
}
const ans = (q, text, url) => tg('answerCallbackQuery', Object.assign({ callback_query_id: q.id, text, show_alert: true }, url ? { url } : {}));
async function gwClaim(q, id) {
  const g = (db.gw || {})[id], uid = String(q.from.id);
  if (!g) return ans(q, 'Bu tarqatish topilmadi');
  if (g.cl.length >= g.n) return ans(q, '😔 Tugadi — hamma mrbonlar olindi');
  if (g.cl.some(x => x.id === uid)) return ans(q, '✅ Siz allaqachon oldingiz');
  const u = find(uid);
  if (!u || !u.gender) { const bl = botLink(); return ans(q, "Avval o'yinga kiring: botni oching va «O'ynash» ni bosing, keyin qaytib «Olish» ni bosing", bl ? bl + '?start=gw' : undefined); }
  if (core.isBanned(u)) return ans(q, '🚫 Siz bloklangansiz');
  if (await isMember(uid, g.ch) === false) return ans(q, `Avval ${g.ch} kanaliga obuna bo'ling`);
  if (g.cl.length >= g.n || g.cl.some(x => x.id === uid)) return ans(q, '😔 Tugadi');   // kutish paytida boshqalar olib qo'ygan bo'lishi mumkin
  g.cl.push({ id: uid, n: String(u.name || q.from.first_name || 'Foydalanuvchi').slice(0, 40) }); u.hearts = (u.hearts || 0) + g.h; touch();
  core.notify(uid, { t: 'hearts', v: u.hearts, d: g.h });
  ans(q, `✅ +${g.h} ❤ mrbon hisobingizga qo'shildi!`);
  await tg('editMessageText', { chat_id: g.chat, message_id: g.mid, text: gwText(g), reply_markup: gwKb(g) });
}
module.exports = { isMember, cfg, check, locked, setCfg, info, gwCreate, gwClaim, gwText, enabled, tg };
