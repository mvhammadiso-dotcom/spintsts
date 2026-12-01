'use strict';
// Telegram'ning animatsiyali emojilari (iOS dizayni asosida) — bot rasmiy Bot API orqali ishlash vaqtida o'zi oladi.
// Fayllar loyihaga (GitHub'ga) qo'shilmaydi: getStickerSet("AnimatedEmojies") -> getFile -> .tgs (gzip Lottie) -> JSON, xotira va diskda kesh.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
// sozlamalar chaqirilgan paytda o'qiladi (.env keyin yuklanadi)
const C = () => ({ TOKEN: process.env.BOT_TOKEN || '', API: (process.env.TG_API || 'https://api.telegram.org').replace(/\/$/, ''),
  SETS: (process.env.TEMOJI_SETS || 'AnimatedEmojies').split(',').map(s => s.trim()).filter(Boolean), DIR: path.join(process.env.DATA_DIR || path.join(__dirname, '..', 'data'), 'temoji') });
const key = e => [...String(e)].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
let map = new Map(), em = new Map(), loadedAt = 0, loading = null;
const mem = new Map(), pend = new Map();
async function tg(method, q) { const { API, TOKEN } = C(); const r = await fetch(`${API}/bot${TOKEN}/${method}?${new URLSearchParams(q)}`); return r.json(); }
async function load() {
  const { TOKEN, SETS } = C(); if (!TOKEN || process.env.TEMOJI === '0') return map; if (loading) return loading; if (map.size && Date.now() - loadedAt < 864e5) return map;
  loading = (async () => { const m = new Map();
    for (const name of SETS) { try { const r = await tg('getStickerSet', { name }); if (!r.ok) { console.error('temoji:', name, r.description); continue; }
      for (const s of r.result.stickers || []) if (s.is_animated && s.emoji) { const k = key(s.emoji); if (!m.has(k)) { m.set(k, s.file_id); em.set(k, s.emoji); } } } catch (e) { console.error('temoji:', e.message); } }
    if (m.size) { map = m; loadedAt = Date.now(); console.log('temoji: ' + m.size + ' ta animatsiyali emoji'); } else loadedAt = Date.now() - 864e5 + 6e5;   // xato bo'lsa 10 daqiqadan keyin qayta urinadi
    loading = null; return map; })();
  return loading;
}
async function json(k) {
  if (!/^[0-9a-f-]{2,40}$/.test(k)) return null; if (mem.has(k)) return mem.get(k);
  const { DIR, API, TOKEN } = C(); const f = path.join(DIR, k + '.json'); try { const b = fs.readFileSync(f); mem.set(k, b); return b; } catch {}
  if (pend.has(k)) return pend.get(k);
  const p = (async () => { await load(); const id = map.get(k); if (!id) return null;
    const r = await tg('getFile', { file_id: id }); if (!r.ok) return null;
    const res = await fetch(`${API}/file/bot${TOKEN}/${r.result.file_path}`); if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer()); let out; try { out = zlib.gunzipSync(buf); } catch { out = buf; }
    try { JSON.parse(out); } catch { return null; }
    try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(f, out); } catch {}
    if (mem.size > 300) mem.delete(mem.keys().next().value); mem.set(k, out); return out; })().finally(() => pend.delete(k));
  pend.set(k, p); return p;
}
async function list() { await load(); return [...map.keys()]; }
const emojis = () => [...em.values()];   // Telegram'dagi barcha animatsiyali emojilar (yuklangan bo'lsa)
module.exports = { load, json, list, key, emojis };
