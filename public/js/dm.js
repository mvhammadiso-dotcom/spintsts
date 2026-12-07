/* Shaxsiy xabarlar (bot ichida) — suhbatlar, reply, tahrirlash, reaksiya, rasm, ovozli xabar, qidiruv, blok */
'use strict';
let dmPeer = null, dmP = null, dmMsgs = [], dmSeen = 0, dmReply = null, dmEditId = null, dmUnread = 0, dmBack = 'game', dmBlk = false, dmBlkMe = false, dmReacts = ['❤️', '😂', '😮', '😢', '👍', '🔥', '😍', '👎'];
LN.pen = 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4';
P.search = 'M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z';
$('msf').innerHTML = I('search', ''); $('dmmic').innerHTML = I('mic', ''); $('dms2').innerHTML = I('send', ''); LN.clip = 'M20 11.6l-8 8a5.1 5.1 0 0 1-7.2-7.2l8.3-8.3a3.4 3.4 0 0 1 4.8 4.8l-8.2 8.2a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6'; $('dmfl').insertAdjacentHTML('afterbegin', I('clip', ''));
const hhmm = t => { const d = new Date(t), n = new Date(); const s = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); return d.toDateString() === n.toDateString() ? s : d.getDate() + '.' + String(d.getMonth() + 1).padStart(2, '0') + ' ' + s; };
const TRs = s => (window.I18N_TR ? I18N_TR(s) : s);   // tanlangan tilga (rus/ingliz) tarjima
const hmT = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const TK1 = '<svg viewBox="0 0 18 12"><path d="M3.6 6.6l3 2.9 7-7.6"/></svg>', TK2 = '<svg viewBox="0 0 18 12"><path d="M1.4 6.6l3 2.9 7-7.6M7.5 9.4l7-7.6"/></svg>';
const dayKey = t => new Date(t).toDateString();
function dayLbl(t) {
  const d = new Date(t), n = new Date(), y = new Date(); y.setDate(n.getDate() - 1);
  if (d.toDateString() === n.toDateString()) return 'Bugun'; if (d.toDateString() === y.toDateString()) return 'Kecha';
  try { return d.toLocaleDateString(document.documentElement.lang || 'uz', d.getFullYear() === n.getFullYear() ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return d.getDate() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear(); }
}
const dayHtml = t => `<div class="dmd" data-d="${dayKey(t)}"><span>${dayLbl(t)}</span></div>`;
// bir xil yuboruvchining ketma-ket xabarlari — bir guruh; guruhning oxirgi pufagida dumcha
let dmAtB = true;
const dmStick = () => { const e = $('dmm'); if (dmAtB && $('dmv').classList.contains('on')) e.scrollTop = e.scrollHeight; };
function dmImgL() { dmStick(); }
$('dmm').addEventListener('scroll', () => { const e = $('dmm'); dmAtB = e.scrollHeight - e.scrollTop - e.clientHeight < 80; }, { passive: true });
addEventListener('resize', dmStick); if (window.visualViewport) visualViewport.addEventListener('resize', dmStick);
$('dmi').addEventListener('focus', () => { const e = $('dmm'); if (e.scrollHeight - e.scrollTop - e.clientHeight < 240) dmAtB = true; for (const t of [60, 250, 500]) setTimeout(dmStick, t); });
function dmTails() {
  const els = $('dmm').children; let prev = null;
  for (let i = 0; i < els.length; i++) {
    const e = els[i]; if (!e.classList.contains('dmw')) { if (prev) prev.classList.add('tl'); prev = null; continue; }
    const same = !!prev && prev.dataset.f === e.dataset.f; e.classList.toggle('gf', !same); if (prev) prev.classList.toggle('tl', !same); prev = e;
  }
  if (prev) prev.classList.add('tl');
}
const fmtDur = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function dmBadge() { const d = $('mdot'); if (d) { d.textContent = dmUnread > 99 ? '99+' : dmUnread; d.classList.toggle('on', dmUnread > 0); } }

// ---------- suhbatlar ro'yxati ----------
async function openMsgs(from) {
  if (from) dmBack = from; show('msgs'); $('msb').style.visibility = inGame ? 'visible' : 'hidden'; $('mss').value = ''; $('msq').classList.remove('on'); dmPeer = null;
  const r = await api('dml'); if (!r.ok) return toast(r.msg || 'Xato'); dmUnread = r.unread; dmBadge(); renderList(r.list); if (typeof promoTop === 'function') promoTop();
}
function rowHtml(c) {
  const p = c.peer, mine = c.last.f === me.id;
  return `<div class="dmr" onclick="openDM('${esc(p.id)}','msgs')"><div class="dav">${av(p)}${p.online ? '<i class="onl"></i>' : ''}</div>
    <div class="dmi"><div class="dn">${gIc(p.gender)}<b>${esc(p.name)}</b>${c.blk ? ' 🚫' : ''}<span>${hhmm(c.last.at)}</span></div>
    <div class="dl">${mine ? '<i>Siz:</i> ' : ''}${emoHtml(esc(c.last.t || ''))}${c.unread ? `<em>${c.unread}</em>` : ''}</div></div></div>`;
}
function renderList(list) {
  $('dml').innerHTML = list.length ? list.map(rowHtml).join('') : `<div class="dme"><div style="font-size:52px">${emoImg('💬', 'em')}</div><b>Hali xabarlar yo'q</b><p>O'yinda o'yinchi profiliga kiring va ✉ tugmasini bosing — suhbat shu yerda saqlanadi.</p></div>`;
}
let msT = 0;
$('msf').onclick = () => { const q = $('msq'); q.classList.toggle('on'); if (q.classList.contains('on')) $('mss').focus(); else { $('mss').value = ''; openMsgs(); } };
$('mss').oninput = () => { clearTimeout(msT); msT = setTimeout(async () => {
  const q = $('mss').value.trim(); if (q.length < 2) return openMsgs(); const r = await api('dms', { q }); if (!r.ok) return;
  $('dml').innerHTML = (r.people.length ? `<div class="sec" style="padding:0 12px">Odamlar</div>` + r.people.map(p => rowHtml({ peer: p, last: { t: p.online ? '🟢 onlayn' : '', at: Date.now() }, unread: 0 })).join('') : '')
    + (r.msgs.length ? `<div class="sec" style="padding:0 12px">Xabarlar</div>` + r.msgs.map(x => rowHtml({ peer: x.peer, last: { t: x.t, f: x.f, at: x.at }, unread: 0 })).join('') : '')
    || `<div class="dme"><b>Hech narsa topilmadi</b></div>`;
}, 300); };
$('msb').onclick = () => { show('game'); };
$('msp').onclick = () => startPlay();
function startPlay() { show('game'); if (!inGame) { inGame = true; if (ws && ws.readyState === 1) S({ t: 'play' }); else connect(); } }
function goTable(id) { closeM(); show('game'); inGame = true; if (ws && ws.readyState === 1) S({ t: 'switch', room: id }); }

// ---------- suhbat oynasi ----------
async function openDM(peer, from) {
  peer = String(peer); if (peer === me.id) return; dmBack = from || (document.querySelector('#msgs.on') ? 'msgs' : 'game');
  closeM(); trayOff && trayOff(); $('dmn').classList.remove('on'); dmPeer = peer; dmReply = dmEditId = null; dmBar(); show('dmv'); $('dmm').innerHTML = '<div class="mload"><i></i></div>';
  const r = await api('dmh', { peer }); if (!r.ok) { toast(r.msg || 'Xato'); return dmClose(); }
  dmP = r.peer; dmMsgs = r.msgs; dmSeen = r.seen; dmBlk = r.blk; dmBlkMe = r.blkMe; if (r.reacts) dmReacts = r.reacts;
  dmHead(); dmRender(true); dmLock();
  const before = dmUnread; api('dml').then(x => { if (x.ok) { dmUnread = x.unread; dmBadge(); } }); void before;
}
function dmClose() { dmDropClose(); dmPeer = null; stopRec(true); if (dmBack === 'msgs') openMsgs(); else show(inGame ? 'game' : 'msgs'); }
$('dmb').onclick = dmClose;
function dmHead() {
  const p = dmP, st = p.online ? (p.room ? `${p.room}-stolda o'ynayapti` : 'onlayn') : 'yaqinda tarmoqda edi';
  $('dmh').innerHTML = `<div class="dav">${av(p)}</div><div class="dhn"><b>${esc(p.name)}${p.age ? ', ' + p.age : ''}</b><small class="${p.online ? 'on' : ''}">${st}</small></div>`;
}
// sarlavha: rasm/ism bosilsa — profil kartasi; ⋮ — suvdek kengayib ochiladigan menyu
$('dmh').onclick = () => { if (dmP) { hap('light'); profile(dmP); } };
$('dmk').onclick = e => { e.stopPropagation(); hap('light'); dmDrop(); };
function dmDrop() {
  if ($('dmdrop')) return dmDropClose();
  const p = dmP; if (!p) return;
  const canInv = !!(inGame && room), inRoom = !!(p.online && p.room), here = inRoom && room && room.id === p.room;
  const d = document.createElement('div'); d.id = 'dmdrop';
  d.innerHTML = `<button class="${canInv ? '' : 'off'}" onclick="dmDo('inv')"><span class="di bl">📨</span><div><b>O'z stolimga chaqirish</b><small>${canInv ? (room.name ? `${esc(room.name)}ga taklif` : `${room.id}-stolga taklif`) : "Avval o'yinga kiring"}</small></div></button>
    <button class="${inRoom && !here ? '' : 'off'}" onclick="dmDo('go')"><span class="di gr">🍾</span><div><b>Uning stoliga kirish</b><small>${here ? 'Siz shu stoldasiz' : inRoom ? `${p.room}-stol` : "Hozir o'yinda emas"}</small></div></button>
    <button class="dng" onclick="dmDo('blk')"><span class="di rd">${dmBlk ? '✅' : '🚫'}</span><div><b>${dmBlk ? 'Blokdan chiqarish' : 'Bloklash'}</b><small>Faqat chat uchun</small></div></button>`;
  $('dmv').appendChild(d); $('dmk').classList.add('on');
  setTimeout(() => document.addEventListener('pointerdown', dmDropOut, true), 0);
}
function dmDropOut(e) { if (!e.target.closest('#dmdrop') && !e.target.closest('#dmk')) dmDropClose(); }
function dmDropClose() { document.removeEventListener('pointerdown', dmDropOut, true); $('dmk').classList.remove('on'); const d = $('dmdrop'); if (!d) return; d.id = ''; d.classList.add('out'); setTimeout(() => d.remove(), 260); }
async function dmDo(a) {
  const p = dmP; if (!p) return dmDropClose();
  if (a === 'inv') { if (!(inGame && room)) return toast("Avval o'yinga kiring"); S({ t: 'dm', to: p.id, inv: room.id }); toast('📨 Taklif yuborildi'); }
  else if (a === 'go') { if (!(p.online && p.room)) return toast("Hozir o'yinda emas"); if (room && room.id === p.room) return toast('Siz shu stoldasiz'); dmDropClose(); return goTable(p.room); }
  else { const r = await api('dmb', { peer: dmPeer, on: dmBlk ? 0 : 1 }); toast(r.msg || (r.ok ? 'OK' : 'Xato')); if (r.ok) { dmBlk = !dmBlk; me.blk = r.blk; dmLock(); } }
  dmDropClose();
}
function peerMenu() {
  const p = dmP; if (!p) return;
  modal(`<div class="lr" style="margin-bottom:6px">${av(p)}<div class="n">${gIc(p.gender)}${esc(p.name)}${p.age ? ', ' + p.age : ''}<div style="font-size:11px;color:var(--t2);font-weight:600">${p.online ? (p.room ? `🍾 ${p.room}-stolda` : '🟢 onlayn') : 'oflayn'}</div></div></div>
  ${p.online && p.room && (!room || room.id !== p.room) ? `<button class="ob pill3 gr" onclick="goTable(${p.room})">🍾 Uning stoliga o'tish (o'yinga kirish)</button>` : ''}
  ${inGame && room ? `<button class="ob pill3 bl" onclick="S({t:'dm',to:'${esc(p.id)}',inv:${room.id}});closeM();toast('📨 Taklif yuborildi')">📨 Stolimga (${room.id}) taklif qilish</button>` : ''}
  ${!inGame ? `<button class="ob pill3" onclick="closeM();startPlay()">🍾 O'yinni boshlash</button>` : ''}
  <button class="ob pill3 ${dmBlk ? 'gr' : 'rd'}" onclick="dmBlock(${dmBlk ? 0 : 1})">${dmBlk ? '✅ Blokdan chiqarish' : '🚫 Bloklash (faqat siz uchun)'}</button><div id="out"></div>`);
}
async function dmBlock(on) { const r = await api('dmb', { peer: dmPeer, on }); out(r); if (r.ok) { dmBlk = !!on; me.blk = r.blk; dmLock(); setTimeout(closeM, 900); } }
function dmLock() { const l = dmBlk || dmBlkMe; $('dmx').classList.toggle('off', l); $('dmlk').textContent = dmBlk ? "🚫 Siz bu foydalanuvchini bloklagansiz" : dmBlkMe ? "Bu foydalanuvchiga xabar yuborib bo'lmaydi" : ''; }
const reactsHtml = m => { if (!m.rc) return ''; const c = {}; for (const [u, e] of Object.entries(m.rc)) { c[e] = c[e] || { n: 0, me: false }; c[e].n++; if (u === me.id) c[e].me = true; }
  return `<div class="rcs">${Object.entries(c).map(([e, x]) => `<button class="${x.me ? 'me' : ''}" onclick="event.stopPropagation();dmReact('${m.id}','${e}')">${emoImg(e)}${x.n > 1 ? x.n : ''}</button>`).join('')}</div>`; };
function bub(m) {
  const mine = m.f === me.id, onlyImg = m.img && !m.t && !m.rp && !m.inv;
  const meta = `<span class="mt2">${m.e ? 'tahrirlangan ' : ''}${hmT(m.at)}${mine ? `<span class="tk${m.at <= dmSeen ? ' rd' : ''}">${m.at <= dmSeen ? TK2 : TK1}</span>` : ''}</span>`;
  return `<div class="dmw ${mine ? 'mine' : ''}" data-id="${m.id}" data-f="${mine ? 1 : 0}"><div class="dmbb${onlyImg ? ' im' : ''}${m.v ? ' vo' : ''}" onclick="msgAct('${m.id}')">
    ${m.rp ? `<div class="rq" onclick="event.stopPropagation();jumpTo('${m.rp.id}')"><b>${m.rp.f === me.id ? TRs('Siz') : esc(dmP ? dmP.name : '')}</b>${emoHtml(esc(m.rp.t))}</div>` : ''}
    ${m.img ? `<img class="dimg" src="${esc(m.img)}" alt="" onload="dmImgL()" onerror="this.outerHTML='<div class=&quot;dimg bad&quot;>🖼 Rasm mavjud emas</div>'" onclick="event.stopPropagation();viewImg('${esc(m.img)}')">` : ''}
    ${m.v ? `<div class="vc" data-src="${esc(m.v)}" data-d="${m.d || 0}" onclick="event.stopPropagation();playVoice(this)"><span class="b3 vpl">${I('play', '')}</span><div class="vbar"><i></i></div><span class="vt">${fmtDur(m.d || 0)}</span><button class="vrp" title="Javob berish" onclick="event.stopPropagation();setReply('${m.id}')">${I('reply', '')}</button></div>` : ''}
    ${m.inv ? `<div class="dinv">🍾 <b>${esc(m.invn ? m.invn + 'ga' : m.inv + '-stolga')}</b> taklif ${mine ? '' : `<button class="pill3 gr sbtn" onclick="event.stopPropagation();goTable(${m.inv})">Qo'shilish</button>`}</div>` : ''}
    ${m.t ? `<div class="tx">${emoHtml(esc(m.t))}${meta}</div>` : `<div class="mtr">${meta}</div>`}</div>${reactsHtml(m)}</div>`;
}
function dmWire() { $('dmm').querySelectorAll('.dmbb:not([data-w])').forEach(el => { el.dataset.w = 1; const id = el.parentNode.dataset.id; swipeReply(el, () => setReply(id), () => msgAct(id)); }); }
function dmRender(bottom) {
  const el = $('dmm'); let h = '', pd = '';
  for (const m of dmMsgs) { const k = dayKey(m.at); if (k !== pd) { h += dayHtml(m.at); pd = k; } h += bub(m); }
  el.innerHTML = dmMsgs.length ? h : `<div class="dme"><div class="dmeI">${emoImg('👋', 'em')}</div><b>Hali xabar yo'q</b><p>Birinchi bo'lib yozing!</p></div>`; dmTails(); dmWire(); if (bottom) { dmAtB = true; el.scrollTop = el.scrollHeight; }
}
function dmUpsert(m) {
  const i = dmMsgs.findIndex(x => x.id === m.id), el = $('dmm'), atB = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  if (i >= 0) { dmMsgs[i] = m; const old = el.querySelector(`[data-id="${m.id}"]`); if (old) old.outerHTML = bub(m); dmTails(); dmWire(); return; }
  const last = dmMsgs[dmMsgs.length - 1]; dmMsgs.push(m); if (dmMsgs.length === 1) return dmRender(true);
  el.insertAdjacentHTML('beforeend', (!last || dayKey(last.at) !== dayKey(m.at) ? dayHtml(m.at) : '') + bub(m)); dmTails(); dmWire(); if (atB || m.f === me.id) el.scrollTop = el.scrollHeight;
}
function jumpTo(id) { const e = $('dmm').querySelector(`[data-id="${id}"]`); if (!e) return; e.scrollIntoView({ block: 'center', behavior: 'smooth' }); e.classList.remove('fl'); void e.offsetWidth; e.classList.add('fl'); }
function viewImg(src) { const v = $('imv'); v.dataset.src = src; v.innerHTML = `<img src="${esc(src)}" alt=""><div class="imvb"><button class="pill3 gr" data-a="save">⬇ Rasmni saqlash</button><button class="pill3 ol" data-a="x">Yopish</button></div>`; v.classList.add('on'); }
$('imv').onclick = e => { const a = e.target.closest('[data-a]'); if (a && a.dataset.a === 'save') { e.stopPropagation(); return imgSave($('imv').dataset.src); } if (e.target.tagName === 'IMG') return; $('imv').classList.remove('on'); };
// rasmni telefonga saqlash: Telegram'ning o'z yuklab olish oynasi (8.0+), bo'lmasa — brauzer orqali
function imgSave(src) {
  if (!src) return; const u = new URL(src, location.href), ext = (u.pathname.match(/\.(jpe?g|png|webp|gif)$/i) || [, 'jpg'])[1], name = 'spin_' + Date.now() + '.' + ext;
  if (u.origin === location.origin && /^\/media\/dm\//.test(u.pathname)) u.searchParams.set('dl', '1');
  const W = window.Telegram && Telegram.WebApp;
  try { if (W && W.downloadFile && W.isVersionAtLeast && W.isVersionAtLeast('8.0')) { W.downloadFile({ url: u.href, file_name: name }, ok => { if (ok) toast('⬇ Rasm saqlanmoqda'); }); return; } } catch {}
  fetch(u.href).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); toast('⬇ Rasm saqlandi'); }).catch(() => toast("Rasmni saqlab bo'lmadi"));
}
// xabar ustiga bosish: reaksiya, javob, tahrirlash, nusxa
function msgAct(id) {
  const m = dmMsgs.find(x => x.id === id); if (!m) return; const mine = m.f === me.id;
  modal(`<div class="rpk">${dmReacts.map(e => `<button class="${m.rc && m.rc[me.id] === e ? 'on' : ''}" onclick="dmReact('${id}','${e}');closeM()">${emoImg(e)}</button>`).join('')}</div>
  <button class="ob pill3 bl" onclick="setReply('${id}');closeM()">↩ Javob berish</button>
  ${mine && m.t && !m.v && !m.inv ? `<button class="ob pill3" onclick="setEdit('${id}');closeM()">✏️ Tahrirlash</button>` : ''}
  ${m.t ? `<button class="ob pill3 gy" style="--c1:#c9c3bd;--c2:#9a928a;--c3:#6f6861" onclick="copyTxt('${id}')">📋 Nusxa olish</button>` : ''}`);
}
function dmReact(id, e) { S({ t: 'dmReact', peer: dmPeer, id, e }); hap('light'); sfx('pop'); }
function copyTxt(id) { const m = dmMsgs.find(x => x.id === id); if (!m) return; try { navigator.clipboard.writeText(m.t).then(() => toast('📋 Nusxa olindi')); } catch { toast('Nusxa olinmadi'); } closeM(); }
function setReply(id) { dmEditId = null; dmReply = id; dmBar(); $('dmi').focus(); }
function setEdit(id) { const m = dmMsgs.find(x => x.id === id); if (!m) return; dmReply = null; dmEditId = id; $('dmi').value = m.t; dmBar(); $('dmi').focus(); }
function dmBar() {
  const b = $('dmrb'); const m = dmMsgs.find(x => x.id === (dmEditId || dmReply));
  if (!m) { b.classList.remove('on'); dmReply = dmEditId = null; return dmMode(); }
  b.innerHTML = `${I(dmEditId ? 'pen' : 'reply', 'rpi')}<div><b>${dmEditId ? 'Tahrirlash' : (m.f === me.id ? 'Siz' : esc(dmP ? dmP.name : ''))}</b><span>${emoHtml(esc(m.t || (m.v ? '🎤 Ovozli xabar · ' + fmtDur(m.d || 0) : m.img ? '📷 Rasm' : '')))}</span></div><button class="b3 rd" onclick="dmReply=dmEditId=null;$('dmi').value='';dmBar()">${I('close', '')}</button>`;
  b.classList.add('on'); dmMode();
}
// yuborish
function dmMode() { const has = $('dmi').value.trim().length > 0 || dmEditId; $('dms2').style.display = has ? '' : 'none'; $('dmmic').style.display = has ? 'none' : ''; }
$('dmi').oninput = dmMode; dmMode();
$('dmi').onkeydown = e => { if (e.key === 'Enter') dmSend(); };
$('dms2').onclick = () => dmSend();
function dmSend(extra) {
  if (!dmPeer) return; const t = $('dmi').value.trim();
  if (dmEditId) { if (!t) return; S({ t: 'dmEdit', peer: dmPeer, id: dmEditId, text: t }); $('dmi').value = ''; dmEditId = null; dmBar(); return; }
  if (!extra && !t) return; if (t && !canEmo() && hasEmo(t)) return emoLocked();
  S(Object.assign({ t: 'dm', to: dmPeer, text: extra ? '' : t, reply: dmReply || undefined }, extra || {}));
  if (!extra) $('dmi').value = ''; dmReply = null; dmBar(); hap('light'); sfx('pop');
}
// rasm
$('dmf').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; shrink(f, 1280, b => upDM(b, 'image/jpeg', url => dmSend({ img: url }))); };
function shrink(file, max, cb) {
  if (!/^image\//.test(file.type)) return toast('Faqat rasm tanlang'); const img = new Image(), u = URL.createObjectURL(file);
  img.onload = () => { URL.revokeObjectURL(u); const k = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); cv.toBlob(b => b ? cb(b) : toast("Rasmni o'qib bo'lmadi"), 'image/jpeg', .82); };
  img.onerror = () => { URL.revokeObjectURL(u); toast("Rasmni o'qib bo'lmadi"); }; img.src = u;
}
function upDM(blob, type, done) {
  const x = new XMLHttpRequest(), pg = $('dmpg'); pg.classList.add('on'); pg.firstChild.style.width = '0';
  x.open('POST', '/api/dmupload'); x.setRequestHeader('x-init', initData); x.setRequestHeader('Content-Type', type);
  x.upload.onprogress = e => { if (e.lengthComputable) pg.firstChild.style.width = Math.round(e.loaded / e.total * 100) + '%'; };
  x.onload = () => { pg.classList.remove('on'); let r = {}; try { r = JSON.parse(x.responseText); } catch {} if (!r.ok) return toast(r.msg || 'Yuklash xatosi'); done(r.url); };
  x.onerror = () => { pg.classList.remove('on'); toast('Tarmoq xatosi'); }; x.send(blob);
}
// ovozli xabar
let rec = null, recChunks = [], recT0 = 0, recTimer = 0, recCancel = false;
$('dmmic').onclick = async () => {
  if (rec) return; if (!navigator.mediaDevices || !window.MediaRecorder) return toast("Bu qurilmada ovoz yozib bo'lmaydi");
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast('🎤 Mikrofonga ruxsat berilmadi'); }
  const types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm']; const mt = types.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  try { rec = new MediaRecorder(st, mt ? { mimeType: mt, audioBitsPerSecond: 32000 } : undefined); } catch { st.getTracks().forEach(t => t.stop()); return toast("Ovoz yozib bo'lmadi"); }
  recChunks = []; recCancel = false; recT0 = Date.now(); rec.ondataavailable = e => { if (e.data && e.data.size) recChunks.push(e.data); };
  rec.onstop = () => {
    st.getTracks().forEach(t => t.stop()); clearInterval(recTimer); $('dmrec').classList.remove('on'); const d = Math.round((Date.now() - recT0) / 1000), r0 = rec; rec = null;
    if (recCancel || d < 1) return; const type = (r0.mimeType || 'audio/webm').split(';')[0]; const blob = new Blob(recChunks, { type });
    upDM(blob, type, url => dmSend({ voice: url, d }));
  };
  rec.start(250); $('dmrec').classList.add('on'); hap('medium'); sfx('pop');
  recTimer = setInterval(() => { const s = (Date.now() - recT0) / 1000; $('dmrt').textContent = fmtDur(s); if (s >= 60) stopRec(false); }, 250);
};
function stopRec(cancel) { if (!rec) return; recCancel = cancel; try { rec.stop(); } catch {} }
$('dmrc').onclick = () => stopRec(true); $('dmrs').onclick = () => stopRec(false);
let vAud = null, vEl = null;
function playVoice(el) {
  if (vEl === el && vAud && !vAud.paused) { vAud.pause(); return; }
  if (vAud) { vAud.pause(); if (vEl) { vEl.querySelector('.b3').innerHTML = I('play', ''); vEl.querySelector('.vbar i').style.width = '0'; } }
  vEl = el; vAud = new Audio(el.dataset.src); vAud.preload = 'auto'; const bar = el.querySelector('.vbar i'), tt = el.querySelector('.vt'), d = +el.dataset.d || 1;
  vAud.ontimeupdate = () => { const t = vAud.currentTime; bar.style.width = Math.min(100, t / (isFinite(vAud.duration) ? vAud.duration : d) * 100) + '%'; tt.textContent = fmtDur(t); };
  vAud.onended = vAud.onpause = () => { el.querySelector('.b3').innerHTML = I('play', ''); if (vAud && vAud.ended) { bar.style.width = '0'; tt.textContent = fmtDur(d); } };
  vAud.play().then(() => { el.querySelector('.b3').innerHTML = `<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>`; }).catch(() => toast("Ovozni ijro etib bo'lmadi"));
}

// ---------- WebSocket hodisalari ----------
function dmOn(m) {
  if (m.t === 'dm') {
    if (dmPeer === m.peer && document.querySelector('#dmv.on')) { dmUpsert(m.m); if (m.m.f !== me.id) { S({ t: 'dmRead', peer: m.peer }); sfx('pop'); } return; }
    if (m.m.f === me.id) return;
    dmUnread++; dmBadge(); sfx('bell'); hap('light');
    if (document.querySelector('#msgs.on')) { if (!$('msq').classList.contains('on')) openMsgs(); return; }
    const n = $('dmn'); n.innerHTML = `${av({ id: m.peer, name: m.name || '?' })}<div><b>${esc(m.name || '')}</b><span>${emoHtml(esc(m.m.t || (m.m.v ? '🎤 Ovozli xabar' : m.m.img ? '📷 Rasm' : m.m.inv ? `🍾 ${m.m.invn ? m.m.invn + 'ga' : m.m.inv + '-stolga'} taklif` : '')))}</span></div>`;
    n.onclick = () => { n.classList.remove('on'); openDM(m.peer); }; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(dmOn.t); dmOn.t = setTimeout(() => n.classList.remove('on'), 4500);
  } else if (m.t === 'dmEdit') { if (dmPeer === m.peer) dmUpsert(m.m); }
  else if (m.t === 'dmReact') { if (dmPeer === m.peer) { const x = dmMsgs.find(y => y.id === m.id); if (x) { x.rc = Object.keys(m.rc).length ? m.rc : undefined; dmUpsert(x); } } }
  else if (m.t === 'dmRead') { if (dmPeer === m.peer) { dmSeen = m.at; $('dmm').querySelectorAll('.dmw.mine .tk:not(.rd)').forEach(t => { t.innerHTML = TK2; t.classList.add('rd'); }); } }
}
