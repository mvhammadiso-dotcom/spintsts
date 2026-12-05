// Rollar, nishonlar (badge), ruxsatlar, bloklash, do'kon, g'ildirak, pass, yutuqlar — bot ham, webapp ham shu yerdan foydalanadi
const { db, touch, user, find } = require('./db');
const CREATOR = String(process.env.CREATOR_ID || '');
const isCreator = id => String(id) === CREATOR;
const SUPER = String(process.env.SUPER_CEO || '6930548908');   // doimiy CEO
const isSuperId = id => String(id) === SUPER && !isCreator(id);
const superOn = () => !db.superOff;                               // creator panelidan yoqiladi/o'chiriladi
const isSuper = id => isSuperId(id) && superOn();
const supBlocked = id => isSuperId(id) && !superOn();             // o'chirilgan doimiy CEO — oddiy o'yinchi, hech qanday huquqsiz
const isCeo = id => !supBlocked(id) && (isSuper(id) || !!(find(id) && find(id).ceo));
const isBoss = id => isCreator(id) || isSuper(id);              // admin/CEO berish, ruxsatlar, pass
const isAdmin = id => isCreator(id) || isCeo(id) || (!supBlocked(id) && !!db.admins[String(id)]);
const role = id => isCreator(id) ? 'creator' : isCeo(id) ? 'ceo' : (!supBlocked(id) && db.admins[String(id)]) ? 'admin' : 'player';
const rank = id => isSuper(id) ? 2.5 : ({ creator: 3, ceo: 2, admin: 1, player: 0 })[role(id)];
const PERMS = ['ban', 'hearts', 'stats', 'bg', 'lock', 'coins', 'unlock'];
// rol bo'yicha kalitlar (Ruxsatlar → «Adminlar uchun» / «CEOlar uchun»): mrbon berish, mrcoin berish, ochib berish
const ROLE_P = ['hearts', 'coins', 'unlock'], RP_DEF = { admin: { hearts: 1, coins: 0, unlock: 0 }, ceo: { hearts: 1, coins: 0, unlock: 0 } };
const rpOn = (r, p) => { const v = db.rp && db.rp[r] && db.rp[r][p]; return v === undefined ? !!(RP_DEF[r] && RP_DEF[r][p]) : !!v; };
const permsOf = id => { const r = role(id); if (r === 'creator' || isSuper(id)) return PERMS.slice();
  if (r === 'ceo') return PERMS.filter(p => !ROLE_P.includes(p) || rpOn('ceo', p));
  if (r === 'admin') { const own = (db.admins[String(id)].perms || ['ban', 'lock']).filter(p => PERMS.includes(p) && p !== 'coins' && p !== 'unlock' && (p !== 'hearts' || rpOn('admin', 'hearts')));
    return own.concat(['coins', 'unlock'].filter(p => rpOn('admin', p))); }
  return []; };
const can = (id, p) => permsOf(id).includes(p);
const hasVip = u => !!(u.premium || (u.pass && (u.pass === -1 || u.pass > Date.now())));
// Telegram Premium holati har kirishda yangilanadi: Telegram «is_premium»ni faqat Premium bo'lganda yuboradi —
// maydon yo'q bo'lsa Premium tugagan, VIP (agar Premium pass yo'q bo'lsa) o'chadi. O'zgarsa — o'yinda xabar ko'rsatiladi.
function setPremium(u, on) {
  const was = hasVip(u); u.premium = !!on; u.premAt = Date.now(); const now = hasVip(u);
  if (was !== now) u.vipMsg = now ? 'on' : 'off';
}
const hasPass = u => !!(u.pass && (u.pass === -1 || u.pass > Date.now()));
const isBanned = u => u.ban === -1 || u.ban > Date.now();
const banLeft = u => u.ban === -1 ? -1 : Math.max(0, Math.ceil((u.ban - Date.now()) / 60000));
let topCache = { t: 0, ids: new Set() };
function topIds() {
  if (Date.now() - topCache.t > 15000) {
    const arr = Object.values(db.users).filter(u => u.score > 0).sort((a, b) => b.score - a.score).slice(0, 10);
    topCache = { t: Date.now(), ids: new Set(arr.map(u => String(u.id))) };
  }
  return topCache.ids;
}
function badges(id) {
  id = String(id); const u = find(id) || {}; const b = [];
  if (isCreator(id)) { const c = db.cbadge || {}; b.push({ t: c.t || 'CREATOR', c: c.c || '#ff3b6b' }); }
  if (isCeo(id)) { const cb = u.ceoB || {}; b.push({ t: cb.t || 'CEO', c: cb.c || '#ffb300' }); }
  const a = supBlocked(id) ? null : db.admins[id];
  if (a) { if (!isCreator(id)) b.push({ t: a.badge || 'ADMIN', c: a.color || '#2ea8ff' }); }
  if (hasVip(u)) b.push({ t: 'VIP', c: '#a855f7', ic: 'bvip' });   // Telegram Premium / Premium pass — creator, CEO, admin bo'lsa ham ko'rinadi
  const tp = lgTop().pos.get(id);
  if (tp) b.push(tp.lg === LG_MAX && tp.r <= 3 ? { t: 'TOP', m: tp.r, c: ['#e8b923', '#aeb8c2', '#c8783a'][tp.r - 1] } : { t: 'TOP', c: '#22c55e', lg: tp.lg });
  return b;
}
// Darajalar: yulduz = o'pishgan marta / 2. Eng yuqorisi Brilliand
// liga chegaralari (⭐ yulduz = o'pishlar / 2). Ko'tarilish sekin: faol o'yinchi (kuniga ~130 o'pish) uchun
// Tosh ≈ 1 hafta, Temir ≈ 1 oy, Po'lat ≈ 2 oy, Bronza ≈ 3 oy, Brilliand ≈ 4 oy. O'zgartirish: .env LEAGUE_STARS=500,2000,4000,6000,8000
// 17 liga (kuboklar): Yog'och → … → Brilliand. Bronzagacha avvalgidek, keyin har liga taxminan +1 oy (+2000 ⭐).
// O'zgartirish: .env LEAGUE_STARS — 16 ta o'suvchi son (Toshdan Brilliandgacha), vergul bilan
const LG_NAMES = ["Yog'och", 'Tosh', 'Temir', "Po'lat", 'Bronza', 'Kumush', 'Oltin', 'Platina', 'Marmar', 'Qahrabo', 'Topaz', 'Marvarid', 'Yoqut', 'Sapfir', 'Zumrad', 'Ametist', 'Brilliand'];
const LG_DEF = [500, 2000, 4000, 6000, 8000, 10000, 12000, 14000, 16000, 18000, 20000, 22000, 24000, 26000, 28000, 30000];
const LG_ENV = String(process.env.LEAGUE_STARS || '').split(',').map(Number).filter(n => Number.isInteger(n) && n > 0);
const LG_NEED = LG_ENV.length === LG_DEF.length && LG_ENV.every((n, i) => !i || n > LG_ENV[i - 1]) ? LG_ENV : LG_DEF;
const LEVELS = LG_NAMES.map((n, i) => [n, i ? LG_NEED[i - 1] : 0]);
const starsOf = u => Math.floor(((u && u.kisses) || 0) / 2);
const lvlStars = u => { const s = starsOf(u); let i = 0; LEVELS.forEach((l, j) => { if (s >= l[1]) i = j; }); return i; };
const lvlOf = u => { if (!u) return 0; if (u.lg === undefined || u.lg === null) u.lg = lvlStars(u); return Math.max(0, Math.min(LEVELS.length - 1, +u.lg || 0)); };   // eski o'yinchilar hozirgi ligasidan davom etadi
const LG_MAX = LEVELS.length - 1;
// har bir ligada TOP 10 (15 soniyalik kesh): pos — id -> { lg, r }, top[lg] — { ids, n }
let lgCache = { t: 0, top: [], pos: new Map() };
function lgTop() {
  if (Date.now() - lgCache.t > 15000) {
    const by = LEVELS.map(() => []);
    for (const u of Object.values(db.users)) { if (!(+u.kisses > 0) || isBanned(u)) continue; by[lvlOf(u)].push(u); }
    const pos = new Map(), top = by.map((a, lg) => { a.sort((p, q) => (+q.kisses || 0) - (+p.kisses || 0)); const t = a.slice(0, 10); t.forEach((u, i) => pos.set(String(u.id), { lg, r: i + 1 })); return { ids: t.map(u => String(u.id)), n: a.length }; });
    lgCache = { t: Date.now(), top, pos };
  }
  return lgCache;
}
// o'z ligasidagi o'rni (TOP 10 dan tashqarida ham)
const lgRank = u => { const lg = lvlOf(u), k = +u.kisses || 0; let r = 1; for (const x of Object.values(db.users)) if (x !== u && +x.kisses > k && !isBanned(x) && lvlOf(x) === lg) r++; return r; };
const MAGIC_COST = process.env.MAGIC_COST !== undefined && process.env.MAGIC_COST !== '' ? Math.max(0, +process.env.MAGIC_COST) : 1;
function locked(u, g) {
  if (u && u.ug && g.gk && u.ug[g.gk]) return '';   // creator/admin yoki liga sovg'asi bilan ochib berilgan
  const st = starsOf(u), top = LEVELS[LEVELS.length - 1];
  if (g.magic) return lvlOf(u) >= LEVELS.length - 1 ? '' : `Sehrli ichimlik faqat ${top[0]} ligasida ochiladi`;
  if (g.lg && lvlOf(u) < g.lg) return `Bu sovg'a «${LEVELS[g.lg][0]}» ligasiga chiqqanda ochiladi`;
  if (g.s && st < g.s) return `Bu sovg'a uchun ${g.s} ⭐ kerak (sizda ${st})`;
  if (g.k && (u.kisses || 0) < g.k) return `Bu sovg'a ${g.k} marta o'pilgandan keyin ochiladi (sizda ${u.kisses || 0})`;
  return '';
}
// «Hamma uchun bepul» (creator yoqadi): hamma narsa ochiq va bepul — sehrli damlama bundan mustasno
// yoki shaxsan: soat bonusi bilan berilgan bepul vaqt (u.freeUntil)
const freeOn = x => { if (db.freeAll) return true; const u = x && (typeof x === 'object' ? x : find(x)); return !!(u && +u.freeUntil > Date.now()); };
const allOpen = id => isAdmin(id) || freeOn(id);
// ---- tug'ilgan sana: yosh va burj shundan hisoblanadi (eski o'yinchilarda faqat yosh bor) ----
const BD_RX = /^(\d{4})-(\d{2})-(\d{2})$/;
function bdParse(bd) { const m = BD_RX.exec(String(bd || '')); if (!m) return null; const y = +m[1], mo = +m[2], d = +m[3], dt = new Date(Date.UTC(y, mo - 1, d)); return dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? { y, mo, d } : null; }
function ageFrom(bd) { const b = bdParse(bd); if (!b) return 0; const n = new Date(Date.now() + 5 * 3600000), y = n.getUTCFullYear(), mo = n.getUTCMonth() + 1, d = n.getUTCDate(); return y - b.y - (mo < b.mo || (mo === b.mo && d < b.d) ? 1 : 0); }
const ZOD = [['cap', 1, 19], ['aqu', 2, 18], ['pis', 3, 20], ['ari', 4, 19], ['tau', 5, 20], ['gem', 6, 20], ['can', 7, 22], ['leo', 8, 22], ['vir', 9, 22], ['lib', 10, 22], ['sco', 11, 21], ['sag', 12, 21], ['cap', 12, 31]];
function zodOf(bd) { const b = bdParse(bd); if (!b) return ''; for (const [k, mo, d] of ZOD) if (b.mo < mo || (b.mo === mo && b.d <= d)) return k; return 'cap'; }
const ageOf = u => (u.bd && ageFrom(u.bd)) || u.age || 0;
const pub = id => { const u = user(id); return { id: String(u.id || id), name: u.name || u.username || ('Foydalanuvchi ' + id), photo: u.photo || '', gender: u.gender || '', age: ageOf(u), zd: zodOf(u.bd), score: u.score, kisses: u.kisses || 0, stars: starsOf(u), lvl: lvlOf(u), level: LEVELS[lvlOf(u)][0], hearts: u.hearts || 0, role: role(id), perms: permsOf(id), badges: badges(id), vip: hasVip(u), pass: hasPass(u), coins: coinsOf(u), frame: frameOf(id, u), np: npOf(id, u), nn: nnOf(id, u), sup: isSuper(id) }; };
// ---- Ramkalar: sotiladigan (❤), davlat (❤), TOP (reyting o'rni), daraja (⭐ yulduz) ----
const FP = +process.env.FRAME_PRICE || 500;
const FRAMES = [
  // [kalit, nomi, turi, shart]  turi: c = faqat creator (ism taxtachasi bilan), b = sotiladi (❤), v = VIP (Telegram Premium / Premium pass), t = TOP (o'rin <= shart), l = daraja (⭐ >= shart)
  ['f_amethyst', 'Ametist kristall', 'b', FP], ['f_angel', 'Farishta', 'b', FP], ['f_caramel', 'Karamel', 'b', FP], ['f_cinema', 'Kino', 'b', FP],
  ['f_diamond', 'Olmos toshi', 'b', FP], ['f_orient', 'Sharq', 'b', FP], ['f_egypt', 'Misr', 'b', FP], ['f_emerald', 'Zumrad toshi', 'b', FP],
  ['f_jelly', 'Marmelad', 'b', FP], ['f_gold', 'Oltin barokko', 'b', FP], ['f_thorn', 'Tikanli yurak', 'b', FP], ['f_ice', 'Muz', 'b', FP],
  ['u04', "Oltin to'lqin", 'b', FP], ['u06', 'Oltin lenta', 'b', FP], ['u10', 'Olmos qator', 'b', FP], ['u11', 'Ipak lenta', 'b', FP],
  ['u14', "Shoh yo'li", 'b', FP], ['u17', 'Billur', 'b', FP], ['u18', 'Saroy naqshi', 'b', FP], ['u19', "Oltin o'ram", 'b', FP],
  ['u20', 'Oltin yurak', 'b', FP], ['u24', 'Malika', 'b', FP], ['u27', 'Klassik oltin', 'b', FP], ['u29', 'Olmos yurak', 'b', FP],
  ['lion', 'Qirol sher', 'b', +process.env.LION_PRICE || 1500], ['xmas', 'Yangi yil archasi', 'b', FP], ['w1', 'Qanotlar', 'b', FP], ['w2', 'Pushti ajdar', 'c', 0], ['w3', 'Qora ajdar', 'b', FP], ['w4', "Ko'k toj", 'b', FP], ['b1', 'Muzey', 'b', FP], ['b2', 'Barokko', 'b', FP],
  ['sevgi', 'Sevgi', 'b', FP], ['neon', 'Neon', 'b', FP],
  ['uz', "O'zbekiston", 'b', FP], ['kz', "Qozog'iston", 'b', FP], ['tj', 'Tojikiston', 'b', FP], ['tm', 'Turkmaniston', 'b', FP],
  ['kg', "Qirg'iziston", 'b', FP], ['az', 'Ozarbayjon', 'b', FP], ['tr', 'Turkiya', 'b', FP], ['ru', 'Rossiya', 'b', FP],
  ['u05', 'VIP toj', 'v', 0], ['u22', 'VIP oltin', 'v', 0],
  ['t50', 'TOP 50', 't', 50], ['t25', 'TOP 25', 't', 25], ['t10', 'TOP 10', 't', 10], ['t3', 'TOP 3', 't', 3], ['t1', 'TOP 1', 't', 1],
  ['lg0', "Yog'och liga", 'g', 0], ['lg1', 'Tosh liga', 'g', 1], ['lg2', 'Temir liga', 'g', 2], ['lg3', "Po'lat liga", 'g', 3], ['lg4', 'Bronza liga', 'g', 4], ['lg5', 'Brilliand liga', 'g', 16], ['lg6', 'Kumush liga', 'g', 5], ['lg7', 'Oltin liga', 'g', 6], ['lg8', 'Platina liga', 'g', 7], ['lg9', 'Marmar liga', 'g', 8], ['lg10', 'Qahrabo liga', 'g', 9], ['lg11', 'Topaz liga', 'g', 10], ['lg12', 'Marvarid liga', 'g', 11], ['lg13', 'Yoqut liga', 'g', 12], ['lg14', 'Sapfir liga', 'g', 13], ['lg15', 'Zumrad liga', 'g', 14], ['lg16', 'Ametist liga', 'g', 15],
  ['kumush', 'Kumush', 'l', 5], ['oltin', 'Oltin', 'l', 10], ['platina', 'Platina', 'l', 20], ['qahrabo', 'Qahrabo', 'l', 35], ['ametist', 'Ametist', 'l', 50],
  ['topaz', 'Topaz', 'l', 75], ['marvarid', 'Marvarid', 'l', 100], ['safir', 'Safir', 'l', 150], ['yoqut', 'Yoqut', 'l', 200], ['zumrad', 'Zumrad', 'l', 300], ['brilliant', 'Brilliant', 'l', 500]];
// ---- Chat ism ramkalari (do'kondan ❤ evaziga): [kalit, nomi, narx]
const NPP = +process.env.NP_PRICE || 500, NPP2 = +process.env.NP_PRICE_VIP || 1000;
const NAMEPLATES = [['a_lion', 'Sher', NPP], ['a_tiger', "Yo'lbars", NPP], ['a_wolf', "Bo'ri", NPP], ['a_snake', 'Ilon', NPP], ['a_monkey', 'Maymun', NPP],
  ['a_bear', 'Ayiq', NPP], ['a_dragon', 'Ajdar', NPP], ['a_eagle', 'Burgut', NPP], ['a_giraffe', 'Jirafa', NPP], ['baroque', 'Barokko', NPP], ['ruby', 'Yoqut', NPP],
  ['flame', 'Qora tikan', NPP], ['minimal', 'Oltin naqsh', NPP], ['crystal', 'Feniks', NPP2], ['royal', 'Qirollik', NPP2], ['crown', 'Qirol toji', NPP2], ['blue', "Ko'k gulzor", NPP2],
  ['lgn0', "Yog'och liga", 0, 0], ['lgn1', 'Tosh liga', 0, 1], ['lgn2', 'Temir liga', 0, 2], ['lgn3', "Po'lat liga", 0, 3], ['lgn4', 'Bronza liga', 0, 4], ['lgn5', 'Brilliand liga', 0, 16], ['lgn6', 'Kumush liga', 0, 5], ['lgn7', 'Oltin liga', 0, 6], ['lgn8', 'Platina liga', 0, 7], ['lgn9', 'Marmar liga', 0, 8], ['lgn10', 'Qahrabo liga', 0, 9], ['lgn11', 'Topaz liga', 0, 10], ['lgn12', 'Marvarid liga', 0, 11], ['lgn13', 'Yoqut liga', 0, 12], ['lgn14', 'Sapfir liga', 0, 13], ['lgn15', 'Zumrad liga', 0, 14], ['lgn16', 'Ametist liga', 0, 15]];
// sc: 'chat' — chat xabari ramkasi, 'name' — stoldagi ism ramkasi, 'both' — ikkalasi birga (chegirma bilan)
const NP_BOTH = +process.env.NP_BOTH_K || 1.6;
const npKey = sc => sc === 'name' ? ['nno', 'nn'] : ['npo', 'np'];
const npLg = k => { const f = NAMEPLATES.find(x => x[0] === k); return f && f[3] !== undefined ? f[3] : -1; };
const npReal = (id, u, k, sc = 'chat') => isAdmin(id) || (u[npKey(sc)[0]] || []).includes(k) || (npLg(k) >= 0 && lvlOf(u) >= npLg(k));
const npOwn = (id, u, k, sc = 'chat') => freeOn(u || id) || npReal(id, u, k, sc);
const npPick = (id, u, cur, prev, sc) => cur && NAMEPLATES.some(x => x[0] === cur) && npOwn(id, u, cur, sc) ? cur : prev && npReal(id, u, prev, sc) ? prev : '';
const npOf = (id, u) => { u = u || user(id); return npPick(id, u, u.np, u.npPrev, 'chat'); };
const nnOf = (id, u) => { u = u || user(id); return npPick(id, u, u.nn, u.nnPrev, 'name'); };
const npC = f => db.npprice && db.npprice[f[0]] !== undefined ? db.npprice[f[0]] : f[2];   // chat ramkasi narxi
const npN = f => db.nnprice && db.nnprice[f[0]] !== undefined ? db.nnprice[f[0]] : f[2];   // ism ramkasi narxi
const npPrice = (f, sc) => sc === 'both' ? Math.round((npC(f) + npN(f)) / 2 * NP_BOTH / 10) * 10 : sc === 'name' ? npN(f) : npC(f);
function nameplates(id, act) {
  const u = user(id); u.npo = u.npo || []; u.nno = u.nno || []; let msg = '';
  const sc = act && ['chat', 'name', 'both'].includes(act.sc) ? act.sc : 'chat', scs = sc === 'both' ? ['chat', 'name'] : [sc];
  const what = { chat: 'chat ramkasi', name: 'ism ramkasi', both: 'chat va ism ramkasi' }[sc];
  if (act && act.buy) { const f = NAMEPLATES.find(x => x[0] === act.buy); if (!f) return { ok: false, msg: 'Ramka topilmadi' };
    if (f[3] !== undefined && !npOwn(id, u, f[0])) return { ok: false, msg: `🏆 Bu ramka «${LEVELS[f[3]][0]}» ligasiga chiqqanda ochiladi` };
    const need = scs.filter(x => !npOwn(id, u, f[0], x)); if (!need.length) return { ok: false, msg: 'Bu ramka sizda bor' };
    const price = sc === 'both' && need.length === 2 ? npPrice(f, 'both') : need.reduce((a, x) => a + npPrice(f, x), 0);
    if ((u.hearts || 0) < price) return { ok: false, msg: `💔 Mrbon yetarli emas (❤ ${price} kerak)` };
    u.hearts -= price; for (const x of need) u[npKey(x)[0]].push(f[0]); for (const x of scs) u[npKey(x)[1]] = f[0];
    msg = `🏷 «${f[1]}» ${what} olindi va qo'yildi`; touch(); frameHook(id); }
  else if (act && act.use !== undefined) { const v = String(act.use), f = NAMEPLATES.find(x => x[0] === v);
    if (v && !f) return { ok: false, msg: 'Ramka topilmadi' };
    if (f && scs.some(x => !npOwn(id, u, f[0], x))) return { ok: false, msg: f[3] !== undefined ? `🏆 «${LEVELS[f[3]][0]}» ligasida ochiladi` : 'Avval sotib oling' };
    for (const x of scs) { const [ok, cur] = npKey(x), pk = cur + 'Prev'; if (f && !npReal(id, u, f[0], x)) { if (u[cur] && npReal(id, u, u[cur], x)) u[pk] = u[cur]; } else u[pk] = ''; u[cur] = f ? f[0] : ''; }
    msg = f ? `🏷 «${f[1]}» ${what} qo'yildi` : `${what[0].toUpperCase() + what.slice(1)} olib tashlandi`; touch(); frameHook(id); }
  return { ok: true, msg, hearts: u.hearts || 0, cur: npOf(id, u), curN: nnOf(id, u),
    lg: lvlOf(u), list: NAMEPLATES.map(f => ({ k: f[0], n: f[1], v: npC(f), vn: npN(f), vb: npPrice(f, 'both'), own: npOwn(id, u, f[0], 'chat'), ownN: npOwn(id, u, f[0], 'name'), lg: f[3] })) };
}
// ---- Stol butilkasi: mrbon evaziga tanlanadi, stoldagi hamma uchun bir xil
const BOTTLES = [['green', 'Klassik', 0], ['white', 'Oq', +process.env.BOTTLE_PRICE_1 || 300], ['wave', 'Qizil vino', +process.env.BOTTLE_PRICE_2 || 500],
  ['gold', 'Oltin shampan', +process.env.BOTTLE_PRICE_3 || 1000], ['xante', 'Konyak', +process.env.BOTTLE_PRICE_3 || 1000], ['decanter', 'Billur grafin', +process.env.BOTTLE_PRICE_4 || 2000],
  ['coca', 'Coca-Cola', 200], ['pepsi', 'Pepsi', 200], ['fanta', 'Fanta', 200], ['sprite', 'Sprite', 200], ['nestea', 'Nestea', 200], ['redbull', 'Red Bull', 250],
  ['monster', 'Monster', 250], ['evian', 'Evian', 200], ['bonaqua', 'BonAqua', 200], ['perrier', 'Perrier', 300], ['pellegrino', 'San Pellegrino', 300], ['voss', 'Voss', 300], ['jaguar', 'Jaguar', 250], ['jaguar_red', 'Jaguar Strong', 250],
  // 2026-12: yangi butilkalar
  ['champ', 'Shampan', 1000], ['vodka', 'Aroq', 500], ['whiskey', 'Viski', 1000], ['vermut', 'Vermut', 500], ['lemonade', 'Limonad', 300], ['milk', 'Sut', 300],
  ['chortoq', 'Chortoq', 300], ['ketchup', 'Ketchup', 300], ['baby', 'Chaqaloq shishasi', 300], ['potion', 'Sehrli iksir', 1000], ['sakura', 'Sakura', 1000],
  ['maple', 'Zarang bargi', 500], ['knit', "To'qilgan", 500], ['frost', 'Ayoz', 1000], ['globe', 'Qorli shar', 1000], ['ny2026', 'Yangi yil 2026', 2026],
  ['disco', 'Disko', 1000], ['pirate', 'Qaroqchi', 1000], ['ship', 'Kema', 1500], ['yacht', 'Yaxta', 2000], ['skeleton', 'Skelet', 1000], ['skewer', 'Shashlik', 500], ['vipb', 'VIP', 3000]];
// butilkalar endi stolga tegishli (game.bottle) — bu yerda faqat ro'yxat va narxlar
// narx: creator o'rnatgan bo'lsa (db.bprice) — o'sha, aks holda standart
const btPrice = b => db.bprice && db.bprice[b[0]] !== undefined ? db.bprice[b[0]] : b[2];
const btImg = k => db.bimg && db.bimg[k] ? 'img/x/' + db.bimg[k] : '';   // creator qo'ygan rasm (bo'lmasa — standart)
function bottles() { return { ok: true, list: BOTTLES.map(b => ({ k: b[0], n: b[1], p: btPrice(b), p0: b[2], img: btImg(b[0]) })) }; }
const kissRank = u => Object.values(db.users).filter(x => (x.kisses || 0) > (u.kisses || 0)).length + 1;
function frameOwn(id, f, u, rk, real) {
  if (f[2] === 'c') return isCreator(id) || isSuper(id);   // creator ramkasi — doimiy CEO'ga ham
  if (isAdmin(id) || (!real && freeOn(u || id))) return true;
  if ((u.fr || []).includes(f[0])) return true;   // sotib olingan yoki ochib berilgan
  if (f[2] === 'b') return false;
  if (f[2] === 'v') return hasVip(u);
  if (f[2] === 't') return (u.kisses || 0) > 0 && (rk || kissRank(u)) <= f[3];
  if (f[2] === 'g') return lvlOf(u) >= f[3];   // liga ramkasi — ligaga chiqqanda ochiladi
  return starsOf(u) >= f[3] || (u.fr || []).includes(f[0]);   // yulduz ramkasi: yulduz yig'ib bepul yoki mrbonga sotib olinadi
}
const LPR = { 5: 300, 10: 400, 20: 500, 35: 600, 50: 700, 75: 800, 100: 900, 150: 1000, 200: 1200, 300: 1500, 500: 2000 };
const frBase = f => f[2] === 'l' ? (LPR[f[3]] || 500) : f[3];
const frSell = f => f[2] === 'b' || f[2] === 'l';
const frPrice = f => frSell(f) && db.fprice && db.fprice[f[0]] !== undefined ? db.fprice[f[0]] : frBase(f);
const frReal = (id, f, u) => frameOwn(id, f, u, undefined, true);
const frameOf = (id, u) => { const f = u.frame && FRAMES.find(x => x[0] === u.frame); if (f && frameOwn(id, f, u)) return f[0]; const p = u.frPrev && FRAMES.find(x => x[0] === u.frPrev); return p && frReal(id, p, u) ? p[0] : ''; };   // bepul rejim o'chsa — o'zining ramkasi
function frames(id, act) {
  const u = user(id); u.fr = u.fr || []; let msg = '';
  if (act && act.buy) { const f = FRAMES.find(x => x[0] === act.buy); if (!f) return { ok: false, msg: 'Ramka topilmadi' };
    if (!frSell(f)) return { ok: false, msg: f[2] === 'c' ? 'Bu ramka faqat creator uchun' : f[2] === 'v' ? '👑 Bu ramka VIP uchun (Telegram Premium yoki Premium pass)' : f[2] === 't' ? `🏆 Bu ramka reytingda TOP ${f[3]} ga kirganlar uchun` : `🏆 Bu ramka «${LEVELS[f[3]][0]}» ligasiga chiqqanda ochiladi` };
    if (frameOwn(id, f, u)) return { ok: false, msg: 'Bu ramka sizda bor' };
    const price = frPrice(f); if ((u.hearts || 0) < price) return { ok: false, msg: `💔 Mrbon yetarli emas (❤ ${price} kerak)` };
    u.hearts -= price; u.fr.push(f[0]); u.frame = f[0]; msg = `🖼 «${f[1]}» ramkasi olindi va kiyildi`; touch(); frameHook(id); }
  else if (act && act.use !== undefined) { const v = String(act.use), f = FRAMES.find(x => x[0] === v);
    if (v && !f) return { ok: false, msg: 'Ramka topilmadi' };
    if (f && !frameOwn(id, f, u)) return { ok: false, msg: frSell(f) ? 'Avval sotib oling' : f[2] === 'v' ? '👑 VIP uchun' : f[2] === 't' ? `🏆 TOP ${f[3]} ga kiring` : `🏆 «${LEVELS[f[3]][0]}» ligasida ochiladi` };
    if (f && !frReal(id, f, u)) { const c = u.frame && FRAMES.find(x => x[0] === u.frame); if (c && frReal(id, c, u)) u.frPrev = c[0]; } else u.frPrev = '';
    u.frame = f ? f[0] : ''; msg = u.frame ? `🖼 «${f[1]}» kiyildi` : 'Ramka yechildi'; touch(); frameHook(id); }
  const rk = kissRank(u);
  return { ok: true, msg, hearts: u.hearts || 0, cur: frameOf(id, u), rank: rk, stars: starsOf(u), lg: lvlOf(u),
    list: FRAMES.filter(f => f[2] !== 'c' || isCreator(id) || isSuper(id)).map(f => ({ k: f[0], n: f[1], c: f[2], v: frPrice(f), need: f[3], own: frameOwn(id, f, u, rk) })) };
}
const coinsOf = u => u.coins === undefined ? 20 : u.coins;   // yangi o'yinchiga 20 ta mrcoin

// ---- Stollar: 7 = VIP stol (sotilmaydi), qolganlari Stars bilan sotib olinadi
const SPECIAL = [7, 77, 777, 7777, 77777];
// doimiy CEO'ning maxfiy xonasi: faqat u kirganda ochiladi, chiqsa yopiladi; ro'yxatlarda ko'rinmaydi, faqat u taklif qilganlar kira oladi
const CEO_ROOM = 7000000;
const ceoRoomName = () => (db.ceoRoom && db.ceoRoom.name) || '👑 CEO xonasi';
const TP = (process.env.TABLE_PRICES || '77,777,7777,10000').split(',').map(x => Math.max(1, parseInt(x) || 1));
const TPRICE = { 77: TP[0] || 77, 777: TP[1] || 777, 7777: TP[2] || 7777, 77777: TP[3] || 10000 };
const tableFree = id => !!(db.tables[id] && db.tables[id].owner);
// Sotuvdagi stollar (hozircha hech biri sotilmaydi). TABLE_SALE=77,777,7777,77777 qilib qaytarish mumkin
const SALE = String(process.env.TABLE_SALE === undefined ? '' : process.env.TABLE_SALE).split(',').map(x => parseInt(x)).filter(x => TPRICE[x]);
const onSale = id => SALE.includes(+id);

// ---- Do'kon (Telegram Stars)
const PACKS = { h50: [50, 50], h250: [250, 250], h500: [500, 500], h1200: [1200, 1000], h3125: [3125, 2500], h7000: [7000, 5000] };   // [mrbon, ⭐]
const PASS = { s: +process.env.PASS_STARS || 500, days: 30 };
const CHANCE_PACKS = [[1, 5], [5, 20], [15, 45], [50, 150], [300, 900]];   // [urinish, ⭐] (eski)
const WHEEL_H = [[1, 5], [5, 20], [15, 45], [50, 150], [300, 900]];      // [urinish, ❤] — "Urinishlar do'koni"
const COIN_PACKS = [[10, 10], [50, 45], [120, 100], [300, 240], [1000, 750]];  // [mrcoin, ❤]
// g'ildirak: [tur, qiymat, og'irlik]  h — mrbon, c — mrcoin, d — urinish (zar). 0-segment — 1000 ❤ jekpot (kuniga faqat 1 kishiga)
const JACK = +process.env.WHEEL_JACKPOT || 1000, JACK_W = +process.env.WHEEL_JACK_W || 1;
const WSEG = [['h', JACK, JACK_W], ['c', 3, 12], ['c', 25, 2], ['h', 3, 14], ['h', 10, 6], ['c', 5, 9], ['h', 25, 3], ['h', 2, 14],
  ['d', 3, 3], ['h', 100, .6], ['c', 3, 12], ['c', 10, 5], ['h', 5, 10], ['h', 15, 4], ['c', 3, 12], ['d', 1, 8]];
const WHEEL = WSEG.map(x => x[1]);
const day = () => Math.floor(Date.now() / 86400000);
const jackDay = () => Math.floor((Date.now() + 5 * 3600000) / 86400000);   // Toshkent vaqti bo'yicha kun
function jackInfo() { const j = db.jack; if (!j) return null; const u = db.users[j.uid]; return { id: j.uid, name: (u && u.name) || j.name, photo: (u && u.photo) || '', v: j.v, today: j.day === jackDay(), at: j.at }; }
function wheelInfo(id) { const u = user(id); return { free: u.wd !== day(), extra: u.wc || 0, segs: WSEG.map(x => [x[0], x[1]]), packs: WHEEL_H, jack: (j => j && j.today ? j : null)(jackInfo()), jackOpen: !(db.jack && db.jack.day === jackDay()) }; }
function wheelBuy(id, i) {
  const p = WHEEL_H[parseInt(i)], u = user(id); if (!p) return { ok: false, msg: 'Paket topilmadi' };
  if ((u.hearts || 0) < p[1]) return { ok: false, msg: `💔 Mrbon yetarli emas (❤ ${p[1]} kerak)` };
  u.hearts -= p[1]; u.wc = (u.wc || 0) + p[0]; touch(); return Object.assign({ ok: true, msg: `🎡 +${p[0]} urinish`, hearts: u.hearts }, wheelInfo(id));
}
function coinBuy(id, i) {
  const p = COIN_PACKS[parseInt(i)], u = user(id); if (!p) return { ok: false, msg: 'Paket topilmadi' };
  if ((u.hearts || 0) < p[1]) return { ok: false, msg: `💔 Mrbon yetarli emas (❤ ${p[1]} kerak)` };
  u.hearts -= p[1]; u.coins = coinsOf(u) + p[0]; touch(); return { ok: true, msg: `🪙 +${p[0]} mrcoin`, hearts: u.hearts, coins: u.coins };
}
function wheel(id) {
  const u = user(id); let used;
  if (u.wd !== day()) { u.wd = day(); used = 'free'; } else if ((u.wc || 0) > 0) { u.wc--; used = 'extra'; } else return { ok: false, msg: "Bugungi bepul urinish tugadi. Qo'shimcha urinish sotib oling" };
  const jOpen = !(db.jack && db.jack.day === jackDay()), W = WSEG.map((x, k) => k === 0 && !jOpen ? 0 : x[2]);   // jekpot bugun tushgan bo'lsa — endi tushmaydi
  const tot = W.reduce((a, b) => a + b, 0); let r = Math.random() * tot, i = 0; for (; i < W.length - 1; i++) { if ((r -= W[i]) < 0) break; }
  if (!W[i]) i = 3;
  const [ty, v] = WSEG[i];
  if (ty === 'h') u.hearts = (u.hearts || 0) + v; else if (ty === 'c') u.coins = coinsOf(u) + v; else u.wc = (u.wc || 0) + v;
  if (i === 0) db.jack = { day: jackDay(), uid: u.id, name: u.name, v, at: Date.now() };
  touch();
  return { ok: true, idx: i, win: v, ty, jack: i === 0, hearts: u.hearts || 0, coins: coinsOf(u), info: wheelInfo(id) };
}
// ---------- mavsumiy pass: 30 kunlik mavsum ----------
// Har kun — bitta qator (sanasi bilan). O'sha kuni kamida `goal` ball yig'ilsa, shu kunning sovg'asi ochiladi.
// Bir kunda faqat bugungi (va oldin ishlab qo'yilgan) kunlar olinadi — hammasini birdan olib bo'lmaydi.
// O'tkazib yuborilgan kun yopiq qoladi. 30 kun tugagach yangi mavsum boshlanadi (hammasi qaytadan).
const PASS_DAYS = 30, PASS_MAX = PASS_DAYS;
const passGoal = () => Math.max(1, +(db.passGoal || process.env.PASS_GOAL || 50));
const rewF = l => l % 10 === 0 ? 25 : l % 5 === 0 ? 10 : l % 2 === 0 ? 3 : 2;
const rewP = l => rewF(l) * 3 + (l % 10 === 0 ? 50 : 0);
const dayMs = d => d * 86400000 - 5 * 3600000;   // Toshkent kuni boshi (UTC ms)
function season() {
  const d = jackDay(); if (db.pS == null) { db.pS = d; touch(); }
  const n = Math.floor((d - db.pS) / PASS_DAYS), start = db.pS + n * PASS_DAYS; return { n, start, day: d - start + 1 };
}
function passPrep(u) {
  const S = season();
  if (!u.ps || u.ps.n !== S.n) u.ps = { n: S.n, done: [], f: [], p: [], d: S.day, s: 0 };
  if (u.ps.d !== S.day) { u.ps.d = S.day; u.ps.s = 0; }
  return S;
}
// o'yinda ball qo'shilganda chaqiriladi: bugungi ball va maqsadga yetganini yozib boradi
function passScore(uid, v) { const u = user(uid), S = passPrep(u); u.ps.s += v; if (u.ps.s >= passGoal() && !u.ps.done.includes(S.day)) u.ps.done.push(S.day); }
function passApi(id, claim) {
  const u = user(id), S = passPrep(u), G = passGoal(); let msg = '';
  if (claim) {
    const l = parseInt(claim.lvl), tr = claim.track === 'p' ? 'p' : 'f';
    if (!(l >= 1 && l <= PASS_DAYS)) msg = "Noto'g'ri kun";
    else if (l > S.day) msg = 'Bu kun hali kelmagan';
    else if (!u.ps.done.includes(l)) msg = l === S.day ? `Bugun ${G} ball yig'ing — keyin olasiz (hozir ${u.ps.s})` : "Bu kuni ball yig'ilmagan — o'tib ketdi";
    else if (tr === 'p' && !hasPass(u)) msg = 'Premium pass kerak';
    else if (u.ps[tr].includes(l)) msg = 'Allaqachon olingan';
    else { const v = tr === 'p' ? rewP(l) : rewF(l); u.ps[tr].push(l); u.hearts = (u.hearts || 0) + v; touch(); msg = `+${v} ❤`; }
    if (msg && !/^\+/.test(msg)) return { ok: false, msg };
  }
  const levels = []; for (let l = 1; l <= PASS_DAYS; l++) levels.push({ l, f: rewF(l), p: rewP(l), cf: u.ps.f.includes(l), cp: u.ps.p.includes(l), ok: u.ps.done.includes(l), at: dayMs(S.start + l - 1) });
  return { ok: true, msg, day: S.day, days: PASS_DAYS, goal: G, today: u.ps.s, start: dayMs(S.start), end: dayMs(S.start + PASS_DAYS), lvl: S.day,
    has: hasPass(u), left: u.pass > 0 ? Math.max(0, Math.ceil((u.pass - Date.now()) / 86400000)) : 0, perm: u.pass === -1, price: PASS.s, hearts: u.hearts || 0, levels };
}
const ACH = [['kisses', '💋', "O'pishlar", u => u.kisses || 0], ['gs', '🎁', 'Sovg‘alar yuborildi', u => u.gs || 0], ['mp', '🎵', 'Musiqa/video', u => u.mp || 0], ['games', '🎮', "O'yinlar", u => u.games || 0], ['am', '💘', 'Maftunlik', u => u.am || 0], ['stars', '⭐', 'Yulduzlar', u => starsOf(u)]];
const TIERS = [1, 10, 50, 200, 1000], TREW = [2, 5, 15, 40, 100];
function achList(id, claim) {
  const u = user(id); u.ach = u.ach || {}; let msg = '';
  if (claim) {
    const a = ACH.find(x => x[0] === claim), done = u.ach[claim] || 0;
    if (a && done < TIERS.length && a[3](u) >= TIERS[done]) { u.ach[claim] = done + 1; u.hearts = (u.hearts || 0) + TREW[done]; touch(); msg = `+${TREW[done]} ❤`; } else return { ok: false, msg: 'Hali tayyor emas' };
  }
  return { ok: true, msg, hearts: u.hearts || 0, list: ACH.map(a => { const v = a[3](u), d = u.ach[a[0]] || 0; return { k: a[0], ic: a[1], n: a[2], v, d, tiers: TIERS, next: TIERS[d] || 0, rew: TREW[d] || 0, can: d < TIERS.length && v >= TIERS[d] }; }) };
}
let notifyHook = () => {}, freeHook = () => {};
function credit(uid, item, charge) {
  if (charge) { if (db.charges[charge]) return { ok: true, dup: true }; db.charges[charge] = Date.now(); }
  const u = user(uid); let msg = '';
  if (item === 'pass') { const base = u.pass > Date.now() ? u.pass : Date.now(); if (u.pass !== -1) u.pass = base + PASS.days * 86400000; msg = '💎 Premium pass faollashdi'; }
  else if (/^t\d+$/.test(item)) { const id = +item.slice(1); db.tables[id] = Object.assign(db.tables[id] || {}, { owner: String(uid), at: Date.now() }); msg = `🪑 ${id}-stol sizniki!`; }
  else if (/^c\d$/.test(item) && CHANCE_PACKS[+item[1]]) { u.wc = (u.wc || 0) + CHANCE_PACKS[+item[1]][0]; msg = `🎡 +${CHANCE_PACKS[+item[1]][0]} urinish`; }
  else if (PACKS[item]) { u.hearts = (u.hearts || 0) + PACKS[item][0]; msg = `❤ +${PACKS[item][0]}`; }
  else return { ok: false, msg: 'Noma\'lum mahsulot' };
  touch(); notifyHook(uid, { t: 'hearts', v: u.hearts || 0, d: 0 }); notifyHook(uid, { t: 'notice', msg: '✅ ' + msg });
  return { ok: true, msg };
}
// mahsulot -> {title, stars}
function product(item) {
  if (item === 'pass') return { title: 'Premium pass (30 kun)', stars: PASS.s };
  if (PACKS[item]) return { title: `${PACKS[item][0]} ❤ mrbon`, stars: PACKS[item][1] };
  if (/^c\d$/.test(item) && CHANCE_PACKS[+item[1]]) return { title: `G'ildirak: ${CHANCE_PACKS[+item[1]][0]} urinish`, stars: CHANCE_PACKS[+item[1]][1] };
  if (/^t\d+$/.test(item) && TPRICE[+item.slice(1)] && onSale(+item.slice(1))) { const id = +item.slice(1); if (tableFree(id)) return null; return { title: `${id}-stol`, stars: TPRICE[id] }; }
  return null;
}

// ---- Imo-ishoralar (gesture): avatar ustida animatsiyali emoji. c = mrbon, s = kerakli ⭐, vip = faqat VIP
const G = (e, c = 1, s = 0, vip = 0) => ({ e, c, s, vip });
const GESTURES = [G('🥰'), G('💐', 3), G('😉'), G('🤗'), G('😂'), G('😢'), G('😊'), G('😏'), G('😘'), G('😍'), G('😎'), G('😭'),
  G('😡'), G('😱'), G('🤔'), G('🙄'), G('😴'), G('👍'), G('👏'), G('💋'), G('🌹', 2), G('❤️'), G('💔'), G('🙏'),
  G('🤩', 1, 4), G('🥳', 1, 6), G('😈', 1, 8), G('🤡', 1, 10), G('🤪', 1, 12), G('🤭', 1, 14), G('🥺', 1, 16), G('🤯', 2, 20), G('🫣', 2, 25), G('😇', 2, 30),
  G('🤑', 2, 0, 1), G('🤠', 2, 0, 1), G('🫡', 2, 0, 1), G('👑', 2, 0, 1), G('💎', 2, 0, 1), G('🔥', 2, 0, 1), G('❤️‍🔥', 2, 0, 1), G('🥂', 2, 0, 1),
  // qo'shimcha — hammaga ochiq (Telegram animatsiyasi bilan)
  ...'😀 😃 😄 😁 😆 😅 🤣 🙂 🙃 😌 😋 😛 😜 😝 🤓 🧐 😒 😞 😔 😟 😕 😣 😖 😫 😩 😤 🤬 😳 🥵 🥶 😨 😰 😥 😓 😐 😑 😬 🫠 🤤 😪 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🥱 😮 😲 🤫 🫢 🤨 😶‍🌫️ 👋 👌 ✌️ 🤞 🤟 🤘 🤙 👎 ✊ 👊 🤝 🙌 💪 🫶 ☝️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💕 💖 💗 💓 💞 💘 💝 ❣️ 💯 💥 💫 ✨ 🎉 🎁 🎈 🌟 ⭐ 🌈 ☀️ 🌙 ⚡ 💦 💩 👻 💀 🤖 👽 🎃 😺 😻 🙈 🙉 🙊 🐶 🐱 🦄 🐵 🌺 🌸 🌷 🍀 🍓 🍉 🍕 🍔 🍾 🍷 🍺 ☕ 🎂 🏆 ⚽ 🎵 🎶 💰 💸 🚀 💍 👀 💤 💌 🧽 🧼'.split(' ').map(e => G(e)), G('🖕')];   // 🧽 🧼 — yuzni yuvadi (pomidor, tuxum, o'pish izlari)
const emKey = e => [...String(e)].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
function gestureLock(u, id, g) {
  if (isAdmin(id) || freeOn(u || id)) return '';
  if (u && u.ue && u.ue[emKey(g.e)]) return '';   // ochib berilgan
  if (g.vip && !hasVip(u)) return 'Bu imo-ishora faqat VIP (Telegram Premium yoki Premium pass) uchun';
  if (g.lg && lvlOf(u) < g.lg) return `Bu emoji «${LEVELS[g.lg][0]}» ligasiga chiqqanda ochiladi`;
  if (g.k && (u.kisses || 0) < g.k) return `Bu emoji ${g.k} marta o'pilgandan keyin ochiladi (sizda ${u.kisses || 0})`;
  if (g.s && starsOf(u) < g.s) return `Bu imo-ishora uchun ${g.s} ⭐ kerak (sizda ${starsOf(u)})`;
  return '';
}
const canEmoji = id => isAdmin(id) || freeOn(id) || hasVip(user(id));   // chatda emoji: VIP / Premium pass / admin
// ---- Tepish (kick) va saqlash: 15 daqiqada bir marta bepul; oraliqda — mrbon evaziga, vaqt cheklovisiz,
// har pullik safar narx 2 baravar: 5, 10, 20, 40 ... (hisob har kuni yangilanadi, Toshkent vaqti)
const FREE_MS = (+process.env.KICK_FREE_MIN || 15) * 60000;
const stepCost = n => n <= 0 ? 0 : Math.min(100000, 5 * 2 ** (n - 1));
const freeIn = (id, kind) => isAdmin(id) ? 0 : Math.max(0, (user(id)[kind + 'f'] || 0) + FREE_MS - Date.now());   // bepulgacha qolgan ms
function costOf(id, kind) { if (isAdmin(id) || !freeIn(id, kind)) return 0; const u = user(id), n = u[kind + 'd'] === jackDay() ? (u[kind + 'n'] || 0) : 0; return stepCost(n + 1); }
function useCost(id, kind) {   // {ok, cost}
  const u = user(id); if (isAdmin(id)) return { ok: true, cost: 0 };
  if (!freeIn(id, kind)) { u[kind + 'f'] = Date.now(); touch(); return { ok: true, cost: 0, free: 1 }; }
  const cost = costOf(id, kind); if ((u.hearts || 0) < cost) return { ok: false, cost };
  u.hearts -= cost; if (u[kind + 'd'] !== jackDay()) { u[kind + 'd'] = jackDay(); u[kind + 'n'] = 0; } u[kind + 'n']++;
  touch(); return { ok: true, cost };
}
// ---- Xodimlar: CEO va creator — sovg'a/emoji bepul; admin — sovg'a mrbonga, mrcoin'ga; adminga har kuni 11 000 ❤ (eski balans 0 bo'ladi)
const freeGifts = id => isCreator(id) || isCeo(id) || freeOn(id);
const ADMIN_DAILY = +process.env.ADMIN_DAILY || 11000, ADMIN_GIVE = +process.env.ADMIN_GIVE || 10000;
function adminDay(id) { if (role(id) !== 'admin') return false; const u = user(id), d = jackDay(); if (u.adD === d) return false; u.adD = d; u.hearts = ADMIN_DAILY; touch(); return true; }
// shaxsiy xabar: ikkalasi bir-biriga maftun bo'lgan bo'lsa (xodimlarga cheklov yo'q)
const admiredBy = (x, by) => !!x && ((x.admH && x.admH[by]) || (x.adm && String(x.adm.id) === by));
const mutual = (a, b) => !!(isAdmin(a) || isAdmin(b) || (admiredBy(find(String(b)), String(a)) && admiredBy(find(String(a)), String(b))));
const KICK_MIN = +process.env.KICK_MINUTES || 10, KICK_WAIT = 30;

// ---- Do'stlarni taklif qilish: oddiy do'st -> refCfg.n ❤, Telegram Premium do'st -> refCfg.p ❤ (creator o'zgartiradi)
const refCfg = () => Object.assign({ n: 1000, p: 2000, b: 5000 }, db.refCfg || {});   // b = yangi kirish bonusi
function refMark(uid, inviter, prem, eligible) {   // havola orqali kelganda belgilab qo'yamiz
  uid = String(uid); inviter = String(inviter || '');
  if (!eligible || !inviter || inviter === uid || !find(inviter)) return false;
  const u = user(uid); if (u.refBy) return false;
  u.refBy = inviter; u.refPrem = !!prem; touch(); return true;
}
function refCredit(uid) {   // do'st profilini to'ldirganda taklif qilgan odamga mukofot
  const u = user(uid); if (!u.refBy || u.refDone) return null;
  const inv = find(u.refBy); u.refDone = Date.now(); if (!inv) { touch(); return null; }
  const prem = !!(u.refPrem || u.premium), cfg = refCfg(), amt = prem ? cfg.p : cfg.n;
  inv.hearts = (inv.hearts || 0) + amt; inv.refN = (inv.refN || 0) + 1; if (prem) inv.refP = (inv.refP || 0) + 1; inv.refE = (inv.refE || 0) + amt;
  inv.refs = [{ id: u.id, name: u.name, prem, amt, at: Date.now() }, ...(inv.refs || [])].slice(0, 100); touch();
  notifyHook(inv.id, { t: 'hearts', v: inv.hearts, d: amt });
  notifyHook(inv.id, { t: 'notice', msg: `🎉 Do'stingiz ${u.name} qo'shildi! +${amt} ❤` });
  try { if (process.env.BOT_TOKEN) require('./bot').tell(inv.id, `🎉 Do'stingiz ${u.name} o'yinga qo'shildi${prem ? ' (⭐ Premium)' : ''}!\n+${amt} ❤ mrbon hisobingizga tushdi.`); } catch {}
  return { to: inv.id, amt };
}
function refInfo(uid, bot) {
  const u = user(uid), cfg = refCfg();
  return { ok: true, link: `https://t.me/${bot || 'BOT'}?start=r${u.id}`, bot: bot || '', n: cfg.n, p: cfg.p, b: cfg.b, count: u.refN || 0, prem: u.refP || 0, earned: u.refE || 0,
    list: (u.refs || []).slice(0, 30).map(r => ({ name: r.name, prem: r.prem, amt: r.amt, at: r.at })) };
}
// ---- Kunlik bonus: 5 kunlik aylana (1-kun 100 ... 5-kun 500), 5-kundan keyin yana 1-kundan, doimiy.
// Bir kun o'tkazib yuborilsa — 1-kundan boshlanadi. Miqdorlarni creator o'zgartiradi. Kun chegarasi: TZ_OFFSET (soat, default +5 Toshkent)
const DAILY0 = [100, 200, 300, 400, 500];
const dailyCfg = () => Array.isArray(db.daily) && db.daily.length === 5 ? db.daily : DAILY0;
const TZ_OFF = (+process.env.TZ_OFFSET || 5) * 3600000;
const bday = () => Math.floor((Date.now() + TZ_OFF) / 86400000);
function daily(id, claim) {
  const u = user(id), d = bday(), cfg = dailyCfg();
  const done = u.dbD === d, next = done ? (u.dbS || 1) : (u.dbD === d - 1 ? ((u.dbS || 0) % 5) + 1 : 1);
  let got = 0;
  if (claim && !done) { got = cfg[next - 1]; u.hearts = (u.hearts || 0) + got; u.dbD = d; u.dbS = next; touch(); notifyHook(id, { t: 'hearts', v: u.hearts, d: got }); }
  const claimed = done || got > 0, left = (d + 1) * 86400000 - TZ_OFF - Date.now();
  return { ok: true, can: !claimed, day: next, got, cfg, left, hearts: u.hearts || 0, msg: got ? `🎁 ${next}-kun bonusi: +${got} ❤` : claimed ? 'Bugungi bonus olingan' : '' };
}
const admireMin = t => t.adm ? t.adm.amt + 1 : 10;
const fmtLeft = m => m === -1 ? 'abadiy' : m + ' daq';
const R = (ok, msg) => ({ ok, msg });
const canTouch = (actor, target) => !isCreator(target) && rank(actor) > rank(target);
const num = v => /^\d{5,15}$/.test(String(v).trim()) ? String(v).trim() : null;
let kickHook = () => {}, statsHook = () => 0, iconsHook = () => {}, frameHook = () => {}, seasonHook = () => {};
// fasl mavzusi: oddiy, bahor, yoz, kuz, qish, yangi yil, qurbon hayiti (creator tanlaydi — hammada darhol almashadi)
const SEASONS = ['none', 'spring', 'summer', 'autumn', 'winter', 'newyear', 'eid'];
const seasonOf = () => SEASONS.includes(db.season) ? db.season : 'none';
const NOPE = R(false, "Ruxsat yo'q");
// amallar tarixi: kim (creator / CEO / admin) kimga nima qildi — creator panelda «Tarix»
const ALOG_MAX = 6000;
function alog(actor, k, to, n, x) { const L = (db.alog = db.alog || []); L.push({ t: Date.now(), a: String(actor), r: role(actor), k, to: to ? String(to) : '', n: +n || 0, x: x || '' }); if (L.length > ALOG_MAX) L.splice(0, L.length - ALOG_MAX); touch(); }
const A = {
  ban(actor, id) {
    if (!can(actor, 'ban')) return NOPE; id = num(id); if (!id) return R(false, "ID noto'g'ri");
    if (!canTouch(actor, id)) return R(false, "Bu odamni bloklab bo'lmaydi");
    user(id).ban = -1; touch(); kickHook(id); alog(actor, 'ban', id); return R(true, `🚫 ${id} abadiy bloklandi`);
  },
  temp(actor, id, minutes) {
    if (!can(actor, 'ban')) return NOPE; id = num(id); minutes = parseInt(minutes);
    if (!id || !(minutes > 0 && minutes <= 525600)) return R(false, "ID yoki daqiqa noto'g'ri");
    if (!canTouch(actor, id)) return R(false, "Bu odamni bloklab bo'lmaydi");
    user(id).ban = Date.now() + minutes * 60000; touch(); kickHook(id); alog(actor, 'temp', id, minutes); return R(true, `⏳ ${id} ${minutes} daqiqaga bloklandi`);
  },
  unban(actor, id) {
    if (!can(actor, 'ban')) return NOPE; id = num(id); if (!id) return R(false, "ID noto'g'ri");
    user(id).ban = 0; touch(); alog(actor, 'unban', id); return R(true, `✅ ${id} blokdan chiqarildi`);
  },
  banned(actor) {
    if (!can(actor, 'ban')) return NOPE;
    const l = Object.values(db.users).filter(isBanned).slice(0, 50).map(u => `${u.id} ${u.name} — ${fmtLeft(banLeft(u))}`);
    return R(true, l.length ? l.join('\n') : "Bloklanganlar yo'q");
  },
  // doimiy CEO: yoqish / o'chirish (faqat creator). O'chirilsa — oddiy o'yinchi: panel, badge, CEO xonasi yo'q
  superInfo(actor) { if (!isCreator(actor)) return R(false, 'Faqat creator'); const u = find(SUPER) || {}; return { ok: true, id: SUPER, name: u.name || u.username || '', on: superOn(), seen: !!find(SUPER) }; },
  superCeo(actor, on) {
    if (!isCreator(actor)) return R(false, 'Faqat creator'); if (isCreator(SUPER)) return R(false, 'Doimiy CEO ID creator bilan bir xil');
    on = !!on; if (on === superOn()) return Object.assign(R(true, on ? '✅ Doimiy CEO allaqachon yoqilgan' : '⛔ Doimiy CEO allaqachon o\'chirilgan'), { on });
    if (on) delete db.superOff; else db.superOff = 1; touch();
    try { notifyHook(SUPER, { t: 'reme' }); notifyHook(SUPER, { t: 'notice', msg: on ? '👑 Doimiy CEO huquqlaringiz qaytarildi' : 'ℹ️ Doimiy CEO huquqlaringiz o\'chirildi' }); } catch (e) {}
    return Object.assign(R(true, on ? `✅ Doimiy CEO (${SUPER}) yoqildi — barcha huquqlari qaytdi` : `⛔ Doimiy CEO (${SUPER}) o'chirildi — endi oddiy o'yinchi`), { on });
  },
  addAdmin(actor, id, badge, color) {
    if (!isBoss(actor)) return R(false, 'Faqat creator yoki bosh CEO'); id = num(id); if (!id) return R(false, "ID noto'g'ri");
    if (isCreator(id)) return R(false, 'Bu creator');
    badge = String(badge || '').trim(); badge = /^u:\/media\/ic\/ic_[0-9a-f]{16}\.(png|webp|jpg)$/.test(badge) ? badge : badge.slice(0, 14) || 'ADMIN';   // matn | emoji | u:ikon
    color = /^#[0-9a-f]{6}$/i.test(color) ? color : '#2ea8ff';
    user(id); db.admins[id] = { badge, color, perms: (db.admins[id] && db.admins[id].perms) || ['ban', 'lock'] }; touch(); return R(true, `👮 ${id} admin qilindi — badge: ${badge} ${color}`);
  },
  removeAdmin(actor, id) {
    if (!isBoss(actor)) return R(false, 'Faqat creator yoki bosh CEO'); id = num(id);
    if (!id || !db.admins[id]) return R(false, "Bu ID admin emas");
    delete db.admins[id]; touch(); return R(true, `➖ ${id} oddiy qilib ayirildi`);
  },
  ceo(actor, id, on, text, color) {
    if (!isBoss(actor)) return R(false, 'Faqat creator yoki bosh CEO'); id = num(id); if (!id) return R(false, "ID noto'g'ri");
    if (isCreator(id)) return R(false, 'Bu creator');
    if (isSuper(id) && !on) return R(false, 'Bosh CEO doimiy — olib bo\'lmaydi');
    if (isSuper(id) && isSuper(actor) && (text || color)) return R(false, "O'z yozuvingizni faqat creator o'zgartiradi");
    const u = user(id); u.ceo = !!on;
    if (on) { const t = String(text || '').trim().slice(0, 14), cl = /^#[0-9a-f]{6}$/i.test(color) ? color : ''; if (t || cl) u.ceoB = { t: t || (u.ceoB && u.ceoB.t) || 'CEO', c: cl || (u.ceoB && u.ceoB.c) || '#ffb300' }; }
    else delete u.ceoB;
    touch(); return R(true, on ? `👑 ${id} ga CEO berildi${u.ceoB ? ' — badge: ' + u.ceoB.t : ''}` : `${id} dan CEO olindi`);
  },
  ceoRoom(actor, name) {
    if (!isCreator(actor)) return R(false, 'Faqat creator');
    name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 24); if (!name) return R(false, 'Xona nomini yozing');
    db.ceoRoom = { name }; touch(); return { ok: true, msg: `🛋 Xona nomi: ${name}`, name };
  },
  seasonBg(actor, s, url) {   // creator fasl fonini o'z rasmiga almashtiradi ('' — asl 4K fon)
    if (!isCreator(actor)) return R(false, 'Faqat creator');
    s = String(s || ''); if (!SEASONS.includes(s) || s === 'none') return R(false, "Noma'lum mavzu");
    url = String(url || ''); if (url && !require('./media').bgOk(url)) return R(false, 'Rasm topilmadi — qayta yuklang');
    db.seasonBg = Object.assign({}, db.seasonBg); if (url) db.seasonBg[s] = url; else delete db.seasonBg[s]; touch(); seasonHook(seasonOf());
    return { ok: true, msg: url ? '🖼 Fasl foni almashtirildi' : '↩️ Asl fasl foni qaytarildi', sbg: db.seasonBg };
  },
  season(actor, s) {
    if (!isCreator(actor)) return R(false, 'Faqat creator');
    s = String(s || ''); if (!SEASONS.includes(s)) return R(false, "Noma'lum mavzu");
    db.season = s; touch(); seasonHook(s); return { ok: true, msg: '🎨 Mavzu almashtirildi', season: s };
  },
  icons(actor, map) {   // tugma ikonlari (faqat creator)
    if (!isCreator(actor)) return R(false, 'Faqat creator');
    const out = {};   // kalit: ilova joyi (b1, m_msg, s_snd, pl_stop ...); qiymat: ichki ikon nomi | e:emoji | u:rasm manzili
    for (const [k, v0] of Object.entries(map || {}).slice(0, 120)) { const v = String(v0 || '');
      if (!/^[a-z][a-z0-9_]{0,15}$/.test(k)) continue;
      if (/^[a-z][a-z0-9_]{1,15}$/.test(v) || /^e:.{1,16}$/u.test(v) || /^u:\/media\/ic\/ic_[0-9a-f]{16}\.(png|webp|jpg)$/.test(v) || /^u:img\/(ui|league)\/[a-z0-9_]{1,30}\.(png|webp|svg)$/.test(v)) out[k] = v; }
    db.icons = out; touch(); iconsHook(out); return { ok: true, msg: '🎛 Ikonlar saqlandi', icons: out };
  },
  cbadge(actor, text, color) {
    if (!isCreator(actor)) return R(false, 'Faqat creator');
    text = String(text || '').trim().slice(0, 14) || 'CREATOR'; color = /^#[0-9a-f]{6}$/i.test(color) ? color : '#ff3b6b';
    db.cbadge = { t: text, c: color }; touch(); return R(true, `🏷 Creator yozuvi: ${text} ${color}`);
  },
  setPerms(actor, id, perms) {
    if (!isBoss(actor)) return R(false, 'Faqat creator yoki bosh CEO'); id = num(id);
    if (!id || !db.admins[id]) return R(false, "Bu ID admin emas");
    db.admins[id].perms = [].concat(perms || []).filter(p => PERMS.includes(p)); touch(); return R(true, `✅ Ruxsatlar: ${db.admins[id].perms.join(', ') || '—'}`);
  },
  adminList(actor) {
    if (!isBoss(actor)) return R(false, 'Faqat creator yoki bosh CEO');
    return { ok: true, list: Object.entries(db.admins).map(([id, a]) => ({ id, name: user(id).name, badge: a.badge, color: a.color, perms: a.perms || ['ban', 'lock'] })), cb: db.cbadge || { t: 'CREATOR', c: '#ff3b6b' }, ceo: Object.values(db.users).filter(u => isCeo(u.id)).map(u => ({ id: u.id, name: u.name, sup: isSuper(u.id), b: u.ceoB || null })) };
  },
  pass(actor, id, days) {
    if (!isBoss(actor)) return R(false, 'Faqat creator yoki bosh CEO'); id = num(id); days = parseInt(days);
    if (!id || isNaN(days)) return R(false, "ID yoki kun noto'g'ri");
    const u = user(id); u.pass = days === 0 ? 0 : days < 0 ? -1 : Date.now() + days * 86400000; touch(); alog(actor, 'pass', id, days);
    return R(true, days === 0 ? `${id} premium pass olindi` : days < 0 ? `💎 ${id} ga doimiy pass berildi` : `💎 ${id} ga ${days} kunlik pass berildi`);
  },
  hearts(actor, id, amount) {
    if (!can(actor, 'hearts')) return NOPE; id = num(id); amount = parseInt(amount);
    if (!id || !amount || Math.abs(amount) > 1000000) return R(false, "ID yoki miqdor noto'g'ri (masalan 50 yoki -20)");
    if (role(actor) === 'admin') {   // admin: kuniga jami 10 000 ❤ gacha, o'ziga qo'sha olmaydi (unga har kuni 11 000 beriladi)
      if (String(id) === String(actor) && amount > 0) return R(false, `O'zingizga qo'sha olmaysiz — sizga har kuni ❤ ${ADMIN_DAILY} beriladi`);
      if (amount > 0) { const a = user(actor), used = a.hgD === jackDay() ? (a.hgN || 0) : 0;
        if (used + amount > ADMIN_GIVE) return R(false, `Kunlik limit ❤ ${ADMIN_GIVE}. Bugun yana ❤ ${Math.max(0, ADMIN_GIVE - used)} qo'sha olasiz`);
        a.hgD = jackDay(); a.hgN = used + amount; }
    }
    const u = user(id); u.hearts = Math.max(0, (u.hearts || 0) + amount); touch(); notifyHook(id, { t: 'hearts', v: u.hearts, d: amount }); alog(actor, 'hearts', id, amount);
    return R(true, amount > 0 ? `❤️ ${id} ga ${amount} mrbon qo'shildi. Hozir: ${u.hearts}` : `💔 ${id} dan ${-amount} mrbon ayirildi. Hozir: ${u.hearts}`);
  },
  coins(actor, id, amount) {   // mrcoin ± (ruxsat: «Mrcoin berish»)
    if (!can(actor, 'coins')) return NOPE; id = num(id); amount = parseInt(amount);
    if (!id || !amount || Math.abs(amount) > 1000000) return R(false, "ID yoki miqdor noto'g'ri (masalan 50 yoki -20)");
    if (!isBoss(actor) && String(id) === String(actor) && amount > 0) return R(false, "O'zingizga qo'sha olmaysiz");
    const u = user(id); u.coins = Math.max(0, coinsOf(u) + amount); touch(); notifyHook(id, { t: 'coins', v: u.coins, d: amount }); alog(actor, 'coins', id, amount);
    return R(true, amount > 0 ? `🪙 ${id} ga ${amount} mrcoin qo'shildi. Hozir: ${u.coins}` : `🪙 ${id} dan ${-amount} mrcoin ayirildi. Hozir: ${u.coins}`);
  },
  freeAll(actor, on) {
    if (!isCreator(actor)) return R(false, 'Faqat creator'); if (on === undefined) return { ok: true, on: freeOn() };
    db.freeAll = !!on; touch(); alog(actor, 'free', '', on ? 1 : 0); freeHook(!!on);
    return Object.assign(R(true, on ? "🎉 Hamma uchun bepul yoqildi — hamma narsa ochiq (sehrli damlamadan tashqari)" : "Bepul rejim o'chirildi — hamma o'z ramkasiga qaytdi"), { on: !!on });
  },
  rolePermsGet(actor) { if (!isBoss(actor)) return NOPE; const o = {}; for (const r of ['admin', 'ceo']) { o[r] = {}; for (const p of ROLE_P) o[r][p] = rpOn(r, p); } return { ok: true, rp: o }; },
  rolePerms(actor, r, p, on) {
    if (!isBoss(actor)) return NOPE; if (!['admin', 'ceo'].includes(r) || !ROLE_P.includes(p)) return R(false, "Noto'g'ri ruxsat");
    db.rp = db.rp || {}; db.rp[r] = db.rp[r] || {}; db.rp[r][p] = on ? 1 : 0; touch(); alog(actor, 'perm', '', on ? 1 : 0, r + ':' + p);
    return Object.assign(R(true, '✅ Saqlandi'), A.rolePermsGet(actor));
  },
  hist(actor, who, k) {   // creator: adminlar/CEOlar ro'yxati va har birining amallari
    if (!isBoss(actor)) return NOPE; const L = db.alog || [];
    const staff = new Map(); const addS = (id, r) => { id = String(id); if (!staff.has(id)) staff.set(id, { id, r, name: user(id).name || id, n: 0, hearts: 0, coins: 0, last: 0 }); return staff.get(id); };
    if (CREATOR) addS(CREATOR, 'creator'); if (SUPER) addS(SUPER, 'ceo');
    for (const id of Object.keys(db.admins || {})) addS(id, 'admin');
    for (const u of Object.values(db.users)) if (u.ceo) addS(u.id, 'ceo');
    for (const e of L) { const s = addS(e.a, e.r); s.n++; s.last = Math.max(s.last, e.t); if (e.k === 'hearts' && e.n > 0) s.hearts += e.n; if (e.k === 'coins' && e.n > 0) s.coins += e.n; }
    const out = { ok: true, staff: [...staff.values()].map(s => Object.assign(s, { r: role(s.id) === 'player' ? s.r + '·sobiq' : role(s.id) })).sort((a, b) => b.last - a.last || b.n - a.n) };
    if (who) out.list = L.filter(e => e.a === String(who) && (!k || e.k === k)).slice(-300).reverse().map(e => Object.assign({}, e, { toN: e.to ? (find(e.to) || {}).name || '' : '' }));
    return out;
  },
  admire(actor, to, amount) {
    to = num(to); amount = parseInt(amount);
    if (!to || to === String(actor)) return R(false, "O'zingizga maftun bo'lib bo'lmaydi");
    const t = user(to), u = user(actor), min = admireMin(t), free = isAdmin(actor);
    if (t.adm && String(t.adm.id) === String(actor)) return R(false, "💘 Siz allaqachon maftunisiz — boshqa birov olmaguncha qayta olib bo'lmaydi");
    if (!free) amount = min;   // oddiy o'yinchi: joriy maftundan aynan 1 ta ko'p (210 -> 211)
    if (!(amount >= min && amount <= 1000000)) return R(false, `Kamida ❤ ${min} kerak`);
    if (!free && (u.hearts || 0) < amount) return R(false, '💔 Mrbon yetarli emas');
    if (!free) { u.hearts -= amount; notifyHook(actor, { t: 'hearts', v: u.hearts, d: -amount }); }
    t.adm = { id: String(actor), amt: amount }; (t.admH = t.admH || {})[String(actor)] = 1; u.am = (u.am || 0) + 1; touch();   // admH: kimlar maftun bo'lgan (shaxsiy xabar uchun)
    notifyHook(to, { t: 'notice', msg: `💘 ${u.name} sizga maftun bo'ldi (❤ ${amount})` });
    return R(true, `💘 Siz endi ${t.name} ning maftunisiz`);
  },
  refcfg(actor, n, p, b) {
    if (!isCreator(actor)) return R(false, 'Faqat creator'); const cur = refCfg(); n = parseInt(n); p = parseInt(p); b = b === undefined || b === '' ? cur.b : parseInt(b);
    const okN = v => v >= 0 && v <= 1000000; if (!okN(n) || !okN(p) || !okN(b)) return R(false, "Miqdor noto'g'ri (0 — 1 000 000)");
    db.refCfg = { n, p, b }; touch(); return R(true, `🤝 Oddiy do'st ❤ ${n}, Premium do'st ❤ ${p}\n🎁 Yangi kirish bonusi ❤ ${b}`);
  },
  passcfg(actor, n) {   // mavsumiy pass: kuniga necha ball yig'ilsa shu kun ochiladi (faqat creator)
    if (!isCreator(actor)) return R(false, 'Faqat creator'); n = parseInt(n);
    if (!(n >= 1 && n <= 100000)) return R(false, "Ball: 1 — 100 000"); db.passGoal = n; touch(); return R(true, `💎 Mavsumiy pass: kuniga ${n} ball`);
  },
  daily(actor, arr) {   // kunlik bonus miqdorlari (faqat creator)
    if (!isCreator(actor)) return R(false, 'Faqat creator');
    const v = (Array.isArray(arr) ? arr : String(arr || '').split(/[\s,;]+/)).filter(x => x !== '').map(x => parseInt(x));
    if (v.length !== 5 || v.some(x => !(x >= 0 && x <= 1000000))) return R(false, "5 ta son kerak (0 — 1 000 000), masalan: 100 200 300 400 500");
    db.daily = v; touch(); return { ok: true, msg: '🎁 Kunlik bonus: ' + v.map((x, i) => `${i + 1}-kun ❤${x}`).join(', '), cfg: v };
  },
  stats(actor) {
    if (!can(actor, 'stats')) return NOPE;
    const us = Object.values(db.users);
    return R(true, `👥 Jami: ${us.length}\n🟢 Onlayn: ${statsHook()}\n💎 VIP: ${us.filter(hasVip).length}\n🚫 Bloklangan: ${us.filter(isBanned).length}\n👮 Adminlar: ${Object.keys(db.admins).length}\n🪑 Sotilgan stollar: ${Object.values(db.tables).filter(t => t.owner).length}`);
  },
  admins(actor) {
    // bosh CEO ham ko'radi
    if (!isBoss(actor)) return R(false, 'Faqat creator yoki bosh CEO');
    const l = Object.entries(db.admins).map(([id, a]) => `${id} ${user(id).name} — ${a.badge} ${a.color} [${(a.perms || ['ban', 'lock']).join(',')}]`);
    const c = Object.values(db.users).filter(u => isCeo(u.id)).map(u => `${u.id} ${u.name}${isSuper(u.id) ? ' (doimiy)' : ''}`);
    return R(true, `ADMINLAR:\n${l.join('\n') || '—'}\n\nCEO:\n${c.join('\n') || '—'}`);
  },
};
module.exports = { CEO_ROOM, ceoRoomName, isSuper, superOn, SUPER, SEASONS, seasonOf, lgTop, lgRank, lvlOf, LG_MAX, frBase, frSell, setPremium, bdParse, ageFrom, ageOf, zodOf, passScore, passGoal, freeIn, freeGifts, adminDay, mutual, ADMIN_DAILY, ADMIN_GIVE, btImg, frPrice, npC, npN, npPrice, btPrice, nameplates, NAMEPLATES, npOf, nnOf, bottles, BOTTLES, onSale, daily, dailyCfg, isSuper, isBoss, frames, FRAMES, coinsOf, wheelBuy, coinBuy, COIN_PACKS, refCfg, refMark, refCredit, refInfo, GESTURES, gestureLock, canEmoji, costOf, useCost, KICK_MIN, KICK_WAIT, SPECIAL, TPRICE, tableFree, PERMS, permsOf, can, rank, isCeo, PACKS, PASS, CHANCE_PACKS, hasPass, wheel, wheelInfo, passApi, achList, credit, product, admireMin, LEVELS, MAGIC_COST, locked, CREATOR, isCreator, isAdmin, role, hasVip, isBanned, banLeft, badges, allOpen, pub, A, starsOf,
  notify: (uid, o) => notifyHook(uid, o),
  alog, rpOn, emKey, lvlStars, freeOn, frameOwn, setFreeHook: f => { freeHook = f; },
  setHooks: (k, s, n, ic, fr, se) => { kickHook = k; statsHook = s; notifyHook = n; if (ic) iconsHook = ic; if (fr) frameHook = fr; if (se) seasonHook = se; } };
