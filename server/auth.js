const crypto = require('crypto');
const { user, touch, find } = require('./db');
const TOKEN = process.env.BOT_TOKEN || '';
const DEV = process.env.DEV_MODE === '1';
function verify(initData) {
  try {
    if (DEV && /^dev:\d+$/.test(initData)) return { id: initData.slice(4), first_name: 'Dev' + initData.slice(4) };
    const p = new URLSearchParams(initData); const hash = p.get('hash'); if (!hash) return null; p.delete('hash');
    const str = [...p.entries()].sort(([a], [b]) => a < b ? -1 : 1).map(([k, v]) => k + '=' + v).join('\n');
    const secret = crypto.createHmac('sha256', 'WebAppData').update(TOKEN).digest();
    const h = crypto.createHmac('sha256', secret).update(str).digest('hex');
    if (h !== hash) return null;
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
  if (t.is_premium !== undefined) u.premium = !!t.is_premium;   // Telegram Premium -> VIP
  if (/^r\d{5,15}$/.test(t._sp || '')) require('./core').refMark(t.id, t._sp.slice(1), !!t.is_premium, eligible);   // startapp=r<ID> havolasi
  touch(); return u;
}
module.exports = { login };
