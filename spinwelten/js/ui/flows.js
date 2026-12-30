/* Wolkenpiraten – Abläufe mit Animation: Sturmangriff (mit Treffsicher-Zielen), Schatzsuche mit Mira, Truhe öffnen, Tagesrad,
 * Luftschiff-Reise, Insel abschließen, Finale. Grundsatz: Erst wird gebucht (Spiellogik), dann wird gezeigt –
 * Neuladen mittendrin verliert nichts und bucht nichts doppelt. */
(function (SW) {
  'use strict';
  const L = (de, en) => SW.L(de, en), tx = o => SW.tx(o), F = n => SW.fmt(n);
  const UI = () => SW.UI, A = () => SW.App, G = () => SW.App.g;
  const h = (...a) => SW.UI.h(...a), btn = (...a) => SW.UI.btn(...a);
  const P = () => SW.Paint;
  const Fl = { busy: false };
  const SPOTS = [[-300, -20], [-150, -80], [40, -40], [210, -90], [320, 10], [-60, 80]];
  const quick = () => A().set.reducedMotion || A().set.skip, sp = () => A().set.speed || 1, ms = x => quick() ? 0 : x / sp();
  // ---------- Zielmarken auf der Insel (folgen der Kamera) ----------
  function pickBar(info, marks) {
    Fl.closePick();
    const el = h('div', { id: 'pick' }, [h('div', { cls: 'info' }, info)]);
    document.getElementById('ui').appendChild(el); Fl.pickEl = el;
    const box = h('div', { id: 'tmarks' });
    Fl.mk = marks.map(o => {
      const b = h('button', { type: 'button', cls: 'tm ' + (o.cls || ''), 'aria-label': o.title, disabled: o.off || null }, [h('span', { cls: 'ch' }, o.icon || ''), o.label ? h('small', null, o.label) : null]);
      b.addEventListener('click', e => { e.stopPropagation(); if (b.disabled) return; SW.Audio.sfx('click'); o.fn(); });
      box.appendChild(b); return { el: b, at: o.at };
    });
    document.getElementById('ui').appendChild(box); Fl.mkBox = box; Fl.place(); UI().refocus(); return el;
  }
  Fl.place = function () {
    if (!Fl.mk) return;
    for (const m of Fl.mk) { const p = m.at(); m.el.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px) translate(-50%,-50%)'; }
  };
  Fl.closePick = () => { if (Fl.pickEl) { Fl.pickEl.remove(); Fl.pickEl = null; } if (Fl.mkBox) { Fl.mkBox.remove(); Fl.mkBox = null; } Fl.mk = null; };
  function targetList(title, list, onPick, kind) {
    const g = G(), box = h('div', { cls: 'list targets' });
    list.forEach(v => {
      const st = g.s.bots[v.id], shield = st && st.shields > 0 && kind === 'attack';
      const sub = L('Insel ', 'Island ') + v.island + ' · ' + (kind === 'raid' ? '🪙 ' + F(v.coins) : L('Bauwerke ', 'Buildings ') + v.stages.filter(x => x > 0).length + '/5') + (shield ? ' · 🛡️' : '');
      const it = h('div', { cls: 'item' + (v.revenge ? ' rev' : '') }, [h('img', { cls: 'av', src: SW.Symbols.avatar(v.look, 96), alt: '' }), h('div', { cls: 'tx' }, [h('b', null, v.name + ' 🤖' + (v.revenge ? ' · ' + L('Rache!', 'Revenge!') : '')), h('small', null, sub)]),
        btn(kind === 'raid' ? L('Graben', 'Dig') : L('Stürmen', 'Storm'), () => { d.close(); onPick(v.id); }, v.revenge ? 'coral small' : 'gold small')]);
      box.appendChild(it);
    });
    box.appendChild(h('p', { cls: 'note' }, L('Alle Ziele sind Computer-Kapitäne (🤖). Echte Spieler gibt es mit eingerichtetem Server.', 'All targets are computer captains (🤖). Real players require a configured server.')));
    const d = UI().dialog({ title, img: SW.Pets.icon(kind === 'raid' ? 'map' : 'storm', 128), node: box, noClose: true, buttons: [{ label: L('Verzichten (kleiner Trost)', 'Skip (small consolation)'), cls: 'ghost', fn: () => { const r = g.skipPending(); A().after(); if (r && r.coins) UI().toast('+🪙 ' + F(r.coins)); A().go('machine'); } }] });
  }
  function flash(col) {
    if (A().set.reducedMotion) return;
    const f = h('div', { cls: 'flash', style: col ? 'background:' + col : '' }); document.getElementById('ui').appendChild(f);
    f.animate([{ opacity: 0.75 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = () => f.remove();
  }
  // ---------- Sturmangriff ----------
  Fl.attack = function () {
    const g = G(); if (!g.s.pending || g.s.pending.kind !== 'attack') return;
    if (g.s.tutorial && !g.s.tutorial.done && g.s.tutorial.step >= 0) { Fl.attackTarget(g.attackTargets().find(t => t.id === 'pip') ? 'pip' : g.attackTargets()[0].id); return; }
    targetList(L('Sturmangriff – wähle eine Insel', 'Storm attack – choose an island'), g.attackTargets(), Fl.attackTarget, 'attack');
  };
  Fl.attackTarget = function (id) {
    const g = G(), a = A(), v = g.botView(id), st = g.s.bots[id];
    a.showTarget(v); Fl.target = id; Fl.mode = 'attack';
    const w = SW.WORLDS[v.island - 1], sc = a.island, marks = [];
    if (st && st.shields > 0) setTimeout(() => { const o = sc.toScreen(0, -60); sc.shield(o.x, o.y + 40, 260 * sc.cam.z * 1.6, '#7dffcf'); }, 350);
    w.buildings.forEach((b, i) => { if (v.stages[i]) marks.push({ at: () => sc.slotScreen(i, 0.55), cls: 'aim', title: tx(b.name), icon: '', label: '★'.repeat(v.stages[i]), fn: () => Fl.aim(i) }); });
    if (!marks.length) marks.push({ at: () => sc.toScreen(0, -40), cls: 'aim', title: L('Sturm loslassen', 'Release storm'), label: L('Sturm loslassen', 'Release storm'), fn: () => Fl.fire(0, false) });
    pickBar(L('Tippe auf ein Bauwerk!', 'Tap a building!') + (st.shields > 0 ? L(' · 🛡️ Schutzschild aktiv', ' · 🛡️ Shield active') : ''), marks);
  };
  // Treffsicher: Ring zieht sich zusammen und weitet sich – tippen, wenn er im goldenen Kreis ist
  Fl.aim = function (b) {
    if (Fl.busy) return;
    if (quick()) { Fl.fire(b, false); return; }
    Fl.closePick(); const a = A(), sc = a.island;
    const el = h('div', { id: 'aimer' }, [h('div', { cls: 'core' }), h('div', { cls: 'ring' }), h('div', { cls: 'hint' }, L('Jetzt tippen!', 'Tap now!'))]);
    document.getElementById('ui').appendChild(el);
    const t0 = performance.now(); let raf = 0, done = false, k = 1;
    const tick = () => { const p = sc.slotScreen(b, 0.5), u = (performance.now() - t0) / 1000; k = 0.25 + 0.75 * Math.abs(Math.cos(u * 2.4)); el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; el.style.setProperty('--k', k.toFixed(3)); el.classList.toggle('sweet', k < 0.36); if (u > 4) shoot(); else raf = requestAnimationFrame(tick); };
    const shoot = () => { if (done) return; done = true; cancelAnimationFrame(raf); Fl.modal = null; const good = k < 0.36; el.classList.add(good ? 'ok' : 'meh'); setTimeout(() => el.remove(), 380); Fl.fire(b, good); };
    el.addEventListener('pointerdown', e => { e.preventDefault(); shoot(); });
    Fl.modal = act => { if (act === 'ok' || act === 'interact' || act === 'action') shoot(); return true; };
    tick();
  };
  // Ablauf: Sturmwolke zieht auf → Blitz → Treffer (Wackeln, Trümmer, Rauch) oder Schutzkuppel → Beute fliegt zur Münzanzeige
  Fl.fire = function (b, perfect) {
    if (Fl.busy) return; const g = G(), a = A(), id = Fl.target, c0 = g.s.coins;
    const res = g.attack(id, b);
    if (res.error) { a.after(); UI().toast(L('Geht nicht: ', 'Not possible: ') + res.error); return; }
    const bonus = perfect ? g.aimBonus() : (g.aimBonus && (g._aim = null), 0);
    a.cTween = true; a.after();
    Fl.busy = true; Fl.closePick();
    const sc = a.island, blocked = res.res === 'blocked', hit = res.res === 'damaged' || res.res === 'downgraded', bi = res.b >= 0 ? res.b : -1;
    const top = () => bi >= 0 ? sc.slotScreen(bi, 0.8) : sc.toScreen(0, -60), base = () => bi >= 0 ? sc.slotScreen(bi, 0) : sc.toScreen(0, 0);
    SW.Audio.sfx('attack'); a.haptic(30);
    if (bi >= 0) sc.focus(bi);
    const t1 = top();
    if (!quick()) sc.cloud(-160, t1.y - 220, t1.x, t1.y - 170, 1.9 / sp());
    const impact = () => {
      const p = top(), q = base(), z = sc.cam.z;
      flash(blocked ? '#bfffe8' : '#fff8d8'); sc.shake = blocked ? 0.3 : 0.7; a.haptic(blocked ? 30 : [50, 30, 80]);
      if (blocked) { SW.Audio.sfx('shield'); sc.bolt(p.x, p.y - 200, p.x, p.y - 40); sc.shield(q.x, q.y + 10, 190 * z * 1.3, '#7dffcf'); sc.burst(p.x, p.y - 40, { n: 40, col: '#ffffff', col2: '#7dffcf', sp: 300, up: 120, life: 0.7, star: true }); return; }
      SW.Audio.sfx('hit');
      sc.bolt(p.x - 10, p.y - 220, p.x, p.y); setTimeout(() => sc.bolt(p.x + 30, p.y - 220, p.x + 6, p.y + 10), 110);
      sc.burst(p.x, p.y, { n: 70, col: '#ffe066', col2: '#c58bff', sp: 380, up: 160, life: 1, sz: 7 });
      sc.ring(q.x, q.y, '#c58bff', 220 * z * 1.4);
      if (hit) { sc.burst(p.x, p.y + 20, { n: 26, col: '#8a7a90', col2: '#a08a7a', sp: 300, up: 260, life: 1.2, g: 700, sz: 10 }); sc.smoke(q.x, q.y - 30, 8, '#6d6a72'); }
      if (bi >= 0) { sc.hitBuilding(bi); const bv = g.botView(id); sc.setBuilding(bi, bv.stages[bi], bv.damaged[bi], false); }
    };
    const loot = () => {
      const at = top(), c = { x: Math.max(110, Math.min(innerWidth - 110, at.x)), y: Math.max(160, Math.min(innerHeight * 0.55, at.y - 30)) };
      const title = blocked ? L('ABGEWEHRT!', 'BLOCKED!') : res.res === 'miss' ? L('Daneben', 'Missed') : perfect && bonus ? L('VOLLTREFFER!', 'BULLSEYE!') : L('TREFFER!', 'HIT!');
      a.winShow(title, res.coins + bonus, blocked ? 'shield' : 'big', quick() ? 900 : 1700 / sp(), c);
      if (bonus) a.coinPop(c.x, c.y + 70, '🎯 +' + F(bonus), 'gold');
      if (res.coins) { SW.Audio.sfx('coin'); a.coinFly(blocked ? 8 : 20, c0, g.s.coins, c); } else { a.cTween = false; a.after(); }
    };
    const end = () => {
      Fl.busy = false;
      const t = blocked ? L('Ein Schutzschild hat den Sturm aufgefangen. Ein paar Münzen gab es trotzdem.', 'A shield caught the storm. You still got a few coins.') : res.res === 'miss' ? L('Der Sturm wirbelt über die leere Insel.', 'The storm swirls over the empty island.') : res.res === 'downgraded' ? L('Volltreffer – das Bauwerk verliert eine Stufe.', 'Direct hit – the building loses a stage.') : L('Treffer! Das Bauwerk ist beschädigt.', 'Hit! The building is damaged.');
      UI().dialog({ title: res.revenge ? L('Rache geglückt!', 'Revenge done!') : L('Sturmangriff', 'Storm attack'), img: SW.Pets.icon('storm', 128), text: t + '\n🪙 +' + F(res.coins + bonus) + (bonus ? L(' (inkl. 🎯 Treffsicher-Bonus)', ' (incl. 🎯 bullseye bonus)') : ''), buttons: [{ label: L('Zurück zur Walze', 'Back to the reels'), cls: 'gold', fn: () => { a.go('machine'); if (a.tut) a.tut.after('attack'); } }], noClose: true });
    };
    setTimeout(impact, ms(1500) + (quick() ? 50 : 0));
    setTimeout(loot, ms(2150) + (quick() ? 120 : 0));
    setTimeout(end, ms(3600) + (quick() ? 600 : 0));
  };
  // ---------- Schatzsuche ----------
  Fl.raid = function () {
    const g = G(), p = g.s.pending; if (!p || p.kind !== 'raid') return;
    if (p.target) { Fl.raidTarget(p.target); return; }
    const list = g.raidTargets();
    if (!list.length) { const r = g.skipPending(); A().after(); UI().toast(L('Niemand hat gerade Schätze. Trost: +🪙 ', 'Nobody has treasure right now. Consolation: +🪙 ') + F(r ? r.coins : 0)); return; }
    if (g.s.tutorial && !g.s.tutorial.done) { Fl.raidTarget(list[0].id); return; }
    targetList(L('Schatzsuche – wähle eine Insel', 'Treasure hunt – choose an island'), list, Fl.raidTarget, 'raid');
  };
  // Grabstellen, Mira und Schätze werden als Figuren in die Szene gezeichnet
  function digSprite(i) {
    return { draw(x, sc) {
      const [wx, wy] = SPOTS[i], p = sc.toScreen(wx, wy), z = sc.cam.z * 1.5, t = sc.t, st = Fl.spot && Fl.spot[i];
      x.save(); x.translate(p.x, p.y);
      if (st && st.dug) { P().ell(x, 0, 0, 34 * z, 12 * z); x.fillStyle = '#5a3a24'; x.fill(); P().ell(x, 0, -2 * z, 26 * z, 8 * z); x.fillStyle = '#3a2416'; x.fill(); }
      else { const k = 1 + Math.sin(t * 4 + i) * 0.06; x.scale(k, k); P().ell(x, 0, 0, 30 * z, 10 * z); x.fillStyle = 'rgba(80,40,20,.35)'; x.fill(); x.strokeStyle = '#2a1846'; x.lineWidth = 9 * z; x.lineCap = 'round'; x.beginPath(); x.moveTo(-14 * z, -12 * z); x.lineTo(14 * z, 6 * z); x.moveTo(14 * z, -12 * z); x.lineTo(-14 * z, 6 * z); x.stroke(); x.strokeStyle = Fl.hint === i ? '#ffd23c' : '#e8303c'; x.lineWidth = 5 * z; x.stroke(); }
      x.restore();
    } };
  }
  function lootSprite(i, kind) {
    const o = { u: 0, draw(x, sc) {
      const [wx, wy] = SPOTS[i], p = sc.toScreen(wx, wy), z = sc.cam.z * 1.5, y = p.y - (kind === 'empty' ? 30 : 70) * z * Math.min(1, o.u * 1.4);
      x.save(); x.translate(p.x, y); x.rotate(Math.sin(sc.t * 3) * 0.08); const s = 70 * z;
      if (kind === 'big') { x.translate(0, s * 0.4); SW.Pets.chest(x, 'gold', s * 1.2, true, sc.t); }
      else if (kind === 'relic') x.drawImage(SW.Symbols.symbol('relic', 96), -s / 2, -s / 2, s, s);
      else if (kind === 'mid') { x.drawImage(SW.Symbols.symbol('star', 96), -s / 2, -s / 2, s, s); }
      else { P().blob(x, 0, 0, s * 0.3, s * 0.22, 7, P().rand(i + 3), 0.3); P().fill(x, '#8a8fa0', true, 2.5); }
      x.restore();
    } };
    return o;
  }
  function foxSprite() {
    const d = SW.COMPANIONS.find(c => c.shape === 'fox') || SW.COMPANIONS[0];
    const o = { wx: 0, wy: 40, hop: 0, dig: 0, flip: 1, draw(x, sc) {
      const p = sc.toScreen(o.wx, o.wy), z = sc.cam.z * 1.5;
      x.save(); x.translate(p.x, p.y - o.hop * 40 * z); x.scale(o.flip, 1); if (o.dig) x.rotate(0.35 + Math.sin(sc.t * 30) * 0.12);
      SW.Pets.draw(x, d, 120 * z, sc.t); x.restore();
    } };
    return o;
  }
  Fl.raidTarget = function (id) {
    const g = G(), a = A(), r = g.raidStart(id); a.after();
    if (r.error) { UI().toast(r.error); a.go('machine'); return; }
    const v = g.botView(id); a.showTarget(v); Fl.target = id; Fl.mode = 'raid';
    const sc = a.island; Fl.cleanRaid();
    Fl.spot = {}; Fl.found = {}; Fl.hint = -1; Fl.sprites = [];
    for (let i = 0; i < 6; i++) Fl.sprites.push(sc.sprite(digSprite(i)));
    Fl.fox = sc.sprite(foxSprite()); Fl.sprites.push(Fl.fox);
    r.picks.forEach(i => { Fl.spot[i] = { dug: true }; });
    Fl.raidBar(r);
  };
  Fl.raidBar = function (r) {
    const g = G(), p = g.s.pending, picks = p ? p.picks : [], sc = A().island;
    if (r && r.hint >= 0) Fl.hint = r.hint;
    const marks = SPOTS.map((s, i) => ({ at: () => { const q = sc.toScreen(s[0], s[1]); return { x: q.x, y: q.y - 6 }; }, cls: 'dig' + (picks.includes(i) ? ' done' : '') + (Fl.hint === i ? ' hint' : ''), off: picks.includes(i), title: L('Stelle ', 'Spot ') + (i + 1), icon: picks.includes(i) ? (Fl.found[i] || '·') : '', fn: () => Fl.dig(i) }));
    pickBar(L(`Grabe! Noch ${3 - picks.length} von 3`, `Dig! ${3 - picks.length} of 3 left`) + (p && p.got ? ' · 🪙 ' + F(p.got) : '') + (Fl.hint >= 0 ? L(' · Mira wittert etwas am goldenen X', ' · Mira smells something at the golden X') : ''), marks);
  };
  // Mira hüpft zur Stelle, gräbt, der Fund steigt aus dem Boden, Münzen fliegen zur Anzeige
  Fl.dig = function (i) {
    if (Fl.busy) return; const g = G(), a = A(), c0 = g.s.coins, r = g.raidDig(i);
    if (r.error) { a.after(); return; }
    a.cTween = true; a.after();
    Fl.busy = true; Fl.closePick();
    const sc = a.island, fox = Fl.fox, [hx, hy] = SPOTS[i], sx = fox.wx, sy = fox.wy, tx0 = hx + (hx > sx ? -46 : 46), ty0 = hy + 6, hops = Math.max(1, Math.min(4, Math.round(Math.hypot(tx0 - sx, ty0 - sy) / 110)));
    fox.flip = hx > sx ? 1 : -1;
    const sym = r.kind === 'empty' ? '·' : r.kind === 'relic' ? '🔷' : r.kind === 'big' ? '💰' : '🪙';
    const hole = () => sc.toScreen(hx, hy);
    const reveal = () => {
      Fl.spot[i] = { dug: true }; Fl.found[i] = sym; fox.dig = 0;
      const lo = sc.sprite(lootSprite(i, r.kind)); Fl.sprites.push(lo);
      const good = r.kind !== 'empty', q = hole();
      sc.burst(q.x, q.y, { n: 30, col: '#9a7a50', col2: '#6b5236', sp: 220, up: 220, life: 0.8, g: 600, sz: 7 });
      sc.anim(quick() ? 0.05 : 0.7 / sp(), u => { lo.u = u; }, () => {
        const top = hole(), at = { x: Math.max(110, Math.min(innerWidth - 110, top.x)), y: Math.max(170, top.y - 120) };
        if (good) { SW.Audio.sfx(r.kind === 'big' ? 'big' : 'coin'); sc.burst(top.x, top.y - 60, { n: r.kind === 'big' ? 90 : 50, col: r.kind === 'relic' ? '#7fe8ff' : '#ffd75e', col2: '#fff4c2', sp: 320, up: 200, life: 1.1, star: true }); sc.ring(top.x, top.y, '#ffd75e', 160); if (r.kind === 'big') A().confetti(); }
        else SW.Audio.sfx('error');
        a.winShow(good ? (r.kind === 'big' ? L('GROSSER SCHATZ!', 'BIG TREASURE!') : r.kind === 'relic' ? '🔷 +' + (r.relics || 1) : L('Münzen!', 'Coins!')) : L('Nur ein Stein …', 'Just a rock …'), r.coins, r.kind === 'big' ? 'big' : '', quick() ? 900 : 1500 / sp(), at);
        if (r.coins) a.coinFly(r.kind === 'big' ? 24 : 12, c0, g.s.coins, at); else { a.cTween = false; a.after(); }
        setTimeout(() => {
          Fl.busy = false;
          if (r.done) {
            UI().dialog({ title: L('Schatzsuche beendet', 'Treasure hunt complete'), img: SW.Pets.chestUrl('gold', 160, true), text: L('Beute: 🪙 ', 'Loot: 🪙 ') + F(r.total) + (r.chest ? L('\nBeide großen Schätze gefunden – eine Holztruhe dazu!', '\nFound both big treasures – plus a wooden chest!') : ''), noClose: true, buttons: [{ label: L('Zurück zur Walze', 'Back to the reels'), cls: 'gold', fn: () => { Fl.cleanRaid(); a.go('machine'); if (a.tut) a.tut.after('raid'); if (r.chest) setTimeout(() => SW.Flows.chest('holz'), 400); } }] });
          } else Fl.raidBar(null);
        }, quick() ? 400 : 1300 / sp());
      });
    };
    const dig = () => { SW.Audio.sfx('dig'); fox.dig = 1; let n = 0; sc.anim(quick() ? 0.05 : 0.8 / sp(), u => { if (u * 5 > n) { n++; const q = hole(); sc.burst(q.x, q.y - 4, { n: 10, col: '#9a7a50', col2: '#6b5236', sp: 160, up: 200, life: 0.6, g: 700, sz: 6 }); if (n === 3) SW.Audio.sfx('dig'); } }, reveal); };
    sc.anim(quick() ? 0.05 : 0.3 * hops / sp(), u => { fox.wx = sx + (tx0 - sx) * u; fox.wy = sy + (ty0 - sy) * u; fox.hop = Math.abs(Math.sin(u * Math.PI * hops)); }, () => { fox.wx = tx0; fox.wy = ty0; fox.hop = 0; dig(); });
  };
  Fl.cleanRaid = function () { const sc = A().island; if (Fl.sprites) Fl.sprites.forEach(s => sc.unsprite(s)); Fl.sprites = null; Fl.fox = null; Fl.spot = null; };
  Fl.pick = function (x, y) {
    const a = A(), sc = a.island;
    if (Fl.mode === 'raid' && Fl.spot) { for (let i = 0; i < 6; i++) { const q = sc.toScreen(SPOTS[i][0], SPOTS[i][1]); if (Math.hypot(q.x - x, q.y - y) < 50) { const p = G().s.pending; if (p && !p.picks.includes(i)) Fl.dig(i); return true; } } }
    if (Fl.mode === 'attack' && Fl.mk) { const b = sc.pick(x, y); if (b >= 0) { const v = G().botView(Fl.target); if (v.stages[b] > 0) Fl.aim(b); return true; } }
    return false;
  };
  // ---------- Truhe ----------
  function overlay(cls) { const o = h('div', { cls: 'ovl ' + (cls || '') }); document.getElementById('ui').appendChild(o); requestAnimationFrame(() => o.classList.add('in')); return o; }
  Fl.chest = function (type) {
    const g = G(), a = A(), res = g.openChest(type); a.after();
    if (res.error) { UI().toast(L('Keine Truhe dieser Art.', 'No chest of this kind.')); return; }
    UI().closeSheet(true); SW.Audio.sfx('chest');
    const o = overlay('chestov'), img = h('img', { cls: 'chestimg', src: SW.Pets.chestUrl(type, 320), alt: '' }), title = h('h2', null, tx(SW.CHESTS[type].name));
    const grid = h('div', { cls: 'cgrid' }), hint = h('p', { cls: 'tap' }, L('Tippen zum Öffnen', 'Tap to open'));
    o.appendChild(h('div', { cls: 'rays' })); o.appendChild(title); o.appendChild(img); o.appendChild(grid); o.appendChild(hint);
    let stage = 0; const tm = [];
    const open = () => {
      if (stage) return; stage = 1; o.classList.add('open'); img.src = SW.Pets.chestUrl(type, 320, true); SW.Audio.sfx('big'); a.haptic([30, 30, 60]); hint.textContent = '';
      const anim = !a.set.reducedMotion;
      res.cards.forEach((x, i) => {
        const c = x.card, el = h('div', { cls: 'card' + (anim ? ' fly' : '') + (c.r >= 2 ? ' rare' : '') + (c.r === 3 ? ' epic' : ''), style: '--d:' + (0.25 + i * 0.22) + 's;border-color:' + SW.RARITY[c.r].col }, [h('img', { src: SW.Symbols.cardUrl(c, 200), alt: '' }), x.isNew ? h('span', { cls: 'n' }, L('NEU', 'NEW')) : null, h('span', { cls: 'cap' }, tx(c.name)), h('span', { cls: 'rar', style: 'background:' + SW.RARITY[c.r].col }, tx(SW.RARITY[c.r].name))]);
        grid.appendChild(el);
        if (anim) tm.push(setTimeout(() => SW.Audio.sfx(c.r >= 2 ? 'win' : 'coin'), 400 + i * 220));
      });
      const albums = res.cards.filter(x => x.album).map(x => x.album);
      const fin = h('div', { cls: 'acts' }, [albums.length ? h('p', { cls: 'warn' }, L('Album komplett! ', 'Album complete! ') + UI().rwText(albums[0])) : null, btn(L('Super!', 'Great!'), () => close(), 'gold')]);
      o.appendChild(fin); setTimeout(() => { const b = fin.querySelector('button'); if (b && SW.Input.lastKind !== 'pointer') b.focus(); }, 50);
    };
    const close = () => { tm.forEach(clearTimeout); Fl.modal = null; o.classList.remove('in'); setTimeout(() => o.remove(), 300); if (a.tut) a.tut.after('chest'); };
    o.addEventListener('click', e => { if (!stage) open(); else if (e.target === o || e.target.closest('.cgrid')) { tm.forEach(clearTimeout); grid.querySelectorAll('.card.fly').forEach(c => c.style.setProperty('--d', '0s')); } });
    Fl.modal = act => { if (act === 'ok' || act === 'interact') { if (!stage) open(); else close(); } else if (act === 'back' && stage) close(); return true; };
    if (a.set.skip) open();
  };
  // ---------- Tagesrad ----------
  function prizeText(pz, got) {
    const g = G(), b = g.base();
    if (pz.spins) return '⚡ +' + pz.spins; if (pz.coins) return '🪙 ' + F(got && got.coins || b * pz.coins); if (pz.relics) return '🔷 +' + pz.relics;
    if (pz.shield) return '🛡️ +1'; if (pz.snacks) return '🍪 +' + pz.snacks; if (pz.chest) return '🎁 ' + tx(SW.CHESTS[pz.chest].name); return '?';
  }
  Fl.wheel = function (manual) {
    const g = G(), a = A();
    if (!g.wheelReady()) { if (manual) UI().toast(L('Das Tagesrad dreht sich morgen wieder.', 'The daily wheel spins again tomorrow.')); return; }
    if (document.querySelector('.wheelov')) return;
    const o = overlay('wheelov'), N = SW.WHEEL.length, size = Math.min(340, innerWidth * 0.82);
    const [cv, x] = P().canvas(size * P().dpr()); cv.className = 'wheel'; cv.style.width = cv.style.height = size + 'px';
    const cols = ['#ff6b6b', '#ffcc2a', '#3fd8e8', '#7bd88f', '#c58bff', '#ff9a3a', '#ff8ad0', '#6b9aff'];
    (function paint() { const s = cv.width, c = s / 2, r = c * 0.94; x.clearRect(0, 0, s, s); for (let i = 0; i < N; i++) { const a0 = -Math.PI / 2 + (i - 0.5) * Math.PI * 2 / N, a1 = a0 + Math.PI * 2 / N; x.beginPath(); x.moveTo(c, c); x.arc(c, c, r, a0, a1); x.closePath(); x.fillStyle = P().rad(x, c, c, r * 0.2, r, [P().shade(cols[i], 0.4), cols[i], P().shade(cols[i], -0.2)]); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = s * 0.008; x.stroke(); x.save(); x.translate(c, c); x.rotate(a0 + Math.PI / N + Math.PI / 2); x.fillStyle = '#2a1846'; x.font = '800 ' + Math.round(s * 0.05) + 'px Fredoka, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText(prizeText(SW.WHEEL[i].prize), 0, -r * 0.68); x.restore(); } P().ell(x, c, c, r, r); x.lineWidth = s * 0.035; x.strokeStyle = '#ffd23c'; x.stroke(); for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2; P().gem(x, c + Math.cos(an) * r, c + Math.sin(an) * r, s * 0.014, i % 2 ? '#ffffff' : '#ffd23c'); } P().gem(x, c, c, s * 0.08, '#ff5a6a'); })();
    const wrap = h('div', { cls: 'wwrap' }, [cv, h('i', { cls: 'pin' })]);
    const go = btn(L('DREHEN!', 'SPIN!'), () => spin(), 'gold big');
    o.appendChild(h('h2', null, L('Tagesrad', 'Daily wheel'))); o.appendChild(h('p', { cls: 'sub' }, g.s.daily.bonus ? L('Dein Zusatzpreis für heute', 'Your extra prize for today') : L('Tagesbonus + ein Zusatzpreis', 'Daily bonus + an extra prize'))); o.appendChild(wrap); o.appendChild(h('div', { cls: 'acts' }, [go]));
    let spun = false;
    const spin = () => {
      if (spun) return; spun = true; go.disabled = true;
      const r = g.dailyWheel(); a.after(); if (!r) { close(); return; }
      const turns = quick() ? 0 : 5, target = -(r.idx * 360 / N) + (Math.random() - 0.5) * (360 / N) * 0.6, deg = turns * 360 + target;
      SW.Audio.sfx('spin');
      const an = cv.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(' + deg + 'deg)' }], { duration: quick() ? 200 : 3800, easing: 'cubic-bezier(.12,.7,.15,1)', fill: 'forwards' });
      let last = 0; const tick = () => { if (an.playState !== 'running') return; const cur = parseFloat(getComputedStyle(cv).transform.split(',')[1]) || 0; const seg = Math.floor(Math.asin(Math.max(-1, Math.min(1, cur))) * 10); if (seg !== last) { last = seg; SW.Audio.sfx('tick'); } requestAnimationFrame(tick); }; tick();
      an.onfinish = () => {
        SW.Audio.sfx('big'); a.haptic([30, 30, 60]); A().confetti();
        const pz = SW.WHEEL[r.idx].prize, lines = [];
        if (r.daily) lines.push(L('Tagesbonus: ⚡ +', 'Daily bonus: ⚡ +') + r.daily.spins + ' · 🪙 ' + F(r.daily.coins));
        lines.push(L('Glücksfeld: ', 'Lucky field: ') + prizeText(pz, r.got));
        o.querySelector('.acts').replaceWith(h('div', { cls: 'acts' }, [h('div', { cls: 'prize' }, lines.map(t => h('div', null, t))), btn(L('Einsammeln', 'Collect'), () => close(), 'gold big')]));
        if (r.got.coins || (r.daily && r.daily.coins)) a.coinFly(16, G().s.coins - (r.got.coins || 0) - (r.daily ? r.daily.coins : 0), G().s.coins, { x: innerWidth / 2, y: innerHeight / 2 });
        setTimeout(() => { const b = o.querySelector('.acts button'); if (b) b.focus(); }, 50);
      };
    };
    const close = () => { Fl.modal = null; o.classList.remove('in'); setTimeout(() => o.remove(), 300); a.after(); };
    Fl.modal = act => { if (act === 'ok' || act === 'interact') { if (!spun) spin(); else if (!go.isConnected || go.disabled) { const b = o.querySelector('.acts button'); if (b && !b.disabled) b.click(); } } else if (act === 'back' && !spun) close(); return true; };
    if (!g.s.daily.bonus) o.appendChild(h('p', { cls: 'note' }, L('Jeder Tag: Tagesbonus und ein Feld vom Rad – ohne Echtgeld.', 'Every day: daily bonus plus one wheel field – no real money.')));
    else o.appendChild(btn(L('Später', 'Later'), () => close(), 'ghost small'));
  };
  // ---------- Luftschiff-Reise ----------
  Fl.voyage = function (from, to, cb) {
    const a = A(), W = SW.WORLDS, o = overlay('voyage');
    const [cv, x] = P().canvas(innerWidth * P().dpr(), innerHeight * P().dpr()); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    o.appendChild(cv); o.appendChild(h('div', { cls: 'vtxt' }, [h('small', null, L('Reise zur nächsten Insel', 'Travelling to the next island')), h('b', null, W[to].n + '. ' + tx(W[to].name))]));
    const A0 = SW.Scene.thumb(W[from], [5, 5, 5, 5, 5], 320), B0 = SW.Scene.thumb(W[to], [0, 0, 0, 0, 0], 320), d = P().dpr(), Wd = cv.width / d, Hd = cv.height / d;
    const dur = a.set.reducedMotion ? 0.6 : 3.2 / sp(); let t0 = 0, done = false;
    const fin = () => { if (done) return; done = true; o.classList.remove('in'); setTimeout(() => o.remove(), 300); if (cb) cb(); };
    const step = now => {
      if (done) return; if (!t0) t0 = now; const u = Math.min(1, (now - t0) / 1000 / dur), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = P().lin(x, 0, 0, 0, Hd, [P().shade(W[to].pal.sky, -0.2), W[to].pal.sky, W[to].pal.horizon]); x.fillRect(0, 0, Wd, Hd);
      for (let i = 0; i < 9; i++) { const cx = ((i * 260 - e * 900) % (Wd + 400) + Wd + 400) % (Wd + 400) - 200, cy = Hd * (0.2 + (i % 4) * 0.2); x.globalAlpha = 0.85; x.fillStyle = '#fff'; P().ell(x, cx, cy, 80, 28); x.fill(); P().ell(x, cx + 40, cy - 14, 50, 26); x.fill(); x.globalAlpha = 1; }
      const s = Math.min(Wd, Hd) * 0.5; x.drawImage(A0, Wd * 0.25 - e * Wd * 0.8 - s / 2, Hd * 0.55 - s / 2, s, s); x.drawImage(B0, Wd * 1.05 - e * Wd * 0.8 - s / 2, Hd * 0.55 - s / 2, s, s);
      SW.Scene.airship(x, Wd * 0.5, Hd * 0.38 + Math.sin(u * 12) * 8, Math.min(Wd, Hd) / 380, now / 1000);
      if (u < 1) requestAnimationFrame(step); else setTimeout(fin, 250);
    };
    requestAnimationFrame(step); o.addEventListener('click', fin); Fl.modal = act => { if (act === 'ok' || act === 'back') fin(); return true; };
    const restore = cb; cb = () => { Fl.modal = null; restore && restore(); };
  };
  // ---------- Insel abgeschlossen ----------
  Fl.islandDone = function () {
    const g = G(), a = A(), w = g.world(), lines = SW.STORY.islandDone;
    if (!g.islandComplete() || Fl.doneOpen) return; Fl.doneOpen = true; setTimeout(() => { Fl.doneOpen = false; }, 1500);
    SW.Audio.sfx('island'); a.confetti(); const o = a.island.toScreen(0, -120); a.island.burst(o.x, o.y, { n: 120, col: w.pal.glow, col2: '#ffffff', sp: 500, up: 300, life: 2, star: true });
    const rew = g.completeIsland(); a.after();
    if (rew.error) return;
    const txt = SW.fill(tx(lines[(w.n - 1) % lines.length]), { island: tx(w.name) });
    UI().dialog({ title: L('Insel wiederhergestellt!', 'Island restored!'), img: SW.Scene.thumb(w, [5, 5, 5, 5, 5], 220).toDataURL(), text: txt + '\n' + UI().rwText(rew), noClose: true, buttons: [{ label: rew.ending ? L('Zum Finale', 'To the finale') : L('Weiterreisen', 'Travel on'), cls: 'gold', fn: () => {
      if (rew.ending) { Fl.finale(); return; }
      a.travel(w.n - 1, rew.next - 1, () => {
        const nw = g.world(), ch = g.chapter(nw.n);
        const chStart = (nw.n - 1) % 5 === 0 && SW.CHAPTERS[ch];
        UI().dialog({ title: nw.n + '. ' + tx(nw.name), text: (chStart ? L('Kapitel ', 'Chapter ') + (ch + 1) + ': ' + tx(SW.CHAPTERS[ch].name) + '\n' + tx(SW.CHAPTERS[ch].intro) + '\n' : '') + tx(nw.story), buttons: [{ label: L('Los geht’s!', 'Let’s go!'), cls: 'gold', fn: () => { if (a.tut) a.tut.after('island'); } }] });
      });
    } }] });
  };
  Fl.story = function (lines, done) {
    let i = 0;
    const next = () => {
      if (i >= lines.length) { if (done) done(); return; }
      const l = lines[i++], kivi = l.who === 'kivi';
      UI().dialog({ title: kivi ? 'Kivi' : l.who, img: kivi ? A().kiviImg() : null, text: SW.lang === 'en' ? l.en : l.de, noClose: true,
        buttons: [{ label: i < lines.length ? L('Weiter', 'Next') : L('Los!', 'Go!'), cls: 'gold', fn: next }].concat(i < lines.length ? [{ label: L('Überspringen', 'Skip'), cls: 'ghost', fn: () => { i = lines.length; next(); } }] : []) });
    };
    next();
  };
  Fl.finale = function () {
    const a = A(); a.go('atlas');
    Fl.story(SW.STORY.ending, () => UI().dialog({ title: L('Das Sternenherz leuchtet!', 'The Star Heart shines!'), text: tx(SW.STORY.ngplus), noClose: true,
      buttons: [{ label: L('Neues Spiel+ starten', 'Start New Game+'), cls: 'gold', fn: () => a.newGamePlus() }, { label: L('Später', 'Later'), fn: () => a.go('machine') }] }));
  };
  SW.Flows = Fl;
})(globalThis.SW = globalThis.SW || {});
