/* Avatar ramkalari — nafis, zargarlik uslubidagi SVG (o'zimiz chizgan; har qanday o'lchamda tiniq).
   Avatar viewBox ichida 20..120 oralig'ida turadi; ramka uning atrofida. */
'use strict';
const AV = '2612053';   // rasmlar versiyasi — rasm almashtirilsa oshiriladi (Telegram keshini yangilaydi)
const GOLD = ['#fff1c4', '#c9a052', '#f6dea0', '#9c7a35', '#f3d48c'], SILV = ['#ffffff', '#9aa3ad', '#eef1f4', '#6f7884', '#dfe4ea'];
const FRD = {
  sevgi: { g: ['#ffd0dd', '#e83a6c', '#ff9cb8', '#b01e4c', '#ff7aa0'], edge: '#ffd0dd', cor: 'gem', cc: ['#ffe0ea', '#e83a6c'], top: 'heart', tc: ['#ff8aa8', '#c2185b'], glow: '#ff4d7988' },
  // ---- ligalar: har liga o'z ramkasi (ligaga chiqqanda ochiladi) ----
  lg0: { g: ['#eac48f', '#9a6532', '#c8925a', '#5e3614', '#b07a45'], w: 6, pat: 'grain', edge: '#3a230d', cor: 'dot', cc: ['#f0d2a2', '#5e3614'], top: 'leaf', tc: ['#a6d873', '#3f7a22'] },
  lg1: { g: ['#ececE6', '#8d8d86', '#c4c4bd', '#5e5e58', '#adada6'], w: 6, pat: 'marble', edge: '#3e3e3a', cor: 'tri', cc: ['#f2f2ec', '#5e5e58'], top: 'dome', tc: ['#dcdcd6', '#5e5e58'] },
  lg2: { g: ['#c9ced4', '#5e656d', '#9aa1a8', '#353a40', '#7d848b'], w: 6, pat: 'dots', edge: '#e2e6ea', cor: 'dot', cc: ['#eef1f4', '#2b3035'], top: 'spade', tc: ['#c9ced4', '#2b3035'] },
  lg3: { g: ['#ffffff', '#90a7be', '#e3edf6', '#5a7088', '#c5d4e2'], w: 5.5, pat: 'wave', edge: '#ffffff', cor: 'gem', cc: ['#f2f9ff', '#5a7088'], top: 'star', tc: ['#ffffff', '#5a7088'] },
  lg4: { g: ['#ffe1b8', '#c46a28', '#f3b27a', '#7f3a10', '#e08a3c'], w: 6, pat: 'pearls', edge: '#ffe1b8', cor: 'fil', cc: ['#ffd3a0', '#7f3a10'], top: 'crown', tc: ['#ffe1b8', '#9a4512'], glow: '#e0843a55' },
  lg5: { g: ['#ffffff', '#5fd3f3', '#d9c8ff', '#4a6cff', '#a8ecff'], w: 6, pat: 'stars', edge: '#ffffff', cor: 'gem', cc: ['#ffffff', '#4a6cff'], top: 'crown', tc: ['#e9fbff', '#4a6cff'], anim: 'twinkle', glow: '#7fe3ff99' },
  // 5–15-ligalar (Kumush … Ametist)
  lg6: { g: ['#ffffff', '#9aa3ad', '#eef1f4', '#5f6b78', '#d5dbe2'], w: 6, pat: 'wave', edge: '#ffffff', cor: 'gem', cc: ['#ffffff', '#5f6b78'], top: 'star', tc: ['#ffffff', '#5f6b78'], glow: '#dfe6ee66' },
  lg7: { g: GOLD, w: 6, pat: 'pearls', edge: '#fff6d6', cor: 'fil', cc: ['#fff1c4', '#9c7a35'], top: 'crown', tc: ['#fff1c4', '#9c7a35'], glow: '#f3d48c77' },
  lg8: { g: ['#ffffff', '#a9b8c8', '#eef3f8', '#6d7d90', '#d5e0ea'], w: 6, pat: 'stars', edge: '#ffffff', cor: 'gem', cc: ['#ffffff', '#6d7d90'], top: 'crown', tc: ['#ffffff', '#6d7d90'], glow: '#cfe0f077' },
  lg9: { g: ['#ffffff', '#bdbdbd', '#f2f2f2', '#7d7d7d', '#e0e0e0'], w: 6, pat: 'marble', edge: '#ffffff', cor: 'tri', cc: ['#ffffff', '#7d7d7d'], top: 'dome', tc: ['#f4f4f4', '#7d7d7d'] },
  lg10: { g: ['#ffe39a', '#d9822b', '#ffc35c', '#8a4a12', '#f0a040'], w: 6, pat: 'dots', edge: '#ffe9c2', cor: 'gem', cc: ['#ffd27a', '#7a3a06'], top: 'star', tc: ['#ffe39a', '#8a4a12'], glow: '#ffb34766' },
  lg11: { g: ['#fff4b8', '#e0a800', '#ffe066', '#9a6b00', '#f5c518'], w: 6, pat: 'wave', edge: '#fffbe0', cor: 'gem', cc: ['#fff6b0', '#9a6b00'], top: 'star', tc: ['#fff4b8', '#9a6b00'], glow: '#f5c51877' },
  lg12: { g: ['#ffffff', '#e8d8e8', '#fff6fb', '#b9a2b9', '#f3e6f0'], w: 6, pat: 'pearls', edge: '#ffffff', cor: 'pearl', cc: ['#ffffff', '#b9a2b9'], top: 'crown', tc: ['#ffffff', '#a58fa8'], glow: '#f3e6f088' },
  lg13: { g: ['#ffd0d6', '#d0102c', '#ff7088', '#7a0016', '#ff4060'], w: 6, pat: 'stars', edge: '#ffe0e6', cor: 'gem', cc: ['#ffb0bc', '#6a0010'], top: 'heart', tc: ['#ffd0d6', '#7a0016'], glow: '#ff305088' },
  lg14: { g: ['#d6e4ff', '#1e4fd8', '#7fa6ff', '#0b2a80', '#4a7aff'], w: 6, pat: 'stars', edge: '#e6efff', cor: 'gem', cc: ['#b8d0ff', '#0a2272'], top: 'crown', tc: ['#d6e4ff', '#0b2a80'], glow: '#3d6bff88' },
  lg15: { g: ['#d6ffe6', '#0f9d58', '#6fe3a2', '#05532c', '#2fcf7a'], w: 6, pat: 'wave', edge: '#e6fff0', cor: 'gem', cc: ['#b8f5d2', '#055a30'], top: 'leaf', tc: ['#d6ffe6', '#05532c'], glow: '#2fcf7a77' },
  lg16: { g: ['#f1dcff', '#8e3fd6', '#c99cf5', '#4d1580', '#b06ae8'], w: 6, pat: 'stars', edge: '#f6eaff', cor: 'gem', cc: ['#e8c8ff', '#4a1280'], top: 'crown', tc: ['#f1dcff', '#4d1580'], anim: 'twinkle', glow: '#b06ae888' },
  neon: { g: ['#ff4fd8', '#7a3cff', '#36e1ff', '#7a3cff', '#ff4fd8'], w: 4, edge: '#ffffff', cor: 'dot', cc: ['#ffffff', '#36e1ff'], top: 'bolt', tc: ['#ffffff', '#ff4fd8'], glow: '#ff4fd8', anim: 'pulse' },
  // ---- davlatlar: ingichka bayroq chiziqlari + medalyon ----
  uz: { bands: [['#0099b5', 2.6], ['#ce1126', .8], ['#ffffff', 2], ['#ce1126', .8], ['#1eb53a', 2.6]], edge: '#e3c27a', cor: 'gem', cc: GOLD, top: 'em', em: ['#0099b5', 'uz', '#fff'], glow: '#0099b555' },
  kz: { bands: [['#00afca', 3.6], ['#fec50c', 1.2], ['#00afca', 3]], edge: '#fec50c', cor: 'gem', cc: GOLD, top: 'em', em: ['#00afca', 'sun', '#fec50c'], glow: '#00afca55' },
  tj: { bands: [['#cc0000', 2.6], ['#ffffff', 2.6], ['#006600', 2.6]], edge: '#e3c27a', cor: 'gem', cc: GOLD, top: 'em', em: ['#ffffff', 'crown', '#e0a800'], glow: '#cc000044' },
  tm: { bands: [['#00843d', 3.2], ['#d22630', 1.6], ['#00843d', 3]], edge: '#e3c27a', cor: 'gem', cc: GOLD, top: 'em', em: ['#00843d', 'tm', '#fff'], glow: '#00843d55' },
  kg: { bands: [['#e8112d', 4.6], ['#ffef00', 1.2], ['#e8112d', 2]], edge: '#ffef00', cor: 'gem', cc: GOLD, top: 'em', em: ['#e8112d', 'sun', '#ffef00'], glow: '#e8112d55' },
  az: { bands: [['#00b5e2', 2.6], ['#ef3340', 2.6], ['#509e2f', 2.6]], edge: '#e3c27a', cor: 'gem', cc: GOLD, top: 'em', em: ['#ef3340', 'az', '#fff'], glow: '#00b5e255' },
  tr: { bands: [['#e30a17', 4.6], ['#ffffff', 1], ['#e30a17', 2.2]], edge: '#e3c27a', cor: 'gem', cc: GOLD, top: 'em', em: ['#e30a17', 'tr', '#fff'], glow: '#e30a1755' },
  ru: { bands: [['#ffffff', 2.6], ['#0039a6', 2.6], ['#d52b1e', 2.6]], edge: '#e3c27a', cor: 'gem', cc: GOLD, top: 'em', em: ['#0039a6', 'crown', '#e3c27a'], glow: '#0039a655' }
};
// mayda bezaklar (markaz 0,0; o'lchami ~ ±7)
const ORN = {
  gem: (g, c) => `<path d="M0-6.5 5 0 0 6.5-5 0Z" fill="${g}" stroke="${c}" stroke-width=".8"/><path d="M-5 0 0-6.5 5 0Z" fill="#fff" opacity=".45"/><path d="M0-2.6 2 0 0 2.6-2 0Z" fill="#fff" opacity=".7"/>`,
  dot: (g, c) => `<circle r="2.6" fill="${g}" stroke="${c}" stroke-width=".7"/>`,
  pearl: (g, c) => `<circle r="3.4" fill="${g}" stroke="${c}" stroke-width=".6"/><circle cx="-1.1" cy="-1.2" r="1.1" fill="#fff" opacity=".9"/>`,
  star: (g, c) => `<path d="M0-7C.6-2 2-.6 7 0 2 .6.6 2 0 7-.6 2-2 .6-7 0-2-.6-.6-2 0-7Z" fill="${g}" stroke="${c}" stroke-width=".5"/>`,
  leaf: (g, c) => `<path d="M-6 5C-6-2-1-6 6-6 6 1 1 5-6 5Z" fill="${g}" stroke="${c}" stroke-width=".8"/><path d="M-4.5 3.5 4.5-4.5" stroke="${c}" stroke-width=".7" fill="none"/>`,
  // filigran: burchakni quchoqlagan nafis jingalak chiziq
  fil: (g, c) => `<g fill="none" stroke="${g}" stroke-width="1.5" stroke-linecap="round"><path d="M-2.5 15C-2.5 5 5-2.5 15-2.5"/><path d="M15-2.5c4 0 6 2 6 4.5s-2.4 3.4-4 2.2"/><path d="M-2.5 15c0 4 2 6 4.5 6s3.4-2.4 2.2-4"/><path d="M3 11C3 7 7 3 11 3" stroke-width=".9" opacity=".8"/></g><path d="M-2.5-7.5 2.5-2.5-2.5 2.5-7.5-2.5Z" transform="translate(1.5 1.5)" fill="${g}" stroke="${c}" stroke-width=".6"/>`,
  crown: (g, c) => `<path d="M-10 5-11.5-5-5.2 0 0-8 5.2 0 11.5-5 10 5Z" fill="${g}" stroke="${c}" stroke-width=".9" stroke-linejoin="round"/><path d="M-10 5H10" stroke="${c}" stroke-width="1.4"/><circle cy="-8" r="1.6" fill="#ff4d79"/><circle cx="-11.5" cy="-5" r="1.3" fill="${g}"/><circle cx="11.5" cy="-5" r="1.3" fill="${g}"/><circle cy="1.6" r="1.6" fill="#7fd6ff"/>`,
  heart: (g, c) => `<path d="M0 6C-7 1.5-8.5-2.5-6-5.2-4-7.4-1.2-6.2 0-4 1.2-6.2 4-7.4 6-5.2 8.5-2.5 7 1.5 0 6Z" fill="${g}" stroke="${c}" stroke-width=".8"/><ellipse cx="-3" cy="-3" rx="1.6" ry="1" fill="#fff" opacity=".6"/>`,
  rose: (g, c) => `<circle r="5.6" fill="${g}" stroke="${c}" stroke-width=".8"/><path d="M0 0C2-1 2-3 0-3.6-2.6-4-3.6-1 -2 1.2 0 3 3.4 2 3.6-.6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".9"/>`,
  flower: (g, c) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(Math.cos((a - 90) * Math.PI / 180) * 3.3).toFixed(2)}" cy="${(Math.sin((a - 90) * Math.PI / 180) * 3.3).toFixed(2)}" r="2.9" fill="${g}" stroke="${c}" stroke-width=".6"/>`).join('') + `<circle r="1.9" fill="#fff3b0"/>`,
  snow: (g, c) => `<g stroke="${c}" stroke-width="1.3" stroke-linecap="round" fill="none">${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0-7V7M-2.2-4.8 0-3 2.2-4.8M-2.2 4.8 0 3 2.2 4.8"/>`).join('')}</g><circle r="1.6" fill="${g}"/>`,
  moon: (g, c) => `<path d="M2-7.5A7.5 7.5 0 1 0 2 7.5 5.8 5.8 0 1 1 2-7.5Z" fill="${g}" stroke="${c}" stroke-width=".7"/>`,
  sun: (g, c) => `<g stroke="${c}" stroke-width="1.1" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path transform="rotate(${a})" d="M0-5.4V-7.6"/>`).join('')}</g><circle r="4" fill="${g}" stroke="${c}" stroke-width=".7"/>`,
  flame: (g, c) => `<path d="M0 7.5C-5.5 7.5-7.2 3-4.8-1.6-4 1.2-2.2 1.5-1.8.7-2.6-3 0-6.4 2.3-8.3 1.9-4.9 4.5-3.8 6-1.1 7.5 1.9 5.6 7.5 0 7.5Z" fill="${g}" stroke="${c}" stroke-width=".8"/>`,
  bolt: (g, c) => `<path d="M2.2-8-4.4 1.5H0L-2.2 8 5.1-2.2H.7Z" fill="${g}" stroke="${c}" stroke-width=".7" stroke-linejoin="round"/>`,
  spade: (g, c) => `<path d="M0-7.5C-3-3.8-7.5-1.5-6.8 2.2-6 5.2-2.3 5.2-.8 3L-2.2 7.5H2.2L.8 3C2.3 5.2 6 5.2 6.8 2.2 7.5-1.5 3-3.8 0-7.5Z" fill="${g}" stroke="${c}" stroke-width=".6"/>`,
  tri: (g, c) => `<path d="M0-6.5 6 4.5H-6Z" fill="${g}" stroke="${c}" stroke-width=".8" stroke-linejoin="round"/>`,
  dome: (g, c) => `<path d="M-7 5V.8A7 7 0 0 1 7 .8V5Z" fill="${g}" stroke="${c}" stroke-width=".8"/><path d="M0-6.2V-9.6" stroke="${c}" stroke-width="1.1"/><path d="M1-11.8A2.1 2.1 0 1 0 1-9 1.6 1.6 0 1 1 1-11.8Z" fill="${g}"/><path d="M-7 5H7" stroke="${c}" stroke-width="1.3"/>`
};
const EMB = {
  uz: c => `<path d="M-1.2-5.2A5.2 5.2 0 1 0-1.2 5.2 4.2 4.2 0 1 1-1.2-5.2Z" fill="${c}"/>${[[2.4, -3.2], [4.3, -1], [4.3, 1.6], [2.4, 3.7], [1.3, .3]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="${c}"/>`).join('')}`,
  tm: c => `<path d="M-.8-5.2A5.2 5.2 0 1 0-.8 5.2 4.2 4.2 0 1 1-.8-5.2Z" fill="${c}"/>${[[2.4, -3.6], [4.4, -1.6], [4.8, .8], [3.6, 3.2], [1.6, 4.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="${c}"/>`).join('')}`,
  tr: c => `<path d="M-1.6-5.2A5.2 5.2 0 1 0-1.6 5.2 4.2 4.2 0 1 1-1.6-5.2Z" fill="${c}"/><path d="M3.7-1.9 4.3 0 6.3 0 4.7 1.2 5.3 3.1 3.7 1.9 2.1 3.1 2.6 1.2 1 0H3Z" fill="${c}"/>`,
  az: c => `<path d="M-2-5.2A5.2 5.2 0 1 0-2 5.2 4.2 4.2 0 1 1-2-5.2Z" fill="${c}"/><path d="M3.6-2.9 4.2-1.1 6-1.8 5.2 0 6 1.8 4.2 1.1 3.6 2.9 3-1.1 1.2 1.8 2 0 1.2-1.8 3-1.1Z" fill="${c}"/>`,
  sun: c => `<g stroke="${c}" stroke-width="1.1" stroke-linecap="round">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<path transform="rotate(${a})" d="M0-4.5V-6.4"/>`).join('')}</g><circle r="3.4" fill="${c}"/>`,
  crown: c => `<path d="M-5.6 3.2-6.4-3.2-2.8 0 0-4.8 2.8 0 6.4-3.2 5.6 3.2Z" fill="${c}"/>`
};
// Siz bergan rasm ramkalar: [kenglik, balandlik, teshik x0, y0, x1, y1, dumaloq]
const FRI = {"f_amethyst":[360,360,44,44,316,316,0],"f_angel":[360,360,44,44,316,316,0],"f_caramel":[360,360,44,44,316,316,0],"f_cinema":[360,360,44,44,316,316,0],"f_diamond":[360,360,44,44,316,316,0],"f_orient":[360,360,44,44,316,316,0],"f_egypt":[360,360,44,44,316,316,0],"f_emerald":[360,360,44,44,316,316,0],"f_jelly":[360,360,44,44,316,316,0],"f_gold":[360,360,44,44,316,316,0],"f_thorn":[360,360,44,44,316,316,0],"f_ice":[360,360,44,44,316,316,0],"xmas":[520,520,50,50,470,470,0],"lion":[420,420,36,31,354,357,0],"u01":[210,202,28,30,182,175,0],"u02":[208,208,31,33,179,177,0],"u03":[211,208,27,22,181,178,0],"u04":[205,224,22,38,181,192,0],"u05":[211,229,31,51,182,199,0],"u06":[204,226,30,51,176,201,0],"u07":[210,227,27,38,182,192,0],"u08":[208,207,28,28,179,178,0],"u09":[211,225,26,41,183,200,1],"u10":[205,206,28,31,174,176,0],"u11":[211,204,30,28,185,179,0],"u12":[209,202,21,21,186,185,0],"u13":[210,218,26,42,185,199,0],"u14":[208,226,29,38,181,191,0],"u15":[211,222,31,34,178,185,1],"u16":[205,216,29,31,174,175,0],"u17":[211,199,33,28,180,171,0],"u18":[209,224,32,42,176,185,0],"u19":[210,217,27,28,183,183,0],"u20":[208,228,25,44,184,198,0],"u21":[211,220,25,38,184,201,0],"u22":[205,229,26,49,176,194,0],"u23":[211,218,28,30,186,192,0],"u24":[206,229,30,37,178,197,0],"u25":[210,237,35,49,176,197,1],"u26":[208,222,30,31,183,192,0],"u27":[211,217,26,31,183,186,0],"u28":[205,224,22,30,182,187,0],"u29":[211,221,33,44,182,191,0],"u30":[207,231,27,45,181,202,0],"w1":[225,215,45,43,178,183,1],"w2":[234,236,67,61,169,170,1],"w3":[236,236,57,51,179,173,1],"w4":[395,420,34,76,361,359,0],"b1":[289,300,39,38,249,262,0],"b2":[295,300,49,50,246,251,0]};
// TOP va daraja ramkalari ham rasm ramkalardan
const FMAP = { t50: 'u09', t25: 'u13', t10: 'u30', t3: 'u15', t1: 'u25', kumush: 'u03', oltin: 'u01', platina: 'u08', qahrabo: 'u16', ametist: 'u21', topaz: 'u28', marvarid: 'u12', safir: 'u26', yoqut: 'u23', zumrad: 'u07', brilliant: 'u02' };
const FIMG = {};   // creator yuklagan ramka rasmlari: k -> { u: url, m: [W, H, x0, y0, x1, y1, dumaloq] }
const fimgKey = k => FIMG[k] ? k : FRI[FMAP[k] || k] ? (FMAP[k] || k) : '';
const fmeta = key => (FIMG[key] && FIMG[key].m) || FRI[key];
const fsrc = key => FIMG[key] ? FIMG[key].u : `img/frames/${key}.webp?v=${AV}`;
const frameOk = k => !!k && (!!fimgKey(k) || !!FRD[k]);
const frameRound = k => { const f = fmeta(fimgKey(k)); return !!(f && f[6]); };
// ism taxtachasi bor ramkalar: [x0, y0, x1, y1] (rasm piksellarida)
const FNP = { w2: [70, 185, 168, 208] };
function frameImg(k, cls = '', name = '') {
  const key = fimgKey(k), f = fmeta(key); if (!f) return '';
  const [W, H, x0, y0, x1, y1] = f, ins = .035, s = (1 - 2 * ins) / Math.max(x1 - x0, y1 - y0);
  const P = v => (v * 100).toFixed(2) + '%', box = `left:${P(.5 - (x0 + x1) / 2 * s)};top:${P(.5 - (y0 + y1) / 2 * s)};width:${P(W * s)};height:${P(H * s)}`;
  const np = FIMG[key] ? null : FNP[key];
  if (!np) return `<img class="frm fimg ${cls}" src="${fsrc(key)}" alt="" draggable="false" style="${box}">`;
  const nm = String(name || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return `<span class="frm fimg fnw ${cls}" style="${box}"><img src="img/frames/${key}.webp?v=${AV}" alt="" draggable="false"><b class="fnp" style="left:${P(np[0] / W)};top:${P(np[1] / H)};width:${P((np[2] - np[0]) / W)};height:${P((np[3] - np[1]) / H)}">${nm}</b></span>`;
}
const frameNamed = k => !FIMG[fimgKey(k)] && !!FNP[fimgKey(k)];
// ramka avatardan qancha chiqib turadi (avatar o'lchamiga nisbatan)
const frameExt = k => { const f = fmeta(fimgKey(k)); if (!f) return .2; const [W, H, x0, y0, x1, y1] = f, s = .93 / Math.max(x1 - x0, y1 - y0); return Math.max(x0 * s, (W - x1) * s, y0 * s, (H - y1) * s); };
let frN = 0;
function frameSvg(k, cls = '', name = '') {
  if (fimgKey(k)) return frameImg(k, cls, name);
  const d = FRD[k]; if (!d) return '';
  const id = 'fr' + (++frN) + k, V = 140, IN = 21;
  const lg = (gid, cols, ang) => `<linearGradient id="${gid}" x1="0" y1="0" x2="${ang ? 0 : 1}" y2="1">${cols.map((c, i) => `<stop offset="${(i / Math.max(1, cols.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const rr = (o, w, st, ex = '', kid = '') => `<rect x="${o}" y="${o}" width="${V - 2 * o}" height="${V - 2 * o}" rx="${Math.max(3, 32 - o).toFixed(1)}" fill="none" stroke="${st}" stroke-width="${w}" ${ex}${kid ? `>${kid}</rect>` : '/>'}`;
  const cc = d.cc.length > 2 ? d.cc : [d.cc[0], d.cc[1], d.cc[0]], tc = d.tc || d.cc;
  let defs = lg(id + 'o', cc) + lg(id + 't', tc.length > 2 ? tc : [tc[0], tc[1]]), b = '', T;
  if (d.bands) { T = d.bands.reduce((s, x) => s + x[1], 0); let o = IN - T; for (const [c, w] of d.bands) { b += rr(o + w / 2, w + .25, c); o += w; } }
  else {
    T = d.w || 5.5; const o = IN - T / 2; defs += lg(id + 'g', d.g); b += rr(o, T, `url(#${id}g)`);
    const TW = '<animate attributeName="opacity" values=".2;1;.2" dur="2.2s" repeatCount="indefinite"/>';
    const P = { dots: rr(o, 1.4, d.edge, 'stroke-dasharray="0 6" stroke-linecap="round" opacity=".9"'), stars: rr(o, 1.6, '#fff', 'stroke-dasharray="0 9" stroke-linecap="round"', d.anim === 'twinkle' ? TW : ''),
      candy: rr(o, T, '#ffffff', 'stroke-dasharray="3 4" opacity=".75"'), chain: rr(o, T * .55, '#5f6873', 'stroke-dasharray="6 2.5" opacity=".55"'),
      checker: rr(o, T * .5, '#fff', 'stroke-dasharray="3.5 3.5" opacity=".9"'), wave: rr(o, 1.3, '#ffffffcc', 'stroke-dasharray="2.5 4" stroke-linecap="round"'),
      marble: rr(o, .9, '#b9a57a', 'stroke-dasharray="14 5 3 9" opacity=".8"'), grain: rr(o, T * .32, '#5e3614', 'stroke-dasharray="12 3 5 4" opacity=".5"') + rr(o + T * .3, .6, '#3a230d', 'stroke-dasharray="20 6 8 5" opacity=".45"'), pearls: rr(o, T * .9, '#ffffff', 'stroke-dasharray="0 6.5" stroke-linecap="round"') };
    if (d.pat && P[d.pat]) b += P[d.pat];
  }
  // ikki qavat ingichka chiziq — zargarlik ko'rinishi
  b += rr(IN - T - 2, .8, d.edge, 'opacity=".75"') + rr(IN - T, .6, d.edge, 'opacity=".9"') + rr(IN, .9, d.edge, 'opacity=".95"');
  if (d.anim === 'shine') { defs += `<linearGradient id="${id}h" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="140" y2="140"><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><animateTransform attributeName="gradientTransform" type="translate" values="-150 -150;150 150" dur="3s" repeatCount="indefinite"/></linearGradient>`; b += rr(IN - T / 2, T + 1, `url(#${id}h)`); }
  if (d.anim === 'pulse') b += rr(IN - T / 2, T + 5, d.glow || d.edge, 'opacity=".3"', '<animate attributeName="opacity" values=".08;.45;.08" dur="1.8s" repeatCount="indefinite"/>');
  const oc = IN - T / 2, E = V - oc, M = V / 2;
  const put = (type, gid, cols, x, y, s = 1, rot = 0) => ORN[type] ? `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s})">${ORN[type](`url(#${gid})`, cols[1])}</g>` : '';
  if (d.cor === 'fil') { const q = IN - T - 2.5; [[q, q, 0], [V - q, q, 90], [V - q, V - q, 180], [q, V - q, 270]].forEach(([x, y, r]) => { b += put('fil', id + 'o', cc, x, y, 1, r); }); }
  else for (const [x, y] of [[oc, oc], [E, oc], [oc, E], [E, E]]) b += put(d.cor, id + 'o', cc, x, y, 1);
  if (d.top === 'em') { const [bg, sym, c] = d.em; b += `<g transform="translate(${M} ${oc - 1})"><circle r="8.6" fill="${bg}" stroke="${d.edge}" stroke-width="1.6"/><circle r="10.4" fill="none" stroke="${d.edge}" stroke-width=".6" opacity=".7"/>${EMB[sym] ? EMB[sym](c) : ''}</g>`; }
  else if (d.top) b += put(d.top, id + 't', tc, M, oc - (d.top === 'crown' ? 4 : 1), d.top === 'crown' ? 1 : 1.15);
  return `<svg class="frm ${cls}" viewBox="0 0 140 140" style="${d.glow ? `filter:drop-shadow(0 0 2.5px ${d.glow})` : ''}" aria-hidden="true"><defs>${defs}</defs>${b}</svg>`;
}
