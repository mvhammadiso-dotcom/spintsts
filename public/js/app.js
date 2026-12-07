/* Spin the Bottle — Telegram WebApp klienti */
'use strict';
const tg = window.Telegram && Telegram.WebApp;
if (tg) { try { tg.ready(); tg.expand(); tg.disableVerticalSwipes && tg.disableVerticalSwipes(); } catch {} }
// ---------- mavzu: qorong'i (standart) / yorug' / avto (Telegram) — har qurilmada eslab qolinadi ----------
let uiPref = 'light'; try { uiPref = localStorage.getItem('ui') || 'light'; } catch {}
function applyUI() {
  let sys = 'dark'; try { sys = tg && tg.colorScheme ? tg.colorScheme : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); } catch {}
  const m = uiPref === 'auto' ? sys : uiPref; document.documentElement.dataset.ui = m;
  try { const onLogin = document.querySelector('#login.on,#ob.on'), c = onLogin ? '#0d0a10' : m === 'light' ? '#ffffff' : '#09090d';
    // to'liq ekranda sarlavha shaffof: rang faqat status bar belgilari kontrasti uchun (yog'och fon ustida — oq belgilar)
    const hc = tg && tg.isFullscreen ? (m === 'light' && document.querySelector('#dmv.on') ? '#ffffff' : '#000000') : c;
    tg && tg.setHeaderColor(hc); tg && tg.setBackgroundColor(c); } catch {}
}
applyUI(); try { tg && tg.onEvent && tg.onEvent('themeChanged', applyUI); } catch {}
// ---------- to'liq ekran (Telegram 8.0+, faqat telefonda): Telegram sarlavhasi yo'qoladi, o'yin foni ekran tepasigacha ----------
const FS_OK = !!(tg && tg.requestFullscreen && tg.isVersionAtLeast && tg.isVersionAtLeast('8.0') && /^(android|ios)$/.test(tg.platform || ''));
let fsPref = '1'; try { fsPref = localStorage.getItem('fs') || '1'; } catch {}
function fsMark() { document.documentElement.classList.toggle('tgfs', !!(tg && tg.isFullscreen)); applyUI(); }
function setFS(on) { fsPref = on ? '1' : '0'; try { localStorage.setItem('fs', fsPref); } catch {} try { if (on && !tg.isFullscreen) tg.requestFullscreen(); else if (!on && tg.isFullscreen) tg.exitFullscreen(); } catch {} }
if (FS_OK) {
  try { tg.onEvent('fullscreenChanged', fsMark); tg.onEvent('fullscreenFailed', fsMark); } catch {}
  try { if (fsPref === '1' && !tg.isFullscreen) tg.requestFullscreen(); } catch {}
  fsMark();
}
try { new MutationObserver(() => { if (tg && tg.isFullscreen) applyUI(); }).observe(document.getElementById('dmv'), { attributes: true, attributeFilter: ['class'] }); } catch {}
function setUI(v) { uiPref = v; try { localStorage.setItem('ui', v); } catch {} applyUI(); hap('light'); settings(); }
let initData = (tg && tg.initData) || ''; const dev = new URLSearchParams(location.search).get('dev'); if (!initData && dev) initData = 'dev:' + dev;
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- ikonlar (oq, 3D tugmalar ichida) ----------
const P = {
  male: 'M15 3v2h2.6l-3.4 3.4A6 6 0 1 0 15.6 10l3.4-3.4V9h2V3h-6zM10 19a4 4 0 1 1 0-8 4 4 0 0 1 0 8z',
  female: 'M12 2a6 6 0 0 0-1 11.92V16H8.5v2H11v3h2v-3h2.5v-2H13v-2.08A6 6 0 0 0 12 2zm0 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
  all: 'M17 1.5v1.8h1.9l-2.5 2.5A5.6 5.6 0 0 0 13 4.6a5.5 5.5 0 0 0-1 10.9V17H9.8v1.8H12v2.7h1.9v-2.7h2.2V17h-2.2v-1.5a5.5 5.5 0 0 0 3.8-8.4l2.6-2.6v2h1.8V1.5H17zM13 6.4a3.7 3.7 0 1 1 0 7.4 3.7 3.7 0 0 1 0-7.4zM5.6 3.2 4.3 4.5l1.6 1.6-1.6 1.6 1.3 1.3 1.6-1.6 1.6 1.6 1.3-1.3-1.6-1.6 1.6-1.6-1.3-1.3-1.6 1.6z',
  send: 'M3 20.5 21 12 3 3.5v6.6l12 1.9-12 1.9z',
  lock: 'M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3H9z',
  unlock: 'M12 2a5 5 0 0 0-5 5h2a3 3 0 0 1 6 0v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5z',
  trophy: 'M7 2h10v2h4v3a5 5 0 0 1-4.6 5A5 5 0 0 1 13 15.9V18h3v2H8v-2h3v-2.1A5 5 0 0 1 7.6 12 5 5 0 0 1 3 7V4h4V2zm10 4v4a3 3 0 0 0 2-3V6h-2zM5 6v1a3 3 0 0 0 2 3V6H5z',
  table: 'M4 6h16v3H4zM6 9h2v10H6zM16 9h2v10h-2zM9 12h6v2H9z',
  help: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 17h-2v-2h2v2zm2.1-7.7-.9.9c-.7.7-1.2 1.3-1.2 2.8h-2v-.5c0-1.1.5-2.1 1.2-2.8l1.2-1.3A2 2 0 1 0 10 9H8a4 4 0 1 1 7.1 2.3z',
  palette: 'M12 2a10 10 0 0 0 0 20c1 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-1 .8-1.7 1.7-1.7h2A5.6 5.6 0 0 0 22 11c0-5-4.5-9-10-9zM6.5 12a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z',
  shield: 'M12 1 3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4zm-1 15-4-4 1.4-1.4L11 13.2l5.6-5.6L18 9l-7 7z',
  ban: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM4 12a8 8 0 0 1 12.9-6.3L5.7 16.9A7.9 7.9 0 0 1 4 12zm8 8a7.9 7.9 0 0 1-4.9-1.7L18.3 7.1A8 8 0 0 1 12 20z',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 10.4 3.5 2.1-.8 1.3L11 13V7h2v5.4z',
  heart: 'M12 21.4 10.6 20C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1A6 6 0 0 1 16.5 3C19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.5L12 21.4z',
  broken: 'M16.5 3c-1.7 0-3.4.8-4.5 2.1L13 9l-3 3 2 4-3-4 3-3-1.6-3.9A6 6 0 0 0 7.5 3C4.4 3 2 5.4 2 8.5c0 3.8 3.4 6.9 8.6 11.5L12 21.4l1.4-1.4C18.6 15.4 22 12.3 22 8.5 22 5.4 19.6 3 16.5 3z',
  star: 'M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.4 14l-1.6 7z',
  dice: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2.5 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z',
  user: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4 0-8 2-8 5v3h16v-3c0-3-4-5-8-5z',
  boot: 'M6 2h7v8.2l5.6 2.2A4.5 4.5 0 0 1 21.5 16.6V19H2.5v-3.2L4 14V3.5L6 2zm-3.5 18.5h19V22h-19z',
  smile: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8.5 8a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm7 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM12 18a6 6 0 0 1-5.2-3h10.4A6 6 0 0 1 12 18z',
  gift: 'M20 7h-2.2A3 3 0 0 0 12 3.8 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3h8V7h2v4h8V8a1 1 0 0 0-1-1zM9 7a1 1 0 1 1 1-1v1H9zm6 0h-1V6a1 1 0 1 1 1 1zM4 13v7a1 1 0 0 0 1 1h6v-8H4zm9 0v8h6a1 1 0 0 0 1-1v-7h-7z',
  plus: 'M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5z',
  close: 'M5.6 3.5 12 9.9l6.4-6.4 2.1 2.1-6.4 6.4 6.4 6.4-2.1 2.1-6.4-6.4-6.4 6.4-2.1-2.1 6.4-6.4-6.4-6.4z',
  check: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
  music: 'M12 3v10.6A4 4 0 1 0 14 17V7h4V3h-6z',
  phone: 'M7 1h10a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2zm0 4v14h10V5H7zm5 15.2a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  plane: 'M21.5 3.2 2.8 10.4c-1 .4-1 1.8.1 2.1l4.7 1.5 1.8 5.6c.3.9 1.4 1.1 2 .4l2.6-2.7 4.9 3.6c.7.5 1.8.1 2-.8l3-15.5c.2-1-.8-1.8-1.7-1.4zM9.6 13.6l8.8-6.8-7 7.6-.4 3.4-1.4-4.2z',
  play: 'M8 5v14l11-7z',
  upload: 'M5 20h14v-2H5v2zm7-18L5.3 8.7l1.4 1.4L11 5.8V16h2V5.8l4.3 4.3 1.4-1.4L12 2z',
  mail: 'M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z',
  mic: 'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2z',
  img: 'M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z',
  invite: 'M15 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4zM6 10V7H4v3H1v2h3v3h2v-3h3v-2H6z',
  copy: 'M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z',
  vol: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z',
  mute: 'M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z',
  expand: 'M4 4h6v2H7.4l3.3 3.3-1.4 1.4L6 7.4V10H4V4zm16 0v6h-2V7.4l-3.3 3.3-1.4-1.4L16.6 6H14V4h6zM4 20v-6h2v2.6l3.3-3.3 1.4 1.4L7.4 18H10v2H4zm16 0h-6v-2h2.6l-3.3-3.3 1.4-1.4 3.3 3.3V14h2v6z',
  swap: 'M7 7h10.2l-2.6-2.6L16 3l5 5-5 5-1.4-1.4 2.6-2.6H7V7zm10 10H6.8l2.6 2.6L8 21l-5-5 5-5 1.4 1.4L6.8 15H17v2z',
  heart3: 'M12 21.4 10.6 20C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1A6 6 0 0 1 16.5 3C19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.5L12 21.4zM9 11l2 2 4-4-1.2-1.2L11 10.6l-.8-.8z'
};
// chiziqli (line) ikonlar — tiniq, fonsiz; P dagi to'ldirilganlar (mrbon, jins, yulduz...) o'zgarmaydi
const LN = {
  crown: 'M2.5 7.5 6 17h12l3.5-9.5-5.5 4-4-6.5-4 6.5zM6 20.5h12',
  wheel: 'M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3 5.3 18.7',
  trophy: 'M7 3.5h10v5.5a5 5 0 0 1-10 0V3.5zM7 5.5H4v1.5A3.5 3.5 0 0 0 7.5 10.5M17 5.5h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8 21h8M9.5 18h5',
  menu: 'M4 7h16M4 12h16M4 17h16',
  sliders: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
  refresh: 'M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4',
  gift: 'M3.5 8.5h17v4h-17zM5 12.5V21h14v-8.5M12 8.5V21M12 8.5H8a2.25 2.25 0 1 1 0-4.5c2.5 0 4 4.5 4 4.5zM12 8.5h4a2.25 2.25 0 1 0 0-4.5c-2.5 0-4 4.5-4 4.5z',
  smile: 'M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM8 14.5s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01',
  send: 'M4.5 12 3 3.8 21 12 3 20.2zM4.5 12h7',
  close: 'M6 6l12 12M18 6 6 18',
  shield: 'M12 21.5s7.5-3.5 7.5-10V5.5L12 2.5l-7.5 3v6c0 6.5 7.5 10 7.5 10z',
  film: 'M4 3.5h16v17H4zM8 3.5v17M16 3.5v17M4 8h4M4 12h16M4 16h4M16 8h4M16 16h4',
  music: 'M9 18V5.5l11-2V16M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  mail: 'M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20l1.2-4.3A8.5 8.5 0 1 1 20.5 11.5z',
  invite: 'M15 20v-1.5a4 4 0 0 0-4-4H6.5a4 4 0 0 0-4 4V20M8.75 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM19 8v6M22 11h-6',
  table: 'M3 4.5h18v3H3zM5 7.5v12M19 7.5v12M8.5 12h7',
  help: 'M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM9.3 9a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.5-2.7 4M12 17.5h.01',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  unlock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 7.8-1.2',
  palette: 'M12 2.5a9.5 9.5 0 0 0 0 19c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8h2.1a4.8 4.8 0 0 0 4.8-4.8C21.5 6.3 17.2 2.5 12 2.5zM7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01M17 11h.01',
  ban: 'M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM5.3 5.3l13.4 13.4',
  clock: 'M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM12 7v5l3.5 2',
  boot: 'M16 20v-1.5a4 4 0 0 0-4-4H6.5a4 4 0 0 0-4 4V20M9.25 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM17 8l5 5M22 8l-5 5',
  plus: 'M12 5v14M5 12h14',
  check: 'M20 6 9 17l-5-5',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  mic: 'M12 2.5a3 3 0 0 0-3 3V12a3 3 0 0 0 6 0V5.5a3 3 0 0 0-3-3zM18.5 10.5v1.5a6.5 6.5 0 0 1-13 0v-1.5M12 18.5v3',
  img: 'M3.5 4.5h17v15h-17zM3.5 15.5l5-5 4 4 2.5-2.5 5.5 5.5M15.5 8.5h.01',
  vol: 'M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13',
  mute: 'M11 5 6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6',
  expand: 'M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5',
  swap: 'M17 3l4 4-4 4M3 11V9.5A2.5 2.5 0 0 1 5.5 7H21M7 21l-4-4 4-4M21 13v1.5a2.5 2.5 0 0 1-2.5 2.5H3',
  search: 'M10.5 3.5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20.5 20.5l-5-5',
  back: 'M15 5l-7 7 7 7',
  more: 'M12 5h.01M12 12h.01M12 19h.01',
  upload: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4',
  dice: 'M4 4h16v16H4zM8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01',
  frame: 'M3.5 3.5h17v17h-17zM7 7h10v10H7z',
  bag: 'M5 8h14l-1.2 12.5H6.2zM9 8V6.5a3 3 0 016 0V8', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20.5c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5',
  coin: 'M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM15 9c-.4-1-1.6-1.6-3-1.6-1.8 0-3 .9-3 2.1 0 2.8 6 1.5 6 4.3 0 1.2-1.3 2.2-3 2.2-1.5 0-2.7-.6-3.1-1.6M12 5.5v2M12 16.5v2',
  reply: 'M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6v1',
  hash: 'M5 9h15M4 15h15M10 3 8 21M16 3l-2 18',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
  plane: 'M21.5 2.5 2.5 10l7 3 3 7zM9.5 13l12-10.5',
  phone: 'M7 2.5h10v19H7zM11 18.5h2',
  stop: 'M6.5 6.5h11v11h-11z',
  door: 'M14 3h6v18h-6M10 17l5-5-5-5M15 12H3',
  bottle: 'M10 2.5h4v3.5l1.6 2.6V20a1.8 1.8 0 0 1-1.8 1.8h-3.6A1.8 1.8 0 0 1 8.4 20V8.6L10 6zM8.4 12.5h7.2',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  sun2: 'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  auto: 'M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18'
};
// to'ldirilgan (filled) ikonkalar: musiqa / video tugmalari va pleer boshqaruvi
const FI = {
  // tepadagi tugmalar uchun to'la (solid) ikonlar — qora doira ichida oq
  h_menu: '<rect class="f" x="5" y="6.2" width="14" height="2.6" rx="1.3"/><rect class="f" x="5" y="10.7" width="14" height="2.6" rx="1.3"/><rect class="f" x="5" y="15.2" width="14" height="2.6" rx="1.3"/>',
  h_gear: '<path class="f" fill-rule="evenodd" d="M18.02 10.51 L20.50 10.72 L20.50 13.28 L18.02 13.49 L17.31 15.20 L18.92 17.11 L17.11 18.92 L15.20 17.31 L13.49 18.02 L13.28 20.50 L10.72 20.50 L10.51 18.02 L8.80 17.31 L6.89 18.92 L5.08 17.11 L6.69 15.20 L5.98 13.49 L3.50 13.28 L3.50 10.72 L5.98 10.51 L6.69 8.80 L5.08 6.89 L6.89 5.08 L8.80 6.69 L10.51 5.98 L10.72 3.50 L13.28 3.50 L13.49 5.98 L15.20 6.69 L17.11 5.08 L18.92 6.89 L17.31 8.80Z M9.40 12.00 a2.60 2.60 0 1 0 5.20 0 a2.60 2.60 0 1 0 -5.20 0Z"/>',
  h_refresh: '<path d="M17.6 13.2A5.8 5.8 0 1 1 15.9 7.8" stroke-width="2.6"/><path class="f" d="M19.2 4.6v6h-6z"/>',
  h_crown: '<path class="f" d="M4.2 8.4 8.3 11.6 12 5.8l3.7 5.8 4.1-3.2-1.5 8.2H5.7z"/><rect class="f" x="5.7" y="17.4" width="12.6" height="2.2" rx="1.1"/><circle class="f" cx="4.2" cy="8" r="1.3"/><circle class="f" cx="12" cy="5.2" r="1.3"/><circle class="f" cx="19.8" cy="8" r="1.3"/>',
  h_trophy: '<path class="f" d="M7.2 4.4h9.6v4.4a4.8 4.8 0 0 1-9.6 0z"/><path d="M7.3 6.2H4.9v1a3.1 3.1 0 0 0 3 3.1M16.7 6.2h2.4v1a3.1 3.1 0 0 1-3 3.1" stroke-width="1.9"/><rect class="f" x="10.9" y="13.2" width="2.2" height="3.6"/><rect class="f" x="7.6" y="16.6" width="8.8" height="2.8" rx="1.2"/>',
  h_wheel: '<circle cx="12" cy="12" r="7.4" stroke-width="2.3"/><path d="M12 4.8v14.4M4.8 12h14.4M6.9 6.9l10.2 10.2M17.1 6.9 6.9 17.1" stroke-width="1.6"/><circle class="f" cx="12" cy="12" r="2.6"/>',
  h_star: '<path class="f" d="M12 3.8l2.5 5.1 5.6.8-4.05 3.95.95 5.6L12 16.6l-5 2.65.95-5.6L3.9 9.7l5.6-.8z"/>',
  musp: '<path d="M19.2 13.2A8.5 8.5 0 1 0 13.2 19.2"/><path class="f" d="M7.6 7.7 14.4 6.2v1.9L7.6 9.6z"/><path d="M8.4 8.6v6.2M13.6 7.2v6"/><ellipse class="f" cx="7" cy="14.9" rx="2" ry="1.55"/><ellipse class="f" cx="12.2" cy="13.5" rx="2" ry="1.55"/><circle cx="18.1" cy="18.1" r="4.3"/><path class="f" d="M16.9 16 20.2 18.1 16.9 20.2z"/>',
  clap: '<rect x="2.6" y="4.2" width="18.8" height="16.6" rx="3.4"/><path d="M2.6 9.4h18.8M7.6 4.3 5.7 9.3M12.2 4.3l-1.9 5M16.8 4.3l-1.9 5"/><circle cx="12" cy="15.1" r="3.5"/><path class="f" d="M10.9 13.3 14 15.1 10.9 16.9z"/>',
  p_vol: '<path class="f" d="M3.8 9.4h3.3L11.6 5.8v12.4L7.1 14.6H3.8z"/><path d="M14.6 9.3a3.9 3.9 0 0 1 0 5.4M16.9 7.1a7 7 0 0 1 0 9.8"/>',
  p_mute: '<path class="f" d="M3.8 9.4h3.3L11.6 5.8v12.4L7.1 14.6H3.8z"/><path d="M15 9.6l4.8 4.8M19.8 9.6 15 14.4"/>',
  p_full: '<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/>',
  p_next: '<path class="f" d="M5.5 6.4 14 12l-8.5 5.6z"/><path d="M17.6 6.6v10.8"/>',
  p_stop: '<rect class="f" x="6.8" y="6.8" width="10.4" height="10.4" rx="1.6"/>',
  p_star: '<path class="f" d="M12 4.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.6l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z"/>',
  p_play: '<path class="f" d="M9 6.6 18 12l-9 5.4z"/>'
};
const HEM = { heart: '❤️', heart3: '❤️', broken: '💔' };   // mrbon ikonlari — iOS emoji
const IMGI = { boot: '<img class="CLS imi" src="img/ui/i_kick.webp" alt="" draggable="false">', save: '<span class="CLS imk" style="-webkit-mask-image:url(img/ui/i_save.webp);mask-image:url(img/ui/i_save.webp)"></span>' };   // tepish / saqlash ikonlari
const I = (n, c = 'i') => IMGI[n] ? IMGI[n].replace('CLS', c) : HEM[n] ? emoImg(HEM[n], 'hem ' + c) : FI[n] ? `<svg class="si fi ${c}" viewBox="0 0 24 24">${FI[n]}</svg>` : LN[n] ? `<svg class="si ${c}" viewBox="0 0 24 24"><path d="${LN[n]}"/></svg>` : `<svg class="${c}" viewBox="0 0 24 24"><path d="${P[n] || ''}"/></svg>`;
const TRf = t => (window.I18N_TR ? I18N_TR(t) : t);   // tanlangan tilga tarjima (rus/ingliz), o'zbekchada o'zi
const B3 = (icon, col = '', attrs = '') => `<button class="b3 ${col}" ${attrs}>${I(icon, '')}</button>`;
const gIc = g => g === 'f' ? `<span class="gi2 f">${I('female')}</span>` : g === 'm' ? `<span class="gi2 m">${I('male')}</span>` : '';

// ---------- iOS (Apple) emoji ----------
const EMO_CDN = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@16.0.0/img/apple/64/';
const EMO_RX = /\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?(?:‍\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?)*/gu;
function emoFile(ch) {
  const key = [...ch].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).filter(x => x !== 'fe0f').join('-');
  return (window.EMO_OTHER && EMO_OTHER[key]) || (window.EMO_SUF && EMO_SUF.has(key) ? key + '-fe0f' : key);
}
const KISS = EMO_CDN + '1f48b.png', KISSF = 'img/special/lips.svg', isKis = e => /_kis/.test(String(e));   // o'pich — iOS 💋
const kissImg = (cls, st = '') => `<img class="${cls}" src="${KISS}" alt="" draggable="false" style="${st}" onerror="this.onerror=null;this.src='${KISSF}'">`;
// iOS emoji: jsDelivr ochilmasa — unpkg (xuddi shu Apple to'plami), u ham bo'lmasa — matn
const emoImg = (ch, cls = 'em') => ch.startsWith('🪙') ? '<i class="coin"></i>' : `<img class="${cls}" alt="${ch}" draggable="false" loading="lazy" src="${EMO_CDN}${emoFile(ch)}.png" onerror="emoErr(this)">`;
const HRX = /❤️?(?!‍)/, HSPL = /(❤️?(?!‍))/, HSKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|TITLE|NOSCRIPT)$/;
function hConv(t) {
  const p = t.parentNode; if (!p || p.nodeType !== 1 || !HRX.test(t.data) || HSKIP.test(p.nodeName) || p.closest('svg,.noemo,[contenteditable]')) return;
  const f = document.createDocumentFragment();
  for (const x of t.data.split(HSPL)) { if (!x) continue; if (x === '❤' || x === '❤️') { const w = document.createElement('i'); w.innerHTML = emoImg('❤️', 'em hem'); f.appendChild(w.firstChild); } else f.appendChild(document.createTextNode(x)); }
  p.replaceChild(f, t);
}
function heartify(r) {
  if (!r) return; if (r.nodeType === 3) return hConv(r); if (r.nodeType !== 1 || HSKIP.test(r.nodeName) || r.closest('svg,.noemo')) return;
  if (!HRX.test(r.textContent)) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) if (HRX.test(w.currentNode.data)) l.push(w.currentNode); l.forEach(hConv);
}
function emoErr(el) { if (!el.dataset.f) { el.dataset.f = 1; el.src = el.src.replace('https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/'); } else { const t = document.createElement('span'); t.className = 'noemo ' + el.className; t.textContent = el.alt; el.replaceWith(t); } }   // sinfi saqlanadi — ikon qayta qo'shilib ketmasin
const emoHtml = s => String(s).replace(EMO_RX, m => emoImg(m));
const hasEmo = s => { EMO_RX.lastIndex = 0; const r = EMO_RX.test(s); EMO_RX.lastIndex = 0; return r; };

// ---------- yordamchilar ----------
// badge ichidagi ikon: VIP — creator Ikonlardan tanlagan (asli oq toj), admin — emoji yoki yuklangan rasm
const LGN = ["Yog'och", 'Tosh', 'Temir', "Po'lat", 'Bronza', 'Kumush', 'Oltin', 'Platina', 'Marmar', 'Qahrabo', 'Topaz', 'Marvarid', 'Yoqut', 'Sapfir', 'Zumrad', 'Ametist', 'Brilliand'], LGT = LGN.length - 1, lgName = i => (typeof TRf === 'function' ? TRf(LGN[i | 0]) : LGN[i | 0]) || LGN[0], lgImg = (i, c = 'lgi') => `<img class="${c}" src="img/league/l${Math.max(0, Math.min(LGT, i | 0))}.webp?v=${AV}" alt="" draggable="false">`;
// har bir liganing o'z ramkalari: liga raqami → ramka (lg0..lg16, ism/chat ramkasi lgn0..lgn16)
const LGF = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 16: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10, 10: 11, 11: 12, 12: 13, 13: 14, 14: 15, 15: 16 };
const medImg = (n, c = 'medi') => `<img class="${c}" src="img/league/m${n}.svg" alt="${n}" draggable="false">`;
const emoOnly = t => !!t && hasEmo(t) && !/[0-9A-Za-zА-Яа-яЁё]/.test(t);
function bdgIcon(b) {
  if (b.ic === 'vip' || b.ic === 'bvip') return ic('bvip');
  const t = String(b.t || ''); if (/^u:\/media\/ic\/ic_[0-9a-f]{16}\.(png|webp|jpg)$/.test(t)) return `<img class="bic uic" src="${esc(t.slice(2))}" alt="" draggable="false">`;
  return emoOnly(t) ? emoImg(t, 'bic em') : '';
}
const bdgTxt = b => /^u:/.test(String(b.t || '')) ? 'ADMIN' : String(b.t || '');
const bdg = (a, role) => (a || []).map((b, i) => b.m ? medImg(b.m, 'medi bdm') : `<span class="bd${bdgIcon(b) ? ' bdi' : ''}" style="--bc:${esc(b.c)}">${b.t === 'CEO' || (i === 0 && role === 'creator') ? '<img src="img/ui/ui_chat_icon_crown.webp" style="width:10px;height:10px">' : ''}${bdgIcon(b) || esc(b.t)}</span>`).join('');
// profildagi bayroq: medal — rozetka; ikonli badge — bayroq ichida ikon; qolgani — yozuv
function bannerB(b) {
  if (b.m) return `<span class="bnm" title="TOP ${b.m}">${medImg(b.m, 'medb')}</span>`;
  const icn = bdgIcon(b), col = b.t === 'TOP' ? '#ffb300' : b.c, cap = b.t === 'TOP' && b.lg !== undefined ? lgName(b.lg) : '';
  const h = icn ? `<span class="bnw">${bannerSvg('', col, b.ic ? 'VIP' : '')}<span class="bni">${icn}</span></span>` : bannerSvg(b.t, col, cap);
  return b.t === 'VIP' ? `<span class="bnv" onclick="event.stopPropagation();vipUI()">${h}</span>` : h;
}
// badge bayrog'i (siz bergan VIP MEMBER shabloni asosida): qora mato, oltin hoshiya, toj, yozuv, yulduzlar
let bnN = 0;
function bannerSvg(t, c, cap) {
  const id = 'bn' + (++bnN), T = String(t || '').toUpperCase().slice(0, 10), fs = Math.min(15, 70 / Math.max(2, T.length) * 1.15), vip = T === 'VIP' || cap === 'VIP', col = /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#e3c27a';
  return `<svg class="bnr" viewBox="0 0 64 96" aria-label="${esc(T)}"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c4"/><stop offset=".35" stop-color="#c9a052"/><stop offset=".6" stop-color="#f6dea0"/><stop offset="1" stop-color="#9c7a35"/></linearGradient>
    <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262626"/><stop offset="1" stop-color="#050505"/></linearGradient></defs>
    <path d="M4 5h56v5H4z" fill="url(#${id}g)"/><path d="M4 5c-3 0-3 7 0 7M60 5c3 0 3 7 0 7" stroke="url(#${id}g)" stroke-width="2" fill="none"/>
    <path d="M9 9H55V88L32 75 9 88Z" fill="url(#${id}b)" stroke="url(#${id}g)" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M13 12H51V81L32 70 13 81Z" fill="none" stroke="${esc(col)}" stroke-opacity=".55" stroke-width=".8"/>
    <path d="M24 27 22.5 19 27.5 23 32 16.5 36.5 23 41.5 19 40 27Z" fill="url(#${id}g)"/>
    ${T ? `<text x="32" y="${vip || cap ? 47 : 50}" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-weight="700" font-size="${fs.toFixed(1)}" fill="url(#${id}g)">${esc(T)}</text>` : ''}
    ${vip || cap ? `<text x="32" y="${T ? 57 : 59}" text-anchor="middle" font-family="Georgia,serif" font-size="${T ? 5.6 : 7}" letter-spacing=".8" fill="#e3c27a">${T ? esc(String(cap && cap !== 'VIP' ? cap : 'MEMBER').toUpperCase()) : esc(String(cap).toUpperCase())}</text>` : ''}
    <g fill="url(#${id}g)">${[-12, -6, 0, 6, 12].map((x, i) => `<path transform="translate(${32 + x} ${i === 2 ? 66 : 64.5}) scale(${i === 2 ? .9 : .7})" d="M0-3.2.9-1 3.2-1 1.4.4 2 2.8 0 1.4-2 2.8-1.4.4-3.2-1-.9-1Z"/>`).join('')}</g></svg>`;
}
const hue = p => { const k = String(p.id || p.name || 'x'); let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const avBg = p => `linear-gradient(145deg,hsl(${hue(p)},68%,64%),hsl(${(hue(p) + 45) % 360},62%,45%))`;
// rasmlar to'liq yuklanmaguncha ko'rinmaydi (sekin internetda yarim chizilgan rasm chiqmasin); xato yoki uzilishda o'zi qayta so'raydi
const IMOK = new Set(), imBase = s => String(s || '').replace(/[?&]r=\d+$/, '');
function imOk(el) { IMOK.add(imBase(el.getAttribute('src'))); el.classList.add('ld'); }
function imErr(el) { const n = +(el.dataset.r || 0); if (n >= 4 || !el.getAttribute('src')) return; el.dataset.r = n + 1; const u = imBase(el.getAttribute('src'));
  setTimeout(() => { if (el.isConnected && !el.classList.contains('ld')) el.src = u + (u.includes('?') ? '&' : '?') + 'r=' + (n + 1); }, 1500 * (n + 1)); }
const imgL = (cls, src, more = '') => `<img class="${cls} il${IMOK.has(src) ? ' ld' : ''}" src="${esc(src)}" loading="lazy" decoding="async" onload="imOk(this)" onerror="imErr(this)" alt="" draggable="false"${more}>`;
// ochiq tokchada 12 soniyada ham kelmagan rasmlar — qayta so'raladi (osilib qolgan ulanish)
function imWatch() { clearTimeout(imWatch.t); imWatch.t = setTimeout(() => { if (!$('stk').classList.contains('on')) return; const H = innerHeight;
  document.querySelectorAll('#sg img.il:not(.ld)').forEach(el => { const r = el.getBoundingClientRect(); if (!el.complete && r.bottom > 0 && r.top < H) imErr(el); }); imWatch(); }, 12000); }
const av = p => `<div class="ph" style="background:${avBg(p)}">${esc((p.name || '?')[0].toUpperCase())}${p.photo ? imgL('pim', p.photo, ' referrerpolicy="no-referrer"') : ''}</div>`;
const label = p => `${gIc(p.gender)}<span style="overflow:hidden;text-overflow:ellipsis">${esc(p.name)}${p.age ? ', ' + p.age : ''}</span>`;
const fmtK = n => { n = +n || 0; if (n < 1000) return String(n); const [d, u] = n < 1e6 ? [1e3, 'k'] : [1e6, 'M']; const v = n / d; return (v < 10 ? Math.floor(v * 10) / 10 : Math.floor(v)) + u; };
const rkSet = () => { const e = $('rk'); if (e) e.textContent = me && me.stars ? '★' + fmtK(me.stars) : ''; };   // ★0 ko'rsatilmaydi
const RANK = { creator: 3, ceo: 2, admin: 1, player: 0 };
function toast(t) { const e = $('toast'); e.innerHTML = emoHtml(esc(t)); e.style.display = 'block'; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = 'none', 2800); }
// so'rov osilib qolmasin: vaqt chegarasi; ro'yxat o'qish (ro) xato bo'lsa bir marta qayta urinadi
async function api(p, b = {}, ro) {
  for (let i = 0; ; i++) {
    const ac = window.AbortController ? new AbortController() : null, tm = ac && setTimeout(() => ac.abort(), ro ? 12000 : 25000);
    try { const r = await fetch('/api/' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...b, initData }), signal: ac ? ac.signal : undefined }); const j = await r.json(); clearTimeout(tm); return j; }
    catch { clearTimeout(tm); if (ro && i < 1) { await new Promise(r => setTimeout(r, 700)); continue; } return { ok: false, msg: 'Tarmoq xatosi' }; }
  }
}
const hap = (t, k) => { try { const h = tg && tg.HapticFeedback; if (h) k ? h.notificationOccurred(t) : h.impactOccurred(t); } catch {} };
const show = id => { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); applyUI(); };
let me = null, ws = null, room = null, gifts = [], gestures = [], levels = [], seatEls = [], ptimer, kicks = {}, cost = { k: 0, s: 0, min: 10 };
let tab = 'gift', giftTo = null, selMode = false, giftSel = [];   // selMode: «+» bosilgan — stoldagi odamlarni bosib bir nechtasini belgilash
const SELMAX = 11;   // birinchi odam + yana 10 ta
const staff = () => !!me && me.role !== 'player';
// «Hamma uchun bepul» rejimi (creator yoqadi): hamma narsa ochiq va bepul — sehrli damlamadan tashqari
let FREE = false; const freeU = () => staff() || FREE || !!(me && +me.freeUntil > Date.now());
const canEmo = () => !!me && (freeU() || me.vip);
$('snd').innerHTML = I('send', ''); $('eb').innerHTML = I('smile', ''); $('sx').innerHTML = I('close', ''); $('newm').innerHTML = I('check') + ' Yangi xabarlar';
$('sv').innerHTML = I('save', '') + '<span id="svp"></span>';
const ICDEF = { hrt: 'e:❤️', b1: 'h_crown', b2: 'h_wheel', b3: 'h_trophy', b4: 'h_menu', b5: 'h_gear', rf: 'h_refresh', gf: 'gift', btb: 'bottle', gmn: 'h_menu', hbb: 'e:⏱️', eb: 'smile', snd: 'send', fv: 'clap', fm: 'musp',
  m_msg: 'u:img/ui/i_msg.webp', m_tab: 'table', m_inv: 'invite', m_bon: 'calendar', m_shop: 'bag', m_btl: 'bottle', m_ach: 'trophy', m_rul: 'help', m_hlp: 'plane', m_vip: 'e:👑', m_lock: 'lock', m_unl: 'unlock', m_bg: 'palette', m_pan: 'shield',
  s_snd: 'vol', s_fs: 'expand', s_mus: 'music', s_prof: 'user', s_shop: 'bag', s_day: 'calendar', s_hb: 'e:⏱️', s_hrt: 'heart', s_inv: 'invite',
  pl_vol: 'p_vol', pl_mute: 'p_mute', pl_fav: 'p_star', pl_full: 'p_full', pl_next: 'p_next', pl_stop: 'p_stop', bvip: 'u:img/ui/vip_crown.svg' };
let ICON = {};
const icHtml = v => { v = String(v); if (v.startsWith('e:')) return emoImg(v.slice(2), 'bic em'); if (v.startsWith('u:')) return `<img class="bic uic" src="${esc(v.slice(2))}" alt="" draggable="false">`; return I(FI[v] || LN[v] || P[v] || HEM[v] ? v : 'help', 'bic'); };
const ic = k => icHtml(ICON[k] || ICDEF[k]), icPicK = k => /^[eu]:/.test(String(ICON[k] || ICDEF[k]));
function applyIcons(map) {
  ICON = map || {};
  for (const k in ICDEF) { const b = $(k); if (!b) continue; let h = ic(k); if (k === 'hrt') h = h.replace('class="', 'class="hh ');
    const old = b.querySelector('.bic') || b.querySelector(':scope > img') || b.querySelector(':scope > svg'); if (old) old.outerHTML = h; else b.insertAdjacentHTML('afterbegin', h); }
  try { plIcons(); } catch (e) {}   // pleyer hali yaratilmagan bo'lishi mumkin
}
applyIcons({});
try { heartify(document.body); new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') hConv(m.target); else m.addedNodes.forEach(heartify); } }).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
$('mx').innerHTML = I('close', ''); $('msb').innerHTML = I('back', ''); $('dmb').innerHTML = I('back', ''); $('dmk').innerHTML = I('more', '');
function fbCopy(t) { const i = document.createElement('textarea'); i.value = t; i.style.cssText = 'position:fixed;opacity:0;left:0;top:0'; document.body.appendChild(i); i.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} i.remove(); return ok; }
function copyId(id) { const done = () => { toast('📋 ID nusxalandi: ' + id); hap('success', 1); }; try { navigator.clipboard.writeText(String(id)).then(done, () => { if (fbCopy(String(id))) done(); }); } catch { if (fbCopy(String(id))) done(); } }
// Telegram'dagidek: chapga surish — javob, uzoq bosish — menyu
function swipeReply(el, cb, onLong) {
  let x0 = 0, y0 = 0, dx = 0, act = false, moved = false, lt = 0;
  el.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; dx = 0; act = true; moved = false; clearTimeout(lt);
    if (onLong) lt = setTimeout(() => { if (act && !moved) { act = false; el.dataset.lp = '1'; hap('medium'); onLong(); } }, 480); });
  el.addEventListener('pointermove', e => { if (!act) return; const ddx = e.clientX - x0, ddy = e.clientY - y0;
    if (Math.abs(ddy) > 12 && Math.abs(ddy) > Math.abs(ddx)) { act = false; clearTimeout(lt); el.style.transform = ''; return; }
    if (Math.abs(ddx) > 6) { moved = true; clearTimeout(lt); } dx = Math.min(0, Math.max(-72, ddx)); if (moved) { el.style.transform = `translateX(${dx}px)`; el.classList.toggle('swr', dx <= -48); } });
  const end = () => { clearTimeout(lt); if (!act) return; act = false; const hit = dx <= -48; el.style.transition = 'transform .2s'; el.style.transform = ''; el.classList.remove('swr');
    setTimeout(() => { el.style.transition = ''; }, 220); if (hit) { el.dataset.sw = '1'; hap('light'); cb(); setTimeout(() => { delete el.dataset.sw; }, 350); } dx = 0; };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('pointerleave', end);
  el.addEventListener('click', e => { if (el.dataset.sw || el.dataset.lp) { e.stopImmediatePropagation(); e.stopPropagation(); e.preventDefault(); delete el.dataset.lp; } }, true);
}

// ---------- kirish ----------
// ---------- kirish animatsiyasi ----------
const QS = new URLSearchParams(location.search), START = (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || '';
const MODE = QS.get('p') === 'msgs' || START === 'msgs' ? 'msgs' : 'game', PEER0 = QS.get('peer') || '';
let inGame = false;
(() => {
  const L = (id, txt, d0, st) => { $(id).innerHTML = [...txt].map((c, i) => `<b style="animation-delay:${(d0 + i * st).toFixed(2)}s">${c === ' ' ? '&nbsp;' : c}</b>`).join(''); };
  L('tw1', 'Spin the', .2, .03); L('tw2', 'Bottle', .42, .045);
})();
setTimeout(() => $('bar0').firstChild.style.width = '70%', 50);
const T0 = Date.now();   // kirish: ortiqcha kutish yo'q — server javob berishi bilan (kamida 0.7 s animatsiya)
(async () => {
  const r = await api('me');
  if (!r.ok) { $('bar0').style.display = 'none'; $('lmsg').textContent = !initData ? "Iltimos, o'yinni Telegram bot orqali oching" : (r.msg || 'Xato'); return; }
  me = r.me; $('bar0').firstChild.style.width = '100%'; if (window.Season && r.season) Season.set(r.season, r.sbg);
  const ready = me.gender && me.age >= 18;
  if (ready && MODE !== 'msgs') { inGame = true; connect(); }   // kirish animatsiyasi davomida ulanamiz va hammasini jim yuklab olamiz
  setTimeout(() => {
    $('bar0').style.display = 'none';
    if (MODE === 'msgs') { if (!ready) return onboard(); connect(); openMsgs('msgs'); if (PEER0) setTimeout(() => openDM(PEER0, 'msgs'), 300); return; }
    if (ready && ws) { show('game'); requestAnimationFrame(() => { layout(); clampNames(); }); return; }
    $('go').click();   // kirish animatsiyasidan so'ng — o'zi o'yinga (tasodifiy stolga; «Qayta ulanish»dan keyin — oxirgi stolga)
  }, Math.max(150, 1800 - (Date.now() - T0)));   // kirish animatsiyasi (harflar) tugaguncha
})();
$('go').onclick = () => { if (!me.gender || !(me.age >= 18)) return onboard(); inGame = true; show('game'); connect(); };
// ---- profil: jins + tug'ilgan sana (kun / oy / yil), yosh va burj o'zi hisoblanadi ----
const MONS = { uz: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'], ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
const ZD = { ari: ['♈', "Qo'y", 'Овен', 'Aries'], tau: ['♉', 'Buzoq', 'Телец', 'Taurus'], gem: ['♊', 'Egizaklar', 'Близнецы', 'Gemini'], can: ['♋', 'Qisqichbaqa', 'Рак', 'Cancer'], leo: ['♌', 'Arslon', 'Лев', 'Leo'], vir: ['♍', 'Parizod', 'Дева', 'Virgo'],
  lib: ['♎', 'Tarozi', 'Весы', 'Libra'], sco: ['♏', 'Chayon', 'Скорпион', 'Scorpio'], sag: ['♐', "O'qotar", 'Стрелец', 'Sagittarius'], cap: ['♑', "Tog' echkisi", 'Козерог', 'Capricorn'], aqu: ['♒', "Qovg'a", 'Водолей', 'Aquarius'], pis: ['♓', 'Baliqlar', 'Рыбы', 'Pisces'] };
const ZDR = [['cap', 1, 19], ['aqu', 2, 18], ['pis', 3, 20], ['ari', 4, 19], ['tau', 5, 20], ['gem', 6, 20], ['can', 7, 22], ['leo', 8, 22], ['vir', 9, 22], ['lib', 10, 22], ['sco', 11, 21], ['sag', 12, 21], ['cap', 12, 31]];
const zdOf = (m, d) => { for (const [k, mo, dd] of ZDR) if (m < mo || (m === mo && d <= dd)) return k; return 'cap'; };
const zdName = k => { const z = ZD[k]; if (!z) return ''; const L = curLang(); return z[L === 'ru' ? 2 : L === 'en' ? 3 : 1]; };
const zdSym = k => ZD[k] ? ZD[k][0] + '︎' : '';
const tNow = () => { const n = new Date(Date.now() + 5 * 3600000); return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() }; };
const dIn = (y, m) => new Date(Date.UTC(y || 2000, m || 1, 0)).getUTCDate();
let obG = '', obD = 0, obM = 0, obY = 0, obFix = false;
function obAge() { if (!obD || !obM || !obY) return 0; const n = tNow(); return n.y - obY - (n.m < obM || (n.m === obM && n.d < obD) ? 1 : 0); }
function obStrip(id, items, get, set) {   // ‹ [1][2][3]… › — gorizontal tanlov
  const el = $(id); el.innerHTML = `<button class="oba" data-d="-1">‹</button><div class="obt">${items.map(([v, t]) => `<button class="ch" data-v="${v}">${t}</button>`).join('')}</div><button class="oba" data-d="1">›</button>`;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; hap('light');
    if (b.classList.contains('oba')) { const vs = [...el.querySelectorAll('.ch:not(.dis)')].map(x => +x.dataset.v); let i = vs.indexOf(get()); i = i < 0 ? (+b.dataset.d > 0 ? 0 : vs.length - 1) : Math.min(vs.length - 1, Math.max(0, i + +b.dataset.d)); set(vs[i]); }
    else if (!b.classList.contains('dis')) set(+b.dataset.v);
    obDraw(id); };
}
function obCenter(id, smooth) { const t = $(id).querySelector('.obt'), on = t.querySelector('.ch.on'); if (on) t.scrollTo({ left: on.offsetLeft - t.clientWidth / 2 + on.offsetWidth / 2, behavior: smooth ? 'smooth' : 'auto' }); }
function onboard(o) {
  obFix = !!(o && o.fix) || inGame; obG = (me && me.gender) || ''; obD = obM = obY = 0;
  const bd = me && /^(\d{4})-(\d{2})-(\d{2})$/.exec(me.bd || '');
  if (bd) { obY = +bd[1]; obM = +bd[2]; obD = +bd[3]; } else if (me && me.age >= 18) obY = tNow().y - me.age;   // eski o'yinchi: yil yoshdan taxminan
  $('gm').firstChild.innerHTML = I('male', ''); $('gf2').firstChild.innerHTML = I('female', '');
  const N = tNow(), M = MONS[curLang()] || MONS.uz, ys = []; for (let y = 1900; y <= N.y; y++) ys.push([y, y]);
  obStrip('obd', Array.from({ length: 31 }, (_, i) => [i + 1, i + 1]), () => obD, v => obD = v);
  obStrip('obm', M.map((t, i) => [i + 1, t]), () => obM, v => { obM = v; if (obD > dIn(obY, obM)) obD = dIn(obY, obM); });
  obStrip('oby', ys, () => obY, v => { obY = v; if (obD > dIn(obY, obM)) obD = dIn(obY, obM); });
  $('obx').style.display = obFix ? '' : 'none';
  show('ob'); obDraw(); requestAnimationFrame(() => { for (const id of ['obd', 'obm', 'oby']) obCenter(id); if (!obY) { const t = $('oby').querySelector('.obt'), c = $('oby').querySelector('[data-v="2000"]'); if (c) t.scrollLeft = c.offsetLeft - t.clientWidth / 2; } });
}
function obDraw(changed) {
  $('gm').classList.toggle('on', obG === 'm'); $('gf2').classList.toggle('on', obG === 'f');
  const maxD = dIn(obY, obM);
  $('obd').querySelectorAll('.ch').forEach(b => { const v = +b.dataset.v; b.classList.toggle('on', v === obD); b.classList.toggle('dis', !!obM && v > maxD); });
  $('obm').querySelectorAll('.ch').forEach(b => b.classList.toggle('on', +b.dataset.v === obM));
  $('oby').querySelectorAll('.ch').forEach(b => b.classList.toggle('on', +b.dataset.v === obY));
  const a = obAge(), ok = !!(obG && a >= 18 && a <= 110), zk = obD && obM ? zdOf(obM, obD) : '';
  $('obage').innerHTML = a ? `<b class="${a < 18 ? 'bad' : ''}">Yoshingiz: ${a}</b>${zk ? `<span>${zdSym(zk)} ${esc(zdName(zk))}</span>` : ''}${a < 18 ? '<small>O\'yin faqat 18 yoshdan katta bo\'lganlar uchun</small>' : ''}` : `<small>${!obD ? 'Kunni' : !obM ? 'Oyni' : 'Yilni'} tanlang</small>`;
  $('obok').classList.toggle('off', !ok);
  if (changed) obCenter(changed, true);
}
$('gm').onclick = () => { obG = 'm'; obDraw(); hap('light'); }; $('gf2').onclick = () => { obG = 'f'; obDraw(); hap('light'); };
$('obx').onclick = () => { show(inGame ? 'game' : 'msgs'); };
function zdShow(el, k) {   // burj belgisi bosilsa — nomi tepada ko'rinadi
  const big = el.closest('.big'); let t = big.querySelector('.zdp'); if (!t) { t = document.createElement('div'); t.className = 'zdp'; big.appendChild(t); }
  t.innerHTML = `${zdSym(k)} ${esc(zdName(k))}`; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); hap('light'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2400);
}
// ---- birinchi kirishda: asosiy funksiyalar bilan tanishtiruv (bir marta) ----
const TOUR = [
  ['mock1', 'Tezkor javob', "Chatdagi xabarni chapga suring — unga darrov javob yozasiz"],
  ['mock2', 'Belgilab yozish', "Xabar egasining ismiga bosing — @ism qo'yiladi va xabaringiz aynan unga boradi"],
  ['🎁', "Sovg'a va profil", "Avatarga 1 marta bosing — sovg'a, 2 marta — profil. + tugmasi bilan bir nechta odamga birdan sovg'a yuboring"],
  ['👆', 'Xabar menyusi', "Xabarni bosib turing — javob, @belgilash va shaxsiy xabar"],
  ['📆', "Har kuni sovg'a", "Kunlik bonus, g'ildirakda bepul aylantirish va mavsumiy pass — har kuni ball yig'ing"],
  ['👑', 'VIP', "Telegram Premium — avtomatik VIP: chatda emoji, VIP imo-ishoralar, 7-stol"]];
let tourI = 0, tourTry = 0;
function maybeTour() {
  if (!me || me.tour) return; try { if (localStorage.getItem('tour1')) return; } catch {}
  if ($('md').classList.contains('on') || !$('game').classList.contains('on')) { if (++tourTry < 30) setTimeout(maybeTour, 1500); return; }
  tourI = 0; tourDraw();
}
function tourDraw() {
  const [ic, t, x] = TOUR[tourI], last = tourI === TOUR.length - 1;
  const art = ic === 'mock1' ? `<div class="tmock t1"><div class="tbub"><b>Madina</b>Salom! Kim o'ynaydi? 🍾</div><span class="trep">↩</span><i class="tfing"></i></div>`
    : ic === 'mock2' ? `<div class="tmock t2"><div class="tbub"><b class="tnm">Madina</b>Salom hammaga!</div><div class="tinp"><span class="tat">@Madina</span><i class="tcur"></i></div><i class="tfing"></i></div>`
    : `<div class="tico">${emoImg(ic, 'em')}</div>`;
  modal(`<div class="tour" id="tourb">${art}<h4>${t}</h4><p>${x}</p><div class="tdots">${TOUR.map((_, i) => `<i class="${i === tourI ? 'on' : ''}"></i>`).join('')}</div>
    <div class="tbtns">${last ? '' : `<button class="tsk" onclick="tourEnd()">O'tkazib yuborish</button>`}<button class="ob pill3 gr" onclick="${last ? 'tourEnd()' : 'tourGo(1)'}">${last ? 'Boshladik!' : 'Keyingi'}</button></div></div>`, 'tourw');
  const b = $('tourb'); let x0 = null; b.addEventListener('pointerdown', e => { x0 = e.clientX; }); b.addEventListener('pointerup', e => { if (x0 == null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 50) tourGo(d < 0 ? 1 : -1); });
}
function tourGo(d) { const n = tourI + d; if (n < 0) return; if (n >= TOUR.length) return tourEnd(); tourI = n; hap('light'); tourDraw(); }
function tourEnd() { closeM(); me.tour = 1; try { localStorage.setItem('tour1', '1'); } catch {} api('tour').catch(() => {}); }
function ageAsk() {   // eski o'yinchilar (faqat yosh bor, tug'ilgan sana yo'q) — o'yin ichida eslatma
  if (!me || me.bd || !(me.age >= 18) || $('agebar')) return; try { if (sessionStorage.getItem('agebar')) return; } catch {}
  const d = document.createElement('div'); d.id = 'agebar';
  d.innerHTML = `<span class="ab1">${emoImg('📅', 'em')}</span><span class="ab2">Aniqlik maqsadida yoshingizni to'g'irlang</span><button class="ab3" onclick="onboard({fix:1})">To'g'irlash</button><button class="ab4" aria-label="close" onclick="try{sessionStorage.setItem('agebar','1')}catch(e){};this.parentNode.remove()">×</button>`;
  $('game').appendChild(d);
}
$('obok').onclick = async () => {
  if (!obG) return toast('Jinsingizni tanlang'); if (!obD || !obM || !obY) return toast("Tug'ilgan kun, oy va yilni tanlang");
  if (obAge() < 18) return toast("O'yin faqat 18 yoshdan katta bo'lganlar uchun");
  const pad = n => String(n).padStart(2, '0'), r = await api('setprofile', { gender: obG, bd: `${obY}-${pad(obM)}-${pad(obD)}` }); if (!r.ok) return toast(r.msg || 'Xato');
  me = r.me; hap('success', 1); const ab = $('agebar'); if (ab) ab.remove();
  if (obFix && ws && ws.readyState === 1) { show(inGame ? 'game' : 'msgs'); return toast('✅ Saqlandi'); }
  if (MODE === 'msgs' && !inGame) { connect(); openMsgs('msgs'); if (PEER0) setTimeout(() => openDM(PEER0, 'msgs'), 300); } else { inGame = true; show('game'); if (!(ws && ws.readyState === 1)) connect(); else S({ t: 'play' }); }
  if (r.bonus) setTimeout(() => welcome(r.bonus), 700);
};
// yangi kirish bonusi
function welcome(n) {
  modal(`<div style="text-align:center;padding-top:6px"><div style="font-size:64px;line-height:1;animation:bob 1.6s ease-in-out infinite">${emoImg('🎁', 'em')}</div>
  <p class="mt" style="margin:8px 0 2px;font-size:18px;color:var(--ink)">Xush kelibsiz!</p><p style="margin:0 0 10px;font-size:13px;font-weight:700;color:var(--t2)">Yangi o'yinchi sovg'asi</p>
  <div style="font-size:36px;font-weight:700;color:var(--acc);margin-bottom:12px">+${n} ❤</div>
  <button class="ob pill3 gr" onclick="closeM()">O'ynashni boshlash</button></div>`);
  hap('success', 1); sfx('magic'); const [x, y] = ctr($('mb')); emit('confetti', x, y, 12, { up: 4, v0: 2, v1: 6, z0: .12, z1: .24 });
  setTimeout(() => { if (me) { $('sc').textContent = fmtK(me.hearts); const [a, b] = ctr($('hrt')); } }, 400);
}

// ---------- WebSocket ----------
// yangi versiya chiqsa (server yangilansa) — ochiq ilova o'zi yangilanadi; yozayotgan bo'lsa, tugatguncha kutadi
let appV0 = '';
function appVer(v) {
  if (!v) return; if (!appV0) { appV0 = v; return; } if (v === appV0) return;
  try { if (sessionStorage.getItem('appv') === v) return; sessionStorage.setItem('appv', v); } catch {}
  const busy = () => { const a = document.activeElement, i = $('inp'); return (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) || (i && i.value.trim()) || (room && room.state === 'spin'); };
  const go = () => { if (busy()) return setTimeout(go, 3000); toast('🔄 Yangilanmoqda...'); keepRoom(); setTimeout(() => location.reload(), 700); }; go();
}
// barqaror ulanish: jim qolgan (o'lik) ulanishni tez aniqlash, darhol qayta ulanish, uzilish paytidagi xabarlarni saqlab yuborish
let wsTry = 0, wsLast = 0, wsQ = [], wsUp = false, wsWake = 0;
function connect() {
  clearTimeout(connect.t); const old = ws;
  if (old && old.readyState <= 1) { old.gone = 1; try { old.close(); } catch {} }
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); const w = ws; wsLast = Date.now(); wsUp = false;
  const ct = setTimeout(() => { if (w === ws && !wsUp) wsDrop(w, 1); }, 9000);   // server javob bermasa — qayta urinamiz
  w.onopen = () => { wsLast = Date.now(); w.send(JSON.stringify({ t: 'auth', initData, noJoin: !inGame, room: inGame ? lastRoomId() : 0 })); };
  w.onmessage = e => { if (w !== ws) return; wsLast = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'pong') return;
    if (m.t === 'hello') { clearTimeout(ct); wsUp = true; wsTry = 0; offHide(); setTimeout(wsFlush, 60); }
    try { on(m); } catch (er) { console.error(er); } };
  w.onclose = () => { clearTimeout(ct); wsDrop(w); };
  w.onerror = () => {};
}
function wsDrop(w, kill) {
  if (w !== ws || w.gone) return; w.gone = 1; wsUp = false; if (kill) { try { w.close(); } catch {} }
  if (w.final) return;
  offSoon(); const d = [250, 800, 1500, 2500, 4000][wsTry++] || 5000; clearTimeout(connect.t); connect.t = setTimeout(connect, d);
}
// oxirgi stol: qayta ulanganda (yoki ilova yangilanganda) shu stolga qaytamiz
// oddiy kirishda — tasodifiy stol; faqat ilovani o'zimiz yangilaganda (qayta ulanish / yangi versiya) — oxirgi stolga
let bootRoom = 0; try { bootRoom = +sessionStorage.getItem('rlRoom') || 0; sessionStorage.removeItem('rlRoom'); } catch {}
function lastRoomId() { return (room && room.id) || bootRoom || 0; }
function keepRoom() { try { const id = lastRoomId(); if (id) sessionStorage.setItem('rlRoom', id); } catch {} }
// ulanish uzilsa: pastdan animatsiyali oyna (1.5 s dan uzoq davom etsa) — «Qayta ulanish» ilovani yangilab oxirgi stolga kiritadi
let offT = 0;
function offSoon() { if (offT || ($('offl') && $('offl').classList.contains('on'))) return; offT = setTimeout(() => { offT = 0; if (!wsUp && ws && !ws.final) offShow(); }, 1500); }
function offShow() {
  let o = $('offl');
  if (!o) { o = document.createElement('div'); o.id = 'offl';
    o.innerHTML = `<div class="ofc"><div class="ofi"><svg viewBox="0 0 48 48"><path class="w3" d="M6 19a26 26 0 0 1 36 0"/><path class="w2" d="M12 25.5a17.5 17.5 0 0 1 24 0"/><path class="w1" d="M18 32a9 9 0 0 1 12 0"/><circle cx="24" cy="38" r="2.6"/><path class="sl" d="M10 8l28 34"/></svg></div>
      <p class="oft">Ulanish uzildi</p><p class="ofs">Qayta ulanmoqda<span class="dts"><i>.</i><i>.</i><i>.</i></span></p>
      <button class="ob pill3 gr" id="ofb">${I('h_refresh', '')} Qayta ulanish</button></div>`;
    document.body.appendChild(o);
    $('ofb').onclick = () => { hap('medium'); keepRoom(); o.classList.add('go'); setTimeout(() => location.reload(), 250); };
  }
  void o.offsetWidth; o.classList.add('on'); hap('warning', 1);
}
function offHide() { clearTimeout(offT); offT = 0; const o = $('offl'); if (o && o.classList.contains('on')) { o.classList.remove('on'); toast('✅ Ulanish tiklandi'); } }
function wsFlush() { const now = Date.now(), q = wsQ.filter(x => now - x.at < 20000); wsQ = []; for (const x of q) S(x.o); }
const WSQ = new Set(['chat', 'dm', 'dmEdit', 'dmReact', 'dmRead', 'gift', 'gesture', 'save', 'theme', 'bottle', 'play', 'switch']);
const S = o => { if (ws && ws.readyState === 1 && wsUp) { ws.send(JSON.stringify(o)); return true; }
  if (WSQ.has(o.t) && ws && !ws.final) { wsQ.push({ o, at: Date.now() }); if (wsQ.length > 30) wsQ.shift(); wsWakeUp(); } return false; };
// yurak urishi: 10 s jimlikda tekshiruv yuboramiz, 25 s javob bo'lmasa ulanish o'lik — yangisini ochamiz
setInterval(() => { const w = ws; if (!w || w.final || w.gone || !wsUp) return; const q = Date.now() - wsLast;
  if (q > 25000) wsDrop(w, 1); else if (q > 10000) { try { w.send('{"t":"ping"}'); } catch {} } }, 5000);
// ilova qayta ochilganda / internet qaytganda — kutmasdan tekshiramiz
function wsWakeUp() {
  const w = ws; if (!w || w.final) return; const now = Date.now(); if (now - wsWake < 1500) return; wsWake = now;
  if (w.gone || w.readyState >= 2) { wsTry = 0; clearTimeout(connect.t); return connect(); }
  if (w.readyState === 1 && wsUp && now - wsLast > 3000) { const t0 = wsLast; try { w.send('{"t":"ping"}'); } catch {} setTimeout(() => { if (w === ws && wsLast === t0) { wsTry = 0; wsDrop(w, 1); } }, 2500); }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wsWakeUp(); });
addEventListener('online', wsWakeUp); addEventListener('focus', wsWakeUp); addEventListener('pageshow', wsWakeUp);
try { tg && tg.onEvent && tg.onEvent('activated', wsWakeUp); } catch {}
const pl = uid => room && room.seats.find(p => p && p.id === uid);
// to'rtburchak perimetr bo'ylab 12 o'rin
const SP = [[38, 21], [62, 21], [85, 19.5], [85, 40], [85, 60.5], [85, 81], [62, 88], [38, 88], [15, 81], [15, 60.5], [15, 40], [15, 19.5]];   // yon ustunlar teng oraliqda (1.5× profillar sig'adi)
const isCar = e => gifts.some(g => g.e === e && g.car);
const decoHtml = uid => { const d = room && room.deco && room.deco[uid]; return d ? ['hat', 'drk', 'oth'].map(s => d[s] ? `<img class="dc ${s}${d[s].m ? ' mono' : ''}${isCar(d[s].e) ? ' car' : ''}" src="${esc(d[s].e)}" alt="">` : '').join('') : ''; };
const lipHtml = uid => room && room.lips && room.lips[uid] ? kissImg('lip') : '';
function layout() {
  const t = $('tbl'), W = t.clientWidth, H = t.clientHeight; if (!W || !H) return;
  t.style.setProperty('--ss', Math.max(30, Math.min(W * .2175, H * .205 - 16, 105)) + 'px');   // profillar 1.5× (10 → 15); balandlik yetmasa — ism sig'adigan qilib   // past stolda ham ism va o'rindiqlar ustma-ust tushmasin
  t.style.setProperty('--fw', Math.min(W * .5, H * .6, 250) + 'px');
  const bw = Math.max(18, Math.min(W * .083, H * .086, 42)), b = $('btl'); b.style.width = bw + 'px'; b.style.marginLeft = -bw / 2 + 'px'; b.style.marginTop = -(bw * 3.04) / 2 + 'px'; b.style.height = bw * 3.04 + 'px';   // quti balandligi aniq (eski WebView'da aspect-ratio bo'lmasa ham butilka markazda)
  // fon doirasi (deco) butilka markaziga moslanadi: stol tepadan surilgan bo'lsa ham doira — aynan butilka atrofida
  const tw = $('tw'), cx = t.offsetLeft + W / 2, cy = t.offsetTop + H * .545, TH = tw.clientHeight || H;
  tw.style.setProperty('--bcx', cx + 'px'); tw.style.setProperty('--bcy', cy + 'px'); tw.style.setProperty('--fwp', Math.min(W * .5, H * .6, 250) + 'px'); tw.style.setProperty('--dsz', Math.max(TH * 1.15, cy * 2, (TH - cy) * 2, tw.clientWidth) + 'px');
  if (room && room.state === 'turn') hint(room.turn); stPos(); geoReset();
}
try { new ResizeObserver(layout).observe($('tbl')); } catch { addEventListener('resize', layout); }
// o'rindiqlar: faqat O'ZGARGAN o'rindiq qayta chiziladi (har raunddan keyin 12 tasini qaytadan qurish qotishga sabab edi)
function drawSeats() {
  const t = $('tbl'), old = seatEls.filter(e => e && e.isConnected && e.parentNode === t); seatEls = [];
  const prev = drawSeats.p || {}, cur = {}, byIx = []; old.forEach(e => { if (e._ix !== undefined) byIx[e._ix] = e; });
  t.querySelectorAll('.seat').forEach(e => { if (!old.includes(e)) e.remove(); });
  room.seats.forEach((p, i) => {
    if (p) cur[p.id] = 1;
    const cls = 'seat' + (p ? '' : ' empty') + (p && p.vip ? ' vip' : '') + (p && frameOk(p.frame) ? ' hasfr' + (frameRound(p.frame) ? ' fround' : '') + (frameNamed(p.frame) ? ' fnamed' : '') : '');
    const hid = !!(p && vipHide.has(p.id)), q = SP[i] || [50, 50], top = q[1] > 70 ? `min(${q[1]}%, calc(100% - var(--ss, 60px) * .62 - 24px))` : q[1] + '%';   // pastki qator: ism kesilmasin
    const html = p ? `${av(p).replace(/<\/div>$/, marksHtml(p.id) + '</div>')}${p.frame ? frameSvg(p.frame, '', p.name) : ''}${(room.kc || {})[p.id] ? `<div class="kb"><b>${fmtK(room.kc[p.id])}</b></div>` : ''}${lipHtml(p.id)}${decoHtml(p.id)}${p.nn && npMeta(p.nn) ? `<div class="nm nmp">${nnHtml(p.nn, p)}</div>` : `<div class="nm">${label(p)}</div>`}` : '<div class="ph"></div>';
    const sig = cls + '|' + top + '|' + hid + '|' + (p ? p.id : '') + '|' + html.replace(/\bfr\d+/g, 'fr');
    let e = byIx[i];
    if (e && e._sig === sig) { byIx[i] = null; seatEls[i] = e; if (p) e.onclick = () => seatTap(p); if (!hid && e.style.visibility === 'hidden') e.style.visibility = ''; return; }
    e = document.createElement('div'); e._sig = sig; e._ix = i;
    e.className = cls + (p && !prev[p.id] ? ' nw' : '');
    if (hid) e.style.visibility = 'hidden';
    e.style.left = q[0] + '%'; e.style.top = top; e.innerHTML = html;
    if (p) { e.dataset.uid = p.id; e.onclick = () => seatTap(p); }
    if (byIx[i]) { byIx[i].replaceWith(e); byIx[i] = null; } else t.appendChild(e); seatEls[i] = e;
  });
  byIx.forEach(e => e && e.remove());
  drawSeats.p = cur; geoReset(); mark(); hdr(); kickTick(); requestAnimationFrame(clampNames); stPos(); clearTimeout(stPos.t); stPos.t = setTimeout(stPos, 600);
}
// stoldagi ism ramkasi stol chetidan chiqib ketmasin
function clampNames() {
  const tr = $('tbl').getBoundingClientRect();
  document.querySelectorAll('#tbl .nm.nmp').forEach(n => { n.style.marginLeft = '0px'; const r = n.getBoundingClientRect(); let dx = 0;
    if (r.right > tr.right - 3) dx = tr.right - 3 - r.right; if (r.left + dx < tr.left + 3) dx = tr.left + 3 - r.left; if (dx) n.style.marginLeft = dx + 'px'; });
}
addEventListener('resize', () => requestAnimationFrame(clampNames));
// 1-bosish: o'zingiz — animatsiyali emoji, boshqa odam — sovg'a. 2-bosish: profil menyusi
function seatTap(p) {
  const on = $('stk').classList.contains('on'); hap('light');
  if (on && tab === 'gift' && selMode) return selToggle(p);   // ko'p kishiga sovg'a: bosib belgilash / belgini olish
  if (p.id === me.id) return on && tab === 'gest' ? profile(p) : openTray('gest');
  if (on && tab === 'gift' && giftTo && !giftTo.grp && giftTo.id === p.id) return profile(p);
  giftTo = p; openTray('gift');
}
const seatEl = uid => seatEls.find(e => e && e.dataset.uid === uid);
function selToggle(p) {
  if (p.id === me.id) return toast("O'zingizni belgilab bo'lmaydi");
  const i = giftSel.indexOf(p.id);
  if (i >= 0) giftSel.splice(i, 1);
  else { if (giftSel.length >= SELMAX) return toast(`Ko'pi bilan ${SELMAX} kishi`); giftSel.push(p.id); }
  hap(i >= 0 ? 'light' : 'medium'); markSel(); buildTray();
}
function markSel() { seatEls.forEach((e, i) => { if (!e) return; const p = room && room.seats[i]; e.classList.toggle('gsel', !!(selMode && p && giftSel.includes(p.id))); e.classList.toggle('gpick', !!(selMode && p && p.id !== me.id)); }); }
function selStart() {   // «+»: birinchi tanlangan odam avtomatik belgilanadi, yana 10 tagacha qo'shish mumkin
  selMode = true; giftSel = giftTo && !giftTo.grp && pl(giftTo.id) && giftTo.id !== me.id ? [giftTo.id] : []; hap('medium'); markSel(); buildTray();
  toast(`Stoldagi odamlarni bosib belgilang (yana ${SELMAX - giftSel.length} tagacha)`);
}
const grpIds = k => room ? room.seats.filter(p => p && p.id !== me.id && (k === '@all' || p.gender === k[1])).map(p => p.id) : [];
function selGrp(k) {
  const ids = grpIds(k), q = GRP[k]; if (!ids.length) return toast(k === '@f' ? "Stolda qizlar yo'q" : k === '@m' ? "Stolda yigitlar yo'q" : "Stolda boshqa o'yinchi yo'q");
  const all = ids.every(id => giftSel.includes(id));
  if (all) giftSel = giftSel.filter(id => !ids.includes(id));
  else for (const id of ids) if (!giftSel.includes(id) && giftSel.length < SELMAX) giftSel.push(id);
  hap('medium'); markSel(); buildTray(); if (!all) toast(`${q[2]}: ${ids.length} kishi belgilandi`);
}
function selEnd() { selMode = false; const f = giftSel.map(pl).find(Boolean); giftSel = []; if (f) giftTo = f; markSel(); buildTray(); }
const WOODS = ['season', 'wood', 'oak', 'mahog', 'planks', 'xmas1', 'xmas2', 'wood0', 'birch', 'wood2'];   // yog'och fonlar — The Spin uslubi (o'yma gul, to'q sariq tugmalar)
// butilka ostidagi taglik: fasl fonida — o'sha faslga mos (muz, gulchambar, daraxt kesmasi, jez patnis ...), boshqa fonlarda — o'yma gul
function roseSet(th0) { const rs = $('rose'); if (!rs) return; const ss = document.documentElement.dataset.season, pl = th0 === 'season' && ss && ss !== 'none';
  const want = pl ? `img/season/plate_${ss}.webp?v=2612061` : 'img/ui/rose.webp?v=2612013'; $('tw').classList.toggle('splate', !!pl); if (rs.getAttribute('src') !== want) rs.src = want; }
function hdr() { if (!room) return; const TH = (me && me.myTh) || room, th0 = TH.theme && TH.theme !== 'auto' ? TH.theme : document.documentElement.dataset.season && document.documentElement.dataset.season !== 'none' ? 'season' : 'wood'; $('tn').textContent = room.name || room.id; $('tbn').dataset.l = Math.min(8, String(room.name || room.id).length);   /* uzun raqam/nom — kichikroq shrift */ $('tbn').classList.toggle('nmd', !!room.name); $('tlk').innerHTML = room.locked ? I('lock') : ''; $('tw').dataset.th = th0; $('tw').classList.toggle('wd', WOODS.includes(th0)); roseSet(th0); $('tw').style.setProperty('--bgimg', TH.theme === 'img' && TH.img ? `url("${TH.img}")` : 'none'); }
function mark() { markSel(); seatEls.forEach((e, i) => { const p = room.seats[i]; e.classList.toggle('turn', !!p && p.id === room.turn && room.state !== 'choose'); e.classList.toggle('tg', !!p && p.id === room.target && room.state === 'spin'); }); }
let botRot = 0;
const ctr = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
// o'lchamlar keshi: ko'p sovg'a ketma-ket kelganda har biri uchun sahifani qayta o'lchamaymiz (qotmasin)
const GEO = { t: 0, m: new Map() };
const geo = (k, f) => { const now = performance.now(); if (now - GEO.t > 4000) { GEO.m.clear(); GEO.t = now; } if (!GEO.m.has(k)) GEO.m.set(k, f()); return GEO.m.get(k); };   // stol o'lchami o'zgarsa (layout/drawSeats/resize) — geoReset
const geoReset = () => { GEO.m.clear(); GEO.t = 0; };
addEventListener('resize', geoReset);
const seatXY = uid => geo('c' + uid, () => { const e = seatEl(uid); return e ? ctr(e) : ctr($('tbl')); });
const seatRect = uid => geo('r' + uid, () => { const e = seatEl(uid); return e ? e.getBoundingClientRect() : null; });
const angTo = uid => { const [sx, sy] = seatXY(uid), [bx, by] = geo('btl', () => ctr($('btl'))); return (Math.atan2(sx - bx, -(sy - by)) * 180 / Math.PI + 360) % 360; };
function setBottle(rot, ms) { const b = $('btl'); b.style.transition = ms ? `transform ${ms}ms cubic-bezier(.12,.6,.1,1),opacity .35s` : 'opacity .35s'; b.style.transform = `rotate(${rot}deg)`; }
const status = (t, pulse) => { const s = $('st'); status.c = pulse ? 'pulse' : 'fi';
  if (s.textContent !== t) { s.textContent = t; s.className = ''; stPos(); cancelAnimationFrame(status.r); status.r = requestAnimationFrame(() => { status.r = requestAnimationFrame(() => { status.r = 0; s.className = status.c; }); }); }
  else if (!status.r) s.className = status.c; };
// holat yozuvi o'yinchilar ismi ustiga tushmasin: odatiy joyi band bo'lsa — butilka aylanasidan tepada yoki pastda bo'sh joyga
function stPos() {
  cancelAnimationFrame(stPos.r); stPos.r = requestAnimationFrame(() => {
    const s = $('st'), t = $('tbl'), b = $('btl'); if (!s || !t || !b || !s.textContent.trim()) return;
    s.removeAttribute('data-p'); const tr = t.getBoundingClientRect(); if (!tr.height) return;
    const rg = document.createRange(); rg.selectNodeContents(s); const tb = rg.getBoundingClientRect(), sr = s.getBoundingClientRect();
    const th = tb.height || 18, cx = sr.left + sr.width / 2, x0 = cx - tb.width / 2 - 4, x1 = cx + tb.width / 2 + 4;
    const box = geo('stbox', () => { const a = []; seatEls.forEach(e => { if (!e || e.classList.contains('empty')) return; a.push(e.getBoundingClientRect()); e.querySelectorAll('.nm').forEach(n => a.push(n.getBoundingClientRect())); }); return a; });
    const br = geo('btlR', () => b.getBoundingClientRect()), cy = br.top + br.height / 2, R = (parseFloat(b.style.width) || 30) * 1.55 + 4;
    const cost = y => { let c = 0; for (const r of box) { const w = Math.min(x1, r.right) - Math.max(x0, r.left), h = Math.min(y + th, r.bottom) - Math.max(y, r.top); if (w > 0 && h > 0) c += w * h; }
      if (y < tr.top + 2) c += (tr.top + 2 - y) * 999; if (y + th > tr.bottom - 2) c += (y + th - tr.bottom + 2) * 999; return c; };
    const C = [tb.top, cy - R - th, cy + R].map(y => [y, cost(y)]); let best = C[0]; for (const c of C) if (c[1] < best[1] - 1) best = c;
    if (best !== C[0]) { s.style.setProperty('--sty', (best[0] - tr.top - (tb.top - sr.top)) + 'px'); s.dataset.p = 1; }
  });
}
// "Butilkani aylantiradi" — aylantiruvchi tomonga ko'rsatkich
function hint(uid) {
  const h = $('hint'), i = room ? room.seats.findIndex(p => p && p.id === uid) : -1;
  if (i < 0 || uid === me.id) { h.style.display = 'none'; return; }
  const [sx, sy] = SP[i], hx = sx + (50 - sx) * .62, hy = sy + (54.5 - sy) * .62,   /* katta o'rindiqlar: ko'rsatkich markazga yaqinroq */ W = $('tbl').clientWidth, H = $('tbl').clientHeight;
  const a = Math.atan2((sy - hy) * H, (sx - hx) * W) * 180 / Math.PI;
  h.style.left = hx + '%'; h.style.top = hy + '%'; h.style.setProperty('--a', a + 'deg');
  h.innerHTML = (window.I18N_TR ? I18N_TR('Butilkani<br>aylantiradi') : 'Butilkani<br>aylantiradi') + '<i>➜</i>'; h.style.display = 'block';
}
function countdown(ms) { clearInterval(ptimer); const end = Date.now() + ms; const f = () => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); $('pn').textContent = s; if (!s) clearInterval(ptimer); }; f(); ptimer = setInterval(f, 250); }
function pairShow(a, b) {
  const A = pl(a), B = pl(b); $('pa').innerHTML = A ? av(A) + lipHtml(a) : ''; $('pb').innerHTML = B ? av(B) + lipHtml(b) : '';
  $('a1').classList.remove('on'); $('a2').classList.remove('on'); $('pair').style.display = 'block'; $('flw').style.opacity = .35;
  for (const u of [a, b]) { const e = seatEl(u); if (e) e.style.opacity = .25; }
}
const pairHide = () => { $('pair').style.display = 'none'; $('act').style.display = 'none'; $('pn').textContent = ''; $('flw').style.opacity = 1; seatEls.forEach(e => e && (e.style.opacity = '')); };
let chReply = null; const menMap = new Map();   // ism -> uid (belgilangan o'yinchilar)
const NC = ['#ff8e86', '#f5b85c', '#7fd88f', '#6cc3ff', '#b59cff', '#ff9fd0', '#5fdccb', '#ffb37a'];
const nameCol = (uid, b) => b ? b.c : NC[[...String(uid)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 0) % NC.length];
const hm = t => { const d = t ? new Date(t) : new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function addMsg(m) {
  if (me.blk && me.blk.includes(m.uid)) return;   // shaxsan bloklangan odam xabari ko'rinmaydi
  const d = document.createElement('div'), mine = m.uid === me.id, ment = (m.men || []).some(x => x.id === me.id);
  const prev = $('chat').lastElementChild, cont = !!(prev && prev.classList.contains('cm') && prev.dataset.uid === m.uid);
  d.className = 'cm' + (mine ? ' mine' : '') + (ment ? ' ment' : '') + (cont ? ' cont' : ''); d.dataset.id = m.id || ''; d.dataset.uid = m.uid;
  if (cont) prev.classList.add('grp');
  const p = pl(m.uid) || { id: m.uid, name: m.name, photo: '' }; const b = (m.badges || []).find(x => x.t !== 'TOP'); const col = nameCol(m.uid, b);
  const one = !m.rp && oneEmoji(m.text);   // faqat bitta emoji — Telegram'dagidek katta animatsiya; 2+ emoji — oddiy
  let tx = one ? `<span class="bige" data-e="${esc(m.text.trim())}">${iosEmo(m.text.trim()).replace('class="iew"', 'class="iew once"')}</span>` : emoHtml(esc(m.text)); for (const x of m.men || []) tx = tx.split(esc('@' + x.n)).join(`<span class="mn">@${esc(x.n)}</span>`);
  const rq = m.rp ? `<div class="rq"><b>${esc(m.rp.n)}</b>${emoHtml(esc(m.rp.t))}</div>` : '', body = `${rq}<div class="tx">${tx}<span class="tm">${hm(m.at)}</span></div>`;
  const NP = m.np && npMeta(m.np), circ = NP && NP.length > 7;   // ism ramkasi — xabarning o'zini o'rab turadi
  if (NP) d.classList.add('npx');
  d.innerHTML = NP
    ? `${mine ? '' : `<div class="a"${circ ? ' style="visibility:hidden"' : ''}>${av(p)}</div>`}<div class="t">${cont ? '' : `<b style="color:${esc(col)}" class="who npn">${esc(m.name)}</b>`}${npBubble(m.np, body, p)}</div>`
    : `${mine ? '' : `<div class="a">${av(p)}</div>`}<div class="t">${mine || cont ? '' : `<b style="color:${esc(col)}" class="who">${esc(m.name)}</b>`}${body}</div>`;
  if (!mine) { d.querySelector('.a').onclick = e => { e.stopPropagation(); const q = pl(m.uid); if (q) profile(q); }; const w = d.querySelector('.who'); if (w) w.onclick = e => { e.stopPropagation(); mention(m.uid, m.name); }; }
  const t = d.querySelector('.t'); t.onclick = () => chatAct(m);
  swipeReply(t, () => { chAct.m = m; chSetReply(m.id); }, () => chatAct(m));
  if (one) d.classList.add('bigm');
  push(d, m.uid); if (one) { const be = d.querySelector('.bige'); tgMount(be, 1); be.onclick = e => { e.stopPropagation(); be.innerHTML = iosEmo(be.dataset.e).replace('class="iew"', 'class="iew once"'); tgMount(be, 1); }; } if (NP) { d.querySelectorAll('.npb').forEach(npFit); const c = $('chat'); c.scrollTop = c.scrollHeight; }
  if (ment) { sfx('bell'); hap('medium'); }
}
function mention(uid, name) { if (uid === me.id) return; const i = $('inp'), tag = '@' + name + ' '; menMap.set(name, uid); if (!i.value.includes('@' + name)) i.value = (i.value + (i.value && !i.value.endsWith(' ') ? ' ' : '') + tag).slice(0, 200); i.focus(); hap('light'); }
function chatAct(m) {
  const mine = m.uid === me.id;
  modal(`<p class="mt">${esc(m.name)}</p><p style="text-align:center;font-size:13px;font-weight:700;color:var(--t2);margin:-4px 0 12px">${emoHtml(esc(String(m.text).slice(0, 120)))}</p>
  <button class="ob pill3 bl" onclick="chSetReply(${JSON.stringify(m.id)});closeM()">↩ Javob berish</button>
  ${mine ? '' : `<button class="ob pill3" onclick="closeM();mention('${esc(m.uid)}',${esc(JSON.stringify(m.name))})">@ Belgilash</button><button class="ob pill3 gr" onclick="openDM('${esc(m.uid)}')">✉ Shaxsiy xabar</button>`}`);
  chAct.m = m;
}
const chAct = {};
function chSetReply(id) { const m = chAct.m; if (!m || m.id !== id) return; chReply = m; const r = $('rbar'); r.innerHTML = `${I('reply', 'rpi')}<div><b>${esc(m.name)}</b><span>${emoHtml(esc(String(m.text).slice(0, 80)))}</span></div><button class="b3 rd" onclick="chReply=null;$('rbar').classList.remove('on')">${I('close', '')}</button>`; r.classList.add('on'); $('inp').focus(); }
// chat: yangi qator darhol qo'shiladi, pastga aylantirish esa kadrda BIR marta (har xabarda sahifani majburan o'lchamaymiz — qotmasin)
let chR = 0; const chatDown = () => { if (chR) return; chR = requestAnimationFrame(() => { chR = 0; const c = $('chat'); c.scrollTop = c.scrollHeight; }); };
function push(d, uid) { const c = $('chat'); c.appendChild(d); if (c.children.length > 92) while (c.children.length > 80) c.firstChild.remove(); chatDown(); if (uid !== me.id && ($('stk').classList.contains('on') || $('emo').classList.contains('on'))) $('newm').classList.add('on'); }
function sys(t, cls = '') { const d = document.createElement('div'); d.className = 'sysm ' + cls; d.innerHTML = emoHtml(esc(t)); push(d, ''); }
const WAITTXT = { f: "Qizlarni kutyapmiz\no'yinni boshlash uchun", m: "Yigitlarni kutyapmiz\no'yinni boshlash uchun", '': "O'yinchilar kutilmoqda..." };
const waitStatus = need => { const s = $('st'); status(WAITTXT[need || ''] || WAITTXT['']); s.style.whiteSpace = 'pre-line'; };

function on(m) {
  switch (m.t) {
    case 'hello': appVer(m.ver); preloadAll(m); GU = m.gu || GU; FREE = !!m.free; HBS = m.hb || null; if (m.me && m.hb) m.me.freeUntil = m.hb.freeUntil || 0; setTimeout(frcTick, 300); if (!hbAuto++) setTimeout(hbOpenAuto, 400); if (m.lgLast) setTimeout(() => whenFree(() => lgResult(m.lgLast)), 2600); mbotName = m.mbot || ''; promoList = m.promos || []; setTimeout(promoShowAll, 4500); setTimeout(ageAsk, 2500); setTimeout(maybeTour, 3200); warmUp(); if (window.Season && m.season) Season.set(m.season, m.sbg); me = m.me; me.blk = m.blk || []; imgMapsSet(m); if (typeof dmBadge === 'function') { dmUnread = m.dmu || 0; dmBadge(); } gifts = m.gifts; gestures = m.gestures || []; levels = m.levels; $('sc').textContent = fmtK(me.hearts); rkSet(); buildTray(); applyIcons(m.icons); if (!dailyCheck.done) { dailyCheck.done = 1; setTimeout(dailyCheck, 3200); }
      api('mlist', { tab: 'fav' }).then(r => { if (r.ok) mfav = r.fav; }); api('wheel').then(r => { if (r.ok) $('wdot').classList.toggle('on', !!r.free); }); break;
    case 'costs': { const n = Date.now(); cost = { k: m.k, s: m.s, min: m.min, kAt: n + (m.kf || 0), sAt: n + (m.sf || 0) }; kickTick(); break; }
    case 'profile': ws.final = 1; onboard(); break;
    case 'subreq': ws.final = 1; subGate(m); break;
    case 'subask': subAsk(m); break;
    case 'subok': toast(`📢 ${m.ch} kanaliga obuna uchun +${m.got} ❤!`); sfx('coin'); break;
    case 'dm': case 'dmEdit': case 'dmReact': case 'dmRead': if (typeof dmOn === 'function') dmOn(m); break;
    case 'lp': if (me) me.lp = m.v; break;
    case 'hb': HBS = Object.assign(HBS || {}, m); if (me) me.freeUntil = m.freeUntil || 0; frcTick(); if (m.got) { setHearts(m.hearts); toast(`⏱ ${hrsTxt(m.got.h)} o'yinda — +${fmtK(m.got.mb)} mrbon!${m.got.free ? ` 🎉 ${m.got.free} daqiqa hamma narsa bepul!` : ''}`); sfx('coin'); hap('success', 1); if ($('md').classList.contains('on') && $('mb').querySelector('.hbw')) hbUI(); } break;
    case 'ap': if (HBS) HBS.ap = m.v; break;
    case 'hbres': hbResShow(m); break;
    case 'free': FREE = !!m.on; toast(FREE ? '🎉 Hamma uchun bepul! Hamma narsa ochiq' : 'Bepul rejim tugadi'); if ($('stk').classList.contains('on')) buildTray(); break;
    case 'coins': if (me) me.coins = m.v; if (m.d) toast(m.d > 0 ? `🪙 +${m.d} mrcoin!` : `🪙 ${m.d} mrcoin`); if ($('stk').classList.contains('on') && tab === 'gest') buildTray(); break;
    case 'unlocks': if (me) { me.ug = m.ug || {}; me.ue = m.ue || {}; } if ($('stk').classList.contains('on')) buildTray(); break;
    case 'lgres': whenFree(() => lgResult(m)); break;
    case 'hearts': setHearts(m.v); if (m.d) toast(m.d > 0 ? `❤ +${m.d} mrbon!` : `💔 ${m.d} mrbon`); if (m.d > 0) { const [x, y] = ctr($('hrt')); } break;
    case 'gift': onGift(m); break;
    case 'gesture': onGesture(m); break;
    case 'media': playMedia(m); break;
    case 'rname': if (room && room.hid) { room.name = m.name; hdr(); } break;
    case 'room': room = m; room.deco = room.deco || {}; room.lips = room.lips || {}; room.kc = room.kc || {}; kicks = {}; for (const k of m.kicks || []) kicks[k.uid] = { by: k.by, end: Date.now() + k.ms };
      $('chat').innerHTML = ''; sys(`🍾 ${m.id}-stolga xush kelibsiz! Navbatingiz kelganda butilkaga bosing.`); pairHide(); clearInterval(ptimer); drawSeats(); botRot = 0; setBottle(0, 0);
      $('btl').style.opacity = 1; $('btl').classList.remove('my'); $('hint').style.display = 'none';
      playMedia(m.media || { stop: 1 }); m.chat.forEach(addMsg); $('newm').classList.remove('on');
      if (m.state === 'wait') waitStatus(m.need); else if (m.state === 'turn') { status(''); hint(m.turn); } else status('');
      setBtl(); giftTo = null; buildTray(); { const mp = room.seats.find(x => x && x.id === me.id); if (isBig(mp)) { vipHide.add(mp.id); drawSeats(); setTimeout(() => grandEntry(mp), 350); } } break;
    case 'join': { room.seats[m.seat] = m.p; room.deco = room.deco || {}; room.lips = room.lips || {}; (room.kc = room.kc || {})[m.p.id] = 0; if (m.deco) room.deco[m.p.id] = m.deco; else delete room.deco[m.p.id]; if (m.lips) room.lips[m.p.id] = 1; const big = isBig(m.p) && m.p.id !== me.id; if (big) vipHide.add(m.p.id); drawSeats(); if (big) grandEntry(m.p); } { const [x, y] = seatXY(m.p.id); emit('magic', x, y, 5, { v0: .5, v1: 2.5, g: 0, life: 50 }); } break;
    case 'leave': { const p = room.seats[m.seat]; room.seats[m.seat] = null; if (p) { delete room.deco[p.id]; delete room.lips[p.id]; delete (room.kc || {})[p.id]; delete kicks[p.id]; } if (giftTo && p && giftTo.id === p.id) { giftTo = null; buildTray(); } if (p && giftSel.includes(p.id)) { giftSel = giftSel.filter(x => x !== p.id); buildTray(); } drawSeats(); break; }
    case 'lock': room.locked = m.locked; hdr(); sys(m.locked ? '🔒 Stol qulflandi' : '🔓 Stol ochildi'); break;
    case 'theme': room.theme = m.theme; room.img = m.img || ''; hdr(); if (m.by) sys(`🎨 ${m.by} stol fonini o'zgartirdi`); else if (m.auto) sys("🎨 Stol foni o'z holiga qaytdi"); break;
    case 'myth': if (me) me.myTh = m.th || null; hdr(); toast(m.th ? '🖼 Fon faqat siz uchun qo\'yildi' : '🖼 Stol foni ko\'rinadi'); hap('success'); break;
    case 'mybt': if (me) me.myBt = m.k || ''; setBtl(); if (tab === 'bottle' && $('stk').classList.contains('on')) buildTray(); if ($('md').classList.contains('on') && $('mb').querySelector('.btg')) renderBottles(); toast(m.k ? `🍾 «${m.n}» faqat siz uchun` : '🍾 Stol butilkasi ko\'rinadi'); sfx('pop'); break;
    case 'wait': room.state = 'wait'; room.turn = room.target = null; mark(); clearInterval(ptimer); pairHide(); $('btl').style.opacity = 1; $('btl').classList.remove('my'); $('hint').style.display = 'none'; waitStatus(m.need); break;
    case 'turn': room.state = 'turn'; room.turn = m.uid; room.target = null; mark(); pairHide(); clearInterval(ptimer); $('btl').classList.remove('my'); $('btl').style.opacity = 1; $('st').style.whiteSpace = '';
      if (m.uid === me.id) { const [x, y] = seatXY(me.id); emit('star', x, y, 8, { v0: 1, v1: 3.5, g: 0, life: 55 }); status('Butilkani aylantiring', 1); $('btl').classList.add('my'); hap('medium'); sfx('bell'); $('hint').style.display = 'none'; }
      else { status(''); hint(m.uid); } break;
    case 'spin': $('btl').classList.remove('my'); room.state = 'spin'; room.target = m.to; $('hint').style.display = 'none';
      { const an = angTo(m.to), cu = ((botRot % 360) + 360) % 360; botRot += ((an - cu + 360) % 360) + 360 * m.spins; setBottle(botRot, m.ms); sfx('spin', m.ms); } mark(); status(''); break;
    case 'choose': room.state = 'choose'; room.from = m.from; mark(); $('btl').style.opacity = 0; pairShow(m.from, m.to); countdown(m.ms);
      if (m.from === me.id || m.to === me.id) {
        status('Sizning tanlovingiz'); const a = $('act'); a.style.display = 'flex';
        a.innerHTML = `<button class="pill3 rd" id="k2">🖐 Shapaloq</button><button class="pill3 gr" id="k1">💋 O'pish</button>`;
        $('k1').onclick = () => { hap('success', 1); S({ t: 'choice', v: 'kiss' }); a.style.display = 'none'; };
        $('k2').onclick = () => { hap('heavy'); S({ t: 'choice', v: 'slap' }); a.style.display = 'none'; };
      } else status("Ular o'pishadimi yoki yo'q?"); break;
    case 'chose': {
      const fromA = m.uid === room.from, src = $(fromA ? 'pa' : 'pb'), dst = $(fromA ? 'pb' : 'pa'), nm = (pl(m.uid) || { name: '' }).name;
      if (m.v === 'kiss') { $(fromA ? 'a1' : 'a2').classList.add('on'); flyFx(src, dst, KISS, 'kiss'); }
      else flyFx(src, dst, null, 'slap');
      const meIn = room.from === me.id || room.target === me.id, waiting = $('act').style.display === 'flex';
      if (m.v === 'slap') status(`🖐 ${nm} shapaloq urdi!`);
      else if (m.uid === me.id) status('Javob kutilmoqda...'); else if (waiting) status("Javob qilib o'pasizmi?"); else status(meIn ? `💋 ${nm} sizni o'pdi!` : "Javob qilib o'padimi?");
      break; }
    case 'result': {
      hap(m.kiss ? 'success' : 'warning', 1); clearInterval(ptimer); $('act').style.display = 'none'; $('pn').textContent = '';
      if (m.ka) room.lips[m.to] = 1; if (m.kb) room.lips[m.from] = 1; if (m.kc) Object.assign(room.kc = room.kc || {}, m.kc);
      if (m.kiss) {
        $('a1').classList.add('on'); $('a2').classList.add('on');   // aylanuvchi nurlar va zarrachalar yo'q
      }
      const nA = (pl(m.from) || { name: '' }).name, nB = (pl(m.to) || { name: '' }).name;
      status(m.kiss ? "💋 O'pishdi!" : m.ka ? `💋 ${nA} o'pdi` : m.kb ? `💋 ${nB} o'pdi` : Object.values(m.ch || {}).includes('slap') ? '🖐 Shapaloq!' : "O'pishmadi");
      if (!m.ka && !m.kb) sfx('thud');   // o'pish ovozi — o'pich yetib borganda (bir marta)
      for (const k in m.scores) {
        const p = pl(k), kc = m.kisses ? m.kisses[k] : undefined; if (p) { p.score = m.scores[k]; if (kc !== undefined) { p.kisses = kc; p.stars = Math.floor(kc / 2); } }
        if (k === me.id) { me.score = m.scores[k]; const got = kc !== undefined && kc > (me.kisses || 0); if (kc !== undefined) { me.kisses = kc; me.stars = Math.floor(kc / 2); rkSet(); } if (got) buildTray(); setHearts(m.hearts[k]); }
      }
      setTimeout(() => { pairHide(); drawSeats(); }, 1200); break; }
    case 'kick': sfx('thud'); kicks[m.uid] = { by: m.by, end: Date.now() + m.ms }; sys(`👢 ${m.byName} ${m.name} ni haydamoqchi! ${m.by === me.id ? '' : 'Saqlash uchun 🛡 bosing'}`, 'kick'); drawSeats(); if (m.uid === me.id) { hap('error', 1); toast(`👢 Sizni haydashmoqchi! ${Math.round(m.ms / 1000)} soniya`); } break;
    case 'kickend': delete kicks[m.uid]; drawSeats(); break;
    case 'kickdone': delete kicks[m.uid]; sys(`⛔ ${m.name} stoldan ${m.min} daqiqaga haydaldi`, 'kick'); break;
    case 'saved': sfx('sparkle'); delete kicks[m.uid]; sys(`🛡 ${m.byName} ${m.name} ni saqlab qoldi!`, 'save'); drawSeats(); { const [x, y] = seatXY(m.uid); emit('star', x, y, 10, { v0: 1, v1: 3, g: 0, life: 60 }); } break;
    case 'chat': addMsg(m); break;
    case 'icons': applyIcons(m.icons); break;
    case 'season': if (window.Season) { const was = Season.get(); Season.set(m.s, m.sbg); if (was === m.s) break; if (m.s !== 'none') toast(SEAS_N[m.s] ? SEAS_N[m.s][0] + ' ' + TRf(SEAS_N[m.s][1]) : '🎨'); } break;
    case 'gifts': if (Array.isArray(m.gifts)) { gifts = m.gifts; buildTray(); } break;   // creator narxni o'zgartirdi
    case 'bottles': if (m.bimg) { imgMapsSet({ bimg: m.bimg }); setBtl(); } if (Array.isArray(m.list)) { btList = m.list; if (document.querySelector('#mb .btg')) renderBottles(); } break;
    case 'frimg': imgMapsSet({ fimg: m.map || {} }); drawSeats(); break;
    case 'npimg': imgMapsSet({ npimg: m.map || {} }); drawSeats(); break;
    case 'bottle': if (room) { room.bottle = m.k; room.btBy = { name: m.by, left: m.left }; } setBtl(); if (tab === 'bottle' && $('stk').classList.contains('on')) buildTray(); sys(m.auto ? "🍾 Butilka o'z holiga qaytdi" : `🍾 ${m.by} stolga «${m.n}» butilkasini qo'ydi`); sfx('pop');
      { const b = $('btl'); b.classList.remove('btin'); void b.offsetWidth; b.classList.add('btin'); } if ($('md').classList.contains('on') && document.querySelector('.btg')) { btSel = m.k; renderBottles(); } if (m.uid === me.id) hap('success', 1); break;
    case 'card': if (room && room.seats[m.seat] && room.seats[m.seat].id === m.p.id) { room.seats[m.seat] = m.p; drawSeats(); } if (m.p.id === me.id) { me.frame = m.p.frame; me.np = m.p.np; me.nn = m.p.nn; } break;
    case 'promo': promoPush(m.p); break;
    case 'reme': api('me').then(r => { if (!r.ok) return; me = r.me; if (!staff() && $('md').classList.contains('on') && document.querySelector('#mb .pg, #mb .pl')) closeM(); try { drawSeats(); } catch {} }); break;
    case 'notice': toast(m.msg); if (m.shop) shop(m.msg); else if (m.coins) coinShop(m.msg); else if (m.pass) emoLocked(); break;
    case 'banned': ws.final = 1; show('login'); $('go').style.display = 'none'; $('bar0').style.display = 'none'; $('lmsg').textContent = m.msg || 'Siz bloklangansiz'; break;
    case 'kicked': case 'error': ws.final = 1; show('login'); $('go').style.display = 'none'; $('bar0').style.display = 'none'; $('lmsg').textContent = m.msg || 'Xato'; break;
  }
}
function setHearts(v, pop) {
  me.hearts = v; const t = fmtK(v); $('sc').textContent = t; $('hrt').dataset.l = Math.min(7, t.length);   // uzun son — kichikroq shrift (tugmalar to'silmaydi)
  if ($('stk').classList.contains('on')) buildTray();
}

// ---------- haydash (kick) / saqlash ----------
let ktimer = 0;
function kickTick() {
  const ids = Object.keys(kicks), now = Date.now(), ms = cost.min ? 1 : 1, W = 30000;
  for (const e of seatEls) { if (!e) continue; const u = e.dataset.uid, k = u && kicks[u]; let o = e.querySelector('.kk');
    if (!k) { if (o) o.remove(); continue; }
    const left = Math.max(0, k.end - now), C = 2 * Math.PI * 46;
    if (!o) { o = document.createElement('div'); o.className = 'kk'; o.innerHTML = `<svg class="rg" viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="46"/><circle class="fg" cx="50" cy="50" r="46" stroke-dasharray="${C}"/></svg><div class="bt"></div>`; e.appendChild(o); }
    o.querySelector('.fg').style.strokeDashoffset = C * (1 - left / W); o.querySelector('.bt').innerHTML = Math.ceil(left / 1000) || I('boot');
  }
  const savable = ids.filter(u => kicks[u].by !== me.id && kicks[u].end > now);
  const sv = $('sv'); sv.classList.toggle('on', savable.length > 0); $('svp').textContent = cS() ? '❤' + cS() : 'Bepul';
  clearInterval(ktimer); if (ids.length) ktimer = setInterval(kickTick, 250);
}
$('sv').onclick = () => { const now = Date.now(), ids = Object.keys(kicks).filter(u => kicks[u].by !== me.id && kicks[u].end > now).sort((a, b) => kicks[a].end - kicks[b].end); if (!ids.length) return;
  if (cS() && (me.hearts || 0) < cS()) return shop('Saqlash uchun mrbon yetarli emas'); S({ t: 'save', to: ids[0] }); hap('medium'); };
const cK = () => staff() || Date.now() >= (cost.kAt || 0) ? 0 : cost.k, cS = () => staff() || Date.now() >= (cost.sAt || 0) ? 0 : cost.s;   // bepul vaqt kelgan bo'lsa — 0
const mmss = ms => { const t = Math.ceil(ms / 1000); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
function kickDlg(id) {
  const p = pl(id); if (!p) return toast("O'yinchi stolda emas");
  modal(`<p class="mt">Haydash va saqlash</p><div class="kd"><div class="av">${av(p)}<span class="b3 rd">${I('boot', '')}</span></div>
    <p><b>${esc(p.name)}</b> ni haydaysizmi? U <b>30</b> soniyadan keyin stoldan chiqadi va <b>${cost.min}</b> daqiqa ${room.id}-stolga qayta kira olmaydi.</p></div>
    <p class="warn">DIQQAT! Kimdir saqlab qolsa, haydash ishlamaydi.</p>
    <div class="prc">${I('boot')} Narx: ${cK() ? `<span class="h">❤</span> ${cK()}` : 'Bepul'}</div>
    <p style="text-align:center;font-size:11px;color:var(--t2);font-weight:600;margin:-6px 0 10px">15 daqiqada bir marta bepul${cK() ? ` (yana ${mmss(cost.kAt - Date.now())} dan keyin)` : ''}. Oraliqda — mrbon evaziga, vaqt cheklovisiz: 5, 10, 20, 40 ...</p>
    <div class="two"><button class="pill3 ol" onclick="closeM()">Bekor qilish</button><button class="pill3 rd" onclick="doKick('${esc(id)}')">Haydash</button></div>`);
}
function doKick(id) { if (cK() && (me.hearts || 0) < cK()) return shop('Haydash uchun mrbon yetarli emas'); S({ t: 'kick', to: id }); closeM(); hap('heavy'); }

// ---------- sovg'a / imo-ishora tokchasi ----------
const GRP = { '@m': ['male', 'bl', 'Barcha yigitlar'], '@f': ['female', 'pk', 'Barcha qizlar'], '@all': ['all', 'pu', 'Hammaga'] };
// qulf: 🏆 ligaga chiqqanda yoki 💋 o'pilganda ochiladi; creator/admin ochib bergan bo'lsa — ochiq
const myLg = () => (me && me.lvl) | 0;
const lockMsg = x => {
  if (staff() || (FREE && !x.magic) || (me.ug && me.ug[x.gk])) return ''; const st = Math.floor((me.kisses || 0) / 2);
  if (x.magic) return myLg() >= LGT ? '' : `Sehrli ichimlik faqat ${lgName(LGT)} ligasida ochiladi`;
  if (x.lg && myLg() < x.lg) return `Bu sovg'a «${lgName(x.lg)}» ligasiga chiqqanda ochiladi (siz: ${lgName(myLg())})`;
  if (x.s && st < x.s) return `Bu sovg'a uchun ${x.s} ⭐ kerak (sizda ${st})`; if (x.k && (me.kisses || 0) < x.k) return `Bu sovg'a ${x.k} marta o'pilgandan keyin ochiladi (sizda ${me.kisses || 0})`; return '';
};
const gLock = g => { if (freeU() || (me.ue && me.ue[cpKey(g.e)])) return ''; if (g.vip && !me.vip) return 'vip'; if (g.lg && myLg() < g.lg) return 'lg'; if (g.k && (me.kisses || 0) < g.k) return 'k'; if (g.s && Math.floor((me.kisses || 0) / 2) < g.s) return 's'; return ''; };
const GI = (e, m) => isKis(e) ? kissImg('gi kiss') : String(e).startsWith('img/') ? imgL('gi' + (m ? ' mono' : ''), e) : `<span class="ge">${emoImg(e, '')}</span>`;
function openTray(mode) { tab = mode; if (mode === 'gift' || mode === 'bottle') lqLast = mode; emoOff(); buildTray.open = 1; buildTray(); buildTray.open = 0; imWatch(); $('stk').classList.add('on'); $('cp').classList.add('tray'); $('game').classList.add('tray'); $('newm').classList.remove('on'); lqNav(); }
// Gifts va MrGifts boshida — Musiqa va Video (stolga qo'yish)
function mediaTiles(g) {
  [['music', 'fm', 'Musiqa'], ['video', 'fv', 'Video']].forEach(([k, id, t]) => {
    const x = gifts.find(y => y.kind === k), b = document.createElement('button'); b.className = 'mdt';
    b.innerHTML = `${x ? GI(x.e) : `<span class="gi">${I(k === 'music' ? 'musp' : 'clap', '')}</span>`}<small>${t}${x && !staff() ? ` · <span class="h">❤</span>${x.c}` : ''}</small>`;
    b.onclick = () => { hap('light'); $(id).onclick(); }; g.appendChild(b);
  });
}
// sovg'alar oynasi pastidagi «suyuq oyna» menyu: Gifts (zipdagi sovg'alar) · MrGifts (B-seriya va maxsus) · Bottles
let gsub = 'z';
const isMrGift = x => !!(x.magic || x.kind || /^(?:[ab]\d|mus_|vid_)/.test(x.gk || ''));
const LQ = [['z', 'gift', 'Gifts'], ['mr', 'h_crown', 'MrGifts'], ['bt', 'bottle', 'Bottles']];
function lqNav() {
  const n = $('lqn'); if (!n) return; const show = tab === 'gift' || tab === 'bottle'; n.classList.toggle('on', show); $('stk').classList.toggle('lqo', show || tab === 'gest'); lqCats(); if (!show) return;
  if (!n.dataset.b) {
    n.dataset.b = 1; n.innerHTML = '<i class="lqi"></i>' + LQ.map(([k, ic, t]) => `<button data-k="${k}">${I(ic, '')}<span>${t}</span></button>`).join('');
    n.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k, cur = tab === 'bottle' ? 'bt' : gsub; if (k === cur) return; hap('light');
      if (k === 'bt') openTray('bottle'); else { gsub = k; openTray('gift'); $('sg').scrollTop = 0; } };
  }
  const cur = tab === 'bottle' ? 'bt' : gsub; n.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === cur));
  requestAnimationFrame(() => lqMove(n.querySelector(`button[data-k="${cur}"]`)));   // o'lchash keyingi kadrda — tokcha qurilishi bilan birga majburiy qayta o'lchash bo'lmasin
}
// tanlangan joy suv tomchisidek: avval ikki tugma oralig'iga cho'ziladi, so'ng yangi joyga yig'ilib, biroz tebranib to'xtaydi
// animatsiyali emojilar: toifalar (pastda «suyuq oyna») va hamma qancha ishlatganiga qarab tartib; boshida 4 ta asosiy
let GU = {}, gcSel = 'main';
const GPIN = ['🧽', '😂', '😭', '😴', '🖕'];   // 4 ta asosiy (gubka, kulish, yig'lash, uxlash) + eng ko'p so'ralgani
const GCATL = [['main', '⭐', 'Asosiy'], ['face', '😀', 'Face'], ['hand', '👍', 'Barmoq'], ['heart', '❤️', 'Yurak'], ['other', '🎉', 'Boshqalar'], ['flag', '🇺🇿', 'Bayroq']];
function gestCat(e) {
  const cps = [...String(e)].map(c => c.codePointAt(0)).filter(c => c !== 0xfe0f && c !== 0x200d), c = cps[0] || 0;
  if (cps.some(x => x >= 0x1F1E6 && x <= 0x1F1FF) || c === 0x1F3F3 || c === 0x1F3F4 || c === 0x1F38C || c === 0x1F6A9) return 'flag';
  if ((c >= 0x1F446 && c <= 0x1F450) || (c >= 0x1F590 && c <= 0x1F596) || c === 0x1F64C || c === 0x1F64F || (c >= 0x1F918 && c <= 0x1F91F) || c === 0x1F932 || (c >= 0x1FAF0 && c <= 0x1FAF8) || (c >= 0x270A && c <= 0x270D) || c === 0x261D || c === 0x1F4AA || c === 0x1F485 || c === 0x1F91D) return 'hand';
  if (c === 0x2764 || c === 0x2763 || c === 0x2665 || (c >= 0x1F493 && c <= 0x1F49F) || c === 0x1F5A4 || c === 0x1F90D || c === 0x1F90E || c === 0x1F9E1 || (c >= 0x1FA75 && c <= 0x1FA77) || c === 0x1F48B || c === 0x1F48C || c === 0x1F498) return 'heart';
  if ((c >= 0x1F600 && c <= 0x1F644) || (c >= 0x1F910 && c <= 0x1F917) || (c >= 0x1F920 && c <= 0x1F92F) || (c >= 0x1F970 && c <= 0x1F97A) || c === 0x1F9D0 || (c >= 0x1FAE0 && c <= 0x1FAE8) || c === 0x263A || c === 0x2639 || (c >= 0x1F638 && c <= 0x1F640) || [0x1F47F, 0x1F480, 0x2620, 0x1F47B, 0x1F47D, 0x1F916, 0x1F4A9, 0x1F921, 0x1F479, 0x1F47A, 0x1F925, 0x1F974, 0x1F975, 0x1F976].includes(c)) return 'face';
  return 'other';
}
function gestView() {
  const L = gestures.map((x, i) => ({ x, i, k: cpKey(x.e) })), u = o => GU[o.k] || 0, byUse = (a, b) => u(b) - u(a) || a.i - b.i;
  if (gcSel !== 'main') return L.filter(o => gestCat(o.x.e) === gcSel).sort(byUse);
  const pk = GPIN.map(cpKey), pin = pk.map(k => L.find(o => o.k === k)).filter(Boolean), rest = L.filter(o => !pk.includes(o.k)).sort(byUse);
  return pin.concat(rest.filter(o => u(o)).slice(0, 28), rest.filter(o => !u(o)).slice(0, Math.max(0, 16 - rest.filter(o => u(o)).length)));
}
function lqCats() {
  const n = $('lqc'); if (!n) return; const on = tab === 'gest'; n.classList.toggle('on', on); if (!on) return;
  const have = new Set(gestures.map(x => gestCat(x.e))); have.add('main');
  const cats = GCATL.filter(c => have.has(c[0])), sig = cats.map(c => c[0]).join();
  if (n.dataset.sig !== sig) {
    n.dataset.sig = sig; n.innerHTML = '<i class="lqi"></i>' + cats.map(([k, e, t]) => `<button data-k="${k}">${emoImg(e)}<span>${t}</span></button>`).join('');
    n.onclick = ev => { const b = ev.target.closest('button'); if (!b || b.dataset.k === gcSel) return; gcSel = b.dataset.k; hap('light'); buildTray(); lqCats(); $('sg').scrollTop = 0; };
  }
  if (!have.has(gcSel)) gcSel = 'main';
  n.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === gcSel)); requestAnimationFrame(() => lqMove(n.querySelector(`button[data-k="${gcSel}"]`)));
}
function lqMove(b) {
  const i = b && b.parentNode.querySelector('.lqi'); if (!b || !i || !b.offsetWidth) return;
  const x = b.offsetLeft, w = b.offsetWidth, px = parseFloat(i.dataset.x), pw = parseFloat(i.dataset.w); i.dataset.x = x; i.dataset.w = w; clearTimeout(lqMove.t);
  if (isNaN(px) || (px === x && pw === w)) { i.style.transition = 'none'; i.style.left = x + 'px'; i.style.width = w + 'px'; i.style.transform = 'none'; return; }
  const l = Math.min(x, px), r = Math.max(x + w, px + pw), E = 'cubic-bezier(.3,.7,.4,1)';
  i.style.transition = `left .2s ${E},width .2s ${E},transform .2s ${E}`; i.style.left = l + 'px'; i.style.width = r - l + 'px'; i.style.transform = 'scaleY(.84)';
  lqMove.t = setTimeout(() => { const S2 = 'cubic-bezier(.25,1.45,.45,1)'; i.style.transition = `left .45s ${S2},width .45s ${S2},transform .5s ${S2}`; i.style.left = x + 'px'; i.style.width = w + 'px'; i.style.transform = 'none'; }, 190);
}
// klaviatura: yozayotganda stol KICHRAYMAYDI — stol balandligi muzlatiladi (o'rindiqlar qayta joylanmaydi, fon siljimaydi),
// chat va yozish qatori stolning pastki qismi ustida ixcham turadi
{ const inp = $('inp'), g = $('game'); let kt, baseH = 0;
  const vh = () => window.visualViewport ? Math.min(visualViewport.height, innerHeight + 1) : innerHeight;
  const kbSync = () => { if (document.activeElement !== inp) { baseH = vh(); return; } const o = vh() < baseH - 110; if (g.classList.contains('kbo') !== o) { g.classList.toggle('kbo', o); if (o) requestAnimationFrame(() => { const c = $('chat'); c.scrollTop = c.scrollHeight; }); } };
  inp.addEventListener('focus', () => { clearTimeout(kt); $('cp').classList.add('kbd'); const tw = $('tw');
    if (!g.classList.contains('kbf')) { baseH = vh(); if (tw.offsetHeight) { g.style.setProperty('--twh', tw.offsetHeight + 'px'); g.classList.add('kbf'); } } kbSync(); });
  inp.addEventListener('blur', () => { kt = setTimeout(() => { $('cp').classList.remove('kbd'); g.classList.remove('kbf', 'kbo'); }, 250); });
  addEventListener('resize', kbSync); if (window.visualViewport) visualViewport.addEventListener('resize', kbSync); baseH = vh(); }
function trayOff() { if (selMode) { selMode = false; giftSel = []; markSel(); } $('stk').classList.remove('on'); $('cp').classList.remove('tray'); $('game').classList.remove('tray'); const g = $('grp'); if (g) g.classList.remove('on'); $('newm').classList.remove('on'); }
function buildTray() {
  if (!me) return; if (!buildTray.open && !$('stk').classList.contains('on')) return;   // yopiq tokcha qayta qurilmaydi (o'yin paytida qotmasin) — ochilganda quriladi
  if (tab === 'bottle') return buildBottleTray(); const g = $('sg'), isG = tab === 'gift';
  let who, tt;
  if (!isG) { who = av(me); tt = `<small>Animatsiyali stikerlar</small><b><i class="coin"></i> ${freeU() ? '∞' : fmtK(me.coins ?? 0)} mrcoin</b>`; }
  else if (selMode) { const ps = giftSel.map(pl).filter(Boolean);
    who = ps.length ? `<span class="avst">${ps.slice(0, 3).map(p => av(p)).join('')}</span>` : `<span class="b3 gr" style="width:34px;height:34px">${I('plus', '')}</span>`;
    tt = ps.length ? `<small>Yana ${SELMAX - ps.length} tagacha belgilash mumkin</small><b>${ps.length} kishiga sovg'a</b>` : `<small>Ko'pi bilan ${SELMAX} kishi</small><b>Stoldagi odamlarni bosing</b>`; }
  else if (giftTo && giftTo.grp) { const q = GRP[giftTo.grp]; who = `<span class="b3 ${q[1]}" style="width:34px;height:34px">${I(q[0], '')}</span>`; tt = `<small>Sovg'a yuborish</small><b>${q[2]} uchun</b>`; }
  else if (giftTo) { who = av(giftTo); tt = `<small>Sovg'a yuborish</small><b>${esc(giftTo.name)} uchun</b>`; }
  else { who = `<span class="b3 bl" style="width:34px;height:34px">${I('user', '')}</span>`; tt = `<small>Sovg'a yuborish</small><b>Avatarga bosing</b>`; }
  $('sth').innerHTML = `<div class="who">${who}</div><div class="tt">${tt}</div>${B3(isG ? 'smile' : 'gift', 'yl', `onclick="openTray('${isG ? 'gest' : 'gift'}')" aria-label="mode"`)}
    ${isG && selMode ? B3('close', 'rd', `id="gplus" onclick="selEnd()" aria-label="done"`) : B3('plus', 'gr', `id="gplus" onclick="${isG ? 'selStart()' : 'coinShop()'}" aria-label="plus"`)}
    ${isG && selMode ? `<div class="selbar">${['@m', '@f', '@all'].map(k => { const ids = grpIds(k), on = ids.length && ids.every(id => giftSel.includes(id)), q = GRP[k];
      return `<button class="sgc ${k.slice(1)}${on ? ' on' : ''}${ids.length ? '' : ' off'}" onclick="selGrp('${k}')">${I(q[0], '')}<span>${{ '@m': 'Yigitlar', '@f': 'Qizlar', '@all': 'Hamma' }[k]}</span><i>${ids.length}</i></button>`; }).join('')}</div>` : ''}`;
  g.innerHTML = '';
  if (isG) mediaTiles(g);
  // Gifts va MrGifts: eng tepada Musiqa, Video, keyin O'pish va Pomidor (ikkala bo'limda ham)
  const pinR = x => x.fx === 'kiss' ? 2 : x.fx === 'splat' ? 1 : 0;
  if (isG) gifts.map((x, i) => ({ x, i })).filter(({ x }) => !x.kind && (pinR(x) || (gsub === 'mr') === isMrGift(x))).sort((p, q) => pinR(q.x) - pinR(p.x)).forEach(({ x, i }, n) => {
    const lk = x.kind ? '' : lockMsg(x), b = document.createElement('button'); b.style.animationDelay = Math.min(n, 20) * .015 + 's';
    if (lk) b.className = 'lk'; if (x.magic) b.classList.add('mg'); if (n > 24) b.style.animation = 'none';
    const lab = x.magic && !lk ? `<span class="h">❤</span><span id="mqc">${staff() ? 'BEPUL' : x.c * mq}</span>` : x.kind ? (freeU() ? '<span style="color:var(--gr2)">BEPUL</span>' : `<span class="h">❤</span>${x.c}`)
      : lk ? `<span class="lb">${I('lock')}${x.magic ? lgImg(LGT, 'lgx') : x.lg ? lgImg(x.lg, 'lgx') : x.s ? '⭐' + fmtK(x.s) : '💋' + fmtK(x.k)}</span>`
      : freeU() ? '<span style="color:var(--gr2)">BEPUL</span>' : `<span class="h">❤</span>${x.c}`;
    if (x.give) b.classList.add('gv');
    b.innerHTML = `${GI(x.e, x.m)}${x.give ? `<em class="gvb">+${fmtK(x.give)} ❤</em>` : ''}<small>${lab}</small>` + (x.magic && !lk ? `<div class="mqr"><span class="b3 rd" data-d="-1">−</span><b id="mqn">×${mq}</b><span class="b3 gr" data-d="1">+</span></div>` : '');
    b.onclick = ev => {
      const dq = ev.target.closest('[data-d]');
      if (dq) { mq = Math.min(50, Math.max(1, mq + +dq.dataset.d)); $('mqn').textContent = '×' + mq; $('mqc').textContent = staff() ? 'BEPUL' : x.c * mq; hap('light'); return; }
      if (x.kind) return pickDlg(x.kind); if (lk) return toast('🔒 ' + lk);
      if (selMode) {   // belgilangan bir nechta odamga
        const ids = giftSel.filter(id => pl(id)); if (!ids.length) return toast('Avval stoldagi odamlarni bosib belgilang');
        const q = x.magic ? mq : 1; if (!(x.magic ? staff() : freeU()) && (me.hearts || 0) < x.c * ids.length * q) return shop(`Mrbon yetarli emas (❤ ${x.c * ids.length * q} kerak)`);
        S({ t: 'gift', gift: i, to: ids, qty: q }); hap('light'); tapFx(b); return;
      }
      if (!giftTo) return toast("Avval o'yinchi avatariga bosing");
      if (!giftTo.grp && !pl(giftTo.id)) { giftTo = null; buildTray(); return toast("O'yinchi stoldan chiqib ketgan"); }
      const n2 = giftTo.grp ? grpCount(giftTo.grp) : 1; if (!n2) return toast(giftTo.grp === '@f' ? "Stolda qizlar yo'q" : giftTo.grp === '@m' ? "Stolda yigitlar yo'q" : "Stolda boshqa o'yinchi yo'q");
      const q = x.magic ? mq : 1;
      if (!(x.magic ? staff() : freeU()) && (me.hearts || 0) < x.c * n2 * q) return shop(`Mrbon yetarli emas (❤ ${x.c * n2 * q} kerak)`);
      S({ t: 'gift', gift: i, to: giftTo.grp || giftTo.id, qty: q }); hap('light'); tapFx(b);
    };
    g.appendChild(b);
  });
  else gestView().forEach(({ x, i }) => {
    const lk = gLock(x), b = document.createElement('button'); b.style.animationDelay = Math.min(i, 20) * .015 + 's'; if (i > 24) b.style.animation = 'none'; if (lk) b.className = 'lk';
    const lab = lk === 'vip' ? `<span class="lb">${I('lock')}<span class="vp">VIP</span></span>` : lk === 'lg' ? `<span class="lb">${I('lock')}${lgImg(x.lg, 'lgx')}</span>` : lk === 'k' ? `<span class="lb">${I('lock')}💋${fmtK(x.k)}</span>` : lk === 's' ? `<span class="lb">${I('lock')}⭐${x.s}</span>` : x.vip && !staff() ? `<span class="vp">VIP</span><i class="coin"></i>${x.c}` : freeU() ? '<span style="color:var(--gr2)">BEPUL</span>' : `<i class="coin"></i>${x.c}`;
    b.innerHTML = `${GI(x.e)}<small>${lab}</small>`;
    b.onclick = () => {
      if (lk === 'vip') return toast('🔒 Faqat VIP (Telegram Premium yoki Premium pass)'); if (lk === 'lg') return toast(`🔒 «${lgName(x.lg)}» ligasiga chiqqanda ochiladi`); if (lk === 'k') return toast(`🔒 ${x.k} marta o'pilgandan keyin ochiladi (sizda ${me.kisses || 0})`); if (lk) return toast(`🔒 ${x.s} ⭐ kerak`);
      if (!freeU() && (me.coins ?? 0) < x.c) return coinShop('Mrcoin yetarli emas');
      S({ t: 'gesture', i, e: (gestures[i] || {}).e }); hap('light'); tapFx(b);
    };
    g.appendChild(b);
  });
}
const grpCount = k => room ? room.seats.filter(p => p && p.id !== me.id && (k === '@all' || p.gender === k[1])).length : 0;
function grpToggle() { const on = $('grp').classList.toggle('on'); $('gplus').style.display = on ? 'none' : ''; hap('light'); }
function pickGrp(k) { giftTo = { grp: k }; buildTray(); hap('medium'); toast(`${GRP[k][2]}: ${grpCount(k)} kishi`); }
$('sx').onclick = trayOff; $('newm').onclick = () => { trayOff(); emoOff(); $('chat').scrollTop = 1e9; };
$('gf').onclick = () => { if ($('stk').classList.contains('on') && tab === 'gift') return trayOff(); openTray('gift'); };
$('hbb').onclick = () => { hap('light'); hbUI(); };
let lqLast = 'gift';   // ☰ oxirgi ochilgan bo'limni eslab qoladi
$('gmn').onclick = () => { if ($('stk').classList.contains('on') && (tab === 'gift' || tab === 'bottle')) return trayOff(); openTray(lqLast); };
$('btb').onclick = () => { if ($('stk').classList.contains('on') && tab === 'bottle') return trayOff(); openTray('bottle'); };   // butilka — sovg'a/stiker kabi pastdan ochiladi
// sovg'ani bosib turish ham bitta yuboradi: rasmni saqlash/yuklab olish menyusi chiqmaydi, ikki marta ham ketmaydi
{ const sg = $('sg'); let lpT = 0, lpB = null, lpX = 0, lpY = 0;
  const fire = () => { lpT = 0; const b = lpB; if (!b || !b.onclick) return; b.lpDone = Date.now(); b.onclick({ target: b }); };
  sg.addEventListener('contextmenu', e => { e.preventDefault(); const b = e.target.closest('button'); if (lpT && b === lpB) { clearTimeout(lpT); fire(); } });
  sg.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || e.target.closest('[data-d]')) return; clearTimeout(lpT); lpB = b; lpX = e.clientX; lpY = e.clientY; lpT = setTimeout(fire, 450); });
  const stop = () => { clearTimeout(lpT); lpT = 0; };
  sg.addEventListener('pointermove', e => { if (lpT && Math.hypot(e.clientX - lpX, e.clientY - lpY) > 10) stop(); });
  sg.addEventListener('pointerup', stop); sg.addEventListener('pointercancel', stop); sg.addEventListener('scroll', stop, { passive: true });
  sg.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.lpDone && Date.now() - b.lpDone < 900) { e.stopPropagation(); e.preventDefault(); b.lpDone = 0; } }, true); }
// bosilganda «sakrash» — sahifani majburan qayta o'lchamasdan (ko'p bosilganda qotmasin)
const tapFx = b => { b.classList.remove('tap'); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('tap'))); };
let mq = 1;   // sehrli ichimlik soni (tokchadagi + / −)
let lastGrp = {};
// ---------- ovozlar (Web Audio — fayl kerak emas) ----------
const SND = { vm: 1, ctx: null, on: (() => { try { return localStorage.getItem('snd') !== '0'; } catch { return true; } })() };
function ac() { if (!SND.on) return null; if (!SND.ctx) { try { SND.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); } catch { return null; } } if (SND.ctx.state === 'suspended') SND.ctx.resume().catch(() => {}); return SND.ctx; }
addEventListener('pointerdown', () => ac(), { passive: true });
// umumiy chiqish: hamma ovozlar bitta aralashtirgichdan (kompressor) o'tadi — ko'p ovoz birga chalinsa ham bir-birini «o'chirmaydi», xirillamaydi
function sndOut(c) {
  if (!SND.out || SND.outC !== c) { const g = c.createGain(), k = c.createDynamicsCompressor(); g.gain.value = .9;
    k.threshold.value = -16; k.knee.value = 12; k.ratio.value = 5; k.attack.value = .004; k.release.value = .2; g.connect(k).connect(c.destination); SND.out = g; SND.outC = c; }
  return SND.out;
}
// fayl ovozlari (mp3) ham Web Audio orqali: bir marta yuklanib, xotirada turadi; HTML <audio> boshqa ovozlarni to'xtatib qo'ymaydi
const SBUF = new Map();
function bufLoad(src) { const c = ac(); if (!c || !src) return null; let p = SBUF.get(src); if (!p) { p = fetch(src).then(r => r.arrayBuffer()).then(a => new Promise((ok, no) => c.decodeAudioData(a, ok, no))).catch(() => null); SBUF.set(src, p); } return p; }
function playBuf(src, v = .85, o = {}) {
  const c = ac(), p = bufLoad(src); if (!c || !p) return; const vol = v * SND.vm;
  p.then(b => { if (!b) return; const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (o.at || 0); s.buffer = b; if (o.rate) s.playbackRate.value = o.rate;
    g.gain.setValueAtTime(vol, t); s.connect(g).connect(sndOut(c)); s.start(t);
    if (o.dur && o.dur < b.duration) { g.gain.setValueAtTime(vol, t + o.dur - .07); g.gain.linearRampToValueAtTime(.0001, t + o.dur); s.stop(t + o.dur + .02); } });
}
function tone(f0, f1, dur, type = 'sine', vol = .2, delay = 0) {
  const c = ac(); if (!c) return; const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  vol = Math.max(.0002, vol * SND.vm); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.02, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(sndOut(c)); o.start(t); o.stop(t + dur + .02);
}
let nbuf = null;
function noise(dur, vol = .2, ftype = 'bandpass', f0 = 1000, f1 = f0, q = 1, delay = 0) {
  const c = ac(); if (!c) return; if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = nbuf; s.loop = true; f.type = ftype; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  vol = Math.max(.0002, vol * SND.vm); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.03, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(sndOut(c)); s.start(t); s.stop(t + dur + .05);
}
const SFX = {
  whoosh: () => noise(.55, .07, 'bandpass', 500, 2200, 1.2),
  pop: () => tone(380, 980, .09, 'sine', .22),
  chime: () => [1318, 1568, 2093].forEach((f, i) => tone(f, f, .45, 'sine', .09, i * .07)),
  sparkle: () => [2093, 2637, 3136, 4186].forEach((f, i) => tone(f, f * 1.01, .3, 'triangle', .06, i * .06)),
  bell: () => { tone(1760, 1760, .6, 'sine', .1); tone(2640, 2640, .4, 'sine', .05, .01); },
  pour: dur => { noise(dur, .05, 'bandpass', 700, 1400, 2); for (let i = 0; i < Math.floor(dur / .14); i++) tone(260 + Math.random() * 260, 180, .07, 'sine', .07, i * .14 + Math.random() * .04); },
  clink: () => { tone(2950, 2900, .28, 'sine', .12); tone(4100, 4000, .2, 'sine', .07, .015); },
  smack: () => { noise(.09, .3, 'bandpass', 2200, 900, 1.5); tone(950, 260, .12, 'sine', .16, .01); },
  stick: () => { noise(.16, .22, 'bandpass', 2600, 1800, .9); noise(.08, .3, 'highpass', 4200, 3000, .5, .1); tone(520, 300, .12, 'triangle', .18, .12); },
  splat: () => { noise(.3, .45, 'lowpass', 1400, 200, .8); tone(170, 45, .28, 'sine', .4); noise(.18, .15, 'highpass', 3000, 1500, .7, .05); },
  magic: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f * 1.02, .5, 'triangle', .07, i * .08)); noise(.8, .03, 'highpass', 4000, 8000, .5, .1); },
  spin: ms => { const n = Math.floor(ms / 1000 * 9); for (let i = 0; i < n; i++) { const t = (i / n) ** 1.7 * ms / 1000; tone(1200, 900, .03, 'square', .025, t); } },
  kiss: () => { const t = Date.now(); if (t - (SFX.kT || 0) < 900) return; SFX.kT = t; if (SFXF.kiss) return playF(SFXF.kiss, .9); SFX.kissRaw(); },   // bir vaqtda ikki o'pich — bitta ovoz   // o'pish ovozi: public/sfx/kiss.mp3
  kissRaw: () => { tone(170, 140, .09, 'sine', .05); noise(.035, .45, 'bandpass', 2600, 1700, 3, .07); tone(1900, 520, .05, 'sine', .22, .07); noise(.06, .12, 'highpass', 5000, 3000, .8, .09); noise(.12, .05, 'bandpass', 900, 600, 2, .1); },
  fill: () => SFX.pour(.4),   // suv to'lishi (fayl bo'lmasa): public/sfx/fill.mp3
  gulp: () => { tone(320, 180, .09, 'sine', .14); tone(300, 160, .09, 'sine', .1, .13); },
  slap: () => { noise(.07, .7, 'highpass', 2600, 1800, .7); noise(.12, .35, 'bandpass', 1400, 600, 1); tone(220, 70, .14, 'sine', .35); },
  thud: () => { tone(120, 50, .25, 'sine', .35); noise(.12, .12, 'lowpass', 600, 200); },
  coin: () => { tone(1568, 1568, .08, 'square', .05); tone(2093, 2093, .25, 'square', .05, .08); },
  // ---- sovg'a turlariga qarab ovozlar (fayl bo'lmasa) ----
  g_flower: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, .5, 'triangle', .06, i * .08)); noise(.4, .025, 'bandpass', 3000, 5000, .7); },
  g_jewel: () => { [2637, 3520, 4186, 3136].forEach((f, i) => tone(f, f * 1.003, .45, 'sine', .055, i * .07)); noise(.5, .02, 'highpass', 6000, 9000, .5, .05); },
  g_crown: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .22, 'triangle', .08, i * .1)); [1046, 1318, 1568].forEach(f => tone(f, f, .7, 'sine', .045, .42)); },
  g_watch: () => { for (let i = 0; i < 4; i++) noise(.018, .35, 'highpass', i % 2 ? 2600 : 3600, 3000, 1.2, i * .26); tone(1760, 1760, .25, 'sine', .05, 1.05); },
  g_drink: () => { tone(2950, 2900, .28, 'sine', .11); tone(4100, 4000, .2, 'sine', .06, .015); for (let i = 0; i < 6; i++) tone(500 + Math.random() * 500, 900, .05, 'sine', .04, .25 + i * .07); },
  g_champ: () => { noise(.06, .5, 'bandpass', 1800, 900, 1.5); tone(600, 200, .1, 'sine', .25); noise(.9, .04, 'highpass', 5000, 7000, .6, .1); },
  g_sweet: () => { tone(500, 900, .07, 'sine', .14); tone(700, 1250, .07, 'sine', .13, .09); tone(950, 1700, .09, 'sine', .12, .18); },
  g_food: () => { for (let i = 0; i < 4; i++) noise(.05, .28, 'bandpass', 1800 + i * 300, 1200, 1.4, i * .11); },
  g_toy: () => { tone(800, 1500, .12, 'sine', .12); tone(1500, 900, .12, 'sine', .11, .14); tone(900, 1400, .1, 'sine', .09, .3); },
  g_love: () => { tone(75, 45, .14, 'sine', .55); tone(75, 45, .14, 'sine', .45, .22); [1318, 1760].forEach((f, i) => tone(f, f, .5, 'sine', .06, .5 + i * .09)); },
  g_broken: () => { noise(.07, .4, 'highpass', 3500, 2500, .8); tone(620, 180, .55, 'triangle', .1, .05); tone(420, 120, .5, 'sine', .07, .2); },
  g_music: () => [523, 659, 784, 659, 1046].forEach((f, i) => tone(f, f, .16, 'triangle', .08, i * .12)),
  g_tech: () => { tone(1200, 1200, .07, 'square', .035); tone(1600, 1600, .07, 'square', .035, .1); tone(2000, 2000, .12, 'square', .035, .2); },
  g_hat: () => { noise(.22, .12, 'bandpass', 900, 300, 1); tone(300, 520, .1, 'sine', .14, .16); },
  g_party: () => { tone(420, 640, .35, 'sawtooth', .045); tone(640, 380, .2, 'sawtooth', .04, .36); noise(.3, .04, 'highpass', 4000, 6000, .5, .1); },
  g_flag: () => { for (let i = 0; i < 7; i++) noise(.07, .1, 'bandpass', 650 + (i % 2) * 350, 900, 1.2, i * .075); },
  g_weapon: () => { noise(.03, .3, 'highpass', 3000, 2500, 1); noise(.16, .5, 'lowpass', 2200, 250, .8, .12); tone(160, 50, .22, 'sine', .35, .12); },
  g_boom: () => { noise(.6, .05, 'highpass', 5000, 6500, .6); noise(.6, .6, 'lowpass', 500, 70, .7, .6); tone(90, 30, .55, 'sine', .5, .6); },
  g_hiss: () => noise(.9, .09, 'highpass', 4200, 6200, .6),
  g_metal: () => { tone(1100, 1080, .35, 'square', .03); tone(1650, 1620, .3, 'sine', .06); noise(.05, .2, 'highpass', 3500, 3000, 1); },
  g_bubble: () => { for (let i = 0; i < 9; i++) tone(170 + Math.random() * 160, 380, .06, 'sine', .14, i * .09 + Math.random() * .03); },
  g_spray: () => { noise(.35, .12, 'highpass', 6000, 7000, .5); noise(.3, .1, 'highpass', 6000, 7000, .5, .45); },
  g_money: () => { [0, .09, .18].forEach(d => { tone(1568, 1568, .07, 'square', .04, d); tone(2093, 2093, .2, 'square', .04, d + .06); }); },
  g_spooky: () => { [440, 415, 392, 370].forEach((f, i) => tone(f, f * .99, .35, 'triangle', .07, i * .16)); noise(.7, .03, 'bandpass', 300, 600, 3); },
  g_magic: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f * 1.02, .5, 'triangle', .07, i * .08)); noise(.8, .03, 'highpass', 4000, 8000, .5, .1); },
  g_vehicle: () => { tone(80, 230, .7, 'sawtooth', .035); tone(160, 460, .7, 'square', .012); },
  g_gift: () => { noise(.3, .1, 'bandpass', 2500, 1500, .8); [1318, 1568, 2093].forEach((f, i) => tone(f, f, .45, 'sine', .08, .3 + i * .07)); },
  g_silk: () => { tone(900, 1800, .22, 'sine', .07); tone(1800, 700, .35, 'sine', .07, .3); },
  g_heels: () => { noise(.02, .4, 'highpass', 2500, 2000, 1.5); noise(.02, .4, 'highpass', 2200, 1800, 1.5, .22); },
  g_thud: () => { tone(120, 50, .25, 'sine', .35); noise(.12, .12, 'lowpass', 600, 200); },
  g_misc: () => [1318, 1568, 2093].forEach((f, i) => tone(f, f, .45, 'sine', .09, i * .07)),
  // ---- yangi sovg'alar uchun ovozlar ----
  g_piano: () => { [262, 330, 392, 523, 659].forEach((f, i) => { tone(f, f, 1.1, 'triangle', .07, i * .09); tone(f * 2, f * 2, .6, 'sine', .025, i * .09); }); },
  g_gramo: () => { [392, 440, 494, 523, 494, 440].forEach((f, i) => tone(f, f, .22, 'square', .028, i * .16)); for (let i = 0; i < 12; i++) noise(.012, .2, 'highpass', 5000, 4000, 1, Math.random() * 1); },
  g_applause: () => { for (let i = 0; i < 22; i++) noise(.03, .3, 'bandpass', 1300 + Math.random() * 900, 1100, 1.2, Math.random() * 1.1); [1046, 1318, 1568].forEach((f, i) => tone(f, f, .5, 'sine', .04, .15 + i * .08)); },
  g_dog: () => [0, .28].forEach(d => { tone(420, 260, .13, 'sawtooth', .09, d); noise(.1, .2, 'bandpass', 900, 600, 2, d); }),
  g_cat: () => { tone(520, 820, .18, 'sawtooth', .05); tone(820, 430, .32, 'sawtooth', .05, .18); noise(.4, .03, 'bandpass', 1800, 1200, 3); },
  g_pig: () => [0, .3].forEach(d => { tone(300, 190, .16, 'sawtooth', .08, d); noise(.14, .12, 'bandpass', 700, 400, 3, d); }),
  g_bird: () => { for (let i = 0; i < 4; i++) tone(2600 + i * 120, 3600, .07, 'sine', .07, i * .11); },
  g_penguin: () => { tone(880, 560, .22, 'sawtooth', .06); tone(760, 520, .2, 'sawtooth', .05, .25); },
  g_squeak: () => { tone(1500, 2100, .09, 'sine', .1); tone(1700, 2300, .08, 'sine', .08, .12); },
  g_bath: () => { for (let i = 0; i < 8; i++) tone(200 + Math.random() * 180, 420, .06, 'sine', .12, i * .08); tone(1500, 1950, .12, 'sine', .1, .7); tone(1600, 2050, .1, 'sine', .08, .86); },
  g_plane: () => { noise(1.2, .1, 'bandpass', 400, 2600, 1.2); tone(180, 420, 1.2, 'sawtooth', .02); },
  g_phone: () => [0, .5].forEach(d => { for (let i = 0; i < 8; i++) tone(i % 2 ? 480 : 440, i % 2 ? 480 : 440, .035, 'square', .04, d + i * .04); }),
  g_fart: () => { const c = ac(); if (!c) return; tone(110, 70, .45, 'sawtooth', .07); for (let i = 0; i < 9; i++) noise(.03, .18, 'lowpass', 500, 300, 1, i * .045); },
  g_whip: () => { noise(.05, .2, 'highpass', 3000, 2000, 1); noise(.04, .9, 'highpass', 5500, 3500, .7, .12); tone(1800, 300, .06, 'sine', .15, .12); },
  g_cuffs: () => { tone(2400, 2350, .12, 'sine', .08); noise(.04, .35, 'highpass', 4000, 3000, 1, .02); tone(2600, 2550, .12, 'sine', .07, .18); noise(.04, .3, 'highpass', 4200, 3000, 1, .2); },
  g_tank: () => { noise(.9, .25, 'lowpass', 200, 120, .7); tone(55, 45, .9, 'sawtooth', .05); noise(.5, .6, 'lowpass', 600, 80, .7, .7); tone(80, 30, .5, 'sine', .45, .7); },
  g_balloon: () => { tone(250, 900, .5, 'sine', .07); noise(.06, .7, 'highpass', 2000, 800, .7, .55); tone(200, 60, .12, 'sine', .3, .55); },
  g_candle: () => { for (let i = 0; i < 7; i++) noise(.02, .25, 'highpass', 2500, 2000, 1, Math.random() * .6); [784, 1046, 1318].forEach((f, i) => tone(f, f, .7, 'sine', .045, .15 + i * .12)); },
  g_tea: () => { noise(.8, .06, 'bandpass', 800, 1500, 2); for (let i = 0; i < 6; i++) tone(300 + Math.random() * 300, 220, .06, 'sine', .06, i * .13); tone(2950, 2900, .25, 'sine', .06, .9); },
  g_beer: () => { noise(.08, .4, 'bandpass', 1800, 900, 1.5); noise(.7, .05, 'highpass', 4500, 6500, .6, .08); tone(2950, 2900, .25, 'sine', .09, .8); },
  g_trophy: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .25, 'square', .045, i * .12)); tone(1046, 1046, .8, 'triangle', .07, .5); noise(.6, .03, 'highpass', 6000, 8000, .5, .5); },
  g_ice: () => { [3136, 3951, 4699, 3520].forEach((f, i) => tone(f, f * 1.004, .5, 'sine', .045, i * .08)); noise(.4, .03, 'highpass', 7000, 9000, .5); },
  // ---- imo-ishora emojilari ovozlari ----
  e_laugh: () => { for (let i = 0; i < 5; i++) { const f = 330 - i * 14; tone(f, f * .82, .09, 'sawtooth', .045, i * .13); tone(f * 2.6, f * 2.2, .09, 'sine', .03, i * .13); } },
  e_sob: () => { for (let i = 0; i < 3; i++) { tone(520 - i * 30, 380, .26, 'sine', .07, i * .3); noise(.12, .04, 'bandpass', 900, 600, 1, i * .3 + .2); } },
  e_clap: () => { for (let i = 0; i < 6; i++) noise(.035, .5, 'bandpass', 1500 + Math.random() * 500, 1200, 1.1, i * .13); },
  e_snore: () => { noise(.9, .12, 'lowpass', 420, 260, .7); tone(95, 70, .9, 'sawtooth', .03); tone(900, 1300, .4, 'sine', .04, 1.05); },
  e_angry: () => { tone(115, 85, .55, 'sawtooth', .06); noise(.5, .1, 'lowpass', 500, 200, .8); },
  wash: () => { for (let i = 0; i < 5; i++) noise(.16, .16, 'bandpass', 2600, 1500, 1.4, i * .17); [1500, 1900, 2300].forEach((f, i) => tone(f, f * 1.25, .07, 'sine', .05, .95 + i * .09)); },
  e_fire: () => { noise(.7, .05, 'bandpass', 900, 700, .6); for (let i = 0; i < 8; i++) noise(.02, .35, 'highpass', 3000, 2500, 1, Math.random() * .7); },
  e_scream: () => { tone(900, 1400, .5, 'sine', .08); tone(1800, 2700, .5, 'sine', .03); },
  e_wow: () => { tone(600, 1250, .32, 'sine', .1); [1568, 2093].forEach((f, i) => tone(f, f, .3, 'sine', .06, .3 + i * .08)); },
};
const ESND = { wash: '🧽🧼', e_laugh: '😂🤣🤭😆😹', e_sob: '😭😢🥺', g_broken: '💔', g_love: '❤️❤🥰😍💕💖🤗', kiss: '😘💋', e_clap: '👏', e_snore: '😴', e_angry: '😡🤬😤', e_fire: '🔥', g_party: '🥳🎉🤡',
  g_jewel: '💎', g_crown: '👑', g_flower: '🌹💐🌸', g_money: '🤑💵', e_scream: '😱🤯', e_wow: '🤩😮', clink: '🥂', g_misc: '👍🙏😎😇😉😊🫡' };
const gestSnd = e => { const b = String(e).replace(/\ufe0f/g, ''); for (const [k, l] of Object.entries(ESND)) if ([...l.replace(/\ufe0f/g, '')].some(c => c && b.includes(c))) return k; return 'pop'; };
// sovg'a -> ovoz turi (fayl nomining birinchi qismi bo'yicha). Kerak bo'lsa shu yerda o'zgartiring.
const GCATS = { flower: 'g014 g031 g033 g034 g037 g038 g047 g071 g082 g112 g125 b001 g195 g196 g197 g198 g259 g244', jewel: 'g011 g013 g015 g017 g018 g019 g021 g028 g081 b052 b052a b052b b052c b052d b053 b057 b064 g236 g243 g245 g258 g267 g268 g269 g270 g201 g256',
  crown: 'g073 g074 g077 g078 g079 g080 g122 b036 b036a b036b b036c b037 b037a b037b b037c b037d b037e g217 g241 g257', watch: 'g001 g004 g007 g050 g051 g085 g087 b054 b055 b056',
  drink: 'g002 g003 g006 g020 g023 g025 g026 g041 g042 g043 g044 g045 g046 g076 g083 g086 g098 g126 g128 g130 g133 g134 g145 g150 g151 g153 g155 g158 g160 g161 b014 b019 b020 b025b b025c b025d b025e g164 g165 g185 g188 g229 g254 g255 g263 g264', champ: 'g012',
  sweet: 'g027 g039 g040 g054 g099 g105 g127 g138 g146 b004 b005 b008 g166 g182 g183 g184 g213 g215', food: 'g111 g116 g143 g177 g207', toy: 'g024 g032 g035 g036 g064 g091 g097 g147 g148 b002 g228 g227', love: 'g009 g010 g113 g115 g157 g210 g211', broken: 'g156',
  music: 'g119 g120 g121 g123 g142 mus vid g231', tech: 'g005 g048 g102 b060 b065', party: 'g052 g058 g092 g107 g109 g179 g187 g193', flag: 'g022 g065 g069 g089 b026 b027 b028 b029 b030 b031 b032',
  hat: 'g049 g055 g056 g057 g059 g060 g061 g062 g063 g066 g067 g068 g072 g075 g088 g117 g118 g131 g132 g139 g141 g144 g149 g152 g154 g159 g162 b033 b034 b035 b035a b035b b035c b035d b035e g168 g169 g170 g171 g172 g173 g178 g180 g186 g190 g203 g204 g217 g219 g221 g223 g230 g232 g235 g241 g242 g246 g247 g248 g252 g262',
  weapon: 'g016 g093 g226', boom: 'g108', hiss: 'g110 g090 g249', metal: 'g094 g095 g101 g124 g136 g137 g208 g238', bubble: 'g129 b065a b065b b065c', spray: 'b047 b048', money: 'b063 b100 g191', spooky: 'g140 b066 g250 g251',
  magic: 'g135', vehicle: 'g053 g084 g096 g104',
  penguin: 'g163', bath: 'g167', trophy: 'g174 g175 g233', piano: 'g206', gramo: 'g205', applause: 'g202', dog: 'g189', cat: 'g219 g260', pig: 'g237', bird: 'g194',
  squeak: 'g192 g221 g242', plane: 'g176', phone: 'g225', fart: 'g239 g240', whip: 'g261', cuffs: 'g199 g209 g220', tank: 'g253', balloon: 'g266', candle: 'g265', tea: 'g160',
  beer: 'g212 g224', ice: 'g214',  gift: 'b003', silk: 'b038 b039 b040 b041 g181 g216 g218 g234', heels: 'g114 g200 g222', thud: 'g100 g103', misc: 'g008' };
const GCAT = {}; for (const [c, l] of Object.entries(GCATS)) for (const k of l.split(' ')) GCAT[k] = c;
const gcat = e => GCAT[decodeURIComponent(String(e).split('/').pop().split('?')[0]).split('_')[0].split('.')[0]] || (/magic/.test(e) ? 'magic' : '');
let sfxT = {};
const SFXF = {}; fetch('/sfx-list').then(r => r.json()).then(l => { for (const f of l || []) SFXF[f.replace(/\.[^.]+$/, '')] = 'sfx/' + f; setTimeout(() => Object.values(SFXF).slice(0, 40).forEach(bufLoad), 2500); }).catch(() => {});   // ovoz fayllari oldindan yuklanadi
// sovg'a ovozi: public/sfx/gifts/<sovg'a fayli nomi>.mp3 yoki <tartib raqami, masalan g070>.mp3
const giftSnd = e => { const b = decodeURIComponent(String(e).split('/').pop().split('?')[0]).replace(/\.[^.]+$/, ''); return SFXF['gifts/' + b] || SFXF['gifts/' + b.split('_')[0]] || ''; };
const playF = (src, v = .85) => { if (!SND.on || !src) return; playBuf(src, v); };
// jonli emoji videolari: public/img/emoji_anim/<kod>.webm|mp4|webp|gif
// Telegram animatsiyali emojilari (bot o'zi Telegram'dan oladi): ro'yxat + Lottie (lottie-web, MIT) bilan ijro
const TGA = new Set(); fetch('/temoji-list').then(r => r.json()).then(l => { for (const k of l || []) TGA.add(k); }).catch(() => {});
const oneEmoji = t => { t = String(t || '').trim(); if (!t || t.length > 16 || !/\p{Extended_Pictographic}/u.test(t)) return false;
  try { if (window.Intl && Intl.Segmenter) { const seg = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(t)]; return seg.length === 1; } } catch {}
  return /^(\p{Extended_Pictographic}(\uFE0F|\p{Emoji_Modifier})?(\u200D\p{Extended_Pictographic}(\uFE0F|\p{Emoji_Modifier})?)*)$/u.test(t); };
const cpKey = e => [...String(e)].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
let lotP = null; const lottieLib = () => lotP || (lotP = new Promise((ok, no) => { if (window.lottie) return ok(window.lottie); const s = document.createElement('script'); s.src = 'js/vendor/lottie_light.min.js'; s.onload = () => ok(window.lottie); s.onerror = () => { lotP = null; no(); }; document.head.appendChild(s); }));
const TGJ = new Map();
let tgLive = 0; const TG_MAX = 4;
const tgJson = k => { let p = TGJ.get(k); if (!p) { p = fetch('temoji/' + k + '.json').then(r => r.ok ? r.text() : null).catch(() => null); TGJ.set(k, p); if (TGJ.size > 80) TGJ.delete(TGJ.keys().next().value); } return p; };
async function tgMount(d, once) {
  const w = d.querySelector('.iew[data-tg]'); if (!w) return; const k = w.dataset.tg;
  if (!once && tgLive >= TG_MAX) return;   // juda ko'p bo'lsa — oddiy (statik) emoji qoladi, telefon qotmaydi
  try { const L = await lottieLib(), txt = await tgJson(k); if (!txt || !d.isConnected) return;
    const box = document.createElement('div'); box.className = 'ie tgl'; w.innerHTML = ''; w.appendChild(box); tgLive++;
    const an = L.loadAnimation({ container: box, renderer: 'svg', loop: !once, autoplay: true, animationData: JSON.parse(txt) });
    setTimeout(() => { tgLive--; if (!once) try { an.destroy(); } catch {} }, once ? 2500 : 4600);
  } catch {}
}
const EMOA = {}; fetch('/emo-list').then(r => r.json()).then(l => { for (const f of l || []) EMOA[f.replace(/\.[^.]+$/, '').toLowerCase()] = 'img/emoji_anim/' + f; }).catch(() => {});
const sfx = (k, ...a) => { try { const now = Date.now(); if (!SND.on || now - (sfxT[k] || 0) < 60) return; sfxT[k] = now;
  if (SFXF[k]) return playBuf(SFXF[k], .8); if (SFX[k]) SFX[k](...a); } catch {} };

// ---------- sovg'a uchishi va effektlari ----------
const SPLAT = 'M0-30C9-31 12-22 20-24 29-27 34-17 28-9 25-4 36 1 33 9 30 16 21 14 18 22 15 30 5 27 0 33-6 38-12 28-18 25-26 21-33 14-29 6-35 0-37-8-27-12-30-21-24-27-15-23-9-30-4-31 0-30Z';
function splatSvg(k) {
  const egg = k === 'egg', c1 = egg ? '#fffdf3' : '#e2321e', c2 = egg ? '#efe6cf' : '#b51d10';
  return `<svg viewBox="-50 -50 100 100"><path d="${SPLAT}" fill="${c1}" stroke="${c2}" stroke-width="1.5"/><circle cx="38" cy="-26" r="4.5" fill="${c1}"/><circle cx="-40" cy="18" r="4" fill="${c1}"/><circle cx="12" cy="42" r="3.2" fill="${c1}"/><circle cx="-22" cy="-39" r="2.8" fill="${c1}"/><circle cx="43" cy="24" r="2.2" fill="${c1}"/>`
    + (egg ? `<circle r="13" fill="#ffc21a"/><circle r="13" fill="none" stroke="#f09d00" stroke-width="1.5"/><ellipse cx="-4" cy="-5" rx="5" ry="3" fill="#fff" opacity=".7"/>`
           : `<ellipse cx="-8" cy="-10" rx="9" ry="5" fill="#ff6b52" opacity=".7"/><g fill="#ffd34d"><ellipse cx="6" cy="4" rx="2.2" ry="1.3"/><ellipse cx="-10" cy="8" rx="2.2" ry="1.3" transform="rotate(30 -10 8)"/><ellipse cx="14" cy="-8" rx="2.2" ry="1.3" transform="rotate(-20 14 -8)"/><ellipse cx="-2" cy="16" rx="2.2" ry="1.3"/></g>`) + '</svg>';
}
const markHtml = (m, anim) => m.k === 'stick'   // pul va boshqa yopishadigan sovg'alar — avatarga yopishadi
  ? `<img class="mk stk${anim ? ' in' : ''}" src="${esc(m.e)}" alt="" draggable="false" style="left:${m.x}%;top:${m.y}%;--a:${m.a}deg;--s:${m.s}">`
  : m.k === 'kiss'
  ? kissImg(`mk kis${anim ? ' in' : ''}`, `left:${m.x}%;top:${m.y}%;--a:${m.a}deg;--s:${m.s}`)
  : `<span class="mk spl${anim ? ' in' : ''}" style="left:${m.x}%;top:${m.y}%;--a:${m.a}deg;--s:${m.s}">${splatSvg(m.k)}</span>`;
const marksHtml = uid => { const d = room && room.deco && room.deco[uid]; return d && d.mk ? d.mk.map(m => markHtml(m)).join('') : ''; };
// ketma-ket yuborilsa tezlashadi: 1-2 ta — sekin, 3..10 — asta tezlashadi, 10 dan ko'p — tez
const combo = {};
// sovg'a ovozi: ketma-ket ko'p yuborilsa ham yetib borganda faqat BITTA ovoz (seriya tugaguncha qayta chalinmaydi)
const gSndT = {};
const gOnce = m => { const k = m.from + '|' + m.e, t = Date.now(), p = gSndT[k] || 0; gSndT[k] = t; return t - p > 1400; };
function giftVoice(m, soft) {
  const GS = giftSnd(m.e), gc = gcat(m.e), drink = m.slot === 'drk' && !m.magic; SND.vm = soft ? .45 : 1;
  try { if (GS) playF(GS, soft ? .4 : .85); else if (isHop(m.e)) croak(0, 1); else if (m.magic) sfx('magic'); else if (gc && SFX['g_' + gc]) sfx('g_' + gc); else sfx(drink ? 'clink' : m.slot === 'hat' ? 'sparkle' : 'pop'); }
  finally { SND.vm = 1; }
}
// ---------- sovg'a ovozlari ----------
// uchib ketayotganda: HAR BIR sovg'a uchun bittadan o'z ovozi (qisqa) — hammasi yetib borguncha tugaydi;
// hammasi yetib borgach: BITTA to'liq ovoz. Kalit — yuboruvchi + sovg'a (bir nechta odamga yuborilganda ham)
const GSQ = {}, gFlyT = {};
const gFlyOnce = m => { const k = m.from + '|' + m.e, t = Date.now(), p = gFlyT[k] || 0; gFlyT[k] = t; return t - p > 1400; };   // mashina sovg'asi uchun
const gsKind = m => m.fx === 'kiss' ? 'kiss' : m.fx === 'stick' ? 'stick' : (m.fx === 'splat' || m.fx === 'egg') ? 'splat' : m.magic ? 'magic' : m.slot === 'drk' ? 'drink' : isHop(m.e) ? 'frog' : m.slot === 'hat' ? 'hat' : 'gift';
const sndK = (k, o = {}) => { if (!SND.on) return; if (SFXF[k]) return playBuf(SFXF[k], o.v || .8, o); const f = SFX[k + 'Raw'] || SFX[k]; if (f) try { f(); } catch {} };
const catSnd = (gc, o = {}) => { if (SFXF['cat_' + gc]) return playBuf(SFXF['cat_' + gc], o.v || .8, o); if (SFX['g_' + gc]) try { SFX['g_' + gc](); } catch {} };
function gFlySnd(m, k) {   // uchishdagi qisqa ovoz
  if (!SND.on) return; const GS = giftSnd(m.e), gc = gcat(m.e), r = .94 + Math.random() * .12; SND.vm = .6;
  try {
    if (k === 'kiss') return sndK('kiss', { v: .7, rate: r }); if (k === 'drink') return sndK('fill', { v: .7, rate: r, dur: .42 });
    if (k === 'splat' || k === 'stick') return sndK('whoosh', { v: .6 }); if (k === 'frog') return croak(0, 1);
    if (GS) return playBuf(GS, .55, { dur: .34, rate: r }); if (k === 'magic') return sndK('magic');
    if (gc && (SFXF['cat_' + gc] || SFX['g_' + gc])) return catSnd(gc, { v: .55, dur: .34, rate: r });
    sndK(k === 'hat' ? 'sparkle' : 'pop');
  } finally { SND.vm = 1; }
}
function gLandSnd(m, k) {   // hammasi yetib borgach — bitta, to'liq
  if (!SND.on) return; const GS = giftSnd(m.e), gc = gcat(m.e);
  if (k === 'kiss') return sndK('kiss', { v: .95 }); if (k === 'stick') return sndK('stick'); if (k === 'splat') return sndK('splat');
  if (k === 'drink') { sndK('clink'); return sndK('gulp', { v: .7, at: .16 }); } if (k === 'frog') return croak(0, 1); if (k === 'magic') return sndK('magic');
  if (GS) return playBuf(GS, .9); if (gc && (SFXF['cat_' + gc] || SFX['g_' + gc])) return catSnd(gc, { v: .9 });
  sndK(k === 'hat' ? 'sparkle' : 'chime');
}
function gSndStart(m, fly) {
  const key = m.from + '|' + m.e, now = performance.now(), Q = GSQ[key] || (GSQ[key] = { next: 0, n: 0 }), k = gsKind(m), gap = k === 'drink' ? 200 : k === 'kiss' ? 170 : 150;
  Q.n++; Q.m = m; Q.k = k; clearTimeout(Q.t); Q.t = setTimeout(() => { delete GSQ[key]; }, Math.max(fly, 300) + 4000);   // yo'qolib qolgan sovg'a hisobni buzmasin
  const at = Math.max(now + 30, Q.next); if (fly && at < now + fly - 280) { Q.next = at + gap; setTimeout(() => gFlySnd(m, k), at - now); }
}
function gSndLand(m) {
  const key = m.from + '|' + m.e, Q = GSQ[key]; if (!Q) return gLandSnd(m, gsKind(m)); Q.n = Math.max(0, Q.n - 1); if (Q.n) return;
  clearTimeout(Q.t); Q.t = setTimeout(() => { if (Q.n) return; delete GSQ[key]; gLandSnd(Q.m, Q.k); }, 90);
}
function speedOf(from) { const now = Date.now(), c = combo[from] && now - combo[from].t < 2500 ? combo[from] : { n: 0 }; c.n++; c.t = now; combo[from] = c; return c.n <= 2 ? 1 : c.n <= 10 ? 1 - (c.n - 2) * .055 : .4; }
function onGift(m) {
  const A = pl(m.from), B = pl(m.to); if (m.from === me.id) setHearts(m.h);
  if (m.tk !== undefined) (room.kc = room.kc || {})[m.to] = m.tk;
  if (m.kc !== undefined) { if (B) { B.kisses = m.kc; B.stars = Math.floor(m.kc / 2); } if (m.to === me.id) { me.kisses = m.kc; me.stars = Math.floor(m.kc / 2); rkSet(); } setTimeout(() => { const se2 = seatEl(m.to); if (se2) { let kb = se2.querySelector('.kb'); if (!kb) { kb = document.createElement('div'); kb.className = 'kb'; se2.appendChild(kb); } kb.innerHTML = '<b>' + fmtK(m.tk !== undefined ? m.tk : m.kc) + '</b>'; kb.style.animation = 'bump .5s'; } }, 1500); }
  const batch = m.grp && lastGrp.from === m.from && lastGrp.e === m.e && Date.now() - lastGrp.t < 800;
  if (m.grp) lastGrp = { from: m.from, e: m.e, t: Date.now() };
  const GS = giftSnd(m.e);   // sovg'aning o'z ovozi (fayl bo'lsa): uchishda yumshoq, yetib borganda to'liq
  const key = m.from + '|' + (m.grp || m.to) + '|' + m.e, lastL = $('chat').lastElementChild;
  if (!batch && lastL && lastL.dataset.k === key && Date.now() - (+lastL.dataset.t) < 5000 && !m.magic) {   // bir xil sovg'alar bitta qatorda: ×N
    const n = (+lastL.dataset.n || 1) + 1; lastL.dataset.n = n; lastL.dataset.t = Date.now(); let ce = lastL.querySelector('.cnt');
    if (!ce) { ce = document.createElement('b'); ce.className = 'cnt'; lastL.appendChild(ce); } ce.textContent = '×' + n; try { ce.animate([{ scale: '1.35' }, { scale: '1' }], { duration: 220 }); } catch {}
  } else if (!batch && !m.magic && lastL && lastL.dataset.pk === m.from + '|' + (m.grp || m.to) && Date.now() - (+lastL.dataset.t) < 3000 && (+lastL.dataset.ic || 1) < 8) {   // turli sovg'alar ketma-ket: bitta qatorda yonma-yon
    lastL.dataset.ic = (+lastL.dataset.ic || 1) + 1; lastL.dataset.t = Date.now(); lastL.dataset.k = key; lastL.dataset.n = 1; const ce = lastL.querySelector('.cnt'); if (ce) ce.remove();
    const ar = lastL.querySelector('.ar'); if (ar) ar.insertAdjacentHTML('beforebegin', GI(m.e, m.mono));
  } else if (!batch && gRate() > 5) {   // sovg'a yomg'iri: alohida qatorlar o'rniga bitta umumiy qator
    let sm = $('chat').querySelector('.gline.gsum:last-child'); if (!sm) { sm = document.createElement('div'); sm.className = 'gline gsum'; sm.dataset.n = 0; sm.innerHTML = `<span class="gsi"></span><b class="cnt"></b>`; push(sm, ''); }
    sm.dataset.n = +sm.dataset.n + 1; sm.querySelector('.cnt').textContent = `🎁 +${sm.dataset.n} sovg'a`; const gi = sm.querySelector('.gsi'); gi.insertAdjacentHTML('beforeend', GI(m.e, m.mono)); while (gi.children.length > 6) gi.firstElementChild.remove();
  } else if (!batch) {
    const d = document.createElement('div'); d.className = 'gline'; d.dataset.k = key; d.dataset.pk = m.from + '|' + (m.grp || m.to); d.dataset.t = Date.now();
    const tgt = m.grp === '@sel' ? `<span class="gp" style="background:#2fb35a">${m.n} kishiga</span>` : m.grp && GRP[m.grp] ? `<span class="gp" style="background:${{ '@f': '#f0508c', '@m': '#3ea6f0', '@all': '#9b5be0' }[m.grp]}">${GRP[m.grp][2]}</span>` : (B ? av(B) : '');
    d.innerHTML = `${A ? av(A) : ''}${GI(m.e, m.mono)}${m.magic ? `<b style="color:var(--pu2)">×${m.qty}</b>` : ''}<span class="ar">»</span>${tgt}${m.magic ? `<b style="color:#e4492d">+${m.qty} ❤</b>` : ''}`;
    push(d, m.from);
  }
  { const CG = gifts.find(x => x.e === m.e); if (CG && CG.car && !m.mk) return carDrive(m, CG.car, batch); }
  const frog = isHop(m.e) && !m.mk;   // qurbaqa sakramaydi: aylanib uchib borib avatarga yopishadi
  const se = seatEl(m.to), [x1, y1] = seatXY(m.from); let [x2, y2] = seatXY(m.to), tw = 0;
  if (se) {
    const r = seatRect(m.to);
    if (m.mk) { x2 = r.left + r.width * m.mk.x / 100; y2 = r.top + r.height * m.mk.y / 100; }
    else {   // sovg'a turadigan joyni o'lchaymiz (keshlanadi) — aynan o'sha joyga, o'sha o'lchamda uchadi
      const q = geo('s' + m.to + '|' + (m.slot || 'oth') + '|' + (frog ? 1 : 0), () => {
        const pr = document.createElement('img'); pr.className = 'dc ' + (m.slot || 'oth'); pr.style.cssText = 'visibility:hidden;animation:none;transition:none'; pr.alt = '';
        const nm = se.querySelector('.nm'); if (nm) nm.parentNode.insertBefore(pr, nm); else se.appendChild(pr);
        const b = pr.getBoundingClientRect(); pr.remove(); return { left: b.left, top: b.top, width: b.width, height: b.height }; });
      if (q.width) { tw = q.width; x2 = q.left + q.width / 2; y2 = q.top + (q.height || q.width) / 2; }
    }
  }
  // juda ko'p sovg'a birdan kelsa: bir vaqtda 8 tadan ortig'i uchmaydi — to'g'ridan-to'g'ri joyiga qo'yiladi (telefon qotmaydi)
  if (flyN >= 8 && !m.mk) { gSndStart(m, 0); setTimeout(() => giftLand(m, batch, frog), 120); return; }
  const sp = batch ? .4 : speedOf(m.from), drink = m.slot === 'drk' && !m.magic;
  const stick = m.fx === 'stick', kiss = m.fx === 'kiss' || stick, spin = m.fx === 'kiss' || frog, FLY = Math.round(2600 * Math.max(.6, sp));
  const f = document.createElement('div'); f.className = 'gfl' + (drink ? ' drink' : ''); flyN++;
  f.innerHTML = drink ? `<img class="gi base" src="${esc(m.e)}" alt=""><span class="fw" style="animation-duration:${FLY}ms"><img class="gi fill${m.mono ? ' mono' : ''}" src="${esc(m.e)}" alt="" style="animation-duration:${FLY}ms"></span><i class="bub"></i><i class="bub"></i><i class="bub"></i>` : GI(m.e, m.mono);
  f.style.left = x1 - 23 + 'px'; f.style.top = y1 - 23 + 'px'; document.body.appendChild(f);
  // to'g'ri chiziq bo'ylab; o'lchami — turadigan joyidagi o'lcham; o'pich va qurbaqa aylanib boradi; uchishda ovoz yo'q
  const sw = se ? (seatRect(m.to) || { width: 60 }).width : 60, PCT = m.mk ? (stick ? .64 : m.fx === 'kiss' ? .42 : .5) * (m.mk.s || 1) : m.slot === 'hat' ? .48 : .4;
  // o'lcham: uchishda katta (avatarning ~90%) — ko'rinib tursin; yetib borganda joyidagi o'lchamga kichrayadi
  const dx = x2 - x1, dy = y2 - y1, fs = Math.max(.3, Math.min(2.2, (tw || sw * PCT) / 46)), fb = Math.max(fs, Math.min(1.7, sw * .9 / 46)), a1 = m.mk && kiss ? m.mk.a : 0, a0 = spin ? a1 - 720 : a1;
  const T = (x, y, a, k) => `translate(${x}px,${y}px) scale(${k}) rotate(${a}deg)`, Aq = q => a0 + (a1 - a0) * q;
  const kf = [{ transform: T(0, 0, a0, fb * .6), opacity: 0 }, { transform: T(dx * .05, dy * .05, Aq(.05), fb), opacity: 1, offset: .06 }, { transform: T(dx * .72, dy * .72, Aq(.72), fb), opacity: 1, offset: .72 }, { transform: T(dx, dy, a1, fs), opacity: 1 }];
  gSndStart(m, FLY);
  try { f.animate(kf, { duration: FLY, easing: 'linear', fill: 'forwards' }); } catch { f.style.transform = T(0, 0, a1, fb); f.style.transition = `transform ${FLY}ms linear`; requestAnimationFrame(() => f.style.transform = T(dx, dy, a1, fs)); }
  setTimeout(() => {   // yetib borganda — bitta ovoz
    room.deco = room.deco || {}; const d = (room.deco[m.to] = room.deco[m.to] || {}); const s2 = seatEl(m.to);
    if (m.mk) {
      (d.mk = d.mk || []).push(m.mk); if (d.mk.length > 6) d.mk.shift(); f.remove();
      if (s2) { const ph = s2.querySelector('.ph'); const all = ph.querySelectorAll('.mk'); if (all.length >= 6) all[0].remove(); ph.insertAdjacentHTML('beforeend', markHtml(m.mk, 1)); }
      gSndLand(m);
      if (stick) { if (m.to === me.id) hap('medium'); }
      else if (m.fx === 'kiss') {
        if (s2) { s2.querySelectorAll('.gst.kissfx').forEach(x => x.remove()); const g = document.createElement('div'); g.className = 'gst kissfx'; g.innerHTML = iosEmo('💋', 1); s2.appendChild(g); tgMount(g);   // 💋 Telegram animatsiyasi
          setTimeout(() => g.classList.add('out'), 2600); setTimeout(() => g.remove(), 3100); } }
      else { if (m.to === me.id) hap('heavy'); }
      return;
    }
    f.style.opacity = 0; giftLand(m, batch, frog);
  }, FLY - 40);
  setTimeout(() => { f.remove(); flyN--; }, FLY + 300);
}
let flyN = 0; const GRT = []; const gRate = () => { const t = Date.now(); GRT.push(t); while (GRT.length && t - GRT[0] > 2000) GRT.shift(); return GRT.length; };
const SGAP = {}; const sndGap = (k, ms) => { const t = Date.now(); if (t - (SGAP[k] || 0) < ms) return false; SGAP[k] = t; return true; };
// sovg'a joyiga qo'yiladi (bir xil sovg'a qayta kelsa — rasm almashtirilmaydi, faqat yengil «sakrash»)
function giftLand(m, batch, frog) {
  if (!room) return; room.deco = room.deco || {}; const d = (room.deco[m.to] = room.deco[m.to] || {}), sl = m.slot || 'oth', s2 = seatEl(m.to);
  d[sl] = Object.assign({ e: m.e, m: m.mono }, frog ? { w: 1 } : {});
  if (s2) { const cur = s2.querySelector('.dc.' + sl);
    if (cur && cur.getAttribute('src') === m.e) { try { cur.animate([{ scale: '1' }, { scale: '1.18' }, { scale: '1' }], { duration: 260, easing: 'ease-out' }); } catch {} }
    else { s2.querySelectorAll('.dc.' + sl).forEach(x => x.remove()); const nm = s2.querySelector('.nm'); if (nm) nm.insertAdjacentHTML('beforebegin', `<img class="dc ${sl}${m.mono ? ' mono' : ''}" src="${esc(m.e)}" alt="" decoding="async">`); } }
  gSndLand(m);   // hammasi yetib borgach — bitta ovoz
  if (m.to === me.id && sndGap('h', 400)) hap('light');
  if (frog && m.to === me.id) hap('light');
}
// ---------- mashina sovg'asi: yo'l bo'ylab yuradi, orqasidan tutun, har biriga o'z motor ovozi ----------
const CARS = {
  1: { w: 'sawtooth', f: [52, 120, 85], lp: [700, 1500], sub: .5, n: .03, d: 0, horn: [392, 330] },          // Mercedes — silliq
  2: { w: 'sawtooth', f: [68, 200, 120], lp: [900, 2200], sub: .4, n: .04, d: .35, horn: [440, 370] },       // BMW — sport
  3: { w: 'square', f: [85, 270, 150], lp: [1200, 3200], sub: .3, n: .05, d: .45, horn: [523, 440] },        // Porsche — oppozit
  4: { w: 'sawtooth', f: [36, 90, 62], lp: [450, 900], sub: .9, n: .12, d: .2, horn: [262, 220] },           // G-class — dizel gumburlashi
  5: { w: 'sine', f: [48, 96, 72], lp: [400, 800], sub: .6, n: .015, d: 0, vol: .7, horn: [349, 294] },       // Rolls — jimjit
  6: { w: 'sawtooth', f: [95, 360, 210], lp: [1500, 4200], sub: .3, n: .06, d: .6, pops: 1, horn: [587, 494] }, // Ferrari — V8, otishlar
  7: { w: 'sawtooth', f: [105, 400, 250], lp: [1800, 4800], sub: .25, n: .06, d: .7, vib: 1, horn: [659, 554] }, // Lamborghini — V12 qichqiriq
  8: { w: 'square', f: [88, 330, 190], lp: [1400, 3800], sub: .3, n: .05, d: .5, turbo: 1, horn: [622, 523] }  // kulrang Lambo — turbo hushtak
};
function carSound(v, dur) {
  if (SFXF['car' + v]) return playBuf(SFXF['car' + v], .8);   // public/sfx/car1.mp3 ... bo'lsa — haqiqiy ovoz
  const P = CARS[v] || CARS[1], c = ac(); if (!c) return; const t = c.currentTime, vol = .16 * (P.vol || 1);
  const out = c.createGain(); out.gain.setValueAtTime(.0001, t); out.gain.exponentialRampToValueAtTime(vol, t + .15); out.gain.setValueAtTime(vol, t + dur * .8); out.gain.exponentialRampToValueAtTime(.0001, t + dur + .3);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2; lp.frequency.setValueAtTime(P.lp[0], t); lp.frequency.linearRampToValueAtTime(P.lp[1], t + dur * .5); lp.frequency.linearRampToValueAtTime(P.lp[0], t + dur);
  let node = lp;
  if (P.d) { const ws = c.createWaveShaper(), k = P.d * 50, N = 512, cu = new Float32Array(N); for (let i = 0; i < N; i++) { const x = i * 2 / N - 1; cu[i] = (1 + k) * x / (1 + k * Math.abs(x)); } ws.curve = cu; lp.connect(ws); node = ws; }
  node.connect(out).connect(sndOut(c));
  const o = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain(); o.type = P.w; o2.type = 'square'; g2.gain.value = P.sub;
  const fr = (osc, mul) => { osc.frequency.setValueAtTime(P.f[0] * mul, t); osc.frequency.exponentialRampToValueAtTime(P.f[1] * mul, t + dur * .45); osc.frequency.exponentialRampToValueAtTime(P.f[2] * mul, t + dur); };
  fr(o, 1); fr(o2, .5);
  if (P.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 28; lg.gain.value = 6; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur + .35); }
  o.connect(lp); o2.connect(g2).connect(lp); o.start(t); o2.start(t); o.stop(t + dur + .35); o2.stop(t + dur + .35);
  noise(dur, P.n, 'bandpass', 300, 900, .8);
  if (P.turbo) tone(1800, 3600, dur * .5, 'sine', .015, dur * .1);
  if (P.pops) for (let i = 0; i < 4; i++) noise(.05, .25, 'bandpass', 900, 400, 1.2, dur * .55 + i * .13 + Math.random() * .05);
}
// o't oldirish: starter «g'ir-g'ir-g'ir», so'ng motor gurillab o't oladi (public/sfx/carstart.mp3 yoki carstart<N>.mp3 bo'lsa — o'sha)
function carIgnite(v) {
  if (!SND.on) return; const F = SFXF['carstart' + v] || SFXF.carstart; if (F) return playF(F, .85);
  for (let i = 0; i < 6; i++) { noise(.08, .16, 'bandpass', 420, 260, 1.5, i * .095); tone(78, 58, .07, 'square', .045, i * .095); }
  setTimeout(() => carSound(v, .75), 600);
}
function carHorn(v) { if (!SND.on) return; const P = CARS[v] || CARS[1]; [0, .2].forEach(d => { tone(P.horn[0], P.horn[0], .14, 'square', .045, d); tone(P.horn[1], P.horn[1], .14, 'square', .035, d); }); }
function puff(x, y, right) { const p = document.createElement('i'); p.className = 'smk'; p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.setProperty('--dx', (right ? -1 : 1) * (12 + Math.random() * 20) + 'px'); document.body.appendChild(p); setTimeout(() => p.remove(), 1000); }
function carDrive(m, v, quiet) {
  const se = seatEl(m.to), [x1, y1] = seatXY(m.from); if (!se) return;
  const r = se.getBoundingClientRect(), x2 = r.left + r.width * .02, y2 = r.bottom - r.height * .14;
  const W = Math.max(70, Math.min(104, r.width * 1.35)), right = x2 > x1;
  // 1) yuboruvchining profili yonida (qabul qiluvchi tomonida) paydo bo'ladi
  const sf = seatEl(m.from), rf = sf ? sf.getBoundingClientRect() : null;
  const xs = rf ? rf.left + rf.width / 2 + (right ? 1 : -1) * rf.width * .62 : x1, ys = rf ? rf.bottom - rf.height * .14 : y1;
  const dx = x2 - xs, dy = y2 - ys;
  const ang = Math.max(-20, Math.min(20, Math.atan2(dy, Math.abs(dx) || 1) * 180 / Math.PI)) * (right ? 1 : -1);
  const f = document.createElement('div'); f.className = 'carfl'; f.style.width = f.style.height = W + 'px'; f.innerHTML = `<img src="${esc(m.e)}" alt="">`; document.body.appendChild(f);
  const APPEAR = quiet ? 200 : 420, IGN = quiet ? 0 : 1150, T = quiet ? 1500 : 2700, t0 = performance.now(); let lp = 0, ign = false, drv = false;
  const pos = (x, y, a, sc) => { f.style.transform = `translate(${x - W / 2}px,${y - W / 2}px) rotate(${a}deg) scaleX(${right ? -1 : 1}) scale(${sc})`; };
  const exhaust = (x, y, sc) => puff(x + (right ? -1 : 1) * W * .42 * sc, y + W * .1 * sc, right);
  const arrive = () => {
    f.remove(); room.deco = room.deco || {}; const d = (room.deco[m.to] = room.deco[m.to] || {}); d.oth = { e: m.e, m: m.mono };
    const s2 = seatEl(m.to); if (s2) { s2.querySelectorAll('.dc.oth').forEach(x => x.remove()); s2.querySelector('.nm').insertAdjacentHTML('beforebegin', `<img class="dc oth car" src="${esc(m.e)}" alt="">`); }
    if (!quiet && gOnce(m)) { const g = giftSnd(m.e); if (g) playF(g); else carHorn(v); } if (m.to === me.id) hap('success', 1);   // yetib borganda — signal
  };
  const step = now => {
    const el = now - t0;
    if (el < APPEAR) {   // paydo bo'lish: kichikdan sakrab kattalashadi
      const t = el / APPEAR, s1 = 1.70158, e = 1 + (s1 + 1) * (t - 1) ** 3 + s1 * (t - 1) ** 2; pos(xs, ys, 0, Math.max(.05, .5 * e)); return requestAnimationFrame(step);
    }
    if (el < APPEAR + IGN) {   // 2) o't oladi: starter, titraydi, tutun chiqaradi
      if (!ign) { ign = true; if (gFlyOnce(m)) carIgnite(v); }
      const k = (el - APPEAR) / IGN, amp = k < .5 ? .8 : 1.8 * (1 - k) + .6;
      pos(xs + (Math.random() - .5) * amp * 2, ys + (Math.random() - .5) * amp * 2, (Math.random() - .5) * amp, .5);
      if (now - lp > (k < .5 ? 160 : 70)) { lp = now; exhaust(xs, ys, .5); }
      return requestAnimationFrame(step);
    }
    // 3) qabul qiluvchiga yurib boradi (motor ovozi bilan)
    if (!drv) { drv = true; if (!quiet) carSound(v, T / 1000); }
    const t = Math.min(1, (el - APPEAR - IGN) / T), e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const x = xs + dx * e, y = ys + dy * e - Math.abs(Math.sin(t * Math.PI * 10)) * 1.6 * (1 - t), sc = .5 + .5 * Math.min(1, t * 3.5);
    pos(x, y, ang * Math.min(1, t * 6), sc);
    if (now - lp > 42 && t < .96) { lp = now; exhaust(x, y, sc); }
    if (t < 1) requestAnimationFrame(step); else arrive();
  };
  requestAnimationFrame(step);
}
// ---------- qurbaga: sakrab-sakrab boradi, har sakrashda "vaq" ----------
const isHop = e => /_hop(?=[_.])/.test(String(e));
function croak(delay = 0, p = 1) {
  const c = ac(); if (!c) return; const t = c.currentTime + delay, dur = .2 + Math.random() * .06;
  const o = c.createOscillator(), am = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), bp = c.createBiquadFilter(), g = c.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(205 * p, t); o.frequency.exponentialRampToValueAtTime(150 * p, t + dur);
  lfo.type = 'square'; lfo.frequency.value = 34 + Math.random() * 8; lg.gain.value = .5; am.gain.value = .5; lfo.connect(lg).connect(am.gain);
  bp.type = 'bandpass'; bp.frequency.setValueAtTime(1100 * p, t); bp.frequency.exponentialRampToValueAtTime(650 * p, t + dur); bp.Q.value = 2.2;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.32, t + .015); g.gain.setValueAtTime(.3, t + dur * .7); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(am).connect(bp).connect(g).connect(sndOut(c)); o.start(t); lfo.start(t); o.stop(t + dur + .03); lfo.stop(t + dur + .03);
  noise(.05, .06, 'bandpass', 2400, 1600, 1.5, delay);
}
function frogHop(m, quiet) {
  const se = seatEl(m.to), [x1, y1] = seatXY(m.from); if (!se) return;
  const r = se.getBoundingClientRect(), x2 = r.left + r.width * .06, y2 = r.bottom - r.height * .12;
  const W = Math.max(20, r.width * .4), dx = x2 - x1, dy = y2 - y1, dist = Math.hypot(dx, dy);
  const N = Math.max(3, Math.min(6, Math.round(dist / 75))), HT = quiet ? 300 : 470, T = N * HT, t0 = performance.now();
  const f = document.createElement('div'); f.className = 'carfl hop'; f.style.width = f.style.height = W + 'px'; f.innerHTML = `<img src="${esc(m.e)}" alt="">`; document.body.appendChild(f);
  let last = -1;
  const step = now => {
    const tt = Math.min(1, (now - t0) / T), k = Math.min(N - 1, Math.floor(tt * N)), u = tt * N - k;   // k — nechanchi sakrash, u — sakrash ichida 0..1
    if (k !== last) { last = k; if (!quiet || k === 0) croak(0, .92 + Math.random() * .2); }
    const air = Math.min(1, Math.max(0, (u - .14) / .72)), p = (k + air) / N;              // yerda bir oz o'tirib, keyin sakraydi
    const h = (26 + Math.min(40, dist / N * .35)) * 4 * air * (1 - air);
    const x = x1 + dx * p, y = y1 + dy * p - h, sc = .62 + .38 * Math.min(1, tt * 4);
    const sq = u < .14 ? 1 - Math.sin(u / .14 * Math.PI) * .22 : air < 1 ? 1 + Math.sin(air * Math.PI) * .14 : 1 - Math.sin((u - .86) / .14 * Math.PI) * .18;   // siqilish / cho'zilish
    f.style.transform = `translate(${x - W / 2}px,${y - W * .88}px) scale(${sc * (2 - sq)},${sc * sq})`;
    if (tt < 1) requestAnimationFrame(step); else arrive();
  };
  const arrive = () => {
    f.remove(); room.deco = room.deco || {}; const d = (room.deco[m.to] = room.deco[m.to] || {}); d.oth = { e: m.e, m: m.mono };
    const s2 = seatEl(m.to); if (s2) { s2.querySelectorAll('.dc.oth').forEach(x => x.remove()); s2.querySelector('.nm').insertAdjacentHTML('beforebegin', `<img class="dc oth" src="${esc(m.e)}" alt="">`); }
    croak(.05, 1); if (!quiet) croak(.36, .9); if (m.to === me.id) hap('light');
  };
  requestAnimationFrame(step);
}
function flyFx(src, dst, img, kind) {
  if (!src || !dst) return; const [x1, y1] = ctr(src), [x2, y2] = ctr(dst), f = document.createElement('div'); f.className = 'gfl ' + kind;
  f.innerHTML = img ? `<img src="${img}" alt="" style="width:46px;height:46px">` : `<span style="font-size:46px;line-height:1">${emoImg('🖐', '')}</span>`;
  f.style.left = x1 - 23 + 'px'; f.style.top = y1 - 23 + 'px'; document.body.appendChild(f);
  const dx = x2 - x1, dy = y2 - y1, slap = kind === 'slap';
  const kf = slap ? [{ transform: 'translate(0,0) scale(.6) rotate(-60deg)', opacity: 0 }, { transform: `translate(${dx * .3}px,${dy * .3 - 40}px) scale(1.5) rotate(-90deg)`, opacity: 1, offset: .35 }, { transform: `translate(${dx}px,${dy}px) scale(1.25) rotate(25deg)`, opacity: 1 }]
    : [{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { transform: `translate(${dx * .08}px,${dy * .08}px) scale(1)`, opacity: 1, offset: .08 }, { transform: `translate(${dx}px,${dy}px) scale(1)`, opacity: 1 }];   // to'g'ri chiziqda, aylanmasdan
  const T = slap ? 520 : 480; try { f.animate(kf, { duration: T, easing: slap ? 'cubic-bezier(.5,0,.9,.6)' : 'ease-in-out', fill: 'forwards' }); } catch {}
  setTimeout(() => {
    f.remove();
    if (slap) { sfx('slap'); dst.classList.remove('slapped'); void dst.offsetWidth; dst.classList.add('slapped'); emit('star', x2, y2, 8, { v0: 1.5, v1: 4, g: 0, life: 40, z0: .2, z1: .35 }); }
    else dst.insertAdjacentHTML('beforeend', kissImg('lip'));   // o'yindagi o'pish — ovozsiz, tez
  }, T - 20);
}
// ---------- iOS emoji — avatar ustida jonli harakat (aylanmaydi): har emojiga o'z harakati va zarrachalari ----------
// [harakat, zarracha emoji, soni, zarracha turi: fall — ko'zdan yosh, side — kulgidan otilgan yosh, rise — ko'tariladi, pop — atrofda chaqnaydi]
const EA = {
  '🧽': ['scrub', '🫧', 6, 'rise'], '🧼': ['scrub', '🫧', 6, 'rise'],
  '😂': ['laugh', '💧', 6, 'side'], '🤣': ['laugh', '💧', 6, 'side'], '😭': ['sob', '💧', 8, 'fall'], '😢': ['sad', '💧', 3, 'fall1'], '🥺': ['tremble', '💧', 2, 'fall1'],
  '❤️': ['beat', '❤️', 5, 'rise'], '❤': ['beat', '❤️', 5, 'rise'], '🥰': ['beat', '💕', 5, 'rise'], '😍': ['beat', '❤️', 5, 'rise'], '😘': ['kiss', '❤️', 3, 'kiss'], '💋': ['kiss', '❤️', 4, 'rise'],
  '😡': ['angry', '💢', 3, 'pop'], '😱': ['scream', '❗', 2, 'pop'], '🤔': ['think', '❔', 2, 'rise'], '🙄': ['roll'], '😴': ['sleep', '💤', 3, 'zz'],
  '👍': ['thumb', '✨', 4, 'pop'], '👏': ['clap', '✨', 5, 'pop'], '🙏': ['pray', '✨', 3, 'pop'], '🔥': ['flick', '✨', 3, 'rise'], '❤️‍🔥': ['flick', '🔥', 3, 'rise'],
  '💎': ['shine', '✨', 5, 'pop'], '👑': ['shine', '✨', 5, 'pop'], '🥳': ['party', '🎉', 4, 'pop'], '🤑': ['bounce', '💵', 4, 'rise'], '😎': ['nod', '✨', 2, 'pop'],
  '🤩': ['pulse', '⭐', 5, 'pop'], '😈': ['wob', '🔥', 2, 'rise'], '🤡': ['wob'], '🤪': ['crazy'], '🤯': ['blast', '💥', 2, 'pop'], '🌹': ['sway', '🌸', 3, 'rise'],
  '💐': ['sway', '🌸', 3, 'rise'], '💔': ['break', '💧', 2, 'fall1'], '😇': ['bob', '✨', 3, 'pop'], '🥂': ['clink', '✨', 3, 'pop'], '🤗': ['hug', '💛', 3, 'rise'],
  '🤭': ['giggle'], '😉': ['wink', '✨', 1, 'pop'], '😊': ['bob', '💛', 2, 'rise'], '😏': ['smirk'], '🫣': ['peek'], '🫡': ['salute'], '🤠': ['tip'], '😜': ['crazy']
};
const rr = (a, b) => a + Math.random() * (b - a);
function iosEmo(e, noPt) {
  { const k = emoFile(e).toLowerCase(), v = EMOA[k] || EMOA[k.replace(/-fe0f/g, '')];   // haqiqiy animatsiya fayli bo'lsa — o'sha (video)
    if (v) return /\.(webm|mp4)$/i.test(v) ? `<div class="iew"><video class="ie vid" src="${v}" autoplay muted playsinline loop></video></div>` : `<div class="iew"><img class="ie" src="${v}" alt=""></div>`; }
  const tg = TGA.has(cpKey(e)) ? ` data-tg="${cpKey(e)}"` : '';   // Telegram animatsiyasi bo'lsa — yuklanguncha iOS harakati ko'rinadi
  const d = EA[e] || EA[String(e).replace(/️/g, '')] || ['bob'], [an, pe, n0 = 0, kind = 'rise'] = d, n = noPt ? 0 : n0, src = pe ? EMO_CDN + emoFile(pe) + '.png' : '';
  let pts = '';
  for (let i = 0; i < n; i++) {
    let x, y, dx = 0, dl = .55 + i * .42, du = 1.5, sz = 24, k = kind;
    if (kind === 'fall') { x = i % 2 ? 60 : 24; y = 44; dl = .5 + Math.floor(i / 2) * .5 + (i % 2) * .22; du = 1.05; sz = 16; }
    else if (kind === 'fall1') { x = 26; y = 46; dl = .7 + i * .9; du = 1.3; sz = 16; k = 'fall'; }
    else if (kind === 'side') { x = i % 2 ? 66 : 14; y = 34; dx = i % 2 ? 55 : -55; dl = .5 + Math.floor(i / 2) * .5; du = .95; sz = 17; }
    else if (kind === 'pop') { x = rr(-8, 82); y = rr(-8, 70); dl = .5 + i * .38; du = .9; sz = 22; }
    else if (kind === 'zz') { x = 62 + i * 6; y = 8 - i * 4; dx = 14; dl = .5 + i * .6; du = 1.8; sz = 18 + i * 5; k = 'rise'; }
    else if (kind === 'kiss') { x = 58; y = 38; dx = rr(20, 45); dl = .9 + i * .55; du = 1.4; sz = 22; k = 'rise'; }
    else { x = rr(5, 70); y = rr(10, 35); dx = rr(-18, 18); }
    pts += `<img class="ept ept-${k}" src="${src}" alt="" style="left:${x.toFixed(0)}%;top:${y.toFixed(0)}%;width:${sz}%;--dx:${dx.toFixed(0)}%;animation-delay:${dl.toFixed(2)}s;animation-duration:${du}s">`;
  }
  return `<div class="iew"${tg}><img class="ie a-${an}" src="${EMO_CDN + emoFile(e)}.png" alt="${e}" draggable="false" onerror="emoErr(this)">${pts}</div>`;
}
function onGesture(m) {
  { const k = cpKey(m.e || ''); if (k) GU[k] = (GU[k] || 0) + 1; }   // ishlatilish soni (tartib uchun)
  if (m.uid === me.id && m.c !== undefined) { me.coins = m.c; if ($('stk').classList.contains('on') && tab === 'gest') buildTray(); } sfx(gestSnd(m.e));
  const targets = [seatEl(m.uid)]; if ($('pair').style.display === 'block') { if (room.from === m.uid) targets.push($('pa')); else if (room.target === m.uid) targets.push($('pb')); }
  for (const el of targets) {
    if (!el) continue; el.querySelectorAll('.gst').forEach(x => x.remove());
    const d = document.createElement('div'); d.className = 'gst'; d.innerHTML = iosEmo(m.e); el.appendChild(d); tgMount(d);
    setTimeout(() => d.classList.add('out'), 3800); setTimeout(() => d.remove(), 4300);
  }
  const [x, y] = seatXY(m.uid); emit(/❤|💋|🥰|😍|😘|🌹|💐/.test(m.e) ? 'heart' : 'star', x, y, 6, { up: 1.5, v0: .8, v1: 2.5, life: 60, z0: .2, z1: .32 });
  if (m.clean) setTimeout(() => washFace(m.uid, targets), 700);
}
// 🧽 yuvish: pomidor, tuxum, o'pish izlari pufakchalar bilan o'chadi (pul qoladi)
function washFace(uid, els) {
  const d = room && room.deco && room.deco[uid], hop = o => !!o && (o.w || /(^|_)hop(_|\.|~|\?|$)/.test(String(o.e || ''))); let frog = 0;
  if (d) { delete d.mk; if (hop(d.oth)) { delete d.oth; frog = 1; } }   // hammasi: pomidor, tuxum, o'pich, pul va qurbaqa
  if (room && room.lips) delete room.lips[uid];
  for (const el of els) { if (!el) continue;
    el.querySelectorAll('.mk,.lip' + (frog ? ',.dc.oth' : '')).forEach((x, i) => { x.style.animationDelay = i * .08 + 's'; x.classList.add('wash'); setTimeout(() => x.remove(), 1100 + i * 80); });
    const ph = el.querySelector('.ph') || el, b = document.createElement('div'); b.className = 'bubs';
    b.innerHTML = Array.from({ length: 7 }, (_, i) => `<i style="left:${10 + Math.random() * 80}%;--d:${(i * .12).toFixed(2)}s;--z:${(.6 + Math.random() * .7).toFixed(2)}">${emoImg('🫧', '')}</i>`).join('');
    ph.appendChild(b); setTimeout(() => b.remove(), 2200); }
}

// ---------- emoji paneli (VIP) / chat ----------
let emCat = 0;
const emoOff = () => { $('emo').classList.remove('on'); $('cp').classList.remove('emo'); };
function emoLocked() {
  modal(`<div style="text-align:center;font-size:54px;line-height:1">${emoImg('😍', 'em')}</div><p class="mt" style="margin-top:8px">Emoji faqat VIP uchun</p>
  <p style="text-align:center;font-size:13px;font-weight:700;color:var(--t2);margin:0 0 12px">Chatda iOS emoji'lardan foydalanish Telegram Premium yoki Premium pass egalariga ochiq.</p>
  <button class="ob pill3 pu shine" onclick="buy('pass',passUI)">💎 Premium pass olish</button>`);
}
function buildEmo() {
  const P2 = window.EMO_PICK || [['😀', '😀😂🥰😍😘😉😎😢😭😡👍👏❤️🔥']];
  $('emt').innerHTML = P2.map((c, i) => `<button class="${i === emCat ? 'on' : ''}" onclick="emCat=${i};buildEmo()">${emoImg(c[0])}</button>`).join('') + `<button onclick="emoOff()" style="flex:.6;color:var(--t2);font-weight:700">×</button>`;
  const list = P2[emCat][1].match(EMO_RX) || [];
  $('emg').innerHTML = list.map(e => `<button data-e="${e}">${emoImg(e)}</button>`).join('');
}
$('emg').onclick = e => { const b = e.target.closest('button'); if (!b) return; const inp = $('inp'), v = b.dataset.e, s = inp.selectionStart ?? inp.value.length; inp.value = (inp.value.slice(0, s) + v + inp.value.slice(inp.selectionEnd ?? s)).slice(0, 200); hap('light'); };
$('eb').onclick = () => { if (!canEmo()) return emoLocked(); if ($('emo').classList.contains('on')) return emoOff(); trayOff(); buildEmo(); $('emo').classList.add('on'); $('cp').classList.add('emo'); };
const sendTxt = () => { const v = $('inp').value.trim(); if (!v) return; if (!canEmo() && hasEmo(v)) { emoLocked(); return; }
  const men = [...menMap].filter(([n]) => v.includes('@' + n)).map(([, u]) => u);
  S({ t: 'chat', text: v, reply: chReply ? chReply.id : undefined, men }); $('inp').value = ''; chReply = null; menMap.clear(); $('rbar').classList.remove('on'); };
$('snd').onclick = sendTxt; $('inp').onkeydown = e => { if (e.key === 'Enter') sendTxt(); };
$('inp').onfocus = () => { trayOff(); };   // emoji paneli ochiq qoladi, klaviatura bilan birga ishlaydi

// ---------- modal / menyu ----------
// ---- tez ochiladigan oynalar: oxirgi javob darhol ko'rsatiladi, yangi javob kelgach (o'zgargan bo'lsa) jim yangilanadi ----
const AC = new Map(); let mSeq = 0, acFresh = null;
function apiF(path, body, again, fb) {
  const k = path + JSON.stringify(body || {}), c = AC.get(k);
  if (acFresh === k) { acFresh = null; return Promise.resolve(c); }
  const net = api(path, body, 1).then(r => { if (r && r.ok) AC.set(k, r); return r; });
  const use = c || fb;
  if (!use) { modal('<div class="mload"><i></i></div>', 'ml'); const s0 = mSeq; return net.then(r => { if ((!r || !r.ok) && mSeq === s0) closeM(); return r; }); }
  const seq = mSeq + 1;
  net.then(r => {
    if (!r || !r.ok || !again || mSeq !== seq || !$('md').classList.contains('on') || JSON.stringify(r) === JSON.stringify(use)) return;
    const mb = $('mb'), st = mb.scrollTop; acFresh = k; const p = again(); acFresh = null; Promise.resolve(p).then(() => { mb.scrollTop = st; });
  });
  return Promise.resolve(use);
}
// kirishda: sovg'a, butilka, liga, ramka rasmlari jim (yozuvsiz) yuklanadi — oynalar darhol ochiladi
let preDone = 0;
// kirishda hamma rasm oldindan yuklanadi — lekin navbat bilan (bir vaqtda 6 ta, tokcha ochiq bo'lsa 2 ta):
// sekin internetda yuzlab so'rov birdaniga yuborilib, ko'rinib turgan rasmlar navbatda qolib ketmasin
const PQ = { q: [], n: 0 }, PQX = { q: [], n: 0 };   // o'z serverimiz va emoji CDN — alohida navbat (biri osilib qolsa, ikkinchisi to'xtamaydi)
const pqSlow = () => { const c = navigator.connection; return !!(c && (c.saveData || /2g/.test(c.effectiveType || ''))); };
function pqAdd(list) { for (const u of list) if (u && !IMOK.has(u)) (/^https?:/.test(u) ? PQX : PQ).q.push(u); pqRun(); }
function pqRun() {
  const lim = pqSlow() ? 1 : $('stk').classList.contains('on') ? 2 : 6;
  for (const Q of [PQ, PQX]) while (Q.n < lim && Q.q.length) {
    const u = Q.q.shift(); if (IMOK.has(u)) continue; Q.n++;
    const im = new Image(); let done = 0; im.decoding = 'async'; try { im.fetchPriority = 'low'; } catch {}
    const fin = ok => { if (done++) return; clearTimeout(to); Q.n--; if (ok) IMOK.add(u); else { im.src = ''; if (!pqRun.bad.has(u)) { pqRun.bad.add(u); Q.q.push(u); } } if (ok) setTimeout(pqRun, 0); else if (!pqRun.t) pqRun.t = setTimeout(() => { pqRun.t = 0; pqRun(); }, 400); };
    const to = setTimeout(() => fin(false), 15000); im.onload = () => fin(true); im.onerror = () => fin(false); im.src = u;
  }
}
pqRun.bad = new Set();
function preloadAll(m) {
  if (preDone++) return; const U = new Set(), add = u => { if (u && typeof u === 'string' && !/^data:/.test(u)) U.add(u); };
  const gl = (m.gifts || []).filter(g => String(g.e || '').startsWith('img/'));
  gl.filter(g => !isMrGift(g)).forEach(g => add(g.e)); gl.filter(isMrGift).forEach(g => add(g.e));   // avval «Gifts», keyin «MrGifts»
  Object.values(BIMG).forEach(add);
  try { Object.keys(FRI).forEach(k => add(`img/frames/${k}.webp?v=${AV}`)); } catch {}
  setTimeout(() => pqAdd([...U]), 150);
  setTimeout(() => api('bottles', {}, 1).then(r => { if (!r || !r.ok) return; if (!btList) btList = r.list; AC.set('bottles{}', r); pqAdd(r.list.map(b => btImg(b.k))); }), 600);
  setTimeout(() => { const gs = (m.gestures || []).map(g => g.e), top = GPIN.concat(Object.entries(m.gu || {}).sort((a, b) => b[1] - a[1]).map(([k]) => k));
    pqAdd((pqSlow() ? gs.slice(0, 45) : gs).map(e => EMO_CDN + emoFile(e) + '.png'));   // emoji rasmlari — sovg'alardan keyin
    lottieLib().catch(() => {}); top.slice(0, 30).forEach((e, i) => setTimeout(() => { const k = /^[0-9a-f-]+$/.test(e) ? e : cpKey(e); if (TGA.has(k)) tgJson(k); }, 400 + i * 120)); }, 1200);
}
let warmed = 0;
function warmUp() {
  if (warmed++) return; const L = [['top', { by: 'league' }], ['shop', {}], ['bottles', {}], ['wheel', {}], ['ach', {}], ['frames', {}], ['nameplates', {}], ['pass', {}], ['ref', {}], ['tracks', { src: 'ch' }], ['tracks', { src: 'pop' }]];
  const idle = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 300));
  L.forEach(([p, b], i) => setTimeout(() => idle(() => { const k = p + JSON.stringify(b); if (!AC.has(k)) api(p, b, 1).then(r => { if (r && r.ok && !AC.has(k)) { AC.set(k, r); if (p === 'bottles' && !btList) btList = r.list; } }).catch(() => {}); }), 400 + i * 350));
  for (let i = 0; i <= LGT; i++) { const im = new Image(); im.src = `img/league/l${i}.webp?v=${AV}`; }
}
// oyna ichidagi ro'yxatlar uchun: keshdagi darhol, yangisi kelsa qayta chiziladi (yuklash oynasisiz)
async function apiQ(path, body, again) {
  const k = path + JSON.stringify(body || {}), c = AC.get(k);
  if (acFresh === k) { acFresh = null; return c || { ok: false }; }
  const net = api(path, body, 1).then(r => { if (r && r.ok) AC.set(k, r); return r; });
  if (!c) return net;
  const seq = mSeq; net.then(r => { if (!r || !r.ok || !again || mSeq !== seq || JSON.stringify(r) === JSON.stringify(c)) return; acFresh = k; again(); acFresh = null; });
  return c;
}
function modal(h, cls) { mSeq++; $('mw').className = cls || ''; $('md').dataset.k = cls || ''; $('mb').innerHTML = h; $('mb').scrollTop = 0; $('md').classList.add('on'); $('pop').classList.remove('on'); }
const closeM = () => $('md').classList.remove('on'); $('mx').onclick = closeM; $('md').onclick = e => { if (e.target.id === 'md') closeM(); };
const out = r => { const o = $('out'); if (!o) return toast(r.msg || ''); o.style.display = 'block'; o.className = r.ok ? 'ok' : 'er'; o.textContent = r.msg || (r.ok ? 'OK' : 'Xato'); };
const isOwner = () => room && room.owner && room.owner.id === me.id;
const canLock = () => me && ((me.perms || []).includes('lock') || isOwner());
const canBg = () => me && room && (!room.owner || isOwner() || (me.perms || []).includes('bg'));   // hamma (sotib olingan stolda — egasi)
$('b4').onclick = e => {
  e.stopPropagation(); const p = $('pop');
  // ixcham menyu: stollar — xona raqamida, shop — mrbon balansida, butilka — ☰ chat menyusida, panel — sozlamalarda
  const it = [['m_msg', "openMsgs('game')", 'Xabarlar', 'bl'], ['m_ach', 'ach()', 'Yutuqlar', 'yl'], ['m_inv', 'invite()', 'Taklif qilish', 'gr'], ['m_vip', 'vipUI()', 'VIP', 'pu'],
    ['m_bg', 'themeDlg()', 'Fon almashtirish', 'pk'], ['m_rul', 'rules()', 'Qoida', 'gy'], ['m_hlp', 'helpTg()', 'Yordam', 'bl']];
  if (canLock()) it.push([room && room.locked ? 'm_unl' : 'm_lock', "S({t:'lock'})", 'Qulf', 'yl']);
  p.innerHTML = it.map(([k, f, t, c]) => `<button class="pmi" onclick="${f};$('pop').classList.remove('on')"><span class="b3 ${c}${icPicK(k) ? ' pic' : ''}">${ic(k)}</span><small>${t}</small>${k === 'm_msg' && dmUnread ? `<em>${dmUnread > 99 ? '99+' : dmUnread}</em>` : ''}</button>`).join(''); p.classList.toggle('on');
};
document.addEventListener('click', e => { if (!e.target.closest('#pop')) $('pop').classList.remove('on'); });
$('hrt').onclick = () => shop(); $('b1').onclick = () => passUI(); $('b2').onclick = () => wheelUI(); $('b3').onclick = () => ratings(); $('b5').onclick = () => settings(); $('tbn').onclick = () => tables(); $('rf').onclick = () => { S({ t: 'switch' }); hap('light'); };
// yordam: Telegram guruhi
function helpTg() { const u = 'https://t.me/thspinsprt'; try { if (tg && tg.openTelegramLink) return tg.openTelegramLink(u); } catch {} window.open(u, '_blank'); }
// ---- VIP = Telegram Premium (yoki Premium pass): imkoniyatlar jadvali ----
async function vipUI() {
  const r = await apiF('shop', {}, () => vipUI()), v = !!me.vip, ps = !!me.pass, price = (r.ok && r.pass && r.pass.s) || 500;
  const st = v ? (ps ? `Siz VIPsiz · Premium pass` : `Siz VIPsiz · Telegram Premium`) : 'Siz hali VIP emassiz';
  const ok = '<i class="vk on">✓</i>', no = '<i class="vk">—</i>';
  const rows = [['😍', 'Chatda iOS emoji', 0, 1], ['😎', 'VIP imo-ishoralar', 0, 1], ['👑', '7-stol — VIP stol', 0, 1], ['🖼', 'VIP ramkalar', 0, 1], ['🏷', 'Profilda VIP lentasi', 0, 1], ['🎁', "Sovg'alar, o'yin, kunlik bonus", 1, 1], ['👢', 'Tepish va saqlash', 1, 1]];
  modal(`<div class="vip"><div class="viph"><div class="vipc">${emoImg('👑', 'em')}</div><h4>VIP</h4><small>${st}</small>${v ? '<span class="vipok">✓ Faol</span>' : ''}</div>
    <div class="viptb"><div class="vipr hd"><span>Oddiy</span><b>Imkoniyatlar</b><span class="vv">VIP</span></div>
    ${rows.map(([e, t, a, b]) => `<div class="vipr"><span>${a ? ok : no}</span><div class="vipn">${emoImg(e, 'em')}<b>${t}</b></div><span class="vv">${b ? ok : no}</span></div>`).join('')}</div>
    <div class="viphow"><b>Qanday VIP bo'lish mumkin?</b>
      <div class="viph2">${emoImg('✈️', 'em')}<div><b>Telegram Premium</b><small>Telegram Premium foydalanuvchilari avtomatik VIP bo'ladi</small></div></div>
      <div class="viph2">${emoImg('💎', 'em')}<div><b>Premium pass · 30 kun</b><small>Premium bo'lmasa — Telegram Stars orqali</small></div></div></div>
    ${ps ? '' : `<button class="ob pill3 pu shine" onclick="buy('pass',vipUI)">💎 Premium pass olish · ⭐ ${price}</button>`}<div id="out"></div></div>`);
}
function rules() {
  const top = esc(levels.length ? levels[levels.length - 1][0] : 'Brilliand'), mn = cost.min, L = document.documentElement.lang;
  const R = {
    uz: [`Qoidalar`, `🍾 Navbatingizda <b>butilkaga bosing</b>. Butilka qarama-qarshi jinsdagi o'yinchini tanlaydi. Ikkalangiz ham <b>O'pish</b> ni tanlasangiz +10 ball va +1 💋.`,
      `👆 Boshqa o'yinchi avatariga <b>1 marta</b> bosing — sovg'a, <b>2 marta</b> — profil. O'z avataringizga 1 marta — <b>animatsiyali emoji</b>, 2 marta — shaxsiy profil.`,
      `✨ Sehrli ichimlik bitta bosishda yuboriladi; pastidagi <b>+ / −</b> bilan sonini tanlang (×2, ×3 ...): har biri qabul qiluvchiga +1 ❤.`,
      `🎁 Sovg'a tokchasidagi <b>+</b> orqali barcha qizlarga, barcha yigitlarga yoki hammaga birdan sovg'a yuborasiz.`,
      `👢 Profil kartasidan <b>haydash</b>: 30 soniyada hech kim 🛡 saqlamasa, o'yinchi shu stoldan ${mn} daqiqaga chiqadi. 15 daqiqada bir marta bepul, oraliqda — mrbon evaziga: 5, 10, 20 ... 🛡 Saqlash ham shunday.`,
      `⭐ Yulduz = o'pishlar / 2. Eng yuqori daraja — <b>${top}</b>: sehrli ichimlik ochiladi.`,
      `💘 Shaxsiy xabar — ikkalangiz bir-biringizga <b>maftun</b> bo'lgandan keyin ochiladi.`,
      `👑 7-stol — faqat VIP uchun. Stolga <b>raqami orqali</b> kirish mumkin: ☰ → Stollar. Chatda emoji — VIP / Premium pass uchun.`,
      `📅 Har kuni kiring — <b>kunlik bonus</b> (5 kunlik aylana). 🖼 <b>Ramkalar</b> mrbon evaziga sotiladi. 🍾 <b>Butilka</b> (☰ menyuda) mrbon evaziga tanlanadi va stoldagi hamma uchun aylanadi; boshqa odam uni 2 daqiqadan keyin almashtira oladi.`],
    ru: [`Правила`, `🍾 В свой ход <b>нажмите на бутылочку</b>. Она выберет игрока противоположного пола. Если вы оба выберете <b>Поцеловать</b> — +10 очков и +1 💋.`,
      `👆 Нажмите на аватар другого игрока <b>1 раз</b> — подарок, <b>2 раза</b> — профиль. На свой аватар 1 раз — <b>анимированные эмодзи</b>, 2 раза — ваш профиль.`,
      `✨ Волшебный напиток отправляется одним нажатием; кнопками <b>+ / −</b> под ним выберите количество (×2, ×3 ...): каждый даёт получателю +1 ❤.`,
      `🎁 Кнопкой <b>+</b> на полке подарков можно отправить подарок сразу всем девушкам, всем парням или всем.`,
      `👢 <b>Выгнать</b> — в карточке профиля: если за 30 секунд никто не нажмёт 🛡, игрок покинет этот стол на ${mn} мин. Раз в 15 минут бесплатно, в промежутке — за сердца: 5, 10, 20 ... 🛡 Спасение — так же.`,
      `⭐ Звёзды = поцелуи / 2. Высший уровень — <b>${top}</b>: открывается волшебный напиток.`,
      `💘 Личные сообщения открываются, когда вы оба стали <b>поклонниками</b> друг друга.`,
      `👑 Стол 7 — только для VIP. За стол можно войти <b>по номеру</b>: ☰ → Столы. Эмодзи в чате — для VIP / Premium pass.`,
      `📅 Заходите каждый день — <b>ежедневный бонус</b> (цикл 5 дней). 🖼 <b>Рамки</b> продаются за сердца. 🍾 <b>Бутылочка</b> (в меню ☰) выбирается за сердца и крутится для всех за столом; другой игрок сможет сменить её через 2 минуты.`],
    en: [`Rules`, `🍾 On your turn <b>tap the bottle</b>. It picks a player of the opposite gender. If you both choose <b>Kiss</b> — +10 points and +1 💋.`,
      `👆 Tap another player's avatar <b>once</b> — gift, <b>twice</b> — profile. Your own avatar once — <b>animated emoji</b>, twice — your profile.`,
      `✨ The magic drink is sent with one tap; choose the amount with <b>+ / −</b> below it (×2, ×3 ...): each gives the recipient +1 ❤.`,
      `🎁 With <b>+</b> on the gift shelf you can send a gift to all girls, all guys or everyone at once.`,
      `👢 <b>Kick</b> from the profile card: if nobody taps 🛡 within 30 seconds, the player leaves this table for ${mn} min. Free once every 15 minutes, in between — for hearts: 5, 10, 20 ... 🛡 Save works the same way.`,
      `⭐ Stars = kisses / 2. The top level — <b>${top}</b>: unlocks the magic drink.`,
      `💘 Private messages open once you have both become each other's <b>admirers</b>.`,
      `👑 Table 7 is VIP only. Join a table <b>by its number</b>: ☰ → Tables. Emoji in chat — for VIP / Premium pass.`,
      `📅 Come back every day — <b>daily bonus</b> (5-day cycle). 🖼 <b>Frames</b> are sold for hearts. 🍾 The <b>bottle</b> (in the ☰ menu) is chosen for hearts and spins for everyone at the table; another player can change it after 2 minutes.`]
  };
  const X = R[L] || R.uz;
  modal(`<p class="mt">${X[0]}</p><div class="noi18n" style="font-size:13px;font-weight:700;line-height:1.45">${X.slice(1).map(t => `<p>${t}</p>`).join('')}</div>`);
}
// til: o'zbek (asosiy), rus, ingliz — tanlov saqlanadi; almashtirilganda sahifa qayta yuklanadi (lug'at shunda ulanadi)
const curLang = () => document.documentElement.lang || 'uz';
function setLang(v) { if (v === curLang()) return; try { localStorage.setItem('lang', v); } catch {} hap('light'); api('setlang', { lang: v }).catch(() => {}); setTimeout(() => location.reload(), 120); }
function settings() {
  const U = [['dark', 'moon', "Qorong'i"], ['light', 'sun2', "Yorug'"], ['auto', 'auto', 'Avto']];
  const tile = (k, col) => `<span class="sic ${col}${icPicK(k) ? ' pic' : ''}">${ic(k)}</span>`;
  const row = (k, col, t, f, sub = '') => `<button class="sr" onclick="${f}">${tile(k, col)}<b>${t}${sub ? `<small>${sub}</small>` : ''}</b><i class="chv">›</i></button>`;
  modal(`<p class="mt">Sozlamalar</p><div class="uisel">${U.map(([k, i, t]) => `<button class="${uiPref === k ? 'on' : ''}" onclick="setUI('${k}')">${I(i)}${t}</button>`).join('')}</div>
  <div class="uisel lng noi18n">${[['uz', "🇺🇿 O'zbek"], ['ru', '🇷🇺 Русский'], ['en', '🇬🇧 English']].map(([k, t]) => `<button class="${curLang() === k ? 'on' : ''}" onclick="setLang('${k}')">${emoHtml(t.split(' ')[0])}${t.split(' ').slice(1).join(' ')}</button>`).join('')}</div>
  <div class="sme">${av(me)}<div class="n"><b>${label(me)}</b><div>${bdg(me.badges, me.role)}</div></div></div>
  <div class="stt"><div><b>${fmtK(me.kisses || 0)}</b><small>💋 o'pish</small></div><div><b>${fmtK(me.hearts || 0)}</b><small>❤ mrbon</small></div><div><b>${fmtK(me.coins || 0)}</b><small><i class="coin"></i> mrcoin</small></div></div>
  <div class="sl">
    <div class="sr">${tile('s_snd', 'gr')}<b>Ovozlar</b><label class="tgl2"><input type="checkbox" ${SND.on ? 'checked' : ''} onchange="toggleSnd(this.checked)"><i></i></label></div>
    ${FS_OK ? `<div class="sr">${tile('s_fs', 'bl')}<b>To'liq ekran</b><label class="tgl2"><input type="checkbox" ${fsPref === '1' ? 'checked' : ''} onchange="setFS(this.checked)"><i></i></label></div>` : ''}
    <div class="sr">${tile('s_mus', 'pu')}<b>Musiqa</b><input class="rng" type="range" min="0" max="100" value="${mvol}" oninput="setMvol(this.value)" style="--v:${mvol}%"></div>
    ${row('s_prof', 'bl', 'Profil sozlamalari', 'closeM();onboard()', 'jins va yosh')}
    ${row('s_shop', 'or', 'Shop', "shopUI('prof')", 'ramkalar, butilkalar')}
    ${row('s_hb', 'or', 'Soat bonusi', 'hbUI()')}
    ${row('s_day', 'pk', 'Kunlik bonus', 'dailyUI()')}
    ${row('s_hrt', 'rd', 'Mrbon sotib olish', 'shop()')}
    ${row('s_inv', 'tl', "Do'stlarni taklif qilish", 'invite()')}
    ${staff() ? row('m_pan', 'pu', 'Panel', 'closeM();panel()', me.role === 'creator' ? 'creator paneli' : 'admin paneli') : ''}
  </div>
  <div class="sft"><button class="idc" onclick="copyId('${esc(me.id)}')">ID ${esc(me.id)} ${I('copy')}</button><span>⭐ ${me.stars || 0} · ${esc(TRf(me.level || ''))}</span></div>`);
}
function setMvol(v) { mvol = Math.max(0, Math.min(100, parseInt(v) || 0)); try { localStorage.setItem('mvol', mvol); } catch {} try { aud.volume = mvol / 100; tvp.volume = mvol / 100; } catch {} try { if (mp && mp.setVolume) mp.setVolume(mvol); } catch {} const r = document.querySelector('.rng'); if (r) r.style.setProperty('--v', mvol + '%'); }

// ---------- do'stlarni taklif qilish ----------
async function invite() {
  const r = await apiF('ref', {}, () => invite()); if (!r.ok) return toast(r.msg || 'Xato');
  const txt = "🍾 Spin the Bottle — o'pishish va tanishuv o'yini! Men bilan o'yna 👇";
  invite.link = r.link; invite.txt = txt;
  modal(`<div class="hdb" style="background:linear-gradient(135deg,#7fb82c,#3aa76d);text-align:center"><h4>🤝 Do'stlarni chaqirish</h4><small>Har bir do'st uchun mrbon oling</small></div>
  <div class="rwd"><div><span class="b3 bl">${I('user', '')}</span><b>❤ ${fmtK(r.n)}</b><small>oddiy do'st</small></div><div><span class="b3 yl">${I('star', '')}</span><b>❤ ${fmtK(r.p)}</b><small>Telegram Premium do'st</small></div></div>
  <div class="lnk"><input id="rlink" readonly value="${esc(r.link)}"><button class="b3 bl" onclick="copyLink()" aria-label="copy">${I('copy', '')}</button></div>
  <button class="ob pill3 gr" onclick="shareLink()">${I('plane')} Telegram'da ulashish</button>
  <div class="stt"><div><b>${r.count}</b><small>👥 taklif qilingan</small></div><div><b>${r.prem}</b><small>⭐ Premium</small></div><div><b>${fmtK(r.earned)}</b><small>❤ ishlangan</small></div></div>
  ${r.list.length ? `<div class="sec">Taklif qilgan do'stlaringiz</div>` + r.list.map(x => `<div class="lr"><div class="ph" style="background:${avBg({ id: x.name })}">${esc((x.name || '?')[0].toUpperCase())}</div><div class="n">${esc(x.name)} ${x.prem ? '⭐' : ''}</div><div class="v" style="color:var(--acc)">+${fmtK(x.amt)} ❤</div></div>`).join('') : '<p class="hintb">Do\'stingiz havola orqali botga kirib, profilini (jins va yosh) to\'ldirsa — mrbon avtomatik hisobingizga tushadi.</p>'}`);
}
function copyLink() {
  const v = invite.link, done = () => { toast('📋 Havola nusxalandi'); hap('success', 1); };
  try { navigator.clipboard.writeText(v).then(done, () => { const e = $('rlink'); e.select(); document.execCommand('copy'); done(); }); }
  catch { const e = $('rlink'); e.select(); document.execCommand('copy'); done(); }
}
function shareLink() { const u = 'https://t.me/share/url?url=' + encodeURIComponent(invite.link) + '&text=' + encodeURIComponent(invite.txt); openUrl(u); }

function toggleSnd(v) { SND.on = v === undefined ? !SND.on : !!v; try { localStorage.setItem('snd', SND.on ? '1' : '0'); } catch {} if (SND.on) sfx('chime'); hap('light'); }

// ---------- mrcoin do'koni (mrbon evaziga) ----------
async function coinShop(why) {
  const r = await apiF('coins', {}, () => coinShop(why)); if (!r.ok) return toast(r.msg || 'Xato'); me.coins = r.coins;
  modal(`<div class="hdb" style="background:linear-gradient(#ffc83d,#f59e0b);text-align:center"><h4><i class="coin"></i> Mrcoin</h4><small>${why ? esc(why) + ' · ' : ''}Sizda: ${r.coins} mrcoin · ❤ ${fmtK(r.hearts)}</small></div>
  <p style="text-align:center;font-size:12px;font-weight:700;color:var(--t2);margin:0 0 10px">Animatsiyali stikerlar mrcoin evaziga yuboriladi. Mrcoin mrbonga sotib olinadi.</p>
  <div class="shp">${r.packs.map((p, n) => `<div class="hpk" style="animation-delay:${n * .04}s;background:radial-gradient(circle at 50% 30%,#e3c27a26,#0000 72%)"><i class="coin" style="font-size:30px"></i><b style="color:var(--gold)">${p[0]}</b><button class="pill3 rd sbtn" onclick="buyCoins(${n})">❤ ${p[1]}</button></div>`).join('')}</div><div id="out"></div>`);
}
async function buyCoins(i) { const r = await api('coins', { buy: i }); out(r); if (!r.ok) return; me.coins = r.coins; setHearts(r.hearts); sfx('coin'); setTimeout(() => coinShop(), 700); }

// ---------- do'kon (Telegram Stars) ----------
async function shop(why) {
  const r = await apiF('shop', {}, () => shop(why)); if (!r.ok) return toast(r.msg || 'Xato');
  modal(`<div class="hdb hpink" style="text-align:center"><h4>❤ Mrbon do'koni</h4><small>${why ? esc(why) + ' · ' : ''}Sizda: ❤ ${r.hearts}</small></div>
  <div class="shp">${r.packs.map((p, n) => `<div class="hpk" style="animation-delay:${n * .04}s">${emoImg('❤️', 'hsv hem')}<b>${p.h}</b><button class="pill3 yl sbtn" onclick="buy('${p.k}')">${I('star')}${p.s}</button></div>`).join('')}</div>
  <div class="pcard">${I('crown', 'pcrown')}<div><b>Premium pass · 30 kun</b>VIP, 7-stol, chatda emoji, VIP imo-ishoralar, pass mukofotlari${r.has ? '<br>✅ Faol' : ''}</div><button class="pill3 yl sbtn" onclick="buy('pass')">${I('star')}${r.pass.s}</button></div>
  <div class="pcard npcard" onclick="shopUI('chat')"><img class="npico" src="img/nameplates/a_lion.webp" alt=""><div><b>Shop: ramkalar</b>Profil, ism va chat ramkalari · ❤ evaziga</div><button class="pill3 yl sbtn">Ochish</button></div>
  <p style="text-align:center;color:var(--t2);font-size:11px;font-weight:700;margin:8px 0 0">To'lov Telegram Stars ⭐ orqali</p><div id="out"></div>`);
}
// ---------- chat ism ramkalari (do'kon) ----------
const NPL = {"a_lion":[440,93,107,333,26,26,"#1c1a17"],"a_tiger":[440,92,109,330,21,28,"#1c1a17"],"a_wolf":[440,92,117,323,22,21,"#f7e2a6"],"a_snake":[440,90,110,331,22,21,"#f7e2a6"],"a_monkey":[440,95,109,330,24,23,"#f7e2a6"],"a_bear":[440,89,112,327,26,22,"#f7e2a6"],"a_dragon":[440,93,121,318,26,23,"#f7e2a6"],"a_eagle":[440,97,107,332,27,27,"#f7e2a6"],"a_giraffe":[440,100,109,330,32,19,"#f7e2a6"],"flame":[440,177,81,359,47,47,"#141414"],"baroque":[440,119,46,394,31,25,"#3b2608"],"ruby":[440,108,42,398,16,16,"#f7e2a6"],"crystal":[440,130,97,348,37,30,"#f7e2a6"],"minimal":[440,147,93,349,35,35,"#f7e2a6"],"crown":[440,166,172,381,96,33,"#f7e2a6",0.13,0.386,0.332,0.912],"blue":[440,188,190,391,73,69,"#1c3aa6",0.155,0.23,0.389,0.775],"royal":[440,204,132,389,77,55,"#f7e2a6"],"lgn0":[440,100,96,344,22,22,"#fff1dc"],"lgn1":[440,100,96,344,22,22,"#f4f4ee"],"lgn2":[440,100,96,344,22,22,"#eef2f6"],"lgn3":[440,100,96,344,22,22,"#f2f8ff"],"lgn4":[440,100,96,344,22,22,"#fff0dc"],"lgn5":[440,100,96,344,22,22,"#ffffff"],"lgn6":[440,100,96,344,22,22,"#f2f6fa"],"lgn7":[440,100,96,344,22,22,"#fff4d6"],"lgn8":[440,100,96,344,22,22,"#f0f6fc"],"lgn9":[440,100,96,344,22,22,"#f6f6f6"],"lgn10":[440,100,96,344,22,22,"#ffe6c4"],"lgn11":[440,100,96,344,22,22,"#fff6d0"],"lgn12":[440,100,96,344,22,22,"#fbf2fb"],"lgn13":[440,100,96,344,22,22,"#ffe4e8"],"lgn14":[440,100,96,344,22,22,"#e6efff"],"lgn15":[440,100,96,344,22,22,"#e4fff0"],"lgn16":[440,100,96,344,22,22,"#f6eaff"]};   // [W,H, o'rta qism x0,x1, tepa/past chiziq T,B, matn rangi, (avatar doirasi)]
const NPIMG = {};   // creator yuklagan chat/ism ramkalari: k -> { u, L, M, R, m }
const npMeta = k => (NPIMG[k] && NPIMG[k].m) || NPL[k];
const npSrc = (k, part) => NPIMG[k] ? (part ? NPIMG[k][part] : NPIMG[k].u) : `img/nameplates/${k}${part ? '_' + part : ''}.webp?v=${AV}`;
function npBubble(k, inner, p, fs) {
  const m = npMeta(k); if (!m) return inner; const [W, H, xa, xb, T, B, col, cx0, cy0, cx1, cy1] = m;
  const circ = cx0 !== undefined && p ? `<span class="npa" style="left:calc(${(cx0 * W).toFixed(1)}px * var(--s));top:calc(${(cy0 * H).toFixed(1)}px * var(--s));width:calc(${((cx1 - cx0) * W).toFixed(1)}px * var(--s));height:calc(${((cy1 - cy0) * H).toFixed(1)}px * var(--s))">${av(p)}</span>` : '';
  const dark = parseInt(col.slice(1, 3), 16) < 128;
  return `<div class="npb${dark ? ' dk' : ''}${fs ? ' fix' : ''}${/^lgn/.test(k) ? ' uf' : ''}" data-np="${k}" style="--ib:${dark ? '#f4ecdc' : '#1f1a15'};${fs ? `--s:${fs.toFixed(3)};` : ''}--fc:${({ blue: '#2c50c4', crown: '#e0902a' })[k] || '#d4ad5c'};--H:${H};--T:${T};--B:${B};--MW:${xb - xa};--LW:${xa};--RW:${W - xb};color:${col}"><span class="npLw"><img class="npL" src="${npSrc(k, 'L')}" alt="" draggable="false">${circ}</span>`
    + `<div class="npM" style="border-image-source:url(${npSrc(k, 'M')});border-image-slice:${T} 0 ${B} 0 fill"><div class="npc">${inner}</div></div><img class="npR" src="${npSrc(k, 'R')}" alt="" draggable="false"></div>`;
}
// ramka o'lchami matnga moslanadi: bir xil masshtab (bezaklar cho'zilmaydi), faqat o'rta qism eniga cho'ziladi
// ko'p ramkani birga o'lchaymiz: avval hammasini yozamiz, keyin bir marta o'qiymiz (har biri uchun alohida layout — sekin edi)
function npFitAll(els) {
  const E = []; for (const el of els) { const m = npMeta(el.dataset.np), c = el.querySelector('.npc'); if (!m || !c) continue; const H = m[1], smin = 36 / H; E.push({ el, c, H, ph: H - m[4] - m[5], smin, smax: Math.max(smin, 58 / H), s: smin }); }
  if (!E.length) return; for (const x of E) x.el.style.setProperty('--s', x.s.toFixed(3));
  for (let i = 0; i < 3; i++) {   // ramka balandligi 36..58px; matnga moslanadi
    const hs = E.map(x => x.c.offsetHeight + 2); let ch = 0;
    E.forEach((x, j) => { const ns = Math.min(x.smax, Math.max(x.smin, hs[j] / x.ph)); if (Math.abs(ns - x.s) >= .008) { x.s = ns; x.el.style.setProperty('--s', ns.toFixed(3)); ch = 1; } });
    if (!ch) break;
  }
  const hs = E.map(x => x.c.offsetHeight + 2);
  E.forEach((x, j) => { const ov = hs[j] > x.ph * x.s + 1;   // uzun matn: bezaklar burchaklarda (chap-tepa, o'ng-past), xabar atrofida to'liq hoshiya
    if (ov) { x.s = Math.max(x.smin, Math.min(x.smax, 46 / x.H)); x.el.style.setProperty('--s', x.s.toFixed(3)); } x.el.classList.toggle('ov', ov); });
}
const npFit = el => npFitAll([el]);
// stoldagi ism ramkasi: matn joyi ~15px, umumiy balandlik 44px dan oshmaydi
const nnScale = k => { const m = npMeta(k); return m ? Math.min(15 / (m[1] - m[4] - m[5]), 44 / m[1]) : 1; };
const nnHtml = (k, p) => npBubble(k, `<span class="nnt">${label(p)}</span>`, p, nnScale(k));
// ---------- SHOP: profil ramkasi / ism ramkasi / chat ramkasi / chat + ism ----------
let shopTab = 'prof';
const SHOPT = [['prof', 'frame', 'Profil ramkasi'], ['name', 'user', 'Ism ramkasi'], ['chat', 'mail', 'Chat ramkasi'], ['both', 'sparkle', 'Chat + Ism']];
const shopHead = () => `<div class="hdb shhd"><h4>🛍 Shop</h4><small>Sizda: ❤ ${fmtK(me.hearts || 0)}</small></div><div class="shtabs">${SHOPT.map(([k, ic, n]) => `<button class="${shopTab === k ? 'on' : ''}" onclick="shopUI('${k}')">${I(ic)}<span>${n}</span></button>`).join('')}</div>`;
function shopUI(t) { if (t) shopTab = t; return shopTab === 'prof' ? framesUI() : npUI(); }
let npData = null, npSel = '';
async function npUI(msg) { const r0 = await apiF('nameplates', {}, () => npUI()); if (!r0.ok) return toast(r0.msg || 'Xato'); const r = Object.assign({}, r0, { list: lgFirst(r0.list) }); npData = r; const c = npCur(); npSel = c || (npSel && r.list.some(x => x.k === npSel) ? npSel : (r.list[0] || {}).k || ''); renderNp(msg); }
const npCur = () => { const r = npData; return shopTab === 'name' ? r.curN : shopTab === 'chat' ? r.cur : r.cur && r.cur === r.curN ? r.cur : ''; };
const npOwnS = x => shopTab === 'name' ? x.ownN : shopTab === 'chat' ? x.own : x.own && x.ownN;
const npPriceS = x => { const vn = x.vn ?? x.v; return shopTab === 'both' ? (x.own && !x.ownN ? vn : x.ownN && !x.own ? x.v : x.vb) : shopTab === 'name' ? vn : x.v; };   // chat va ism narxi alohida
function renderNp(msg) {
  const r = npData, sc = shopTab, f = r.list.find(x => x.k === npSel), cur = npCur(), top = $('mb') && $('mb').querySelector('.shtabs') ? $('mb').scrollTop : 0;
  const act = !f ? '' : cur === f.k ? `<button class="pill3 gy" onclick="npAct({use:''})">Olib tashlash</button>` : npOwnS(f) ? `<button class="pill3 bl" onclick="npAct({use:'${f.k}'})">Qo'yish</button>`
    : f.lg !== undefined ? `<button class="pill3 gy lgbtn" onclick="lgInfo(${f.lg})">${lgImg(f.lg)} «${lgName(f.lg)}» ligasida ochiladi</button>`
    : `<button class="pill3 pk" onclick="npAct({buy:'${f.k}'})">${I('heart')} ${fmtK(npPriceS(f))} · Sotib olish</button>`;
  const chatDemo = k => `<div class="cm npx"><div class="a"${npMeta(k) && npMeta(k).length > 7 ? ' style="visibility:hidden"' : ''}>${av(me)}</div><div class="t"><b class="who npn" style="color:${esc(nameCol(me.id))}">${esc(me.name)}</b>${npBubble(k, '<div class="tx">Salom hammaga! 👋<span class="tm">12:00</span></div>', me)}</div></div>`;
  const nameDemo = k => `<div class="nndemo"><div class="nnav">${av(me)}</div><div class="nm nmp">${nnHtml(k, me)}</div></div>`;
  const demo = f ? `<div class="npdemo">${sc === 'name' ? nameDemo(f.k) : sc === 'chat' ? chatDemo(f.k) : nameDemo(f.k) + chatDemo(f.k)}</div>` : '';
  const hint = { name: "Stolda avataringiz ostidagi ismingiz shu ramkada chiqadi", chat: "Chatdagi xabarlaringiz shu ramka ichida chiqadi", both: "Bitta ramka — ham stoldagi ismingizga, ham chat xabarlaringizga (arzonroq)" }[sc];
  const tile = x => { const on = cur === x.k, own = npOwnS(x);
    return `<div class="nptl${on ? ' on' : ''}${npSel === x.k ? ' sel' : ''}" onclick="npPick('${x.k}')">${on ? `<i class="ok">${I('check', '')}</i>` : ''}<div class="npv">${sc === 'chat' ? npBubble(x.k, '<div class="tx">Salom! 👋</div>', me) : nnHtml(x.k, me)}</div><b>${esc(x.n)}</b>${own ? '<small class="tp">Sizda</small>' : x.lg !== undefined ? `<small class="lk lgl">${lgImg(x.lg)}${lgName(x.lg)}</small>` : `<small>${I('heart')}${fmtK(npPriceS(x))}</small>`}</div>`; };
  modal(`${shopHead()}<p class="shhint">${hint}</p>${demo}<div class="npinf"><b>${f ? esc(f.n) : ''}</b>${act}</div><div class="npg">${r.list.map(tile).join('')}</div><div id="out"></div>`);
  npFitAll(document.querySelectorAll('#mb .npb:not(.fix)')); $('mb').scrollTop = top; if (msg) out({ ok: true, msg });
}
function npPick(k) { npSel = k; hap('light'); renderNp(); }
async function npAct(x) { x.sc = shopTab; const r = await api('nameplates', x); if (!r.ok) return /Mrbon/.test(r.msg || '') ? shop(r.msg) : toast(r.msg || 'Xato'); AC.set('nameplates{}', Object.assign({}, r, { msg: '' })); r.list = lgFirst(r.list); npData = r; me.np = r.cur; me.nn = r.curN; setHearts(r.hearts); sfx(x.buy ? 'coin' : 'pop'); hap('success', 1); renderNp(r.msg); }
async function buy(item, after) {
  const r = await api('buy', { item }); if (!r.ok) return out(r);
  const done = async () => { const m = await api('me'); if (m.ok) { me = m.me; setHearts(me.hearts); } if (after) after(); else if ($('md').classList.contains('on')) out({ ok: true, msg: '✅ ' + (r.msg || "To'lov qabul qilindi") }); };
  if (r.link) { if (tg && tg.openInvoice) tg.openInvoice(r.link, s => { if (s === 'paid') { hap('success', 1); toast("✅ To'lov qabul qilindi"); setTimeout(done, 900); } else if (s === 'failed') toast("To'lov amalga oshmadi"); }); else window.open(r.link, '_blank'); }
  else if (r.ok) { toast('✅ ' + (r.msg || '')); done(); }
}

// ---------- omad g'ildiragi ----------
let wrot = 0, wbusy = false, wInfo = null;
// ---- Omad g'ildiragi ("Spin the Bottle" uslubi): 16 bo'lak, yashil-moviy, oltin hoshiya, chapda strelka ----
const WIC = {
  h: '<path fill="#f0482f" d="M0 7C-6-1-11-4-11-8.5-11-12-8-14.5-5-14.5-2.6-14.5-.9-13.2 0-11.6.9-13.2 2.6-14.5 5-14.5 8-14.5 11-12 11-8.5 11-4 6-1 0 7Z" transform="translate(0 3.5)"/>',
  c: '<image href="img/ui/mrcoin.svg" x="-12.5" y="-12.5" width="25" height="25"/>',   // mrcoin
  d: '<rect x="-9.5" y="-9.5" width="19" height="19" rx="4.5" fill="#2ecf9f" stroke="#0f7d5f" stroke-width="1.4"/><g fill="#0d3b2e"><circle cx="-4.4" cy="-4.4" r="1.9"/><circle cx="4.4" cy="4.4" r="1.9"/><circle cx="4.4" cy="-4.4" r="1.9"/><circle cx="-4.4" cy="4.4" r="1.9"/></g>'
};
function wheelSvg(segs) {
  const n = segs.length, R = 100, a = 360 / n; let g = '';
  segs.forEach(([ty, v], i) => {
    const a0 = (-90 + i * a) * Math.PI / 180, a1 = (-90 + (i + 1) * a) * Math.PI / 180, mid = -90 + (i + .5) * a;
    g += `<path d="M0 0L${(R * Math.cos(a0)).toFixed(2)} ${(R * Math.sin(a0)).toFixed(2)}A${R} ${R} 0 0 1 ${(R * Math.cos(a1)).toFixed(2)} ${(R * Math.sin(a1)).toFixed(2)}Z" fill="${i === 0 ? 'url(#wjk)' : i % 2 ? '#14a884' : '#1dbf97'}"/>`;
    // son — radius bo'ylab (yon bosh): tor bo'lakda ham sig'adi va qo'shni bo'lakka chiqmaydi; ikonka chetda
    const fs = String(v).length >= 4 ? 11.5 : String(v).length === 3 ? 13 : 15;
    g += `<g transform="rotate(${mid + 90})"><g transform="translate(0 -85) scale(.6)">${WIC[ty] || ''}</g>`
      + `<text transform="translate(0 -${String(v).length >= 4 ? 53 : 56}) rotate(90)" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="800" fill="#fff" stroke="#0b6b52" stroke-width="2.6" paint-order="stroke" font-family="Inter,system-ui" letter-spacing=".2">${v}</text></g>`;
  });
  return `<svg id="wsv" viewBox="-118 -118 236 236" style="transform:rotate(${wrot}deg)"><defs><linearGradient id="wrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset=".5" stop-color="#f5b81c"/><stop offset="1" stop-color="#e0960c"/></linearGradient>
    <radialGradient id="wjk"><stop offset=".3" stop-color="#7fe0a0"/><stop offset="1" stop-color="#46c47a"/></radialGradient></defs>
    <circle r="114" fill="url(#wrim)"/><circle r="104" fill="#c98a0a" opacity=".35"/>${g}<circle r="100" fill="none" stroke="#0e8f6e" stroke-width="1.2"/></svg>`;
}
const wChances = r => (r.free ? 1 : 0) + (r.extra || 0);
const wDice = (sz = 18) => `<svg class="wdc" viewBox="-11 -11 22 22" width="${sz}" height="${sz}">${WIC.d}</svg>`;
// kunlik jekpot (1000 ❤) g'olibi — g'ildirak ostida hamma uchun ko'rinadi; bosilsa profili ochiladi
function wWinner(j) {
  const jv = fmtK(((wInfo && wInfo.segs && wInfo.segs[0]) || [0, 1000])[1]);
  if (!j || !j.today) return `<div class="wwin wnone"><span class="wcup">💰</span><div><b class="wy">Bugungi g'olib</b><span>Jekpot <i class="wh">${I('heart')}</i><b>${jv}</b></span><small class="wsub">Bugun hali hech kim yutmadi — birinchi bo'ling!</small></div></div>`;
  return `<div class="wwin" role="button" onclick="profileId('${esc(String(j.id))}')">${av({ id: j.id, name: j.name, photo: j.photo })}<div style="flex:1;min-width:0"><b class="wy">Bugungi g'olib</b><b class="wn">${esc(j.name || '')}</b><span>bugun jekpotni yutdi <i class="wh">${I('heart')}</i><b>${fmtK(j.v)}</b></span></div><span class="wgo2">›</span></div>`;
}
async function wheelUI() {
  const r = await apiF('wheel', {}, () => wbusy ? null : wheelUI()); if (!r.ok) return toast(r.msg || 'Xato'); wInfo = r; $('wdot').classList.toggle('on', !!r.free);
  modal(`<div class="wfull">
    <div class="wtop"><h3>Omad g'ildiragi</h3><p>«Aylantirish»ni bosing — g'ildirak aylanadi va sovg'angizni olasiz!</p>
      <div class="wch">Urinishlar: <span class="wpill" onclick="wheelShop()">${wDice()}<b id="wcn">${wChances(r)}</b><i class="wplus">+</i></span></div></div>
    <div id="whl"><div class="wptr"><svg viewBox="0 0 40 30"><path d="M2 4h20l14 11-14 11H2l8-11z" fill="#f5b81c" stroke="#c9860a" stroke-width="2" stroke-linejoin="round"/><path d="M6 8h14l9 7-9 7H6l5-7z" fill="#ffe28a"/></svg></div>
      ${wheelSvg(r.segs)}<span class="whub"><svg viewBox="-12 -12 24 24"><path d="M0 9C-8-1-12-4-12-8.5-12-12-9-14.5-6-14.5-3-14.5-1-13 0-11 1-13 3-14.5 6-14.5 9-14.5 12-12 12-8.5 12-4 8-1 0 9Z" transform="translate(0 3)" fill="#fff" stroke="#e8a317" stroke-width="2.4"/></svg></span></div>
    <div class="wprice">Narxi: ${wDice()} <b>1</b>${r.free ? ' <small>· bugun 1 ta bepul</small>' : ''}</div>
    <button class="pill3 gr wgo" id="wgo" onclick="spinW()">Aylantirish</button>
    <div id="out"></div>${wWinner(r.jack)}</div>`, 'wmodal');
}
function wheelShop() {
  const r = wInfo || { packs: [] }, pile = n => { const P6 = { 1: [[35, 17]], 2: [[22, 18], [48, 18]], 3: [[20, 26], [48, 26], [34, 6]], 5: [[8, 30], [34, 30], [60, 30], [21, 10], [47, 10]], 6: [[8, 32], [34, 32], [60, 32], [21, 14], [47, 14], [34, -3]] }[n] || [[35, 17]];
    return `<div class="wpile">${P6.map(([x, y]) => `<span style="left:${x}px;top:${y}px">${wDice(26)}</span>`).join('')}</div>`; };
  modal(`<div class="wshop"><h4>Urinishlar do'koni</h4><div class="wsg">${r.packs.map((p, i) => [p, i]).reverse().map(([p, i]) => `<div class="wcard" onclick="wheelBuy(${i})"><b>${p[0]}</b>${pile([1, 2, 3, 5, 6][i] || 1)}<span><i class="wh">${I('heart')}</i>${fmtK(p[1])}</span></div>`).join('')}</div><div id="out"></div></div>`, 'wmodal');
}
async function wheelBuy(i) {
  const r = await api('wheel', { buyH: i }); if (!r.ok) return /Mrbon/.test(r.msg || '') ? shop(r.msg) : toast(r.msg || 'Xato');
  setHearts(r.hearts); sfx('coin'); hap('success', 1); wInfo = Object.assign(wInfo || {}, r); toast(r.msg); wheelUI();
}
async function spinW() {
  if (wbusy) return; const c = wInfo ? wChances(wInfo) : 1; if (!c) return wheelShop();
  wbusy = true; const r = await api('wheel', { spin: 1 }); if (!r.ok) { wbusy = false; return /urinish/.test(r.msg || '') ? wheelShop() : out(r); }
  const n = r.info.segs.length, a = 360 / n, tgt = ((270 - (r.idx + .5) * a) % 360 + 360) % 360, cur = ((wrot % 360) + 360) % 360;
  wrot += ((tgt - cur + 360) % 360) + 360 * 6 + (Math.random() - .5) * a * .6; $('wsv').style.transform = `rotate(${wrot}deg)`; hap('medium'); sfx('spin', 4600);
  wInfo = r.info; if ($('wcn')) $('wcn').textContent = wChances(r.info);
  setTimeout(() => {
    wbusy = false; hap('success', 1); const [x, y] = ctr($('whl'));
    if (r.ty === 'h') { setHearts(r.hearts, '+' + r.win); sfx(r.jack ? 'magic' : 'coin'); }
    else if (r.ty === 'c') { me.coins = r.coins; sfx('coin'); emit('star', x, y, 10, { v0: 1, v1: 3, g: 0, life: 60 }); }
    else { sfx('sparkle'); emit('star', x, y, 10, { v0: 1, v1: 3, g: 0, life: 60 }); }
    emit('confetti', x, y, r.jack ? 24 : 8, { up: 3, v0: 2, v1: 5, z0: .12, z1: .22 });
    { const w = document.querySelector('#mb .wwin'); if (w && r.info) w.outerHTML = wWinner(r.info.jack); }
    out({ ok: true, msg: r.jack ? `🎉 JEKPOT! +${r.win} ❤` : r.ty === 'h' ? `🎉 Yutuq: +${r.win} ❤` : r.ty === 'c' ? `🎉 Yutuq: +${r.win} mrcoin` : `🎉 Yutuq: +${r.win} urinish` });
    if ($('wcn')) $('wcn').textContent = wChances(r.info); $('wdot').classList.toggle('on', !!r.info.free);
    if (r.jack) setTimeout(() => wheelUI(), 2500);
  }, 4700);
}

// ---------- mavsumiy pass ----------
async function passUI(msg) { const r = await apiF('pass', {}, msg ? null : () => passUI()); if (!r.ok) return toast(r.msg || 'Xato'); renderPass(r, msg); }
function renderPass(r, msg) {
  const L = document.documentElement.lang || 'uz', pr = Math.min(100, Math.round((r.today || 0) / r.goal * 100)), todayOk = (r.levels[r.day - 1] || {}).ok;
  const MN = { uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'], ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
  const dt = t => { const d = new Date(t + 5 * 3600000), day = d.getUTCDate(), m = (MN[L] || MN.uz)[d.getUTCMonth()]; return L === 'en' ? `${m} ${day}` : L === 'ru' ? `${day} ${m}` : `${day}-${m}`; };   // Toshkent sanasi
  const cell = (x, tr) => { const done = tr === 'p' ? x.cp : x.cf, v = tr === 'p' ? x.p : x.f, lockP = tr === 'p' && !r.has, ok = x.ok && !done && !lockP;
    return `<button class="rw ${tr === 'p' ? 'pr' : ''} ${done ? 'dn' : ok ? 'av' : ''}" onclick="claim(${x.l},'${tr}')">${done ? '✓ ' : lockP ? '🔒 ' : ''}❤ ${v}</button>`; };
  const mid = x => { const st = x.l === r.day ? 'td' : x.l > r.day ? 'fu' : x.ok ? 'ok' : 'ms';
    return `<div class="pd ${st}"><b>${dt(x.at)}</b><small>${st === 'td' ? (x.ok ? '✓ Bugun' : 'Bugun') : st === 'ok' ? '✓' : st === 'ms' ? "o'tdi" : x.l + '-kun'}</small></div>`; };
  modal(`<div class="hdb" style="background:linear-gradient(135deg,#7b4bd6,#c35be0)"><h4>💎 Mavsumiy pass · ${r.day}/${r.days}</h4><small>Har kuni ${r.goal} ball yig'ing — shu kunning sovg'asi ochiladi</small>
    <div class="pbar"><i style="width:${pr}%"></i></div><div class="ptd"><span>${todayOk ? '✅ Bugungi sovg\'a ochildi' : `Bugun: ${r.today || 0} / ${r.goal} ball`}</span><span>Mavsum tugashiga: ${r.days - r.day + 1} kun</span></div></div>
  ${r.has ? `<p style="text-align:center;font-size:12px;font-weight:700;color:var(--pu2);margin:0 0 8px">✅ Premium pass faol${r.perm ? ' (doimiy)' : ` · ${r.left} kun`}</p>` : `<button class="ob pill3 pu shine" onclick="buy('pass',passUI)">Premium pass olish · ⭐ ${r.price}</button>`}
  <div class="prow ph3"><span>BEPUL</span><span>Sana</span><span>PREMIUM</span></div>
  ${r.levels.map(x => `<div class="prow${x.l === r.day ? ' today' : ''}" ${x.l === r.day ? 'id="ptoday"' : ''}>${cell(x, 'f')}${mid(x)}${cell(x, 'p')}</div>`).join('')}
  <p class="phint">Ball: sizni o'pishsa +5, o'zaro o'pishsangiz yana +5. O'tkazib yuborilgan kun yopiq qoladi; ${r.days} kundan keyin yangi mavsum boshlanadi.</p><div id="out"></div>`);
  if (msg && typeof msg === 'string') out({ ok: true, msg });
  else if (!msg) { const t = $('ptoday'); if (t) requestAnimationFrame(() => { const mb = $('mb'); mb.scrollTop = Math.max(0, t.offsetTop - mb.clientHeight / 2 + 20); }); }
  api('me').then(m => { if (m.ok) me = m.me; });
}
async function claim(l, tr) { const r = await api('pass', { claim: { lvl: l, track: tr } }); if (!r.ok) return toast(r.msg); setHearts(r.hearts, r.msg.replace(' ❤', '')); hap('success', 1); const sc = $('mb').scrollTop; renderPass(r, true); $('mb').scrollTop = sc; }

// ---------- yutuqlar ----------
async function ach(k) {
  const r = k ? await api('ach', { claim: k }) : await apiF('ach', {}, () => ach()); if (!r.ok) return toast(r.msg); if (k) { setHearts(r.hearts, r.msg.replace(' ❤', '')); hap('success', 1); }
  modal(`<div class="hdb" style="background:linear-gradient(#3ea6f0,#6bc1ff);text-align:center"><h4>🏆 Yutuqlar</h4><small>Bajaring va ❤ mrbon oling</small></div>` +
    r.list.map((a, n) => { const mx = a.next || a.tiers[a.tiers.length - 1], w = Math.min(100, Math.round(a.v / mx * 100)); return `<div class="ach" style="animation-delay:${n * .04}s"><div class="ic">${emoImg(a.ic)}</div><div class="bx"><b>${esc(a.n)}</b> <span class="stz">${'⭐'.repeat(a.d)}${'☆'.repeat(a.tiers.length - a.d)}</span><small>${a.v} / ${a.next || '✓ MAX'}</small><div class="bb"><i style="width:${w}%"></i></div></div>${a.can ? `<button class="pill3 gr sbtn" onclick="ach('${a.k}')">+${a.rew}❤</button>` : a.next ? `<span style="font-size:11px;font-weight:700;color:var(--t3)">+${a.rew}❤</span>` : ''}</div>`; }).join(''));
}

// ---------- reyting ----------
const RT = [['league', '', 'Ligalar'], ['kisses', "💋", "Eng ko'p o'pilgan"], ['score', '🏅', 'Eng yuqori ball'], ['mpM', '🎵', "Eng ko'p musiqa qo'yganlar"], ['mpV', '🎬', "Eng ko'p video qo'yganlar"], ['gx', '😊', "Eng ko'p animatsiyali stiker"]];
let rtLg = -1;
const rtTabs = by => `<div class="tabs rtb">${RT.map(([k, e]) => `<button class="${k === by ? 'on' : ''}" onclick="ratings('${k}')">${k === 'league' ? lgImg(me && me.lvl) : emoImg(e)}</button>`).join('')}</div>`;
const rtNo = (i, lg) => lg === LGT && i < 3 ? medImg(i + 1, 'medr') : i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1 + '.';
async function ratings(by = 'league', lg) {
  if (by === 'league') { if (lg !== undefined) rtLg = lg; const q = rtLg >= 0 ? { by, lg: rtLg } : { by }; const r = await apiF('top', q, () => ratings('league')); if (!r.ok) return toast(r.msg || 'Xato'); rtLg = r.lg; return rtLeague(r); }
  const r = await apiF('top', { by }, () => ratings(by)); if (!r.ok) return toast(r.msg || 'Xato'); const t = RT.find(x => x[0] === by) || RT[1]; rtList = r.list || [];
  modal(`<div class="hdb" style="background:linear-gradient(#5fb0f5,#9fd0ff)">${rtTabs(by)}<div style="margin-top:8px;font-size:15px;font-weight:700;text-align:center">${t[2]}</div></div>` +
    (r.list.map((p, i) => `<div class="lr" onclick="rtOpen(${i})" style="cursor:pointer">${av(p)}<div class="n">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1 + '.'} ${esc(p.name)}</div><div class="v" style="color:var(--acc)">${emoImg(t[1])}${fmtK(p.v)}</div></div>`).join('') || '<p style="text-align:center;color:var(--t2)">Hali hech kim yo\'q</p>') +
    `<div class="lr me" onclick="profile(me)" style="cursor:pointer">${av(r.mine.p)}<div class="n">${r.mine.rank}. ${esc(r.mine.p.name)}</div><div class="v" style="color:var(--acc)">${emoImg(t[1])}${fmtK(r.mine.v)}</div></div>`);
}

// ligalar: tepada 6 ta liga, tanlangan ligada TOP 10; «?» — liga haqida
const LGC = [['#8a5a2e', '#c99662'], ['#6e6e68', '#a9a9a2'], ['#3f454c', '#7b838b'], ['#4d6278', '#9fb5ca'], ['#9a4a16', '#e08a3c'], ['#5c6b78', '#c9d3dc'],
  ['#9a6a08', '#f1c232'], ['#4b6a86', '#b9d6ee'], ['#7d7466', '#e6ddcf'], ['#a35400', '#f59e2a'], ['#1f74b8', '#5fc3f4'], ['#8a7f88', '#f3ecf2'],
  ['#9c1739', '#f0507a'], ['#2c3f9c', '#7a8cf0'], ['#0f7a53', '#3fd59b'], ['#6a2fb0', '#b98af5'], ['#3b3f9e', '#58c7f0']];
// ---------- ⏱ soat bonusi va kunlik faollik bellashuvi ----------
let HBS = null, hbAuto = 0;
const hrsTxt = h => h >= 1 ? `${+h} soat` : `${Math.round(h * 60)} daqiqa`;
const otTxt = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h} soat ${m} daq` : `${m} daq`; };
const whenFree = f => { if ($('md').classList.contains('on')) return setTimeout(() => whenFree(f), 2500); f(); };
// stolda o'tirgan vaqt: server har daqiqa sanaydi; ekranda — soat:daqiqa:soniya:yuzdan bir (00:00:00:00), yuqorida va oynada
// 00:00:00:00 — soat : daqiqa : soniya : soniyaning yuzdan biri (tez sanaydi)
const hms = s => { const ms = Math.max(0, s * 1000), t = Math.floor(ms / 1000), z = n => String(n).padStart(2, '0'); return `${z(Math.floor(t / 3600))}:${z(Math.floor(t / 60) % 60)}:${z(t % 60)}:${z(Math.floor(ms / 10) % 100)}`; };
let hbSync = { ot: 0, at: Date.now(), run: false };
function hbClock() {
  const live = !!(HBS && room && inGame && ws && wsUp), now = Date.now();
  if (HBS && HBS.ot !== hbSync.base) hbSync = { base: HBS.ot, ot: HBS.ot || 0, at: now, run: live };
  if (hbSync.run) hbSync.ot += (now - hbSync.at) / 1000; hbSync.at = now; hbSync.run = live;
  const e = $('hbc'); if (e) e.hidden = !HBS; tmrRow(); clkHb(); if (HBV && $('hbring')) hbRing();
}
// tez soat 00:00:00:00 — soat:daqiqa:soniya matni soniyada BIR marta yangilanadi (soniya chegarasiga moslab),
// yuzdan birlar esa CSS animatsiya (raqamlar tasmasi, transform) — JS ham, layout ham ishlamaydi: o'yin qotmaydi
const CS_UP = Array.from({ length: 100 }, (_, i) => String(i).padStart(2, '0')).join('\n'), CS_DN = Array.from({ length: 100 }, (_, i) => String(99 - i).padStart(2, '0')).join('\n');
const clkHtml = (pre, down) => `${pre}<b class="tms">00:00:00</b>:<i class="cs"><i class="csr">${down ? CS_DN : CS_UP}</i></i>`;
function clkSet(el, ms, run, down, pre) {
  if (!el) return; if (!el.querySelector('.tms')) el.innerHTML = clkHtml(pre, down);
  ms = Math.max(0, ms); const sec = Math.floor(ms / 1000), z = n => String(n).padStart(2, '0'), s = el.querySelector('.tms');
  const t = `${z(Math.floor(sec / 3600))}:${z(Math.floor(sec / 60) % 60)}:${z(sec % 60)}`; if (s.textContent !== t) s.textContent = t;
  const r = el.querySelector('.csr'); let a = r._a; if (!a || a.playState === 'idle') a = r._a = r.getAnimations ? r.getAnimations()[0] : null; if (!a) return;   // getAnimations uslubni qayta hisoblatadi — bir marta olinadi
  const pe = down ? 999 - ms % 1000 : ms % 1000; let d = Math.abs((a.currentTime || 0) % 1000 - pe); d = Math.min(d, 1000 - d);
  if (d > 45 || (run ? a.playState !== 'running' : a.playState !== 'paused')) { try { a.currentTime = pe; run ? a.play() : a.pause(); } catch {} }
}
function clkHb() {
  clearTimeout(clkHb.t); if (!HBS) return; const run = !!hbSync.run, ms = (hbSync.ot + (run ? (Date.now() - hbSync.at) / 1000 : 0)) * 1000;
  clkSet($('hbc'), ms, run, 0, '⏱ '); clkSet($('hbot'), ms, run, 0, '');
  if (run && !document.hidden) clkHb.t = setTimeout(clkHb, 1000 - ms % 1000 + 3);
}
function clkFr() {
  clearTimeout(clkFr.t); const e = $('frc'); if (!e || e.hidden || !me) return; const left = (+me.freeUntil || 0) - Date.now(); if (left <= 0) return frcTick();
  clkSet(e, left, true, 1, '🎉 '); if (!document.hidden) clkFr.t = setTimeout(clkFr, left % 1000 + 3);
}
document.addEventListener('visibilitychange', () => { clkHb(); clkFr(); });
// taymer qatori ko'rinsa — stol bir qator pastga suriladi (o'yinchilar to'silmasin)
function tmrRow() { const on = !!($('hbc') && !$('hbc').hidden) || !!($('frc') && !$('frc').hidden), g = $('game'); if (g && g.classList.contains('tmro') !== on) g.classList.toggle('tmro', on); }
setInterval(hbClock, 1000);
function hbOpenAuto() { if (!inGame || !$('game').classList.contains('on')) return setTimeout(hbOpenAuto, 300); whenFree(() => hbUI()); }   // kirishda birinchi — soat bonusi (kunlik bonus undan keyin)
// ⏱ Soat bonusi oynasi: markazda — sekundomer siferblati (1/3/6 soat belgilari halqada), ostida pog'onalar yo'li,
// pastda — kunlik faollik bellashuvi (shohsupa + ro'yxat)
let HBV = null;   // ochiq oyna ma'lumoti (halqa va "keyingi bonus" har soniyada yangilanadi)
const hbNum = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const hbLeft = sec => { sec = Math.max(0, Math.ceil(sec / 60)); const h = Math.floor(sec / 60), m = sec % 60; return h ? (m ? `${h} soat ${m} daq` : `${h} soat`) : `${m} daq`; };
function hbRing() {
  const v = HBV, svg = $('hbring'); if (!v || !svg) return; const ot = hbSync.ot + (hbSync.run ? (Date.now() - hbSync.at) / 1000 : 0), L = v.last * 3600, C = 2 * Math.PI * 86;
  svg.querySelector('.pr').style.strokeDashoffset = C * (1 - Math.min(1, ot / L));
  v.tiers.forEach(([h], i) => { const n = svg.querySelector(`.nd${i}`); if (n) n.classList.toggle('on', ot >= h * 3600 || !!(v.otG & (1 << i))); });
  const nx = v.tiers.findIndex(([h], i) => !(v.otG & (1 << i)) && ot < h * 3600), e = $('hbnx'); if (!e) return;
  const t = nx < 0 ? '<b>Hammasi olindi</b><small>Ertaga yana</small>' : `<b>+${hbNum(v.tiers[nx][1])} mrbon</b><small>${hbLeft(v.tiers[nx][0] * 3600 - ot)} qoldi</small>`;
  if (e.innerHTML !== t) { e.innerHTML = t; e.classList.toggle('done', nx < 0); }
  v.tiers.forEach(([h], i) => { const st = $('hbs' + i); if (!st) return; const got = !!(v.otG & (1 << i)) || ot >= h * 3600, x = got ? 'Olindi' : i === nx ? hbLeft(h * 3600 - ot) + ' qoldi' : 'Kutilmoqda';
    if (st.textContent !== x) st.textContent = x; st.parentNode.classList.toggle('ok', got); st.parentNode.classList.toggle('nx', i === nx); });
}
async function hbUI() {
  const r = await api('hb'); if (!r.ok) return toast(r.msg || 'Xato'); HBS = Object.assign(HBS || {}, r.me); const c = r.cfg, st = r.me;
  const last = c.tiers[c.tiers.length - 1][0], C = 2 * Math.PI * 86; HBV = { tiers: c.tiers, last, otG: st.otG };
  // halqa: 0 soat — tepada, soat yo'nalishida; har soatda kichik chiziq, pog'onalarda sovg'a tugunchasi
  const pt = (h, R) => { const a = (h / last) * 2 * Math.PI - Math.PI / 2; return [110 + R * Math.cos(a), 110 + R * Math.sin(a)]; };
  const ticks = Array.from({ length: Math.floor(last) }, (_, i) => { const [x1, y1] = pt(i + 1, 70), [x2, y2] = pt(i + 1, 76); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }).join('');
  const nodes = c.tiers.map(([h], i) => { const [x, y] = pt(h, 86); return `<g class="nd nd${i}" transform="translate(${x} ${y})"><circle r="15"/><text y="5">${i + 1}</text></g>`; }).join('');
  const tier = ([h, mb], i) => `<div class="hbs${i === c.tiers.length - 1 ? ' fin' : ''}"><i class="dot">${i + 1}</i><b>${hrsTxt(h)}</b><span class="mb">+${hbNum(mb)}</span>${i === c.tiers.length - 1 && c.free ? `<span class="fr">+${c.free} daq bepul</span>` : ''}<small id="hbs${i}"></small></div>`;
  const R = c.rank || [], top = r.top || [], P = [top[1], top[0], top[2]];
  const pod = [2, 1, 3].map((n, k) => { const p = P[k]; return `<div class="pd p${n}">${p ? `<div class="pa">${av(p)}${medImg(n, 'pm')}</div><div class="pn">${esc(p.name)}</div><div class="pv">${hbNum(p.v)} ball</div>` : `<div class="pa ghost"><div class="ph"></div>${medImg(n, 'pm')}</div><div class="pn">Bo'sh</div><div class="pv">—</div>`}<div class="st"><b>+${fmtK(R[n - 1] || 0)}</b><small>mrbon</small></div></div>`; }).join('');
  const rest = top.slice(3).map(p => `<div class="hr${p.id === me.id ? ' me' : ''}"><span class="rk">${p.r}</span>${av(p)}<span class="nm2">${esc(p.name)}</span><span class="pt">${hbNum(p.v)}</span><span class="rw">+${fmtK(R[p.r - 1] || 0)}</span></div>`).join('');
  const meRow = st.rank && st.rank <= 10 ? '' : `<div class="hr me"><span class="rk">${st.rank || '—'}</span>${av(me)}<span class="nm2">Siz</span><span class="pt">${hbNum(st.ap)}</span><span class="rw">${st.ap ? 'TOP 10 ga kiring' : 'Hali ball yo\'q'}</span></div>`;
  const rules = [['💬', 'Xabar', c.pts.chat], ['🎵', 'Musiqa', c.pts.music], ['🎬', 'Video', c.pts.video], ['🪙', 'Mrcoin', c.pts.coin]].map(([e, t, v]) => `<div class="ru">${emoImg(e)}<b>+${v}</b><small>${t}</small></div>`).join('');
  modal(`<div class="hb2"><p class="mt">Soat bonusi</p>
    <div class="dial"><svg id="hbring" viewBox="0 0 220 220" aria-hidden="true"><defs><linearGradient id="hbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc94d"/><stop offset="1" stop-color="#ff7a45"/></linearGradient><radialGradient id="hbf" cx="50%" cy="42%" r="62%"><stop offset="0" stop-color="#352a6e"/><stop offset="1" stop-color="#17122f"/></radialGradient></defs>
      <circle class="face" cx="110" cy="110" r="102"/><circle class="tr" cx="110" cy="110" r="86"/><g class="tk">${ticks}</g>
      <circle class="pr" cx="110" cy="110" r="86" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 110 110)"/>${nodes}</svg>
      <div class="dc"><small>Bugun stolda</small><b id="hbot"></b><span id="hbnx"></span></div></div>
    <div class="hbpath">${c.tiers.map(tier).join('')}</div>
    <p class="hbnote">Stolda o'tirgan har daqiqa hisoblanadi, bonus o'zi tushadi. Har kuni 00:00 da hisob yangidan boshlanadi.</p>
    <div class="hbsec"><b>Faollik bellashuvi</b><span>⏳ <span id="lgcd">${cdTxt(r.end)}</span></span></div>
    <div class="rules">${rules}</div>
    <div class="pod">${pod}</div>
    ${rest}${meRow}
    ${top.length ? '' : `<p class="hbemp">Bugun hali hech kim ball yig'madi. Chatda yozing yoki musiqa qo'ying — birinchi bo'ling!</p>`}
    <button class="ob pill3 gr" onclick="closeM()">Davom etish</button></div>`, 'hbm');
  lgData = { end: r.end }; clearInterval(lgTick.t); lgTick.t = setInterval(lgTick, 1000); hbClock(); hbRing();
}
// bepul vaqt: yuqori qatorda soat sanaydi
function frcTick() {
  const e = $('frc'); if (!e) return; const left = (me && +me.freeUntil || 0) - Date.now();
  if (left <= 0 || FREE) { e.hidden = true; tmrRow(); clearInterval(frcTick.t); frcTick.t = 0; if (left <= 0 && frcTick.was) { frcTick.was = 0; toast('⏱ Bepul vaqt tugadi'); if ($('stk').classList.contains('on')) buildTray(); } return; }
  frcTick.was = 1; e.hidden = false; tmrRow(); clkFr(); if (!frcTick.t) frcTick.t = setInterval(frcTick, 1000);
}
function hbResShow(m) {
  whenFree(() => { setHearts(m.h); modal(`<div class="lgres"><p class="mt">⏱ Faollik bellashuvi</p><p class="hint2" style="text-align:center">Kechagi ball: <b>${fmtK(m.ap)}</b> · <b>${m.r}-o'rin</b></p>
    <div class="lgrw1 t3"><b>+${fmtK(m.mb)} mrbon</b>${m.tier ? `<small>Soat bonusi bilan jami: ${fmtK(m.tier + m.mb)} mrbon</small>` : ''}</div><button class="ob pill3 gr" onclick="closeM()">Zo'r!</button></div>`); sfx('magic'); hap('success', 1); });
}
// creator: soat bonusi sozlamalari
async function hbCfgUI() {
  const r = await api('panel', { action: 'hbcfg', get: 1 }); if (!r.ok) return toast(r.msg || 'Xato'); const c = r.cfg;
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">⏱ Soat bonusi</p>
    <div class="sec">Pog'onalar (soat → mrbon)</div>${[0, 1, 2].map(i => `<div class="hbcr"><input id="hbh${i}" inputmode="decimal" value="${c.tiers[i] ? c.tiers[i][0] : ''}" placeholder="soat"><span>soat →</span><input id="hbm${i}" inputmode="numeric" value="${c.tiers[i] ? c.tiers[i][1] : ''}" placeholder="mrbon"></div>`).join('')}
    <label class="pl">Oxirgi pog'onaga yetganga bepul vaqt (daqiqa, 0 — yo'q)<input id="hbfree" inputmode="numeric" value="${c.free || 0}"></label>
    <div class="sec">Faollik ballari</div><div class="hbcr4">${[['chat', '💬 Chat'], ['music', '🎵 Musiqa'], ['video', '🎬 Video'], ['coin', '🪙 Mrcoin']].map(([k, t]) => `<label>${t}<input id="hbp_${k}" inputmode="numeric" value="${c.pts[k]}"></label>`).join('')}</div>
    <div class="sec">TOP 10 qo'shimcha mrbon</div><div class="hbcr10">${c.rank.map((v, i) => `<label>${i + 1}<input id="hbr${i}" inputmode="numeric" value="${v}"></label>`).join('')}</div>
    <button class="ob pill3 gr" onclick="hbCfgSave()">Saqlash</button><div id="out"></div>`);
}
async function hbCfgSave() {
  const v = id => ($(id) ? $(id).value.trim() : ''); const tiers = [0, 1, 2].map(i => [v('hbh' + i), v('hbm' + i)]).filter(t => t[0] !== '' && t[1] !== '');
  const r = await api('panel', { action: 'hbcfg', tiers, free: v('hbfree'), rank: [...Array(10).keys()].map(i => v('hbr' + i)), pts: { chat: v('hbp_chat'), music: v('hbp_music'), video: v('hbp_video'), coin: v('hbp_coin') } });
  out(r); if (r.ok) hap('success', 1);
}
// kunlik liga bellashuvi: bugungi ballar (1 sovg'a = 1 ball), o'tish bali, 00:00 gacha qolgan vaqt, TOP 10 sovg'alari
let lgData = null;
const cdTxt = t => { const ms = Math.max(0, t - Date.now()), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60; return h ? `${h} soat ${m} daq` : `${m} daq ${sec} s`; };
function lgTick() { const e = $('lgcd'); if (!e || !lgData) return clearInterval(lgTick.t); e.textContent = cdTxt(lgData.end); }
function rtLeague(r) {
  rtList = r.list || []; lgData = r; const lg = r.lg, L = r.leagues[lg] || {}, c = LGC[lg], mine = r.mine || {};
  modal(`<div class="hdb lghd" style="background:linear-gradient(160deg,${c[0]},${c[1]})">${rtTabs('league')}
    <div class="lgs">${r.leagues.map((x, i) => `<button class="lgb${i === lg ? ' on' : ''}${i === r.my ? ' me' : ''}" onclick="ratings('league',${i})">${lgImg(i)}<small>${esc(lgName(i))}</small></button>`).join('')}</div>
    <div class="lgban">${lgImg(lg, 'lgbig')}<div class="lgbt"><b>${esc(lgName(lg))} ligasi</b><small>🎯 O'tish: ${fmtK(L.min)} ball · bugun ${L.cnt || 0} o'yinchi</small><small class="lgtp">⏳ <span id="lgcd">${cdTxt(r.end)}</span> · 🎁 1 sovg'a = 1 ball</small></div><button class="lgq" onclick="lgInfo(${lg})" aria-label="?">?</button></div>
    <button class="lgrwb" onclick="lgRw(${lg})">🏆 TOP 10 sovg'alari · 1-o'rin +${fmtK((r.rw && r.rw[0] && r.rw[0].mb) || 0)} mrbon</button></div>` +
    (rtList.map((p, i) => `<div class="lr${i < 3 ? ' t3' : ''}${p.ok ? ' lok' : ''}" onclick="rtOpen(${i})">${av(p)}<div class="n"><span class="rno">${rtNo(i, lg)}</span> ${esc(p.name)}</div><div class="v lgv">🎁${fmtK(p.v)}${p.ok ? '<i class="lgok">✓</i>' : ''}</div></div>`).join('') || `<p class="lgemp">Bugun bu ligada hali hech kim ball yig'madi — sovg'a yuboring va birinchi bo'ling!</p>`) +
    `<div class="lr me" onclick="profile(me)">${av(mine.p || me)}<div class="n">${lgImg(r.my)} ${mine.rank ? mine.rank + '.' : '—'} ${esc((mine.p || me).name)}${r.my !== lg ? `<small class="lgmy">${esc(lgName(r.my))}</small>` : ''}</div><div class="v lgv">🎁${fmtK(mine.v || 0)}<small>/${fmtK(mine.min || 0)}</small></div></div>`);
  clearInterval(lgTick.t); lgTick.t = setInterval(lgTick, 1000);
  setTimeout(() => { const b = document.querySelector('.lgs .lgb.on'); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 40);   // 17 liga — tanlangani ko'rinsin
}
// TOP 10 sovg'alari (shu liga uchun)
function lgRw(lg) {
  const r = lgData; if (!r) return; const rw = r.lg === lg ? r.rw : null; if (!rw) return ratings('league', lg);
  modal(`<button class="bk" onclick="ratings('league',${lg})">‹</button><p class="mt" style="margin-top:-26px">🏆 ${esc(lgName(lg))} — TOP 10</p>
    <p class="hint2">Har kuni 00:00 da yakunlanadi. <b>${fmtK(r.leagues[lg].min)} ball</b>dan o'tganlarning hammasi ${lg < LGT ? `<b>${esc(lgName(lg + 1))}</b> ligasiga ko'tariladi` : 'shu ligada qoladi (eng yuqori liga)'}; ular orasidagi TOP 10 sovg'a oladi.</p>
    <div class="lgrwl">${rw.map(w => `<div class="lgrw1${w.r <= 3 ? ' t3' : ''}"><span class="lgrn">${w.r <= 3 ? medImg(w.r, 'medl') : w.r}</span><b>+${fmtK(w.mb)} mrbon</b>${w.em ? `<small>😊 ${w.em}x animatsiyali emoji</small>` : ''}${w.gf ? `<small>🎁 ${w.gf}x qulflangan sovg'a ochiladi</small>` : ''}</div>`).join('')}</div>`);
}
// kun yakuni natijasi (kecha) — bir marta ko'rsatiladi
function lgResult(m) {
  if (!m || !me) return; if (m.h !== undefined) setHearts(m.h);
  const up = m.up !== undefined;
  modal(`<div class="lgres">${lgImg(up ? m.up : m.L, 'lgbig')}<p class="mt">${up ? `⬆️ ${esc(lgName(m.up))} ligasi!` : `🏆 ${esc(lgName(m.L))} ligasi yakuni`}</p>
    <p class="hint2" style="text-align:center">Kechagi ball: <b>🎁 ${fmtK(m.lp)}</b> / ${fmtK(m.min)}${m.r ? ` · <b>${m.r}-o'rin</b>` : ''}</p>
    ${m.r ? `<div class="lgrw1 t3"><b>+${fmtK(m.mb)} mrbon</b>${m.em.length ? `<small>😊 Ochildi: ${m.em.map(e => emoImg(e)).join(' ')}</small>` : ''}${m.gf.length ? `<small>🎁 ${m.gf.length} ta sovg'a ochildi</small><div class="lgrgf">${m.gf.map(e => GI(e)).join('')}</div>` : ''}</div>` : ''}
    ${!m.pass ? `<p class="hint2" style="text-align:center">O'tish uchun ${fmtK(m.min)} ball kerak edi — bugun yana urinib ko'ring!</p>` : ''}
    <button class="ob pill3 gr" onclick="closeM()">Zo'r!</button></div>`);
  if (m.r || up) { sfx('magic'); hap('success', 1); }
  api('me').then(x => { if (x.ok) { me = x.me; } });
}
// liga haqida: talablar, ochiladigan profil va ism ramkalari, mening yo'lim
function lgInfo(focus) {
  const lp = (me && me.lp) || 0, my = (me && me.lvl) | 0, MINS = LGN.map((_, i) => (lgData && lgData.leagues && lgData.leagues[i] ? lgData.leagues[i].min : 300 + 200 * i)), nx = my < LGT;
  const card = i => { const ok = my >= i;
    return `<div class="lgc${ok ? ' ok' : ''}${i === my ? ' cur' : ''}" id="lgc${i}" style="--c1:${LGC[i][0]};--c2:${LGC[i][1]}"><div class="lgch">${lgImg(i, 'lgm')}<div><b>${esc(lgName(i))}</b><small>🎯 O'tish: ${fmtK(MINS[i])} ball</small></div><span class="lgst">${ok ? (i === my ? 'Siz shu yerdasiz' : '✓ Ochildi') : '🔒'}</span></div>
      ${LGF[i] !== undefined ? `<div class="lgrw"><div class="lgr1"><div class="frp lgfp"><div class="ph" style="background:${avBg(me)}">${me.photo ? `<img src="${esc(me.photo)}" referrerpolicy="no-referrer" onerror="this.remove()">` : esc((me.name || '?')[0].toUpperCase())}</div>${frameSvg('lg' + LGF[i])}</div><small>Profil ramkasi</small></div>
      <div class="lgr2"><div class="lgnn">${nnHtml('lgn' + LGF[i], me)}</div><small>Ism va chat ramkasi</small></div></div>` : ''}
      ${i === LGT ? `<div class="lgmd">${medImg(1, 'medl')}${medImg(2, 'medl')}${medImg(3, 'medl')}<small>Eng yaxshi 3 talik — oltin, kumush va bronza medal (TOP o'rniga)</small></div>` : ''}</div>`; };
  modal(`<button class="bk" onclick="ratings('league')">‹</button><p class="mt" style="margin-top:-26px">🏆 Ligalar</p>
    <div class="lgme">${lgImg(my, 'lgm')}<div style="flex:1"><b>${esc(lgName(my))} ligasi · bugun 🎁${fmtK(lp)}</b><div class="bb"><i style="width:${Math.min(100, Math.round(lp / MINS[my] * 100))}%"></i></div><small>${lp >= MINS[my] ? (nx ? `✅ Ertaga ${esc(lgName(my + 1))} ligasidasiz!` : '✅ Bugungi TOP 10 uchun kurashing!') : `O'tish uchun yana ${fmtK(MINS[my] - lp)} ball (00:00 gacha)`}</small></div></div>
    <p class="lghint">🎁 Har bir yuborilgan sovg'a = 1 ball. Har kuni 00:00 da (O'zbekiston vaqti) yakunlanadi: ligangizning o'tish balidan o'tganlarning hammasi keyingi ligaga ko'tariladi, ular orasidagi TOP 10 — mrbon, animatsiyali emoji va qulflangan sovg'alar oladi. Yog'och–Bronza va Brilliand ligalarida yangi profil va ism ramkasi ochiladi.</p>
    ${LGN.map((_, i) => card(i)).join('')}`, 'lgm');
  npFitAll(document.querySelectorAll('#mb .npb:not(.fix)'));
  const el = $('lgc' + (focus | 0)); if (el && focus) setTimeout(() => el.scrollIntoView({ block: 'center' }), 30);
}

// ---------- fasl mavzusi (creator): tugmalar, menyular va ekranda fasl bezaklari — hammada darhol almashadi ----------
const SEAS_N = { none: ['✨', 'Oddiy', 'Bezaksiz, odatiy ko\'rinish'], spring: ['🌸', 'Bahor', 'Tugmalarda gullar, ekranda gul barglari tushadi'], summer: ['🌼', 'Yoz', 'Romashkalar, yashil barglar va quyosh uchqunlari'],
  autumn: ['🍁', 'Kuz', 'Tugmalarda va ekranda zarg\'aldoq barglar'], winter: ['❄️', 'Qish', 'Tugmalarda qor, ekranda qor yog\'adi'], newyear: ['🎄', 'Yangi yil', 'Qor, archa shoxi, chiroqlar va oltin yulduzlar'], eid: ['🌙', 'Qurbon hayiti', 'Oltin oy, yulduzlar va fonarlar'] };
function seasonUI() {
  const cur = (window.Season && Season.get()) || 'none';
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">🌸 Fasl mavzusi</p><p class="hint2">Tanlangan mavzu barcha o'yinchilarda darhol yoqiladi: tugmalar va menyular ustida bezak, ekranda tushayotgan zarrachalar, stol va shaxsiy xabarlarda fasl foni. Bezaklar bosishga xalaqit bermaydi.</p>
  <div class="sesg">${Object.entries(SEAS_N).map(([k, [e, n, d]]) => `<div class="sesc${k === cur ? ' on' : ''}" data-s="${k}" role="button" onclick="seasonSet('${k}')"><span class="sesi"${k === 'none' ? '' : ` style="background-image:url(img/season/bg_${k}_m.webp)"`}>${k === 'none' ? emoImg(e) : `<img src="img/season/btn_${k}.webp" alt="">`}</span><b>${e} ${n}</b><small>${d}</small>${k === 'none' ? '' : `<span class="sesb"><label class="pill3 gy sbtn" onclick="event.stopPropagation()">🖼 Fon<input type="file" accept="image/*" onchange="seasonBgUp('${k}',this)"></label><button class="pill3 gy sbtn" onclick="event.stopPropagation();seasonBgSet('${k}','')">↩️</button></span>`}</div>`).join('')}</div><div id="out"></div>`, 'sesm');
}
// creator: fasl fonini o'z rasmiga almashtirish (4K gacha, telefonda siqiladi)
async function seasonBgUp(k, inp) {
  const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return;
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(f); });
    const sc = Math.min(1, 3840 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); toast('⏳ Yuklanmoqda...');
    let q = .86, blob; do { blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', q)); q -= .08; } while (blob && blob.size > 3.8 * 1024 * 1024 && q > .4);
    const r = await (await fetch('/api/bgupload', { method: 'POST', headers: { 'x-init': initData, 'Content-Type': 'image/jpeg' }, body: blob })).json();
    if (!r.ok) return toast(r.msg || 'Xato'); seasonBgSet(k, r.url);
  } catch (e) { toast("Rasmni o'qib bo'lmadi"); }
}
async function seasonBgSet(k, url) { const r = await api('panel', { action: 'seasonbg', s: k, url }); out(r); if (r.ok && window.Season) Season.set(Season.get(), r.sbg); }
async function seasonSet(k) { const r = await api('panel', { action: 'season', s: k }); out(r); if (r.ok) { if (window.Season) Season.set(r.season); document.querySelectorAll('.sesc').forEach(b => b.classList.toggle('on', b.dataset.s === r.season)); hap('success', 1); } }

// ---------- stollar: 7 (VIP), 77, 777, 7777, 77777 ----------
async function tables() {
  const r = await apiF('rooms', {}, () => tables()); if (!r.ok) return toast(r.msg || 'Xato');
  const spA = r.special.map((t, n) => {
    const cls = t.vip ? 'vip' : t.sold ? 'sold' : 'free', lk = t.locked ? I('lock') : '';
    const sub = t.vip ? '👑 Faqat VIP · admin · CEO' : t.sold ? (t.mine ? '⭐ Sizning stolingiz' : 'Egasi: ' + esc(t.owner || '')) : 'Sotuvda';
    const btn = !t.vip && !t.sold ? `<button class="pill3 yl sbtn" onclick="event.stopPropagation();buy('t${t.id}',tables)">${I('star')}${t.price} · Start</button>` : '';
    return `<div class="tc ${cls}" style="animation-delay:${n * .04}s" onclick="enterT(${t.id},${t.can ? 1 : 0})"><div class="tr">${lk}${I('user')}${t.n}</div><b>${t.vip ? '👑 ' : ''}${t.id}</b><small>${sub}</small>${btn}</div>`;
  }); if (r.ceo) spA.splice(r.special.findIndex(t => t.vip) + 1, 0, ceoTile(r.ceo)); const sp = spA.join('');
  const rec = (r.tables || []).filter(t => !t.cur).map(t => `<button class="rtbn${t.ban ? ' ban' : ''}" onclick="enterT(${t.id},1)"><b>#${t.id}</b><small>${t.locked ? I('lock') : ''}${I('user')} ${t.n}</small></button>`).join('');
  const gv = (r.givers || []).map(p => `<div class="lr gvr" onclick="enterT(${p.room},1)">${av(p)}<div class="n">${label(p)}<div class="gvs">🎁 sizga sovg'a yuborgan · ${p.room}-stolda</div></div><div class="v">${I('user')} ${p.n}/12</div></div>`).join('');
  modal(`<p class="mt">Stollar</p><div class="tnum"><span>#</span><input id="tnum" inputmode="numeric" maxlength="6" placeholder="Stol raqami" autocomplete="off"><button class="pill3 bl" onclick="enterNum()">Kirish</button></div>
  <button class="ob pill3 gr" onclick="S({t:'switch'});closeM()">${I('dice')} Tasodifiy stol</button>
  ${rec ? `<div class="sec">So'nggi stollar</div><div class="rtl">${rec}</div>` : ''}${gv ? `<div class="sec">Sovg'a yuborganlar · o'yinda</div>${gv}` : ''}<div class="tg2">${sp}</div>
  <div class="sec">Ochiq stollar</div>` + (r.list.map(x => `<div class="lr" onclick="enterT(${x.id},${x.ban ? 0 : 1})" style="cursor:pointer"><div class="ph" style="background:var(--bg3)"><img src="img/ui/ui_chat_icon_bottle.webp" style="width:62%;height:auto"></div><div class="n">#${x.id} ${x.locked ? I('lock') : ''}${x.ban ? ' ⛔' : ''}</div><div class="v" style="color:var(--t2)">${I('user')} ${x.n}/12</div></div>`).join('') || '<p style="text-align:center;color:var(--t2);font-size:12px">—</p>'));
}
// doimiy CEO'ning maxfiy xonasi — faqat unga ko'rinadi (VIP xona ostida)
const ceoTile = c => c ? `<div class="tc ceo${c.open ? ' open' : ''}" onclick="enterT(${c.id},1)"><div class="tr">${I('user')}${c.n}</div><b>${esc(c.name)}</b><small>${c.own ? (c.open ? "🟢 Ochiq — hamma kira oladi. Siz chiqsangiz xona yopiladi" : "🔒 Yopiq — boshqalar ko'rmaydi. Siz kirgandan keyin hamma kira oladi") : "👑 Doimiy CEO xonasi · 🟢 ochiq"}</small></div>` : '';
function enterNum() { const n = parseInt(String(($('tnum') || {}).value || '').replace(/\D/g, '')); if (!(n >= 1 && n <= 999999)) return toast('Stol raqamini kiriting'); enterT(n, 1); }
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'tnum') enterNum(); });
function enterT(id, ok) { if (room && room.id === id) return closeM(); S({ t: 'switch', room: id }); closeM(); }
const canImg = () => staff() || !!(me && me.pass);   // rasm: Premium pass / admin / creator
function themeDlg() {
  const T = [['auto', 'var(--sbgm, url(img/bg/wood.webp?v=2612020)) center/cover', '🌸 Fasl foni'], ['wood', 'url(img/bg/wood.webp?v=2612020) center/cover', "Yog'och"], ['oak', 'url(img/bg/oak.webp?v=2612020) center/cover', "Tabiiy yog'och"], ['mahog', 'url(img/bg/mahog.webp?v=2612020) center/cover', 'Qizil daraxt'], ['planks', 'url(img/bg/planks.webp?v=2612020) center/cover', 'Taxtalar'], ['xmas1', 'url(img/bg/xmas1.webp?v=2612021) center top/cover', 'Yangi yil'], ['xmas2', 'url(img/bg/xmas2.webp?v=2612021) center top/cover', 'Archa'], ['spark', 'url(img/bg/spark.webp?v=2612021) center top/cover', 'Bayram kechasi'], ['grass', 'url(img/bg/grass.webp?v=2612021) center/cover', 'Maysa'], ['love', 'url(img/bg/love.webp?v=2612062) center/cover', '❤️ Love'], ['wood0', 'url(img/bg/wood0.webp) center/cover', "Och yog'och (eski)"], ['birch', 'url(img/bg/birch.webp) center/cover', 'Qayin'], ['wood2', 'url(img/bg/wood2.webp) center/cover', "Qizil yog'och"], ['walnut', 'radial-gradient(#5a3620,#1c100a)', "Yong'oq"], ['dark', 'radial-gradient(#34323e,#0c0c10)', 'Noir'], ['green', 'radial-gradient(#1d7550,#06140f)', 'Zumrad'], ['blue', 'radial-gradient(#27498c,#060c1a)', 'Safir'], ['purple', 'radial-gradient(#57298c,#0d0716)', 'Ametist'], ['rose', 'radial-gradient(#82214a,#12040a)', 'Bordo'], ['damask', 'url(img/bg/damask.webp) center/cover', 'Damask'], ['deco', 'url(img/bg/deco.webp) center/cover', 'Art-deko'], ['cream', 'url(img/bg/cream.webp) center/cover', 'Krem naqsh']];
  const mine = thFor === 'me', curT = mine ? (me.myTh || {}).theme : room && room.theme;
  modal(`<p class="mt">🎨 Fonni almashtirish</p>${segFor(thFor, 'thForSet')}<p style="text-align:center;font-size:11.5px;font-weight:700;color:var(--t2);margin:2px 0 10px">${mine ? "Fon faqat sizga ko'rinadi — barcha stollarda" : "Stoldagi hamma shu fonni ko'radi · 24 soatda o'z holiga qaytadi"}</p>
  <div class="sw">${T.map(([k, c, n]) => `<button class="${curT === k ? 'on' : ''}" style="background:${c}" onclick="S({t:'theme',theme:'${k}',for:thFor});closeM()">${n}</button>`).join('')}</div>
  ${mine && me.myTh ? `<button class="ob pill3 gy" style="margin-top:10px" onclick="S({t:'theme',theme:'reset',for:'me'});closeM()">↺ Stol fonini ko'rish</button>` : ''}
  ${canImg() ? `<label class="ob pill3 pu bgup" style="margin-top:12px">${I('upload')} Telefondan rasm qo'yish<input type="file" id="bgf" accept="image/*"></label><div class="prg" id="bgp"><i></i></div>`
    : `<button class="ob pill3 gy" style="margin-top:12px;--c1:#c9c3bd;--c2:#9a928a;--c3:#6f6861" onclick="toast('🔒 Rasm qo\\'yish — Premium pass, admin va creator uchun');buy('pass',themeDlg)">${I('lock')} Rasm qo'yish — Premium pass</button>`}<div id="out"></div>`);
  const f = $('bgf'); if (f) f.onchange = e => bgUpload(e.target.files[0]);
}
// rasmni telefonda kichraytirib (1280px, JPEG) yuklaymiz — tez va yengil
function bgUpload(file) {
  if (!file) return; if (!/^image\//.test(file.type)) return out({ ok: false, msg: 'Faqat rasm tanlang' });
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    URL.revokeObjectURL(url); const k = Math.min(1, 1280 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
    cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    cv.toBlob(b => {
      if (!b) return out({ ok: false, msg: "Rasmni o'qib bo'lmadi" });
      const x = new XMLHttpRequest(), g = $('bgp'); if (g) { g.style.display = 'block'; g.firstChild.style.width = '0'; }
      x.open('POST', '/api/bgupload'); x.setRequestHeader('x-init', initData); x.setRequestHeader('Content-Type', 'image/jpeg');
      x.upload.onprogress = e => { if (g && e.lengthComputable) g.firstChild.style.width = Math.round(e.loaded / e.total * 100) + '%'; };
      x.onload = () => { let r = {}; try { r = JSON.parse(x.responseText); } catch {} if (!r.ok) return out({ ok: false, msg: r.msg || 'Yuklash xatosi' }); S({ t: 'theme', theme: 'img', img: r.url, for: thFor }); closeM(); toast('🖼 Fon yangilandi'); };
      x.onerror = () => out({ ok: false, msg: 'Tarmoq xatosi' }); x.send(b);
    }, 'image/jpeg', .82);
  };
  img.onerror = () => { URL.revokeObjectURL(url); out({ ok: false, msg: "Rasmni o'qib bo'lmadi" }); };
  img.src = url;
}

// ---------- profil kartasi (badge faqat shu yerda) ----------
const openUrl = u => { tg && tg.openTelegramLink ? tg.openTelegramLink(u) : window.open(u, '_blank'); };
// reytingdagi odam: ro'yxatdagi ma'lumot bilan darhol ochiladi (qo'shimcha so'rovsiz), stolda bo'lsa — stoldagi ma'lumot
let rtList = [];
function rtOpen(i) { const p = rtList[i]; if (!p) return; hap('light'); profile(pl(String(p.id)) || p); }
function profileId(id) { id = String(id); return profile(pl(id) || (rtList.find(x => String(x.id) === id)) || { id, name: '' }); }
async function profile(p) { try { await profile0(p); } catch (e) { console.error(e); toast('⚠️ Profilni ochib bo\'lmadi: ' + ((e && e.message) || e)); } }
async function profile0(p) {
  const r = await apiF('profile', { id: String(p.id) }, () => profile0(p), p.name ? { ok: false, rank: {}, adm: null, min: 10, fb: 1 } : null); if (!r.ok && r.msg) toast(r.msg); const d = r.ok ? r : { rank: {}, adm: null, min: 10 }; if (r.ok && r.p) p = Object.assign({}, p, r.p);
  const own = p.id === me.id, A = d.adm, pe = me.perms || [], over = RANK[me.role] > RANK[p.role || 'player'] && p.role !== 'creator', here = !!pl(p.id);
  const myAdm = !!(A && A.p && A.p.id === me.id);
  const kickable = !own && p.role !== 'creator' && (RANK[p.role || 'player'] === 0 || over), canKick = kickable && here;
  const ribs = (p.badges || []).length ? `<div class="bnrs">${(p.badges || []).map(bannerB).join('')}</div>` : ''; const ribsOld = (p.badges || []).map((b, i) => `<div class="rib" style="top:${12 + i * 28}px;background:${b.t === 'TOP' ? 'linear-gradient(#ffc400,#ff9800)' : esc(b.c)}">${b.t === 'CEO' || (i === 0 && p.role === 'creator') ? '<img src="img/ui/ui_chat_icon_crown.webp">' : ''}${esc(b.t)}</div>`).join('');
  const rk = n => n ? `<small style="color:var(--t2);font-weight:600;font-size:10px"> · ${n}-o'rin</small>` : '';
  const rp = n => n ? `<i class="prk">${n}-o'rin</i>` : '';   // reytingdagi o'rin — alohida kichik yorliq (matn uzilib ketmasin)
  // amallar: bitta qatorda (7-8 ta bo'lsa — 2 ta teng qator), har tugma ostida nomi
  const PA = (icon, col, lbl, on, off) => `<div class="pa${off ? ' off' : ''}" role="button" onclick="${on}">${B3(icon, col)}<small>${lbl}</small></div>`;
  const acts = [];
  if (!own) acts.push(PA('mail', d.mu ? 'bl' : 'gy', 'Xabar', d.mu ? `openDM('${esc(p.id)}')` : `toast('💘 Shaxsiy xabar — ikkalangiz bir-biringizga maftun bo\\'lgandan keyin. Hozircha umumiy chatda gaplashing')`, !d.mu));
  if (kickable) acts.push(PA('boot', 'pic', 'Tepish', canKick ? `kickDlg('${esc(p.id)}')` : `toast('O\\'yinchi stolda emas')`, !canKick));
  if (!own && here) acts.push(PA('gift', 'or', "Sovg'a", `giftTo=pl('${esc(p.id)}');closeM();openTray('gift')`));
  if (own) acts.push(PA('smile', 'yl', 'Imo-ishora', `closeM();openTray('gest')`)); else if (!myAdm) acts.push(PA('heart3', 'pk', 'Maftun', `admireDlg('${esc(p.id)}',${d.min})`));
  if (!own && over && pe.includes('ban')) acts.push(PA('ban', 'rd', 'Ban', `qa('ban','${esc(p.id)}')`), PA('clock', 'yl', '1 soat', `qa('temp','${esc(p.id)}')`));
  if (pe.includes('hearts')) acts.push(PA('heart', 'pk', '+10 ❤', `qh('${esc(p.id)}',10)`), PA('broken', 'gy', '−10 ❤', `qh('${esc(p.id)}',-10)`));
  const nCol = acts.length <= 7 ? acts.length : Math.ceil(acts.length / 2);
  modal(`<div class="big" style="background:${avBg(p)}">${esc((p.name || '?')[0].toUpperCase())}${p.photo ? imgL('pim', p.photo, ' referrerpolicy="no-referrer"') : ''}${ribs}<div class="nn">${label(p)}</div>${p.zd && ZD[p.zd] ? `<button class="zdb" aria-label="zodiac" onclick="event.stopPropagation();zdShow(this,'${p.zd}')">${zdSym(p.zd)}</button>` : ''}</div>
  <div class="stt"><div><b>${p.kisses || 0}</b><small>💋 o'pish</small>${rp(d.rank.k)}</div><div><b>${p.score || 0}</b><small>🏅 ball</small>${rp(d.rank.s)}</div><div class="plg" role="button" onclick="lgInfo(${p.lvl | 0})"><b style="color:var(--gold)">★${p.stars || 0}</b><small>${lgImg(p.lvl)} ${esc(lgName(p.lvl))}</small></div></div>
  <div class="pinf"><span class="hv">${I('heart')} ${fmtK(p.hearts || 0)}</span><span>${emoImg('🪙')} ${fmtK(p.coins || 0)}</span><button class="idc" onclick="copyId('${esc(p.id)}')">ID ${esc(p.id)} ${I('copy')}</button>${d.tp ? `<span class="tpc ${d.tp.on ? 'on' : ''}" title="${d.tp.at ? new Date(d.tp.at).toLocaleString() : ''}">✈️ Telegram Premium: ${d.tp.on ? 'ha' : (d.tp.at ? "yo'q" : 'tekshirilmagan')}</span>` : ''}</div>
  <div class="am">${A ? `${av(A.p)}<div style="flex:1;min-width:0"><div style="color:var(--q);font-size:11px;font-weight:700">💘 MAFTUN</div><div style="font-size:15px;font-weight:700;line-height:1.15;word-break:break-word">${esc(A.p.name)}</div><div style="font-weight:700;color:var(--acc)">❤ ${A.amt}${rk(A.rank)}</div></div>` : `<div style="flex:1;text-align:center;color:var(--t3);font-weight:600;font-size:12.5px;padding:6px 0">💘 Hali maftun yo'q</div>`}</div>
  ${own ? (A ? `<button class="ob pill3 gr" onclick="openDM('${esc(A.p.id)}')">💬 Uchrashishni boshlash</button>` : '') : myAdm ? `<div class="ob amok">💘 Siz uning maftunisiz — boshqa birov olmaguncha qayta olib bo'lmaydi</div>` : `<button class="ob pill3 pk" onclick="admireDlg('${esc(p.id)}',${d.min})">💘 Maftun bo'lish (❤ ${d.min}+)</button>`}
  ${acts.length ? `<div class="rb pab" style="--n:${nCol}">${acts.join('')}</div>` : ''}
  ${d.dm ? `<button class="ob pill3 bl tgch" onclick="tgChat('${esc(p.id)}','${esc(d.dm.un || '')}')">💬 Chatga o'tish <small>Telegram</small></button>` : ''}<div id="out"></div>`);
}
// faqat creator: o'yinchiga Telegram'ning o'zida shaxsiy yozish (username bo'lsa — to'g'ridan-to'g'ri, bo'lmasa — bot chatiga tugma keladi)
async function tgChat(id, un) {
  hap('light'); if (/^[A-Za-z0-9_]{4,32}$/.test(un || '')) return openUrl('https://t.me/' + un);
  const r = await api('tgchat', { id }); if (!r.ok) return toast(r.msg || 'Xato');
  toast("✉️ Bot chatiga «Shaxsiy chatga o'tish» tugmasi yuborildi"); if (r.bot) setTimeout(() => openUrl('https://t.me/' + r.bot), 600);
}
let aq = 10;
function admireDlg(id, min) {
  aq = min; const p = pl(id) || { name: '' }, st = staff();
  modal(`<p class="mt">💘 Maftun bo'lish</p><p style="text-align:center;margin:4px 0;font-size:13px;font-weight:700">${esc(p.name)} ning maftuni bo'lish uchun mrbon sarflang. Eng ko'p sarflagan odam uning profilida ko'rinadi.</p>
  ${st ? `<div class="age"><button class="b3" onclick="aqc(-10,${min})">−</button><b id="aqn" style="min-width:90px">❤ ${min}</b><button class="b3" onclick="aqc(10,${min})">+</button></div>`
       : `<div style="text-align:center;font-size:30px;font-weight:700;color:var(--acc);margin:10px 0">❤ ${fmtK(min)}</div>`}
  <div style="text-align:center;color:var(--t2);font-size:12px;font-weight:600;margin-top:-4px">${min > 10 ? `Hozirgi maftundan 1 ta ko'p: ❤ ${min}` : `Narx: ❤ ${min}`} · Sizda: ❤ ${fmtK(me.hearts)}</div>
  <button class="ob pill3 gr" style="margin-top:10px" onclick="doAdmire('${esc(id)}')">Maftun bo'lish · ❤ ${fmtK(min)}${st ? '+' : ''}</button><div id="out"></div>`);
}
function aqc(d, min) { aq = Math.max(min, aq + d); $('aqn').textContent = '❤ ' + aq; }
async function doAdmire(id) { const r = await api('admire', { to: id, amount: aq }); out(r); if (r.ok) { const m = await api('me'); if (m.ok) { me = m.me; setHearts(me.hearts); } setTimeout(() => { const x = pl(id); if (x) profile(x); }, 900); } }
async function qh(id, n) { out(await api('panel', { action: 'hearts', id, amount: n })); }
async function qa(a, id) { out(await api('panel', { action: a, id, min: 60 })); }

// ---------- ramkalar: sotiladigan, davlat, TOP, daraja ----------
let frData = null, frSel = '';
const lgFirst = l => [...l.filter(x => x.c === 'g' || x.lg !== undefined), ...l.filter(x => !(x.c === 'g' || x.lg !== undefined))];
async function framesUI(msg) { const r0 = await apiF('frames', {}, () => framesUI()); if (!r0.ok) return toast(r0.msg || 'Xato'); const r = Object.assign({}, r0, { list: lgFirst(r0.list) }); frData = r; frSel = r.cur || ''; renderFrames(msg); }
const myFace = () => `<div class="ph" style="background:${avBg(me)}">${me.photo ? `<img src="${esc(me.photo)}" referrerpolicy="no-referrer" onerror="this.remove()">` : esc((me.name || '?')[0].toUpperCase())}</div>`;
function frNeed(f) { return f.c === 'c' ? 'Faqat creator uchun — ismingiz pastdagi taxtachada yoziladi' : f.c === 'v' ? '👑 VIP uchun: Telegram Premium yoki Premium pass' : f.c === 't' ? `🏆 Reytingda TOP ${f.v} ga kiring (o'pishlar bo'yicha). Hozir: ${frData.rank}-o'rin` : f.c === 'l' ? `⭐ ${f.need} yulduz yig'sangiz bepul ochiladi (sizda: ${frData.stars} ⭐) — yoki hozir mrbonga oling` : f.c === 'g' ? `🏆 «${lgName(f.need)}» ligasiga chiqing — ramka o'zi ochiladi. Sizning ligangiz: ${lgName(frData.lg || 0)}` : ''; }
function renderFrames(msg) {
  shopTab = 'prof'; const r = frData, f = r.list.find(x => x.k === frSel), sc = $('mb') && $('mb').querySelector('.frg') ? $('mb').scrollTop : 0;
  const act = !f ? (r.cur ? `<button class="pill3 gy" onclick="frAct({use:''})">Ramkani yechish</button>` : '')
    : r.cur === f.k ? `<button class="pill3 gy" onclick="frAct({use:''})">Yechish</button>`
    : f.own ? `<button class="pill3 bl" onclick="frAct({use:'${f.k}'})">Kiyish</button>`
    : f.c === 'b' || f.c === 'l' ? `<button class="pill3 pk" onclick="frAct({buy:'${f.k}'})">${I('heart')} ${fmtK(f.v)} · Sotib olish</button>` : f.c === 'g' ? `<button class="pill3 gy lgbtn" onclick="lgInfo(${f.need})">${lgImg(f.need)} Ligalar haqida</button>` : `<p style="margin:0;color:#e5383b;font-weight:600">${I('lock')} Yopiq</p>`;
  const tile = x => `<div class="frc${r.cur === x.k ? ' on' : ''}${frSel === x.k ? ' sel' : ''}" onclick="frPick('${x.k}')">${r.cur === x.k ? `<i class="ok">${I('check', '')}</i>` : ''}<div class="frp${frameRound(x.k) ? ' fround' : ''}${frameExt(x.k) > .38 ? ' fwide' : ''}"><div class="ph"></div>${frameSvg(x.k)}</div><b>${esc(x.n)}</b>
    ${x.own ? (x.c === 'b' ? '<small class="tp">Sizda</small>' : x.c === 'c' ? '<small class="tp">👑 Creator</small>' : '<small class="tp">Ochiq</small>') : x.c === 'b' || x.c === 'l' ? `<small>${I('heart')}${fmtK(x.v)}</small>` : x.c === 'v' ? '<small class="lk">👑 VIP</small>' : x.c === 't' ? `<small class="lk">🏆 TOP ${x.v}</small>` : x.c === 'g' ? `<small class="lk lgl">${lgImg(x.need)}${lgName(x.need)}</small>` : `<small class="lk">🔒 ⭐${x.v}</small>`}</div>`;
  modal(`${shopHead()}<div class="frtop"><div class="frbig${f && frameRound(f.k) ? ' fround' : ''}${f && frameExt(f.k) > .38 ? ' fwide' : ''}">${myFace()}${f ? frameSvg(f.k, '', me.name) : ''}</div><div class="frinf"><b>${f ? esc(f.n) : "Ramkasiz"}</b><p>${f ? (f.own || f.c === 'b' ? `«${esc(f.n)}» bezagini avatar va ismingizga qo'llang` : frNeed(f)) : 'Avataringiz ramkasiz ko\'rinadi'}</p>${act}</div></div>
  <div class="frg"><div class="frc none${!r.cur ? ' on' : ''}${!frSel ? ' sel' : ''}" onclick="frPick('')"><div class="frp">${I('close', '')}</div><b>yo'q</b><small class="lk">&nbsp;</small></div>${r.list.map(tile).join('')}</div><div id="out"></div>`);
  $('mb').scrollTop = sc; if (msg) out({ ok: true, msg });
}
function frPick(k) { frSel = k; hap('light'); renderFrames(); }
async function frAct(x) { const r = await api('frames', x); if (!r.ok) return /Mrbon/.test(r.msg || '') ? shop(r.msg) : toast(r.msg || 'Xato'); AC.set('frames{}', Object.assign({}, r, { msg: '' })); r.list = lgFirst(r.list); frData = r; me.frame = r.cur; setHearts(r.hearts); sfx(x.buy ? 'coin' : 'pop'); hap('success', 1); renderFrames(r.msg); }

// ---------- stol butilkasi: navbat kimda bo'lsa, o'shaning butilkasi ----------
const BIMG = {};
function imgMapsSet(m) { const put = (T, v) => { if (!v) return; for (const k of Object.keys(T)) delete T[k]; Object.assign(T, v); }; put(BIMG, m.bimg); put(FIMG, m.fimg); put(NPIMG, m.npimg); }   // creator yuklagan butilka rasmlari: k -> url
const BV = '2612061';   // butilka rasmlari versiyasi (markazga to'g'rilangan)
const btImg = k => BIMG[k] || `img/bottles/${k}.webp?v=${BV}`;
function setBtl() { const k = (me && me.myBt) || (room && room.bottle) || 'green', img = $('btl').querySelector('img'), src = btImg(k); if (img && !img.getAttribute('src').endsWith(src)) img.setAttribute('src', src); }
let btList = null, btSel = '';
async function bottlesUI() { const r = await api('bottles'); if (r.ok) btList = r.list; else if (!btList) return toast(r.msg || 'Xato'); btSel = (room && room.bottle) || 'green'; renderBottles(); }
function renderBottles() {
  const mine = btFor === 'me', cur = mine ? (me.myBt || '') : (room && room.bottle) || 'green', b = btList.find(x => x.k === btSel) || btList[0], by = room && room.btBy;
  const act = cur === b.k ? `<button class="pill3 gy" disabled>${mine ? '✓ Sizda turibdi' : '✓ Stolda turibdi'}</button>` : `<button class="pill3 pk" onclick="btSet('${b.k}')">${b.p && !freeU() ? `${I('heart')} ${fmtK(b.p)} · ` : ''}${mine ? "O'zim uchun qo'yish" : "Stolga qo'yish"}</button>`
    + (mine && me.myBt ? `<button class="pill3 gy" style="margin-top:6px" onclick="btFor='me';S({t:'bottle',k:'reset',for:'me'})">Stol butilkasini ko'rish</button>` : '');
  modal(`<div class="frtop"><div class="btbig"><img src="${btImg(b.k)}" alt=""></div><div class="frinf"><b>${esc(b.n)}</b>${segFor(btFor, 'btForSet')}<p>${mine ? 'Butilka faqat <b>sizga</b> shunday ko\'rinadi — barcha stollarda' : `Tanlangan butilka stoldagi <b>hamma o'yinchi</b> uchun aylanadi. 24 soat hech kim almashtirmasa, o'z holiga qaytadi${by && by.name ? `<br><span style="color:var(--t3)">Hozirgisini ${esc(by.name)} qo'ygan</span>` : ''}`}</p>${act}</div></div>
  <div class="frg btg">${btList.map(x => `<div class="frc${cur === x.k ? ' on' : ''}${btSel === x.k ? ' sel' : ''}" onclick="btPick('${x.k}')">${cur === x.k ? `<i class="ok">${I('check', '')}</i>` : ''}${imgL('bti', btImg(x.k))}<b>${esc(x.n)}</b>${x.p ? `<small>${I('heart')}${fmtK(x.p)}</small>` : '<small class="tp">Bepul</small>'}</div>`).join('')}</div><div id="out"></div>`);
}
function btPick(k) { btSel = k; hap('light'); renderBottles(); }
// pastki panel (sovg'a/stikerlar kabi): stol butilkasini tanlash — bosilsa darhol stolga qo'yiladi
async function buildBottleTray() {
  const g = $('sg'), mine = btFor === 'me', cur = mine ? (me.myBt || '') : (room && room.bottle) || 'green';
  if (!btList) { g.innerHTML = '<div class="mload" style="grid-column:1/-1"><i></i></div>'; const r = await apiQ('bottles'); if (!r.ok) return toast(r.msg || 'Xato'); btList = r.list; if (tab !== 'bottle') return; }
  const c = btList.find(x => x.k === ((me && me.myBt) || (room && room.bottle) || 'green')) || btList[0], by = room && room.btBy;
  $('sth').innerHTML = `<div class="who"><span class="b3 yl" style="width:34px;height:34px"><img src="${btImg(c.k)}" alt="" style="height:26px;width:auto"></span></div><div class="tt"><small>${me && me.myBt ? 'Sizning butilkangiz' : 'Stol butilkasi' + (by && by.name ? ' · ' + esc(by.name) : '')}</small><b>${esc(c.n)}</b></div>${B3('gift', 'yl', `onclick="openTray('gift')" aria-label="mode"`)}${B3('plus', 'gr', `id="gplus" onclick="shop()" aria-label="plus"`)}`;
  g.innerHTML = ''; g.insertAdjacentHTML('beforeend', `<div class="segrow">${segFor(btFor, 'btForSet')}${mine && me.myBt ? `<button class="segx" onclick="S({t:'bottle',k:'reset',for:'me'})">↺ Stol butilkasi</button>` : ''}</div>`);
  btList.forEach((x, n) => {
    const b = document.createElement('button'), on = x.k === cur; b.className = 'btt' + (on ? ' on' : ''); b.style.animationDelay = Math.min(n, 20) * .015 + 's'; if (n > 24) b.style.animation = 'none';
    b.innerHTML = `${on ? `<i class="ok">${I('check', '')}</i>` : ''}${imgL('gi bti', btImg(x.k))}<small>${on ? `<span style="color:var(--gr2)">${mine ? '✓ Sizda' : '✓ Stolda'}</span>` : !x.p ? '<span style="color:var(--gr2)">Bepul</span>' : staff() ? '<span style="color:var(--gr2)">BEPUL</span>' : `<span class="h">❤</span>${fmtK(x.p)}`}</small>`;
    b.title = x.n;
    b.onclick = () => {
      if (on) return toast(mine ? `✓ «${x.n}» sizda turibdi` : `✓ «${x.n}» stolda turibdi`);
      if (!room && !mine) return toast("Avval stolga kiring");
      if (x.p && !freeU() && (me.hearts || 0) < x.p) return shop(`Mrbon yetarli emas (❤ ${x.p} kerak)`);
      btSet(x.k); tapFx(b);
    };
    g.appendChild(b);
  });
}
let btFor = 'all', thFor = 'all';   // «Barcha uchun» | «O'zim uchun»
function btSet(k) { S({ t: 'bottle', k, for: btFor }); hap('light'); }
const segFor = (cur, fn) => `<div class="seg2${cur === 'me' ? ' me' : ''}"><i></i><button class="${cur === 'all' ? 'on' : ''}" onclick="${fn}('all')">Barcha uchun</button><button class="${cur === 'me' ? 'on' : ''}" onclick="${fn}('me')">O'zim uchun</button></div>`;
const segAnim = (v, done) => { document.querySelectorAll('.seg2').forEach(e => { e.classList.toggle('me', v === 'me'); e.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', (i === 1) === (v === 'me'))); }); setTimeout(done, 240); };
function btForSet(v) { if (btFor === v) return; btFor = v; hap('light'); segAnim(v, () => { if (tab === 'bottle' && $('stk').classList.contains('on')) buildTray(); if ($('md').classList.contains('on') && $('mb').querySelector('.btg')) renderBottles(); }); }
function thForSet(v) { if (thFor === v) return; thFor = v; hap('light'); segAnim(v, () => { const st = $('mb').scrollTop; themeDlg(); $('mb').scrollTop = st; }); }

// ---------- yirik kirish: creator / bosh CEO stolga kirganda ----------
const vipHide = new Set();
function grandEntry(p) {
  const e = seatEl(p.id); if (!e || !$('game').classList.contains('on') || document.querySelector('.vipin')) { vipHide.delete(p.id); if (e) e.style.visibility = ''; return; }
  const W = Math.min(innerWidth * .44, 200), cx = innerWidth / 2, cy = innerHeight * .34, ov = document.createElement('div');
  ov.className = 'vipin' + (p.frame && frameRound(p.frame) ? ' fround' : ''); ov.style.cssText = `left:${cx - W / 2}px;top:${cy - W / 2}px;width:${W}px;height:${W}px`;
  ov.innerHTML = `${av(p)}${p.frame ? frameSvg(p.frame, '', p.name) : ''}<div class="vn"><img src="img/ui/ui_chat_icon_crown.webp" alt="" style="width:20px">${esc(p.name)}</div><div class="vt">${p.role === 'creator' ? 'CREATOR' : esc(bdgTxt((p.badges || []).find(b => b.t !== 'TOP') || { t: 'CEO' }))} O'YINGA KIRDI</div>`;
  vipHide.add(p.id); e.style.visibility = 'hidden'; document.body.appendChild(ov);
  ov.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .65 }, { transform: 'scale(1)', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
  sfx('magic'); hap('success', 1); emit('confetti', cx, cy, 18, { up: 4, v0: 2, v1: 6, z0: .12, z1: .24 }); emit('magic', cx, cy, 10, { v0: .5, v1: 3, g: 0, life: 70 });
  setTimeout(() => {
    const t = seatEl(p.id); if (!t) { vipHide.delete(p.id); return ov.remove(); }
    const r2 = t.getBoundingClientRect(), s = r2.width / W, dx = r2.left + r2.width / 2 - cx, dy = r2.top + r2.height / 2 - cy; ov.classList.add('go');
    ov.querySelectorAll('.vn,.vt').forEach(x => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }));
    const an = ov.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx}px,${dy}px) scale(${s})` }], { duration: 1400, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
    an.onfinish = () => { vipHide.delete(p.id); ov.remove(); const e2 = seatEl(p.id); if (e2) { e2.style.visibility = ''; e2.classList.add('landed'); const [x, y] = ctr(e2); emit('magic', x, y, 8, { v0: .5, v1: 2.5, g: 0, life: 50 }); } };
  }, 1900);
}
const isBig = p => false;   // katta kirish animatsiyasi o'chirilgan (creator va doimiy CEO uchun ham)

// ---------- kunlik bonus: 5 kunlik aylana ----------
async function dailyCheck() {
  if (!inGame || !$('game').classList.contains('on') || $('md').classList.contains('on')) { if ((dailyCheck.n = (dailyCheck.n || 0) + 1) < 60) setTimeout(dailyCheck, 4000); return; }
  const r = await api('daily'); if (r.ok && r.can) dailyRender(r);
}
async function dailyUI() { const r = await apiF('daily', {}, () => dailyUI()); if (!r.ok) return toast(r.msg || 'Xato'); dailyRender(r); }
function dailyRender(r, got) {
  const left = Math.max(0, r.left || 0), hh = Math.floor(left / 3600000), mm = Math.floor(left % 3600000 / 60000);
  modal(`<p class="mt">Kunlik bonus</p><p class="hint2">Har kuni kiring: 5 kunlik aylana, keyin yana 1-kundan. Bir kun o'tkazib yuborilsa — 1-kundan.</p>
  <div class="dly">${r.cfg.map((v, i) => { const n = i + 1, done = r.can ? n < r.day : n <= r.day, cur = n === r.day;
    return `<div class="dd${done ? ' done' : ''}${cur ? ' cur' : ''}${cur && r.can ? ' go' : ''}"><small>${n}-kun</small><div class="dh">${I('heart')}</div><b>${fmtK(v)}</b>${done ? `<i>${I('check', '')}</i>` : ''}</div>`; }).join('')}</div>
  ${r.can ? `<button class="ob pill3 pk" onclick="dailyClaim()">Olish · ❤ ${fmtK(r.cfg[r.day - 1])}</button>` : `<div class="dnext">${got ? `<b>+${fmtK(got)} ❤ olindi!</b><br>` : 'Bugungi bonus olingan. '}Keyingisi ${hh} soat ${mm} daqiqadan keyin</div>`}<div id="out"></div>`);
}
async function dailyClaim() { const r = await api('daily', { claim: 1 }); if (!r.ok) return toast(r.msg || 'Xato'); setHearts(r.hearts); sfx('magic'); hap('success', 1); dailyRender(r, r.got); const [x, y] = ctr($('mb')); }

// ---------- tugma ikonlari (creator) ----------
const ICK = [["Tepadagi tugmalar", [['hrt', 'Mrbon balansi'], ['b1', 'Pass'], ['b2', "G'ildirak"], ['b3', 'Reyting'], ['b4', 'Menyu'], ['b5', 'Sozlama'], ['rf', 'Almashtirish']]],
  ["Chat paneli", [['eb', 'Emoji'], ['fv', 'Video'], ['fm', 'Musiqa'], ['hbb', 'Soat bonusi'], ['gmn', "Menyu (sovg'alar)"], ['snd', 'Yuborish']]],
  ["Menyu (≡)", [['m_msg', 'Xabarlar'], ['m_tab', 'Stollar'], ['m_inv', 'Taklif'], ['m_bon', 'Bonus'], ['m_shop', 'Shop'], ['m_btl', 'Butilka'], ['m_ach', 'Yutuqlar'], ['m_vip', 'VIP'], ['m_rul', 'Qoidalar'], ['m_lock', 'Qulf'], ['m_unl', 'Qulfni ochish'], ['m_bg', 'Fon'], ['m_pan', 'Panel']]],
  ["Sozlamalar", [['s_snd', 'Ovozlar'], ['s_fs', "To'liq ekran"], ['s_mus', 'Musiqa'], ['s_prof', 'Profil'], ['s_shop', 'Shop'], ['s_hb', 'Soat bonusi'], ['s_day', 'Kunlik bonus'], ['s_hrt', 'Mrbon'], ['s_inv', 'Taklif']]],
  ["Badge", [['bvip', 'VIP (Premium)']]],
  ["Pleyer", [['pl_vol', 'Ovoz'], ['pl_mute', "Ovoz o'chiq"], ['pl_fav', 'Sevimli'], ['pl_full', 'Katta ekran'], ['pl_next', 'Keyingi'], ['pl_stop', "To'xtatish"]]]];
const ICOPT = ['h_crown', 'h_wheel', 'h_trophy', 'h_menu', 'h_gear', 'h_refresh', 'h_star', 'musp', 'clap', 'crown', 'star', 'wheel', 'dice', 'trophy', 'menu', 'sliders', 'refresh', 'swap', 'gift', 'heart', 'smile', 'sparkle', 'send', 'plane', 'film', 'music', 'table', 'calendar', 'frame', 'coin', 'shield', 'mail', 'invite', 'search', 'hash', 'help', 'palette', 'lock', 'unlock', 'door', 'bag', 'bottle', 'user', 'vol', 'mute', 'p_vol', 'p_mute', 'p_star', 'p_full', 'p_next', 'p_stop', 'p_play'];
let icDraft = {}, icK = 'b1';
const icName = k => { for (const [, l] of ICK) for (const [x, t] of l) if (x === k) return t; return k; };
function iconsUI() {
  icDraft = Object.assign({}, ICON); icK = icK || 'b1';
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">🎛 Ikonlar</p><p class="hint2">Joyni tanlang, so'ng ikon, emoji yoki o'z rasmingizni qo'ying. «Saqlash» — barcha o'yinchilarda o'zgaradi.</p>
  ${ICK.map(([g, l]) => `<div class="icgh">${g}</div><div class="ick">${l.map(([k, t]) => `<button data-k="${k}" class="${k === icK ? 'on' : ''}" onclick="icSel(this)"><span class="b3 ${icPic(icDraft[k] || ICDEF[k]) ? 'pic' : ''}">${icHtml(icDraft[k] || ICDEF[k])}</span><small>${t}</small></button>`).join('')}</div>`).join('')}
  <div class="icsel"><b id="icsn">${esc(icName(icK))}</b><button class="pill3 gy sbtn" onclick="icOne()">Asl holiga</button></div>
  <div class="icg"><button class="icw" onclick="icSet('u:img/ui/vip_crown.svg')" title="Oq toj"><img src="img/ui/vip_crown.svg" alt=""></button><button class="icw" onclick="icSet('u:img/ui/vip_star.svg')" title="Oq yulduz"><img src="img/ui/vip_star.svg" alt=""></button>${ICOPT.map(n => `<button onclick="icSet('${n}')">${I(n, '')}</button>`).join('')}</div>
  <div class="ice"><input id="icem" maxlength="8" placeholder="yoki emoji, masalan 🎁" autocomplete="off"><button class="pill3 bl sbtn" onclick="icSet('e:'+$('icem').value.trim())">Qo'yish</button>
  <label class="pill3 pk sbtn icup">🖼 Rasm<input type="file" accept="image/png,image/webp,image/jpeg" onchange="icUp(this)"></label></div>
  <div style="display:flex;gap:8px"><button class="ob pill3 gy" onclick="icReset()">Hammasini asl holiga</button><button class="ob pill3 gr" onclick="icSave()">Saqlash</button></div><div id="out"></div>`, 'icm');
}
const icPic = v => /^[eu]:/.test(String(v || ''));
function icPrev(k) { const b = document.querySelector(`.ick button[data-k="${k}"] .b3`); if (b) { const v = icDraft[k] || ICDEF[k]; b.innerHTML = icHtml(v); b.classList.toggle('pic', icPic(v)); } }
function icSel(el) { icK = el.dataset.k; document.querySelectorAll('.ick button').forEach(b => b.classList.toggle('on', b === el)); $('icsn').textContent = icName(icK); hap('light'); }
function icSet(v) { if (!v || v === 'e:') return; if (v.startsWith('e:') && !hasEmo(v.slice(2))) return toast('Bitta emoji kiriting'); icDraft[icK] = v; icPrev(icK); hap('light'); }
function icOne() { delete icDraft[icK]; icPrev(icK); hap('light'); }
function icReset() { icDraft = {}; document.querySelectorAll('.ick button').forEach(b => icPrev(b.dataset.k)); }
async function icSave() { const r = await api('panel', { action: 'icons', icons: icDraft }); out(r); if (r.ok) applyIcons(r.icons); }
// admin badge: ko'rinishi va ikon yuklash
function bdgPrev() { const v = ($('pf_badge') || {}).value || '', e = $('bdgpv'); if (e) e.innerHTML = v ? bdg([{ t: v.trim(), c: ($('pf_color') || {}).value || '#2ea8ff' }]) : ''; }
async function icFile(f) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(f); });
  const c = document.createElement('canvas'); c.width = c.height = 128; const k = Math.min(128 / img.width, 128 / img.height), w = img.width * k, h = img.height * k;
  c.getContext('2d').drawImage(img, (128 - w) / 2, (128 - h) / 2, w, h);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
  return (await fetch('/api/icupload', { method: 'POST', headers: { 'x-init': initData, 'Content-Type': 'image/png' }, body: blob })).json();
}
async function bdgUp(inp) { const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return; try { toast('⏳ Yuklanmoqda...'); const r = await icFile(f); if (!r.ok) return toast(r.msg || 'Xato'); $('pf_badge').value = 'u:' + r.url; bdgPrev(); toast('✅ Ikon qo\'yildi — «Bajarish»ni bosing'); } catch (e) { toast("Rasmni o'qib bo'lmadi"); } }
// o'z rasmingiz: 128×128 ga kichraytiriladi (shaffoflik saqlanadi) va yuklanadi
async function icUp(inp) {
  const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return;
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(f); });
    const c = document.createElement('canvas'); c.width = c.height = 128; const k = Math.min(128 / img.width, 128 / img.height), w = img.width * k, h = img.height * k;
    c.getContext('2d').drawImage(img, (128 - w) / 2, (128 - h) / 2, w, h);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
    toast('⏳ Yuklanmoqda...');
    const r = await (await fetch('/api/icupload', { method: 'POST', headers: { 'x-init': initData, 'Content-Type': 'image/png' }, body: blob })).json();
    if (!r.ok) return toast(r.msg || 'Xato'); icSet('u:' + r.url); toast('✅ Rasm qo\'yildi — «Saqlash»ni bosing');
  } catch (e) { toast("Rasmni o'qib bo'lmadi"); }
}

// ---------- Creator: rasm va narxlar (sovg'alar, butilkalar, ramkalar, chat/ism ramkalari) ----------
// Har bo'lim doim hozirgi holatda ochiladi; rasmga bosib yangisini yuklash, narxni yozish — «Saqlash» bilan hammaga qo'llanadi
const ITT = [['gift', "Sovg'alar"], ['bottle', 'Butilkalar'], ['frame', 'Ramkalar'], ['np', 'Chat ramka'], ['nn', 'Ism ramka']];
let itTy = 'gift', itData = null, itDraft = { p: {}, i: {}, m: {} };
async function itemsUI(ty) {
  if (me.role !== 'creator') return toast('Faqat creator');
  if (ty) itTy = ty; const r = await api('panel', { action: 'itemsGet', ty: itTy }); if (!r.ok) return toast(r.msg || 'Xato');
  itData = r; itDraft = { p: {}, i: {}, m: {} }; itRender();
}
const itCond = x => x.c === 'v' ? '👑 VIP' : x.c === 't' ? '🏆 TOP ' + x.v : x.c === 'l' ? '⭐ ' + x.v + ' yulduz' : x.c === 'c' ? '👑 Creator' : '';
function itPic(x) {
  const d = itDraft.i[x.k], src = d === '' ? (x.img0 || '') : d ? d.url : x.img;
  if (itTy === 'gift') return GI(src);
  if (itTy === 'frame') { if (src) return `<img src="${esc(src)}" alt="">`; const key = fimgKey(x.k);
    return key ? `<img src="img/frames/${key}.webp?v=${AV}" alt="">` : `<span class="itfr"><span class="itav"></span>${frameSvg(x.k)}</span>`; }
  return `<img src="${esc(src)}" alt="">`;
}
function itRender() {
  const r = itData, ty = itTy, n = r.list.filter(x => x.p !== x.p0 && (ty !== 'frame' || x.c === 'b')).length, ni = r.list.filter(x => x.ov).length;
  const hint = { gift: "Rasmga bosing — yangi rasm yuklang (shaffof PNG yaxshi). Narxni yozing.", bottle: 'Rasmga bosing — yangi butilka rasmi. Narxni yozing.',
    frame: "Rasmga bosing — o'rtasi shaffof (teshikli) PNG ramka yuklang, avatar o'rni o'zi aniqlanadi. Narx faqat sotiladigan ramkalarda.",
    np: "Chat xabari ramkasi. Uzun rasm yuklang — o'rta qismi matnga qarab cho'ziladi. Rasm ism ramkasiga ham qo'llanadi.", nn: "Stoldagi ism ramkasi narxi. Rasm chat ramkasi bilan bir xil." }[ty];
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">🛠 Rasm va narxlar</p>
  <div class="shtabs ittabs">${ITT.map(([k, t]) => `<button class="${k === ty ? 'on' : ''}" onclick="itemsUI('${k}')">${t}</button>`).join('')}</div>
  <p class="hint2">${hint} Bo'sh narx — asl narx (kulrang), 0 — bepul.${n || ni ? `<br><b>O'zgartirilgan: ${n} ta narx, ${ni} ta rasm</b>` : ''}</p>
  <div class="gpg itg it-${ty}">${r.list.map(x => { const pe = ty !== 'frame' || x.c === 'b', ch = pe && x.p !== x.p0, di = itDraft.i[x.k];
    return `<div class="gpc itc${ch || x.ov ? ' ch' : ''}${di !== undefined || itDraft.p[x.k] !== undefined ? ' ed' : ''}" data-k="${esc(x.k)}">
      <label class="gpi iti">${itPic(x)}<i class="itcam">📷</i><input type="file" accept="image/png,image/webp,image/jpeg" onchange="itImg(this)"></label>
      ${x.n ? `<b class="bpn">${esc(x.n)}</b>` : ''}
      ${pe ? `<span class="gpv"><i>❤</i><input inputmode="numeric" pattern="[0-9]*" maxlength="7" value="${itDraft.p[x.k] !== undefined ? esc(itDraft.p[x.k]) : ch ? x.p : ''}" placeholder="${x.p0}" oninput="itP(this)" autocomplete="off"></span>` : `<small class="itcond">${itCond(x)}</small>`}
      ${(x.ov && di !== '') || (di && di !== '') ? `<button class="itrs" onclick="itImgReset('${esc(x.k)}')">↺ asl rasm</button>` : di === '' ? '<small class="itcond">asl rasm qaytadi</small>' : '<small>&nbsp;</small>'}
    </div>`; }).join('')}</div>
  <div class="gpb"><button class="ob pill3 gy" onclick="itAll()">Hammasi asl</button><button class="ob pill3 gr" onclick="itSave()">Saqlash</button></div><div id="out"></div>`, 'itm');
}
const itKey = el => el.closest('.itc').dataset.k;
function itP(el) { el.value = el.value.replace(/\D/g, '').slice(0, 7); itDraft.p[itKey(el)] = el.value; el.closest('.itc').classList.add('ed'); }
function itImgReset(k) { const x = itData.list.find(q => q.k === k); if (itDraft.i[k] && itDraft.i[k] !== '' && !x.ov) delete itDraft.i[k]; else itDraft.i[k] = ''; delete itDraft.m[k]; itRender(); }
function itAll() { for (const x of itData.list) { if ((itTy !== 'frame' || x.c === 'b') && x.p !== x.p0) itDraft.p[x.k] = ''; if (x.ov) itDraft.i[x.k] = ''; else delete itDraft.i[x.k]; } itRender(); hap('light'); }
async function itSave() {
  const imgs = {}; for (const [k, v] of Object.entries(itDraft.i)) imgs[k] = v === '' ? '' : (itTy === 'np' || itTy === 'nn') ? v.np : v.f;
  if (!Object.keys(itDraft.p).length && !Object.keys(imgs).length) return toast("Hech narsa o'zgartirilmadi");
  const r = await api('panel', { action: 'items', ty: itTy, prices: itDraft.p, imgs, meta: itDraft.m }); if (!r.ok) return toast(r.msg || 'Xato');
  itData = r; itDraft = { p: {}, i: {}, m: {} }; hap('success', 1); itRender(); toast(r.msg);
}
// rasmni tayyorlash va yuklash (brauzerda: o'lcham, ramka teshigi, chat ramka bo'laklari)
const itLoadImg = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(f); });
const itCanvas = (img, w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; };
const itCrop = (src, x, y, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(src, x, y, w, h, 0, 0, w, h); return c; };
async function itUp(cv, base, part = '') {
  const blob = await new Promise(ok => cv.toBlob(ok, 'image/png'));
  const r = await (await fetch('/api/itemimg', { method: 'POST', headers: { 'x-init': initData, 'Content-Type': 'image/png', 'x-base': base, 'x-part': part }, body: blob })).json();
  if (!r.ok) throw new Error(r.msg || 'Xato'); return r;
}
// ramka teshigi: markazdan shaffof piksellar bo'yicha to'ldirib, avatar o'rnini topadi
function itHole(cv) {
  const W = cv.width, H = cv.height, d = cv.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => d[(y * W + x) * 4 + 3];
  const fb = [W, H, Math.round(W * .18), Math.round(H * .18), Math.round(W * .82), Math.round(H * .82), 0], cx = W >> 1, cy = H >> 1;
  if (A(cx, cy) > 60) return fb;
  const seen = new Uint8Array(W * H), st = [cy * W + cx]; seen[st[0]] = 1; let x0 = cx, x1 = cx, y0 = cy, y1 = cy;
  while (st.length) { const p = st.pop(), x = p % W, y = (p / W) | 0;
    if (x === 0 || y === 0 || x === W - 1 || y === H - 1) return fb;   // teshik tashqariga ochiq — oddiy o'lcham
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const q of [p - 1, p + 1, p - W, p + W]) if (!seen[q] && d[q * 4 + 3] <= 60) { seen[q] = 1; st.push(q); } }
  if (x1 - x0 < W * .2 || y1 - y0 < H * .2) return fb;
  const round = A(Math.round(x0 + (x1 - x0) * .08), Math.round(y0 + (y1 - y0) * .08)) > 60 ? 1 : 0;
  return [W, H, x0, y0, x1 + 1, y1 + 1, round];
}
async function itImg(inp) {
  const f = inp.files && inp.files[0], k = itKey(inp); inp.value = ''; if (!f) return;
  try {
    toast('⏳ Yuklanmoqda...'); const img = await itLoadImg(f), w = img.naturalWidth, h = img.naturalHeight;
    if (itTy === 'gift' || itTy === 'bottle') {
      const s = Math.min(1, 256 / Math.max(w, h)), cv = itCanvas(img, w * s, h * s), r = await itUp(cv, itTy === 'gift' ? k : 'bt_' + k);
      itDraft.i[k] = { f: r.file, url: r.url };
    } else if (itTy === 'frame') {
      const s = Math.min(1, 420 / Math.max(w, h)), cv = itCanvas(img, w * s, h * s), r = await itUp(cv, 'fr_' + k);
      itDraft.i[k] = { f: r.file, url: r.url }; itDraft.m[k] = itHole(cv);
    } else {
      const W = 440, H = Math.max(60, Math.min(260, Math.round(h * W / w))), cv = itCanvas(img, W, H);
      const xa = Math.round(W * .3), xb = Math.round(W * .7), T = Math.round(H * .3), B = Math.round(H * .3);
      const px = cv.getContext('2d').getImageData(xa, T, xb - xa, Math.max(1, H - T - B)).data; let sum = 0, cnt = 0;
      for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 128) { sum += .299 * px[i] + .587 * px[i + 1] + .114 * px[i + 2]; cnt++; }
      const col = cnt && sum / cnt < 128 ? '#f7e2a6' : '#1c1a17', b = 'np_' + k;
      const [rf, rl, rm, rr] = await Promise.all([itUp(cv, b), itUp(itCrop(cv, 0, 0, xa, H), b, 'L'), itUp(itCrop(cv, xa, 0, xb - xa, H), b, 'M'), itUp(itCrop(cv, xb, 0, W - xb, H), b, 'R')]);
      itDraft.i[k] = { url: rf.url, np: { f: rf.file, L: rl.file, M: rm.file, R: rr.file } }; itDraft.m[k] = [W, H, xa, xb, T, B, col];
    }
    itRender(); toast("✅ Rasm tayyor — «Saqlash»ni bosing");
  } catch (e) { toast(e && e.message && e.message !== 'Xato' ? e.message : "Rasmni yuklab bo'lmadi"); }
}

// ---------- Butilka narxlari (faqat creator) ----------
let bpDraft = {};
async function bpriceUI() {
  if (me.role !== 'creator') return toast('Faqat creator');
  const r = await api('bottles'); if (!r.ok) return toast(r.msg || 'Xato'); btList = r.list; bpDraft = {};
  const cust = r.list.filter(x => x.p !== x.p0).length;
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">🍾 Butilka narxlari</p>
  <p class="hint2">Narxni yozing va «Saqlash»ni bosing — hamma o'yinchilarda darhol o'zgaradi. Bo'sh katak — standart narx (kulrang), 0 — bepul. Narxni faqat siz o'zgartira olasiz.${cust ? `<br><b>${cust} ta butilka narxi o'zgartirilgan</b>` : ''}</p>
  <div class="gpg bpg">${r.list.map(x => { const ch = x.p !== x.p0; return `<label class="gpc${ch ? ' ch' : ''}" data-k="${esc(x.k)}"><span class="gpi"><img src="${btImg(x.k)}" alt=""></span><b class="bpn">${esc(x.n)}</b><span class="gpv"><i>❤</i><input inputmode="numeric" pattern="[0-9]*" maxlength="7" value="${ch ? x.p : ''}" placeholder="${x.p0}" oninput="bpIn(this)" autocomplete="off"></span><small>${ch ? 'standart ' + x.p0 : '&nbsp;'}</small></label>`; }).join('')}</div>
  <div class="gpb"><button class="ob pill3 gy" onclick="bpAll()">Standart narxlar</button><button class="ob pill3 gr" onclick="bpSave()">Saqlash</button></div><div id="out"></div>`);
}
function bpIn(el) { const c = el.closest('.gpc'); el.value = el.value.replace(/\D/g, '').slice(0, 7); bpDraft[c.dataset.k] = el.value; c.classList.add('ed'); }
function bpAll() { document.querySelectorAll('.bpg .gpc').forEach(c => { const i = c.querySelector('input'); if (i.value !== '' || c.classList.contains('ch')) { i.value = ''; bpDraft[c.dataset.k] = ''; c.classList.add('ed'); } }); hap('light'); }
async function bpSave() {
  if (!Object.keys(bpDraft).length) return toast("Hech narsa o'zgartirilmadi");
  const r = await api('panel', { action: 'bprice', prices: bpDraft }); if (!r.ok) return toast(r.msg || 'Xato');
  if (r.list) btList = r.list; hap('success', 1); await bpriceUI(); toast(r.msg);
}

// ---------- Sovg'a narxlari (faqat creator) ----------
let gpDraft = {};
function gpriceUI() {
  if (me.role !== 'creator') return toast('Faqat creator');
  gpDraft = {}; const cust = gifts.filter(x => x.c !== x.c0).length;
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">💰 Sovg'a narxlari</p>
  <p class="hint2">Narxni yozing va «Saqlash»ni bosing — hamma o'yinchilarda darhol o'zgaradi. Bo'sh katak — asl narx (kulrang). Narxni faqat siz o'zgartira olasiz.${cust ? `<br><b>${cust} ta sovg'a narxi o'zgartirilgan</b>` : ''}</p>
  <div class="gpg">${gifts.map(x => { const ch = x.c !== x.c0; return `<label class="gpc${ch ? ' ch' : ''}" data-k="${esc(x.gk)}"><span class="gpi">${GI(x.e)}</span><span class="gpv"><i>❤</i><input inputmode="numeric" pattern="[0-9]*" maxlength="7" value="${ch ? x.c : ''}" placeholder="${x.c0}" oninput="gpIn(this)" autocomplete="off"></span><small>${ch ? 'asl ' + x.c0 : '&nbsp;'}</small></label>`; }).join('')}</div>
  <div class="gpb"><button class="ob pill3 gy" onclick="gpAll()">Asl narxlar</button><button class="ob pill3 gr" onclick="gpSave()">Saqlash</button></div><div id="out"></div>`);
}
function gpIn(el) { const c = el.closest('.gpc'); el.value = el.value.replace(/\D/g, '').slice(0, 7); gpDraft[c.dataset.k] = el.value; c.classList.add('ed'); }
function gpAll() { document.querySelectorAll('.gpc').forEach(c => { const i = c.querySelector('input'); if (i.value !== '' || c.classList.contains('ch')) { i.value = ''; gpDraft[c.dataset.k] = ''; c.classList.add('ed'); } }); hap('light'); }
async function gpSave() {
  if (!Object.keys(gpDraft).length) return toast("Hech narsa o'zgartirilmadi");
  const r = await api('panel', { action: 'gprice', prices: gpDraft }); if (!r.ok) return toast(r.msg || 'Xato');
  if (r.gifts) { gifts = r.gifts; buildTray(); } hap('success', 1); gpriceUI(); toast(r.msg);
}

// ---------- Kanal: obuna bonusi / cheklov va mrbon tarqatish ----------
let subAsked = 0;
function subOpen(u) { if (!u) return; try { Telegram.WebApp.openTelegramLink(u); } catch { window.open(u, '_blank'); } }
function subGate(s) {   // cheklov: obuna bo'lmaguncha o'yinga kirish yo'q
  show('login'); $('go').style.display = 'none'; $('bar0').style.display = 'none';
  $('lmsg').innerHTML = `<div class="subg"><div class="subi">${emoImg('📢', '')}</div><b>O'yinga kirish uchun kanalga obuna bo'ling</b><span>${esc(s.ch)}${s.bonus ? ` · obuna uchun +${fmtK(s.bonus)} ❤` : ''}</span>
    <button class="pill3 bl" onclick="subOpen('${esc(s.url)}')">📢 Kanalga o'tish</button><button class="pill3 gr" onclick="subRecheck(this)">✅ Tekshirish</button></div>`;
}
async function subRecheck(btn) {
  btn.disabled = true; const r = await api('sub'); btn.disabled = false;
  if (!r.on || r.member || r.unknown) { if (r.got || r.gotC) toast(`📢 Obuna uchun ${prRw({ bonus: r.got, bonusC: r.gotC })}!`); setTimeout(() => location.reload(), r.got ? 900 : 0); return; }
  toast("Hali obuna bo'lmagansiz"); hap('error', 1);
}
function subAsk(s) {   // cheklov yo'q: chatda taklif kartasi (bir marta)
  if (subAsked++) return; const d = document.createElement('div'); d.className = 'sysm subask';
  d.innerHTML = `<div>${emoImg('📢')} <b>${esc(s.ch)}</b> kanaliga obuna bo'ling${s.bonus ? ` va <b>+${fmtK(s.bonus)} ❤</b> bonus oling` : ''}</div><div class="sbb"><button class="pill3 bl sbtn" onclick="subOpen('${esc(s.url)}')">Obuna bo'lish</button><button class="pill3 gr sbtn" onclick="subCheck2(this)">Tekshirish</button></div>`;
  push(d, '');
}
async function subCheck2(btn) {
  const r = await api('sub'); if (!r.member) return toast("Hali obuna bo'lmagansiz");
  if (r.got || r.gotC) { setHearts(r.hearts); if (r.coins !== undefined && me) me.coins = r.coins; toast(`📢 Obuna uchun ${prRw({ bonus: r.got, bonusC: r.gotC })}!`); sfx('coin'); hap('success', 1); } else toast('✅ Obunangiz tasdiqlandi');
  const c = btn.closest('.subask'); if (c) c.remove();
}
async function subUI() {
  const r = await api('panel', { action: 'subinfo' }); if (!r.ok) return toast(r.msg || 'Xato'); const c = r.cfg;
  const bs = { creator: '✅ Bot kanal egasi', administrator: '✅ Bot kanalda admin — hammasi ishlaydi', member: "⚠️ Bot kanalda oddiy a'zo — uni admin qiling", left: "⚠️ Bot kanalda yo'q — admin qilib qo'shing", kicked: '⚠️ Bot kanaldan chiqarilgan', none: '⚠️ Kanal topilmadi yoki bot admin emas' }[r.bot] || (r.token ? "⚠️ Tekshirib bo'lmadi" : "⚠️ BOT_TOKEN yo'q");
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">📢 Kanal obunasi</p>
  <p class="hint2">${bs}<br>Bot kanalda admin bo'lishi kerak — shunda obunani tekshira oladi.</p>
  <label class="pl">Kanal<input id="sb_ch" value="${esc(c.ch)}" placeholder="@kanal" autocomplete="off"></label>
  <label class="pl">Obuna uchun bonus — mrbon ❤ (har kimga bir marta)<input id="sb_bn" inputmode="numeric" value="${c.bonus}"></label>
  <label class="pl">Obuna uchun bonus — mrcoin 🪙 (0 = yo'q)<input id="sb_bc" inputmode="numeric" value="${c.bonusC || 0}"></label>
  <label class="pl">Cheklov<select id="sb_lk"><option value="">Yo'q — obuna bo'lmasa ham o'ynayveradi</option><option value="1"${c.lock ? ' selected' : ''}>Bor — obuna bo'lmaguncha o'yinga kira olmaydi</option></select></label>
  <label class="pl">Musiqa kanali (m.) — ${r.mn} ta musiqa<input id="sb_mc" value="${esc(r.mch || '')}" placeholder="@kanal" autocomplete="off"></label>
  <label class="pl">Holat<select id="sb_on"><option value="1">Yoqilgan</option><option value=""${c.on ? '' : ' selected'}>O'chirilgan</option></select></label>
  <button class="ob pill3 gr" onclick="subSave()">Saqlash</button><div id="out"></div>`);
}
async function subSave() { const r = await api('panel', { action: 'subcfg', ch: $('sb_ch').value.trim(), bonus: $('sb_bn').value.trim(), bonusC: $('sb_bc').value.trim(), lock: !!$('sb_lk').value, on: !!$('sb_on').value, mch: $('sb_mc').value.trim() }); out(r); if (r.ok) hap('success', 1); }
async function gwUI() {
  const r = await api('panel', { action: 'subinfo' }); if (!r.ok) return toast(r.msg || 'Xato');
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">🎁 Kanalda mrbon tarqatish</p>
  <p class="hint2">Bot <b>${esc(r.cfg.ch)}</b> kanaliga «Olish» tugmali xabar yuboradi. Har bosilganda xabar yangilanadi: «Ishlatildi: 3/10» va olganlar ismlari. Har kim bir marta oladi; o'yinga kirmaganlar ololmaydi.</p>
  <label class="pl">Necha odamga<input id="gw_n" inputmode="numeric" value="10"></label>
  <label class="pl">Har biriga nechta mrbon<input id="gw_h" inputmode="numeric" value="100"></label>
  <label class="pl">Qo'shimcha matn (ixtiyoriy)<input id="gw_t" maxlength="300" placeholder="Masalan: Bayram sovg'asi 🎉" autocomplete="off"></label>
  <button class="ob pill3 gr" onclick="gwSend(this)">🎁 Kanalga yuborish</button><div id="out"></div>
  ${r.gw.length ? `<div class="sec">Oxirgi tarqatishlar</div>` + r.gw.map(g => `<div class="lr"><div class="n">❤ ${fmtK(g.h)} × ${g.n} kishi</div><div class="v">${g.k}/${g.n}</div></div>`).join('') : ''}`);
}
async function gwSend(btn) { btn.disabled = true; const r = await api('panel', { action: 'gw', n: $('gw_n').value.trim(), h: $('gw_h').value.trim(), txt: $('gw_t').value }); btn.disabled = false; out(r); if (r.ok) { hap('success', 1); setTimeout(gwUI, 1200); } }

// ---------- Admin / CEO / Creator panel ----------
const PT = [
  { k: 'ban', p: 'ban', i: '🚫', t: 'Ban', f: [['id', 'Foydalanuvchi ID']] },
  { k: 'temp', p: 'ban', i: '⏳', t: 'Vaqtincha blok', f: [['id', 'Foydalanuvchi ID'], ['min', 'Necha daqiqa']] },
  { k: 'unban', p: 'ban', i: '✅', t: 'Blokdan chiqarish', f: [['id', 'Foydalanuvchi ID']] },
  { k: 'banned', p: 'ban', i: '📋', t: 'Bloklanganlar', f: [] },
  { k: 'hearts', p: 'hearts', i: '❤️', t: 'Mrbon ±', f: [['id', 'Foydalanuvchi ID'], ['amount', 'Miqdor (50 yoki -20)']] },
  { k: 'coins', p: 'coins', i: '🪙', t: 'Mrcoin ±', f: [['id', 'Foydalanuvchi ID'], ['amount', 'Miqdor (50 yoki -20)']] },
  { k: 'unlock', p: 'unlock', i: '🔓', t: 'Ochib berish', f: [] },
  { k: 'hist', cr: 1, i: '📜', t: 'Tarix', f: [] },
  { k: 'free', cr: 1, co: 1, i: '🎉', t: 'Hamma uchun bepul', f: [] },
  { k: 'hbcfg', cr: 1, co: 1, i: '⏱', t: 'Soat bonusi', f: [] },
  { k: 'stats', p: 'stats', i: '📊', t: 'Statistika', f: [] },
  { k: 'addAdmin', cr: 1, i: '👮', t: "Admin qo'shish", f: [['id', 'Foydalanuvchi ID'], ['badge', 'Badge: yozuv (MODER), emoji yoki ikon'], ['color', 'Badge rangi']] },
  { k: 'removeAdmin', cr: 1, i: '➖', t: 'Adminni ayirish', f: [['id', 'Admin ID']] },
  { k: 'perms', cr: 1, i: '🔐', t: 'Ruxsatlar', f: [] },
  { k: 'ceo', cr: 1, i: '👑', t: 'CEO berish', f: [['id', 'Foydalanuvchi ID'], ['on', 'Amal'], ['text', "Badge nomi (bo'sh = CEO)"], ['color', 'Badge rangi']] },
  { k: 'cbadge', cr: 1, co: 1, i: '🏷', t: 'Mening yozuvim', f: [['text', 'Yozuv (masalan CREATOR)'], ['ccolor', 'Rangi']] },
  { k: 'daily', cr: 1, co: 1, i: '📅', t: 'Kunlik bonus', f: [['d', '5 kunlik bonus (1…5-kun), masalan: 100 200 300 400 500']] },
  { k: 'icons', cr: 1, co: 1, i: '🎛', t: 'Ikonlar', f: [] },
  { k: 'season', cr: 1, co: 1, i: '🌸', t: 'Fasl mavzusi', f: [] },
  { k: 'supceo', cr: 1, co: 1, i: '👑', t: 'Doimiy CEO', f: [] },
  { k: 'ceoroom', cr: 1, co: 1, i: '🛋', t: 'CEO xonasi', f: [['text', 'Xona nomi (doimiy CEO uchun maxfiy xona)']] },
  { k: 'items', cr: 1, co: 1, i: '🛠', t: 'Rasm va narxlar', f: [] },
  { k: 'sub', cr: 1, co: 1, i: '📢', t: 'Kanal obunasi', f: [] },
  { k: 'promo', cr: 1, co: 1, i: '📣', t: 'Reklama va obuna', f: [] },
  { k: 'gw', cr: 1, co: 1, i: '💝', t: 'Kanalda mrbon', f: [] },
  { k: 'refcfg', cr: 1, co: 1, i: '🎁', t: 'Taklif va bonus', f: [['n', "Oddiy do'st taklifi uchun ❤"], ['p', "Telegram Premium do'st taklifi uchun ❤"], ['b', "Yangi kirganlarga bonus ❤"]] },
  { k: 'pass', cr: 1, i: '💎', t: 'Premium pass', f: [['id', 'Foydalanuvchi ID'], ['days', 'Kun (-1 doimiy, 0 olish)']] },
  { k: 'passcfg', cr: 1, i: '📆', t: 'Mavsumiy pass', f: [['n', "Kuniga necha ball yig'ilsa — shu kun sovg'asi ochiladi (asli 50)"]] },
  { k: 'admins', cr: 1, i: '🗂', t: 'Adminlar/CEO', f: [] },
  { k: 'broadcast', cr: 1, i: '📣', t: 'Xabar yuborish', f: [['text', 'Xabar matni']] }];
const pOk = x => me.role === 'creator' || (me.sup && !x.co) || (!x.cr && (me.perms || []).includes(x.p));   // bosh CEO: o'z yozuvi va bot sozlamalaridan tashqari hammasi
function panel() {
  const T = { creator: '👑 Creator panel', sup: '👑 Bosh CEO panel', ceo: '💼 CEO panel', admin: '👮 Admin panel' }; const tiles = PT.filter(pOk);
  modal(`<div class="hdb" style="background:linear-gradient(#e08a38,#f2a65a);text-align:center"><h4>${T[me.sup ? 'sup' : me.role] || 'Panel'}</h4><div style="margin-top:4px">${bdg(me.badges, me.role)}</div></div>
  ${tiles.length ? `<div class="pg">${tiles.map((x, n) => `<button class="pt" style="animation-delay:${n * .03}s" onclick="pForm('${x.k}')"><div class="pi">${emoImg(x.i)}</div><b>${x.t}</b></button>`).join('')}</div>` : '<p style="text-align:center;color:var(--t2);font-size:13px">Sizga hali ruxsat berilmagan</p>'}
  <p style="text-align:center;color:var(--t2);font-size:11px;font-weight:700;margin:10px 0 0">Stol qulfi va foni: ☰ menyuda</p>`);
}
// doimiy CEO: yoqish / o'chirish (faqat creator). O'chirilsa — oddiy o'yinchi (panel, badge, CEO xonasi yo'q)
async function supUI(msg) {
  const r = await apiF('panel', { action: 'supceoGet' }); if (!r.ok) return toast(r.msg || 'Xato');
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">👑 Doimiy CEO</p>
  <div class="sme" style="margin:6px 0 10px"><div class="n"><b>${esc(r.name || 'Hali botga kirmagan')}</b><div style="font-size:12px;color:var(--t2)">ID: <b>${esc(r.id)}</b></div></div></div>
  <p class="hint2" style="margin:0 0 10px">Holati: ${r.on ? '🟢 <b>Yoqilgan</b> — barcha CEO huquqlari, panel, badge va CEO xonasi bor' : '⛔ <b>O\'chirilgan</b> — oddiy o\'yinchi, hech qanday huquqi yo\'q'}</p>
  <div class="sl"><div class="sr"><span class="sic ${r.on ? 'gr' : 'rd'}">${emoImg('👑')}</span><b>Doimiy CEO ${r.on ? 'yoqilgan' : 'o\'chirilgan'}</b><label class="tgl2"><input type="checkbox" ${r.on ? 'checked' : ''} onchange="supSet(this.checked)"><i></i></label></div></div>
  <div id="out">${msg ? `<p class="hint2">${esc(msg)}</p>` : ''}</div>`);
}
async function supSet(on) { const r = await api('panel', { action: 'supceo', on: on ? 1 : '' }); if (!r.ok) { toast(r.msg || 'Xato'); return supUI(); } supUI(r.msg); }
// ---------- reklama: o'yin chatlarida va «Xabarlar» tepasida (matn + havola, yoki kanalga obuna — mrbon) ----------
let promoList = [], mbotName = ''; const promoShown = new Set(), promoGot = new Set();
// obuna mukofoti: mrbon, mrcoin yoki ikkalasi
const prRw = p => [p.bonus ? `+${p.bonus} mrbon` : '', p.bonusC ? `+${p.bonusC} mrcoin` : ''].filter(Boolean).join(' · ');
function promoCard(p) {
  const got = p.got || promoGot.has(p.id), title = p.k === 'sub' ? `🎁 Obuna bo'ling — ${prRw(p)}` : '📢 Reklama';
  const bt = p.k === 'sub'
    ? `<button class="pill3 bl" onclick="subOpen('${esc(p.url)}')">${esc(p.btn || "📢 Obuna bo'lish")}</button>${got ? '<span class="prd">✅ Olingan</span>' : `<button class="pill3 gr" onclick="promoClaim('${esc(p.id)}',this)">🎁 ${prRw(p)} olish</button>`}`
    : p.url ? `<button class="pill3 bl" onclick="promoOpen('${esc(p.url)}')">${esc(p.btn || 'Ochish')}</button>` : '';
  return `<div class="promo" data-pid="${esc(p.id)}"><div class="prh">${emoHtml(esc(title))}</div><div class="prt noi18n">${emoHtml(esc(p.text)).replace(/\n/g, '<br>')}</div>${bt ? `<div class="prb">${bt}</div>` : ''}</div>`;
}
function promoOpen(u) { if (!/^https?:\/\//.test(u)) return; if (/^https:\/\/t\.me\//.test(u)) subOpen(u); else { try { Telegram.WebApp.openLink(u); } catch { window.open(u, '_blank'); } } }
function promoPush(p) {
  if (!p || (p.k === 'sub' && promoGot.has(p.id))) return; if (!promoList.some(x => x.id === p.id)) promoList.push(p);
  const d = document.createElement('div'); d.className = 'promow'; d.innerHTML = promoCard(p); push(d, ''); promoShown.add(p.id);
}
// o'yinga kirganda: hali ko'rsatilmagan reklamalar bir marta (obuna bonusini olganlarga — ko'rsatilmaydi)
function promoShowAll() { for (const p of promoList) if (!promoShown.has(p.id) && !(p.k === 'sub' && (p.got || promoGot.has(p.id)))) promoPush(p); }
async function promoClaim(id, btn) {
  if (btn) btn.disabled = true; const r = await api('promo', { claim: id }); if (btn) btn.disabled = false;
  toast(r.msg || (r.ok ? '✅' : 'Xato'));
  if (r.ok) { setHearts(r.hearts, 1); if (r.coins !== undefined && me) me.coins = r.coins; hap('success', 1); } else if (r.url) setTimeout(() => subOpen(r.url), 600);
  if (r.done) { promoGot.add(id); document.querySelectorAll(`.promo[data-pid="${id}"] .pill3.gr`).forEach(b => b.outerHTML = '<span class="prd">✅ Olingan</span>'); }
}
// «Xabarlar» ro'yxati tepasida
async function promoTop() {
  const r = await api('promo'); if (!r.ok) return; promoList = r.list; const L = r.list.filter(p => !(p.k === 'sub' && (p.got || promoGot.has(p.id))));
  const el = $('dml'); if (!el) return; el.querySelectorAll('.promow').forEach(x => x.remove());
  if (L.length) el.insertAdjacentHTML('afterbegin', L.map(p => `<div class="promow top">${promoCard(p)}</div>`).join(''));
}
// creator paneli
let promoK = 'ad', promoData = null;
async function promoUI(msg, data) {
  const r = data || await apiF('panel', { action: 'promoList' }); if (!r.ok) return toast(r.msg || 'Xato'); promoData = r;
  const row = p => `<div class="pmr"><div class="prt2"><b>${p.k === 'sub' ? `🎁 ${esc(p.ch)} · ${prRw(p)}` : '📢 Reklama'}</b><small>${esc(p.text.slice(0, 70))}${p.text.length > 70 ? '…' : ''}</small>
    <small>${p.every ? `har ${p.every} daqiqada` : 'faqat qo\'lda'} · ${p.sent} marta yuborildi${p.k === 'sub' ? ` · ${p.n} kishi oldi` : ''}</small></div>
    <div class="prc"><label class="tgl2"><input type="checkbox" ${p.on ? 'checked' : ''} onchange="promoAct('promoOn','${esc(p.id)}',this.checked)"><i></i></label>
    <button class="pill3 bl" onclick="promoAct('promoSend','${esc(p.id)}')">📣</button><button class="pill3 rd" onclick="promoAct('promoDel','${esc(p.id)}')">🗑</button></div></div>`;
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">📣 Reklama va obuna</p>
  <p class="hint2" style="margin:0 0 8px">Barcha stollar chatida va «Xabarlar» ro'yxati tepasida chiqadi. Obuna bonusi har kishiga bir marta (bot kanalda admin bo'lishi kerak).</p>
  ${r.list.length ? `<div class="prl">${r.list.map(row).join('')}</div>` : ''}
  <div class="uisel" style="margin:10px 0 6px"><button class="${promoK === 'ad' ? 'on' : ''}" onclick="promoK='ad';promoUI('',promoData)">📢 Reklama matni</button><button class="${promoK === 'sub' ? 'on' : ''}" onclick="promoK='sub';promoUI('',promoData)">🎁 Obuna — mrbon</button></div>
  <label class="pl">Matn<textarea id="pr_text" rows="3" maxlength="600" placeholder="${promoK === 'sub' ? "Kanalimizga obuna bo'ling va mrbon oling!" : 'Reklama matni'}"></textarea></label>
  ${promoK === 'sub' ? `<label class="pl">Kanal<input id="pr_ch" placeholder="@kanal"></label><label class="pl">Bonus — mrbon (0 = yo'q)<input id="pr_bonus" inputmode="numeric" value="100"></label><label class="pl">Bonus — mrcoin (0 = yo'q)<input id="pr_bonusC" inputmode="numeric" value="0"></label>`
    : `<label class="pl">Havola (ixtiyoriy)<input id="pr_url" placeholder="https://… yoki @kanal"></label>`}
  <label class="pl">Tugma matni (ixtiyoriy)<input id="pr_btn" maxlength="28" placeholder="${promoK === 'sub' ? "📢 Obuna bo'lish" : 'Ochish'}"></label>
  <label class="pl">Har necha daqiqada chatga chiqsin (0 — faqat qo'lda)<input id="pr_every" inputmode="numeric" value="30"></label>
  <button class="ob pill3 gr" onclick="promoSave()">➕ Qo'shish va yoqish</button><div id="out">${msg ? `<p class="hint2">${esc(msg)}</p>` : ''}</div>`);
}
async function promoSave() {
  const v = id => ($(id) && $(id).value) || '';
  const r = await api('panel', { action: 'promoSave', k: promoK, text: v('pr_text'), url: v('pr_url'), ch: v('pr_ch'), bonus: v('pr_bonus'), bonusC: v('pr_bonusC'), btn: v('pr_btn'), every: v('pr_every') });
  if (!r.ok) return out(r); promoUI(r.msg, r);
}
async function promoAct(a, id, on) { const r = await api('panel', { action: a, id, on: on ? 1 : '' }); if (!r.ok) return toast(r.msg || 'Xato'); promoUI(r.msg, r); }
function pForm(k) {
  if (k === 'perms') return permsUI(); if (k === 'unlock') return unlockUI(''); if (k === 'hist') return histUI(); if (k === 'free') return freeUI(); if (k === 'hbcfg') return hbCfgUI(); if (k === 'icons') return iconsUI(); if (k === 'season') return seasonUI(); if (k === 'supceo') return supUI();
  if (k === 'ceoroom') api('panel', { action: 'ceoroomGet' }).then(r => { if (!r.ok || !$('pf_text')) return; $('pf_text').value = r.name;
    $('out').insertAdjacentHTML('beforebegin', `<p class="hint2" style="margin-top:10px">Doimiy CEO ID: <b>${esc(r.sup)}</b> · Holati: ${r.open ? '🟢 ochiq' : '🔒 yopiq'}</p><button class="ob pill3 pu" onclick="goTable(${r.room | 0})">🚪 Xonani ochish va kirish</button>`); }); if (k === 'items') return itemsUI(); if (k === 'sub') return subUI(); if (k === 'promo') return promoUI(); if (k === 'gw') return gwUI(); if (k === 'gprice') return gpriceUI(); if (k === 'bprice') return bpriceUI(); const x = PT.find(q => q.k === k);
  const fld = ([n, ph]) => n === 'color' || n === 'ccolor' ? `<label class="pl">${ph}<input id="pf_${n}" type="color" value="${n === 'ccolor' ? '#ff3b6b' : k === 'ceo' ? '#ffb300' : '#2ea8ff'}" style="height:42px;padding:2px"></label>`
    : n === 'on' ? `<label class="pl">${ph}<select id="pf_on"><option value="1">Berish</option><option value="">Olish</option></select></label>`
    : n === 'badge' ? `<label class="pl">${ph}<span class="bdrow"><input id="pf_badge" maxlength="60" placeholder="MODER yoki 😎" oninput="bdgPrev()"><label class="pill3 pk sbtn icup">🖼 Ikon<input type="file" accept="image/png,image/webp,image/jpeg" onchange="bdgUp(this)"></label></span><span id="bdgpv" class="bdpv"></span></label>`
    : `<label class="pl">${ph}<input id="pf_${n}" ${['id', 'min', 'days', 'n', 'p', 'b'].includes(n) ? 'inputmode="numeric"' : ''} ${(k === 'cbadge' || k === 'ceo') && n === 'text' ? 'maxlength="14"' : ''}></label>`;
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">${x.i} ${x.t}</p>${x.f.map(fld).join('')}${x.f.length ? `<button class="ob pill3 gr" onclick="pa('${k}')">Bajarish</button>` : ''}<div id="out"></div>`);
  if (k === 'cbadge') { const b = (me.badges || [])[0]; if (b) { $('pf_text').value = b.t; $('pf_ccolor').value = b.c; } }
  if (k === 'refcfg') api('ref').then(r => { if (r.ok && $('pf_n')) { $('pf_n').value = r.n; $('pf_p').value = r.p; $('pf_b').value = r.b; } });
  if (k === 'daily') api('daily').then(r => { if (r.ok && $('pf_d')) $('pf_d').value = r.cfg.join(' '); });
  if (!x.f.length) pa(k);
}
async function pa(a) {
  const g = i => { const e = $('pf_' + i); return e ? e.value : undefined; };
  const b = { action: a, id: g('id'), min: g('min'), badge: g('badge'), color: a === 'cbadge' ? g('ccolor') : g('color'), on: a === 'ceo' ? !!g('on') : undefined, days: g('days'), text: g('text'), amount: g('amount'), n: g('n'), p: g('p'), b: g('b'), d: g('d') };
  const r = await api('panel', b); out(r); if (r.ok && a === 'cbadge') { const m = await api('me'); if (m.ok) me = m.me; }
}
const PN = { ban: '🚫 Ban', hearts: '❤ Mrbon', stats: '📊 Statistika', bg: '🎨 Fon', lock: '🔒 Qulf' };
const RPN = [['hearts', '❤️ Mrbon berish'], ['coins', '🪙 Mrcoin berish'], ['unlock', "🔓 Ochib berish (sovg'a, emoji, ramka)"]];
async function rpSet(r, p, on) { const x = await api('panel', { action: 'rolePerms', r, p, on: on ? 1 : '' }); toast(x.ok ? '✅ Saqlandi' : (x.msg || 'Xato')); if (!x.ok) permsUI(); }
async function permsUI() {
  const [r, rp] = await Promise.all([api('panel', { action: 'adminList' }), api('panel', { action: 'rolePermsGet' })]); if (!r.ok) return out(r);
  const rps = rp.ok ? ['admin', 'ceo'].map(k => `<div class="ar2"><div style="font-weight:800;font-size:13px;margin-bottom:6px">${k === 'admin' ? '👮 Adminlar uchun' : '💼 CEOlar uchun'}</div><div class="sl">${RPN.map(([p, t]) => `<div class="sr"><b style="font-size:13px">${t}</b><label class="tgl2"><input type="checkbox" ${rp.rp[k][p] ? 'checked' : ''} onchange="rpSet('${k}','${p}',this.checked)"><i></i></label></div>`).join('')}</div></div>`).join('') : '';
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">🔐 Ruxsatlar</p>
  <div class="sec">Rol bo'yicha</div>${rps}<p class="hint2">Yoqilsa — shu roldagilarning hammasi foydalana oladi. Har bir amal «📜 Tarix»da yoziladi.</p>
  <div class="sec">Har bir admin</div>
  ${r.list.length ? r.list.map(a => `<div class="ar2"><div style="font-weight:700;font-size:13px;margin-bottom:5px">${bdg([{ t: a.badge, c: a.color }])}${esc(a.name)} <small style="color:var(--t2)">${esc(a.id)}</small></div><div class="chips">${Object.keys(PN).map(p => `<button class="chip ${a.perms.includes(p) ? 'on' : ''}" data-p="${p}" onclick="togP('${esc(a.id)}',this)">${PN[p]}</button>`).join('')}</div></div>`).join('') : '<p style="text-align:center;color:var(--t2);font-size:13px">Adminlar yo\'q</p>'}
  ${r.ceo.length ? `<div class="sec">CEO (barcha ruxsatlar)</div>${r.ceo.map(c => `<div style="font-size:13px;font-weight:600">👑 ${esc(c.name)} <small style="color:var(--t2)">${esc(c.id)}</small></div>`).join('')}` : ''}<div id="out"></div>`);
}
// ochib berish: ID bo'yicha qulflangan sovg'alar, animatsiyali emojilar, profil va ism ramkalari (creator; ruxsat berilsa — admin/CEO)
let ulId = '', ulTy = 'gift', ulData = null;
const UL_T = [['gift', "🎁 Sovg'alar", 'gifts'], ['emoji', '😀 Emojilar', 'emojis'], ['frame', '🖼 Ramkalar', 'frames'], ['np', '🏷 Ism ramkalari', 'nps']];
async function unlockUI(id) {
  if (id !== undefined) { ulId = String(id || '').trim(); ulData = null; if (ulId) { const r = await api('panel', { action: 'unlockInfo', id: ulId }); if (!r.ok) { toast(r.msg || 'Topilmadi'); } else ulData = r; } }
  const d = ulData, f = (UL_T.find(t => t[0] === ulTy) || UL_T[0])[2], list = d ? d[f] : [];
  const tile = x => `<button class="ulb" onclick="ulDo('${esc(x.k)}')">${ulTy === 'gift' ? GI(x.e) : ulTy === 'emoji' ? `<span class="gi">${emoImg(x.e)}</span>` : ulTy === 'frame' ? `<div class="frp ulf"><div class="ph"></div>${frameSvg(x.k)}</div>` : `<div class="ulnp">${nnHtml(x.k, { name: d.name })}</div>`}<small>${x.n ? esc(x.n) : x.lg ? '🏆 ' + esc(lgName(x.lg)) : x.kk ? '💋 ' + fmtK(x.kk) : x.vip ? 'VIP' : x.mg ? '🔮' : ''}</small></button>`;
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">🔓 Ochib berish</p>
  <div class="ulid"><input id="ul_id" inputmode="numeric" placeholder="Foydalanuvchi ID" value="${esc(ulId)}" onkeydown="if(event.key==='Enter')unlockUI(this.value)"><button class="pill3 bl" onclick="unlockUI($('ul_id').value)">Topish</button></div>
  ${d ? `<p class="hint2" style="margin:8px 0"><b>${esc(d.name)}</b> · ${esc(lgName(d.lg))} ligasi</p>
    <div class="chips">${UL_T.map(([k, t, ff]) => `<button class="chip ${k === ulTy ? 'on' : ''}" onclick="ulTy='${k}';unlockUI()">${t} · ${d[ff].length}</button>`).join('')}</div>
    ${list.length ? `<button class="ob pill3 gr" style="margin:8px 0" onclick="ulDo('')">🔓 Hammasini ochish (${list.length})</button><div class="ulg">${list.map(tile).join('')}</div>` : `<p class="hint2">Bu turda qulflangan narsa yo'q ✅</p>`}`
  : `<p class="hint2">ID kiriting — qulflangan sovg'alar, animatsiyali emojilar, profil va ism ramkalari chiqadi. Bittasini bosing yoki hammasini oching.</p>`}<div id="out"></div>`);
  npFitAll(document.querySelectorAll('#mb .npb:not(.fix)'));
}
async function ulDo(k) {
  const f = (UL_T.find(t => t[0] === ulTy) || UL_T[0])[2], keys = k ? [k] : ((ulData && ulData[f]) || []).map(x => x.k); if (!keys.length) return;
  const r = await api('panel', { action: 'unlock', id: ulId, ty: ulTy, keys }); toast(r.msg || (r.ok ? '✅' : 'Xato')); if (r.ok) { ulData = r; hap('success', 1); const st = $('mb').scrollTop; unlockUI(); $('mb').scrollTop = st; }
}
// tarix: adminlar va CEOlar ro'yxati → har birining qilgan ishlari
const HK = { hearts: '❤️ Mrbon', coins: '🪙 Mrcoin', unlock: '🔓 Ochib berish', pass: '💎 Premium pass', ban: '🚫 Ban', temp: '⏳ Vaqtincha blok', unban: '✅ Blokdan chiqarish', perm: '🔐 Ruxsat' };
const HR = { creator: '👑 Creator', ceo: '💼 CEO', admin: '👮 Admin' };
const tfmt = t => { const d = new Date(t), z = n => String(n).padStart(2, '0'); return `${z(d.getDate())}.${z(d.getMonth() + 1)} ${z(d.getHours())}:${z(d.getMinutes())}`; };
async function histUI(who, k) {
  const r = await api('panel', { action: 'hist', who: who || '', k: k || '' }); if (!r.ok) return toast(r.msg || 'Xato');
  if (!who) return modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">📜 Tarix</p><p class="hint2">Admin yoki CEO'ni tanlang — kimga nechta mrbon/mrcoin qo'shgani va boshqa ishlari.</p>
    ${r.staff.map(x => `<div class="hsr" onclick="histUI('${esc(x.id)}')"><div class="n"><b>${esc(x.name)}</b><small>${HR[x.r] || esc(x.r)} · ${esc(x.id)}</small></div><div class="v"><small>❤️ ${fmtK(x.hearts)} · 🪙 ${fmtK(x.coins)}</small><small>${x.n} ta amal${x.last ? ' · ' + tfmt(x.last) : ''}</small></div></div>`).join('') || `<p class="hint2">Hali hech narsa yo'q</p>`}`);
  const s0 = r.staff.find(x => x.id === String(who)) || { name: who, r: '' };
  modal(`<button class="bk" onclick="histUI()">‹</button><p class="mt" style="margin-top:-26px">📜 ${esc(s0.name)}</p><p class="hint2" style="text-align:center">${HR[s0.r] || esc(s0.r)} · ID ${esc(who)} · ❤️ ${fmtK(s0.hearts || 0)} · 🪙 ${fmtK(s0.coins || 0)} berilgan</p>
    <div class="chips">${[['', 'Hammasi']].concat(Object.entries(HK)).map(([kk, t]) => `<button class="chip ${kk === (k || '') ? 'on' : ''}" onclick="histUI('${esc(who)}','${kk}')">${t}</button>`).join('')}</div>
    ${(r.list || []).map(e => `<div class="hlr"><span class="ht">${tfmt(e.t)}</span><b>${HK[e.k] || esc(e.k)}${e.k === 'hearts' || e.k === 'coins' ? ` <span style="color:${e.n < 0 ? 'var(--rd,#e44)' : 'var(--gr2)'}">${e.n > 0 ? '+' : ''}${e.n}</span>` : e.k === 'unlock' ? ` ${e.n} ta (${esc(e.x)})` : e.k === 'temp' ? ` ${e.n} daq` : e.k === 'pass' ? ` ${e.n < 0 ? 'doimiy' : e.n + ' kun'}` : e.k === 'perm' ? ` ${esc(e.x)} ${e.n ? 'yoqildi' : "o'chirildi"}` : ''}</b>${e.to ? `<span class="hto" onclick="profile({id:'${esc(e.to)}'})">→ ${esc(e.toN || e.to)} <small>${esc(e.to)}</small></span>` : ''}</div>`).join('') || `<p class="hint2">Amallar yo'q</p>`}`);
}
async function freeUI(msg) {
  const r = await api('panel', { action: 'freeAll' }); if (!r.ok) return toast(r.msg || 'Xato');
  modal(`<button class="bk" onclick="panel()">‹</button><p class="mt" style="margin-top:-26px">🎉 Hamma uchun bepul</p>
  <p class="hint2">Yoqilsa — barcha o'yinchilarga hamma narsa ochiq va bepul: sovg'alar, animatsiyali emojilar, profil va ism ramkalari, fonni almashtirish, butilka, musiqa.<br>🔮 Sehrli damlama bundan mustasno — pullik va o'z ligasida qoladi.<br>O'chirilganda — hamma o'zining (sotib olgan) ramkasiga qaytadi.</p>
  <div class="sl"><div class="sr"><span class="sic ${r.on ? 'gr' : 'rd'}">${emoImg('🎉')}</span><b>${r.on ? 'Yoqilgan' : "O'chirilgan"}</b><label class="tgl2"><input type="checkbox" ${r.on ? 'checked' : ''} onchange="freeSet(this.checked)"><i></i></label></div></div>
  <div id="out">${msg ? `<p class="hint2">${esc(msg)}</p>` : ''}</div>`);
}
async function freeSet(on) { const r = await api('panel', { action: 'freeAll', on: on ? 1 : 0 }); if (!r.ok) { toast(r.msg || 'Xato'); return freeUI(); } FREE = !!r.on; freeUI(r.msg); }
async function togP(id, el) { el.classList.toggle('on'); const ps = [...el.parentNode.querySelectorAll('.chip.on')].map(c => c.dataset.p); const r = await api('panel', { action: 'setPerms', id, perms: ps }); if (!r.ok) { el.classList.toggle('on'); out(r); } }

// ---------- musiqa / video: YouTube, Telegram, telefon ----------
let mp = null, ytReady = false, mcur = null, mvol = (() => { try { const v = parseInt(localStorage.getItem('mvol')); return v >= 0 && v <= 100 ? v : 85; } catch { return 85; } })(), mmute = false, ml = [], mfav = [];
const aud = $('aud'), tvp = $('tvp');   // tvp — kanal (Telegram) videolari uchun
(() => { const t = document.createElement('script'); t.src = 'https://www.youtube.com/iframe_api'; t.onerror = () => {}; document.head.appendChild(t); })();
window.onYouTubeIframeAPIReady = () => { ytReady = true; if (mcur && mcur.kind !== 'audio') loadYT(mcur); };
const stopYT = () => { try { mp && mp.stopVideo(); } catch {} };
function playMedia(m) {
  if (!m || m.stop) { mcur = null; $('mf').className = ''; clearTimeout(mfT); mlockTick(); stopYT(); try { aud.pause(); aud.removeAttribute('src'); aud.load(); } catch {} stopTV(); return; }
  mcur = m; $('mf').className = 'on ' + (m.kind === 'tgv' ? 'video tgv' : m.kind); $('mti').textContent = m.title; $('mby').textContent = '▶ ' + m.name + (m.perf ? ' · ' + m.perf : '');
  { const dk = document.querySelector('#mf .disc'); if (dk) { dk.classList.toggle('hasav', m.kind === 'audio'); dk.innerHTML = m.kind === 'audio' ? `<i class="mdav">${av({ id: m.by, name: m.name || '?', photo: m.ph || '' })}</i>` : ''; } }   // musiqa doirasida — qo'ygan odamning rasmi
  m.t0 = Date.now() - (m.off || 0) * 1000; $('mst').style.display = me.id === m.by ? '' : 'none'; $('mfv').style.display = m.kind === 'audio' ? 'none' : ''; updFav(); $('mplay').style.display = 'none'; mlockTick(); mfWake();
  if (m.kind === 'tgv') {   // kanal videosi: oddiy <video>, hamma bir joydan ko'radi
    stopYT(); try { aud.pause(); } catch {} tvp.src = m.src; tvp.volume = mvol / 100; tvp.muted = mmute;
    const go = () => { try { if (m.off && tvp.duration && m.off < tvp.duration) tvp.currentTime = m.off; } catch {} tvp.play().then(() => $('mplay').style.display = 'none').catch(() => $('mplay').style.display = 'block'); };
    if (tvp.readyState >= 1) go(); else tvp.onloadedmetadata = go;
  } else if (m.kind === 'audio') {
    stopTV(); stopYT(); aud.src = m.src; aud.volume = mvol / 100; aud.muted = mmute;
    const go = () => { try { if (m.off && aud.duration && m.off < aud.duration) aud.currentTime = m.off; } catch {} aud.play().then(() => $('mplay').style.display = 'none').catch(() => $('mplay').style.display = 'block'); };
    if (aud.readyState >= 1) go(); else aud.onloadedmetadata = go;
  } else { try { aud.pause(); } catch {} stopTV(); if (ytReady) loadYT(m); }
}
function stopTV() { try { tvp.pause(); tvp.removeAttribute('src'); tvp.load(); } catch {} }
tvp.onended = () => S({ t: 'mediaEnd', id: mcur && mcur.id });
tvp.onerror = () => { if (mcur && mcur.kind === 'tgv' && tvp.getAttribute('src')) toast("Videoni yuklab bo'lmadi"); };
aud.onended = () => S({ t: 'mediaEnd', id: mcur && mcur.id });
aud.onerror = () => { if (mcur && mcur.kind === 'audio') toast("Musiqani yuklab bo'lmadi"); };
function loadYT(m) {
  const end = () => S({ t: 'mediaEnd', id: mcur && mcur.id });
  if (!mp) mp = new YT.Player('ymp', { width: '100%', height: '100%', videoId: m.id, playerVars: { autoplay: 1, start: m.off || 0, playsinline: 1, rel: 0, modestbranding: 1, controls: 0, fs: 0, iv_load_policy: 3 },
    events: { onReady: e => { e.target.setVolume(mvol); if (mmute) e.target.mute(); e.target.playVideo(); }, onStateChange: e => { if (e.data === 0) end(); $('mplay').style.display = (e.data === -1 || e.data === 5) ? 'block' : 'none'; }, onError: end } });
  else { try { mp.loadVideoById({ videoId: m.id, startSeconds: m.off || 0 }); mp.setVolume(mvol); } catch {} }
}
function plIcons() { const set = (id, k) => { const b = $(id); if (!b) return; const old = b.querySelector('.bic'); if (old) old.outerHTML = ic(k); else b.insertAdjacentHTML('afterbegin', ic(k)); b.classList.toggle('pic', icPicK(k)); };
  set('mmu', mmute ? 'pl_mute' : 'pl_vol'); set('mbig', 'pl_full'); set('mch', 'pl_next'); set('mst', 'pl_stop'); set('mfv', 'pl_fav'); }
plIcons(); $('mplay').innerHTML = `<span class="mpb">${I('p_play', '')}</span>`;
$('mmu').onclick = () => { mmute = !mmute; aud.muted = mmute; tvp.muted = mmute; try { mmute ? mp.mute() : mp.unMute(); } catch {} plIcons(); };
$('mst').onclick = () => S({ t: 'mediaStop' }); $('mbig').onclick = () => { const x = $('mf').classList.toggle('xl'); if (x) { clearTimeout(mfT); $('mf').classList.remove('mini'); } else mfWake(); };
// pleyer: xabarlar tepasida bir qatorli panel; 5 soniya tegilmasa burchakka yig'iladi (musiqa — dumaloq, video — kichik oyna, video ko'rinib turadi);
// yig'ilganiga bir marta tegilsa qayta ochiladi. YouTube oynasi DOM'da ko'chirilmaydi — faqat CSS (qayta yuklanmasin)
let mfT = 0, mfOpen = 0;
function mfWake() { const f = $('mf'); if (f.classList.contains('mini')) { f.classList.remove('mini'); mfOpen = Date.now(); } clearTimeout(mfT); mfT = setTimeout(() => { if (f.classList.contains('on') && !f.classList.contains('xl')) f.classList.add('mini'); }, 5000); }
$('mf').addEventListener('click', e => { const f = $('mf'); if (f.classList.contains('mini')) { e.stopPropagation(); e.preventDefault(); mfWake(); hap('light'); return; } if (Date.now() - mfOpen < 400) { e.stopPropagation(); e.preventDefault(); return; } mfWake(); }, true);
$('mf').addEventListener('pointerdown', () => { if (!$('mf').classList.contains('mini')) mfWake(); });
// boshqalar musiqani 1 daqiqadan keyin almashtira oladi; o'chirish — faqat qo'ygan odam
const mLeft = () => !mcur || mcur.by === me.id || staff() ? 0 : Math.max(0, 60 - Math.floor((Date.now() - mcur.t0) / 1000));
let mlt = 0; function mlockTick() { const l = mLeft(), c = $('mcd'); c.textContent = l; c.classList.toggle('on', l > 0); clearTimeout(mlt); if (l > 0) mlt = setTimeout(mlockTick, 1000); }
$('mplay').onclick = () => { if (mcur && mcur.kind === 'tgv') tvp.play().catch(() => {}); else if (mcur && mcur.kind === 'audio') aud.play().catch(() => {}); else try { mp.playVideo(); } catch {} $('mplay').style.display = 'none'; };
function updFav() { plIcons(); $('mfv').style.opacity = mcur && mfav.includes(mcur.id) ? 1 : .55; }
$('mfv').onclick = async () => { if (!mcur) return; const on = !mfav.includes(mcur.id); await api('mfav', { id: mcur.id, title: mcur.title, on }); mfav = on ? [...mfav, mcur.id] : mfav.filter(x => x !== mcur.id); updFav(); };
const mcost = kind => (gifts.find(g => g.kind === (kind === 'video' ? 'video' : 'music')) || { c: kind === 'video' ? 9 : 5 }).c;
// tanlash oynasi: video — Kanal · Olov · Sevimli · Tarix · Qidirish; musiqa — Kanal · Olov · Profil · Telefon · Qidiruv
const VTABS = [['ch', '📢', 'Kanal'], ['pop', '🔥', 'Olov'], ['fav', '⭐', 'Sevimli'], ['rec', '🕘', 'Tarix'], ['find', '🔍', 'Qidirish']];
const MTABS = [['ch', '📢', 'Kanal'], ['pop', '🔥', 'Olov'], ['prof', '👤', 'Profil'], ['ph', '📱', 'Telefon'], ['q', '🔍', 'Qidiruv']];
let pickT = { video: 'ch', music: 'ch' };
async function pickDlg(kind, sub) {
  kind = kind === 'video' ? 'video' : 'music'; showML.kind = kind; if (['tg', 'ph', 'yt'].includes(sub)) sub = sub === 'ph' ? 'ph' : '';   // eski chaqiruvlar
  const T = kind === 'video' ? VTABS : MTABS; sub = T.some(x => x[0] === sub) ? sub : pickT[kind]; pickT[kind] = sub;
  const cost2 = staff() ? 'bepul' : '❤ ' + mcost(kind); $('mf').classList.remove('xl');
  const tabs = `<div class="mtabs">${T.map(([k, e, t]) => `<button class="${k === sub ? 'on' : ''}" onclick="pickDlg('${kind}','${k}')"><i>${emoImg(e)}</i><span>${t}</span></button>`).join('')}</div>`;
  let body = '';
  if (kind === 'video') body = sub === 'find' ? `<div class="mfind"><input id="mq" placeholder="YouTube: nomi yoki havolasi" autocomplete="off" onkeydown="if(event.key==='Enter')mfind()"><button class="pill3 sbtn" onclick="mfind()">🔍</button></div><div id="mlst" class="ytg"></div>`
    : `<div id="mlst" class="ytg"><div class="mload" style="grid-column:span 2"><i></i></div></div>`;
  else if (sub === 'ph' && mbotName) body = `<div class="mbotc"><div class="mbi">${emoImg('📤')}</div><b>Telefoningizdagi musiqani botga yuboring</b>
    <p>@${esc(mbotName)} ga musiqa yuborsangiz — u kanalga joylanadi va shu yerda «📢 Kanal» bo'limida chiqadi.</p>
    <button class="ob pill3 gr" onclick="subOpen('https://t.me/${esc(mbotName)}')">📤 @${esc(mbotName)} ga yuborish</button>
    <button class="ob pill3 gy" onclick="pickDlg('music','ch')">📢 Kanaldagi musiqalar</button></div>`;
  else if (sub === 'ph') body = `<label class="ob pill3 gr upb">${I('upload')} Telefondan musiqa tanlash<input type="file" id="upf" accept="audio/*,.mp3,.m4a,.ogg,.wav,.flac,.aac,.opus"></label><div class="prg" id="upg"><i></i></div>
    <p style="text-align:center;color:var(--t2);font-size:11px;font-weight:700;margin:-4px 0 8px">mp3, m4a, ogg, wav, flac · 20 MB gacha</p><div id="upl"></div>`;
  else if (sub === 'q') body = `<div class="mfind"><input id="mchq" placeholder="Kanaldagi qo'shiq yoki ijrochi" autocomplete="off" oninput="mchFilter(this.value)"></div><div id="mchl"><div class="mload"><i></i></div></div>`;
  else body = `<div id="tgl"><div class="mload"><i></i></div></div>`;
  modal(`<p class="mt">${kind === 'video' ? '🎬 Video tanlang' : '🎵 Musiqa tanlang'} · ${cost2}</p>${tabs}${body}<div id="out"></div>`, 'mpick');
  if (kind === 'video') { if (sub !== 'find') { const r = await apiQ('mlist', { tab: sub }, () => pickDlg('video', sub)); if (r.ok) { mfav = r.fav || mfav; showML(r.list, kind, sub); } } else setTimeout(() => $('mq') && $('mq').focus(), 50); return; }
  if (sub === 'ph') { if (mbotName) return; upList(); $('upf').onchange = e => upload(e.target.files[0]); return; }
  if (sub === 'q') { const r = await apiQ('tracks', { src: 'ch' }); if (!$('mchl')) return; tgTracks.ch = r.list || []; mchFilter(''); setTimeout(() => $('mchq') && $('mchq').focus(), 50); return; }
  tgTracks(sub);
}
const trkRow = (t, n) => `<div class="trk" style="animation-delay:${n * .03}s" onclick="startTrack('${esc(t.id)}')"><span class="b3 or">${I('music', '')}</span><div><b>${esc(t.title)}</b><small>${esc(t.perf || '')}${t.dur ? ' · ' + Math.floor(t.dur / 60) + ':' + String(t.dur % 60).padStart(2, '0') : ''}</small></div><span class="b3 gr" style="width:30px;height:30px">${I('play', '')}</span></div>`;
async function tgTracks(sub = 'ch') {
  const el = $('tgl'); if (!el) return;
  if (sub === 'ch') {   // kanalga joylangan musiqalar (eskilari ham)
    const r = await apiQ('tracks', { src: 'ch' }, () => pickDlg('music', 'ch')); if (!$('tgl')) return; if (!r.ok) { el.innerHTML = ''; return out(r); } tgTracks.ch = r.list;
    el.innerHTML = `<div class="sec">${esc(r.ch)} kanali${r.list.length ? ' · ' + r.list.length : ''}${r.scan ? `<button class="pill3 gy sbtn mscan" onclick="chScan()">🔄 Eski postlar</button>` : ''}</div>
      ${r.list.length ? r.list.map(trkRow).join('') : `<p class="hintb">Hozircha bo'sh. Kanalga musiqa joylanganda shu yerda paydo bo'ladi.</p>`}`;
    return;
  }
  if (sub === 'pop') {   // eng ko'p qo'yilganlar
    const r = await apiQ('tracks', { src: 'pop' }, () => pickDlg('music', 'pop')); if (!$('tgl')) return;
    el.innerHTML = `<div class="sec">🔥 Eng ko'p qo'yilganlar</div>${(r.list || []).length ? r.list.map((t, n) => trkRow(t, n).replace('</small>', `${t.n ? ` · ▶ ${t.n}` : ''}</small>`)).join('') : `<p class="hintb">Hali hech narsa qo'yilmagan</p>`}`;
    return;
  }
  const r = await api('tracks', { src: 'tg' }); if (!$('tgl')) return; if (!r.ok) { el.innerHTML = ''; return out(r); }
  el.innerHTML = `<div class="sec">Telegram profilingizdagi musiqalar</div>${r.prof.length ? r.prof.map(trkRow).join('') : `<p class="hintb">${r.msg ? esc(r.msg) : "Profilingizda musiqa yo'q. Telegram → Profil → Musiqa qo'shish."}</p>`}
    <div class="sec">Botga yuborilganlar</div>${r.sent.length ? r.sent.map(trkRow).join('') : ''}<p class="hintb">📩 Istalgan musiqani ${r.bot ? '<b>@' + esc(r.bot) + '</b>' : 'botga'} yuboring — shu yerda saqlanadi.</p>`;
}
async function chScan() { const r = await api('panel', { action: 'chscan' }); out(r); }
function mchFilter(q) { q = q.trim().toLowerCase(); const l = (tgTracks.ch || []).filter(t => !q || (t.title + ' ' + (t.perf || '')).toLowerCase().includes(q)), el = $('mchl'); if (!el) return; el.innerHTML = l.length ? (q ? '' : `<div class="sec">Kanaldagi barcha musiqalar · ${l.length}</div>`) + l.slice(0, 200).map(trkRow).join('') : '<p class="hintb">Topilmadi</p>'; }
async function upList() { const r = await api('tracks', { src: 'up' }), el = $('upl'); if (el && r.ok) el.innerHTML = r.list.length ? `<div class="sec">Yuklanganlar</div>` + r.list.map(trkRow).join('') : ''; }
function upload(f) {
  if (!f) return; if (f.size > 20 * 1024 * 1024) return out({ ok: false, msg: 'Fayl 20 MB dan katta' });
  const x = new XMLHttpRequest(), g = $('upg'); g.style.display = 'block'; g.firstChild.style.width = '0';
  x.open('POST', '/api/upload'); x.setRequestHeader('x-init', initData); x.setRequestHeader('x-name', encodeURIComponent(f.name)); x.setRequestHeader('Content-Type', 'application/octet-stream');
  x.upload.onprogress = e => { if (e.lengthComputable) g.firstChild.style.width = Math.round(e.loaded / e.total * 100) + '%'; };
  x.onload = () => { g.style.display = 'none'; let r = {}; try { r = JSON.parse(x.responseText); } catch {} if (!r.ok) return out({ ok: false, msg: r.msg || 'Yuklash xatosi' }); out({ ok: true, msg: '✅ ' + r.track.title + ' yuklandi' }); upList(); };
  x.onerror = () => { g.style.display = 'none'; out({ ok: false, msg: 'Tarmoq xatosi' }); };
  x.send(f);
}
function startTrack(id) { if (!freeU() && (me.hearts || 0) < mcost('music')) return shop('Mrbon yetarli emas'); S({ t: 'media', kind: 'audio', id }); closeM(); trayOff(); }
async function mfind() { const q = $('mq').value.trim(); if (!q) return; const r = await api('mfind', { q }); if (!r.ok) return out(r); $('out').style.display = 'none'; showML(r.list, showML.kind); }
const mdur = d => d ? Math.floor(d / 60) + ':' + String(d % 60).padStart(2, '0') : '';
const VEMPTY = { ch: "Kanalga video joylanganda shu yerda paydo bo'ladi", pop: "Hali hech narsa qo'yilmagan", fav: "Videodagi ⭐ tugmasi bilan sevimlilarga qo'shing", rec: "Siz qo'ygan oxirgi 10 ta video shu yerda bo'ladi", find: "YouTube'dan qidiring yoki havolani yopishtiring" };
function showML(list, kind, sub) {
  ml = list; showML.kind = kind; const el = $('mlst'); if (!el) return;
  el.innerHTML = list.length ? list.map((x, i) => `<div class="ytc${x.tg ? ' tgc' : ''}" onclick="startM(${i})">${x.tg ? (x.th ? `<img loading="lazy" src="media/th/${esc(x.id)}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('i'),{className:'tgph'}))">` : '<i class="tgph"></i>') : `<img loading="lazy" src="https://i.ytimg.com/vi/${esc(x.id)}/mqdefault.jpg" alt="">`}${x.tg && x.dur ? `<span class="vdur">${mdur(x.dur)}</span>` : ''}<button class="fs" onclick="event.stopPropagation();favM(${i},this)">${mfav.includes(x.id) ? '★' : '☆'}</button><b>${esc(x.title)}</b></div>`).join('')
    : `<p class="hintb" style="grid-column:span 2">${VEMPTY[sub] || VEMPTY.find}</p>`;
}
function startM(i) { const x = ml[i], kind = showML.kind || 'music'; if (!freeU() && (me.hearts || 0) < mcost(kind)) return shop('Mrbon yetarli emas'); S({ t: 'media', kind: x.tg ? 'tgv' : kind, id: x.id, title: x.title }); closeM(); trayOff(); }
async function favM(i, el) { const x = ml[i], on = !mfav.includes(x.id); await api('mfav', { id: x.id, title: x.title, on }); mfav = on ? [...mfav, x.id] : mfav.filter(y => y !== x.id); el.textContent = on ? '★' : '☆'; }
$('mch').onclick = () => { const l = mLeft(); if (l) return toast(`🎵 Musiqani ${l} soniyadan keyin almashtirish mumkin`); pickDlg(mcur && (mcur.kind === 'video' || mcur.kind === 'tgv') ? 'video' : 'music'); }; $('fv').onclick = () => { const l = mLeft(); if (l) return toast(`🎵 ${l} soniyadan keyin almashtirish mumkin`); pickDlg('video'); }; $('fm').onclick = () => { const l = mLeft(); if (l) return toast(`🎵 ${l} soniyadan keyin almashtirish mumkin`); pickDlg('music'); };

// ---------- zarracha effektlari: yulduz, konfetti, sehrli uchqun — kod bilan chiziladi (rasm yuklanmaydi) ----------
const fxc = $('fx'), fx = fxc.getContext('2d'); let atl = null, spr = {}, parts = [], raf = 0;
function fxSize() { const d = devicePixelRatio || 1; fxc.width = innerWidth * d; fxc.height = innerHeight * d; fx.setTransform(d, 0, 0, d, 0, 0); } addEventListener('resize', fxSize); fxSize();
(() => { try {
  const c = document.createElement('canvas'); c.width = 260; c.height = 112; const g = c.getContext('2d');
  const star = (cx, cy, R, r, n = 5) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); };
  // oltin yulduz (67x67)
  let gr = g.createRadialGradient(33.5, 33.5, 2, 33.5, 33.5, 33); gr.addColorStop(0, '#fff7c2cc'); gr.addColorStop(1, '#ffd24a00'); g.fillStyle = gr; g.fillRect(0, 0, 67, 67);
  star(33.5, 35, 24, 10.5); gr = g.createLinearGradient(0, 10, 0, 60); gr.addColorStop(0, '#fff3a8'); gr.addColorStop(.55, '#ffc83d'); gr.addColorStop(1, '#f08f12'); g.fillStyle = gr; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#fffbe6'; g.stroke();
  spr.v_star = [0, 0, 67, 67];
  // konfetti (44x39) — 4 rang, egilgan lenta
  ['#ff4f8b', '#3ec1ff', '#ffd23f', '#5fe07a'].forEach((col, i) => { const x = 68 + i * 45, y = 0; g.save(); g.translate(x + 22, y + 19.5); g.rotate(-.35 + i * .25);
    g.fillStyle = col; g.beginPath(); g.moveTo(-17, -6); g.bezierCurveTo(-6, -14, 4, 2, 17, -6); g.lineTo(17, 5); g.bezierCurveTo(4, 13, -6, -3, -17, 5); g.closePath(); g.fill();
    g.fillStyle = '#ffffff55'; g.fillRect(-17, -6, 34, 3); g.restore(); spr['v_confetti' + (i + 1)] = [x, y, 44, 39]; });
  // sehrli uchqun (32x30) — 4 qirrali yulduzcha
  ['#ff7ad9', '#b78bff', '#ffe27a', '#ffffff'].forEach((col, i) => { const x = i * 33, y = 70, cx = x + 16, cy = y + 15; let rg = g.createRadialGradient(cx, cy, 0, cx, cy, 15); rg.addColorStop(0, col + 'cc'); rg.addColorStop(1, col + '00'); g.fillStyle = rg; g.fillRect(x, y, 32, 30);
    star(cx, cy, 14, 3.2, 4); g.fillStyle = col; g.fill(); g.beginPath(); g.arc(cx, cy, 2.6, 0, 7); g.fillStyle = '#fff'; g.fill(); spr['v_magic' + (i + 1)] = [x, y, 32, 30]; });
  atl = c;
} catch {} })();
const rnd = (a, b) => a + Math.random() * (b - a);
function emit(pref, x, y, n, o = {}) {
  if (!atl || parts.length > 220 || document.hidden) return; const k = Object.keys(spr).filter(q => q.startsWith('v_' + pref)); if (!k.length) return;
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(o.v0 || 1, o.v1 || 5); parts.push({ s: spr[k[Math.floor(Math.random() * k.length)]], x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), r: rnd(0, 6.28), vr: rnd(-.1, .1), l: 0, m: rnd(45, o.life || 85), sz: rnd(o.z0 || .28, o.z1 || .5), g: o.g === undefined ? .06 : o.g }); }
  if (!raf) raf = requestAnimationFrame(fxLoop);
}
function fxLoop() {
  fx.clearRect(0, 0, innerWidth, innerHeight); parts = parts.filter(p => p.l < p.m);
  for (const p of parts) { p.l++; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.r += p.vr; const a = Math.min(1, (p.m - p.l) / 20), [sx, sy, w, h] = p.s, z = p.sz; fx.save(); fx.globalAlpha = a; fx.translate(p.x, p.y); fx.rotate(p.r); fx.drawImage(atl, sx, sy, w, h, -w * z / 2, -h * z / 2, w * z, h * z); fx.restore(); }
  raf = parts.length ? requestAnimationFrame(fxLoop) : 0;
}
$('btl').onclick = () => { if (room && room.state === 'turn' && room.turn === me.id) { hap('medium'); S({ t: 'spin' }); } };
