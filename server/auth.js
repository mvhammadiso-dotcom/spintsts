const crypto = require('crypto');
const { user, touch, find } = require('./db');
const TOKEN = process.env.BOT_TOKEN || '';
const DEV = process.env.DEV_MODE === '1';
function verify(initData) {
  try {
    { const m = DEV && /^dev:(\d+)(:p)?$/.exec(initData); if (m) return Object.assign({ id: m[1], first_name: 'Dev' + m[1], _dev: 1 }, m[2] ? { is_premium: true, _devp: 1 } : {}); }   // dev:<id>[:p] — :p = Telegram Premium
    const p = new URLSearchParams(initData); const hash = p.get('hash'); if (!hash) return null; p.delete('hash');
    const str = [...p.entries()].sort(([a], [b]) => a < b ? -1 : 1).map(([k, v]) => k + '=' + v).join('\n');
    // hozirgi bot yoki eski bot(lar) (OLD_BOT_TOKEN) orqali ochilgan o'yin — ikkalasi ham kiradi (bot almashtirilganda hech kim chiqib qolmaydi)
    const ok = [TOKEN, ...String(process.env.OLD_BOT_TOKEN || '').split(',').map(x => x.trim()).filter(Boolean)].some(tok => {
      const secret = crypto.createHmac('sha256', 'WebAppData').update(tok).digest();
      return crypto.createHmac('sha256', secret).update(str).digest('hex') === hash;
    });
    if (!ok) return null;
    if (Date.now() / 1000 - Number(p.get('auth_date')) > 7 * 86400) return null;
    const u = JSON.parse(p.get('user')); u._sp = p.get('start_param') || ''; return u;
  } catch { return null; }
}
function login(initData) {
  const t = verify(initData); if (!t) return null;
  const old = find(t.id), eligible = !old || (!old.gender && !old.refBy);
  const u = user(t.id);
  u.name = [t.first_name, t.last_name].filter(Boolean).join(' ') || u.name;
  u.username = t.username || ''; u.photo = t.photo_url || u.photo;
  if (!t._dev || t._devp) require('./core').setPremium(u, t.is_premium === true);   // har kirishda: Premium bo'lsa VIP, tugagan bo'lsa VIP o'chadi
  if (/^r\d{5,15}$/.test(t._sp || '')) require('./core').refMark(t.id, t._sp.slice(1), !!t.is_premium, eligible);   // startapp=r<ID> havolasi
  touch(); return u;
}
module.exports = { login };
