/* Fasl mavzulari: oddiy, bahor, yoz, kuz, qish, yangi yil, qurbon hayiti.
   O'zimiz chizgan: tushayotgan zarrachalar (3D aylanib tushadi, canvas — yengil), tugmalar ustidagi qalpoqlar,
   menyular tepasidagi gulchambar, chat paneli chetidagi bezak va ekran burchaklari. O'yinga halaqit bermaydi:
   bosishlarni o'tkazib yuboradi, oyna (menyu) ochiq yoki ilova yashirin bo'lsa — to'xtaydi. */
'use strict';
(function () {
  const ROOT = document.documentElement, SEAS = ['none', 'spring', 'summer', 'autumn', 'winter', 'newyear', 'eid'];
  const LITE = () => ROOT.classList.contains('lite');
  const GREET = { spring: '🌸 Bahor keldi!', summer: '☀️ Yozgi kayfiyat!', autumn: '🍁 Oltin kuz', winter: '❄️ Qishki o\'yinlar', newyear: '🎄 Yangi yilingiz bilan!', eid: '🌙 Qurbon hayitingiz muborak!' };
  // ---------- sprite'lar (bir marta chiziladi) ----------
  const mk = (sz, f) => { const c = document.createElement('canvas'); c.width = c.height = sz; const x = c.getContext('2d'); x.translate(sz / 2, sz / 2); f(x, sz / 2); return c; };
  const dark = c => mk(c.width, (x, h) => { x.drawImage(c, -h, -h); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(40,10,0,.32)'; x.fillRect(-h, -h, 2 * h, 2 * h); });
  const rgr = (x, r, cols) => { const g = x.createRadialGradient(-r * .25, -r * .3, r * .05, 0, 0, r); cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); return g; };
  const petalPath = (x, r) => { x.beginPath(); x.moveTo(0, -r * .85); x.bezierCurveTo(r * .62, -r * .72, r * .62, r * .32, r * .1, r * .86); x.lineTo(0, r * .66); x.lineTo(-r * .1, r * .86); x.bezierCurveTo(-r * .62, r * .32, -r * .62, -r * .72, 0, -r * .85); x.closePath(); };
  const starPath = (x, R, rr, n = 5) => { x.beginPath(); for (let k = 0; k < n * 2; k++) { const a = -Math.PI / 2 + k * Math.PI / n, q = k % 2 ? rr : R; x[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); };
  const MAPLE = 'M0-20 3-11 8-14 7-6 15-8 11-1 17 2 9 5 10 12 3 8 1 16-1 16-3 8-10 12-9 5-17 2-11-1-15-8-7-6-8-14-3-11Z';
  const SP = {
    petal: r => mk(r * 2, (x) => { petalPath(x, r); x.fillStyle = rgr(x, r, ['#fff5f8', '#ffc2d6', '#f27aa6']); x.fill(); x.strokeStyle = '#ffffffaa'; x.lineWidth = r * .06; x.beginPath(); x.moveTo(0, -r * .5); x.lineTo(0, r * .5); x.stroke(); }),
    petalW: r => mk(r * 2, (x) => { petalPath(x, r); x.fillStyle = rgr(x, r, ['#ffffff', '#fff1f6', '#f7c6d8']); x.fill(); }),
    blossom: r => mk(r * 2, (x) => { for (let k = 0; k < 5; k++) { x.save(); x.rotate(k * Math.PI * 2 / 5); x.translate(0, -r * .45); x.scale(.55, .55); petalPath(x, r); x.fillStyle = rgr(x, r, ['#fff5f8', '#ffb6cf', '#ee6f9c']); x.fill(); x.restore(); } x.fillStyle = '#ffd54a'; x.beginPath(); x.arc(0, 0, r * .18, 0, 7); x.fill(); }),
    daisy: r => mk(r * 2, (x) => { for (let k = 0; k < 12; k++) { x.save(); x.rotate(k * Math.PI / 6); x.fillStyle = '#ffffff'; x.strokeStyle = '#ddd6c6'; x.lineWidth = 1; x.beginPath(); x.ellipse(0, -r * .5, r * .16, r * .42, 0, 0, 7); x.fill(); x.stroke(); x.restore(); } x.fillStyle = rgr(x, r * .3, ['#fff3a0', '#ffc21a', '#e08a00']); x.beginPath(); x.arc(0, 0, r * .28, 0, 7); x.fill(); }),
    leaf: r => mk(r * 2, (x) => { x.beginPath(); x.moveTo(0, -r * .9); x.bezierCurveTo(r * .7, -r * .4, r * .55, r * .55, 0, r * .9); x.bezierCurveTo(-r * .55, r * .55, -r * .7, -r * .4, 0, -r * .9); x.fillStyle = rgr(x, r, ['#c6f59a', '#6cc64a', '#2f7d22']); x.fill(); x.strokeStyle = '#e6ffc8aa'; x.lineWidth = r * .07; x.beginPath(); x.moveTo(0, -r * .7); x.lineTo(0, r * .8); x.stroke(); }),
    maple: (r, c) => mk(r * 2, (x) => { const p = new Path2D(MAPLE); x.scale(r / 19, r / 19); x.fillStyle = rgr(x, 19, c); x.fill(p); x.strokeStyle = '#7a2a08'; x.lineWidth = 1; x.stroke(p); x.globalAlpha = .45; x.beginPath(); x.moveTo(0, 14); x.lineTo(0, -14); x.moveTo(0, 2); x.lineTo(9, -6); x.moveTo(0, 2); x.lineTo(-9, -6); x.stroke(); }),
    flake: r => mk(r * 2, (x) => { x.strokeStyle = '#ffffff'; x.lineCap = 'round'; x.shadowColor = '#bfe3ff'; x.shadowBlur = r * .25; x.lineWidth = Math.max(1.2, r * .1); for (let k = 0; k < 6; k++) { x.save(); x.rotate(k * Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r * .82); for (const t of [.38, .62]) { x.moveTo(0, -r * t); x.lineTo(r * .2, -r * (t + .18)); x.moveTo(0, -r * t); x.lineTo(-r * .2, -r * (t + .18)); } x.stroke(); x.restore(); } }),
    dot: r => mk(r * 2, (x) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#ffffffcc'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); }),
    star: (r, c) => mk(r * 2, (x) => { starPath(x, r * .9, r * .38); const g = x.createLinearGradient(-r, -r, r, r); g.addColorStop(0, c[0]); g.addColorStop(.5, c[1]); g.addColorStop(1, c[2]); x.fillStyle = g; x.shadowColor = c[1]; x.shadowBlur = r * .35; x.fill(); }),
    spark: (r, c) => mk(r * 2, (x) => { x.fillStyle = c; x.shadowColor = c; x.shadowBlur = r * .5; starPath(x, r * .85, r * .16, 4); x.fill(); }),
    cres: r => mk(r * 2, (x) => { x.beginPath(); x.arc(0, 0, r * .8, 0, Math.PI * 2); x.arc(r * .32, -r * .12, r * .66, 0, Math.PI * 2, true); const g = x.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fff3b0'); g.addColorStop(.5, '#f3c23c'); g.addColorStop(1, '#b97f0c'); x.fillStyle = g; x.shadowColor = '#ffcf4a'; x.shadowBlur = r * .3; x.fill('evenodd'); }),
    conf: (r, c) => mk(r * 2, (x) => { x.fillStyle = c; x.fillRect(-r * .35, -r * .75, r * .7, r * 1.5); x.fillStyle = '#ffffff55'; x.fillRect(-r * .35, -r * .75, r * .25, r * 1.5); })
  };
  // turi: [sprite, og'irlik, aylanish turi (f — 3D varaqlanadi, s — faqat aylanadi, n — yo'q), o'lcham k]
  const CFG = {
    spring: { n: 26, v: [26, 54], sz: [13, 24], sway: 34, it: [['petal', 6, 'f', 1], ['petalW', 2, 'f', .9], ['blossom', 2, 'f', 1.25], ['leaf', 1, 'f', .9]] },
    summer: { n: 20, v: [24, 48], sz: [14, 24], sway: 30, it: [['daisy', 3, 'f', 1.2], ['leaf', 3, 'f', 1], ['petalW', 2, 'f', .8], ['sparkY', 2, 's', .7]] },
    autumn: { n: 22, v: [34, 66], sz: [18, 30], sway: 44, it: [['m1', 2, 'f', 1], ['m2', 2, 'f', 1], ['m3', 2, 'f', 1], ['leafB', 1, 'f', .8]] },
    winter: { n: 46, v: [20, 50], sz: [5, 16], sway: 22, it: [['flake', 3, 's', 1.5], ['dot', 6, 'n', .8]] },
    newyear: { n: 42, v: [22, 50], sz: [6, 16], sway: 22, it: [['flake', 3, 's', 1.5], ['dot', 4, 'n', .8], ['starG', 2, 'f', 1.3], ['confR', 1, 'f', .9], ['confG', 1, 'f', .9], ['confB', 1, 'f', .9]] },
    eid: { n: 22, v: [14, 32], sz: [9, 18], sway: 18, it: [['starG', 3, 'f', 1.1], ['cres', 2, 'f', 1.4], ['sparkG', 3, 's', .8], ['sparkW', 2, 's', .6]] }
  };
  const SC = {}; // keshlangan sprite'lar (64px asosida)
  function sprite(k) {
    if (SC[k]) return SC[k]; const R = 32, M = {
      m1: () => SP.maple(R, ['#ffd08a', '#ff9a2e', '#d4520c']), m2: () => SP.maple(R, ['#ffb08a', '#e8452a', '#9e1a0c']), m3: () => SP.maple(R, ['#fff09a', '#f3c21a', '#c98a00']),
      leafB: () => SP.maple(R, ['#e8c08a', '#b07a45', '#6e4520']), starG: () => SP.star(R, ['#fff6c8', '#ffcf3a', '#c98a06']), sparkY: () => SP.spark(R, '#fff3a6'),
      sparkG: () => SP.spark(R, '#ffd54a'), sparkW: () => SP.spark(R, '#ffffff'), confR: () => SP.conf(R, '#ff4d6d'), confG: () => SP.conf(R, '#3ddc84'), confB: () => SP.conf(R, '#4da3ff')
    };
    const c = M[k] ? M[k]() : SP[k](R); return (SC[k] = { c });
  }
  // ---------- zarrachalar: CSS animatsiya (GPU/kompozitorda — asosiy oqimga yuk deyarli yo'q) ----------
  // har zarracha: tushish + chayqalish (.sp) > 3D ag'darilish yoki aylanish (.tb)
  const URL_ = {}; const url = k => URL_[k] || (URL_[k] = sprite(k).c.toDataURL('image/png'));
  let lay = null, host = null, cur = 'none', built = '';
  const R = (a, b) => a + Math.random() * (b - a);
  function pick(cfg) { const tot = cfg.it.reduce((a, x) => a + x[1], 0); let r = Math.random() * tot; for (const x of cfg.it) { if ((r -= x[1]) <= 0) return x; } return cfg.it[0]; }
  function build() {
    const cfg = CFG[cur]; if (!cfg || !lay) return; const H = Math.max(300, (host && host.clientHeight) || innerHeight), n = Math.round(cfg.n * (LITE() ? .45 : ROOT.classList.contains('mid') ? .75 : 1));
    lay.style.setProperty('--H', H + 'px'); let h = '';
    for (let i = 0; i < n; i++) {
      const t = pick(cfg), z = R(.45, 1.2), sz = (cfg.sz[0] + Math.random() * (cfg.sz[1] - cfg.sz[0])) * t[3] * z, d = (H + 80) / (R(cfg.v[0], cfg.v[1]) * (.55 + z * .6));
      const sw = cfg.sway * R(.4, 1.2), td = t[2] === 'f' ? R(2.4, 5.5) : t[2] === 's' ? R(6, 14) : 0;
      h += `<i class="sp" style="left:${R(-3, 100).toFixed(1)}%;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;opacity:${(.5 + z * .42).toFixed(2)};--sw:${(sw * (Math.random() < .5 ? -1 : 1)).toFixed(0)}px;animation-duration:${d.toFixed(1)}s;animation-delay:${(-Math.random() * d).toFixed(1)}s">`
        + `<i class="tb ${t[2]}${/^spark/.test(t[0]) ? ' tw' : ''}" style="background-image:url(${url(t[0])});--ax:${R(-1, 1).toFixed(2)};--ay:${R(.3, 1).toFixed(2)};animation-duration:${td.toFixed(1)}s${t[2] === 's' && Math.random() < .5 ? ';animation-direction:reverse' : ''}"></i></i>`;
    }
    lay.innerHTML = h; built = cur;
  }
  function mount() {
    const lg = document.getElementById('login'), gm = document.getElementById('game'), dv = document.getElementById('dmv');
    const h = dv && dv.classList.contains('on') ? dv : lg && lg.classList.contains('on') ? lg : gm && gm.classList.contains('on') ? document.getElementById('tw') : null;
    if (!lay || !h) { host = h; return; } if (h === host && lay.parentNode === h) return;
    const oh = host && host.clientHeight; host = h; host.insertBefore(lay, host.firstChild); if (Math.abs((host.clientHeight || 0) - (oh || 0)) > 60) build();
  }
  function start() {
    if (!CFG[cur]) { stop(); return; }
    if (!lay) { lay = document.createElement('div'); lay.id = 'ssn'; lay.setAttribute('aria-hidden', 'true'); }
    mount(); if (built !== cur || !lay.firstChild) build();
  }
  function stop() { built = ''; if (lay) { lay.innerHTML = ''; if (lay.parentNode) lay.parentNode.removeChild(lay); } }
  // oyna (menyu) ochiq yoki ilova yashirin — animatsiya to'xtaydi (batareya va tezlik uchun)
  function pz() { if (!lay) return; const md = document.getElementById('md'); lay.classList.toggle('pz', document.hidden || !!(md && md.classList.contains('on') && host && host.id === 'tw')); }
  // ---------- bezaklar (tugma qalpoqlari, gulchambar, burchaklar) ----------
  const ADD = (el, cls) => { if (el && !el.querySelector(':scope > .' + cls.split(' ')[0])) el.insertAdjacentHTML('beforeend', `<i class="${cls}" aria-hidden="true"></i>`); };
  function decorate() {
    document.querySelectorAll('#hd .cb, #hrt').forEach(b => ADD(b, 'sdec'));
    ADD(document.getElementById('mw'), 'smod'); ADD(document.getElementById('mf'), 'smod'); ADD(document.getElementById('cp'), 'sedge');   // oyna va keng video ustida yupqa bezak
    for (const id of ['tw', 'login']) ADD(document.getElementById(id), 'sfrost');   // qish: oyna chetidagi qirov
    const sub = document.querySelector('#login .lg-sub'); if (sub && !document.getElementById('sgreet')) sub.insertAdjacentHTML('afterend', '<div id="sgreet"></div>');
    const g = document.getElementById('sgreet'); if (g) { g.textContent = GREET[cur] || ''; g.classList.toggle('on', !!GREET[cur]); }
  }
  // creator o'z fonini yuklagan bo'lsa — o'sha (4K yoki boshqa)
  let custom = {};
  function bgApply() { const u = custom[cur]; if (u) ROOT.style.setProperty('--sbg', `url(${u})`); else ROOT.style.removeProperty('--sbg'); }
  function set(s, cbg) {
    if (cbg && typeof cbg === 'object') custom = cbg;
    s = SEAS.includes(s) ? s : 'none'; const same = s === cur && (s === 'none' || built === s); cur = s; ROOT.dataset.season = s; bgApply();
    try { localStorage.setItem('season', s); } catch (e) {}
    decorate(); if (!same) { if (s === 'none') stop(); else start(); }
    if (typeof window.hdr === 'function') try { window.hdr(); } catch (e) {}   // stol: «avto» foni faslga almashadi
  }
  // ekran almashganda zarrachalar qatlami ko'chadi
  const mo = new MutationObserver(() => { if (built) mount(); pz(); });
  function watch() { for (const id of ['login', 'game', 'md', 'dmv']) { const e = document.getElementById(id); if (e) mo.observe(e, { attributes: true, attributeFilter: ['class'] }); } }
  let rT = 0; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (built && host && lay) lay.style.setProperty('--H', host.clientHeight + 'px'); }, 200); });
  document.addEventListener('visibilitychange', pz);
  window.Season = { set, get: () => cur, list: SEAS, decorate };
  const boot = () => { watch(); let s0 = 'none'; try { s0 = localStorage.getItem('season') || 'none'; } catch (e) {} set(s0); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
