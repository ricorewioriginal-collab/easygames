/* RicoReWi World – Gemeinschaft: Paar- und Gruppentänze, Gästebuch im Raum, Partys mit Ankündigung, Crews mit Pinnwand,
 * täglicher Bonus mit Serie und Belohnungen für jede neue Stufe. Server: cms/lib/world.php (world_gb_*, world_party, world_crew*).
 * Alles hängt sich an vorhandene Teile: Befehlsmenü, Spielermenü, Räume (RW.Build/RW.Social), Post (RW.Social.onBox). */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const $ = id => document.getElementById(id);
  let C, ON, T;
  const S = () => C.S;
  const esc = s => C.esc(s);
  const now = () => Date.now();
  // Tanzstile (Server: RRW_WORLD_DANCES) → Emote im Spiel
  const DANCES = { club: { name: 'Clubtanz', icon: '💃', emote: 'dance' }, arms: { name: 'Hände hoch', icon: '🙌', emote: 'cheer' }, ninja: { name: 'Ninja-Moves', icon: '🥷', emote: 'ninja' }, boxer: { name: 'Boxer-Groove', icon: '🥊', emote: 'punch' } };
  const DAILY = [20, 30, 40, 50, 60, 80, 120];
  // Belohnungen je Stufe (Shop-Kennungen werden freigeschaltet, dazu Funken)
  const LEVEL_GIFTS = { 2: ['hat-party', 'Partyhut'], 3: ['pat-stripes', 'Muster „Ringel“'], 4: ['col-neon', 'Neonfarben'], 5: ['hat-flowers', 'Blumenkranz'], 6: ['pat-dots', 'Muster „Punkte“'], 8: ['emote-ninja', 'Ninja-Pose'], 10: ['hat-halo', 'Heiligenschein'], 12: ['pat-stars', 'Muster „Sterne“'], 15: ['col-gold', 'Gold & Silber'], 20: ['hat-crown', 'Krone'] };
  const EMOJIS = ['🔥', '🎸', '🎧', '💃', '🌈', '⚡', '🦄', '🐉', '🌟', '🎤', '🏆', '🍀', '🌊', '🎮', '👑', '💜'];

  // ---------------------------------------------------------------- Paartanz und Gruppentanz
  let pair = null, group = null, invite = null, offer = null, bonusT = 0, ring = null;
  function danceMenu(r) {
    RW.Life.choice('💃 Mit ' + r.name + ' tanzen', 'Wähle den Tanz – ' + r.name + ' bekommt eine Einladung.', Object.entries(DANCES).map(([k, d]) => ({ icon: d.icon, label: d.name, run: () => {
      C.openPanel(null); invite = { to: r.id, style: k, t: now() }; ON.event('social', 'pd:' + r.id + ':' + k); C.toast('💃 Einladung an ' + r.name + ' – warte auf Antwort …');
    } })));
  }
  function startDance(style, partner) {
    const d = DANCES[style] || DANCES.club, p = C.G.player;
    if (partner && partner.pos) { p.ry = Math.atan2(partner.pos.x - p.pos.x, partner.pos.z - p.pos.z); }
    C.emote(d.emote); C.renderCmd();
  }
  function onSocial(r, v) {
    let m;
    if ((m = /^pd:([a-f0-9]{10}):(\w+)$/.exec(v))) {
      if (m[1] !== ON.id || !DANCES[m[2]]) return true;
      const d = DANCES[m[2]];
      RW.Life.choice('💃 Tanz-Einladung', r.name + ' fordert dich zum Tanz auf: ' + d.icon + ' ' + d.name, [
        { icon: '💃', label: 'Gerne!', primary: true, run: () => { C.openPanel(null); const p = C.G.player, a = r.pos, dx = p.pos.x - a.x, dz = p.pos.z - a.z, l = Math.hypot(dx, dz) || 1; p.pos.set(a.x + dx / l * 1.15, 0, a.z + dz / l * 1.15); C.collide(C.G.area, p.pos, 0.35); ON.event('social', 'pa:' + r.id + ':' + m[2]); pair = { id: r.id, name: r.name, style: m[2] }; startDance(m[2], r); C.bubble(p, d.icon + ' mit ' + r.name, 3); } },
        { icon: '🙅', label: 'Lieber nicht', run: () => C.openPanel(null) }]);
      return true;
    }
    if ((m = /^pa:([a-f0-9]{10}):(\w+)$/.exec(v))) {
      if (m[1] === ON.id && invite && invite.to === r.id) { pair = { id: r.id, name: r.name, style: m[2] }; invite = null; startDance(m[2], r); C.toast('💃 ' + r.name + ' tanzt mit dir!'); C.sfx(880); }
      else C.bubble(r, '💃', 2);
      return true;
    }
    if ((m = /^gd:(\w+)$/.exec(v))) {
      const p = C.G.player; if (!DANCES[m[1]] || Math.hypot(r.pos.x - p.pos.x, r.pos.z - p.pos.z) > 12) return true;
      offer = { leader: r.id, name: r.name, style: m[1], until: now() + 40000, pos: r.pos };
      C.toast('🎉 ' + r.name + ' startet einen Gruppentanz – im Befehlsmenü „Mitmachen“', 4500); C.renderCmd(); showRing(r.pos, DANCES[m[1]]);
      return true;
    }
    if ((m = /^gj:([a-f0-9]{10})$/.exec(v))) {
      if (group && m[1] === ON.id) { group.n = (group.n || 1) + 1; C.toast('🎉 ' + r.name + ' tanzt mit (' + group.n + ')'); }
      return true;
    }
    return false;
  }
  function startGroup() {
    RW.Life.choice('🎉 Gruppentanz starten', 'Alle in der Nähe bekommen 40 Sekunden lang „Mitmachen“. Je mehr mittanzen, desto mehr Funken.', Object.entries(DANCES).map(([k, d]) => ({ icon: d.icon, label: d.name, run: () => {
      C.openPanel(null); ON.event('social', 'gd:' + k); group = { leader: ON.id, style: k, until: now() + 40000, n: 1 }; startDance(k); showRing(C.G.player.pos, d); C.quest('emote', 1);
    } })));
  }
  function joinGroup() {
    if (!offer) return; ON.event('social', 'gj:' + offer.leader); group = { leader: offer.leader, style: offer.style, until: offer.until, n: 2 };
    const r = ON.remotes[offer.leader]; if (r && RW.Tanz.has(r.anim)) RW.Disco.tanz(r.anim); else startDance(offer.style, r); offer = null; C.renderCmd();
  }
  function showRing(pos, d) {
    hideRing(); const a = C.G.area; if (!a) return;
    ring = new T.Mesh(new T.RingGeometry(2.6, 3.0, 48), new T.MeshBasicMaterial({ color: '#ff3d8b', transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false, toneMapped: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(pos.x, 0.06, pos.z); ring.userData.until = now() + 40000; a.group.add(ring); void d;
  }
  function hideRing() { if (ring && ring.parent) ring.parent.remove(ring); ring = null; }
  /** je Bild: Tanz-Bonus, Ring, Einladungen ablaufen lassen */
  function tick(dt) {
    const p = C.G.player; if (!p) return;
    if (C.G.started) levelTick(dt);
    if (ring) { ring.material.opacity = 0.35 + 0.25 * Math.sin(now() / 180); ring.material.color.setHSL((now() / 4000) % 1, 0.9, 0.6); if (now() > ring.userData.until) hideRing(); }
    if (offer && now() > offer.until) { offer = null; C.renderCmd(); }
    if (group && now() > group.until) { const n = group.n; group = null; if (n > 1) { C.spark(Math.min(15, n * 3), 'Gruppentanz mit ' + n + ' Leuten'); RW.Life.addMood('partyfun'); } }
    const dancing = p.emote && p.emote.loop;
    if (!dancing) { if (pair) pair = null; if (group && group.leader !== ON.id) group = null; return; }
    // Bonus: zu zweit oder in der Gruppe tanzen (höchstens 40 Funken am Tag)
    const partners = ON.list().filter(r => (r.anim === 'dance' || r.anim === 'arms' || r.anim === 'ninja' || r.anim === 'punch' || /^t_/.test(r.anim)) && Math.hypot(r.pos.x - p.pos.x, r.pos.z - p.pos.z) < 6).length;
    if (!partners) return;
    bonusT += dt;
    RW.Life.effect({ fun: dt * 0.8, social: dt * 0.6 });
    if (bonusT >= 8) {
      bonusT = 0; const s = S(), d = C.today(); if (s.danceDay !== d) { s.danceDay = d; s.danceGot = 0; }
      if (s.danceGot < 40) { s.danceGot++; s.sparks++; C.hud(); C.save(); C.sfx(990); }
      if (pair) C.bubble(p, '💞', 1.5); else if (partners >= 2) C.bubble(p, '🎉', 1.5);
    }
  }

  // ---------------------------------------------------------------- Befehlsmenü-Einträge
  function cmds() {
    const a = C.G.area, out = [];
    if (offer) out.push({ icon: '🎉', label: 'Gruppentanz mitmachen (' + offer.name + ')', run: joinGroup });
    else if (a && (a.id.startsWith('club:') || a.id === 'home' || a.visit || a.id === 'city' || a.id === 'pool')) out.push({ icon: '🎉', label: 'Gruppentanz starten', run: startGroup });
    if (a && (a.visit || a.id === 'home')) out.push({ icon: '📖', label: 'Gästebuch', run: openGb });
    return out;
  }

  // ---------------------------------------------------------------- Gästebuch
  async function openGb() {
    const a = C.G.area, own = a.id === 'home', id = own ? ON.id : a.id.slice(5);
    $('gbTitle').textContent = '📖 Gästebuch' + (own ? '' : ' – ' + a.title);
    $('gbList').innerHTML = '<p class="hint">Lade …</p>'; $('gbForm').hidden = own; C.openPanel('pGb');
    const j = own ? await ON.room(id) : { status: 'ok', gb: a.gb || [] };
    if (!own && a.visit) { const k = await ON.room(id); if (k.status === 'ok') { a.gb = k.gb; j.gb = k.gb; } }
    drawGb(j.status === 'ok' ? j.gb || [] : null, own, j.message);
  }
  function drawGb(gb, own, msg) {
    if (!gb) { $('gbList').innerHTML = '<p class="hint">' + esc(msg || 'Speichere zuerst deinen Raum.') + '</p>'; return; }
    $('gbList').innerHTML = gb.length ? gb.slice().reverse().map(e => `<div class="gb"><b>${esc(e[0])}</b><span>${esc(e[1])}</span><small>${new Date(e[2]).toLocaleDateString('de-DE')}${own ? ` <button type="button" data-gbdel="${e[2]}" aria-label="Eintrag löschen">🗑️</button>` : ''}</small></div>`).join('') : '<p class="hint">' + (own ? 'Noch keine Einträge – lade Leute in deinen Raum ein!' : 'Sei die oder der Erste, die sich einträgt!') + '</p>';
  }
  async function gbPost() {
    const a = C.G.area, v = $('gbIn').value.replace(/\s+/g, ' ').trim(); if (!v || !a.visit) return;
    const f = root.AnMaChaChatFilter, ck = f ? f.check(v) : { ok: true }; if (!ck.ok) return C.toast('⚠️ ' + ((f.REASON && f.REASON[ck.reason]) || 'Bitte freundlich bleiben'));
    const j = await ON.call('world_gb_post', { sid: ON.sid, name: S().name, id: a.id.slice(5), text: v });
    if (j.status !== 'ok') return C.toast('⚠️ ' + (j.message || 'Gerade nicht möglich'));
    $('gbIn').value = ''; a.gb = j.gb; drawGb(j.gb, false); C.toast('📖 Eingetragen – danke!'); C.quest('social', 1);
  }
  async function onGb(e) {
    const d = e.target.closest('[data-gbdel]'); if (!d) return;
    const j = await ON.call('world_gb_del', { sid: ON.sid, t: +d.dataset.gbdel }); if (j.status === 'ok') drawGb(j.gb, true);
  }

  // ---------------------------------------------------------------- Party im eigenen Raum
  function partyHtml() {
    const p = S().party, on = p && p.until > now();
    return `<h3>🎉 Party</h3>${on ? `<p>Läuft: <b>${esc(p.title)}</b> · noch ${Math.max(1, Math.round((p.until - now()) / 60000))} Min.</p><div class="actions"><button type="button" id="partyStop">Party beenden</button></div>`
      : `<p class="hint">Kündige eine Party an: Sie steht ganz oben in der Raumliste, alle Spieler bekommen eine Meldung, dein Grundstück bekommt Partylicht und Discokugel.</p>
      <label class="fld">Motto<input id="partyTitle" maxlength="40" placeholder="z. B. Strandparty, Rock-Nacht, 90er"></label>
      <div class="tabs" id="partyHours">${[1, 2, 3].map(h => `<button type="button" data-ph="${h}"${h === 1 ? ' class="on"' : ''}>${h} Std.</button>`).join('')}</div>
      <div class="actions"><button type="button" class="primary" id="partyStart">🎉 Party starten</button></div>`}`;
  }
  async function party(on) {
    if (on && S().room.open === 'closed') { S().room.open = 'all'; await RW.Social.publish(true); }
    else await RW.Social.publish();
    const h = +(($('partyHours') && $('partyHours').querySelector('.on')) || { dataset: { ph: 1 } }).dataset.ph;
    const j = await ON.call('world_party', { sid: ON.sid, on: on ? 1 : 0, title: on ? $('partyTitle').value.trim() : '', hours: h });
    if (j.status !== 'ok') return C.toast('⚠️ ' + (j.message || 'Gerade nicht möglich'));
    S().party = j.party; C.save(); C.toast(on ? '🎉 Party läuft! Lade deine Freunde ein (Profil → 📨)' : 'Party beendet');
    const a = C.G.area; if (a && a.id === 'home') partyFx(a, j.party);
    RW.Social.openRooms('mine');
  }
  function onRoomsExtra(e) {
    const ph = e.target.closest('[data-ph]'); if (ph) { ph.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === ph)); return true; }
    if (e.target.id === 'partyStart') { party(true); return true; }
    if (e.target.id === 'partyStop') { party(false); return true; }
    return false;
  }
  /** Partylicht auf dem Grundstück: Discokugel über dem Haus, bunte Strahler, Leuchtschrift am Tor */
  function partyFx(a, p) {
    if (a.partyFx) { a.group.remove(a.partyFx); a.updates = a.updates.filter(u => u !== a.partyUp); a.partyFx = null; }
    if (!p || p.until < now()) return;
    const g = a.partyFx = new T.Group(); a.group.add(g);
    const ball = new T.Mesh(new T.IcosahedronGeometry(0.55, 1), new T.MeshStandardMaterial({ color: '#dfe6f5', metalness: 1, roughness: 0.12, flatShading: true, envMapIntensity: 2.5 }));
    ball.position.set(0, 4.2, -1.5); g.add(ball);
    const cols = ['#ff3d8b', '#22d3ee', '#ffd45a', '#a46cff'], lights = [];
    cols.forEach((c, i) => { const l = new T.PointLight(c, 1.4, 14, 2); l.position.set(Math.cos(i * 1.57) * 4, 2.6, -1.5 + Math.sin(i * 1.57) * 3); g.add(l); lights.push(l); });
    const sign = C.E.neonSign('🎉 ' + p.title, '#ff3d8b', null, 3.4, 0.85); sign.position.set(1.9, 2.9, 8.25); g.add(sign);
    a.partyUp = (dt, t) => { ball.rotation.y += dt * 0.8; lights.forEach((l, i) => { const k = t * 1.3 + i * 1.57; l.position.x = Math.cos(k) * 4.5; l.position.z = -1.5 + Math.sin(k) * 3.2; l.intensity = 1 + 0.6 * Math.sin(t * 6 + i); }); };
    a.updates.push(a.partyUp);
  }
  function onEnter(a) {
    hideRing(); offer = null;
    if (a.id === 'home') partyFx(a, S().party); else if (a.visit) { partyFx(a, a.party); if (a.party) C.toast('🎉 ' + a.party.title + ' – tanz mit, zusammen gibt es Funken!', 4200); }
  }
  /** Meldungen (Partys) vom Server */
  function onNews(list) {
    const s = S();
    for (const n of list) {
      s.newsT = Math.max(s.newsT || 0, n.t);
      if (n.k === 'party' && n.id !== ON.id) { C.toast('🎉 Party bei ' + n.n + ': ' + n.title + ' – Menü → 🏠 Räume → 🎉 Jetzt los', 6000); const c = $('partyChip'); c.hidden = false; c.dataset.id = n.id; c.textContent = '🎉 ' + n.title.slice(0, 18); clearTimeout(c.t); c.t = setTimeout(() => { c.hidden = true; }, 180000); }
    }
    C.save();
  }

  // ---------------------------------------------------------------- Crews
  const crewCache = new Map();
  function crewInfo(cid) {
    if (!cid) return null;
    const c = crewCache.get(cid); if (c && c.t > now() - 300000) return c.v;
    if (!c || !c.loading) { crewCache.set(cid, { t: c ? c.t : 0, v: c ? c.v : null, loading: true }); ON.call('world_crew', { id: cid }).then(j => crewCache.set(cid, { t: now(), v: j.status === 'ok' ? j.crew : null })).catch(() => crewCache.set(cid, { t: now(), v: null })); }
    return c ? c.v : null;
  }
  const crewTag = cid => { const c = crewInfo(cid); return c ? c.emoji + ' ' + c.name : ''; };
  let crewTab = 'mine', crewT = 0;
  async function openCrew(tab) {
    if (tab) crewTab = tab;
    $('crewTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.ct === crewTab));
    const body = $('crewBody'), cid = S().look.crew;
    C.openPanel('pCrew'); clearInterval(crewT);
    if (crewTab === 'find') {
      body.innerHTML = '<p class="hint">Lade Crews …</p>';
      const j = await ON.call('world_crews', { sid: ON.sid });
      body.innerHTML = j.status === 'ok' && j.crews.length ? '<div class="list rooms">' + j.crews.map(c => `<button type="button" data-crew="${c.id}"><b style="color:${c.color}">${esc(c.emoji + ' ' + c.name)}</b><small>${c.open ? 'offen – direkt beitreten' : 'auf Anfrage'}</small><span>👥 ${c.count}</span></button>`).join('') + '</div>' : '<p class="hint">Noch keine Crews – gründe die erste!</p>';
      return;
    }
    if (!cid) { body.innerHTML = createForm(); return; }
    const j = await ON.call('world_crew', { sid: ON.sid, id: cid });
    if (j.status !== 'ok' || !j.crew.mine) { if (j.gone || (j.crew && !j.crew.mine)) { delete S().look.crew; C.save(); C.lookChanged(); } body.innerHTML = createForm(); return; }
    drawCrew(j.crew);
    crewT = setInterval(async () => { if (C.G.panel !== 'pCrew' || crewTab !== 'mine') return clearInterval(crewT); const k = await ON.call('world_crew', { sid: ON.sid, id: cid }); if (k.status === 'ok' && k.crew.mine) drawCrew(k.crew, true); }, 15000);
  }
  function createForm() {
    return `<p class="hint">Gründe eine Crew mit deinen Leuten: eigenes Zeichen über euren Köpfen, Crew-Pinnwand und Mitgliederliste. Kostet 200 ✨.</p>
      <label class="fld">Crew-Name (3–20 Zeichen)<input id="crewName" maxlength="20"></label>
      <div class="tabs" id="crewEmoji">${EMOJIS.map((e, i) => `<button type="button" data-ce="${e}"${i ? '' : ' class="on"'}>${e}</button>`).join('')}</div>
      <div class="sws" id="crewColor">${C.D.STATIONS.map((s, i) => s.color).filter((c, i, a) => a.indexOf(c) === i).slice(0, 12).map((c, i) => `<button type="button" class="sw2${i ? '' : ' on'}" data-cc="${c}" style="background:${c}" aria-label="Farbe ${c}"></button>`).join('')}</div>
      <div class="tabs" id="crewOpen"><button type="button" data-co="1" class="on">🌍 Jeder kann beitreten</button><button type="button" data-co="0">✋ Nur auf Anfrage</button></div>
      <div class="actions"><button type="button" class="primary" id="crewCreate">🏴 Crew gründen (200 ✨)</button></div>`;
  }
  function drawCrew(c, keepInput) {
    const online = new Set(ON.list().map(r => r.id)), v = keepInput && $('crewIn') ? $('crewIn').value : '';
    $('crewBody').innerHTML = `<h3 style="color:${c.color}">${esc(c.emoji + ' ' + c.name)} <small>· ${c.count} Mitglieder · ${c.open ? 'offen' : 'auf Anfrage'}</small></h3>
      ${c.req.length ? '<h3>Anfragen</h3><div class="list choice">' + c.req.map(r => `<div class="req"><span>✋ <b>${esc(r.n)}</b></span><span><button type="button" class="primary" data-cr="${r.id}">Annehmen</button><button type="button" data-cd="${r.id}">Ablehnen</button></span></div>`).join('') + '</div>' : ''}
      <h3>Pinnwand</h3><div id="crewWall">${c.wall.length ? c.wall.slice().reverse().map(e => `<div class="gb"><b>${esc(e[0])}</b><span>${esc(e[1])}</span><small>${new Date(e[2]).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small></div>`).join('') : '<p class="hint">Noch nichts – schreib der Crew etwas!</p>'}</div>
      <div class="thbar"><input id="crewIn" maxlength="140" placeholder="Nachricht an die Crew …" value="${esc(v)}"><button type="button" class="primary" id="crewSend">➤</button></div>
      <h3>Mitglieder</h3><div class="list choice">${c.members.map(m => `<button type="button" data-cm="${m.id}" data-cn="${esc(m.n)}"><b>${online.has(m.id) || m.id === ON.id ? '🟢' : '⚪'} ${esc(m.n)}${m.id === ON.id ? ' (du)' : ''}${m.owner ? ' 👑' : ''}</b><small>Profil ansehen</small></button>${c.owner && !m.owner ? `<button type="button" data-ck="${m.id}">🚪 ${esc(m.n)} entfernen</button>` : ''}`).join('')}</div>
      <div class="actions"><button type="button" id="crewLeave">Crew verlassen</button></div>`;
  }
  async function onCrew(e) {
    const t = e.target, s = S();
    const ct = t.closest('[data-ct]'); if (ct) return openCrew(ct.dataset.ct);
    for (const [attr, box] of [['data-ce', 'crewEmoji'], ['data-cc', 'crewColor'], ['data-co', 'crewOpen']]) { const b = t.closest('[' + attr + ']'); if (b) { $(box).querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); return; } }
    if (t.id === 'crewCreate') {
      if (s.sparks < 200) return C.toast('Dir fehlen noch ' + (200 - s.sparks) + ' Funken');
      const j = await ON.call('world_crew_create', { sid: ON.sid, name: s.name, crewName: $('crewName').value.trim(), emoji: $('crewEmoji').querySelector('.on').dataset.ce, color: $('crewColor').querySelector('.on').dataset.cc, open: +$('crewOpen').querySelector('.on').dataset.co });
      if (j.status !== 'ok') return C.toast('⚠️ ' + (j.message || 'Gerade nicht möglich'));
      s.sparks -= 200; C.hud(); s.look.crew = j.crew.id; C.save(); C.lookChanged(); crewCache.set(j.crew.id, { t: now(), v: j.crew }); C.toast('🏴 Crew ' + j.crew.emoji + ' ' + j.crew.name + ' gegründet!'); C.sfx(990); return openCrew('mine');
    }
    const join = t.closest('[data-crew]');
    if (join) {
      if (s.look.crew) return C.toast('Du bist schon in einer Crew – verlasse sie zuerst.');
      const j = await ON.call('world_crew_join', { sid: ON.sid, name: s.name, id: join.dataset.crew });
      if (j.status !== 'ok') return C.toast('⚠️ ' + (j.message || 'Gerade nicht möglich'));
      if (j.joined) { s.look.crew = j.crew.id; C.save(); C.lookChanged(); C.toast('🏴 Willkommen in der Crew ' + j.crew.emoji + ' ' + j.crew.name + '!'); return openCrew('mine'); }
      return C.toast('✋ Anfrage an die Crew-Leitung geschickt');
    }
    if (t.id === 'crewSend') {
      const v = $('crewIn').value.replace(/\s+/g, ' ').trim(); if (!v) return;
      const f = root.AnMaChaChatFilter, ck = f ? f.check(v) : { ok: true }; if (!ck.ok) return C.toast('⚠️ ' + ((f.REASON && f.REASON[ck.reason]) || 'Bitte freundlich bleiben'));
      const j = await ON.call('world_crew_post', { sid: ON.sid, name: s.name, text: v }); if (j.status !== 'ok') return C.toast('⚠️ ' + (j.message || 'Gerade nicht möglich'));
      $('crewIn').value = ''; return drawCrew(j.crew);
    }
    const ck = t.closest('[data-ck]');
    if (ck) { const j = await ON.call('world_crew_admin', { sid: ON.sid, name: s.name, id: s.look.crew, who: ck.dataset.ck, k: 'kick' }); if (j.status === 'ok') drawCrew(j.crew); return; }
    const cr = t.closest('[data-cr]');
    if (cr) { const j = await ON.call('world_crew_admin', { sid: ON.sid, name: s.name, id: s.look.crew, who: cr.dataset.cr, k: 'accept' }); if (j.status === 'ok') drawCrew(j.crew); return; }
    const cd = t.closest('[data-cd]');
    if (cd) { const j = await ON.call('world_crew_admin', { sid: ON.sid, name: s.name, id: s.look.crew, who: cd.dataset.cd, k: 'deny' }); if (j.status === 'ok') drawCrew(j.crew); return; }
    const cm = t.closest('[data-cm]'); if (cm) return RW.Social.openProfile(cm.dataset.cm, cm.dataset.cn);
    if (t.id === 'crewLeave') { await ON.call('world_crew_leave', { sid: ON.sid }); delete s.look.crew; C.save(); C.lookChanged(); C.toast('Crew verlassen'); return openCrew('mine'); }
  }
  function onBox(x) {
    if (x.k === 'gb') { C.toast('📖 ' + x.n + ' hat in dein Gästebuch geschrieben: „' + x.v.slice(0, 50) + '“', 5000); return true; }
    if (x.k === 'cj') { C.toast('✋ ' + x.n + ' möchte in deine Crew – Menü → 🏴 Crew', 5000); return true; }
    if (x.k === 'ca') { S().look.crew = x.v; C.save(); C.lookChanged(); C.toast('🏴 ' + x.n + ' hat dich in die Crew aufgenommen!', 5000); return true; }
    return false;
  }

  // ---------------------------------------------------------------- Täglicher Bonus und Stufen-Belohnungen
  function daily() {
    const s = S(), d = C.today(); if (s.bonusDay === d) return;
    const y = new Date(); y.setDate(y.getDate() - 1); const yd = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    s.streak = s.bonusDay === yd ? (s.streak || 0) % 7 + 1 : 1; s.bonusDay = d; C.save();
    $('dailyDays').innerHTML = DAILY.map((n, i) => `<div class="day${i + 1 < s.streak ? ' got' : i + 1 === s.streak ? ' now' : ''}"><small>Tag ${i + 1}</small><b>${n}</b>✨${i === 6 ? '<i>+🎁</i>' : ''}</div>`).join('');
    $('dailyTxt').textContent = s.streak > 1 ? s.streak + '. Tag in Folge – weiter so! Morgen gibt es mehr.' : 'Komm jeden Tag vorbei: Die Belohnung steigt bis Tag 7.';
    setTimeout(() => C.openPanel('pDaily'), 900);
  }
  function claimDaily() {
    const s = S(), n = DAILY[(s.streak || 1) - 1];
    C.openPanel(null); C.spark(n, 'Tagesbonus – Tag ' + (s.streak || 1)); confetti();
    if (s.streak === 7 && RW.Life.data) { const pool = RW.Life.data.objects.filter(o => o.cat === 'deco' && o.price <= 40); const o = pool[Math.floor(Math.random() * pool.length)]; if (o && RW.Build) RW.Build.give(o.id); }
  }
  let lvT = 0;
  function levelTick(dt) {
    lvT -= dt || 1; if (lvT > 0) return; lvT = 5;
    const s = S(), lv = RW.Social.level(); if (!s.lvSeen) { s.lvSeen = lv; C.save(); return; }
    if (lv <= s.lvSeen) return;
    for (let k = s.lvSeen + 1; k <= lv; k++) {
      const g = LEVEL_GIFTS[k]; C.spark(k * 15, ''); let what = k * 15 + ' ✨';
      if (g && !s.owned.includes(g[0])) { s.owned.push(g[0]); what += ' + ' + g[1]; }
      C.toast('⭐ Stufe ' + k + '! Belohnung: ' + what, 5000);
    }
    s.lvSeen = lv; C.save(); confetti(); C.sfx(1046);
  }
  function nextGift() { const lv = RW.Social.level(); const k = Object.keys(LEVEL_GIFTS).map(Number).find(x => x > lv); return k ? 'Nächste Belohnung auf Stufe ' + k + ': ' + LEVEL_GIFTS[k][1] : ''; }
  function confetti() {
    const box = $('confetti'); box.innerHTML = ''; box.hidden = false;
    const cols = ['#ff3d8b', '#22d3ee', '#ffd45a', '#2fd3a0', '#a46cff'];
    for (let i = 0; i < 60; i++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.background = cols[i % 5]; s.style.animationDelay = Math.random() * 0.6 + 's'; s.style.transform = 'rotate(' + Math.random() * 360 + 'deg)'; box.appendChild(s); }
    clearTimeout(box.t); box.t = setTimeout(() => { box.hidden = true; box.innerHTML = ''; }, 3200);
  }

  RW.Community = {
    init(ctx) {
      C = ctx; ON = RW.Online; T = root.THREE;
      $('gbSend').addEventListener('click', gbPost); $('gbList').addEventListener('click', onGb);
      $('gbIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); gbPost(); } });
      $('crewBody').addEventListener('click', onCrew); $('crewTabs').addEventListener('click', onCrew);
      $('crewBody').addEventListener('keydown', e => { if (e.target.id === 'crewIn' || e.target.id === 'crewName') { e.stopPropagation(); if (e.key === 'Enter' && e.target.id === 'crewIn') { e.preventDefault(); $('crewSend').click(); } } });
      $('dailyClaim').addEventListener('click', claimDaily);
      $('partyChip').addEventListener('click', () => RW.Social.openRooms('party'));
    },
    DANCES, danceMenu, onSocial, tick, cmds, onEnter, onNews, onBox, partyHtml, onRoomsExtra, openCrew, crewTag, crewInfo, daily, nextGift, partyFx,
    newsT: () => S().newsT || 0
  };
})(typeof window !== 'undefined' ? window : globalThis);
