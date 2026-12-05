// Telegram bot (long polling, bog'liqliksiz). Admin/Creator menyu ID orqali tekshiriladi.
const fs = require('fs'), path = require('path');
const core = require('./core'), { db, user } = require('./db');
const TOKEN = process.env.BOT_TOKEN, API = `${process.env.TG_API || 'https://api.telegram.org'}/bot${TOKEN}/`;
const D = require('./db');
// ESKI BOT(LAR): bot almashtirilganda (yangi BotFather boti) — OLD_BOT_TOKEN=eski_token[,yana_biri]
// • eski bot chatidagi avto-nusxadan baza bir marta avtomatik ko'chiriladi; • eski bot file_id'lari (musiqa, video, rasm) shu token bilan yuklanadi
const OLD_TOKENS = String(process.env.OLD_BOT_TOKEN || '').split(',').map(x => x.trim()).filter(x => /^\d+:[\w-]{20,}$/.test(x) && x !== TOKEN);
const tgAs = async (tok, method, p = {}) => { try { const r = await fetch(`${process.env.TG_API || 'https://api.telegram.org'}/bot${tok}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) }); return await r.json(); } catch (e) { return { ok: false, description: e.message }; } };
const fileUrl = (tok, fp) => `${process.env.TG_API || 'https://api.telegram.org'}/file/bot${tok}/${fp}`;
// file_id qaysi botniki bo'lsa — o'sha token bilan (avval hozirgi bot, keyin eskilari)
async function getFileAny(file_id) {
  for (const tok of [TOKEN, ...OLD_TOKENS]) { const r = await tgAs(tok, 'getFile', { file_id }); if (r.ok && r.result && r.result.file_path) return { url: fileUrl(tok, r.result.file_path), path: r.result.file_path }; }
  return null;
}
const WH = require('crypto').createHash('sha256').update(String(TOKEN)).digest('hex').slice(0, 32);   // webhook yo'li va maxfiy kalit
const webUrl = () => (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');
async function tg(method, p = {}) {
  try { const r = await fetch(API + method, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) }); return await r.json(); }
  catch (e) { return { ok: false, description: e.message }; }
}
const say = (chat, text, kb) => tg('sendMessage', { chat_id: chat, text, reply_markup: kb });
// til: o'yinda tanlangan (u.lang) yoki Telegram tili (ru/en), aks holda o'zbek
const langOf = (u, code) => { if (u && u.lang) return u.lang; const c = String(code || (u && u.tgLang) || ''); return /^(ru|uk|be|kk|ky|tg)/.test(c) ? 'ru' : !c || /^uz/.test(c) ? 'uz' : 'en'; };
const BT = { play: { uz: "🍾 O'yinni boshlash", ru: '🍾 Начать игру', en: '🍾 Start the game' }, msgs: { uz: '💬 Xabarlar', ru: '💬 Сообщения', en: '💬 Messages' }, reply: { uz: '💬 Javob berish', ru: '💬 Ответить', en: '💬 Reply' }, who: { uz: 'Kimdir', ru: 'Кто-то', en: 'Someone' } };
const playKb = (l = 'uz') => { const u = webUrl(); return u.startsWith('https://') ? { inline_keyboard: [[{ text: BT.play[l] || BT.play.uz, web_app: { url: u } }], [{ text: BT.msgs[l] || BT.msgs.uz, web_app: { url: u + '/?p=msgs' } }]] } : undefined; };
const dmKb = (from, l = 'uz') => { const u = webUrl(); return u.startsWith('https://') ? { inline_keyboard: [[{ text: BT.reply[l] || BT.reply.uz, web_app: { url: u + '/?p=msgs&peer=' + from } }]] } : undefined; };
function dmNotify(to, from, text) { const D = require('./db'), f = D.find(from), l = langOf(D.find(to)); return say(to, `💬 ${f ? f.name : BT.who[l]}: ${String(text || '').slice(0, 200)}`, dmKb(from, l)); }
const B = (t, d) => ({ text: t, callback_data: d });

const adminKb = { inline_keyboard: [
  [B('🚫 Ban', 'f:ban'), B('⏳ Vaqtincha blok', 'f:temp')],
  [B('✅ Blokdan chiqarish', 'f:unban'), B("📋 Bloklanganlar", 'a:banned')],
  [B("❤️ Mrbon qo'shish/ayirish", 'f:hearts')],
  [B('📊 Statistika', 'a:stats')]] };
const creatorKbX = { inline_keyboard: [
  [B("👮 Admin qo'shish", 'f:addAdmin'), B('➖ Adminni ayirish', 'f:removeAdmin')],
  [B('👑 CEO berish', 'f:ceoOn'), B('CEO olish', 'f:ceoOff')],
  [B('💎 Premium pass', 'f:pass'), B('📣 Xabar yuborish', 'f:broadcast')],
  [B('🚫 Ban', 'f:ban'), B('⏳ Vaqtincha blok', 'f:temp'), B('✅ Unban', 'f:unban')],
  [B("❤️ Mrbon qo'shish/ayirish", 'f:hearts')],
  [B("📋 Adminlar/CEO", 'a:admins'), B("📋 Bloklanganlar", 'a:banned')],
  [B("🤝 Taklif va 🎁 bonus", 'f:refcfg'), B('📅 Kunlik bonus', 'f:daily')],
  [B('📊 Statistika', 'a:stats'), B('💾 Zaxira nusxa', 'b:backup')]] };
const creatorKb = creatorKbX;
// bosh CEO: creator menyusi, faqat bot sozlamalari va zaxirasiz
const superKb = { inline_keyboard: creatorKbX.inline_keyboard.map(r => r.filter(x => !['f:refcfg', 'f:daily', 'b:backup'].includes(x.callback_data))).filter(r => r.length) };

// Forma: bosqichma-bosqich savollar
const FORMS = {
  ban: { q: ['Bloklanadigan foydalanuvchi ID sini yuboring:'], run: (a, v) => core.A.ban(a, v[0]) },
  temp: { q: ['Foydalanuvchi ID:', 'Necha daqiqaga?'], run: (a, v) => core.A.temp(a, v[0], v[1]) },
  hearts: { q: ['Foydalanuvchi ID:', 'Necha mrbon? (qo\'shish: 50, ayirish: -20)'], run: (a, v) => core.A.hearts(a, v[0], v[1]) },
  unban: { q: ['Blokdan chiqariladigan ID:'], run: (a, v) => core.A.unban(a, v[0]) },
  addAdmin: { q: ['Yangi admin ID si:', "Badge yozuvi (masalan: MODER). Oddiy uchun «-» yuboring:", "Badge rangi HEX (masalan #ff8800), yoki «-» (ko'k):"],
    run: (a, v) => core.A.addAdmin(a, v[0], v[1] === '-' ? 'ADMIN' : v[1], v[2] === '-' ? '' : v[2]) },
  removeAdmin: { q: ['Oddiy qilib ayiriladigan admin ID si:'], run: (a, v) => core.A.removeAdmin(a, v[0]) },
  ceoOn: { q: ['CEO beriladigan ID:'], run: (a, v) => core.A.ceo(a, v[0], true) },
  ceoOff: { q: ['CEO olinadigan ID:'], run: (a, v) => core.A.ceo(a, v[0], false) },
  pass: { q: ['Premium pass beriladigan ID:', 'Necha kun? (-1 = doimiy, 0 = olib tashlash)'], run: (a, v) => core.A.pass(a, v[0], v[1]) },
  refcfg: { q: ["Oddiy do'st uchun necha ❤? (masalan 1000)", "Telegram Premium do'st uchun necha ❤? (masalan 2000)", "Yangi kirganlarga bonus necha ❤? (masalan 5000)"], run: (a, v) => core.A.refcfg(a, v[0], v[1], v[2]) },
  daily: { q: () => [`Kunlik bonus (5 kun, aylana). Hozir: ${core.dailyCfg().join(' ')}\n5 ta sonni probel bilan yuboring (1-kun … 5-kun), masalan: 100 200 300 400 500`], run: (a, v) => core.A.daily(a, v[0]) },
  broadcast: { q: ['Hammaga yuboriladigan xabar matni:'], run: (a, v) => { broadcast(v[0]); return { ok: true, msg: '📣 Yuborilmoqda...' }; } },
};
const kbFor = id => core.isCreator(id) ? creatorKb : core.isSuper(id) ? superKb : { inline_keyboard: adminKb.inline_keyboard.map(r => r.filter(b => { const v = b.callback_data.split(':')[1]; return core.can(id, v === 'hearts' ? 'hearts' : v === 'stats' ? 'stats' : 'ban'); })).filter(r => r.length) };
const state = new Map();   // uid -> {form, step, vals}
const CREATOR_ONLY = new Set(['refcfg', 'daily', 'addAdmin', 'removeAdmin', 'ceoOn', 'ceoOff', 'pass', 'broadcast']);

async function broadcast(text) {
  const ids = Object.keys(db.users);
  for (let i = 0; i < ids.length; i++) { await say(ids[i], '📣 ' + text, playKb()); if (i % 20 === 19) await new Promise(r => setTimeout(r, 1000)); }
}
async function onMessage(m) {
  const id = String(m.from.id), chat = m.chat.id, text = (m.text || m.caption || '').trim();
  if (m.successful_payment) { const p = m.successful_payment, [uid, item] = String(p.invoice_payload).split('|'); const r = core.credit(uid, item, p.telegram_payment_charge_id); return say(chat, r.ok ? '✅ To\'lov qabul qilindi. ' + (r.msg || '') : '❗ ' + r.msg); }
  if (m.document && (text.startsWith('/restore') || (core.isCreator(id) && (m.document.file_name === AUTO_NAME || /^spinbot[\w .-]*\.zip$/i.test(m.document.file_name || ''))))) return restore(m);   // zaxira fayli (forward ham bo'ladi)
  const au = m.audio || (m.document && /^audio\//.test(m.document.mime_type || '') ? m.document : null);
  if (au && m.chat.type === 'private') {   // botga yuborilgan musiqa -> o'yindagi "Telegram" bo'limiga
    if ((au.file_size || 0) > 20 * 1024 * 1024) return say(chat, '❗ Fayl 20 MB dan katta — Telegram bot uni yuklay olmaydi');
    const M = require('./media'), fwd = (m.forward_origin && m.forward_origin.chat) || m.forward_from_chat;
    if (fwd && M.chMatch(fwd) && core.isAdmin(id)) { const t = M.chAdd(au, m.forward_origin && m.forward_origin.message_id); return say(chat, `🎵 «${M.view(t).title}» — m. (${M.mch().ch}) ro'yxatiga qo'shildi.`); }   // kanaldagi eski musiqalarni import
    const tid = M.fromTg(au); M.addTo(user(id), 'tgm', tid);
    return say(chat, `✅ «${M.view(tid).title}» qo'shildi.\nO'yinda 🎵 → Telegram bo'limidan stolga qo'ying.`, playKb());
  }
  { const vd = m.video || (m.document && /^video\//.test(m.document.mime_type || '') ? m.document : null), M = require('./media'), fwd = (m.forward_origin && m.forward_origin.chat) || m.forward_from_chat;
    if (vd && m.chat.type === 'private' && fwd && M.chMatch(fwd) && core.isAdmin(id)) { const t = M.chAddV(vd, m.caption, m.forward_origin && m.forward_origin.message_id); return say(chat, t ? `🎬 «${M.vview(t).title}» — kanal videolariga qo'shildi.` : '❗ Video 20 MB dan katta — bot uni yuklay olmaydi'); } }
  const existed = require('./db').find(id), eligible = !existed || (!existed.gender && !existed.refBy);
  const u = user(id); if (!u.name || u.name.startsWith('Foydalanuvchi')) u.name = [m.from.first_name, m.from.last_name].filter(Boolean).join(' ') || u.name;
  core.setPremium(u, m.from.is_premium === true);   // Telegram maydonni faqat Premium bo'lganda yuboradi
  const rm = text.match(/^\/start\s+r(\d{5,15})$/);   // do'st havolasi: t.me/bot?start=r<ID>
  if (rm && core.refMark(id, rm[1], !!m.from.is_premium, eligible)) { const inv = require('./db').find(rm[1]); say(chat, `🤝 Sizni ${inv ? inv.name : "do'stingiz"} taklif qildi! O'ynash tugmasini bosing va profilingizni to'ldiring 👇`, playKb()); }
  if (m.chat.type !== 'private') return;
  if (core.isBanned(u) && !core.isAdmin(id)) return say(chat, '🚫 Siz bloklangansiz.');
  if (text === '/cancel') { state.delete(id); return say(chat, 'Bekor qilindi.'); }
  const st = state.get(id);
  if (st && !text.startsWith('/')) {
    const f = FORMS[st.form], qs = typeof f.q === 'function' ? f.q() : f.q; st.vals.push(text); st.step++;
    if (st.step < qs.length) return say(chat, qs[st.step]);
    state.delete(id); const r = f.run(id, st.vals); return say(chat, r.msg, kbFor(id));
  }
  if (text === '/creator') return core.isCreator(id) ? say(chat, '👑 Creator menyu', creatorKb) : core.isSuper(id) ? say(chat, '👑 Bosh CEO menyu', superKb) : say(chat, "Ruxsat yo'q.");
  if (text === '/admin') return core.isAdmin(id) ? say(chat, '👮 Admin menyu (' + core.role(id).toUpperCase() + ')', kbFor(id)) : say(chat, "Ruxsat yo'q.");
  if (m.from.language_code && u.tgLang !== m.from.language_code) { u.tgLang = String(m.from.language_code).slice(0, 8); require('./db').touch(); }
  const l = langOf(u, m.from.language_code), kb = playKb(l);
  const b = core.badges(id).map(x => x.t).join(' · ');
  const un = require('./dm').unreadTotal(id);
  const W = { uz: ["Spin the Bottle'ga xush kelibsiz", 'Mrbon', 'Ball', "O'qilmagan xabarlar", 'Tanlang 👇', 'Webapp manzili hali tayyor emas, biroz kuting...'],
    ru: ['Добро пожаловать в Spin the Bottle', 'Mrbon', 'Очки', 'Непрочитанные сообщения', 'Выберите 👇', 'Адрес webapp ещё не готов, подождите немного...'],
    en: ['Welcome to Spin the Bottle', 'Mrbon', 'Points', 'Unread messages', 'Choose 👇', "The webapp address isn't ready yet, please wait..."] }[l] || [];
  return say(chat, `🍾 ${W[0]}, ${m.from.first_name}!\n${b ? '🏷 ' + b + '\n' : ''}❤ ${W[1]}: ${u.hearts || 0}  ·  ⭐ ${W[2]}: ${u.score}${un ? `\n💬 ${W[3]}: ${un}` : ''}\n\n` + (kb ? W[4] : W[5]), kb);
}
async function onCallback(q) {
  const id = String(q.from.id), [k, v] = String(q.data || '').split(':');
  if (k === 'gw') return require('./sub').gwClaim(q, v);   // kanaldagi "Olish" tugmasi — hamma uchun
  const chat = q.message && q.message.chat.id;
  tg('answerCallbackQuery', { callback_query_id: q.id });
  if (!core.isAdmin(id)) return;
  if (k === 'b' && core.isCreator(id)) return backup(true);
  if (k === 'a') { const r = core.A[v](id); return say(chat, r.msg); }
  if (k === 'f') {
    if (CREATOR_ONLY.has(v) && !(core.isCreator(id) || (core.isSuper(id) && v !== 'refcfg' && v !== 'daily'))) return say(chat, 'Faqat creator uchun');
    state.set(id, { form: v, step: 0, vals: [] }); const qs = typeof FORMS[v].q === 'function' ? FORMS[v].q() : FORMS[v].q; return say(chat, qs[0] + '\n(bekor qilish: /cancel)');
  }
}
let BOTNAME = '';
async function fileLink(fid) { return getFileAny(fid); }
// Telegram profilidagi musiqalar (Bot API: getUserProfileAudios)
async function profileAudios(uid) { const r = await tg('getUserProfileAudios', { user_id: +uid, limit: 50 }); return r.ok ? { ok: true, list: (r.result && r.result.audios) || [] } : { ok: false, msg: r.description || 'xato' }; }
async function setMenu() {
  const u = webUrl(); if (!u.startsWith('https://')) return console.log('PUBLIC_URL / RENDER_EXTERNAL_URL yo\'q — menyu tugmasi o\'rnatilmadi');
  const r = await tg('setChatMenuButton', { menu_button: { type: 'web_app', text: "🍾 O'ynash", web_app: { url: u } } });
  console.log('Menu tugmasi:', r.ok ? 'o\'rnatildi → ' + u : r.description);
}
// Telegram Stars to'lovi
async function invoiceLink(uid, item, p) {
  const r = await tg('createInvoiceLink', { title: p.title, description: p.title + " — Spin the Bottle", payload: uid + '|' + item, currency: 'XTR', prices: [{ label: p.title, amount: p.stars }] });
  if (!r.ok) console.error('invoice:', r.description); return r.ok ? r.result : null;
}
async function onPre(q) { const [uid, item] = String(q.invoice_payload).split('|'); const ok = String(q.from.id) === uid && !!core.product(item); return tg('answerPreCheckoutQuery', { pre_checkout_query_id: q.id, ok, error_message: ok ? undefined : 'Mahsulot mavjud emas' }); }
// Zaxira: Render bepul diskida fayllar qayta ishga tushganda o'chadi — creatorga har 6 soatda to'liq zaxira (zip) yuboriladi:
// baza (narxlar, o'yinchilar, sozlamalar) + yuklangan rasmlar, ikonlar va stol fonlari
async function backup(manual, quiet) {
  if (!core.CREATOR) return;
  try {
    const BK = require('./backup'), sg = BK.sig(), B = BK.build(), d = new Date().toISOString().slice(0, 16).replace('T', ' '), fd = new FormData();
    fd.append('chat_id', core.CREATOR); if (quiet) fd.append('disable_notification', 'true');
    fd.append('caption', `💾 To'liq zaxira ${d}\nIchida: baza + ${B.n} ta rasm/ikon/fon` + (B.skipped ? `\n⚠️ ${B.skipped} ta katta fayl sig'madi` : '') + "\nTiklash: shu faylni «/restore» izohi bilan qayta yuboring");
    fd.append('document', new Blob([B.buf], { type: 'application/zip' }), `spinbot-zaxira-${d.slice(0, 10)}.zip`);
    const r = await (await fetch(API + 'sendDocument', { method: 'POST', body: fd })).json(); if (!r.ok && manual) say(core.CREATOR, 'Zaxira xato: ' + r.description);
    // oxirgi to'liq zaxira (rasmlar bilan) — server qayta ishga tushsa rasmlar shundan tiklanadi
    if (r.ok && r.result && r.result.document) { db.lastFull = { f: r.result.document.file_id, sig: sg, at: Date.now() }; D.touch(); }
  } catch (e) { console.error('backup:', e.message); if (manual) say(core.CREATOR, 'Zaxira xato: ' + e.message); }
}
// ===== Avto-saqlash / avto-tiklash =====
// Render bepul diskida baza har deploy/uyquda o'chadi. Shuning uchun baza creator chatidagi QADALGAN (pin) xabarda saqlanadi:
// har 10 daqiqada (o'zgargan bo'lsa) va server to'xtashidan oldin shu xabar jimgina yangilanadi (yangi xabar emas — tahrir).
// Server yangi diskda ishga tushsa — qadalgan nusxadan baza, oxirgi to'liq zaxiradan rasmlar avtomatik tiklanadi.
const AUTO_NAME = 'spinbot-auto.json.gz';
let autoId = 0, autoReady = false, autoHash = '', autoBusy = null, BOTID = 0, handUntil = 0;
// yangilanishda (Render) yangi server eskisi bilan bir oz birga ishlaydi: eski server to'xtashda oxirgi holatni saqlaydi —
// yangi server shu oyna davomida (HANDOVER_MIN, standart 4 daq) o'zi saqlamaydi va o'sha oxirgi saqlovni ham oladi
const HAND_MS = Math.max(0, +(process.env.HANDOVER_MIN ?? 4)) * 60000;
async function tgForm(method, fields, file) {
  const fd = new FormData(); for (const [k, v] of Object.entries(fields)) fd.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
  if (file) fd.append(file.field, new Blob([file.buf], { type: 'application/gzip' }), AUTO_NAME);
  try { return await (await fetch(API + method, { method: 'POST', body: fd })).json(); } catch (e) { return { ok: false, description: e.message }; }
}
async function tgDownload(file_id) {
  const f = await getFileAny(file_id); if (!f) throw new Error('fayl topilmadi (getFile)');
  const r = await fetch(f.url); if (!r.ok) throw new Error('HTTP ' + r.status);
  return Buffer.from(await r.arrayBuffer());
}
function autoSave(force) {
  if (!core.CREATOR || !autoReady) return Promise.resolve();
  if (!force && Date.now() < handUntil) return Promise.resolve();   // eski serverning oxirgi saqlovini kutyapmiz
  if (autoBusy) return autoBusy.then(() => autoSave(force));
  autoBusy = (async () => {
    try {
      const BK = require('./backup'), n = Object.keys(db.users).length; if (!n) return;
      const sg = BK.sig(); if (sg && sg !== ((db.lastFull || {}).sig || '')) await backup(false, true);   // yangi rasm/ikon/fon qo'shilgan — to'liq zaxira ham (jim)
      const g = await BK.dbGz(); if (g.hash === autoHash) return;
      const d = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const cap = `♻️ Avto-saqlash · ${d} UTC\n👥 ${n} o'yinchi\nServer qayta ishga tushsa, baza shu xabardan o'zi tiklanadi. Bu xabarni o'chirmang va pindan olmang.`;
      let ok = false;
      if (autoId) {   // avto-nusxa eng yangi qadalgan xabar bo'lib qolishi shart (aks holda qayta ishga tushganda topilmaydi)
        const c = await tg('getChat', { chat_id: core.CREATOR }), pm = c.ok && c.result && c.result.pinned_message;
        if (c.ok && c.result && typeof c.result === 'object' && (!pm || pm.message_id !== autoId)) { const old = autoId; autoId = 0; tg('unpinChatMessage', { chat_id: core.CREATOR, message_id: old }).catch(() => {}); }
      }
      if (autoId) { const r = await tgForm('editMessageMedia', { chat_id: core.CREATOR, message_id: autoId, media: { type: 'document', media: 'attach://f', caption: cap } }, { field: 'f', buf: g.buf }); ok = r.ok; if (!ok) { console.error('autosave edit:', r.description); autoId = 0; } }
      if (!ok) {
        const r = await tgForm('sendDocument', { chat_id: core.CREATOR, caption: cap, disable_notification: true }, { field: 'document', buf: g.buf });
        if (r.ok) { autoId = r.result.message_id; ok = true; await tg('pinChatMessage', { chat_id: core.CREATOR, message_id: autoId, disable_notification: true }); }
        else console.error('autosave:', r.description);
      }
      if (ok) autoHash = g.hash;
    } catch (e) { console.error('autosave:', e.message); }
  })().finally(() => { autoBusy = null; });
  return autoBusy;
}
async function autoBoot() {
  const BK = require('./backup');
  for (let i = 0; i < 4; i++) {
    try {
      const c = await tg('getChat', { chat_id: core.CREATOR });
      if (!c.ok) { if (/not found|blocked|deactivated/i.test(c.description || '')) break; throw new Error(c.description); }
      const pm = c.result && c.result.pinned_message, doc = pm && pm.document;
      if (!doc || doc.file_name !== AUTO_NAME || (pm.from && BOTID && pm.from.id !== BOTID)) break;   // avto-nusxa hali yo'q
      autoId = pm.message_id;
      if (!D.fresh) break;   // disk saqlangan (o'sha server) — tiklash shart emas
      const r = BK.restore(await tgDownload(doc.file_id), AUTO_NAME, { merge: true }); let files = 0;
      const lf = db.lastFull;
      if (lf && lf.f && !BK.sig()) { try { files = BK.restore(await tgDownload(lf.f), 'full.zip', { filesOnly: true }).files; } catch (e) { console.error('autoboot files:', e.message); } }
      console.log(`♻️ Avto-tiklandi: ${r.users} o'yinchi, ${files} fayl`);
      handoverWatch(doc.file_unique_id);
      tg('sendMessage', { chat_id: core.CREATOR, text: `♻️ Server qayta ishga tushdi — baza avtomatik tiklandi: ${r.users} o'yinchi` + (files ? `, ${files} ta rasm/ikon/fon` : '') + '.', disable_notification: true });
      break;
    } catch (e) {
      console.error('autoboot:', e.message);
      if (!D.fresh) break;   // disk joyida — kutish shart emas
      // tiklab bo'lmadi (tarmoq): qadalgan nusxa ustiga bo'sh baza yozilmasin — 2 daqiqadan keyin yana urinamiz
      if (i === 3) { setTimeout(autoBoot, 120000).unref(); return; }
      await new Promise(s => setTimeout(s, 4000 * (i + 1)));
    }
  }
  await migrateOld();
  autoReady = true;
}
// yangilanish oynasi: eski server to'xtayotganda saqlagan eng oxirgi holatni ham olamiz
function handoverWatch(fid) {
  if (!HAND_MS) return; handUntil = Date.now() + HAND_MS; const BK = require('./backup');
  const poll = async () => {
    if (Date.now() > handUntil) { handUntil = 0; return autoSave(); }
    try {
      const c = await tg('getChat', { chat_id: core.CREATOR }), pm = c.ok && c.result && c.result.pinned_message, d = pm && pm.document;
      if (d && d.file_name === AUTO_NAME && d.file_unique_id !== fid && !(pm.from && BOTID && pm.from.id !== BOTID)) {
        fid = d.file_unique_id; autoId = pm.message_id;
        const r = BK.restore(await tgDownload(d.file_id), AUTO_NAME, { merge: true }); D.touch(); autoHash = '';
        console.log(`♻️ Eski serverning oxirgi saqlovi olindi: ${r.users} o'yinchi`);
        tg('sendMessage', { chat_id: core.CREATOR, text: `♻️ Yangilanish: eski serverning eng oxirgi saqlovi ham olindi — ${r.users} o'yinchi.`, disable_notification: true });
      }
    } catch (e) { console.error('handover:', e.message); }
    setTimeout(poll, 10000).unref();
  };
  setTimeout(poll, 10000).unref();
}
// eski bot chatidagi qadalgan avto-nusxani (va oxirgi to'liq zaxiradagi rasmlarni) bir marta ko'chirish
async function migrateOld() {
  const done = (db.migFrom = db.migFrom || []);
  for (const tok of OLD_TOKENS) {
    const oid = tok.split(':')[0]; if (done.includes(oid)) continue;
    try {
      const c = await tgAs(tok, 'getChat', { chat_id: core.CREATOR }); if (!c.ok) { console.error('migrate:', oid, c.description); continue; }
      const pm = c.result && c.result.pinned_message, doc = pm && pm.document;
      if (!doc || doc.file_name !== AUTO_NAME) { console.error('migrate:', oid, 'eski botda avto-nusxa topilmadi'); continue; }
      const f = await tgAs(tok, 'getFile', { file_id: doc.file_id }); if (!f.ok) throw new Error(f.description);
      const buf = Buffer.from(await (await fetch(fileUrl(tok, f.result.file_path))).arrayBuffer());
      const BK = require('./backup'), r = BK.restore(buf, AUTO_NAME, { merge: true }); let files = 0;
      const lf = db.lastFull; if (lf && lf.f) { try { files = BK.restore(await tgDownload(lf.f), 'full.zip', { filesOnly: true }).files; } catch (e) { console.error('migrate files:', e.message); } }
      (db.migFrom = db.migFrom || []).push(oid); db.lastFull = null; D.touch(); autoHash = ''; setTimeout(autoSave, 4000); rescanIfNewBot(8000);   // yangi bot chatida ham darhol avto-nusxa
      console.log(`♻️ Eski botdan (${oid}) ko'chirildi: ${r.users} o'yinchi, ${files} fayl`);
      tg('sendMessage', { chat_id: core.CREATOR, text: `♻️ Eski botdagi baza ko'chirildi: ${r.users} o'yinchi` + (files ? `, ${files} ta rasm/ikon/fon` : '') + '. Endi zaxira shu botda saqlanadi.' });
    } catch (e) { console.error('migrate:', oid, e.message); }
  }
}
// kanal tarixini o'qish: hali o'qilmagan bo'lsa yoki boshqa (eski) bot o'qigan bo'lsa — eski botning file_id lari bu botda ishlamaydi
function rescanIfNewBot(ms) { setTimeout(() => { const d = require('./media').mch(); if (!d.scanned || (BOTID && d.scanBot !== BOTID)) scanChannel(); }, ms).unref(); }
async function restore(m) {
  if (!core.isCreator(m.from.id)) return say(m.chat.id, 'Faqat creator');
  try {
    if ((m.document.file_size || 0) > 20 * 1024 * 1024) throw new Error('fayl 20 MB dan katta');
    const buf = await tgDownload(m.document.file_id);
    // merge: zaxirada yo'q (keyin qo'shilgan) o'yinchilar saqlanib qoladi; eski botning to'liq zaxirasi endi yuklanmasligi mumkin — yangisini shu bot yaratadi
    const r = require('./backup').restore(buf, m.document.file_name, { merge: true }); db.lastFull = null; D.touch(); autoReady = true; autoHash = ''; setTimeout(autoSave, 3000);
    rescanIfNewBot(5000);
    const isAuto = /\.json(\.gz)?$/i.test(m.document.file_name || '');
    return say(m.chat.id, `✅ Tiklandi: ${r.users} foydalanuvchi` + (r.files ? `, ${r.files} ta rasm/ikon/fon` : '') + '. Narxlar va sozlamalar ham qaytdi.'
      + (isAuto && !r.files ? '\n🖼 Rasmlar (sovg\'a/butilka rasmlari, ikonlar, fonlar) uchun «spinbot-zaxira-….zip» faylini ham yuboring, keyin yana shu avto-nusxani.' : ''));
  } catch (e) { return say(m.chat.id, '❗ Tiklab bo\'lmadi: ' + e.message); }
}
function onChannel(p) {   // musiqa kanaliga yangi post: musiqa — musiqa «Kanal»iga, video — video «Kanal»iga
  const M = require('./media'); if (!M.chMatch(p.chat)) return Promise.resolve();
  const au = p.audio || (p.document && /^audio\//.test(p.document.mime_type || '') ? p.document : null), vd = p.video || (p.document && /^video\//.test(p.document.mime_type || '') ? p.document : null);
  if (au && (au.file_size || 0) <= 20 * 1024 * 1024) M.chAdd(au, p.message_id); else if (vd) M.chAddV(vd, p.caption, p.message_id);
  else { const d = M.mch(); d.maxId = Math.max(d.maxId || 0, p.message_id || 0); }
  return Promise.resolve();
}
// Kanal tarixi: Bot API eski postlarni o'qiy olmaydi — har postni creator chatiga jimgina forward qilib o'qiymiz va darhol o'chiramiz.
// Natija: kanal tepasidagi (eski) musiqa va videolar ham ro'yxatga tushadi. Bir marta o'zi ishlaydi, keyin paneldan qayta ishga tushirish mumkin.
let scanning = null;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function scanChannel() {
  if (scanning) return { ok: false, msg: '⏳ Kanal hozir tekshirilmoqda' };
  if (!core.CREATOR) return { ok: false, msg: 'CREATOR_ID sozlanmagan' };
  const M = require('./media'), d = M.mch(), MAXB = 20 * 1024 * 1024;
  scanning = (async () => {
    let id = 1, miss = 0, a = 0, v = 0, err = '', junk = []; const top = d.maxId || 0;
    const flush = async () => { while (junk.length) { const ids = junk.splice(0, 100); const r = await tg('deleteMessages', { chat_id: core.CREATOR, message_ids: ids }); if (!r.ok) for (const x of ids) await tg('deleteMessage', { chat_id: core.CREATOR, message_id: x }); } };
    while ((miss < 60 || id <= top) && id < 200000) {
      const r = await tg('forwardMessage', { chat_id: core.CREATOR, from_chat_id: d.ch, message_id: id, disable_notification: true });
      if (r.ok) {
        miss = 0; const m = r.result; junk.push(m.message_id);
        const au = m.audio || (m.document && /^audio\//.test(m.document.mime_type || '') ? m.document : null), vd = m.video || (m.document && /^video\//.test(m.document.mime_type || '') ? m.document : null);
        if (au && (au.file_size || 0) <= MAXB) { M.chAdd(au, id); a++; } else if (vd && M.chAddV(vd, m.caption, id)) v++;
        if (junk.length >= 40) await flush();
      } else if (r.error_code === 429) { await sleep(((r.parameters && r.parameters.retry_after) || 3) * 1000 + 300); continue; }
      else if (/chat not found|not enough rights|CHAT_ADMIN_REQUIRED|protected|can't be forwarded|bot was blocked/i.test(r.description || '') && id > 3 && !a && !v) { err = r.description; break; }
      else miss++;
      id++; await sleep(90);
    }
    await flush(); M.sortCh(); d.scanned = Date.now(); d.scanBot = BOTID; D.touch();
    say(core.CREATOR, err ? `❗ Kanalni o'qib bo'lmadi: ${err}\nBot ${d.ch} kanalida admin bo'lishi kerak.` : `✅ ${d.ch} kanali tekshirildi: ${a} ta musiqa va ${v} ta video topildi.\nJami: ${d.list.length} musiqa, ${d.vlist.length} video.`);
  })().catch(e => console.error('scan:', e.message)).finally(() => { scanning = null; });
  return { ok: true, msg: '⏳ Kanal tarixi o\'qilmoqda — tugagach botda xabar keladi (bir necha daqiqa)' };
}
// bitta kanal postini o'yindagi «Kanal» bo'limiga qo'shish (masalan, musiqa boti joylagan musiqa) — forward → o'qish → o'chirish
async function importPost(mid) {
  if (!core.CREATOR || !mid) return false; const M = require('./media'), d = M.mch();
  for (let i = 0; i < 3; i++) {
    const r = await tg('forwardMessage', { chat_id: core.CREATOR, from_chat_id: d.ch, message_id: mid, disable_notification: true });
    if (r.ok) {
      const m = r.result, au = m.audio || (m.document && /^audio\//.test(m.document.mime_type || '') ? m.document : null), vd = m.video || (m.document && /^video\//.test(m.document.mime_type || '') ? m.document : null);
      let ok = false; if (au && (au.file_size || 0) <= 20 * 1024 * 1024) { M.chAdd(au, mid); M.sortCh(); ok = true; } else if (vd && M.chAddV(vd, m.caption, mid)) { M.sortCh(); ok = true; }
      await tg('deleteMessage', { chat_id: core.CREATOR, message_id: m.message_id }); return ok;
    }
    if (r.error_code === 429) { await sleep(((r.parameters && r.parameters.retry_after) || 3) * 1000 + 300); continue; }
    return false;
  }
  return false;
}
function handleUpdate(up) {
  (up.channel_post ? onChannel(up.channel_post) : up.message ? onMessage(up.message) : up.callback_query ? onCallback(up.callback_query) : up.pre_checkout_query ? onPre(up.pre_checkout_query) : Promise.resolve()).catch(e => console.error('bot:', e.message));
}
const ALLOWED = ['message', 'callback_query', 'pre_checkout_query', 'channel_post'];
async function start() {
  const me = await tg('getMe'); if (!me.ok) return console.error('BOT_TOKEN xato:', me.description);
  console.log('Bot: @' + me.result.username); BOTNAME = me.result.username; BOTID = me.result.id;
  if (core.CREATOR) { await autoBoot(); D.exitHooks.push(() => autoSave(true)); rescanIfNewBot(45000); setInterval(autoSave, 10 * 60 * 1000).unref(); setTimeout(autoSave, 60 * 1000).unref(); }
  await setMenu();
  tg('setMyCommands', { commands: [{ command: 'start', description: "O'yinni boshlash" }, { command: 'admin', description: 'Admin menyu' }, { command: 'creator', description: 'Creator menyu' }] });
  setInterval(backup, 6 * 3600 * 1000).unref();
  const u = webUrl();
  if (u.startsWith('https://') && process.env.USE_POLLING !== '1') {   // Render: webhook
    const r = await tg('setWebhook', { url: u + '/tg/' + WH, secret_token: WH, allowed_updates: ALLOWED, drop_pending_updates: false });
    return console.log('Webhook:', r.ok ? 'o\'rnatildi → ' + u + '/tg/…' : r.description);
  }
  await tg('deleteWebhook'); console.log('Long polling rejimi');
  let off = 0;
  for (;;) {
    const r = await tg('getUpdates', { offset: off, timeout: 30, allowed_updates: ALLOWED });
    if (!r.ok) { await new Promise(s => setTimeout(s, 3000)); continue; }
    for (const up of r.result) { off = up.update_id + 1; handleUpdate(up); }
  }
}
const tell = (uid, text) => say(uid, text, playKb());
// creator uchun: o'yinchiga Telegram'ning o'zida shaxsiy yozish — "yozish" tugmasi (maxfiylik sozlamasi to'sib qo'ysa — ism-havola, u ham bo'lmasa — ID)
async function chatLink(to, u) {
  const uid = Number(u.id), name = String(u.name || u.username || u.id).slice(0, 60), un = u.username ? '\n@' + u.username : '';
  const head = '💬 ', txt = `${head}${name} — Telegram'da yozish uchun bosing${un}\nID: ${u.id}`;
  let r = await tg('sendMessage', { chat_id: to, text: txt, reply_markup: { inline_keyboard: [[{ text: '✉️ Shaxsiy chatga o\'tish', url: 'tg://user?id=' + uid }]] } });
  if (!r.ok) r = await tg('sendMessage', { chat_id: to, text: txt, entities: [{ type: 'text_mention', offset: head.length, length: name.length, user: { id: uid, is_bot: false, first_name: name } }] });
  if (!r.ok) r = await tg('sendMessage', { chat_id: to, text: txt + "\n\n⚠️ Foydalanuvchining maxfiylik sozlamasi havolani yopgan" });
  return r.ok ? { ok: true, bot: BOTNAME || '' } : { ok: false, msg: 'Bot xabar yubora olmadi: ' + (r.description || '') };
}
module.exports = { importPost, scanChannel, dmNotify, tell, chatLink, start, broadcast, invoiceLink, handleUpdate, WH, backup, fileLink, profileAudios, botName: () => BOTNAME };
