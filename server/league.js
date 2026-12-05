// Kunlik liga bellashuvi.
// Har bir yuborilgan sovg'a (1 dona) = 1 ball. Har kuni 00:00 da (O'zbekiston vaqti, UTC+5) yakunlanadi:
//  - o'z ligasining minimal balidan (300, 500, 700 … +200) o'tganlarning hammasi keyingi ligaga ko'tariladi;
//  - minimaldan o'tganlar orasidagi TOP 10 sovg'a oladi: mrbon (ligaga qarab 500 → 5000 gacha),
//    TOP 1-3 — qulflangan animatsiyali emojilar (1x → 5x) va qulflangan sovg'alar (5x / 3x / 2x) ochiladi.
const D = require('./db'), core = require('./core'), { db, touch } = D;
const TZ = +(process.env.LEAGUE_TZ_H ?? 5) * 3600000;
const dayOf = (t = Date.now()) => Math.floor((t + TZ) / 86400000);
const nextEnd = (t = Date.now()) => (dayOf(t) + 1) * 86400000 - TZ;   // keyingi 00:00
const LG_MAX = core.LG_MAX;
const MIN = i => +(process.env['LEAGUE_MIN_' + i] || 0) || 300 + 200 * i;   // 300, 500, 700 …
const r10 = (x, k = 10) => Math.max(k, Math.round(x / k) * k);
const BASE = [500, 300, 100, 90, 80, 70, 60, 50, 40, 30];
// mrbon: 1-o'rin 500 dan oxirgi ligada 5000 gacha; boshqa o'rinlar shu nisbatda
function rewards(L) {
  const f = (500 + 4500 * L / LG_MAX) / 500, em = 1 + Math.floor(4 * L / LG_MAX);
  return BASE.map((b, i) => ({ r: i + 1, mb: i === 0 ? r10(b * f, 50) : r10(b * f), em: i < 3 ? em : 0, gf: [5, 3, 2][i] || 0 }));
}
let hooks = { gifts: () => [], gestures: () => [], notify: () => {}, tell: () => {} };
const setHooks = h => Object.assign(hooks, h);
const today = () => dayOf();
const ptsOf = u => (u && u.lpD === today()) ? (+u.lp || 0) : 0;

// sovg'a yuborilganda: ball qo'shiladi
function point(u, n) {
  if (!u || !(n > 0)) return 0; const d = today();
  if (u.lpD !== d) { u.lpD = d; u.lp = 0; } u.lp = (+u.lp || 0) + n; u.lpT = Date.now(); core.lvlOf(u); touch(); return u.lp;
}
// bugungi reyting (bitta liga) — 15 soniyalik kesh
let cache = { t: 0, d: -1, by: [] };
function board() {
  const d = today(); if (Date.now() - cache.t < 15000 && cache.d === d) return cache.by;
  const by = Array.from({ length: LG_MAX + 1 }, () => []);
  for (const u of Object.values(db.users)) { if (u.lpD !== d || !(u.lp > 0) || core.isBanned(u)) continue; by[core.lvlOf(u)].push(u); }
  by.forEach(a => a.sort((p, q) => q.lp - p.lp || (p.lpT || 0) - (q.lpT || 0)));
  cache = { t: Date.now(), d, by }; return by;
}
const bust = () => { cache.t = 0; };

// foydalanuvchida hali qulflangan sovg'alar (eng oson ochiladiganidan) va emojilar
function lockedGifts(u, id) {
  return hooks.gifts().filter(g => g.gk && !g.kind && core.locked(u, g)).sort((a, b) => (a.s || 0) - (b.s || 0) || (a.k || 0) - (b.k || 0) || (a.c || 0) - (b.c || 0));
}
function lockedEmojis(u, id) {
  return hooks.gestures().filter(g => core.gestureLock(u, id, g)).sort((a, b) => (a.vip ? 1 : 0) - (b.vip ? 1 : 0) || (a.s || 0) - (b.s || 0));
}
function openGifts(u, n) { const out = []; u.ug = u.ug || {}; for (const g of lockedGifts(u, u.id).slice(0, n)) { u.ug[g.gk] = 1; out.push(g.e); } return out; }
function openEmojis(u, n) { const out = []; u.ue = u.ue || {}; for (const g of lockedEmojis(u, u.id).slice(0, n)) { u.ue[core.emKey(g.e)] = 1; out.push(g.e); } return out; }

// kun yakuni
function settle(day) {
  const by = Array.from({ length: LG_MAX + 1 }, () => []);
  for (const u of Object.values(db.users)) { if (u.lpD !== day || !(u.lp > 0) || core.isBanned(u)) continue; by[core.lvlOf(u)].push(u); }
  const res = {}; let promoted = 0, rewarded = 0;
  by.forEach((a, L) => {
    if (!a.length) return; a.sort((p, q) => q.lp - p.lp || (p.lpT || 0) - (q.lpT || 0));
    const min = MIN(L), RW = rewards(L), rows = [];
    let place = 0;
    for (const u of a) {
      const pass = u.lp >= min, row = { id: String(u.id), lp: u.lp, pass };
      if (pass) {
        place++;
        if (place <= 10) {   // TOP 10: sovg'alar
          const w = RW[place - 1]; u.hearts = (u.hearts || 0) + w.mb; row.r = place; row.mb = w.mb;
          if (w.em) row.em = openEmojis(u, w.em); if (w.gf) row.gf = openGifts(u, w.gf); rewarded++;
        }
        if (L < LG_MAX) { u.lg = L + 1; row.up = L + 1; promoted++; }
      }
      rows.push(row);
      const msg = { t: 'lgres', day, L, lp: u.lp, min, pass, r: row.r || 0, mb: row.mb || 0, em: row.em || [], gf: row.gf || [], up: row.up, h: u.hearts || 0 };
      u.lgLast = msg; u.lgSeen = hooks.notify(u.id, msg) ? 1 : 0;
      if (pass) hooks.tell(u.id, lgText(msg));
    }
    res[L] = rows.slice(0, 50);
  });
  db.lgRes = db.lgRes || {}; db.lgRes[day] = res; const ks = Object.keys(db.lgRes).map(Number).sort((x, y) => x - y); while (ks.length > 7) delete db.lgRes[ks.shift()];
  db.lgDay = day + 1; touch(); bust();
  console.log(`🏆 Liga kuni ${day} yakunlandi: ${promoted} ta ko'tarildi, ${rewarded} ta sovg'a oldi`);
  return { promoted, rewarded };
}
function lgText(m) {
  const N = core.LEVELS.map(l => l[0]); let t = `🏆 Liga bellashuvi yakuni (${N[m.L]} ligasi)\nSiz: ${m.lp} ball`;
  if (m.r) t += ` — ${m.r}-o'rin!\n🎁 +${m.mb} mrbon` + (m.em.length ? `\n😊 Ochilgan emojilar: ${m.em.join(' ')}` : '') + (m.gf.length ? `\n🎁 Ochilgan sovg'alar: ${m.gf.length} ta` : '');
  if (m.up !== undefined) t += `\n⬆️ Yangi liga: ${N[m.up]}!`;
  return t;
}
// har daqiqa: kun almashganini tekshiramiz (server o'chib qolgan bo'lsa ham — kelgan zahoti)
function tick() {
  const d = today(); if (db.lgDay === undefined) { db.lgDay = d; touch(); return; }
  while (db.lgDay < d) settle(db.lgDay);
}
function start() {
  for (const u of Object.values(db.users)) core.lvlOf(u);   // hozirgi liga saqlanadi (yulduzlar bo'yicha)
  touch(); tick(); setInterval(tick, 60000).unref();
}
// o'yinchiga: liga holati (UI)
function info(id, lg) {
  const u = D.user(id), my = core.lvlOf(u), L = Number.isInteger(+lg) && +lg >= 0 && +lg <= LG_MAX ? +lg : my; let by = board();
  if (ptsOf(u) > 0 && !by[my].includes(u)) { bust(); by = board(); }   // o'z bali darhol ko'rinsin
  const mine = by[my].indexOf(u);
  return {
    ok: true, lg: L, my, end: nextEnd(), day: today(),
    leagues: core.LEVELS.map((l, i) => ({ n: l[0], min: MIN(i), cnt: by[i].length })),
    list: by[L].slice(0, 30).map(x => Object.assign(core.pub(x.id), { v: x.lp, ok: x.lp >= MIN(L) })),
    mine: { rank: mine >= 0 ? mine + 1 : 0, v: ptsOf(u), p: core.pub(id), min: MIN(my) },
    rw: rewards(L), last: u.lgLast && u.lgLast.day === today() - 1 ? u.lgLast : null,
  };
}
module.exports = { point, settle, tick, start, info, rewards, MIN, setHooks, openGifts, openEmojis, lockedGifts, lockedEmojis, ptsOf, dayOf, nextEnd, bust };
