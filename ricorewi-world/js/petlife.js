/* RicoReWi World – eigene Haustiere: im Pfötchen-Paradies (Mall) adoptieren (bis zu drei), eins begleitet dich überall hin –
 * auch andere Spieler sehen es. Bedürfnisse (Hunger, Spaß, Pflege) und Freundschaft; füttern, spielen (Ball werfen), streicheln,
 * bürsten und Tricks (Sitz, Männchen, Rolle, Tanzen – je nach Freundschaft). Zu Hause schläft es im Körbchen und frisst aus dem Napf.
 * Tanzt du, tanzt es mit; sitzt oder schläfst du, macht es Pause. Spielstand: S.pets, S.petOn; im Aussehen S.look.pet für die anderen. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const $ = id => document.getElementById(id);
  let C, T, P = null, ball = null, ballT = 0, idleT = 0, lastPos = null, tickT = 0;
  const S = () => C.S;
  const esc = s => C.esc(s);
  const K = () => RW.Pets.KINDS;
  const TRICKS = [{ id: 'sit', name: 'Sitz', icon: '🐾', bond: 0, anim: 'sit' }, { id: 'beg', name: 'Männchen', icon: '🙏', bond: 10, anim: 'beg' }, { id: 'roll', name: 'Rolle', icon: '🔄', bond: 25, anim: 'roll' }, { id: 'dance', name: 'Tanzen', icon: '💃', bond: 50, anim: 'dance' }];
  const BOND = b => b >= 90 ? 'unzertrennlich 💖' : b >= 50 ? 'beste Freunde 💛' : b >= 20 ? 'Freunde 🙂' : 'lernt dich kennen';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const cur = () => { const s = S(); return s.pets && s.pets[s.petOn] || null; };
  const flier = k => k === 'parrot';

  function defaults() { const s = S(); s.pets = s.pets || []; if (s.petOn == null) s.petOn = s.pets.length ? 0 : -1; lookSync(false); }
  function lookSync(push) { const s = S(), p = cur(); if (p) s.look.pet = { k: p.k, c: p.c, n: p.n }; else delete s.look.pet; if (push) C.lookChanged(); }

  // ---------------------------------------------------------------- im Bereich anzeigen
  function onEnter(a) {
    if (P) { P.fig.dispose(); P = null; }
    const p = cur(); if (!p || !a) return;
    const fig = RW.Pets.make(p.k, p.c); a.group.add(fig.root);
    const pl = C.G.player.pos;
    P = { fig, pos: new T.Vector3(pl.x + 1, 0, pl.z + 1), ry: 0, y: 0, state: 'follow' }; P.bub = { fig };
    fig.root.position.copy(P.pos);
  }
  function tick(dt) {
    const s = S(), p = cur(), G = C.G, pl = G.player; if (!pl) return;
    // Bedürfnisse (auch ohne sichtbares Tier, langsam)
    tickT += dt; if (tickT >= 2) { for (const x of s.pets) { x.hunger = clamp((x.hunger ?? 80) - 0.022 * tickT, 0, 100); x.fun = clamp((x.fun ?? 80) - 0.028 * tickT, 0, 100); x.care = clamp((x.care ?? 80) - 0.012 * tickT, 0, 100); } tickT = 0; }
    if (!P || !p) return;
    const fig = P.fig, a = G.area;
    if (G.drive || G.build) { fig.root.visible = false; return; } fig.root.visible = true;
    // Ball holen
    if (ball) { ballT += dt; ballStep(dt); fig.update(dt); place(); return; }
    // Haltung des Besitzers übernehmen
    const dancing = pl.emote && pl.emote.loop, resting = G.act && (pl.pose === 'sit' || pl.pose === 'lie');
    // Ziel: neben/hinter der Figur (Papagei: auf der Schulter)
    const side = flier(p.k) ? 0.28 : 0.85, back = flier(p.k) ? -0.05 : 0.9;
    const tx = pl.pos.x - Math.sin(pl.ry) * back + Math.cos(pl.ry) * side, tz = pl.pos.z - Math.cos(pl.ry) * back - Math.sin(pl.ry) * side;
    const dx = tx - P.pos.x, dz = tz - P.pos.z, d = Math.hypot(dx, dz);
    if (d > 12) { P.pos.set(tx, 0, tz); }
    const moving = lastPos && Math.hypot(pl.pos.x - lastPos.x, pl.pos.z - lastPos.z) > 0.001; lastPos = { x: pl.pos.x, z: pl.pos.z };
    if (P.state === 'stay') { if (fig.curName !== 'sit') fig.play('sit'); }
    else if (d > 0.25) {
      const sp = Math.min(d * 3, flier(p.k) ? 9 : d > 4 ? 7 : 4), st = Math.min(d, sp * dt);
      P.pos.x += dx / d * st; P.pos.z += dz / d * st; P.ry = Math.atan2(dx, dz);
      fig.play(sp > 4.5 ? 'jog' : 'walk'); idleT = 0;
    } else {
      P.ry += (Math.atan2(Math.sin(pl.ry - P.ry), Math.cos(pl.ry - P.ry))) * Math.min(1, dt * 3);
      idleT += dt;
      const busy = P.trickT && G.t < P.trickT;
      if (!busy) {
        if (dancing) fig.play('dance');
        else if (resting) fig.play(pl.pose === 'lie' ? 'sleep' : 'sit');
        else if (homeBed(a) && idleT > 25) goBed(a);
        else if (idleT > 8 && !moving) fig.play(flier(p.k) ? 'sit' : (Math.floor(idleT / 8) % 3 === 1 ? 'sit' : 'idle'));
        else fig.play('idle');
      }
      if (p.hunger < 20 && (!P.askT || G.t > P.askT)) { P.askT = G.t + 40; C.bubble(fakeOwner(), '🍖?', 3); }
    }
    fig.update(dt); place();
  }
  function place() {
    const p = cur(), pl = C.G.player, a = C.G.area, fig = P.fig;
    let y = a && a.groundAt ? a.groundAt(P.pos.x, P.pos.z) : 0;
    if (flier(p.k)) { const shoulder = P.state !== 'stay' && Math.hypot(P.pos.x - pl.pos.x, P.pos.z - pl.pos.z) < 0.5; y = shoulder ? pl.y + 1.48 : y + (fig.curName === 'walk' || fig.curName === 'jog' ? 1.3 : 0); }
    if (P.bed) y = P.bed.y;
    fig.root.position.set(P.pos.x, y, P.pos.z); fig.root.rotation.y = P.ry;
  }
  const fakeOwner = () => P.bub;
  // Zu Hause: Körbchen und Napf
  function homeBed(a) { return a && a.id === 'home' && a.objs && a.objs.find(o => o.def.func && o.def.func.includes('petbed')); }
  function goBed(a) { const b = homeBed(a); if (!b) return; P.pos.set(b.cx, 0, b.cz); P.ry = b.ry; P.bed = { y: (b.y || 0) + 0.08 }; P.fig.play('sleep'); C.bubble(fakeOwner(), '💤', 3); setTimeout(() => { if (P) P.bed = null; }, 30000); }

  // ---------------------------------------------------------------- Aktionen
  function act(k) {
    const p = cur(), s = S(); if (!p || !P) return;
    const G = C.G; C.openPanel(null); P.state = 'follow'; P.bed = null;
    const trick = (anim, sec) => { P.trickT = G.t + sec; P.fig.play(anim); };
    if (k === 'feed') { if (s.sparks < 3) return C.toast('Futter kostet 3 Funken'); s.sparks -= 3; C.hud(); p.hunger = clamp(p.hunger + 55, 0, 100); trick('eat', 3); C.bubble(fakeOwner(), '😋', 2.5); bond(p, 1); }
    else if (k === 'brush') { if (s.sparks < 2) return C.toast('Bürsten kostet 2 Funken'); s.sparks -= 2; C.hud(); p.care = clamp(p.care + 45, 0, 100); trick('beg', 2.5); C.bubble(fakeOwner(), '✨', 2.5); bond(p, 1); }
    else if (k === 'pet') { p.fun = clamp(p.fun + 8, 0, 100); trick('beg', 2); C.bubble(fakeOwner(), '💕', 2); bond(p, 1, 'pet'); RW.Life.effect({ fun: 5, social: 3 }); }
    else if (k === 'ball') throwBall();
    else if (k === 'stay') { P.state = 'stay'; C.toast('🐾 ' + p.n + ' wartet hier'); }
    else if (k === 'come') { P.state = 'follow'; C.toast('🐾 ' + p.n + ' kommt mit'); }
    else { const t = TRICKS.find(x => x.id === k); if (!t) return; if (p.bond < t.bond) return C.toast(p.n + ' kann „' + t.name + '“ ab Freundschaft ' + t.bond); trick(t.anim, t.id === 'dance' ? 4 : 2.2); C.bubble(fakeOwner(), t.icon, 2); bond(p, 1, 'trick' + t.id); C.quest('pet', 1); }
    C.save();
  }
  function bond(p, n, key) {
    const s = S(), d = C.today(); p.bd = p.bd || {}; if (p.bd.day !== d) p.bd = { day: d };
    if (key) { if (p.bd[key] && Date.now() - p.bd[key] < 60000) return; p.bd[key] = Date.now(); }
    const before = p.bond | 0; p.bond = clamp((p.bond || 0) + n, 0, 100);
    for (const t of TRICKS) if (before < t.bond && p.bond >= t.bond && t.bond > 0) { C.toast('🎉 ' + p.n + ' kann jetzt „' + t.name + '“!', 4000); C.sfx(990); }
    void s;
  }
  function throwBall() {
    const G = C.G, pl = G.player, a = G.area, p = cur(); if (!a) return;
    const m = new T.Mesh(new T.SphereGeometry(0.09, 12, 10), new T.MeshStandardMaterial({ color: '#ffd45a', roughness: 0.5 }));
    const tx = pl.pos.x + Math.sin(pl.ry) * 6, tz = pl.pos.z + Math.cos(pl.ry) * 6, to = new T.Vector3(tx, 0, tz); C.collide(a, to, 0.2);
    ball = { m, from: new T.Vector3(pl.pos.x, 1.4, pl.pos.z), to, phase: 'fly' }; ballT = 0; a.group.add(m);
    pl.fig.play('yes', { once: true }); C.bubble(pl, '🎾 Hol ihn!', 1.5); void p;
  }
  function ballStep(dt) {
    const b = ball, P2 = P, fig = P2.fig;
    if (b.phase === 'fly') { const k = Math.min(1, ballT / 0.8); b.m.position.lerpVectors(b.from, b.to, k); b.m.position.y = 1.4 * (1 - k) + Math.sin(k * Math.PI) * 1.6 + 0.09; if (k >= 1) b.phase = 'fetch'; }
    const goal = b.phase === 'back' ? C.G.player.pos : b.to, dx = goal.x - P2.pos.x, dz = goal.z - P2.pos.z, d = Math.hypot(dx, dz);
    if (b.phase !== 'fly' || ballT > 0.2) {
      if (d > 0.6) { const st = Math.min(d, 7 * dt); P2.pos.x += dx / d * st; P2.pos.z += dz / d * st; P2.ry = Math.atan2(dx, dz); fig.play('jog'); }
      else if (b.phase === 'fetch') b.phase = 'back';
      else if (b.phase === 'back') { const p = cur(); C.G.area.group.remove(b.m); ball = null; p.fun = clamp(p.fun + 30, 0, 100); bond(p, 3, 'ball'); fig.play('beg'); P2.trickT = C.G.t + 1.5; C.bubble(fakeOwner(), '🎾💕', 2); RW.Life.effect({ fun: 8 }); C.quest('pet', 1); C.save(); return; }
    }
    if (b.phase === 'back') b.m.position.set(P2.pos.x + Math.sin(P2.ry) * 0.3, 0.35, P2.pos.z + Math.cos(P2.ry) * 0.3);
    if (ballT > 15) { C.G.area.group.remove(b.m); ball = null; }
  }

  // ---------------------------------------------------------------- Fenster: mein Haustier
  function bar(v, c) { return `<b style="--v:${Math.round(v)}%;--c:${v < 20 ? '#ff5a5a' : v < 45 ? '#ffd45a' : c}"></b>`; }
  function open() {
    const s = S(), p = cur();
    if (!p) { $('petBody').innerHTML = '<p class="hint">Du hast noch kein Haustier. Im 🐾 Pfötchen-Paradies in der RicoReWi Mall kannst du eins adoptieren.</p>'; return C.openPanel('pPet'); }
    const kd = K()[p.k];
    $('petBody').innerHTML = `<p class="pf"><span class="pemo">${kd.icon}</span><b>${esc(p.n)}</b> · ${kd.name}<br><small>Freundschaft ${Math.round(p.bond || 0)} – ${BOND(p.bond || 0)}</small></p>
      <div class="need"><span>🍖 Hunger</span>${bar(p.hunger, '#2fd3a0')}</div><div class="need"><span>🎾 Spaß</span>${bar(p.fun, '#2fd3a0')}</div><div class="need"><span>✨ Pflege</span>${bar(p.care, '#2fd3a0')}</div>
      <div class="list choice">
        <button type="button" class="primary" data-pa="ball">🎾 Ball werfen</button>
        <button type="button" data-pa="feed">🍖 Füttern (3 ✨)</button>
        <button type="button" data-pa="pet">💕 Streicheln</button>
        <button type="button" data-pa="brush">🪮 Bürsten (2 ✨)</button>
      </div>
      <h3>Tricks</h3><div class="tabs">${TRICKS.map(t => `<button type="button" data-pa="${t.id}"${(p.bond || 0) < t.bond ? ' disabled title="ab Freundschaft ' + t.bond + '"' : ''}>${t.icon} ${t.name}${(p.bond || 0) < t.bond ? ' 🔒' : ''}</button>`).join('')}</div>
      <div class="tabs"><button type="button" data-pa="${P && P.state === 'stay' ? 'come' : 'stay'}">${P && P.state === 'stay' ? '🐾 Komm mit' : '✋ Bleib hier'}</button></div>
      <div class="thbar"><input id="petRename" maxlength="12" value="${esc(p.n)}" aria-label="Name"><button type="button" data-pa="rename">✏️ Umbenennen</button></div>
      ${s.pets.length > 1 ? '<h3>Deine Tiere</h3><div class="tabs">' + s.pets.map((x, i) => `<button type="button" data-pon="${i}"${i === s.petOn ? ' class="on"' : ''}>${K()[x.k].icon} ${esc(x.n)}</button>`).join('') + '<button type="button" data-pon="-1">🏠 Alle zu Hause</button></div>' : ''}`;
    C.openPanel('pPet');
  }
  function onPet(e) {
    const s = S(), b = e.target.closest('[data-pa]'), on = e.target.closest('[data-pon]');
    if (on) { s.petOn = +on.dataset.pon; lookSync(true); C.save(); onEnter(C.G.area); return open(); }
    if (!b || b.disabled) return;
    if (b.dataset.pa === 'rename') { const n = nameOk($('petRename').value || ''); if (n) { cur().n = n; lookSync(true); C.save(); C.toast('✏️ ' + n); } return open(); }
    act(b.dataset.pa);
  }
  const nameOk = n => { n = String(n).replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 12); const f = root.AnMaChaChatFilter; if (n.length < 2 || (f && !f.check(n).ok)) { C.toast('Bitte einen freundlichen Namen (2–12 Zeichen)'); return ''; } return n; };

  // ---------------------------------------------------------------- Pfötchen-Paradies (Mall)
  let shopSel = { k: 'dog', c: 0 };
  function openShop() {
    const s = S(), ks = K();
    $('pshopBody').innerHTML = `<p class="hint">Bis zu drei Tiere; eins begleitet dich, die anderen warten zu Hause. Alle Spieler sehen dein Tier.</p>
      <div class="items">${Object.entries(ks).map(([k, d]) => `<button type="button" class="item${shopSel.k === k ? ' own' : ''}" data-pk="${k}"><i>${d.icon}</i><b>${d.name}</b><small>${d.price} ✨</small></button>`).join('')}</div>
      <h3>Farbe</h3><div class="sws">${ks[shopSel.k].cols.map((c, i) => `<button type="button" class="sw2${shopSel.c === i ? ' on' : ''}" data-pc="${i}" style="background:linear-gradient(135deg,${c[0]} 60%,${c[1]} 0)" aria-label="Farbe ${i + 1}"></button>`).join('')}</div>
      <label class="fld">Name<input id="petName" maxlength="12" placeholder="z. B. Funky, Bello, Pixel"></label>
      <div class="actions"><button type="button" class="primary" id="petAdopt">🐾 Adoptieren (${ks[shopSel.k].price} ✨)</button></div>
      ${s.pets.length >= 3 ? '<p class="hint">Du hast schon drei Tiere – mehr passen nicht in dein Zuhause.</p>' : ''}`;
    C.openPanel('pPetShop');
  }
  function onShop(e) {
    const s = S(), k = e.target.closest('[data-pk]'), c = e.target.closest('[data-pc]');
    if (k) { shopSel = { k: k.dataset.pk, c: 0 }; return openShop(); }
    if (c) { shopSel.c = +c.dataset.pc; $('pshopBody').querySelectorAll('[data-pc]').forEach(b => b.classList.toggle('on', b === c)); return; }
    if (e.target.id === 'petAdopt') {
      const d = K()[shopSel.k]; if (s.pets.length >= 3) return C.toast('Höchstens drei Tiere');
      if (s.sparks < d.price) return C.toast('Dir fehlen noch ' + (d.price - s.sparks) + ' Funken');
      const n = nameOk($('petName').value || ''); if (!n) return;
      s.sparks -= d.price; C.hud(); s.pets.push({ k: shopSel.k, c: shopSel.c, n, hunger: 90, fun: 90, care: 90, bond: 0, t: Date.now() }); s.petOn = s.pets.length - 1;
      lookSync(true); C.save(); onEnter(C.G.area); C.openPanel(null); C.toast('🐾 Willkommen, ' + n + '! Tipp „🐾 ' + n + '“ im Befehlsmenü an.', 4500); C.sfx(990);
    }
  }

  // ---------------------------------------------------------------- Tiere der anderen Spieler
  function remote(r, dt) {
    const lp = r.look && r.look.pet, ks = K();
    if (!lp || !ks[lp.k] || !r.fig) { if (r.pet) { r.pet.fig.dispose(); r.pet = null; } return; }
    if (!r.pet || r.pet.key !== lp.k + lp.c) { if (r.pet) r.pet.fig.dispose(); r.pet = { fig: RW.Pets.make(lp.k, lp.c), key: lp.k + lp.c, pos: r.pos.clone(), ry: 0 }; C.G.area.group.add(r.pet.fig.root); }
    const q = r.pet, fly = flier(lp.k), side = fly ? 0.28 : 0.85, back = fly ? -0.05 : 0.9;
    const tx = r.pos.x - Math.sin(r.ry) * back + Math.cos(r.ry) * side, tz = r.pos.z - Math.cos(r.ry) * back - Math.sin(r.ry) * side, dx = tx - q.pos.x, dz = tz - q.pos.z, d = Math.hypot(dx, dz);
    if (q.fig.root.parent !== C.G.area.group) C.G.area.group.add(q.fig.root);
    if (d > 12) q.pos.set(tx, 0, tz);
    if (d > 0.25) { const sp = Math.min(d * 3, 7), st = Math.min(d, sp * dt); q.pos.x += dx / d * st; q.pos.z += dz / d * st; q.ry = Math.atan2(dx, dz); q.fig.play(sp > 4.5 ? 'jog' : 'walk'); }
    else q.fig.play((/^t_/.test(r.anim) || ['dance', 'arms', 'ninja', 'punch'].includes(r.anim)) ? 'dance' : r.anim === 'sit' ? 'sit' : r.anim === 'down' ? 'sleep' : 'idle');
    q.fig.update(dt);
    q.fig.root.visible = r.fig.root.visible && r.anim !== 'drive';
    q.fig.root.position.set(q.pos.x, fly && d < 0.5 ? r.pos.y + 1.48 : 0, q.pos.z); q.fig.root.rotation.y = q.ry;
  }

  RW.PetLife = {
    init(ctx) { C = ctx; T = root.THREE; defaults(); $('petBody').addEventListener('click', onPet); $('petBody').addEventListener('keydown', e => e.stopPropagation()); $('pshopBody').addEventListener('click', onShop); $('pshopBody').addEventListener('keydown', e => e.stopPropagation()); },
    sync() { lookSync(true); onEnter(C.G.area); }, onEnter, tick, open, openShop, remote, act,
    cmd() { const p = cur(); return p ? { icon: K()[p.k].icon, label: p.n, run: open } : null; },
    bowl() { const p = cur(); if (p) { p.hunger = 100; if (P) { P.trickT = C.G.t + 3; P.fig.play('eat'); } } }
  };
})(typeof window !== 'undefined' ? window : globalThis);
