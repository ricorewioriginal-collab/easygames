/* RicoReWi World – Tanzen überall: Tanzleiste mit allen Tänzen, „Tanz der Stunde“ in den Clubs (alle tanzen dasselbe, für alle Spieler gleich),
 *  Tanztruppen und Revuen in der Stadt, Publikum vor den Bühnen. Bewegungen: js/tanz.js, Bühnenshow: js/show.js. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}; const $ = id => document.getElementById(id); let C, T, E, G, S, X, open = false, crowd = false, hd = null; const SLOT = 26, now = () => X.now();
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  /** Tanz der Stunde: wechselt alle 26 Sekunden, je Ort eigene Reihenfolge, nie zweimal hintereinander */
  function dran(ort) { const n = X.LIST.length, i = Math.floor(now() / SLOT), h = hash(ort) % n; return 't_' + X.LIST[(h + i * 5) % n]; }
  const ort = () => { const a = G.area; return a.id === 'city' ? 'stadt' : a.id; }, rest = () => SLOT - now() % SLOT;
  function tanz(n) { const p = G.player; if (G.drive || G.ride || G.act || p.swimming || G.busy) return; crowd = n === 'crowd'; const id = crowd ? dran(G.area.id === 'city' && nah ? nah.id : ort()) : n; p.emote = { id, anim: id, loop: true, crowd }; p.emoteT = 1e9; p.fig.play(id); C.quest('emote', 1); S.taenze = S.taenze || []; const k = id.slice(2); if (!crowd && !S.taenze.includes(k)) { S.taenze.push(k); C.save(); if (S.taenze.length === 10) C.spark(15, 'Zehn Tänze ausprobiert'); } draw(); }
  // ---------------------------------------------------------------- Tanzleiste
  function draw() { const p = G.player, a = p.emote && p.emote.anim; $('tzList').innerHTML = [['crowd', 'Mit der Crowd', '']].concat(X.LIST.map(k => ['t_' + k, X.M[k].name, X.M[k].neu])).map(([k, n, neu]) => `<button type="button" data-t="${k}" class="${k === 'crowd' ? 'cr' : ''}${(k === 'crowd' ? crowd : !crowd && a === k) ? ' on' : ''}"><b>${n}</b>${neu ? '<em>viral</em>' : ''}</button>`).join(''); }
  function zeig(v) { open = v; $('tzBar').hidden = !v; document.documentElement.classList.toggle('tanz-on', v); if (v) { draw(); if (G.cam) { cam = { yaw: G.cam.yaw, dist: G.cam.dist, pitch: G.cam.pitch }; G.cam.yaw = G.player.ry; G.cam.dist = Math.min(5.2, G.cam.dist); G.cam.pitch = .16; } setTimeout(() => { const o = $('tzList').querySelector('.on'); if (o) o.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 40); } else if (cam) { G.cam.dist = cam.dist; G.cam.pitch = cam.pitch; cam = null; } }
  let cam = null; const toggle = () => { if (!G.started || G.panel) return; if (open) ende(); else { zeig(true); if (!G.player.emote || !X.has(G.player.emote.anim)) tanz(amBoden() || nah ? 'crowd' : 't_' + (S.letzterTanz || 'babydoll')); } };
  const amBoden = () => { const f = G.area && G.area.danceFloor, p = G.player && G.player.pos; return !!(f && p && p.x > f.x0 && p.x < f.x1 && p.z > f.z0 && p.z < f.z1); };
  /** Tanz und Tanzleiste beenden */ function ende() { if (open) zeig(false); const p = G.player; if (p && p.emote && p.emote.loop) { p.emote = null; p.emoteT = 0; p.fig.speed && p.fig.speed(1); p.fig.play('idle', { fade: .2 }); } }
  const near = () => !open && G.player.emote && G.player.emote.loop ? { kind: 'welt', label: 'Tanz beenden', fn: ende } : !open && (amBoden() || nah && nah.d < 6) && !(G.player.emote && X.has(G.player.emote.anim)) ? { kind: 'welt', label: 'Tanzen: ' + X.name(dran(nah && G.area.id === 'city' ? nah.id : ort()).slice(2)), fn: toggle } : null;
  // ---------------------------------------------------------------- Truppen in der Stadt
  const TR = [], K = (b, f, top, bottom, hut, bt) => ({ id: RW.People.enc({ b, f, top: 1, bottom: 1, shoes: 1, hair: 0, skin: 0, build: bt == null ? 1 : bt }), look: { top, bottom, shoes: '#111118', hat: hut ? { type: hut, color: '#14141a' } : null } });
  function truppe(o) { TR.push(Object.assign({ y: 0, figs: null, ry: 0, r: 3 }, o)); }
  const _p = { x: 0, z: 0 }; let nah = null;
  function form(o, i, n, t) {   // Aufstellung wechselt alle 13 s: Reihe, Keil, Bogen
    const f = Math.floor(t / 13) % 3, u = Math.min(1, (t % 13) / 2.2), g = (k, j) => { const m = (n - 1) / 2, s = j - m; return k === 0 ? [s * 1.35, 0] : k === 1 ? [s * 1.15, -Math.abs(s) * .75] : [s * 1.3, Math.abs(s) * .6 - .6]; }, a = g((f + 2) % 3, i), b = g(f, i), e = u * u * (3 - 2 * u); return [(a[0] + (b[0] - a[0]) * e) * (o.eng || 1), (a[1] + (b[1] - a[1]) * e) * (o.eng || 1)];
  }
  async function hol(o) { o.figs = []; const L = o.leute(); for (const q of L.slice(0, [3, 4, 5][E.q])) { const f = q.sport ? await E.kit.make(q) : await RW.People.make(q.id || q, { look: q.look, anim: 'idle' }); if (!f) continue; if (!o.figs) { f.dispose(); return; } G.areas.city.group.add(f.root); f.root.traverse(m => { if (m.isMesh) m.castShadow = E.q > 0; }); o.figs.push(f); } }
  const weg = o => { if (!o.figs) return; const l = o.figs; o.figs = null; l.forEach(f => f.dispose()); };
  let bt = 0; function truppen(dt) {
    const p = G.player.pos, city = G.area.id === 'city'; bt -= dt; if (bt <= 0) { bt = .5; nah = null; for (const o of TR) { o.d = city ? Math.hypot(o.x - p.x, o.z - p.z) : 999; if (!o.figs && o.d < 42) hol(o); else if (o.figs && o.d > 60) weg(o); if (o.mit !== false && o.d < 11 && (!nah || o.d < nah.d)) nah = o; } }
    const t = now(); for (const o of TR) { if (!o.figs) continue; const id = o.moves ? 't_' + o.moves[Math.floor(t / SLOT) % o.moves.length] : dran(o.id), n = o.figs.length, c = Math.cos(o.ry), s = Math.sin(o.ry); o.figs.forEach((f, i) => { const [x, z] = form(o, i, n, t); f.root.position.set(o.x + c * x + s * z, o.y, o.z - s * x + c * z); f.root.rotation.y = o.ry; f.play(id); RW.Tempo.fig(f, dt, o.d); }); }
  }
  // ---------------------------------------------------------------- Club: Crowd tanzt gemeinsam, einzelne wippen am Rand
  let ct = 0; function club(dt) {
    ct -= dt; if (ct > 0) return; ct = .4; const a = G.area, D = a.npcs.filter(n => n.kind === 'dancer' && !n.talking && n !== G.pair); if (!D.length) return; const id = dran(ort()); D.forEach((n, i) => { const w = i % 5 === 4 ? 't_s_wippen' : id; if (n.fig.curName !== w) n.fig.play(w); n.anim = w; }); for (const n of a.npcs) if (n.kind === 'dj' && !n.talking) { n.anim = 't_s_dj'; if (n.fig.curName !== 't_s_dj') n.fig.play('t_s_dj'); }
  }
  let ft = 0; function publikum(dt) { ft -= dt; if (ft > 0 || G.area.id !== 'city') return; ft = 1.2; const sl = RW.Show.crews.find(c => c.S && c.lead && c.opt.fest), slow = sl && sl.S.slow; for (const [i, n] of G.area.npcs.entries()) { if (!n.fest || !n.fan || n.talking || n.pos.x > -127 || n.pos.x < -136.5) continue; const w = slow ? 't_s_schwenk' : (Math.floor(now() / 8) + i) % 3 ? 't_s_jubel' : 't_s_wippen'; n.anim = w; if (n.fig.curName !== w) { n.fig.phase = i * .3; n.fig.play(w); n.fig.phase = 0; } } }
  function tick(dt) {
    if (!G.started || !G.player) return; const p = G.player; truppen(dt); club(dt); publikum(dt);
    if (p.emote && X.has(p.emote.anim)) { if (p.emote.crowd) { const id = dran(G.area.id === 'city' && nah ? nah.id : ort()); if (id !== p.emote.anim) { p.emote.anim = p.emote.id = id; p.fig.play(id); draw(); } } else S.letzterTanz = p.emote.anim.slice(2); if (p.fig.curName !== p.emote.anim) p.fig.play(p.emote.anim); if (open) { const t = X.name(p.emote.anim.slice(2)) + (p.emote.crowd ? ' · noch ' + Math.ceil(rest()) + ' s' : ''); if (hd !== t) $('tzNow').textContent = hd = t; } } else if (open && !G.busy) zeig(false);
    if (open && G.panel) zeig(false);
  }
  /** nach dem Aufbau der Stadt */
  function build(a) {
    TR.length = 0; const P = RW.Regenbogen && RW.Regenbogen.P;
    truppe({ id: 'sunset', x: 133, z: 107, ry: Math.PI / 2, leute: () => [K(3, 3, '#101014', '#101014', 'sunglasses'), K(10, 7, '#101014', '#101014', 'sunglasses'), K(5, 5, '#101014', '#101014', 'sunglasses'), K(10, 2, '#101014', '#101014', 'sunglasses'), K(9, 9, '#101014', '#101014', 'sunglasses')] });
    truppe({ id: 'brunnen', x: -14, z: 6, ry: -Math.PI / 2, leute: () => [K(10, 4, '#ff3d8b', '#14141a'), K(3, 11, '#19c8e0', '#14141a', 'cap'), K(0, 0, '#ffc23a', '#14141a'), K(5, 1, '#8b5cff', '#14141a', 'cap')] });
    truppe({ id: 'strand', x: 108, z: 30, ry: Math.PI, leute: () => ['pc_c03', 'pc_c14', 'pc_c11', 'pc_c07', 'pc_c06'].map(id => ({ people: id, sport: 'bade' })) });
    truppe({ id: 'insel', x: 250, z: 224, ry: Math.PI / 2, eng: .9, y: null, leute: () => ['pc_c14', 'pc_c10', 'pc_c02', 'pc_c11'].map(id => ({ people: id, sport: 'bade' })) });
    truppe({ id: 'suedplatz', x: 34, z: 186.4, ry: 0, leute: () => [K(10, 6, '#ff7a2f', '#2b2f38'), K(11, 11, '#2fbf6b', '#2b2f38', 'beanie'), K(2, 8, '#e0303a', '#2b2f38'), K(6, 6, '#3a6ae0', '#2b2f38')] });
    for (const o of a.revuen || []) truppe({ id: 'rev' + o.id, x: o.x, z: o.z, y: .52, ry: Math.PI, eng: .82, mit: false, moves: { revueB: ['s_pop', 'gangnam', 's_dance', 'disco'], revueG: ['s_pop', 'babydoll', 's_dance', 's_jubel'], revueM: ['s_folk', 's_schlager', 's_pop', 'ymca'] }[o.id] || ['s_pop'], leute: () => o.id === 'revueB' ? [K(3, 3, '#101014', '#101014', 'tophat', 2), K(5, 5, '#101014', '#101014', 'tophat', 2), K(9, 9, '#101014', '#101014', 'tophat', 2), K(12, 12, '#101014', '#101014', 'tophat', 2)] : o.id === 'revueG' ? [K(2, 2, '#ff3d8b', '#ff3d8b'), K(6, 0, '#ff3d8b', '#ff3d8b'), K(0, 4, '#ff3d8b', '#ff3d8b'), K(10, 10, '#ff3d8b', '#ff3d8b')] : [K(10, 6, '#d9dbe6', '#8b5cff', 'crown'), K(3, 11, '#8b5cff', '#d9dbe6', 'tophat'), K(2, 8, '#d9dbe6', '#8b5cff'), K(5, 5, '#8b5cff', '#d9dbe6', 'tophat')] });
    for (const o of TR) if (o.y == null) o.y = a.groundAt ? a.groundAt(o.x, o.z) : 0; void P; void T; void _p;
  }
  function init(ctx) {
    C = ctx; T = root.THREE; E = RW.Engine; G = C.G; S = C.S; X = RW.Tanz; for (const k of X.LIST) if (!C.D.EMOTES.some(e => e.id === 't_' + k)) C.D.EMOTES.push({ id: 't_' + k, icon: '💃', name: X.M[k].name, anim: 't_' + k, free: true, loop: true, tanz: 1 });
    const d = document.createElement('div'); d.id = 'tzBar'; d.hidden = true; d.innerHTML = '<div class="tzTop"><b id="tzNow">Tanzen</b><button type="button" id="tzX">Aufhören</button></div><div id="tzList"></div>'; document.body.appendChild(d); $('tzX').addEventListener('click', ende); $('tzList').addEventListener('click', e => { const b = e.target.closest('button'); if (b) tanz(b.dataset.t); });
    addEventListener('keydown', e => { if (e.code === 'KeyG' && !e.repeat && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) toggle(); });
  }
  RW.Disco = { ende, init, build, tick, toggle, tanz, near, dran, zeig, truppe, get open() { return open; }, get crowd() { return crowd; }, TR };
})(typeof window !== 'undefined' ? window : globalThis);
