/* RicoReWi World – Snacks in der Hand: Popcorn, Nachos mit Käse-Dip, Getränk, Hotdog, Eis.
 * Man hält sie wirklich in der rechten Hand (auch andere Spieler sehen das), isst Bissen für Bissen (Hand zum Mund),
 * genießt im Sitzen automatisch und kann sie abstellen (im Kino auf die Ablage am Sitz) und wieder nehmen. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  let C, T, E;
  const KINDS = {
    popcorn: { name: 'Popcorn', icon: '🍿', price: 2, bites: 6, needs: { hunger: 4, fun: 3 }, mood: 'fullbelly' },
    nachos: { name: 'Nachos mit Käse-Dip', icon: '🧀', price: 3, bites: 6, needs: { hunger: 6, fun: 2 }, mood: 'fullbelly' },
    drink: { name: 'Getränk', icon: '🥤', price: 2, bites: 5, needs: { hunger: 2, comfort: 3 }, mood: null },
    hotdog: { name: 'Hotdog', icon: '🌭', price: 3, bites: 4, needs: { hunger: 9 }, mood: 'fullbelly' },
    icecream: { name: 'Eis', icon: '🍦', price: 2, bites: 4, needs: { hunger: 3, fun: 4 }, mood: null }
  };
  // ---------------------------------------------------------------- Modelle (einmal gebaut, dann geklont)
  const proto = {};
  function stripeTex(a, b) { return E.canvasTex(64, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 8, 0, 8, h); } }); }
  function model(k) {
    if (proto[k]) return proto[k].clone();
    const g = new T.Group(), M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {}));
    if (k === 'popcorn') {
      const box = new T.Mesh(new T.CylinderGeometry(0.075, 0.055, 0.17, 12, 1, true), new T.MeshStandardMaterial({ map: stripeTex('#d4142a', '#ffffff'), side: T.DoubleSide, roughness: 0.6 })); box.position.y = 0.085; g.add(box);
      const bot = new T.Mesh(new T.CircleGeometry(0.055, 12), M('#d4142a')); bot.rotation.x = Math.PI / 2; bot.position.y = 0.001; g.add(bot);
      const pg = new T.IcosahedronGeometry(0.022, 0), pm = M('#fff1b8', { roughness: 0.9 });
      for (let i = 0; i < 22; i++) { const q = new T.Mesh(pg, pm), a = i * 2.4, r = 0.055 * Math.sqrt((i % 11) / 11); q.position.set(Math.cos(a) * r, 0.17 + (i > 10 ? 0.03 : 0) + Math.random() * 0.015, Math.sin(a) * r); q.rotation.set(i, i * 2, 0); g.add(q); }
    } else if (k === 'nachos') {
      const tray = new T.Mesh(new T.BoxGeometry(0.19, 0.035, 0.13), M('#202020')); tray.position.y = 0.017; g.add(tray);
      const cg = new T.ConeGeometry(0.035, 0.004, 3), cm = M('#f2b630', { roughness: 0.8 });
      for (let i = 0; i < 14; i++) { const c = new T.Mesh(cg, cm); c.position.set(-0.07 + (i % 5) * 0.03, 0.04 + Math.floor(i / 5) * 0.008, -0.04 + ((i * 7) % 5) * 0.018); c.rotation.set(0.3 * (i % 3), i, 0.2); g.add(c); }
      const dip = new T.Mesh(new T.CylinderGeometry(0.03, 0.026, 0.035, 12), M('#f0f0f0')); dip.position.set(0.06, 0.05, 0.03); g.add(dip);
      const ch = new T.Mesh(new T.CylinderGeometry(0.027, 0.027, 0.005, 12), M('#ffb21a', { roughness: 0.3 })); ch.position.set(0.06, 0.067, 0.03); g.add(ch);
    } else if (k === 'drink') {
      const cup = new T.Mesh(new T.CylinderGeometry(0.045, 0.035, 0.18, 14), new T.MeshStandardMaterial({ map: stripeTex('#ff3df0', '#22d3ee'), roughness: 0.5 })); cup.position.y = 0.09; g.add(cup);
      const lid = new T.Mesh(new T.CylinderGeometry(0.048, 0.048, 0.012, 14), M('#ffffff', { roughness: 0.4 })); lid.position.y = 0.185; g.add(lid);
      const straw = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.12, 6), M('#ffd45a')); straw.position.set(0.012, 0.24, 0); straw.rotation.z = -0.15; g.add(straw);
    } else if (k === 'hotdog') {
      const bun = new T.Mesh(T.CapsuleGeometry ? new T.CapsuleGeometry(0.03, 0.12, 4, 8) : new T.CylinderGeometry(0.03, 0.03, 0.17, 10), M('#d99a4e')); bun.rotation.z = Math.PI / 2; bun.position.y = 0.03; g.add(bun);
      const s = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.2, 8), M('#a8361f', { roughness: 0.5 })); s.rotation.z = Math.PI / 2; s.position.y = 0.055; g.add(s);
      const m = new T.Mesh(new T.BoxGeometry(0.15, 0.004, 0.01), M('#ffd21a')); m.position.y = 0.073; g.add(m);
    } else {
      const cone = new T.Mesh(new T.ConeGeometry(0.03, 0.11, 12), M('#d9a35a', { roughness: 0.9 })); cone.rotation.x = Math.PI; cone.position.y = 0.055; g.add(cone);
      const s1 = new T.Mesh(new T.SphereGeometry(0.035, 12, 10), M('#ffc8de', { roughness: 0.6 })); s1.position.y = 0.125; g.add(s1);
      const s2 = new T.Mesh(new T.SphereGeometry(0.028, 12, 10), M('#7a4a2a', { roughness: 0.6 })); s2.position.y = 0.17; g.add(s2);
    }
    g.traverse(o => { if (o.isMesh) { o.castShadow = E.q > 0; } });
    proto[k] = g; return g.clone();
  }
  // ---------------------------------------------------------------- in der Hand mitführen (Spieler und andere)
  const v = () => new T.Vector3(), q = () => new T.Quaternion();
  let _v, _q, _e;
  function follow(p) {
    const k = p.hold || '';
    if (p._snackK !== k) { if (p._snack) { p._snack.parent && p._snack.parent.remove(p._snack); p._snack = null; } p._snackK = k; if (k && KINDS[k]) p._snack = model(k); }
    if (!p._snack) return;
    const r = p.fig && p.fig.root; if (!r || !r.parent) return;
    if (p._snack.parent !== r.parent) r.parent.add(p._snack);
    p._snack.visible = r.visible;
    const h = p._hand || (p._hand = r.getObjectByName('hand_r')); if (!h) return;
    _v = _v || v(); _q = _q || q(); _e = _e || new T.Euler();
    h.getWorldPosition(_v); r.getWorldQuaternion(_q);
    // aufrecht halten, nur mit der Blickrichtung drehen; etwas vor die Handfläche
    _e.setFromQuaternion(_q, 'YXZ'); const yaw = _e.y;
    p._snack.position.set(_v.x + Math.sin(yaw) * 0.04, _v.y - 0.05, _v.z + Math.cos(yaw) * 0.04);
    p._snack.rotation.set(0, yaw, 0);
    if (p.eatT > 0) p._snack.rotation.x = -Math.sin(Math.min(1, p.eatT / 0.9) * Math.PI) * 0.5;
  }
  // ---------------------------------------------------------------- essen, genießen, abstellen
  const placed = [];
  let autoT = 4;
  function bite(manual) {
    const p = C.G.player, k = KINDS[p.hold]; if (!k) return;
    if (p.eatT > 0) return;
    p.eatT = 1.1; p.bites = (p.bites == null ? k.bites : p.bites) - 1;
    if (RW.Life && RW.Life.addNeeds) RW.Life.addNeeds(k.needs); else if (RW.Life && RW.Life.effect) RW.Life.effect(k.needs, null);
    C.sfx(k.icon === '🥤' ? 420 : 620);
    if (manual) C.bubble(p, k.icon + ' ' + ['Mmh!', 'Lecker!', 'Hmm …', 'Yummy!'][Math.floor(Math.random() * 4)], 1.6);
    if (p.bites <= 0) setTimeout(() => { if (p.hold) { C.toast(k.icon + ' ' + k.name + ' aufgegessen!'); if (k.mood && RW.Life) RW.Life.addMood(k.mood); give(''); } }, 900);
  }
  function give(kind) {
    const p = C.G.player; p.hold = kind || ''; p.bites = kind ? KINDS[kind].bites : null; p.eatT = 0; C.renderCmd();
  }
  function buy(kind) {
    const k = KINDS[kind]; if (!k) return false;
    if (C.S.sparks < k.price) { C.toast('Dir fehlen ' + (k.price - C.S.sparks) + ' Funken ✨'); return false; }
    C.S.sparks -= k.price; C.hud(); C.save();
    if (C.G.player.hold) dropAt(C.G.player);
    give(kind); C.toast(k.icon + ' ' + k.name + ' in der Hand – zum Essen „Essen“ wählen, im Sitzen genießt du von allein.', 4000); return true;
  }
  function shopChoice(title, kinds) {
    RW.Life.choice(title, 'Was darf es sein? Du hältst es dann in der Hand.', kinds.map(kd => ({ label: KINDS[kd].icon + ' ' + KINDS[kd].name + ' (' + KINDS[kd].price + ' ✨)', run: () => { C.openPanel(null); buy(kd); } })));
  }
  /** Abstellen: im Kino auf die Ablage des Sitzes, sonst vor einem auf den Boden/Tisch */
  function dropAt(p, spot) {
    const k = p.hold; if (!k) return; const a = C.G.area; if (!a) return;
    const m = model(k), s = spot || { x: p.pos.x + Math.sin(p.ry) * 0.6, y: 0, z: p.pos.z + Math.cos(p.ry) * 0.6 };
    m.position.set(s.x, s.y, s.z); a.group.add(m);
    const it = { x: s.x, z: s.z, r: 1.1, kind: 'snackPick', label: KINDS[k].icon + ' ' + KINDS[k].name + ' nehmen', snack: k, bites: p.bites, mesh: m, area: a };
    a.inter.push(it); placed.push(it); give('');
  }
  function pick(it) {
    const a = C.G.area; if (C.G.player.hold) dropAt(C.G.player);
    a.group.remove(it.mesh); a.inter.splice(a.inter.indexOf(it), 1); placed.splice(placed.indexOf(it), 1);
    give(it.snack); C.G.player.bites = it.bites;
  }
  function cmds() {
    const p = C.G.player, k = KINDS[p.hold]; if (!k) return [];
    const out = [{ icon: k.icon, label: k.name + ' essen', run: () => bite(true) }];
    const seat = C.G.act && C.G.act.sl && C.G.act.extra && C.G.act.extra.shelf;
    out.push({ icon: '⬇️', label: seat ? 'Auf die Ablage stellen' : 'Abstellen', run: () => dropAt(p, seat || null) });
    return out;
  }
  RW.Snacks = {
    init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; },
    KINDS, model, follow, cmds, buy, shopChoice, give,
    tick(dt) {
      const p = C.G.player; if (!p) return;
      if (p.eatT > 0) p.eatT = Math.max(0, p.eatT - dt);
      // im Sitzen genießt man von allein (alle paar Sekunden ein Bissen)
      if (p.hold && p.pose === 'sit') { autoT -= dt; if (autoT <= 0) { autoT = 6 + Math.random() * 5; bite(false); } } else autoT = 3;
      follow(p);
    },
    act(it) { if (it.kind === 'snackPick') { pick(it); return true; } if (it.kind === 'snackShop') { shopChoice(it.title || '🍿 Snacks', it.kinds || ['popcorn', 'nachos', 'drink']); return true; } return false; },
    onEnter(a) { for (let i = placed.length - 1; i >= 0; i--) if (placed[i].area !== a && !placed[i].area.group.parent) { /* bleibt im alten Bereich liegen */ } }
  };
})(typeof window !== 'undefined' ? window : globalThis);
