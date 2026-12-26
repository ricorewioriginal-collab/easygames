/* RicoReWi World – Treffpunkt: eigene Räume (Grundstücke) zum Besuchen mit Raumliste, Likes und Zugang (alle / Freunde / privat),
 * Profile, Freundschaftsanfragen, private Nachrichten, Geschenke und Einladungen. Server: cms/lib/world.php (world_rooms, world_room,
 * world_room_save, world_room_like, world_profile, world_profile_save, world_send; Post kommt beim Abgleich mit).
 * Nachrichten werden nur auf diesem Gerät aufbewahrt (S.mail), auf dem Server liegen sie nur bis zur Zustellung. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const $ = id => document.getElementById(id);
  let C, ON, roomTab = 'top', cur = null, pubT = 0;
  const S = () => C.S;
  const esc = s => C.esc(s);
  const friends = () => S().friends || (S().friends = {});
  const blocked = id => !!(S().blocked && S().blocked[id]);
  const fmtT = t => { const d = new Date(t), n = new Date(); return d.toDateString() === n.toDateString() ? d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }); };

  function defaults() {
    const s = S();
    s.room = Object.assign({ title: '', open: 'all', hash: '' }, s.room || {});
    s.mail = s.mail || {}; s.reqs = s.reqs || []; s.blocked = s.blocked || {}; s.qDone = s.qDone || 0;
  }
  /** Stufe aus Erfahrung (Fähigkeiten, Aufgaben, Freunde, Likes) */
  function level() {
    const s = S(), xp = Object.values((s.life && s.life.xp) || {}).reduce((t, v) => t + v, 0) + (s.qDone || 0) * 60 + Object.keys(friends()).length * 120 + (s.roomLikes || 0) * 40 + (s.talked || 0) * 10;
    return 1 + Math.floor(Math.sqrt(xp / 60));
  }

  // ---------------------------------------------------------------- Raum veröffentlichen (eigenes Grundstück)
  const hash = t => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return String(h); };
  async function publish(force) {
    const s = S(); if (!s.lot || !ON || ON.state !== 'ok') return;
    const lot = { walls: s.lot.walls, floors: s.lot.floors, objs: s.lot.objs }, body = JSON.stringify([lot, s.room.title, s.room.open, Object.keys(friends()).sort(), s.fav]), h = hash(body);
    if (!force && h === s.room.hash) return;
    const j = await ON.roomSave({ name: s.name, fav: s.fav, title: s.room.title, open: s.room.open, fr: Object.keys(friends()), lot });
    if (j.status === 'ok') { s.room.hash = h; s.roomLikes = j.likes | 0; C.save(); } else if (j.slow) { clearTimeout(pubT); pubT = setTimeout(() => publish(force), 4000); }
  }
  function syncId() { const s = S(); return s.room.open !== 'closed' && ON && ON.id ? 'room:' + ON.id : 'home'; }

  // ---------------------------------------------------------------- Räume
  async function openRooms(tab) {
    if (tab) roomTab = tab;
    $('roomsTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.rt === roomTab));
    const body = $('roomsBody');
    if (roomTab === 'mine') {
      const s = S();
      body.innerHTML = `<p class="hint">Dein Grundstück ist dein Raum. Andere können es besuchen, wenn du es öffnest – auch wenn du gerade nicht da bist.</p>
        <label class="fld">Name deines Raums<input id="roomTitle" maxlength="40" value="${esc(s.room.title)}" placeholder="${esc((s.name || 'Mein') + 's Raum')}"></label>
        <div class="tabs" id="roomOpen">${[['all', '🌍 Für alle offen'], ['friends', '⭐ Nur Freunde'], ['closed', '🔒 Privat']].map(([k, n]) => `<button type="button" data-open="${k}"${s.room.open === k ? ' class="on"' : ''}>${n}</button>`).join('')}</div>
        <p>❤️ ${s.roomLikes | 0} Likes · Stufe ${level()}</p>
        <div class="actions"><button type="button" class="primary" id="roomSaveBtn">💾 Speichern</button><button type="button" id="roomGoHome">🏠 Zu meinem Raum</button></div>` + RW.Community.partyHtml();
      C.openPanel('pRooms'); return;
    }
    body.innerHTML = '<p class="hint">Lade Räume …</p>'; C.openPanel('pRooms');
    const j = await ON.rooms();
    if (j.status !== 'ok') { body.innerHTML = '<p class="hint">' + esc(j.message || 'Gerade nicht erreichbar.') + '</p>'; return; }
    let list = j.rooms.filter(r => !r.mine && !blocked(r.id));
    if (roomTab === 'friends') list = list.filter(r => friends()[r.id]);
    if (roomTab === 'party') list = list.filter(r => r.visitors > 0 || r.party);
    body.innerHTML = list.length ? '<div class="list rooms">' + list.map(r => `<button type="button" data-room="${r.id}"><b>${r.party ? '🎉 ' + esc(r.party) + ' · ' : ''}${r.open === 'friends' ? '⭐ ' : ''}${esc(r.title)}</b><small>von ${esc(r.owner)}${r.home ? ' · 🏠 ist da' : ''}${r.party ? ' · Party noch ' + Math.max(1, Math.round((r.until - Date.now()) / 60000)) + ' Min.' : ''}</small><span>👥 ${r.visitors} · ❤️ ${r.likes}</span></button>`).join('') + '</div>'
      : `<p class="hint">${roomTab === 'friends' ? 'Deine Freunde haben noch keine offenen Räume.' : roomTab === 'party' ? 'Gerade ist in keinem Raum etwas los – lade Leute in deinen ein!' : 'Noch keine Räume – öffne deinen eigenen!'}</p>`;
  }
  function onRooms(e) {
    if (RW.Community.onRoomsExtra(e)) return;
    const t = e.target.closest('[data-rt]'); if (t) return openRooms(t.dataset.rt);
    const r = e.target.closest('[data-room]'); if (r) { C.openPanel(null); return visit(r.dataset.room); }
    const o = e.target.closest('[data-open]'); if (o) { S().room.open = o.dataset.open; $('roomOpen').querySelectorAll('button').forEach(b => b.classList.toggle('on', b === o)); return; }
    if (e.target.id === 'roomSaveBtn') { S().room.title = $('roomTitle').value.trim().slice(0, 40); C.save(); publish(true); C.toast('💾 Raum gespeichert'); if (C.G.area && C.G.area.id === 'home') ON.setArea(syncId()); return; }
    if (e.target.id === 'roomGoHome') { C.openPanel(null); C.gotoArea('home'); }
  }
  function visit(id) { if (ON && id === ON.id) return C.gotoArea('home'); return C.enter('room:' + id); }
  async function like() {
    const a = C.G.area; if (!a || !a.visit) return;
    const j = await ON.like(a.id.slice(5));
    if (j.status !== 'ok') return C.toast(j.message || 'Gerade nicht möglich');
    a.liked = j.liked; a.likes = j.likes; C.toast(j.liked ? '❤️ Dir gefällt ' + a.title : 'Like zurückgenommen'); if (j.liked) C.sfx(880);
    C.renderCmd();
  }

  // ---------------------------------------------------------------- Profil
  async function saveProfile(extra) {
    if (!ON || ON.state !== 'ok') return;
    const s = S(), L = RW.Life && RW.Life.data, life = s.life || {};
    const top = L ? Object.keys(L.skills).map(k => [L.skills[k].icon, L.skills[k].name, RW.Life.skillLv(k)]).filter(x => x[2] > 0).sort((a, b) => b[2] - a[2]).slice(0, 3) : [];
    const job = life.job && L ? (L.careers.find(c => c.id === life.job.id) || { levels: [] }).levels[life.job.lv] : null;
    await ON.profileSave(Object.assign({ name: s.name, look: s.look, p: { bio: s.bio || '', lvl: level(), emo: RW.Life ? RW.Life.emoIcon() : '🙂', job: job ? job.title : '', fav: s.fav, top } }, extra || {}));
  }
  async function openProfile(id, name) {
    const mine = !id || (ON && id === ON.id), body = $('profBody');
    $('profTitle').textContent = mine ? '👤 Mein Profil' : '👤 ' + (name || 'Profil');
    if (mine) {
      const s = S();
      const ct = s.look.crew ? RW.Community.crewTag(s.look.crew) : '';
      body.innerHTML = `<p><b>${esc(s.name || 'Gast')}</b> · Stufe ${level()} · ${RW.Life ? RW.Life.emoIcon() : ''}${ct ? '<br>🏴 ' + esc(ct) : ''}${RW.Szene.line() ? '<br>🏅 ' + esc(RW.Szene.line()) : ''}</p><p class="hint">${esc(RW.Community.nextGift())}</p>
        <label class="fld">Über mich (max. 140 Zeichen, keine Links oder Kontaktdaten)<textarea id="profBio" maxlength="140" rows="3">${esc(s.bio || '')}</textarea></label>
        <p class="hint">⭐ ${Object.keys(friends()).length} Freunde · ❤️ ${s.roomLikes | 0} Likes für deinen Raum</p>
        <div class="actions"><button type="button" class="primary" id="profSave">💾 Speichern</button><button type="button" id="profRoom">🏠 Raum-Einstellungen</button></div>`;
      C.openPanel('pProfile'); return;
    }
    body.innerHTML = '<p class="hint">Lade Profil …</p>'; C.openPanel('pProfile'); cur = { id, name };
    const j = await ON.profile(id);
    if (j.status !== 'ok') { body.innerHTML = '<p class="hint">' + esc(j.message || 'Nicht erreichbar.') + '</p>'; return; }
    const p = j.profile || {}, fr = friends()[id], st = p.fav && C.D.station(p.fav);
    cur.name = p.n || name;
    const ctag = p.l && p.l.crew ? RW.Community.crewTag(p.l.crew) : '';
    body.innerHTML = `<p class="pf"><span class="pemo">${esc(p.emo || '🙂')}</span><b>${esc(cur.name)}</b> · Stufe ${p.lvl || 1}${fr ? ' · ⭐ Freund' : ''}${ctag ? ' · 🏴 ' + esc(ctag) : ''}<br><small>${j.online ? '🟢 online' + (j.where ? ' · ' + esc(C.areaLabel(j.where)) : '') : '⚪ offline'}</small></p>
      ${p.bio ? `<p class="bio">„${esc(p.bio)}“</p>` : ''}
      ${p.job ? `<p>💼 ${esc(p.job)}</p>` : ''}${st ? `<p>📻 Lieblingssender: ${esc(st.name)}</p>` : ''}
      ${p.top && p.top.length ? '<p>' + p.top.map(t => esc(t[0] + ' ' + t[1] + ' ' + t[2])).join(' · ') + '</p>' : ''}
      ${j.room ? `<p>🏠 ${esc(j.room.title)} · ❤️ ${j.room.likes}${j.room.may ? '' : ' · ' + (j.room.open === 'friends' ? 'nur Freunde' : 'privat')}</p>` : ''}
      <div class="list choice">
        ${j.room && j.room.may ? '<button type="button" class="primary" data-pa="visit">🏠 Raum besuchen</button>' : ''}
        <button type="button" data-pa="pm">✉️ Nachricht schreiben</button>
        ${fr ? '<button type="button" data-pa="unfriend">⭐ Freundschaft beenden</button>' : '<button type="button" data-pa="fr">⭐ Freundschaft anfragen</button>'}
        <button type="button" data-pa="gift">🎁 Geschenk machen</button>
        <button type="button" data-pa="invite">📨 In meinen Raum einladen</button>
        <button type="button" data-pa="block">${blocked(id) ? '✅ Nicht mehr blockieren' : '🚫 Blockieren'}</button>
      </div>`;
  }
  async function onProfile(e) {
    if (e.target.id === 'profSave') { S().bio = $('profBio').value.trim().slice(0, 140); C.save(); await saveProfile(); C.toast('💾 Profil gespeichert'); return C.openPanel(null); }
    if (e.target.id === 'profRoom') return openRooms('mine');
    const b = e.target.closest('[data-pa]'); if (!b || !cur) return;
    const { id, name } = cur, k = b.dataset.pa;
    if (k === 'visit') { C.openPanel(null); return visit(id); }
    if (k === 'pm') return openThread(id, name);
    if (k === 'fr') return send(id, 'fr', '', '⭐ Anfrage an ' + name + ' geschickt');
    if (k === 'unfriend') { delete friends()[id]; C.save(); publish(); C.toast('Freundschaft beendet'); return openProfile(id, name); }
    if (k === 'gift') return giftMenu(id, name);
    if (k === 'invite') { if (S().room.open === 'closed') { S().room.open = friends()[id] ? 'friends' : 'all'; C.save(); await publish(true); } return send(id, 'invite', '', '📨 ' + name + ' ist eingeladen'); }
    if (k === 'block') { if (blocked(id)) delete S().blocked[id]; else { S().blocked[id] = name; ON.muted.add(id); } C.save(); return openProfile(id, name); }
  }
  async function send(to, k, v, ok) {
    const j = await ON.send(to, k, v, S().name);
    if (j.status === 'ok') { if (ok) C.toast(ok); return true; }
    C.toast('⚠️ ' + (j.message || 'Gerade nicht möglich')); return false;
  }
  function giftMenu(id, name) {
    const L = RW.Life.data, items = [10, 50, 100].map(n => ({ icon: '✨', label: n + ' Funken', run: () => giftDo(id, name, 'sparks:' + n, n, n + ' Funken') }));
    for (const o of L.objects.filter(o => (o.cat === 'deco' || o.cat === 'light' || o.cat === 'pet') && o.price <= 60).slice(0, 14)) items.push({ icon: '🎁', label: o.name + ' · ' + o.price + ' ✨', run: () => giftDo(id, name, 'obj:' + o.id, o.price, o.name) });
    RW.Life.choice('🎁 Geschenk für ' + name, 'Kommt beim nächsten Online-Besuch an – auch wenn ' + name + ' gerade nicht da ist.', items);
  }
  async function giftDo(id, name, v, price, what) {
    if (S().sparks < price) return C.toast('Dir fehlen noch ' + (price - S().sparks) + ' Funken');
    S().sparks -= price; C.hud(); C.save();
    if (!(await send(id, 'gift', v, '🎁 ' + what + ' an ' + name + ' geschickt'))) { S().sparks += price; C.hud(); C.save(); return; }
    C.openPanel(null); C.bubble(C.G.player, '🎁', 2); C.sfx(990);
  }

  // ---------------------------------------------------------------- Post: Nachrichten, Anfragen, Einladungen
  function thread(id, name) { const m = S().mail; if (!m[id]) m[id] = { n: name, msgs: [], unread: 0 }; else if (name) m[id].n = name; return m[id]; }
  function unread() { return Object.values(S().mail).reduce((t, x) => t + (x.unread | 0), 0) + S().reqs.length; }
  function badge() { const n = unread(), c = $('mailChip'); c.hidden = !n; c.textContent = '✉️ ' + n; }
  function onBox(items) {
    const s = S();
    for (const x of items) {
      if (blocked(x.f)) continue;
      if (RW.Community.onBox(x)) continue;
      if (x.k === 'pm') { const t = thread(x.f, x.n); t.msgs.push([0, x.v, x.t]); t.msgs = t.msgs.slice(-60); t.unread = (t.unread | 0) + 1; C.toast('✉️ ' + x.n + ': ' + x.v.slice(0, 60), 4000); }
      else if (x.k === 'fr') { if (!friends()[x.f] && !s.reqs.some(r => r.f === x.f)) s.reqs.push({ f: x.f, n: x.n, k: 'fr', t: x.t }); C.toast('⭐ ' + x.n + ' möchte mit dir befreundet sein', 4000); }
      else if (x.k === 'fa') { friends()[x.f] = x.n; C.toast('⭐ ' + x.n + ' ist jetzt dein Freund!', 4000); publish(); C.quest('social', 1); }
      else if (x.k === 'fd') C.toast(x.n + ' hat die Anfrage abgelehnt');
      else if (x.k === 'invite') { s.reqs.push({ f: x.f, n: x.n, k: 'invite', t: x.t }); C.toast('📨 ' + x.n + ' lädt dich in den Raum ein – siehe ✉️ Post', 5000); }
      else if (x.k === 'gift') {
        const m = /^(obj|sparks):(.+)$/.exec(x.v); if (!m) continue;
        if (m[1] === 'sparks') { C.spark(Math.min(500, +m[2] | 0), 'Geschenk von ' + x.n); }
        else if (RW.Build) { RW.Build.give(m[2]); C.toast('🎁 ' + x.n + ' hat dir etwas geschenkt – liegt im Inventar', 4000); }
        const t = thread(x.f, x.n); t.msgs.push([0, '🎁 Geschenk: ' + (m[1] === 'sparks' ? m[2] + ' Funken' : ((RW.Life.data.obj.get(m[2]) || {}).name || m[2])), x.t]); t.unread = (t.unread | 0) + 1;
      }
    }
    s.reqs = s.reqs.slice(-30); C.save(); badge(); C.sfx(760);
    if (C.G.panel === 'pMail') openMail();
  }
  function openMail() {
    const s = S(), th = Object.entries(s.mail).sort((a, b) => ((b[1].msgs.slice(-1)[0] || [0, 0, 0])[2]) - ((a[1].msgs.slice(-1)[0] || [0, 0, 0])[2]));
    const fr = Object.entries(friends());
    const online = new Set(ON ? ON.list().map(r => r.id) : []);
    $('mailBody').innerHTML = `
      ${s.reqs.length ? '<h3>Anfragen und Einladungen</h3><div class="list choice">' + s.reqs.map((r, i) => `<div class="req"><span>${r.k === 'fr' ? '⭐' : '📨'} <b>${esc(r.n)}</b> ${r.k === 'fr' ? 'möchte befreundet sein' : 'lädt dich in den Raum ein'}</span><span><button type="button" class="primary" data-ra="${i}:yes">${r.k === 'fr' ? 'Annehmen' : 'Besuchen'}</button><button type="button" data-ra="${i}:no">${r.k === 'fr' ? 'Ablehnen' : 'Später'}</button></span></div>`).join('') + '</div>' : ''}
      <h3>Nachrichten</h3>${th.length ? '<div class="list choice">' + th.map(([id, t]) => `<button type="button" data-th="${id}"><b>${t.unread ? '🔵 ' : ''}${esc(t.n)}</b><small>${esc((t.msgs.slice(-1)[0] || [0, ''])[1]).slice(0, 70)}</small></button>`).join('') + '</div>' : '<p class="hint">Noch keine Nachrichten. Tipp einen Spieler an und wähle „👤 Profil“ → „✉️ Nachricht schreiben“.</p>'}
      <h3>Freunde (${fr.length})</h3>${fr.length ? '<div class="list choice">' + fr.map(([id, n]) => `<button type="button" data-fp="${id}"><b>${online.has(id) ? '🟢' : '⚪'} ${esc(n)}</b><small>Profil, Nachricht, Raum besuchen</small></button>`).join('') + '</div>' : '<p class="hint">Noch keine Freunde – schick jemandem eine Anfrage.</p>'}`;
    C.openPanel('pMail'); badge();
  }
  function onMail(e) {
    const ra = e.target.closest('[data-ra]');
    if (ra) {
      const [i, yes] = ra.dataset.ra.split(':'), r = S().reqs[+i]; if (!r) return; S().reqs.splice(+i, 1);
      if (r.k === 'fr') { if (yes === 'yes') { friends()[r.f] = r.n; send(r.f, 'fa', '', '⭐ Du bist jetzt mit ' + r.n + ' befreundet'); publish(); C.quest('social', 1); } else send(r.f, 'fd', ''); }
      else if (yes === 'yes') { C.save(); C.openPanel(null); return visit(r.f); }
      C.save(); return openMail();
    }
    const t = e.target.closest('[data-th]'); if (t) return openThread(t.dataset.th);
    const f = e.target.closest('[data-fp]'); if (f) return openProfile(f.dataset.fp, friends()[f.dataset.fp]);
  }
  function openThread(id, name) {
    const t = thread(id, name); t.unread = 0; C.save(); badge(); cur = { id, name: t.n };
    $('thTitle').textContent = '✉️ ' + t.n;
    $('thList').innerHTML = t.msgs.length ? t.msgs.map(m => `<div class="pm${m[0] ? ' me' : ''}"><span>${esc(m[1])}</span><small>${fmtT(m[2])}</small></div>`).join('') : '<p class="hint">Schreib die erste Nachricht. Links, Telefonnummern und Kontaktdaten werden blockiert.</p>';
    C.openPanel('pThread'); const l = $('thList'); l.scrollTop = l.scrollHeight;
    if (!C.touch) setTimeout(() => $('thIn').focus(), 40);
  }
  async function sendPm() {
    const v = $('thIn').value.replace(/\s+/g, ' ').trim(); if (!v || !cur) return;
    const f = root.AnMaChaChatFilter, ck = f ? f.check(v) : { ok: true };
    if (!ck.ok) return C.toast('⚠️ ' + ((f.REASON && f.REASON[ck.reason]) || 'Bitte freundlich bleiben'));
    $('thIn').value = '';
    if (await send(cur.id, 'pm', v)) { const t = thread(cur.id, cur.name); t.msgs.push([1, v, Date.now()]); t.msgs = t.msgs.slice(-60); C.save(); openThread(cur.id); C.quest('chat', 1); }
    else $('thIn').value = v;
  }

  RW.Social = {
    init(ctx) {
      C = ctx; ON = RW.Online; defaults(); badge();
      $('roomsTabs').addEventListener('click', onRooms); $('roomsBody').addEventListener('click', onRooms);
      $('profBody').addEventListener('click', onProfile); $('mailBody').addEventListener('click', onMail);
      $('mailChip').addEventListener('click', openMail);
      $('thSend').addEventListener('click', sendPm);
      $('thIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); sendPm(); } else if (e.key === 'Escape') C.openPanel(null); });
      setInterval(() => { saveProfile(); publish(); }, 10 * 60000);
    },
    onOnline() { saveProfile(); publish(); },
    publish, syncId, level, openRooms, openProfile, openMail, openThread, onBox, like, visit, giftMenu,
    onRoomClosed(msg) { if (C.G.area && C.G.area.visit) { C.toast('🔒 ' + (msg || 'Der Raum wurde geschlossen')); C.gotoArea('city'); } },
    questDone() { S().qDone = (S().qDone || 0) + 1; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
