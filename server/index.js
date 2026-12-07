const temoji = require('./temoji'), fs = require('fs'), path = require('path'), http = require('http');
// .env o'qish
try { for (const l of fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8').split('\n')) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2]; } } catch {}
const { WebSocketServer } = require('ws');
const dm = require('./dm');
const notify = (uid, o) => game.send(game.online.get(String(uid)), o);
const dmPing = new Map();   // oflayn odamga bot orqali xabar (har suhbat uchun 2 daqiqada 1 marta)
function dmOffline(from, to, m) {
  if (!process.env.BOT_TOKEN || game.online.get(String(to))) return; const k = from + '>' + to, now = Date.now(); if (now - (dmPing.get(k) || 0) < 120000) return; dmPing.set(k, now);
  try { require('./bot').dmNotify(to, from, dm.preview(m)); } catch {}
}
const core = require('./core'), game = require('./game'), { login } = require('./auth'), { user } = require('./db');
const PORT = +process.env.PORT || 3000;
const PUB = path.join(__dirname, '..', 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.atlas': 'text/plain', '.otf': 'font/otf', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.ico': 'image/x-icon' };

function body(req) { return new Promise(res => { let d = ''; req.on('data', c => { d += c; if (d.length > 5e4) req.destroy(); }); req.on('end', () => { try { res(JSON.parse(d || '{}')); } catch { res({}); } }); }); }
const json = (res, o, c = 200) => { res.writeHead(c, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
const banMsg = u => { const m = core.banLeft(u); return m === -1 ? 'Siz abadiy bloklangansiz' : `Siz ${m} daqiqaga bloklangansiz`; };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/health') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (req.method === 'POST' && process.env.MUSIC_BOT_TOKEN && url.pathname === '/tg2/' + require('./musicbot').WH) {   // 🎵 musiqa boti
    const upd = await body(req); res.writeHead(200); res.end('ok');
    if (req.headers['x-telegram-bot-api-secret-token'] === require('./musicbot').WH) require('./musicbot').handleUpdate(upd);
    return;
  }
  if (req.method === 'POST' && process.env.BOT_TOKEN && url.pathname === '/tg/' + require('./bot').WH) {
    const upd = await body(req); res.writeHead(200); res.end('ok');
    if (req.headers['x-telegram-bot-api-secret-token'] === require('./bot').WH) require('./bot').handleUpdate(upd);
    return;
  }
  if (url.pathname === '/sfx-list') {   // public/sfx/*.mp3 va public/sfx/gifts/*.mp3 (sovg'a ovozlari)
    const A = /^[\w.-]+\.(mp3|ogg|m4a|wav|aac)$/i; let l = [];
    try { l = fs.readdirSync(path.join(PUB, 'sfx')).filter(f => A.test(f)); } catch {}
    try { l = l.concat(fs.readdirSync(path.join(PUB, 'sfx', 'gifts')).filter(f => A.test(f)).map(f => 'gifts/' + f)); } catch {}
    l = l.map(f => { try { return f + '?v=' + require('./static').fileHash(path.join(PUB, 'sfx', f)).slice(0, 8); } catch { return f; } });   // ovoz almashsa — kesh yangilanadi
    return json(res, l); }
  if (url.pathname === '/temoji-list') { temoji.list().then(l => json(res, l)).catch(() => json(res, [])); return; }
  if (url.pathname.startsWith('/temoji/')) { const k = url.pathname.slice(8).replace(/\.json$/, '');
    temoji.json(k).then(b => { if (!b) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=604800' }); res.end(b); })
      .catch(() => { res.writeHead(500); res.end(); }); return; }
  if (url.pathname === '/emo-list') {   // public/img/emoji_anim/1f602.webm (.mp4/.webp/.gif) — jonli emoji videolari
    let l = []; try { l = fs.readdirSync(path.join(PUB, 'img', 'emoji_anim')).filter(f => /^[0-9a-f-]+\.(webm|mp4|webp|gif|png)$/i.test(f)); } catch {} return json(res, l); }
  if (req.method === 'GET' && url.pathname.startsWith('/media/dm/')) return require('./media').dmServe(req, res, url.pathname.slice(10));
  if (req.method === 'POST' && url.pathname === '/api/dmupload') {   // shaxsiy xabar: rasm / ovozli xabar
    const u = login(String(req.headers['x-init'] || '')); if (!u) { req.resume(); return json(res, { ok: false, msg: 'Avtorizatsiya xato' }, 401); }
    if (core.isBanned(u) && !core.isAdmin(u.id)) { req.resume(); return json(res, { ok: false, msg: banMsg(u) }, 403); }
    return require('./media').dmUpload(req, res, json);
  }
  if (req.method === 'GET' && url.pathname.startsWith('/img/x/')) return require('./items').serve(req, res, url.pathname.slice(7));
  if (req.method === 'POST' && url.pathname === '/api/itemimg') {   // creator: sovg'a/butilka/ramka uchun yangi rasm
    const u = login(String(req.headers['x-init'] || '')); if (!u) { req.resume(); return json(res, { ok: false, msg: 'Avtorizatsiya xato' }, 401); }
    if (!core.isCreator(u.id)) { req.resume(); return json(res, { ok: false, msg: 'Faqat creator' }, 403); }
    return require('./items').upload(req, res, json, String(req.headers['x-base'] || ''), String(req.headers['x-part'] || ''));
  }
  if (req.method === 'GET' && url.pathname.startsWith('/media/ic/')) return require('./media').icServe(req, res, url.pathname.slice(10));
  if (req.method === 'POST' && url.pathname === '/api/icupload') {   // creator: o'z ikon rasmi
    const u = login(String(req.headers['x-init'] || '')); if (!u) { req.resume(); return json(res, { ok: false, msg: 'Avtorizatsiya xato' }, 401); }
    if (!core.isCreator(u.id)) { req.resume(); return json(res, { ok: false, msg: 'Faqat creator' }, 403); }
    return require('./media').icUpload(req, res, json);
  }
  if (req.method === 'GET' && url.pathname.startsWith('/media/bg/')) return require('./media').bgServe(req, res, url.pathname.slice(10));
  if (req.method === 'POST' && url.pathname === '/api/bgupload') {   // stol foni uchun rasm
    const u = login(String(req.headers['x-init'] || '')); if (!u) { req.resume(); return json(res, { ok: false, msg: 'Avtorizatsiya xato' }, 401); }
    if (!(core.isAdmin(u.id) || core.hasPass(u))) { req.resume(); return json(res, { ok: false, msg: "🔒 Rasm qo'yish faqat Premium pass, admin va creator uchun" }, 403); }
    return require('./media').bgUpload(req, res, json);
  }
  if (req.method === 'GET' && url.pathname.startsWith('/media/t/')) return require('./media').serve(req, res, url.pathname.slice(9));
  if (req.method === 'GET' && url.pathname.startsWith('/media/th/')) return require('./media').thumb(req, res, url.pathname.slice(10));
  if (req.method === 'POST' && url.pathname === '/api/upload') {   // telefondan musiqa yuklash (tana = fayl)
    const u = login(String(req.headers['x-init'] || '')); if (!u) { req.resume(); return json(res, { ok: false, msg: 'Avtorizatsiya xato' }, 401); }
    if (core.isBanned(u) && !core.isAdmin(u.id)) { req.resume(); return json(res, { ok: false, msg: banMsg(u) }, 403); }
    return require('./media').upload(req, res, u, json);
  }
  if (url.pathname.startsWith('/api/')) {
    const b = await body(req); const u = login(b.initData || '');
    if (!u) return json(res, { ok: false, msg: 'Avtorizatsiya xato' }, 401);
    if (core.isBanned(u) && !core.isAdmin(u.id)) return json(res, { ok: false, msg: banMsg(u), banned: true }, 403);
    const id = u.id, a = core.A;
    switch (url.pathname) {
      case '/api/me': core.adminDay(id); return json(res, { ok: true, season: core.seasonOf(), sbg: require('./db').db.seasonBg || {}, me: Object.assign(core.pub(id), { bd: u.bd || '', tour: u.tour || 0, ug: u.ug || {}, ue: u.ue || {}, lp: require('./league').ptsOf(u), freeUntil: +u.freeUntil || 0 }) });
      case '/api/profile': {
        const D = require('./db'), tu = D.find(String(b.id)); if (!tu) return json(res, { ok: false });
        const U = Object.values(D.db.users), rk = f => U.filter(x => (x[f] || 0) > (tu[f] || 0)).length + 1;
        let adm = null, au;
        if (tu.adm && (au = D.find(tu.adm.id))) adm = { p: core.pub(au.id), amt: tu.adm.amt, rank: U.filter(x => x.adm && x.adm.amt > tu.adm.amt).length + 1, url: (tu.id === id && au.username) ? 'https://t.me/' + au.username : '' };
        return json(res, { ok: true, p: core.pub(tu.id), rank: { k: rk('kisses'), s: rk('score') }, adm, min: core.admireMin(tu), mu: core.mutual(id, tu.id), tp: core.isAdmin(id) ? { on: !!tu.premium, at: tu.premAt || 0 } : undefined,
          dm: core.isCreator(id) && String(tu.id) !== String(id) ? { un: tu.username || '' } : undefined });   // faqat creator: Telegram'da shaxsiy yozish   // creator/admin uchun: Telegram Premium holati
      }
      case '/api/admire': return json(res, a.admire(id, b.to, b.amount));
      case '/api/mlist': {
        const D = require('./db'); let list = [];
        if (b.tab === 'pop') { let cur = []; try { cur = JSON.parse(fs.readFileSync(path.join(require('./db').DIR, 'popular.json'), 'utf8')); } catch {}
          const top = Object.values(D.db.plays || {}).sort((p, q) => q.n - p.n).slice(0, 20), seen = new Set();
          list = [...cur, ...top].filter(x => x && x.id && !seen.has(x.id) && seen.add(x.id)).slice(0, 24); }
        else if (b.tab === 'ch') { const M = require('./media'); list = M.mch().vlist.map(M.vview).filter(Boolean); }   // kanal videolari
        else if (b.tab === 'fav') list = u.favs || []; else list = (u.rec || []).slice(0, 10);   // tarix — so'nggi 10 ta
        return json(res, { ok: true, list, fav: (u.favs || []).map(x => x.id) });
      }
      case '/api/mfav': {
        const mid = String(b.id || ''), tgv = /^[0-9a-f]{12}$/.test(mid); if (!/^[\w-]{11}$/.test(mid) && !tgv) return json(res, { ok: false });
        u.favs = (u.favs || []).filter(x => x.id !== mid); if (b.on) u.favs.unshift(Object.assign({ id: mid, title: String(b.title || '').slice(0, 120) }, tgv ? { tg: 1 } : {})); u.favs = u.favs.slice(0, 50);
        require('./db').touch(); return json(res, { ok: true });
      }
      case '/api/mfind': {
        const q = String(b.q || '').trim().slice(0, 200), m = q.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || (/^[\w-]{11}$/.test(q) ? [0, q] : null);
        if (m) { const vid = m[1]; let title = 'YouTube video';
          try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + vid), { signal: AbortSignal.timeout(4000) }); if (r.ok) title = (await r.json()).title || title; } catch {}
          return json(res, { ok: true, list: [{ id: vid, title }] }); }
        const key = process.env.YT_API_KEY; if (!key) return json(res, { ok: false, msg: "Qidiruv uchun .env ga YT_API_KEY qo'shing yoki YouTube havolasini yopishtiring" });
        try { const r = await fetch('https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=12&q=' + encodeURIComponent(q) + '&key=' + key, { signal: AbortSignal.timeout(5000) });
          const j = await r.json(); return json(res, { ok: true, list: (j.items || []).map(x => ({ id: x.id.videoId, title: x.snippet.title })) }); }
        catch { return json(res, { ok: false, msg: 'Qidiruv ishlamadi' }); }
      }
      case '/api/rooms': { const l = game.list(id); return json(res, { ok: true, list: l.rooms, special: l.special, ceo: l.ceo, me: u.id, ...game.recent(id) }); }
      case '/api/setprofile': {
        // yangi mijoz: tug'ilgan sana (bd: YYYY-MM-DD) — yosh o'zi hisoblanadi; eski mijoz: faqat yosh
        const g = b.gender === 'f' ? 'f' : b.gender === 'm' ? 'm' : '', bd = b.bd ? String(b.bd) : '';
        if (bd && !core.bdParse(bd)) return json(res, { ok: false, msg: "Tug'ilgan sana noto'g'ri" });
        const age = bd ? core.ageFrom(bd) : parseInt(b.age);
        if (!g) return json(res, { ok: false, msg: 'Jinsingizni tanlang' });
        if (!(age >= 18)) return json(res, { ok: false, msg: "O'yin faqat 18 yoshdan katta bo'lganlar uchun" });
        if (!(age <= 110)) return json(res, { ok: false, msg: "Tug'ilgan yilni tekshiring" });
        const fresh = !u.gender && !u.wb; u.gender = g; u.age = age; if (bd) u.bd = bd; let bonus = 0;
        if (fresh) { u.wb = Date.now(); bonus = core.refCfg().b; if (bonus) u.hearts = (u.hearts || 0) + bonus; }   // yangi kirish bonusi (bir marta)
        require('./db').touch(); core.refCredit(id); return json(res, { ok: true, me: Object.assign(core.pub(id), { bd: u.bd || '', tour: u.tour || 0 }), bonus });
      }
      case '/api/shop': return json(res, { ok: true, hearts: u.hearts || 0, packs: Object.entries(core.PACKS).map(([k, v]) => ({ k, h: v[0], s: v[1] })), pass: core.PASS, has: core.hasPass(u) });
      case '/api/buy': {
        const p = core.product(String(b.item || '')); if (!p) return json(res, { ok: false, msg: 'Mahsulot topilmadi yoki allaqachon sotilgan' });
        if (process.env.BOT_TOKEN) { const link = await require('./bot').invoiceLink(id, String(b.item), p); return json(res, link ? { ok: true, link } : { ok: false, msg: "To'lov yaratilmadi" }); }
        if (process.env.DEV_MODE === '1') { const r = core.credit(id, String(b.item), 'dev' + Date.now() + Math.random()); return json(res, Object.assign({ dev: true }, r)); }
        return json(res, { ok: false, msg: "BOT_TOKEN sozlanmagan" });
      }
      case '/api/tracks': {
        const M = require('./media');
        if (b.src === 'up') return json(res, { ok: true, list: M.listOf(u, 'ups') });
        if (b.src === 'ch') { const d = M.mch(); return json(res, { ok: true, ch: d.ch, list: d.list.map(M.view).filter(Boolean), scan: core.isCreator(id) ? 1 : 0 }); }
        if (b.src === 'pop') return json(res, { ok: true, list: M.apop() });
        let prof = [], msg = '';
        if (process.env.BOT_TOKEN) { const r = await require('./bot').profileAudios(id); if (r.ok) prof = r.list.map(a => M.view(M.fromTg(a))).filter(Boolean); else msg = "Telegram profil musiqalarini o'qib bo'lmadi (" + r.msg + ')'; }
        else msg = 'BOT_TOKEN sozlanmagan';
        return json(res, { ok: true, prof, sent: M.listOf(u, 'tgm'), msg, bot: process.env.BOT_TOKEN ? require('./bot').botName() : '' });
      }
      case '/api/ref': return json(res, core.refInfo(id, process.env.BOT_TOKEN ? require('./bot').botName() : ''));
      case '/api/dml': return json(res, { ok: true, list: dm.list(id), unread: dm.unreadTotal(id) });
      case '/api/dmh': { const r = dm.history(id, String(b.peer || ''), b.before); if (r.ok) { dm.read(id, b.peer); notify(String(b.peer), { t: 'dmRead', peer: id, at: Date.now() }); } return json(res, r); }
      case '/api/dms': return json(res, dm.search(id, b.q));
      case '/api/dmb': { const r = dm.block(id, b.peer, !!b.on); return json(res, r); }
      case '/api/sub': return json(res, await require('./sub').check(id, true));
      case '/api/promo': { const P = require('./promo'); if (b.claim) return json(res, await P.claim(id, String(b.claim))); return json(res, { ok: true, list: P.active(id) }); }
      case '/api/tour': { u.tour = 1; require('./db').touch(); return json(res, { ok: true }); }   // funksiyalar tanishtiruvi ko'rildi
      case '/api/setlang': { const l = String(b.lang || ''); if (!['uz', 'ru', 'en'].includes(l)) return json(res, { ok: false }); u.lang = l; require('./db').touch(); return json(res, { ok: true }); }
      case '/api/wheel': return json(res, b.spin ? core.wheel(id) : b.buyH !== undefined ? core.wheelBuy(id, b.buyH) : Object.assign({ ok: true, hearts: u.hearts || 0 }, core.wheelInfo(id)));
      case '/api/daily': return json(res, core.daily(id, !!b.claim));
      case '/api/bottles': return json(res, core.bottles(id, b));
      case '/api/frames': return json(res, core.frames(id, b));
      case '/api/nameplates': return json(res, core.nameplates(id, b));
      case '/api/coins': return json(res, b.buy !== undefined ? core.coinBuy(id, b.buy) : { ok: true, coins: core.coinsOf(u), hearts: u.hearts || 0, packs: core.COIN_PACKS });
      case '/api/pass': return json(res, core.passApi(id, b.claim));
      case '/api/hb': return json(res, require('./hbonus').info(id));
      case '/api/tgchat': {   // faqat creator: username bo'lmasa — bot creator'ga "yozish" tugmasini yuboradi (tg://user?id=…)
        if (!core.isCreator(id)) return json(res, { ok: false, msg: 'Faqat creator uchun' });
        const tu = require('./db').find(String(b.id || '')); if (!tu) return json(res, { ok: false, msg: 'Foydalanuvchi topilmadi' });
        if (!process.env.BOT_TOKEN) return json(res, { ok: false, msg: 'Bot ulanmagan' });
        return json(res, await require('./bot').chatLink(id, tu));
      }
      case '/api/ach': return json(res, core.achList(id, b.claim));
      case '/api/top': {
        if (b.by === 'league') {   // kunlik liga bellashuvi: bugungi ballar (1 sovg'a = 1 ball), minimal ball, TOP 10 sovg'alari
          return json(res, Object.assign({ by: 'league' }, require('./league').info(id, b.lg)));
        }
        const by = ['kisses', 'score', 'mpM', 'mpV', 'gx'].includes(b.by) ? b.by : 'score'; const U = Object.values(require('./db').db.users); const mine = U.filter(x => (x[by] || 0) > (u[by] || 0)).length + 1; return json(res, { ok: true, by, mine: { rank: mine, v: u[by] || 0, p: core.pub(id) }, list: U.filter(x => (x[by] || 0) > 0).sort((p, q) => (q[by] || 0) - (p[by] || 0)).slice(0, 20).map(x => Object.assign(core.pub(x.id), { v: x[by] || 0 })) }); }
      case '/api/panel': {
        const f = b.action; let r;
        if (f === 'ban') r = a.ban(id, b.id); else if (f === 'temp') r = a.temp(id, b.id, b.min);
        else if (f === 'unban') r = a.unban(id, b.id); else if (f === 'banned') r = a.banned(id);
        else if (f === 'hearts') r = a.hearts(id, b.id, b.amount); else if (f === 'coins') r = a.coins(id, b.id, b.amount);
        else if (f === 'hist') r = a.hist(id, b.who, b.k); else if (f === 'freeAll') r = a.freeAll(id, b.on === undefined ? undefined : !!b.on); else if (f === 'hbcfg') r = b.get ? (core.isCreator(id) ? { ok: true, cfg: require('./hbonus').cfg() } : { ok: false, msg: 'Faqat creator' }) : require('./hbonus').setCfg(id, b); else if (f === 'rolePermsGet') r = a.rolePermsGet(id); else if (f === 'rolePerms') r = a.rolePerms(id, b.r, b.p, b.on);
        else if (f === 'unlockInfo') r = game.unlockInfo(id, b.id); else if (f === 'unlock') r = game.unlock(id, b.id, b.ty, b.keys); else if (f === 'stats') r = a.stats(id); else if (f === 'addAdmin') r = a.addAdmin(id, b.id, b.badge, b.color);
        else if (f === 'removeAdmin') r = a.removeAdmin(id, b.id); else if (f === 'cbadge') r = a.cbadge(id, b.text, b.color); else if (f === 'refcfg') r = a.refcfg(id, b.n, b.p, b.b); else if (f === 'passcfg') r = a.passcfg(id, b.n); else if (f === 'season') r = a.season(id, b.s); else if (f === 'seasonbg') r = a.seasonBg(id, b.s, b.url); else if (f === 'chscan') r = !core.isCreator(id) ? { ok: false, msg: 'Faqat creator' } : process.env.BOT_TOKEN ? require('./bot').scanChannel() : { ok: false, msg: 'BOT_TOKEN sozlanmagan' }; else if (f === 'ceoroom') { r = a.ceoRoom(id, b.text); if (r.ok) game.ceoRename(r.name); } else if (f === 'ceoroomGet') r = core.isCreator(id) ? { ok: true, name: core.ceoRoomName(), sup: core.SUPER, supOn: core.superOn(), open: game.ceoOpen(), room: core.CEO_ROOM } : { ok: false, msg: 'Faqat creator' }; else if (f === 'supceoGet') r = a.superInfo(id); else if (f === 'promoList') r = require('./promo').all(id); else if (f === 'promoSave') r = require('./promo').save(id, b); else if (f === 'promoOn') r = require('./promo').toggle(id, b.id, !!b.on); else if (f === 'promoDel') r = require('./promo').del(id, b.id); else if (f === 'promoSend') r = require('./promo').sendNow(id, b.id, game.bcastAll); else if (f === 'supceo') { r = a.superCeo(id, !!b.on); if (r.ok) game.ceoRecheck(); } else if (f === 'setPerms') r = a.setPerms(id, b.id, b.perms); else if (f === 'adminList') r = a.adminList(id); else if (f === 'ceo') r = a.ceo(id, b.id, b.on, b.text, b.color); else if (f === 'icons') r = a.icons(id, b.icons); else if (f === 'daily') r = a.daily(id, b.d);
        else if (f === 'gprice') r = game.giftPrice(id, b.prices);
        else if (f === 'bprice') r = game.bottlePrice(id, b.prices);
        else if (f === 'itemsGet') r = game.itemsGet(id, String(b.ty || ''));
        else if (f === 'subinfo') r = core.isCreator(id) ? Object.assign({ ok: true }, await require('./sub').info(id)) : { ok: false, msg: 'Faqat creator' };
        else if (f === 'subcfg') r = await require('./sub').setCfg(id, b);
        else if (f === 'gw') r = await require('./sub').gwCreate(id, b);
        else if (f === 'items') r = game.itemsSave(id, b);
        else if (f === 'pass') r = a.pass(id, b.id, b.days); else if (f === 'admins') r = a.admins(id);
        else if (f === 'broadcast') r = core.isBoss(id) ? (require('./bot').broadcast(String(b.text || '').slice(0, 1000)), { ok: true, msg: '📣 Yuborilmoqda...' }) : { ok: false, msg: 'Faqat creator' };
        else r = { ok: false, msg: 'Noma\'lum amal' };
        return json(res, r);
      }
    }
    return json(res, { ok: false }, 404);
  }
  let p = url.pathname === '/' ? '/index.html' : url.pathname; p = path.normalize(p).replace(/^(\.\.[/\\])+/, '');
  return require('./static').serve(req, res, PUB, p, MIME, url.search);   // siqish + ETag/304 + versiyali css/js
});

server.keepAliveTimeout = 120000; server.headersTimeout = 125000;   // Render proksisi eski ulanishni qayta ishlatganda 502/uzilish bo'lmasin
// katta xabarlar (hello, sovg'alar ro'yxati) siqilib yuboriladi — sekin internetda ham tez
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 2048, perMessageDeflate: { threshold: 1024, zlibDeflateOptions: { level: 4 }, serverNoContextTakeover: true, clientNoContextTakeover: true, concurrencyLimit: 8 } });
wss.on('connection', ws => {
  let bucket = 24, authed = false, pend = false;
  const iv = setInterval(() => { bucket = Math.min(24, bucket + 10); }, 1000);
  const alive = setInterval(() => { if (ws.dead) return ws.terminate(); ws.dead = true; ws.ping(); }, 25000);
  ws.on('pong', () => { ws.dead = false; });
  const hs = setTimeout(() => { if (!authed) ws.close(); }, 8000);
  ws.on('message', raw => {
    if (--bucket < 0) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!authed) {
      if (pend || m.t !== 'auth') return; const u = login(m.initData || '');
      if (!u) { game.send(ws, { t: 'error', msg: 'Avtorizatsiya xato' }); return ws.close(); }
      if (core.isBanned(u) && !core.isAdmin(u.id)) { game.send(ws, { t: 'banned', msg: banMsg(u) }); return ws.close(); }
      if (!u.gender || !(u.age >= 18)) { game.send(ws, { t: 'profile' }); return ws.close(); }
      const SUB = require('./sub');
      const go = () => { authed = true; clearTimeout(hs); game.connect(ws, u, !!m.noJoin, +m.room || 0);
        if (SUB.enabled()) SUB.check(u.id).then(s => { if (!s.on || ws.readyState !== 1) return;   // obuna bonusi / taklif
          if (s.got) { game.send(ws, { t: 'hearts', v: s.hearts, d: 0 }); game.send(ws, { t: 'subok', got: s.got, ch: s.ch }); }
          else if (!s.member && !s.unknown) game.send(ws, Object.assign({ t: 'subask' }, s)); }).catch(() => {}); };
      if (SUB.locked(u.id)) {   // cheklov: obuna bo'lmaguncha kira olmaydi
        pend = true; return SUB.check(u.id, true).then(s => { pend = false; if (ws.readyState !== 1) return;
          if (s.on && !s.member && !s.unknown) { game.send(ws, Object.assign({ t: 'subreq' }, s)); return ws.close(); } go(); }).catch(() => { pend = false; go(); });
      }
      return go();
    }
    if (m.t === 'ping') return game.send(ws, { t: 'pong' });   // ilova ulanish tirikligini tekshiradi
    // har bir xabarda blokni qayta tekshirish
    if (core.isBanned(user(ws.uid)) && !core.isAdmin(ws.uid)) { game.send(ws, { t: 'banned', msg: banMsg(user(ws.uid)) }); return ws.close(); }
    if (m.t === 'spin') game.spin(ws); else if (m.t === 'choice') game.choice(ws, m.v);
    else if (m.t === 'chat') game.chat(ws, m); else if (m.t === 'switch') game.switchRoom(ws, m.room); else if (m.t === 'gift') game.gift(ws, m); else if (m.t === 'lock') game.lock(ws); else if (m.t === 'play') { if (!ws.room) game.switchRoom(ws, 0); }
    else if (m.t === 'dm') { const now = Date.now(); if (now - (ws.dmT || 0) < 120) return game.send(ws, { t: 'notice', msg: 'Juda tez', dmFail: m.cid || 1 }); ws.dmT = now; const r = dm.send(ws.uid, m.to, m); if (!r.ok) return game.send(ws, { t: 'notice', msg: r.msg, dmFail: m.cid || 1 });
      game.send(ws, { t: 'dm', peer: String(m.to), m: r.m, cid: m.cid }); notify(m.to, { t: 'dm', peer: ws.uid, m: r.m, name: user(ws.uid).name }); dmOffline(ws.uid, String(m.to), r.m); }
    else if (m.t === 'dmEdit') { const x = dm.edit(ws.uid, String(m.peer), m.id, m.text); if (x) { game.send(ws, { t: 'dmEdit', peer: String(m.peer), m: x }); notify(m.peer, { t: 'dmEdit', peer: ws.uid, m: x }); } }
    else if (m.t === 'dmReact') { const x = dm.react(ws.uid, String(m.peer), m.id, m.e); if (x) { game.send(ws, { t: 'dmReact', peer: String(m.peer), id: x.id, rc: x.rc || {} }); notify(m.peer, { t: 'dmReact', peer: ws.uid, id: x.id, rc: x.rc || {} }); } }
    else if (m.t === 'dmRead') { const at = dm.read(ws.uid, String(m.peer)); if (at) notify(m.peer, { t: 'dmRead', peer: ws.uid, at }); }
    else if (m.t === 'gesture') game.gesture(ws, m); else if (m.t === 'kick') game.kick(ws, m); else if (m.t === 'save') game.save(ws, m); else if (m.t === 'theme') game.theme(ws, m); else if (m.t === 'bottle') game.bottle(ws, m); else if (m.t === 'media') game.media(ws, m); else if (m.t === 'mediaStop') game.mediaStop(ws); else if (m.t === 'mediaEnd') game.mediaEnd(ws, m);
  });
  ws.on('close', () => { clearInterval(iv); clearInterval(alive); clearTimeout(hs); if (authed) game.disconnect(ws); });
  ws.on('error', () => {});
});
process.env.APP_BUILD = require('./static').buildId(PUB);
require('./league').start();   // kunlik liga bellashuvi (00:00 da yakun)
require('./hbonus').start();   // soat bonusi va faollik bellashuvi
server.listen(PORT, '0.0.0.0', () => { console.log('Server: http://localhost:' + PORT); setTimeout(() => require('./static').warm(PUB), 200); setTimeout(() => temoji.load().catch(() => {}), 2500); });
// reklama: har biri o'z oralig'ida barcha o'yin chatlariga
setInterval(() => { try { require('./promo').tick(game.bcastAll); } catch (e) { console.error('promo', e.message); } }, 30000).unref();
if (process.env.RENDER_EXTERNAL_URL) setInterval(() => { fetch(process.env.RENDER_EXTERNAL_URL + '/health').catch(() => {}); }, 9 * 60 * 1000).unref();   // Render bepul rejada uxlab qolmasin
if (process.env.BOT_TOKEN) require('./bot').start();
if (process.env.MUSIC_BOT_TOKEN) require('./musicbot').start().catch(e => console.error('musicbot:', e.message));   // 🎵 ikkinchi bot — shu jarayonda
else console.log('BOT_TOKEN yo\'q — faqat webapp ishlayapti');
process.on('uncaughtException', e => console.error('xato:', e.message));
process.on('unhandledRejection', e => console.error('rad:', e && e.message));
