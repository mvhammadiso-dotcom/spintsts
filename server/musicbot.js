// 🎵 Musiqa boti (Spin bilan bitta jarayonda ishlaydi; o'z tokeni: MUSIC_BOT_TOKEN).
// Kim yuborsa ham kanalga tushadi. Video — o'zgarishsiz (copyMessage). Musiqa: artist — sozlangan nom, rasm — sozlangan rasm, fayl nomi — musiqa nomi bilan bir xil («Nomi.mp3»)
// qilib o'zgartiriladi va kanalga joylanadi. Artist / rasm / kanal / izohni faqat egasi (CREATOR_ID) botning o'zidan qo'yadi.
// MP3 fayllarning ichidagi ID3 teglari ham yangilanadi (yuklab olinganda ham yangi artist, nom va rasm ko'rinadi).
const crypto = require('crypto');
const D = require('./db'), core = require('./core');
const TOKEN = () => process.env.MUSIC_BOT_TOKEN || '';
const API = () => (process.env.TG_API || 'https://api.telegram.org');
const WH = crypto.createHash('sha256').update('music:' + String(process.env.MUSIC_BOT_TOKEN || '')).digest('hex').slice(0, 32);
const MAXDL = 20 * 1024 * 1024;   // Bot API faqat 20 MB gacha faylni yuklab berishga ruxsat beradi
const sleep = ms => new Promise(r => setTimeout(r, ms));
let BOTNAME = '';

async function tg(method, p = {}) {
  try { const r = await fetch(`${API()}/bot${TOKEN()}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) }); return await r.json(); }
  catch (e) { return { ok: false, description: e.message }; }
}
async function tgForm(method, fields, files) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) if (v !== undefined && v !== null && v !== '') fd.append(k, String(v));
  for (const [k, f] of Object.entries(files)) if (f) fd.append(k, new Blob([f.buf], { type: f.type }), f.name);
  try { const r = await fetch(`${API()}/bot${TOKEN()}/${method}`, { method: 'POST', body: fd }); return await r.json(); }
  catch (e) { return { ok: false, description: e.message }; }
}
async function download(file_id) {
  const r = await tg('getFile', { file_id }); if (!r.ok || !r.result.file_path) return null;
  const res = await fetch(`${API()}/file/bot${TOKEN()}/${r.result.file_path}`); if (!res.ok) return null;
  return Buffer.from(await res.arrayBuffer());
}
const say = (chat, text, extra = {}) => tg('sendMessage', Object.assign({ chat_id: chat, text, disable_web_page_preview: true }, extra));

// ---------- sozlamalar (db.mbot) ----------
const cfg = () => { const c = D.db.mbot || (D.db.mbot = {}); c.posted = c.posted || {}; c.n = c.n || 0; return c; };
const channel = () => cfg().ch || process.env.MUSIC_POST_CHANNEL || require('./media').mch().ch;
const isOwner = uid => core.isCreator(uid);
const chLink = (ch, mid) => /^@/.test(ch) ? `https://t.me/${ch.slice(1)}/${mid}` : '';

// ---------- ID3v2.3 (MP3) ----------
function stripId3(buf) {
  let b = buf;
  while (b.length > 10 && b.toString('latin1', 0, 3) === 'ID3') {
    const sz = ((b[6] & 0x7f) << 21) | ((b[7] & 0x7f) << 14) | ((b[8] & 0x7f) << 7) | (b[9] & 0x7f);
    b = b.subarray(10 + sz + ((b[5] & 0x10) ? 10 : 0));
  }
  if (b.length > 128 && b.toString('latin1', b.length - 128, b.length - 125) === 'TAG') b = b.subarray(0, b.length - 128);   // eski ID3v1
  return b;
}
const frame = (id, body) => { const h = Buffer.alloc(10); h.write(id, 0, 'latin1'); h.writeUInt32BE(body.length, 4); return Buffer.concat([h, body]); };
const textFrame = (id, s) => frame(id, Buffer.concat([Buffer.from([1, 0xff, 0xfe]), Buffer.from(String(s), 'utf16le'), Buffer.from([0, 0])]));
const apic = jpeg => frame('APIC', Buffer.concat([Buffer.from([0]), Buffer.from('image/jpeg\0', 'latin1'), Buffer.from([3, 0]), jpeg]));
function retag(buf, { title, artist, cover }) {
  const audio = stripId3(buf);
  const frames = Buffer.concat([textFrame('TIT2', title), textFrame('TPE1', artist), cover ? apic(cover) : Buffer.alloc(0)]);
  const size = frames.length + 512, ss = Buffer.from([(size >> 21) & 0x7f, (size >> 14) & 0x7f, (size >> 7) & 0x7f, size & 0x7f]);
  return Buffer.concat([Buffer.from('ID3', 'latin1'), Buffer.from([3, 0, 0]), ss, frames, Buffer.alloc(512), audio]);
}
const isMp3 = (name, mime) => /\.mp3$/i.test(name || '') || /audio\/(mpeg|mp3)/i.test(mime || '');

// ---------- rasm (egasi botga rasm yuboradi) ----------
const covers = { m: null, x: null, key: '' };   // xotirada: m — 320px (Telegram muqova), x — kattaroq (MP3 ichiga)
async function coverBufs() {
  const c = cfg(); if (!c.cov) return null;
  if (covers.key !== c.cov.m + c.cov.x) { covers.m = await download(c.cov.m); covers.x = c.cov.x ? await download(c.cov.x) : covers.m; covers.key = c.cov.m + c.cov.x; }
  return covers.m ? covers : null;
}
function pickSizes(photo) {   // Telegram rasm o'lchamlari (hammasi JPEG): 320 gacha — muqova, 1000 gacha — MP3 ichiga
  const s = [...photo].sort((a, b) => a.width * a.height - b.width * b.height), side = p => Math.max(p.width, p.height);
  const m = s.filter(p => side(p) <= 320).pop() || s[0], x = s.filter(p => side(p) <= 1000).pop() || m;
  return { m: m.file_id, x: x.file_id };
}

// ---------- navbat: musiqalar birma-bir ----------
const queue = []; let running = false; const rate = new Map();
function enqueue(job) { queue.push(job); if (!running) run(); return queue.length; }
async function run() {
  running = true;
  while (queue.length) { const j = queue.shift(); try { await (j.video ? postVideo(j) : post(j)); } catch (e) { console.error('musicbot:', e.message); say(j.chat, '❗ Xatolik: ' + e.message); } await sleep(1200); }
  running = false;
}
async function post(j) {
  const c = cfg(), ch = channel(), a = j.audio;
  if (!c.artist || !c.cov) return say(j.chat, '⚙️ Bot hali sozlanmagan — egasi artist va rasmni qo\'yishi kerak.');
  if (c.posted[a.file_unique_id]) return say(j.chat, '✅ Bu musiqa kanalda allaqachon bor.' + (c.posted[a.file_unique_id].l ? '\n' + c.posted[a.file_unique_id].l : ''));
  if ((a.file_size || 0) > MAXDL) return say(j.chat, '❗ Fayl 20 MB dan katta — Telegram botlarga bunday faylni yuklab olishga ruxsat bermaydi. Kichikroq (masalan 128–192 kbps) faylni yuboring.');
  // nomi — musiqaning o'z nomi (title); fayl nomi shu nomga o'zgartiriladi: «Nomi.mp3». Nomi bo'lmasa — fayl nomidan olinadi
  const orig = String(a.file_name || '').trim(), ext = (/\.([A-Za-z0-9]{2,5})$/.exec(orig) || [, /mp4|m4a|aac/.test(a.mime_type || '') ? 'm4a' : /ogg|opus/.test(a.mime_type || '') ? 'ogg' : 'mp3'])[1].toLowerCase();
  const title = (String(a.title || '').trim() || orig.replace(/\.[A-Za-z0-9]{2,5}$/, '').trim() || 'Musiqa').slice(0, 200);
  const name = (title.replace(/[\\/:*?"<>|\x00-\x1f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'Musiqa') + '.' + ext;
  const cv = await coverBufs(); if (!cv) return say(j.chat, '❗ Rasmni yuklab bo\'lmadi — egasi rasmni qaytadan yuborsin.');
  let buf = await download(a.file_id); if (!buf) return say(j.chat, '❗ Faylni yuklab bo\'lmadi, qaytadan yuboring.');
  if (isMp3(name, a.mime_type)) buf = retag(buf, { title, artist: c.artist, cover: cv.x });
  const fields = { chat_id: ch, performer: c.artist, title, duration: a.duration || '', caption: c.cap || '' };
  const files = { audio: { buf, type: a.mime_type || 'audio/mpeg', name }, thumbnail: { buf: cv.m, type: 'image/jpeg', name: 'cover.jpg' } };
  let r;
  for (let i = 0; i < 4; i++) { r = await tgForm('sendAudio', fields, files); if (r.ok || r.error_code !== 429) break; await sleep(((r.parameters && r.parameters.retry_after) || 3) * 1000 + 300); }
  if (!r.ok) {
    const d = r.description || '';
    if (/chat not found|not enough rights|CHAT_WRITE_FORBIDDEN|need administrator|not a member|have no rights/i.test(d)) { say(j.chat, '❗ Kanalga yuborib bo\'lmadi.'); if (!isOwner(j.from)) say(core.CREATOR, `❗ ${ch} kanaliga yuborib bo'lmadi: ${d}\nMusiqa botini kanalga admin qiling («Post yuborish» huquqi bilan).`); else say(j.chat, `Sabab: ${d}\nBotni ${ch} kanaliga admin qiling («Post yuborish» huquqi bilan).`); }
    else say(j.chat, '❗ Yuborilmadi: ' + d);
    return;
  }
  const mid = r.result.message_id, l = chLink(ch, mid);
  c.posted[a.file_unique_id] = { t: Date.now(), l, by: String(j.from) }; c.n++;
  const keys = Object.keys(c.posted); if (keys.length > 5000) for (const k of keys.slice(0, keys.length - 5000)) delete c.posted[k];
  D.touch();
  say(j.chat, `✅ Kanalga joylandi: ${c.artist} — ${title}${l ? '\n' + l : ''}`);
  // Spin o'yinining musiqa kanali shu bo'lsa — o'yindagi «Kanal» bo'limiga darhol qo'shiladi
  try { const M = require('./media'); if (process.env.BOT_TOKEN && (M.chMatch(r.result.chat) || (/^@/.test(ch) ? M.chMatch({ username: ch.slice(1) }) : M.chMatch({ id: ch })))) require('./bot').importPost(mid); } catch (e) {}
}

// video: hech narsa o'zgartirilmaydi — o'zi qanday bo'lsa, kanalga shunday (copyMessage: «forward qilingan» yozuvisiz)
async function postVideo(j) {
  const c = cfg(), ch = channel(), v = j.video;
  if (c.posted[v.file_unique_id]) return say(j.chat, '✅ Bu video kanalda allaqachon bor.' + (c.posted[v.file_unique_id].l ? '\n' + c.posted[v.file_unique_id].l : ''));
  let r;
  for (let i = 0; i < 4; i++) { r = await tg('copyMessage', { chat_id: ch, from_chat_id: j.chat, message_id: j.mid }); if (r.ok || r.error_code !== 429) break; await sleep(((r.parameters && r.parameters.retry_after) || 3) * 1000 + 300); }
  if (!r.ok) { const d = r.description || ''; say(j.chat, '❗ Kanalga yuborib bo\'lmadi.' + (isOwner(j.from) ? `\nSabab: ${d}\nBotni ${ch} kanaliga admin qiling («Post yuborish» huquqi bilan).` : '')); if (!isOwner(j.from)) say(core.CREATOR, `❗ ${ch} kanaliga video yuborib bo'lmadi: ${d}`); return; }
  const mid = r.result.message_id, l = chLink(ch, mid);
  c.posted[v.file_unique_id] = { t: Date.now(), l, by: String(j.from), v: 1 }; c.n++; D.touch();
  say(j.chat, `✅ Video kanalga joylandi${l ? '\n' + l : ''}`);
  try { const M = require('./media'); if (process.env.BOT_TOKEN && (/^@/.test(ch) ? M.chMatch({ username: ch.slice(1) }) : M.chMatch({ id: ch }))) require('./bot').importPost(mid); } catch (e) {}
}

// ---------- xabarlar ----------
const HELP = c => `🎵 Musiqa yoki 🎬 video yuboring — bot kanalga joylaydi.
Musiqa:
• artist: ${c.artist ? '«' + c.artist + '»' : '— (qo\'yilmagan)'}
• rasm: ${c.cov ? '✅ qo\'yilgan' : '— (qo\'yilmagan)'}
• fayl nomi: musiqa nomi bilan bir xil
• kanal: ${channel()}
Video — o'zgarishsiz, o'zi qanday bo'lsa shunday.`;
const OWNER_HELP = c => HELP(c) + `
• izoh: ${c.cap ? '«' + c.cap + '»' : '—'}
• jami joylangan: ${c.n || 0}

Sozlash (faqat siz):
/artist Nomi — artist nomi
/rasm — keyin rasm yuboring (yoki shunchaki rasm yuboring)
/kanal @kanal — qaysi kanalga
/izoh matn — post ostidagi yozuv (o'chirish: /izoh -)
/sozlama — hozirgi sozlamalar`;
let waitCover = false;
async function onMessage(m) {
  const uid = String(m.from && m.from.id || ''), chat = m.chat.id, own = isOwner(uid), c = cfg();
  if (m.chat.type !== 'private') return;
  const text = String(m.text || '').trim();
  const au = m.audio || (m.document && (/^audio\//.test(m.document.mime_type || '') || /\.(mp3|m4a|aac|ogg|oga|flac|wav|opus)$/i.test(m.document.file_name || '')) ? m.document : null);
  if (au) {
    if (!own) { const now = Date.now(), h = (rate.get(uid) || []).filter(t => now - t < 3600e3); if (h.length >= 30) return say(chat, '⏳ Bir soatda ko\'pi bilan 30 ta musiqa. Keyinroq yuboring.'); h.push(now); rate.set(uid, h); }
    const pos = enqueue({ audio: au, chat, from: uid });
    if (pos > 1) say(chat, `⏳ Navbatda: ${pos}`);
    return;
  }
  const vd = m.video || (m.document && (/^video\//.test(m.document.mime_type || '') || /\.(mp4|mov|mkv|webm|avi|m4v)$/i.test(m.document.file_name || '')) ? m.document : null);
  if (vd) {
    if (!own) { const now = Date.now(), h = (rate.get(uid) || []).filter(t => now - t < 3600e3); if (h.length >= 30) return say(chat, '⏳ Bir soatda ko\'pi bilan 30 ta fayl. Keyinroq yuboring.'); h.push(now); rate.set(uid, h); }
    const pos = enqueue({ video: vd, chat, from: uid, mid: m.message_id }); if (pos > 1) say(chat, `⏳ Navbatda: ${pos}`);
    return;
  }
  if (m.photo && own) {
    const s = pickSizes(m.photo); c.cov = s; D.touch(); covers.key = ''; waitCover = false;
    return say(chat, '🖼 Rasm saqlandi — endi barcha musiqalar shu rasm bilan joylanadi.');
  }
  if (m.photo) return say(chat, '🎵 Menga musiqa yoki video yuboring.');
  const [cmd0, ...rest] = text.split(/\s+/); const cmd = (cmd0 || '').toLowerCase().replace(/@\w+$/, ''), arg = text.slice((cmd0 || '').length).trim();
  if (own) {
    if (cmd === '/artist') { if (!arg) return say(chat, 'Misol: /artist MrList'); c.artist = arg.slice(0, 64); D.touch(); return say(chat, `✅ Artist: «${c.artist}»`); }
    if (cmd === '/rasm') { waitCover = true; return say(chat, '🖼 Endi rasm yuboring (kvadrat rasm yaxshi chiqadi).'); }
    if (cmd === '/kanal') {
      const ch = arg.replace(/^https?:\/\/t\.me\//, '@'); if (!/^@[A-Za-z0-9_]{4,32}$/.test(ch) && !/^-100\d{5,15}$/.test(ch)) return say(chat, 'Misol: /kanal @mrlistm');
      c.ch = ch; D.touch(); const t = await tg('getChat', { chat_id: ch });
      return say(chat, `✅ Kanal: ${ch}` + (t.ok ? '' : '\n⚠️ Bot bu kanalni ko\'rmayapti — botni kanalga admin qiling («Post yuborish» huquqi bilan).'));
    }
    if (cmd === '/izoh') { c.cap = arg === '-' ? '' : arg.slice(0, 900); D.touch(); return say(chat, c.cap ? `✅ Izoh: «${c.cap}»` : '✅ Izoh o\'chirildi'); }
    if (cmd === '/start' || cmd === '/sozlama' || cmd === '/help') return say(chat, OWNER_HELP(c));
    if (waitCover) return say(chat, '🖼 Rasm yuboring (fayl emas, oddiy rasm sifatida).');
    return say(chat, OWNER_HELP(c));
  }
  return say(chat, HELP(c));
}
function handleUpdate(up) { if (up.message) onMessage(up.message).catch(e => console.error('musicbot:', e.message)); }

async function start() {
  if (!TOKEN()) return;
  if (TOKEN() === process.env.BOT_TOKEN) return console.error('MUSIC_BOT_TOKEN Spin botining tokeni bilan bir xil bo\'lmasligi kerak');
  const me = await tg('getMe'); if (!me.ok) return console.error('MUSIC_BOT_TOKEN xato:', me.description);
  BOTNAME = me.result.username; console.log('Musiqa boti: @' + BOTNAME);
  tg('setMyCommands', { commands: [{ command: 'start', description: 'Yordam va sozlamalar' }] });
  if (core.CREATOR) tg('setMyCommands', { scope: { type: 'chat', chat_id: +core.CREATOR }, commands: [
    { command: 'sozlama', description: 'Hozirgi sozlamalar' }, { command: 'artist', description: 'Artist nomi' }, { command: 'rasm', description: 'Musiqa rasmi' },
    { command: 'kanal', description: 'Qaysi kanalga' }, { command: 'izoh', description: 'Post ostidagi yozuv' }] });
  const u = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');
  if (u.startsWith('https://') && process.env.USE_POLLING !== '1') {   // Render: webhook (uxlab qolgan serverni ham uyg'otadi)
    const r = await tg('setWebhook', { url: u + '/tg2/' + WH, secret_token: WH, allowed_updates: ['message'], drop_pending_updates: false });
    return console.log('Musiqa boti webhook:', r.ok ? 'o\'rnatildi' : r.description);
  }
  await tg('deleteWebhook'); let off = 0;
  for (;;) {
    const r = await tg('getUpdates', { offset: off, timeout: 30, allowed_updates: ['message'] });
    if (!r.ok) { await sleep(3000); continue; }
    for (const up of r.result) { off = up.update_id + 1; handleUpdate(up); }
  }
}
module.exports = { start, handleUpdate, WH, retag, stripId3, botName: () => BOTNAME };
