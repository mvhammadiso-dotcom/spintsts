// Reklama va «kanalga obuna — mrbon» xabarlari: o'yin chatlarida (barcha stollar) va «Xabarlar» ro'yxati tepasida.
// Creator panel → «📢 Reklama»: matn (+havola tugmasi) yoki kanal + bonus. Har biri o'z oralig'ida (daqiqa) chatlarga chiqadi.
// Obuna bonusi har foydalanuvchiga har reklama uchun bir marta; obuna getChatMember bilan tekshiriladi (bot kanalda admin bo'lishi shart).
const core = require('./core'), { db, touch, user } = require('./db'), sub = require('./sub');
const list = () => db.promos || (db.promos = []);
const chUrl = ch => /^@/.test(ch || '') ? 'https://t.me/' + ch.slice(1) : '';
const pub = p => ({ id: p.id, k: p.k, text: p.text, url: p.k === 'sub' ? chUrl(p.ch) : p.url || '', btn: p.btn || '', ch: p.ch || '', bonus: p.k === 'sub' ? p.bonus || 0 : 0, bonusC: p.k === 'sub' ? p.bonusC || 0 : 0 });
const R = (ok, msg, x) => Object.assign({ ok, msg }, x || {});
// o'yinchi uchun: yoqilgan reklamalar (obuna bonusini olgan bo'lsa — got)
function active(uid) {
  const u = uid ? user(uid) : null;
  return list().filter(p => p.on).map(p => Object.assign(pub(p), { got: !!(p.k === 'sub' && u && u.prc && u.prc[p.id]) }));
}
// creator uchun: to'liq ro'yxat (statistika bilan)
function all(actor) {
  if (!core.isCreator(actor)) return R(false, 'Faqat creator');
  return R(true, '', { list: list().map(p => Object.assign(pub(p), { on: !!p.on, every: p.every || 0, n: p.n || 0, sent: p.sent || 0 })) });
}
function save(actor, b) {
  if (!core.isCreator(actor)) return R(false, 'Faqat creator');
  const k = b.k === 'sub' ? 'sub' : 'ad', text = String(b.text || '').trim().slice(0, 600);
  if (!text) return R(false, 'Matn kiriting');
  let url = String(b.url || '').trim(), ch = String(b.ch || '').trim().replace(/^https?:\/\/t\.me\//, '@'), bonus = 0, bonusC = 0;
  if (k === 'ad') { if (url && !/^https?:\/\/[^\s"'<>]{3,300}$/.test(url) && !/^@[A-Za-z0-9_]{4,32}$/.test(url)) return R(false, 'Havola: https://… yoki @kanal'); if (/^@/.test(url)) url = chUrl(url); ch = ''; }
  else {
    if (!/^@[A-Za-z0-9_]{4,32}$/.test(ch) && !/^-100\d{5,15}$/.test(ch)) return R(false, 'Kanal: @username yoki -100… ID'); url = '';
    // mukofot: mrbon, mrcoin yoki ikkalasi (har biri o'z miqdori bilan)
    bonus = Number(b.bonus || 0); bonusC = Number(b.bonusC || 0);
    if (![bonus, bonusC].every(v => Number.isInteger(v) && v >= 0 && v <= 100000) || !(bonus + bonusC)) return R(false, 'Bonus: mrbon yoki mrcoin (0 — 100 000), kamida bittasi');
  }
  const every = Math.max(0, Math.min(1440, parseInt(b.every, 10) || 0)), btn = String(b.btn || '').trim().slice(0, 28);
  let p = b.id ? list().find(x => x.id === String(b.id)) : null;
  if (!p) { if (list().length >= 30) return R(false, "Ko'pi bilan 30 ta reklama"); p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: Date.now(), n: 0 }; list().unshift(p); }
  Object.assign(p, { k, text, url, ch, bonus, bonusC, btn, every, on: b.on === undefined ? true : !!b.on }); touch();
  return Object.assign(all(actor), { msg: '📢 Reklama saqlandi', id: p.id });
}
function toggle(actor, id, on) { if (!core.isCreator(actor)) return R(false, 'Faqat creator'); const p = list().find(x => x.id === String(id)); if (!p) return R(false, 'Topilmadi'); p.on = !!on; touch(); return Object.assign(all(actor), { msg: on ? '✅ Yoqildi' : '⏸ To\'xtatildi' }); }
function del(actor, id) { if (!core.isCreator(actor)) return R(false, 'Faqat creator'); const i = list().findIndex(x => x.id === String(id)); if (i < 0) return R(false, 'Topilmadi'); list().splice(i, 1); touch(); return Object.assign(all(actor), { msg: "🗑 O'chirildi" }); }
// hozir barcha chatlarga yuborish
function sendNow(actor, id, bcastAll) {
  if (!core.isCreator(actor)) return R(false, 'Faqat creator'); const p = list().find(x => x.id === String(id)); if (!p) return R(false, 'Topilmadi');
  p.last = Date.now(); p.sent = (p.sent || 0) + 1; touch(); bcastAll({ t: 'promo', p: pub(p) }); return Object.assign(all(actor), { msg: '📣 Barcha chatlarga yuborildi' });
}
// davriy: har reklama o'z oralig'ida barcha o'yin chatlariga
function tick(bcastAll, now = Date.now()) {
  for (const p of list()) if (p.on && p.every > 0 && now - (p.last || p.at || 0) >= p.every * 60000) { p.last = now; p.sent = (p.sent || 0) + 1; touch(); bcastAll({ t: 'promo', p: pub(p) }); }
}
// obuna bonusini olish
const busy = new Set();
async function claim(uid, id) {
  const p = list().find(x => x.id === String(id) && x.on && x.k === 'sub'); if (!p) return R(false, 'Bu taklif tugagan');
  const u = user(uid); u.prc = u.prc || {}; if (u.prc[p.id]) return R(false, '✅ Bu bonusni olgansiz', { got: 0, hearts: u.hearts || 0, done: 1 });
  if (!process.env.BOT_TOKEN) return R(false, 'Bot ulanmagan');
  const key = uid + '|' + p.id; if (busy.has(key)) return R(false, 'Tekshirilmoqda...'); busy.add(key);
  try {
    const m = await sub.isMember(String(uid), p.ch, true);
    if (m === null) return R(false, "Tekshirib bo'lmadi — bot kanalda admin emas");
    if (!m) return R(false, "Avval kanalga obuna bo'ling, keyin «Olish»ni bosing", { url: chUrl(p.ch) });
    if (u.prc[p.id]) return R(false, '✅ Bu bonusni olgansiz', { done: 1 });
    u.prc[p.id] = Date.now(); u.hearts = (u.hearts || 0) + (p.bonus || 0); if (p.bonusC) u.coins = core.coinsOf(u) + p.bonusC; p.n = (p.n || 0) + 1; touch();
    const w = [p.bonus ? `+${p.bonus} mrbon` : '', p.bonusC ? `+${p.bonusC} mrcoin` : ''].filter(Boolean).join(', ');
    return R(true, `🎁 ${w} — obuna uchun rahmat!`, { got: p.bonus || 0, gotC: p.bonusC || 0, hearts: u.hearts, coins: core.coinsOf(u), done: 1 });
  } finally { busy.delete(key); }
}
module.exports = { active, all, save, toggle, del, sendNow, tick, claim };
