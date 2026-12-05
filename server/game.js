// O'yin xonalari: 12 o'rinli stol, navbat bilan butilka aylantiriladi (butilka qarama-qarshi jinsni tanlaydi)
const fs = require('fs'), path = require('path');
const { db, touch, user } = require('./db');
const core = require('./core');
const dm = require('./dm');
const itemsX = require('./items');   // creator yuklagan sovg'a/butilka/ramka rasmlari
const DECO_TTL = (+process.env.DECO_HOURS || 24) * 3600000;   // avatar sovg'alari necha soat saqlanadi
const THEMES = ['auto', 'wood', 'oak', 'mahog', 'planks', 'xmas1', 'xmas2', 'spark', 'grass', 'wood0', 'birch', 'wood2', 'walnut', 'dark', 'green', 'blue', 'purple', 'rose', 'damask', 'deco', 'cream', 'love'];
const SEATS = 12, TURN_MS = 15000, SPIN_MS = 4000, CHOOSE_MS = 10000;
const ANY_GENDER = process.env.ANY_GENDER === '1';
const MEDIA_LOCK = 60;                                  // soniya      // 1 = jinsdan qat'i nazar istalgan odamni tanlaydi
const rooms = new Map(); let rid = 1;
const online = new Map();                               // uid -> ws
const bans = new Map();                                 // "stol:uid" -> qachongacha (haydalganlar)
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const notice = (ws, msg, extra) => send(ws, Object.assign({ t: 'notice', msg }, extra));

const nextId = () => { while (core.SPECIAL.includes(rid) || rooms.has(rid)) rid++; return rid++; };
function newRoom(id) {
  id = id || nextId(); const t = db.tables[id] || {};
  const r = { id, seats: Array(SEATS).fill(null), state: 'wait', turn: null, target: null, ch: {}, timer: null, chat: [], deco: {}, lips: {}, kc: {}, kicks: new Map(),
    locked: !!t.locked, theme: THEMES.includes(t.theme) || (t.theme === 'img' && t.img) ? t.theme : 'auto', img: t.img || '', bottle: core.BOTTLES.some(b => b[0] === t.bottle) ? t.bottle : 'green', btBy: null, thAt: +t.thAt || 0, btAt: +t.btAt || 0 };
  rooms.set(r.id, r); return r;
}
const members = r => r.seats.filter(Boolean);
const bcast = (r, o) => { const s = JSON.stringify(o); for (const uid of members(r)) { const ws = online.get(uid); if (ws && ws.readyState === 1) ws.send(s); } };
const seatOf = (r, uid) => r.seats.indexOf(uid);
const card = uid => core.pub(uid);
const mview = r => r.media ? { kind: r.media.kind, id: r.media.id, src: r.media.src || '', title: r.media.title, perf: r.media.perf || '', by: r.media.by, name: r.media.name, ph: (core.pub(r.media.by) || {}).photo || '', off: Math.floor((Date.now() - r.media.at) / 1000) } : null;
const kview = r => [...r.kicks].map(([uid, k]) => ({ uid, by: k.by, ms: Math.max(0, k.end - Date.now()) }));
// qaysi jins yetishmayapti: 'f' (qizlar), 'm' (yigitlar) yoki ''
function needG(r) {
  if (ANY_GENDER) return '';
  const g = new Set(members(r).map(u => user(u).gender));
  if (members(r).length < 2) return '';
  return !g.has('f') ? 'f' : !g.has('m') ? 'm' : '';
}
function roomState(r) {
  return { t: 'room', media: mview(r), id: r.id, state: r.state, turn: r.turn, target: r.target, need: r.state === 'wait' ? needG(r) : '',
    name: r.id === core.CEO_ROOM ? core.ceoRoomName() : undefined, hid: r.id === core.CEO_ROOM ? 1 : 0,
    seats: r.seats.map(u => u ? card(u) : null), chat: r.chat.slice(-30), locked: r.locked, theme: r.theme, img: r.img || '', bottle: r.bottle || 'green', btBy: r.btBy ? { name: r.btBy.name, left: Math.max(0, r.btBy.until - Date.now()) } : null, deco: r.deco, lips: r.lips, kc: r.kc, kicks: kview(r), owner: ownerOf(r.id) };
}
function ownerOf(id) { const t = db.tables[id]; if (!t || !t.owner) return null; const u = db.users[t.owner]; return u ? { id: u.id, name: u.name } : null; }
const banLeft = (uid, id) => { const b = bans.get(id + ':' + uid); if (!b) return 0; if (b <= Date.now()) { bans.delete(id + ':' + uid); return 0; } return b - Date.now(); };
function access(uid, id) {
  id = +id;
  if (id === core.CEO_ROOM) { if (ceoHost(uid)) return ''; return ceoOpen() ? '' : "Stol raqami noto'g'ri"; }   // yopiq bo'lsa — borligi ham bilinmaydi; ochiq bo'lsa — hamma kira oladi
  const staff = core.isAdmin(uid), sp = core.SPECIAL.includes(id);
  const bl = core.isCreator(uid) ? 0 : banLeft(uid, id);
  if (bl) return `⛔ Siz ${id}-stoldan haydalgansiz. ${Math.ceil(bl / 60000)} daqiqadan keyin kira olasiz`;
  if (id === 7) return staff || core.hasVip(user(uid)) ? '' : '👑 7-stol faqat VIP foydalanuvchilar uchun';
  if (sp && !core.tableFree(id)) return staff ? '' : core.onSale(id) ? `🪑 ${id}-stol hali sotilmagan — ⭐ bilan sotib olish mumkin` : `🪑 ${id}-stol hozircha yopiq`;
  const r = rooms.get(id), t = db.tables[id] || {}, locked = r ? r.locked : !!t.locked;
  if (locked && !staff && String(t.owner) !== String(uid)) return '🔒 Stol qulflangan';
  return '';
}
function bestSeat(r) {
  const occ = r.seats.map((u, i) => u ? i : -1).filter(i => i >= 0); if (!occ.length) return 0;
  let best = -1, bd = -1;
  for (let i = 0; i < SEATS; i++) { if (r.seats[i]) continue; const d = Math.min(...occ.map(o => { const x = Math.abs(i - o); return Math.min(x, SEATS - x); })); if (d > bd) { bd = d; best = i; } }
  return best;
}
function join(ws, want, skip) {   // want: stol raqami (raqam orqali kirish — bo'lmasa ochiladi)
  let r = null; want = +want || 0;
  if (want && !access(ws.uid, want)) { r = rooms.get(want) || (core.SPECIAL.includes(want) || (want >= 1 && want <= 999999) || (want === core.CEO_ROOM && ceoHost(ws.uid)) ? newRoom(want) : null); if (r && members(r).length >= SEATS) { notice(ws, "Stol to'lgan"); r = null; } }
  if (!r) {
    const ok = x => x.id !== skip && !core.SPECIAL.includes(x.id) && x.id !== core.CEO_ROOM && !x.locked && !banLeft(ws.uid, x.id) && members(x).length < SEATS && members(x).length >= 1;
    const g = user(ws.uid).gender, list = [...rooms.values()].filter(ok);
    // avval qarama-qarshi jins kutayotgan stolni tanlaymiz
    r = list.find(x => x.state === 'wait' && needG(x) === g) || list[0] || newRoom();
  }
  const uid = ws.uid, seat = bestSeat(r); r.seats[seat] = uid; ws.room = r.id; ws.roomAt = Date.now();
  if (r.id !== core.CEO_ROOM) { const u = user(uid); u.rt = [r.id, ...(u.rt || []).filter(x => x !== r.id)].slice(0, 10); }   // so'nggi 10 ta stol (maxfiy xona yozilmaydi)
  { const u = user(uid); delete u.deco; delete u.lipsT; delete r.deco[uid]; delete r.lips[uid]; r.kc[uid] = 0; }   // stolga har kirishda toza: sovg'alar va o'pich izlari yo'q
  send(ws, roomState(r)); bcast(r, { t: 'join', seat, p: card(uid), deco: r.deco[uid] || null, lips: r.lips[uid] ? 1 : 0 });
  if (r.state === 'wait') nextTurn(r);
}
function stopKick(r, uid) { const k = r.kicks.get(uid); if (k) { clearTimeout(k.timer); r.kicks.delete(uid); bcast(r, { t: 'kickend', uid }); } }
function leave(ws) {
  const r = rooms.get(ws.room); if (!r) return; const uid = ws.uid, seat = seatOf(r, uid);
  if (seat < 0) return; r.seats[seat] = null; delete r.deco[uid]; delete r.lips[uid]; delete r.kc[uid]; ws.room = null; bcast(r, { t: 'leave', seat, uid });
  if (r.id === core.CEO_ROOM && ceoHost(uid) && !members(r).some(ceoHost)) { closeCeo(r); return; }   // oxirgi egasi chiqdi — xona yopiladi
  stopKick(r, uid); for (const [t, k] of r.kicks) if (k.by === uid) { /* haydovchi ketsa ham haydash davom etadi */ }
  if (!members(r).length) { clearTimeout(r.timer); for (const k of r.kicks.values()) clearTimeout(k.timer); rooms.delete(r.id); return; }
  if (r.state !== 'wait' && (members(r).length < 2 || needG(r))) return toWait(r);
  if (r.turn === uid || ((r.state === 'choose' || r.state === 'spin') && r.target === uid)) nextTurn(r);
}
// maxfiy xona: egalari — doimiy CEO va creator (creator faqat panel orqali ochadi). Ochiq bo'lishi uchun ichida egasi bo'lishi shart
const ceoHost = uid => core.isSuper(uid) || core.isCreator(uid);
const ceoOpen = () => { const r = rooms.get(core.CEO_ROOM); return !!(r && members(r).some(ceoHost)); };
// egasi chiqsa — qolganlar oddiy stollarga o'tkaziladi va xona yo'qoladi
function closeCeo(r) {
  clearTimeout(r.timer); for (const k of r.kicks.values()) clearTimeout(k.timer);
  const left = members(r).map(u => online.get(u)).filter(Boolean); r.seats.fill(null); rooms.delete(r.id);
  for (const w of left) { w.room = null; notice(w, '🚪 Xona yopildi — boshqa stolga o\'tdingiz'); join(w, 0, r.id); }
}
function ceoRename(name) { const r = rooms.get(core.CEO_ROOM); if (r) bcast(r, { t: 'rname', name }); }
// doimiy CEO o'chirilsa — xonada boshqa egasi (creator) bo'lmasa, xona yopiladi
function ceoRecheck() { const r = rooms.get(core.CEO_ROOM); if (r && !members(r).some(ceoHost)) closeCeo(r); }
function toWait(r) { clearTimeout(r.timer); r.state = 'wait'; r.turn = r.target = null; r.ch = {}; bcast(r, { t: 'wait', need: needG(r) }); }
function nextTurn(r) {
  clearTimeout(r.timer);
  const ids = members(r); if (ids.length < 2 || needG(r)) return toWait(r);
  const start = r.turn && seatOf(r, r.turn) >= 0 ? seatOf(r, r.turn) : -1; let s = start;
  for (let i = 0; i < SEATS; i++) { s = (s + 1) % SEATS; if (r.seats[s]) break; }
  r.turn = r.seats[s]; r.state = 'turn'; r.target = null; r.ch = {};
  bcast(r, { t: 'turn', uid: r.turn, ms: TURN_MS });
  r.timer = setTimeout(() => nextTurn(r), TURN_MS);
}
function spin(ws) {
  const r = rooms.get(ws.room); if (!r || r.state !== 'turn' || r.turn !== ws.uid) return;
  clearTimeout(r.timer);
  const me = user(ws.uid).gender, all = members(r).filter(u => u !== ws.uid);
  const opp = ANY_GENDER ? all : all.filter(u => user(u).gender !== me);
  const pool = opp.length ? opp : all;
  r.target = pool[Math.floor(Math.random() * pool.length)];
  const spins = 4 + Math.floor(Math.random() * 3);
  r.state = 'spin'; bcast(r, { t: 'spin', from: r.turn, to: r.target, spins, ms: SPIN_MS });
  r.timer = setTimeout(() => {
    r.state = 'choose'; bcast(r, { t: 'choose', from: r.turn, to: r.target, ms: CHOOSE_MS });
    r.timer = setTimeout(() => resolve(r), CHOOSE_MS);
  }, SPIN_MS + 300);
}
// hech kim o'pishga majbur emas: kim o'psa — sherigining o'pishlar soni oshadi; rad etgan — shapaloq uradi
function choice(ws, v) {
  const r = rooms.get(ws.room); if (!r || r.state !== 'choose') return;
  if (ws.uid !== r.turn && ws.uid !== r.target) return; if (r.ch[ws.uid]) return;
  r.ch[ws.uid] = v === 'kiss' ? 'kiss' : 'slap';
  bcast(r, { t: 'chose', uid: ws.uid, v: r.ch[ws.uid] });
  if (r.ch[r.turn] && r.ch[r.target]) { clearTimeout(r.timer); setTimeout(() => resolve(r), 450); }   // tezroq
}
function resolve(r) {
  if (r.state !== 'choose') return; r.state = 'result';
  const a = r.turn, b = r.target, ka = r.ch[a] === 'kiss', kb = r.ch[b] === 'kiss', both = ka && kb;
  const give = u => { const x = user(u); x.kisses = (x.kisses || 0) + 1; x.score = (x.score || 0) + 5; core.passScore(u, 5); r.lips[u] = 1; r.kc[u] = (r.kc[u] || 0) + 1; };
  if (ka) give(b); if (kb) give(a);
  if (both) for (const u of [a, b]) { const x = user(u); x.score += 5; core.passScore(u, 5); }   // o'zaro o'pish bonusi (faqat ochko, mrbon qo'shilmaydi)
  for (const u of [a, b]) user(u).games = (user(u).games || 0) + 1;
  touch();
  bcast(r, { t: 'result', from: a, to: b, ka, kb, kiss: both, ch: { [a]: r.ch[a] || '', [b]: r.ch[b] || '' }, kisses: { [a]: user(a).kisses || 0, [b]: user(b).kisses || 0 }, kc: { [a]: r.kc[a] || 0, [b]: r.kc[b] || 0 },
    scores: { [a]: user(a).score, [b]: user(b).score }, hearts: { [a]: user(a).hearts || 0, [b]: user(b).hearts || 0 } });
  r.timer = setTimeout(() => nextTurn(r), 1500);   // tezda keyingi o'yinchiga
}
// ---- sovg'alar: public/img/gifts/ dagi rasmlar (fayl nomi qoidalari README.txt da)
const D = (e, c, s = 0, k = 0) => ({ e, c, s, k });
const DEFAULT_GIFTS = [D('🌹', 1), D('🍓', 1), D('☕', 1), D('💐', 2), D('🍾', 2, 0, 3), D('🧸', 3, 0, 5), D('👑', 3, 4), D('🎂', 4, 6), D('💎', 5, 10)];
let giftCache = { t: 0, list: null };
const MAGIC_V = (() => { try { return require('./static').fileHash(path.join(__dirname, '..', 'public', 'img', 'special', 'magic.webp')).slice(0, 8); } catch { return '1'; } })();
// sovg'a rasmi yangilanib fayl nomi (gk) o'zgargan bo'lsa — creator narx/rasm sozlamalari yangi nomga ko'chadi (server/gifts_renamed.json)
let GK_REN = {}; try { GK_REN = require('./gifts_renamed.json'); } catch {}
function migrateGk() {
  let n = 0;
  for (const k of ['gprice', 'gimg']) { const o = db[k]; if (!o) continue; for (const [a, b] of Object.entries(GK_REN)) if (o[a] !== undefined) { if (o[b] === undefined) o[b] = o[a]; delete o[a]; n++; } }
  if (n) touch();
}
// sovg'a ochilish shartlari: fayl nomidagi s/k (asl o'yin pog'onalari: s4,s6..s86 / k12,k20..k332) shu pog'ona tartibida
// kamida 10 000 dan boshlanadigan qilib cho'ziladi: pog'ona 0 → 10 000, har keyingisi +2 000 (eng yuqorisi ~90 000).
// ⭐ — yulduz (o'pishlar/2), 💋 — o'pilgan marta. O'zgartirish: .env GIFT_COND_MIN, GIFT_COND_STEP
const GC_MIN = +process.env.GIFT_COND_MIN || 10000, GC_STEP = +process.env.GIFT_COND_STEP || 2000, r500 = v => Math.round(v / 500) * 500;
const condS = s => r500(GC_MIN + Math.max(0, (s - 4) / 2) * GC_STEP), condK = k => r500(GC_MIN + Math.max(0, (k - 12) / 8) * GC_STEP);
// qulflar: har bo'limda (Gifts · MrGifts) eng arzon 30 tasi ochiq; qolganlari ikki usuldan biri bilan ochiladi:
//   🏆 ligaga chiqqanda (g.lg — Tosh … Brilliand)  yoki  💋 o'pilganda (g.k — 1 000 … 10 000).
// Usul: fayl nomida _sN — liga, _kN — o'pish; belgisiz — navbatma-navbat. Pog'ona — narx (keyin raqam) tartibida taqsimlanadi.
const OPEN_N = Math.max(0, +(process.env.GIFT_OPEN_N || 30)), K_MIN = +process.env.GIFT_K_MIN || 1000, K_MAX = +process.env.GIFT_K_MAX || 10000;
const isMr = g => !!(g.magic || g.kind || /^(?:[ab]\d|mus_|vid_)/.test(g.gk || ''));
function lockPlan(list) {
  const LC = db.glock || {};   // creator qo'lda belgilagan: { gk: { lg } | { k } | { open: 1 } }
  for (const tabMr of [false, true]) {
    const T = list.filter(g => !g.kind && !g.magic && !['kiss', 'splat', 'egg'].includes(g.fx) && !/^a\d/.test(g.gk || '') && isMr(g) === tabMr).map((g, i) => ({ g, i })).sort((a, b) => ((a.g.c0 ?? a.g.c) - (b.g.c0 ?? b.g.c)) || (a.i - b.i));   // asl narx bo'yicha — creator narxni o'zgartirsa qulf o'zgarmaydi   // o'pich/pomidor/tuxum doim ochiq
    const rest = T.slice(OPEN_N).map(o => o.g), byLg = [], byK = [];
    rest.forEach((g, j) => (g.s0 ? byLg : g.k0 ? byK : (j % 2 ? byK : byLg)).push(g));
    byLg.forEach((g, j) => { g.lg = 1 + Math.min(core.LG_MAX - 1, Math.floor(j * core.LG_MAX / Math.max(1, byLg.length))); });
    byK.forEach((g, j) => { g.k = Math.round((K_MIN + (K_MAX - K_MIN) * (byK.length > 1 ? j / (byK.length - 1) : 0)) / 100) * 100; });
  }
  for (const g of list) { const o = LC[g.gk]; if (!o) continue; delete g.lg; g.k = 0; if (o.lg) g.lg = Math.min(core.LG_MAX, +o.lg); else if (o.k) g.k = +o.k; }
}
function loadGifts() {
  if (giftCache.list && Date.now() - giftCache.t < 10000) return giftCache.list;
  migrateGk();
  const dir = path.join(__dirname, '..', 'public', 'img', 'gifts'); let f = [];
  // tartib: o'pich/pomidor/tuxum → o'yinning asl sovg'alari (g###) → creator qo'shgan sovg'alar (b###) eng oxirida
  const rk = x => /^a\d/.test(x) ? 0 : /^b\d/.test(x) ? 2 : 1;
  try { f = fs.readdirSync(dir).filter(x => /\.(png|webp|jpe?g|gif|svg)$/i.test(x)).sort((a, b) => rk(a) - rk(b) || a.localeCompare(b, undefined, { numeric: true })); } catch {}
  const ver = x => { try { return '?v=' + require('./static').fileHash(path.join(dir, x)).slice(0, 8); } catch { return ''; } };   // rasm mazmuni o'zgarsa — kesh yangilanadi (deploy'da emas)
  let list = DEFAULT_GIFTS.map(g => Object.assign({ gk: g.e }, g));
  if (f.length) list = f.map(x => {
    const g = { e: 'img/gifts/' + encodeURIComponent(x) + ver(x), gk: x, c: 1, s: 0, k: 0 };
    for (const t of x.replace(/\.[^.]+$/, '').split('_')) { let m; if (t === 'm') g.m = 1; else if (t === 'hat' || t === 'drk') g.slot = t; else if (t === 'kis') g.fx = 'kiss'; else if (t === 'spl') g.fx = 'splat'; else if (t === 'egg') g.fx = 'egg'; else if (t === 'stk') g.fx = 'stick'; else if (t === 'vid') g.kind = 'video'; else if (t === 'mus') g.kind = 'music'; else if (/^\d+$/.test(t)) g.c = Math.min(+t, 100000); else if ((m = t.match(/^s(\d+)$/i))) g.s = +m[1]; else if ((m = t.match(/^k(\d+)$/i))) g.k = +m[1]; else if ((m = t.match(/^car(\d+)$/))) g.car = +m[1]; else if ((m = t.match(/^h(\d+)$/))) g.give = Math.min(+m[1], 100000); }
    g.s0 = g.s; g.k0 = g.k; g.s = 0; g.k = 0;   // fayl nomidagi s/k endi faqat ochilish usulini bildiradi (pastda: lockPlan)
    return g;
  });
  list = list.concat([{ e: 'img/special/magic.webp?v=' + MAGIC_V, gk: 'magic', c: core.MAGIC_COST, magic: 1, s: 0, k: 0, slot: 'drk' }]);
  const P = db.gprice || {}, IM = db.gimg || {};   // creator o'rnatgan narx va rasm (fayl nomidagi o'rniga)
  for (const g of list) { g.c0 = g.c; if (P[g.gk] !== undefined) g.c = P[g.gk]; if (IM[g.gk] && itemsX.exists(IM[g.gk])) { g.e0 = g.e; g.e = 'img/x/' + IM[g.gk]; } }
  lockPlan(list);
  giftCache = { t: Date.now(), list };
  return giftCache.list;
}
// ---- creator: rasm va narxlar muharriri (sovg'alar, butilkalar, ramkalar, chat/ism ramkalari)
const imgMaps = () => ({
  bimg: Object.fromEntries(Object.entries(db.bimg || {}).filter(([, f]) => itemsX.exists(f)).map(([k, f]) => [k, 'img/x/' + f])),
  fimg: Object.fromEntries(Object.entries(db.fimg || {}).filter(([, o]) => itemsX.exists(o.f)).map(([k, o]) => [k, { u: 'img/x/' + o.f, m: o.m }])),
  npimg: Object.fromEntries(Object.entries(db.npimg || {}).filter(([, o]) => itemsX.exists(o.f)).map(([k, o]) => [k, { u: 'img/x/' + o.f, L: 'img/x/' + o.L, M: 'img/x/' + o.M, R: 'img/x/' + o.R, m: o.m }])) });
const bcastAll = o => { const s = JSON.stringify(o); for (const w of online.values()) if (w.readyState === 1) w.send(s); };
function priceSet(store, keys, prices) {
  const cur = Object.assign({}, db[store] || {}); let n = 0;
  for (const [k, v] of Object.entries(prices || {})) {
    if (!keys.has(k)) continue;
    if (v === '' || v === null || v === undefined) { if (k in cur) { delete cur[k]; n++; } continue; }
    const p = Number(v); if (!Number.isInteger(p) || p < 0 || p > GP_MAX) return { err: "Narx noto'g'ri (0 — 1 000 000 butun son)" };
    if (cur[k] !== p) { cur[k] = p; n++; }
  }
  for (const k of Object.keys(cur)) if (!keys.has(k)) delete cur[k];
  return { cur, n };
}
const NUMS = (m, n) => Array.isArray(m) && m.length >= n && m.slice(0, n).every(v => Number.isFinite(+v) && +v >= 0 && +v <= 4000);
const okFrameMeta = m => NUMS(m, 6) && +m[2] < +m[4] && +m[3] < +m[5] && +m[4] <= +m[0] && +m[5] <= +m[1];
const okNpMeta = m => NUMS(m, 6) && +m[2] < +m[3] && +m[3] <= +m[0] && +m[4] + +m[5] < +m[1] && /^#[0-9a-f]{6}$/i.test(String(m[6] || ''));
const TYPES = { gift: "Sovg'a", bottle: 'Butilka', frame: 'Ramka', np: 'Chat ramkasi', nn: 'Ism ramkasi' };
function itemsGet(uid, ty) {
  if (!core.isCreator(uid)) return { ok: false, msg: 'Faqat creator' };
  const M = imgMaps();
  if (ty === 'gift') return { ok: true, ty, list: loadGifts().map(g => ({ k: g.gk, img: g.e, img0: g.e0 || g.e, ov: !!g.e0, p: g.c, p0: g.c0, m: g.m ? 1 : 0, kind: g.kind || '' })) };
  if (ty === 'bottle') return { ok: true, ty, list: core.BOTTLES.map(b => ({ k: b[0], n: b[1], img: M.bimg[b[0]] || `img/bottles/${b[0]}.webp`, img0: `img/bottles/${b[0]}.webp`, ov: !!M.bimg[b[0]], p: core.btPrice(b), p0: b[2] })) };
  if (ty === 'frame') return { ok: true, ty, list: core.FRAMES.map(f => ({ k: f[0], n: f[1], c: f[2], v: f[3], img: M.fimg[f[0]] ? M.fimg[f[0]].u : '', ov: !!M.fimg[f[0]], p: core.frPrice(f), p0: core.frBase(f) })) };
  if (ty === 'np' || ty === 'nn') return { ok: true, ty, list: core.NAMEPLATES.map(f => ({ k: f[0], n: f[1], img: M.npimg[f[0]] ? M.npimg[f[0]].u : `img/nameplates/${f[0]}.webp`, img0: `img/nameplates/${f[0]}.webp`, ov: !!M.npimg[f[0]], p: ty === 'np' ? core.npC(f) : core.npN(f), p0: f[2] })) };
  return { ok: false, msg: "Noma'lum bo'lim" };
}
function itemsSave(uid, b) {
  if (!core.isCreator(uid)) return { ok: false, msg: 'Faqat creator' };
  const ty = String(b.ty || ''); if (!TYPES[ty]) return { ok: false, msg: "Noma'lum bo'lim" };
  const imgs = b.imgs && typeof b.imgs === 'object' && !Array.isArray(b.imgs) ? b.imgs : {}, meta = b.meta && typeof b.meta === 'object' ? b.meta : {};
  const keys = new Set(ty === 'gift' ? loadGifts().map(g => g.gk) : ty === 'bottle' ? core.BOTTLES.map(x => x[0]) : ty === 'frame' ? core.FRAMES.map(x => x[0]) : core.NAMEPLATES.map(x => x[0]));
  const pkeys = ty === 'frame' ? new Set(core.FRAMES.filter(core.frSell).map(f => f[0])) : ty === 'np' || ty === 'nn' ? new Set(core.NAMEPLATES.filter(f => f[3] === undefined).map(f => f[0])) : keys;   // narx faqat sotiladiganlarda
  const store = { gift: 'gprice', bottle: 'bprice', frame: 'fprice', np: 'npprice', nn: 'nnprice' }[ty];
  const ps = priceSet(store, pkeys, b.prices); if (ps.err) return { ok: false, msg: ps.err };
  // rasmlar
  const istore = { gift: 'gimg', bottle: 'bimg', frame: 'fimg', np: 'npimg', nn: 'npimg' }[ty], icur = Object.assign({}, db[istore] || {}); let ni = 0;
  for (const [k, v] of Object.entries(imgs)) {
    if (!keys.has(k)) continue;
    if (v === '' || v === null) { if (k in icur) { delete icur[k]; ni++; } continue; }
    const bs = itemsX.base(ty === 'gift' ? k : (ty === 'bottle' ? 'bt_' : ty === 'frame' ? 'fr_' : 'np_') + k);
    if (ty === 'gift' || ty === 'bottle') { if (!itemsX.okFile(v, bs)) return { ok: false, msg: 'Rasm topilmadi — qayta yuklang' }; icur[k] = v; ni++; }
    else if (ty === 'frame') { const m = meta[k]; const dm = itemsX.okFile(v, bs) && itemsX.dims(v); if (!itemsX.okFile(v, bs) || !okFrameMeta(m) || (dm && (dm[0] !== +m[0] || dm[1] !== +m[1]))) return { ok: false, msg: "Ramka rasmi xato — qayta yuklang" }; icur[k] = { f: v, m: m.slice(0, 7).map(x => Math.round(+x || 0)) }; ni++; }
    else { const m = meta[k]; if (!v || typeof v !== 'object' || !itemsX.okFile(v.f, bs) || !itemsX.okFile(v.L, bs, 'L') || !itemsX.okFile(v.M, bs, 'M') || !itemsX.okFile(v.R, bs, 'R') || !okNpMeta(m) || (itemsX.dims(v.f) && (itemsX.dims(v.f)[0] !== +m[0] || itemsX.dims(v.f)[1] !== +m[1]))) return { ok: false, msg: 'Chat ramka rasmi xato — qayta yuklang' };
      icur[k] = { f: v.f, L: v.L, M: v.M, R: v.R, m: [...m.slice(0, 6).map(x => Math.round(+x || 0)), String(m[6])] }; ni++; }
  }
  db[store] = ps.cur; db[istore] = icur; touch();
  if (ty === 'gift') { giftCache.t = 0; bcastAll({ t: 'gifts', gifts: loadGifts() }); }
  else if (ty === 'bottle') bcastAll({ t: 'bottles', list: core.bottles().list, bimg: imgMaps().bimg });
  else if (ty === 'frame') bcastAll({ t: 'frimg', map: imgMaps().fimg });
  else bcastAll({ t: 'npimg', map: imgMaps().npimg });
  const n = ps.n + ni; return Object.assign(itemsGet(uid, ty), { msg: n ? `✅ ${TYPES[ty]}: ${n} ta o'zgarish saqlandi` : "O'zgarish yo'q" });
}
// sovg'a narxlarini o'zgartirish — FAQAT creator. map: { gk: narx | '' (asl narxga qaytarish) }
const GP_MAX = 1000000;
function giftPrice(uid, map) {
  if (!core.isCreator(uid)) return { ok: false, msg: 'Faqat creator' };
  if (!map || typeof map !== 'object' || Array.isArray(map)) return { ok: false, msg: "Ma'lumot yo'q" };
  giftCache.t = 0; const keys = new Set(loadGifts().map(g => g.gk)), cur = Object.assign({}, db.gprice || {}); let n = 0;
  for (const [k, v] of Object.entries(map)) {
    if (!keys.has(k)) continue;
    if (v === '' || v === null || v === undefined) { if (k in cur) { delete cur[k]; n++; } continue; }
    const p = Number(v); if (!Number.isInteger(p) || p < 0 || p > GP_MAX) return { ok: false, msg: "Narx noto'g'ri (0 — 1 000 000 butun son)" };
    if (cur[k] !== p) { cur[k] = p; n++; }
  }
  for (const k of Object.keys(cur)) if (!keys.has(k)) delete cur[k];   // o'chirilgan sovg'alar narxi tozalanadi
  db.gprice = cur; touch(); giftCache.t = 0;
  const G = loadGifts(), msg = JSON.stringify({ t: 'gifts', gifts: G });
  for (const w of online.values()) if (w.readyState === 1) w.send(msg);   // hammada darhol yangilanadi
  return { ok: true, msg: n ? `💰 ${n} ta sovg'a narxi saqlandi` : "O'zgarish yo'q", gifts: G };
}
// to: o'yinchi ID, yoki guruh: '@f' (barcha qizlar), '@m' (barcha yigitlar), '@all' (hamma)
function gift(ws, m) {
  const G = loadGifts(), g = G[parseInt(m.gift)], r = rooms.get(ws.room); if (!r || !g || g.kind) return;
  // kimga: bitta ID, belgilangan ro'yxat (stolda bosib tanlangan, ko'pi bilan 11 kishi, o'zi emas) yoki guruh (eski mijozlar uchun)
  const list = Array.isArray(m.to) ? [...new Set(m.to.map(String))].filter(u => u !== String(ws.uid) && seatOf(r, u) >= 0).slice(0, 11) : null;
  const grp = list ? (list.length > 1 ? '@sel' : '') : ['@f', '@m', '@all'].includes(m.to) ? m.to : '';
  const tos = list || (grp ? members(r).filter(u => u !== ws.uid && (grp === '@all' || user(u).gender === grp[1])) : [String(m.to)].filter(u => u !== ws.uid));
  if (!tos.length) return notice(ws, list ? "Belgilangan odamlar stolda yo'q" : grp === '@f' ? "Stolda qizlar yo'q" : grp === '@m' ? "Stolda yigitlar yo'q" : "O'yinchi topilmadi");
  if (!grp && !list && seatOf(r, tos[0]) < 0) return notice(ws, "O'yinchi stoldan chiqib ketgan");
  const u = user(ws.uid), boss = core.isCreator(ws.uid) || core.isCeo(ws.uid), free = core.freeGifts(ws.uid) && (boss || !g.magic); core.adminDay(ws.uid);   // CEO/creator — bepul; admin — mrbon evaziga; «hamma uchun bepul»da ham sehrli damlama pullik
  if (!core.allOpen(ws.uid) || (g.magic && !core.isAdmin(ws.uid))) { const why = core.locked(u, g); if (why) return notice(ws, '🔒 ' + why); }
  const qty = g.magic ? Math.min(50, Math.max(1, parseInt(m.qty) || 1)) : 1, cost = g.c * qty * tos.length;
  if (!free && (u.hearts || 0) < cost) return notice(ws, `💔 Mrbon yetarli emas (❤ ${cost} kerak)`, { shop: 1 });
  if (!free) u.hearts -= cost;
  const slot = g.slot || 'oth', rnd = (a, b) => Math.round(a + Math.random() * (b - a));
  for (const to of tos) {
    { const t = user(to); t.gfr = [String(ws.uid), ...(t.gfr || []).filter(x => x !== String(ws.uid))].slice(0, 10); }
    if (g.magic) { const t = user(to); t.hearts = (t.hearts || 0) + qty; send(online.get(to), { t: 'hearts', v: t.hearts, d: qty }); }
    if (g.give) { const t = user(to); t.hearts = (t.hearts || 0) + g.give; send(online.get(to), { t: 'hearts', v: t.hearts, d: g.give }); }   // mrbon sovg'asi (masalan toj: +100 ❤)
    const d = (r.deco[to] = r.deco[to] || {}); let mk = null;
    if (g.fx) {   // o'pich / pomidor / tuxum — avatarning tasodifiy joyiga yopishadi
      mk = g.fx === 'stick' ? { e: g.e, k: 'stick', x: rnd(30, 70), y: rnd(30, 72), a: rnd(-28, 28), s: rnd(90, 112) / 100 } : { e: g.e, k: g.fx, x: rnd(18, 82), y: rnd(18, 82), a: rnd(-40, 40), s: rnd(85, 120) / 100 };
      if (g.fx === 'kiss') { const t = user(to); t.kisses = (t.kisses || 0) + qty; r.kc[to] = (r.kc[to] || 0) + qty; }   // o'pich sovg'asi — profil o'pishlari +1, stol hisoblagichi +1
      (d.mk = d.mk || []).push(mk); if (d.mk.length > 6) d.mk.shift();
    } else d[slot] = Object.assign({ e: g.e, m: g.m ? 1 : 0 }, /(^|_)hop(_|\.|$)/.test(g.gk || '') ? { w: 1 } : {});   // w: gubka bilan yuviladi (qurbaqa)
    bcast(r, { t: 'gift', from: ws.uid, to, e: g.e, h: u.hearts || 0, qty, magic: !!g.magic, mono: g.m ? 1 : 0, slot: g.fx ? '' : slot, fx: g.fx || '', mk, kc: g.fx === 'kiss' ? user(to).kisses || 0 : undefined, tk: g.fx === 'kiss' ? r.kc[to] || 0 : undefined, grp: tos.length > 1 ? grp : '', n: tos.length });
  }
  u.gs = (u.gs || 0) + tos.length; touch();
  send(ws, { t: 'lp', v: LG.point(u, tos.length * qty) });   // liga bellashuvi: 1 sovg'a = 1 ball
}
// ---- imo-ishora (gesture): yuboruvchining avatari ustida animatsiyali emoji
const lastG = new Map();
// imo-ishoralar: 42 ta asosiy (qulflari bilan) + Telegram'dagi barcha animatsiyali emojilar; Telegram ro'yxati bo'lmasa — 181 talik zaxira ro'yxat
const temoji = require('./temoji'), LG = require('./league'), HB = require('./hbonus'); let gCache = { n: -1, list: core.GESTURES };
const WASH = ['🧽', '🧼'], WASHK = new Set(WASH.map(e => temoji.key(e)));   // gubka / sovun — yuzdagi izlarni tozalaydi
// animatsiyali emojilar: asosiy 45 tasi (va 🧽 😂 😭 😴 🖕) ochiq, qolganlari navbatma-navbat — 🏆 ligada yoki 💋 1 000 … 10 000 o'pishda ochiladi
const GPIN_E = ['🧽', '😂', '😭', '😴', '🖕'];
function gestPlan(list) {
  const pin = new Set(GPIN_E.concat(WASH).map(e => temoji.key(e))), LC = db.elock || {};   // gubka va sovun doim ochiq (izlarni tozalaydi)
  const out = list.map(g => ({ e: g.e, c: g.c, s: 0, vip: g.vip || 0 }));
  const rest = out.filter((o, i) => i >= 45 && !pin.has(temoji.key(o.e)) && !o.vip), half = Math.ceil(rest.length / 2);
  let a = 0, b = 0; rest.forEach((o, j) => { if (j % 2 === 0) o.lg = 1 + Math.min(core.LG_MAX - 1, Math.floor(a++ * core.LG_MAX / half)); else o.k = Math.round((K_MIN + (K_MAX - K_MIN) * (b++ / Math.max(1, rest.length - half - 1))) / 100) * 100; });
  for (const o of out) { const x = LC[temoji.key(o.e)]; if (!x) continue; delete o.lg; delete o.k; if (x.lg) o.lg = Math.min(core.LG_MAX, +x.lg); else if (x.k) o.k = +x.k; }
  return out;
}
let gPlanCache = { src: null, n: -1, at: 0, list: [] };
function gestList() {
  const raw = gestRaw(); if (gPlanCache.src !== raw || gPlanCache.at !== (db.elockAt || 0)) gPlanCache = { src: raw, at: db.elockAt || 0, list: gestPlan(raw) };
  return gPlanCache.list;
}
function gestRaw() {
  const tl = temoji.emojis(); if (!tl.length) return core.GESTURES; if (gCache.n === tl.length) return gCache.list;
  const base = core.GESTURES.slice(0, 42), have = new Set(base.map(g => temoji.key(g.e)));
  const list = base.concat(tl.filter(e => !have.has(temoji.key(e))).map(e => ({ e, c: 1, s: 0, vip: 0 })));
  for (const e of [...WASH, '🖕']) if (!list.some(x => temoji.key(x.e) === temoji.key(e))) list.push({ e, c: 1, s: 0, vip: 0 });   // Telegram ro'yxatida bo'lmasa ham turadi
  gCache = { n: tl.length, list }; return list;
}
// eng ko'p ishlatilgan animatsiyali emojilar (kalit -> son), 120 tagacha
function gestUse() { const gu = db.gu || {}; return Object.fromEntries(Object.entries(gu).sort((a, b) => b[1] - a[1]).slice(0, 120)); }
function gesture(ws, m) {
  const list = gestList(), i = parseInt(m.i), k = m.e ? temoji.key(String(m.e)) : '';
  const g = (k && (list.find(x => temoji.key(x.e) === k) || core.GESTURES.find(x => temoji.key(x.e) === k))) || list[i], r = rooms.get(ws.room); if (!r || !g) return;
  const now = Date.now(); if (now - (lastG.get(ws.uid) || 0) < 1500) return; lastG.set(ws.uid, now);
  const u = user(ws.uid), why = core.gestureLock(u, ws.uid, g); if (why) return notice(ws, '🔒 ' + why);
  const free = core.freeGifts(ws.uid);   // emoji: CEO/creator bepul, admin — coin evaziga
  if (!free && core.coinsOf(u) < g.c) return notice(ws, '🪙 Mrcoin yetarli emas', { coins: 1 });
  if (!free) u.coins = core.coinsOf(u) - g.c; u.gx = (u.gx || 0) + 1; touch(); if (!free && g.c > 0) HB.point(u, 'coin');
  { const gk = temoji.key(g.e), gu = (db.gu = db.gu || {}); gu[gk] = (gu[gk] || 0) + 1; }   // hamma qancha ishlatgani — ro'yxat shu bo'yicha tartiblanadi
  const clean = WASHK.has(temoji.key(g.e)) ? wash(r, ws.uid) : 0;
  bcast(r, { t: 'gesture', uid: ws.uid, i, e: g.e, c: core.coinsOf(u), clean });
}
// 🧽 / 🧼: o'z yuzidagi pomidor, tuxum va o'pish izlarini yuvadi (pul kabi yopishgan sovg'alar qoladi)
function wash(r, uid) {
  const u = user(uid), d = r.deco[uid]; let n = 0;
  const dirty = o => !!o && (o.w || /(^|_)hop(_|\.|~|\?|$)/.test(String(o.e || '')));
  if (d && d.mk && d.mk.length) { n += d.mk.length; delete d.mk; }   // pomidor, tuxum, o'pich, pul — hammasi
  if (d && dirty(d.oth)) { delete d.oth; n++; }   // qurbaqa
  if (r.lips[uid]) { delete r.lips[uid]; n++; }
  touch(); return n ? 1 : 0;
}
// ---- haydash (kick): 30 soniya ichida hech kim saqlamasa, o'yinchi shu stoldan KICK_MIN daqiqaga chiqariladi
function costs(uid) { return { t: 'costs', k: core.costOf(uid, 'k'), s: core.costOf(uid, 's'), kf: core.freeIn(uid, 'k'), sf: core.freeIn(uid, 's'), min: core.KICK_MIN }; }
function kick(ws, m) {
  const r = rooms.get(ws.room), to = String(m.to || ''); if (!r) return;
  if (to === ws.uid || seatOf(r, to) < 0) return notice(ws, "O'yinchi stolda emas");
  if (r.kicks.has(to)) return notice(ws, 'Bu o\'yinchi allaqachon haydalmoqda');
  if (core.isCreator(to) || (core.rank(to) > 0 && core.rank(ws.uid) <= core.rank(to))) return notice(ws, "Bu o'yinchini haydab bo'lmaydi");
  const p = core.useCost(ws.uid, 'k'); if (!p.ok) return notice(ws, `💔 Mrbon yetarli emas (❤ ${p.cost})`, { shop: 1 });
  const u = user(ws.uid); if (p.cost) send(ws, { t: 'hearts', v: u.hearts, d: -p.cost }); send(ws, costs(ws.uid));
  const ms = core.KICK_WAIT * 1000;
  r.kicks.set(to, { by: ws.uid, end: Date.now() + ms, timer: setTimeout(() => doKick(r, to), ms) });
  bcast(r, { t: 'kick', uid: to, by: ws.uid, byName: u.name, name: user(to).name, ms, min: core.KICK_MIN });
}
function doKick(r, to) {
  const k = r.kicks.get(to); if (!k) return; r.kicks.delete(to);
  if (seatOf(r, to) < 0) return;
  bans.set(r.id + ':' + to, Date.now() + core.KICK_MIN * 60000);
  bcast(r, { t: 'kickdone', uid: to, name: user(to).name, min: core.KICK_MIN });
  const w = online.get(to);
  if (w && w.room === r.id) { leave(w); notice(w, `⛔ Siz ${r.id}-stoldan ${core.KICK_MIN} daqiqaga haydaldingiz`); join(w, 0, r.id); }
}
function save(ws, m) {
  const r = rooms.get(ws.room); if (!r) return;
  const to = m.to ? String(m.to) : [...r.kicks.keys()].find(u => r.kicks.get(u).by !== ws.uid);
  const k = to && r.kicks.get(to); if (!k) return notice(ws, "Haydalayotgan o'yinchi yo'q");
  if (k.by === ws.uid) return notice(ws, "O'zingiz haydayotgan o'yinchini saqlay olmaysiz");
  const p = core.useCost(ws.uid, 's'); if (!p.ok) return notice(ws, `💔 Mrbon yetarli emas (❤ ${p.cost})`, { shop: 1 });
  const u = user(ws.uid); if (p.cost) send(ws, { t: 'hearts', v: u.hearts, d: -p.cost }); send(ws, costs(ws.uid));
  clearTimeout(k.timer); r.kicks.delete(to);
  bcast(r, { t: 'saved', uid: to, by: ws.uid, byName: u.name, name: user(to).name });
}
// ---- musiqa/video: YouTube yoki audio fayl (Telegram / telefon) — butun stol uchun bir xil joyidan
function media(ws, m) {
  const r = rooms.get(ws.room); if (!r) return;
  let kind = m.kind === 'video' ? 'video' : m.kind === 'audio' ? 'audio' : m.kind === 'tgv' ? 'tgv' : 'music', id = String(m.id || ''), title = String(m.title || 'YouTube').slice(0, 120), src = '', perf = '';
  if (kind === 'audio') { const t = db.tracks && db.tracks[id]; if (!t) return notice(ws, 'Musiqa topilmadi'); src = '/media/t/' + id; title = t.title || 'Musiqa'; perf = t.perf || ''; }
  else if (kind === 'tgv') { const t = db.tracks && db.tracks[id]; if (!t || !t.v) return notice(ws, 'Video topilmadi'); src = '/media/t/' + id; title = t.title || 'Video'; }
  else if (kind === 'music') return notice(ws, "🎵 Musiqa faqat Telegram'dan qo'yiladi (YouTube — faqat video)");
  else if (!/^[\w-]{11}$/.test(id)) return;
  // boshqalar faqat 1 daqiqadan keyin almashtira oladi (qo'ygan odam va adminlar — istalgan payt)
  if (r.media && r.media.by !== ws.uid && !core.isAdmin(ws.uid)) { const left = MEDIA_LOCK - Math.floor((Date.now() - r.media.at) / 1000); if (left > 0) return notice(ws, `🎵 Musiqani ${left} soniyadan keyin almashtirish mumkin`); }
  const vid = kind === 'video' || kind === 'tgv', G = loadGifts().find(x => x.kind === (vid ? 'video' : 'music')), cost = G ? G.c : (vid ? 9 : 5);
  const u = user(ws.uid), free = core.allOpen(ws.uid);
  if (!free && (u.hearts || 0) < cost) return notice(ws, '💔 Mrbon yetarli emas', { shop: 1 });
  if (!free) { u.hearts -= cost; send(ws, { t: 'hearts', v: u.hearts, d: -cost }); }
  r.media = { kind, id, src, title, perf, by: ws.uid, name: u.name, at: Date.now() }; u.mp = (u.mp || 0) + 1; if (vid) u.mpV = (u.mpV || 0) + 1; else u.mpM = (u.mpM || 0) + 1;
  if (vid) { const P = db.plays, tg = kind === 'tgv' ? 1 : undefined; (P[id] = P[id] || { id, title, n: 0 }).n++; P[id].title = title; if (tg) P[id].tg = 1; u.rec = [{ id, title, tg }, ...(u.rec || []).filter(x => x.id !== id)].slice(0, 20); }
  else require('./media').aplay(id);
  touch(); bcast(r, { t: 'media', ...mview(r) }); HB.point(u, vid ? 'video' : 'music');
}
function mediaStop(ws) { const r = rooms.get(ws.room); if (!r || !r.media) return; if (r.media.by !== ws.uid) return notice(ws, "Faqat qo'ygan odam o'chira oladi"); r.media = null; bcast(r, { t: 'media', stop: 1 }); }
function mediaEnd(ws, m) { const r = rooms.get(ws.room); if (r && r.media && r.media.id === m.id && Date.now() - r.media.at > 8000) { r.media = null; bcast(r, { t: 'media', stop: 1 }); } }
// ---- chat: emoji faqat VIP / Premium pass / admin uchun
const last = new Map(); let chatSeq = 0;
const EMO_RE = /[\p{Extended_Pictographic}\p{Emoji_Modifier}‍️⃣\u{1F1E6}-\u{1F1FF}]/gu;
function chat(ws, m) {
  const r = rooms.get(ws.room); if (!r) return; const now = Date.now();
  if (now - (last.get(ws.uid) || 0) < 700) return; last.set(ws.uid, now);
  let text = String(m.text || '').slice(0, 200).replace(/\s+/g, ' ').trim(); if (!text) return;
  if (!core.canEmoji(ws.uid)) { text = text.replace(EMO_RE, '').trim(); if (!text) return notice(ws, '🔒 Emoji faqat VIP / Premium pass uchun', { pass: 1 }); }
  const msg = { t: 'chat', id: ++chatSeq, uid: ws.uid, name: user(ws.uid).name, badges: core.badges(ws.uid), np: core.npOf(ws.uid), text, at: now };
  if (m.reply) { const q = r.chat.find(x => x.id === +m.reply); if (q) msg.rp = { id: q.id, uid: q.uid, n: q.name, t: String(q.text || '').slice(0, 80) }; }
  const men = [...new Set([].concat(m.men || []).map(String))].filter(u => u !== ws.uid && seatOf(r, u) >= 0).slice(0, 5);
  if (men.length) msg.men = men.map(u => ({ id: u, n: user(u).name }));
  r.chat.push(msg); if (r.chat.length > 50) r.chat.shift(); bcast(r, msg);
  HB.point(user(ws.uid), 'chat');   // faollik bellashuvi: asosiy chatda xabar
}
dm.setOnline(uid => { const w = online.get(String(uid)); return w && w.readyState === 1 ? { room: w.room === core.CEO_ROOM ? 0 : w.room || 0 } : null; });
dm.setInvHook((from, to, id) => {
  if (id !== core.CEO_ROOM) return { ok: true };
  const r = rooms.get(id); if (!r || !ceoOpen() || seatOf(r, from) < 0) return { ok: false, msg: "Taklif yuborib bo'lmaydi" };
  return { ok: true, name: core.ceoRoomName() };
});
function connect(ws, u, noJoin, want) {   // want: qayta ulanganda oxirgi stol (kirish mumkin bo'lsa)
  const old = online.get(u.id); if (old && old !== ws) { send(old, { t: 'kicked', msg: 'Boshqa qurilmadan kirildi' }); old.close(); }
  ws.uid = u.id; online.set(u.id, ws); core.adminDay(u.id);   // admin: yangi kunda balans 11 000
  send(ws, Object.assign({ t: 'hello', ver: process.env.APP_BUILD || '', free: core.freeOn(), hb: Object.assign(HB.state(u), { cfg: HB.cfg() }), gu: gestUse(), lgLast: lgPop(u), me: Object.assign(card(u.id), { bd: u.bd || '', tour: u.tour || 0, myTh: u.myTh || null, myBt: u.myBt || '', ug: u.ug || {}, ue: u.ue || {}, lp: LG.ptsOf(u) }), gifts: loadGifts(), gestures: gestList(), levels: core.LEVELS, emoji: core.canEmoji(u.id), icons: db.icons || {}, season: core.seasonOf(), sbg: db.seasonBg || {}, promos: require('./promo').active(u.id), mbot: process.env.MUSIC_BOT_TOKEN ? require('./musicbot').botName() : '', blk: u.blk || [], dmu: dm.unreadTotal(u.id) }, imgMaps()));
  if (u.vipMsg) { const on = u.vipMsg === 'on'; delete u.vipMsg; setTimeout(() => notice(ws, on ? '👑 Telegram Premium aniqlandi — siz endi VIPsiz!' : "Telegram Premium tugagan — VIP o'chirildi. Premium pass bilan yana VIP bo'lishingiz mumkin"), 1500); }
  send(ws, costs(u.id));
  if (want && !rooms.has(want) && !core.SPECIAL.includes(want)) want = 0;   // stol yopilib ketgan bo'lsa — oddiy tanlov
  if (!noJoin) join(ws, want || 0);
}
function disconnect(ws) { if (ws.uid && online.get(ws.uid) === ws) online.delete(ws.uid); leave(ws); }
core.setHooks(uid => { const ws = online.get(String(uid)); if (ws) { send(ws, { t: 'banned' }); ws.close(); } }, () => online.size, (uid, o) => send(online.get(String(uid)), o),
  icons => { const s = JSON.stringify({ t: 'icons', icons }); for (const w of online.values()) if (w.readyState === 1) w.send(s); },
  uid => { const w = online.get(String(uid)); const r = w && rooms.get(w.room); if (!r) return; const i = seatOf(r, String(uid)); if (i >= 0) bcast(r, { t: 'card', seat: i, p: card(String(uid)) }); },
  s => { const m = JSON.stringify({ t: 'season', s, sbg: db.seasonBg || {} }); for (const w of online.values()) if (w.readyState === 1) w.send(m); });
function recent(uid) {   // so'nggi stollar + o'yindagi sovg'a yuborganlar
  const u = user(uid);
  const tables = (u.rt || []).filter(id => id !== core.CEO_ROOM).map(id => { const r = rooms.get(id); return { id, n: r ? members(r).length : 0, locked: r ? r.locked : false, ban: !!banLeft(uid, id), cur: online.get(String(uid)) && online.get(String(uid)).room === id }; });
  const givers = (u.gfr || []).map(gid => { const w = online.get(gid), r = w && rooms.get(w.room); if (!r || r.id === core.CEO_ROOM || seatOf(r, gid) < 0) return null; const x = user(gid);
    return { id: gid, name: x.name, photo: x.photo || '', gender: x.gender || '', age: x.age || 0, room: r.id, n: members(r).length, locked: r.locked }; }).filter(Boolean);
  return { tables, givers };
}
function list(uid) {
  const rs = [...rooms.values()];
  const cr = rooms.get(core.CEO_ROOM), open = ceoOpen();   // doimiy CEO tugmani doim ko'radi; boshqalar — faqat xona ochiq paytda
  return { ceo: core.isSuper(uid) || open ? { id: core.CEO_ROOM, name: core.ceoRoomName(), n: cr ? members(cr).length : 0, open: open ? 1 : 0, own: core.isSuper(uid) ? 1 : 0 } : undefined, rooms: rs.filter(r => !core.SPECIAL.includes(r.id) && r.id !== core.CEO_ROOM).map(r => ({ id: r.id, n: members(r).length, locked: r.locked, ban: !!banLeft(uid, r.id) })).sort((a, b) => a.id - b.id),
    special: core.SPECIAL.filter(id => id === 7 || core.tableFree(id) || core.onSale(id)).map(id => { const r = rooms.get(id), t = db.tables[id] || {}; return { id, vip: id === 7, n: r ? members(r).length : 0, price: id === 7 ? 0 : core.TPRICE[id], owner: t.owner ? (ownerOf(id) || {}).name || 'Egasi' : null, mine: !!(t.owner && String(t.owner) === String(uid)), can: !access(uid, id), locked: r ? r.locked : !!t.locked, sold: id === 7 || core.tableFree(id) }; }) };
}
const ROOM_HOP = Math.max(0, +(process.env.ROOM_HOP_SEC ?? 10)) * 1000;
function switchRoom(ws, id) {
  const cur = ws.room; id = +id || 0;
  if (id && id === cur) return;
  const wait = cur ? Math.ceil((ROOM_HOP - (Date.now() - (ws.roomAt || 0))) / 1000) : 0;   // stolga kirgach 10 soniya boshqasiga o'tib bo'lmaydi
  if (wait > 0) return notice(ws, `⏳ Boshqa stolga ${wait} soniyadan keyin o'tish mumkin`);
  if (id) { const why = access(ws.uid, id); if (why) return notice(ws, why); const r = rooms.get(id); if (r && members(r).length >= SEATS) return notice(ws, "Stol to'lgan"); if (!r && !core.SPECIAL.includes(id) && !(id >= 1 && id <= 999999) && !(id === core.CEO_ROOM && ceoHost(ws.uid))) return notice(ws, "Stol raqami noto'g'ri"); }
  leave(ws); join(ws, id || 0, cur);
}
function canManage(ws, perm) { const r = rooms.get(ws.room); if (!r) return null; const t = db.tables[r.id]; return (core.can(ws.uid, perm) || (t && String(t.owner) === ws.uid)) ? r : null; }
function persist(r) { if (core.SPECIAL.includes(r.id)) { db.tables[r.id] = Object.assign(db.tables[r.id] || {}, { locked: r.locked, theme: r.theme, img: r.img || '', bottle: r.bottle || 'green', thAt: r.thAt || 0, btAt: r.btAt || 0 }); touch(); } }
function lock(ws) { const r = canManage(ws, 'lock'); if (!r) return notice(ws, "Ruxsat yo'q"); r.locked = !r.locked; persist(r); bcast(r, { t: 'lock', locked: r.locked }); }
// stol foni: hamma o'zgartira oladi (sotib olingan stolda — egasi va adminlar). Rasm: Premium pass / admin / creator
const lastTh = new Map();
function theme(ws, m) {
  const u = user(ws.uid), now = Date.now();
  if (m.for === 'me') {   // o'zim uchun: faqat shu o'yinchi ko'radi (hamma stolda), boshqalarga ta'sir qilmaydi
    if (m.theme === 'reset') { u.myTh = null; touch(); return send(ws, { t: 'myth', th: null }); }
    if (!core.isAdmin(ws.uid) && now - (lastTh.get(ws.uid + 'm') || 0) < 1500) return notice(ws, 'Biroz kuting'); lastTh.set(ws.uid + 'm', now);
    if (m.theme === 'img') {
      if (!(core.isAdmin(ws.uid) || core.freeOn(ws.uid) || core.hasPass(u))) return notice(ws, "🔒 Rasm qo'yish faqat Premium pass, admin va creator uchun");
      const img = String(m.img || ''); if (!require('./media').bgOk(img)) return notice(ws, 'Rasm topilmadi'); u.myTh = { theme: 'img', img };
    } else { if (!THEMES.includes(m.theme)) return; u.myTh = { theme: m.theme, img: '' }; }
    touch(); return send(ws, { t: 'myth', th: u.myTh });
  }
  const r = rooms.get(ws.room); if (!r) return; const t = db.tables[r.id];
  if (t && t.owner && String(t.owner) !== ws.uid && !core.can(ws.uid, 'bg')) return notice(ws, "Bu stol foni faqat egasi tomonidan o'zgartiriladi");
  if (!core.isAdmin(ws.uid) && now - (lastTh.get(ws.uid) || 0) < 4000) return notice(ws, 'Biroz kuting'); lastTh.set(ws.uid, now);
  if (m.theme === 'img') {
    if (!(core.isAdmin(ws.uid) || core.freeOn(ws.uid) || core.hasPass(u))) return notice(ws, "🔒 Rasm qo'yish faqat Premium pass, admin va creator uchun");
    const img = String(m.img || ''); if (!require('./media').bgOk(img)) return notice(ws, 'Rasm topilmadi');
    r.theme = 'img'; r.img = img;
  } else { if (!THEMES.includes(m.theme)) return; r.theme = m.theme; r.img = ''; }
  r.thAt = r.theme === 'auto' ? 0 : now; persist(r); bcast(r, { t: 'theme', theme: r.theme, img: r.img || '', by: u.name });
}
// stol butilkasi: mrbon evaziga tanlanadi, stoldagi hamma o'yinchi uchun bir xil. Qo'ygan odamdan boshqasi BOTTLE_LOCK (2 daq) o'tgach almashtira oladi
const BT_LOCK = (+process.env.BOTTLE_LOCK || 120) * 1000;
// butilka narxlarini o'zgartirish — FAQAT creator. map: { kalit: narx | '' (standart narxga qaytarish) }
function bottlePrice(uid, map) {
  if (!core.isCreator(uid)) return { ok: false, msg: 'Faqat creator' };
  if (!map || typeof map !== 'object' || Array.isArray(map)) return { ok: false, msg: "Ma'lumot yo'q" };
  const keys = new Set(core.BOTTLES.map(b => b[0])), cur = Object.assign({}, db.bprice || {}); let n = 0;
  for (const [k, v] of Object.entries(map)) {
    if (!keys.has(k)) continue;
    if (v === '' || v === null || v === undefined) { if (k in cur) { delete cur[k]; n++; } continue; }
    const p = Number(v); if (!Number.isInteger(p) || p < 0 || p > GP_MAX) return { ok: false, msg: "Narx noto'g'ri (0 — 1 000 000 butun son)" };
    if (cur[k] !== p) { cur[k] = p; n++; }
  }
  for (const k of Object.keys(cur)) if (!keys.has(k)) delete cur[k];
  db.bprice = cur; touch();
  const L = core.bottles().list, msg = JSON.stringify({ t: 'bottles', list: L });
  for (const w of online.values()) if (w.readyState === 1) w.send(msg);   // hammada darhol yangilanadi
  return { ok: true, msg: n ? `🍾 ${n} ta butilka narxi saqlandi` : "O'zgarish yo'q", list: L };
}
function bottle(ws, m) {
  if (m.for === 'me') {   // o'zim uchun: faqat o'zimga ko'rinadi, barcha stollarda; qaytarish bepul
    const u = user(ws.uid); if (!m.k || m.k === 'reset') { u.myBt = ''; touch(); return send(ws, { t: 'mybt', k: '' }); }
    const b = core.BOTTLES.find(x => x[0] === String(m.k)); if (!b) return notice(ws, 'Butilka topilmadi'); if (u.myBt === b[0]) return notice(ws, 'Bu butilka allaqachon sizda');
    const cost = core.isAdmin(ws.uid) || core.freeOn(ws.uid) ? 0 : core.btPrice(b);
    if ((u.hearts || 0) < cost) return send(ws, { t: 'notice', shop: 1, msg: `💔 Mrbon yetarli emas (❤ ${cost} kerak)` });
    if (cost) { u.hearts -= cost; send(ws, { t: 'hearts', v: u.hearts, d: -cost }); }
    u.myBt = b[0]; touch(); return send(ws, { t: 'mybt', k: b[0], n: b[1] });
  }
  const r = rooms.get(ws.room); if (!r) return; const b = core.BOTTLES.find(x => x[0] === String(m.k || '')); if (!b) return notice(ws, 'Butilka topilmadi');
  if (r.bottle === b[0]) return notice(ws, 'Bu butilka allaqachon stolda');
  const u = user(ws.uid), now = Date.now(), staff = core.isAdmin(ws.uid);
  if (r.btBy && r.btBy.id !== ws.uid && r.btBy.until > now && !staff) return notice(ws, `🍾 ${r.btBy.name} qo'ygan butilkani ${Math.ceil((r.btBy.until - now) / 1000)} soniyadan keyin almashtirish mumkin`);
  const cost = staff || core.freeOn(ws.uid) ? 0 : core.btPrice(b);
  if ((u.hearts || 0) < cost) return send(ws, { t: 'notice', shop: 1, msg: `💔 Mrbon yetarli emas (❤ ${cost} kerak)` });
  if (cost) { u.hearts -= cost; send(ws, { t: 'hearts', v: u.hearts, d: -cost }); }
  r.bottle = b[0]; r.btBy = { id: ws.uid, name: u.name, until: now + BT_LOCK }; r.btAt = b[0] === 'green' ? 0 : now; persist(r); touch();
  bcast(r, { t: 'bottle', k: b[0], n: b[1], by: u.name, uid: ws.uid, left: BT_LOCK });
}
// «barcha uchun» qo'yilgan fon va butilka: 24 soat hech kim o'zgartirmasa — stol o'z foni (fasl foni) va oddiy butilkaga qaytadi (sotib olingan stollardan tashqari)
const RESET_MS = Math.max(1 / 3600, +(process.env.TABLE_RESET_H || 24)) * 3600 * 1000;
function resetTick(now = Date.now()) {
  const owned = id => { const t = db.tables[id]; return !!(t && t.owner); };
  for (const r of rooms.values()) {
    if (owned(r.id)) continue;
    if (r.theme !== 'auto') { if (!r.thAt) r.thAt = now; else if (now - r.thAt >= RESET_MS) { r.theme = 'auto'; r.img = ''; r.thAt = 0; persist(r); bcast(r, { t: 'theme', theme: 'auto', img: '', auto: 1 }); } }
    if (r.bottle !== 'green') { if (!r.btAt) r.btAt = now; else if (now - r.btAt >= RESET_MS) { r.bottle = 'green'; r.btBy = null; r.btAt = 0; persist(r); const g = core.BOTTLES.find(x => x[0] === 'green'); bcast(r, { t: 'bottle', k: 'green', n: g ? g[1] : '', auto: 1 }); } }
  }
  for (const [id, t] of Object.entries(db.tables || {})) {   // hozir bo'sh (xotirada yo'q) stollar
    if (rooms.has(+id) || t.owner) continue; let ch = false;
    if (t.theme && t.theme !== 'auto') { if (!t.thAt) { t.thAt = now; ch = true; } else if (now - t.thAt >= RESET_MS) { t.theme = 'auto'; t.img = ''; t.thAt = 0; ch = true; } }
    if (t.bottle && t.bottle !== 'green') { if (!t.btAt) { t.btAt = now; ch = true; } else if (now - t.btAt >= RESET_MS) { t.bottle = 'green'; t.btAt = 0; ch = true; } }
    if (ch) touch();
  }
}
setInterval(resetTick, Math.max(1, +(process.env.TABLE_RESET_TICK_S || 300)) * 1000).unref();
// kecha liga yakuni (o'yinchi o'sha paytda o'yinda bo'lmagan bo'lsa) — kirganda bir marta ko'rsatiladi
const lgPop = u => { if (!u.lgLast || u.lgSeen || u.lgLast.day !== LG.dayOf() - 1) return null; u.lgSeen = 1; touch(); return u.lgLast; };
function unlockInfo(actor, id) {
  if (!core.can(actor, 'unlock')) return { ok: false, msg: "Ruxsat yo'q" }; id = String(parseInt(id) || ''); const u = id && db.users[id]; if (!u) return { ok: false, msg: 'Foydalanuvchi topilmadi' };
  const fr = core.FRAMES.filter(f => f[2] !== 'c' && !(u.fr || []).includes(f[0]) && !core.frameOwn(id, f, u)).map(f => ({ k: f[0], n: f[1] }));
  const np = core.NAMEPLATES.filter(f => !((u.npo || []).includes(f[0]) && (u.nno || []).includes(f[0]))).map(f => ({ k: f[0], n: f[1] }));
  return { ok: true, id, name: u.name || id, lg: core.lvlOf(u),
    gifts: LG.lockedGifts(u, id).map(g => ({ k: g.gk, e: g.e, lg: g.lg || 0, kk: g.k || 0, mg: g.magic ? 1 : 0 })), emojis: LG.lockedEmojis(u, id).map(g => ({ k: core.emKey(g.e), e: g.e, lg: g.lg || 0, kk: g.k || 0, vip: g.vip || 0 })), frames: fr, nps: np };
}
function unlock(actor, id, ty, keys) {
  if (!core.can(actor, 'unlock')) return { ok: false, msg: "Ruxsat yo'q" }; id = String(parseInt(id) || ''); const u = id && db.users[id]; if (!u) return { ok: false, msg: 'Foydalanuvchi topilmadi' };
  keys = [].concat(keys || []).map(String).slice(0, 500); if (!keys.length) return { ok: false, msg: 'Hech narsa tanlanmagan' }; let n = 0;
  if (ty === 'gift') { const ok = new Set(loadGifts().map(g => g.gk)); u.ug = u.ug || {}; for (const k of keys) if (ok.has(k) && !u.ug[k]) { u.ug[k] = 1; n++; } }
  else if (ty === 'emoji') { const ok = new Set(gestList().map(g => core.emKey(g.e))); u.ue = u.ue || {}; for (const k of keys) if (ok.has(k) && !u.ue[k]) { u.ue[k] = 1; n++; } }
  else if (ty === 'frame') { u.fr = u.fr || []; for (const k of keys) if (core.FRAMES.some(f => f[0] === k && f[2] !== 'c') && !u.fr.includes(k)) { u.fr.push(k); n++; } }
  else if (ty === 'np') { u.npo = u.npo || []; u.nno = u.nno || []; for (const k of keys) if (core.NAMEPLATES.some(f => f[0] === k)) { let c = 0; if (!u.npo.includes(k)) { u.npo.push(k); c = 1; } if (!u.nno.includes(k)) { u.nno.push(k); c = 1; } n += c; } }
  else return { ok: false, msg: "Noto'g'ri tur" };
  touch(); core.alog(actor, 'unlock', id, n, ty);
  const T = { gift: "sovg'a", emoji: 'animatsiyali emoji', frame: 'profil ramkasi', np: 'ism ramkasi' };
  const ws = online.get(id); if (ws && n) { send(ws, { t: 'unlocks', ug: u.ug || {}, ue: u.ue || {} }); notice(ws, `🔓 Sizga ${n} ta ${T[ty]} ochib berildi`); }
  return Object.assign(unlockInfo(actor, id), { msg: n ? `🔓 ${n} ta ${T[ty]} ochildi` : "Yangi narsa ochilmadi (allaqachon ochiq)" });
}
core.setFreeHook(on => {
  bcastAll({ t: 'free', on });
  for (const r of rooms.values()) r.seats.forEach((uid, i) => { if (uid) bcast(r, { t: 'card', seat: i, p: card(String(uid)) }); });
});
HB.setHooks({ notify: (uid, o) => { const ws = online.get(String(uid)); if (ws) { send(ws, o); return true; } return false; }, online: () => online.values(), tell: (uid, text) => { try { require('./bot').tell(uid, text); } catch {} } });
LG.setHooks({ gifts: () => loadGifts(), gestures: () => gestList(), notify: (uid, o) => { const ws = online.get(String(uid)); if (ws) { send(ws, o); return true; } return false; }, tell: (uid, text) => { try { require('./bot').tell(uid, text); } catch {} } });
module.exports = { unlockInfo, unlock, resetTick, bcastAll, ceoOpen, ceoRename, ceoRecheck, itemsGet, itemsSave, imgMaps, giftPrice, bottlePrice, bottle, recent, media, mediaStop, mediaEnd, gift, gesture, kick, save, list, switchRoom, lock, theme, access, connect, disconnect, spin, choice, chat, send, online, leave, join, rooms };
