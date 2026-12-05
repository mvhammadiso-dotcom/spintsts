// ⏱ Soat bonusi va kunlik faollik bellashuvi.
//  - O'yinda (stolda) bir kunda o'tirgan vaqt: 1 soat → 500, 3 soat → 1000, 6 soat → 3000 mrbon (creator o'zgartiradi).
//    Eng yuqori pog'onaga yetganga (creator xohlasa) vaqtinchalik «hamma narsa bepul» — menyu tepasida soat sanaydi.
//  - Faollik bali: asosiy chatda xabar +10, musiqa qo'yish +3, video +5, mrcoin ishlatish +3. Min ball yo'q.
//    Har kuni 00:00 da (UTC+5) TOP 10 qo'shimcha mrbon oladi: 1-o'rin +1000 … 10-o'rin +100 (creator o'zgartiradi).
const D = require('./db'), core = require('./core'), { db, touch } = D, LG = require('./league');
const DEF = { tiers: [[1, 500], [3, 1000], [6, 3000]], free: 0, rank: [1000, 900, 800, 700, 600, 500, 400, 300, 200, 100], pts: { chat: 10, music: 3, video: 5, coin: 3 } };
const cfg = () => { const c = db.hbCfg || {}; return { tiers: c.tiers || DEF.tiers, free: c.free === undefined ? DEF.free : +c.free || 0, rank: c.rank || DEF.rank, pts: Object.assign({}, DEF.pts, c.pts || {}) }; };
const today = () => LG.dayOf();
let hooks = { notify: () => false, tell: () => {}, online: () => [] };
const setHooks = h => Object.assign(hooks, h);
function roll(u) { const d = today(); if (u.otD !== d) { u.otD = d; u.ot = 0; u.otG = 0; } if (u.apD !== d) { u.apD = d; u.ap = 0; } }
const otOf = u => (u && u.otD === today()) ? (u.ot || 0) : 0;
const apOf = u => (u && u.apD === today()) ? (u.ap || 0) : 0;
const state = u => ({ ot: otOf(u), otG: u && u.otD === today() ? u.otG || 0 : 0, ap: apOf(u), freeUntil: +(u && u.freeUntil) || 0 });

// har daqiqa: stolda o'tirganlarga +60 soniya; pog'onaga yetsa — mrbon (va kerak bo'lsa bepul vaqt)
let lastTick = 0;
function tick() {
  const c = cfg(), now = Date.now(), dt = lastTick ? Math.max(0, Math.min(180, Math.round((now - lastTick) / 1000))) : 0; lastTick = now; let ch = false;
  for (const ws of hooks.online()) {
    if (!ws || !ws.uid || !ws.room || ws.readyState !== 1) continue; const u = D.find(ws.uid); if (!u || core.isBanned(u)) continue;
    roll(u); u.ot = (u.ot || 0) + dt; ch = true;
    c.tiers.forEach(([h, mb], i) => {
      const bit = 1 << i; if (u.ot < h * 3600 || (u.otG & bit)) return; u.otG |= bit; u.hearts = (u.hearts || 0) + (+mb || 0);
      let fu = 0; if (i === c.tiers.length - 1 && c.free > 0) { u.freeUntil = Math.max(now, +u.freeUntil || 0) + c.free * 60000; fu = u.freeUntil; }
      hooks.notify(u.id, Object.assign({ t: 'hb', got: { i, h, mb: +mb || 0, free: fu ? c.free : 0 }, hearts: u.hearts }, state(u)));
    });
  }
  if (ch) touch();
  if (db.hbDay === undefined) { db.hbDay = today(); touch(); }
  while (db.hbDay < today()) settle(db.hbDay);
}
// faollik bali
const lastChat = new Map();
function point(u, kind) {
  if (!u) return 0; const c = cfg(), n = +c.pts[kind] || 0; if (!n) return apOf(u);
  if (kind === 'chat') { const t = Date.now(), p = lastChat.get(String(u.id)) || 0; if (t - p < 15000) return apOf(u); lastChat.set(String(u.id), t); }   // chat: 15 soniyada bir marta (spam emas)
  roll(u); u.ap = (u.ap || 0) + n; u.apT = Date.now(); touch(); hooks.notify(u.id, { t: 'ap', v: u.ap, d: n }); return u.ap;
}
let cache = { t: 0, d: -1, list: [] };
function board() {
  const d = today(); if (Date.now() - cache.t < 10000 && cache.d === d) return cache.list;
  const list = Object.values(db.users).filter(u => u.apD === d && u.ap > 0 && !core.isBanned(u)).sort((a, b) => b.ap - a.ap || (a.apT || 0) - (b.apT || 0));
  cache = { t: Date.now(), d, list }; return list;
}
function settle(day) {
  const c = cfg(), list = Object.values(db.users).filter(u => u.apD === day && u.ap > 0 && !core.isBanned(u)).sort((a, b) => b.ap - a.ap || (a.apT || 0) - (b.apT || 0));
  const top = list.slice(0, 10), res = [];
  top.forEach((u, i) => {
    const mb = +c.rank[i] || 0, tier = c.tiers.reduce((a, [, m], j) => a + ((u.otD === day && (u.otG & (1 << j))) ? +m : 0), 0);
    u.hearts = (u.hearts || 0) + mb; res.push({ id: String(u.id), ap: u.ap, r: i + 1, mb, tier });
    const msg = { t: 'hbres', day, r: i + 1, ap: u.ap, mb, tier, h: u.hearts }; u.hbLast = msg; u.hbSeen = hooks.notify(u.id, msg) ? 1 : 0;
    hooks.tell(u.id, `⏱ Kunlik faollik bellashuvi: ${i + 1}-o'rin (${u.ap} ball)!\n🎁 +${mb} mrbon` + (tier ? ` (soat bonusi bilan jami ${tier + mb})` : ''));
  });
  db.hbRes = db.hbRes || {}; db.hbRes[day] = res; const ks = Object.keys(db.hbRes).map(Number).sort((a, b) => a - b); while (ks.length > 7) delete db.hbRes[ks.shift()];
  db.hbDay = day + 1; touch(); cache.t = 0;
  console.log(`⏱ Faollik kuni ${day} yakunlandi: TOP ${top.length}`);
}
function start() { tick(); setInterval(tick, Math.max(1, +(process.env.HB_TICK_S || 60)) * 1000).unref(); }
// o'yinchi uchun: holat va bugungi TOP 10
function info(id) {
  const u = D.user(id), c = cfg(), L = board(), my = L.indexOf(u);
  return { ok: true, cfg: c, me: Object.assign(state(u), { rank: my >= 0 ? my + 1 : 0 }), end: LG.nextEnd(),
    top: L.slice(0, 10).map((x, i) => Object.assign(core.pub(x.id), { v: x.ap, r: i + 1 })),
    last: u.hbLast && u.hbLast.day === today() - 1 ? u.hbLast : null };
}
// creator: sozlash
function setCfg(actor, b) {
  if (!core.isCreator(actor)) return { ok: false, msg: 'Faqat creator' };
  const num = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) && n >= lo && n <= hi ? Math.round(n * 100) / 100 : null; };
  const tiers = [].concat(b.tiers || []).slice(0, 5).map(t => [num(t[0], .1, 24), num(t[1], 0, 1000000)]);
  if (!tiers.length || tiers.some(t => t[0] === null || t[1] === null)) return { ok: false, msg: "Pog'onalar noto'g'ri (soat 0.1–24, mrbon 0–1 000 000)" };
  tiers.sort((a, b) => a[0] - b[0]);
  const rank = [].concat(b.rank || []).slice(0, 10).map(v => num(v, 0, 1000000)); if (rank.length !== 10 || rank.some(v => v === null)) return { ok: false, msg: "TOP 10 mukofotlari noto'g'ri" };
  const free = num(b.free || 0, 0, 10080); if (free === null) return { ok: false, msg: "Bepul vaqt: 0 — 10080 daqiqa" };
  const pts = {}; for (const k of Object.keys(DEF.pts)) { const v = num(b.pts && b.pts[k] !== undefined ? b.pts[k] : DEF.pts[k], 0, 1000); if (v === null) return { ok: false, msg: "Ballar noto'g'ri" }; pts[k] = v; }
  db.hbCfg = { tiers, rank, free, pts }; touch(); core.alog(actor, 'hbcfg', '', 0, '');
  return { ok: true, msg: '✅ Soat bonusi saqlandi', cfg: cfg() };
}
module.exports = { tick, start, point, settle, info, setCfg, setHooks, state, cfg };
