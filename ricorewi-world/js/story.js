/* RicoReWi World – Story-Modus „Die letzte Frequenz“ (frei wählbar neben dem freien Spiel, braucht den Action-Modus ab 18):
 * Das Rauschkommando um Madame Null legt einen Sender nach dem anderen lahm. Mit Vega holst du die Frequenzen zurück –
 * acht Missionen von der Innenstadt bis auf den Nullturm in Neo City, zwei Enden. Alle Figuren sind erfunden.
 * Aufbau: MISSIONS → Schritte ({ t: Art, … }); gescheitert = Mission neu. Stand: S.story = { m, end, on }. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const $ = id => document.getElementById(id);
  let C, T, E, G, S;
  const MID = { x: -170, z: -148 };
  const VEGA = 'Vega', DU = 'Du', NULLA = 'Madame Null', KILO = 'Kilo';
  const say = (...l) => ({ t: 'say', lines: l });
  const MISSIONS = [
    { name: 'Sendepause', pay: 30, at: 'vega', steps: [
      say([VEGA, 'Du bist neu hier, oder? Gut. Dann kennt dich das Rauschkommando noch nicht.'], [VEGA, 'Heute Nacht sind zwei Sender verstummt. Kein Strom weg, kein Defekt – jemand klaut ihre Frequenzen.'], [DU, 'Und was hab ich damit zu tun?'], [VEGA, 'Du suchst Arbeit, ich suche jemanden mit Mut. Schnapp dir ein Auto.']),
      { t: 'car', txt: 'Steig in ein Auto (parkt am Straßenrand)' }, { t: 'go', x: -82, z: -60, r: 6, txt: 'Fahr zur Nordstraße hinter den Clubs' }, { t: 'go', x: -74, z: -92, r: 5, txt: 'Finde Vegas Funkwagen-Versteck' },
      say([VEGA, 'Saubere Fahrt. Unter der Matte liegt ein Paket – mach es auf, wenn dir keiner zusieht.']), { t: 'do', run: () => RW.Action.give('pistol', 48) }] },
    { name: 'Störgeräusche', pay: 40, at: 'vega', steps: [
      say([VEGA, 'Eine Pistole ist kein Spielzeug. Zeig mir, dass du triffst.'], [VEGA, 'Im Stadtpark fliegen ihre Stördrohnen. Hol sie runter, bevor sie Kultradio erwischen.']),
      { t: 'go', x: 11, z: -84, r: 9, txt: 'Geh in den Stadtpark (Norden)' }, { t: 'kill', kind: 'drone', at: [[6, -92, 4], [18, -98, 5], [-4, -100, 6], [24, -110, 4], [10, -116, 7]], txt: 'Schieß die Stördrohnen ab' },
      say([VEGA, 'Fünf von fünf. Ich hab ein Signal mitgeschnitten – sie nennen ihre Chefin „Madame Null“.'])] },
    { name: 'Expresslieferung', pay: 50, at: 'vega', steps: [
      say([VEGA, 'Ein Ersatzkristall muss zum Strandsender, sonst ist der in zwei Minuten stumm.'], [DU, 'Zwei Minuten? Quer durch die Stadt?'], [VEGA, 'Dann fahr nicht wie meine Oma.']),
      { t: 'car', txt: 'Steig in ein Auto' }, { t: 'go', x: 36, z: 34, r: 7, time: 110, car: 1, txt: 'Hol den Kristall an der Südkreuzung' }, { t: 'go', x: 86, z: -34, r: 7, car: 1, txt: 'Bring ihn zum Strandsender (Osten)' }, { t: 'untime' },
      say([KILO, 'Hier Strandsender – wir sind wieder auf Sendung! Wer auch immer du bist: Danke!'], [VEGA, 'Nicht übel. Aber jetzt wissen sie, wie du aussiehst.'])] },
    { name: 'Heiße Spur', pay: 60, at: 'vega', steps: [
      say([VEGA, 'Das Rauschkommando schmiert jemanden bei der Polizei. Gleich bist du der Gesuchte.'], [VEGA, 'Erst erledigst du ihren Trupp am Festplatz. Dann verschwindest du.']),
      { t: 'go', x: -80, z: 24, r: 10, txt: 'Fahr zum Rand des Festplatzes (Westen)' }, { t: 'kill', kind: 'gang', at: [[-80, 40], [-70, 44], [-88, 42]], hp: 60, txt: 'Schalte den Trupp aus' }, { t: 'do', run: () => RW.Action.setStars(2) }, { t: 'lose', txt: 'Häng die Polizei ab (Blickkontakt brechen oder „Lack & Weg“)' },
      say([VEGA, 'Du lebst noch. Einer von denen hatte eine Karte dabei: Sie sitzen in Neo City.'])] },
    { name: 'Neon am Horizont', pay: 70, at: 'vega', steps: [
      say([VEGA, 'Neo City. Fliegende Autos, zu viel Licht, zu viele Kameras. Du wirst es lieben.'], [VEGA, 'Fahr durch das Tor im Nordwesten und hol dir am Skyport etwas mit Schub.']),
      { t: 'go', x: -82, z: -106, r: 8, txt: 'Fahr durch das Tor von Neo City' }, { t: 'fly', txt: 'Steig am Skyport in ein Flugauto' }, { t: 'rings', list: [[-190, 10, -224], [-160, 22, -230], [-120, 30, -228], [-100, 26, -196], [-104, 18, -165], [-140, 24, -152], [-170, 32, -170]], txt: 'Flieg durch die Ringe und lern die Maschine kennen' },
      say([DU, 'Ich. Will. Nie. Wieder. Laufen.'], [VEGA, 'Konzentrier dich, Ikarus. Siehst du den violetten Turm? Das ist der Nullturm.'])] },
    { name: 'Funkstille brechen', pay: 90, at: 'vega', steps: [
      say([VEGA, 'Drei Störmasten schirmen den Turm ab. Solange sie stehen, kommt niemand rein.'], [VEGA, 'Die Masten sind bewacht. Nimm Munition mit – und vielleicht eine Weste.']),
      { t: 'kill', kind: 'mast', at: [[-212, -150], [-160, -122], [-112, -160]], guard: 2, txt: 'Zerstöre die drei Störmasten' },
      say([NULLA, 'Sieh an. Die Mücke kann stechen.'], [NULLA, 'Weißt du, was Stille kostet? Ich verkaufe sie sekundenweise.'])] },
    { name: 'Über den Dächern', pay: 100, at: 'vega', steps: [
      say([VEGA, 'Ihre rechte Hand haut mit den gestohlenen Kristallen ab. Im Flugauto. Hinterher!'], [VEGA, 'Schießen kannst du auch aus dem Wagen. Nur nicht runterfallen.']),
      { t: 'fly', txt: 'Steig in ein Flugauto' }, { t: 'chase', txt: 'Hol das fliehende Flugauto vom Himmel' },
      say([VEGA, 'Kristalle gesichert! Fehlt nur noch die Königin.'])] },
    { name: 'Die letzte Frequenz', pay: 200, at: 'vega', steps: [
      say([VEGA, 'Das ist es. Kein Plan B. Ich hacke die Turmtür, du hältst mir den Rücken frei.'], [DU, 'Und wenn es schiefgeht?'], [VEGA, 'Dann war es wenigstens laut.']),
      { t: 'go', x: -135, z: -186, r: 7, txt: 'Geh zum Nullturm in Neo City' }, { t: 'kill', kind: 'gang', at: [[-146, -180], [-124, -178], [-140, -174], [-128, -188]], hp: 80, txt: 'Welle 1: Halte den Eingang' }, { t: 'kill', kind: 'gang', at: [[-150, -178], [-122, -190], [-146, -168], [-130, -170], [-160, -176]], hp: 90, wp: 'smg', txt: 'Welle 2: Halte durch' },
      say([NULLA, 'Genug! Muss ich denn alles selbst zum Schweigen bringen?']), { t: 'kill', kind: 'boss', at: [[-136, -176]], txt: 'Besiege Madame Null' },
      { t: 'choice', title: '📡 Die letzte Frequenz', text: 'Madame Null liegt am Boden. In deiner Hand: der Schlüssel zu allen Frequenzen der Stadt.', opts: [['free', '📻 Frequenzen zurück an die Sender', 'Alle Sender gehen wieder auf Sendung. Die Stadt vergisst dir das nie.'], ['own', '🌑 Behalten – die Stadt gehört jetzt dir', 'Ein neuer Name am Turm. Deiner.']] }] }
  ];
  const END = { free: [[VEGA, 'Hörst du das? Dreizehn Sender gleichzeitig. Schönstes Durcheinander der Welt.'], [VEGA, 'Wenn du mal wieder Arbeit suchst: Du weißt, wo ich stehe.']], own: [[VEGA, 'Also so einer bist du.'], [DU, 'Jemand muss ja das Programm machen.'], [VEGA, 'Dann schlaf mit einem offenen Auge, Chef.']] };

  let cur = null;          // laufende Mission { m, i, st, foes, … }
  let vega = null, beam = null, talk = null, pend = 0;
  const st = () => S.story || (S.story = { m: 0, end: null, on: false });
  const active = () => st().on;

  // ---------------------------------------------------------------- Dialoge (Untertitel, weiter mit Aktion oder von allein)
  function dialog(lines, done) { talk = { lines, i: -1, done, t: 0 }; nextLine(); }
  function nextLine() { if (!talk) return; talk.i++; if (talk.i >= talk.lines.length) { const d = talk.done; talk = null; $('storyTalk').hidden = true; document.documentElement.classList.remove('story-talk'); if (d) d(); return; } const [who, txt, org] = talk.lines[talk.i], el = $('storyTalk'); el.hidden = false; document.documentElement.classList.add('story-talk'); el.dataset.w = who === DU ? 'du' : who === NULLA ? 'null' : ''; el.innerHTML = '<b>' + C.esc(who === DU ? S.name || DU : who) + '</b><p>' + C.esc(txt) + '</p><small>weiter ▸</small>'; talk.t = 2.4 + txt.length * .062; { const cl = RW.Podcast && RW.Podcast.voice(who, org || txt), me = talk, i0 = talk.i; RW.Talk.line(who === DU ? 'Du' : who, txt, el, !!cl); if (cl) cl.addEventListener('loadedmetadata', () => { if (talk === me && talk.i === i0 && cl.duration > 1) talk.t = Math.max(talk.t, cl.duration + .5); }); } if (who === VEGA && vega) vega.fig.play('talk'); }

  // ---------------------------------------------------------------- Ziel in der Welt
  function free(x, z, r) { const a = G.areas.city; for (let i = 0; i < 60; i++) { const q = i * 2.4, d = i ? 1.1 * Math.sqrt(i) : 0, px = x + Math.cos(q) * d, pz = z + Math.sin(q) * d; if (!a.colliders.some(c => px > c.x0 - r && px < c.x1 + r && pz > c.z0 - r && pz < c.z1 + r)) return { x: px, z: pz }; } return { x, z }; }
  function mark(x, z) { if (!beam) { beam = new T.Group(); const c = new T.Mesh(new T.CylinderGeometry(1, 1, 60, 24, 1, true), new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.8, .5), transparent: true, opacity: .13, depthWrite: false, side: T.FrontSide, toneMapped: false })); c.position.y = 30; const r = new T.Mesh(new T.RingGeometry(.82, 1, 40), new T.MeshBasicMaterial({ color: new T.Color(2.6, 2, .6), transparent: true, opacity: .85, side: T.DoubleSide, depthWrite: false, toneMapped: false })); r.rotation.x = -Math.PI / 2; r.position.y = .07; beam.add(c, r); } const q = free(x, z, .8); beam.position.set(q.x, 0, q.z); G.areas.city.group.add(beam); beam.visible = true; return q; }
  const unmark = () => { if (beam) beam.visible = false; };
  function goal(t, sub) { const el = $('storyGoal'); if (!t) { el.hidden = true; return; } el.hidden = false; const h = '<b>' + C.esc(t) + '</b>' + (sub ? '<small>' + C.esc(sub) + '</small>' : ''); if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; } }

  // ---------------------------------------------------------------- Missionen
  async function start() {
    if (!RW.Action.on()) return RW.Action.gate(start);
    if (!G.started) return; st().on = true; C.save(); C.openPanel(null); document.documentElement.classList.add('story-on');
    if (G.area.id !== 'city') await C.enter('city');
    await ensureVega(); if (st().end) { RW.Life.choice('📖 Story geschafft', 'Du hast „Die letzte Frequenz“ durchgespielt. Noch einmal?', [{ icon: '🔁', label: 'Neu beginnen', primary: true, run: () => { S.story = { m: 0, end: null, on: true, ended: (st().ended || []).concat(st().end).filter((x, i, l) => l.indexOf(x) === i) }; C.save(); C.openPanel(null); C.renderCmd(); } }, { icon: '🌍', label: 'Freies Spiel', run: () => { quit(); C.openPanel(null); } }]); }
    else C.toast('📖 Story: Triff Vega am gelben Licht', 3600); C.renderCmd();
  }
  function quit(silent) { cleanup(); const was = active(); if (S.story) S.story.on = false; document.documentElement.classList.remove('story-on', 'story-talk'); goal(); unmark(); talk = null; $('storyTalk').hidden = true; C.save(); if (was && !silent) C.toast('🌍 Freies Spiel – deine Story ist gespeichert', 3000); C.renderCmd(); }
  async function ensureVega() { if (vega) return; const a = G.areas.city, q = free(-19, 22, .9); vega = {}; const f = await RW.People.make('pc_c14', { size: 1.01 }); if (!f) { vega = null; return; } vega = { fig: f, pos: new T.Vector3(q.x, 0, q.z), ry: 1.2, kind: 'vega', name: VEGA, always: false, wait: 0 }; f.root.position.copy(vega.pos); f.root.rotation.y = vega.ry; a.group.add(f.root); a.npcs.push(vega); }
  function begin() { const m = MISSIONS[st().m]; if (!m || cur) return; cur = { m, i: -1, foes: [], t: 0, left: null, sp0: JSON.stringify(S.arms || null) }; unmark(); const el = $('storyCard'); el.innerHTML = '<small>Mission ' + (st().m + 1) + ' von ' + MISSIONS.length + '</small><b>' + C.esc(m.name) + '</b>'; el.hidden = false; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); setTimeout(() => { el.hidden = true; }, 3600); next(); C.renderCmd(); }
  function next() {
    if (!cur) return; unmark(); cur.i++; const s = cur.step = cur.m.steps[cur.i]; if (!s) return win(); cur.k = {};
    if (s.time) cur.left = s.time; if (s.t === 'untime') { cur.left = null; return next(); }
    if (s.t === 'say') { goal(); dialog(s.lines, next); } else if (s.t === 'do') { s.run(); next(); }
    else if (s.t === 'go') cur.k.q = mark(s.x, s.z); else if (s.t === 'rings') RW.Future.rings(s.list, () => { if (cur) next(); }, null, false);
    else if (s.t === 'kill') spawn(s); else if (s.t === 'chase') chase(); else if (s.t === 'choice') RW.Life.choice(s.title, s.text, s.opts.map(o => ({ label: o[1], sub: o[2], run: () => { cur.end = o[0]; C.openPanel(null); next(); } })), { noClose: true });
  }
  async function spawn(s) {
    const me = cur, step = s; cur.k.n = s.at.length; cur.k.wait = true;
    const over = n => { if (cur !== me) return; me.k.n--; me.foes = me.foes.filter(x => x !== n); };
    for (const [i, p] of s.at.entries()) {
      if (cur !== me) return;
      if (s.kind === 'drone' || s.kind === 'mast') { const n = target(s.kind, p); n.onDown = over; me.foes.push(n); if (s.guard) for (let k = 0; k < s.guard; k++) { const q = free(p[0] + (k ? 4 : -4), p[1] + 3, .7); const g = await RW.Action.spawnFoe('gang', q.x, q.z, { hp: 65, see: 24 }); if (cur !== me) { if (g) RW.Action.remove(g); return; } if (g) { g.extra = true; me.foes.push(g); } } }
      else { const q = free(p[0], p[1], .7), boss = s.kind === 'boss'; const n = await RW.Action.spawnFoe('gang', q.x, q.z, boss ? { model: 'pc_c05', name: NULLA, boss: true, hp: 620, max: 620, size: 1.08, wp: 'plasma', dmg: 13, rate: .8, near: 12, alert: true, see: 60, speed: 5.4 } : { hp: s.hp, wp: s.wp || 'pistol', alert: i % 2 === 0 || !!s.wp, dmg: s.wp ? 5 : 6, rate: s.wp ? .55 : 1.1 }); if (cur !== me) { if (n) RW.Action.remove(n); return; } if (n) { n.onDown = over; me.foes.push(n); } else me.k.n--; }
    }
    if (cur === me && me.step === step) me.k.wait = false;
  }
  /** Drohne oder Störmast als Ziel */
  function target(kind, p) {
    const g = new T.Group(), dark = new T.MeshStandardMaterial({ color: '#171a26', metalness: .8, roughness: .3 }), gl = new T.MeshBasicMaterial({ color: new T.Color(2.4, .4, 1.2), toneMapped: false }); let q = { x: p[0], z: p[1] };
    if (kind === 'drone') { const b = new T.Mesh(new T.SphereGeometry(.42, 16, 10), dark); b.scale.y = .6; g.add(b); const e = new T.Mesh(new T.SphereGeometry(.15, 12, 8), gl); e.position.z = .36; g.add(e); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const r = new T.Mesh(new T.TorusGeometry(.3, .04, 6, 20), dark); r.rotation.x = Math.PI / 2; r.position.set(x * .55, .1, z * .55); g.add(r); } }
    else { q = free(p[0], p[1], 1.4); const c = new T.Mesh(new T.CylinderGeometry(.3, .8, 6, 6), dark); c.position.y = 3; g.add(c); for (let i = 0; i < 4; i++) { const r = new T.Mesh(new T.TorusGeometry(1.1 - i * .18, .07, 6, 28), gl); r.rotation.x = Math.PI / 2; r.position.y = 2 + i * 1.2; g.add(r); } }
    const n = { fig: { root: g, update() { }, speed() { }, play() { }, bones: {}, dispose() { if (g.parent) g.parent.remove(g); } }, pos: new T.Vector3(q.x, kind === 'drone' ? p[2] : 0, q.z), ry: 0, kind: 'target', name: kind, hp: kind === 'drone' ? 30 : 170, rad: kind === 'drone' ? .9 : 1.1, tall: kind === 'drone' ? 1.6 : 6, always: true, wait: 0 };
    if (kind === 'drone') { const h = { x: q.x, y: p[2], z: q.z, f: Math.random() * 6 }; n.tick = () => { n.pos.set(h.x + Math.sin(G.t * .7 + h.f) * 4, h.y + Math.sin(G.t * 1.3 + h.f) * .8, h.z + Math.cos(G.t * .6 + h.f) * 4); g.rotation.y = G.t; }; }
    g.position.copy(n.pos); G.areas.city.group.add(g); G.areas.city.npcs.push(n); return n;
  }
  function chase() {
    const c = RW.Future.flyCar('manta', '#7a1fff'), L = RW.Future.COURSE; const n = { fig: { root: c, update() { }, speed() { }, play() { }, bones: {}, dispose() { if (c.parent) c.parent.remove(c); } }, pos: new T.Vector3(-170, 26, -222), ry: 0, kind: 'target', name: 'Fluchtwagen', hp: 330, max: 330, rad: 2.6, tall: 3, always: true, wait: 0 }; let i = 1, me = cur;
    n.tick = (o, dt) => { const q = L[i % L.length], d = new T.Vector3(q[0] - n.pos.x, q[1] + 6 - n.pos.y, q[2] - n.pos.z), l = d.length(), pd = n.pos.distanceTo(new T.Vector3(G.player.pos.x, G.player.y, G.player.pos.z)); if (l < 7) i++; n.pos.addScaledVector(d.normalize(), (pd > 60 ? 9 : pd < 20 ? 21 : 16) * dt); const w = Math.atan2(d.x, d.z), dr = Math.atan2(Math.sin(w - n.ry), Math.cos(w - n.ry)); n.ry += dr * Math.min(1, dt * 3); c.rotation.set(0, n.ry, -dr * .4); if (n.hp < 170 && Math.random() < dt * 9) RW.Action.burst(n.pos.x, n.pos.y + 1, n.pos.z, 2, '#ff8a2a', 1, { size: .9, life: 1, grav: -1, glow: 2 }); };
    n.onDown = () => { if (cur === me) { me.foes = []; next(); } }; G.areas.city.group.add(c); G.areas.city.npcs.push(n); cur.foes.push(n);
  }
  function cleanup() { if (!cur) return; const me = cur; cur = null; for (const f of me.foes) if (!f.gone && G.areas.city.npcs.includes(f)) RW.Action.remove(f); RW.Future.stopRings(); goal(); unmark(); $('storyBoss').hidden = true; }
  function win() {
    const me = cur, s = st(); cleanup(); s.m++; C.spark(me.m.pay, 'Mission geschafft: ' + me.m.name); C.sfx(990); if (me.end) { s.end = me.end; s.m = MISSIONS.length; }
    C.save(); if (RW.Szene) RW.Szene.check(); if (me.end) dialog(END[me.end], () => { const el = $('storyCard'); el.innerHTML = '<small>Ende: ' + (me.end === 'free' ? 'Freie Frequenzen' : 'Der neue Boss') + '</small><b>Die letzte Frequenz</b>'; el.hidden = false; el.classList.add('on'); setTimeout(() => { el.hidden = true; quit(); }, 5000); }); C.renderCmd();
  }
  /** Tod oder Verhaftung: Mission gescheitert, neuer Versuch bei Vega */
  let failed = null;
  function fail(why) { if (!cur) return; failed = { arms: cur.sp0, name: cur.m.name, why }; talk = null; $('storyTalk').hidden = true; document.documentElement.classList.remove('story-talk'); cleanup(); if (why === 'time') { C.toast('⏱️ Mission gescheitert – die Zeit ist um. Vega gibt dir noch eine Chance.', 4200); failed = null; } }
  function after() { if (!failed) return; try { const a = JSON.parse(failed.arms); if (a) S.arms = a; } catch (e) { /* Standard */ } if (st().m > 0 && !(S.arms && S.arms.own.includes('pistol'))) S.arms = { own: ['fist', 'pistol'], ammo: { pistol: 36 } }; C.toast('📖 Mission „' + failed.name + '“ gescheitert – sprich noch einmal mit Vega. Deine Ausrüstung hast du zurück.', 5200); failed = null; }

  // ---------------------------------------------------------------- Takt
  function tick(dt) {
    if (vega && vega.fig) { vega.fig.root.visible = active() && !(cur && st().m === 7 && cur.i > 0); }
    if (talk) { talk.t -= dt; if (talk.t <= 0 && !G.panel) nextLine(); }
    if (!active() || !G.started) return; const p = G.player.pos;
    if (G.area.id !== 'city') { goal(cur ? '📖 ' + cur.m.name : '📖 Story', 'Geh nach draußen, um weiterzuspielen'); return; }
    if (!cur) { if (st().end || talk) return goal(); if (!vega || !vega.pos) { if (!pend) { pend = 1; ensureVega().then(() => { pend = 0; }); } return; } if (!beam || !beam.visible) { mark(vega.pos.x + 1.4, vega.pos.z + .6); } goal('Sprich mit Vega', 'Mission ' + (st().m + 1) + ': ' + MISSIONS[st().m].name + ' · ' + Math.round(Math.hypot(vega.pos.x - p.x, vega.pos.z - p.z)) + ' m'); return; }
    if (cur.left != null) { cur.left -= dt; if (cur.left <= 0) { fail('time'); return; } }
    const s = cur.step, tm = cur.left != null ? ' · ⏱️ ' + Math.ceil(cur.left) + ' s' : ''; if (!s || talk || RW.Action.frozen) return;
    if (s.t === 'car') { goal(s.txt, tm); if (G.drive) next(); }
    else if (s.t === 'fly') { const c = G.areas.city.cars.filter(x => x.fly && !(x.gone > 0) && x.pos.y < 1.5).sort((x, y) => Math.hypot(x.pos.x - p.x, x.pos.z - p.z) - Math.hypot(y.pos.x - p.x, y.pos.z - p.z))[0]; if (c && !G.drive) { if (!cur.k.q || cur.k.c !== c) { cur.k.c = c; cur.k.q = mark(c.pos.x, c.pos.z); beam.position.set(c.pos.x, 0, c.pos.z); } } goal(s.txt, c ? Math.round(Math.hypot(c.pos.x - p.x, c.pos.z - p.z)) + ' m' : ''); if (G.drive && G.drive.fly) next(); }
    else if (s.t === 'go') { const q = cur.k.q, d = Math.hypot(q.x - p.x, q.z - p.z); goal(s.txt, (s.car && !G.drive ? 'Du brauchst ein Auto · ' : '') + Math.round(d) + ' m' + tm); if (d < s.r && G.player.y < 4 && (!s.car || G.drive)) { C.sfx(760); next(); } }
    else if (s.t === 'rings') { const r = RW.Future.race; goal(s.txt, r ? 'Ring ' + r.i + ' von ' + r.list.length + (G.drive && G.drive.fly ? ' · ' + (G.touch ? '▲ steigen, ▼ sinken' : 'Leertaste steigen, C sinken') : ' · steig ins Flugauto') : ''); }
    else if (s.t === 'lose') { goal(s.txt, '★'.repeat(RW.Action.wanted.stars)); if (!RW.Action.wanted.stars) next(); }
    else if (s.t === 'kill') { const L = cur.foes.filter(f => !f.down && !f.gone), n = L.filter(f => !f.extra).sort((a, b) => Math.hypot(a.pos.x - p.x, a.pos.z - p.z) - Math.hypot(b.pos.x - p.x, b.pos.z - p.z))[0]; goal(s.txt, 'noch ' + Math.max(0, cur.k.n) + (n ? ' · ' + Math.round(Math.hypot(n.pos.x - p.x, n.pos.z - p.z)) + ' m' : '')); cur.k.near = n; const b = L.find(f => f.boss); boss(b); if (cur.k.n <= 0 && !cur.k.wait) next(); }
    else if (s.t === 'chase') { const n = cur.foes[0]; if (n) { goal(s.txt, Math.round(Math.hypot(n.pos.x - p.x, n.pos.y - G.player.y, n.pos.z - p.z)) + ' m · Höhe ' + Math.round(n.pos.y) + ' m'); boss(n); } }
    if (beam && beam.visible) beam.children[1].scale.setScalar(1 + Math.sin(G.t * 4) * .12);
  }
  function boss(b) { const el = $('storyBoss'); el.hidden = !b; if (b) { el.innerHTML = '<b>' + C.esc(b.name) + '</b><div><i style="width:' + Math.max(0, b.hp / b.max * 100) + '%"></i></div>'; } }
  function marker() { if (!active()) return null; if (!cur) return vega && vega.pos && !st().end ? vega.pos : null; if (cur.k && cur.k.q && (cur.step.t === 'go' || cur.step.t === 'fly' && !G.drive)) return cur.k.q; if (cur.k && cur.k.near) return cur.k.near.pos; return cur.step && cur.step.t === 'chase' && cur.foes[0] ? cur.foes[0].pos : null; }
  function dom() { const d = document.createElement('div'); d.innerHTML = '<div id="storyGoal" hidden></div><button type="button" id="storyTalk" hidden></button><div id="storyCard" hidden></div><div id="storyBoss" hidden></div>'; while (d.firstChild) document.body.appendChild(d.firstChild); $('storyTalk').addEventListener('click', nextLine); }
  function menu() {
    const s = st(), done = s.end; if (!RW.Action.on()) return RW.Action.gate(menu);
    RW.Life.choice('📖 Story: Die letzte Frequenz', done ? 'Durchgespielt – Ende: ' + (done === 'free' ? 'Freie Frequenzen' : 'Der neue Boss') + '.' : 'Mission ' + (s.m + 1) + ' von ' + MISSIONS.length + ': ' + MISSIONS[s.m].name + '. Das freie Spiel läuft jederzeit daneben weiter.', active() ? [
      ...(cur ? [{ icon: '🔁', label: 'Mission neu starten', run: () => { cleanup(); talk = null; $('storyTalk').hidden = true; C.openPanel(null); C.toast('Sprich wieder mit Vega'); } }] : [{ icon: '🟡', label: 'Zu Vega reisen', primary: true, run: () => { C.openPanel(null); C.travel({ x: vega && vega.pos ? vega.pos.x + 2.5 : -17, z: (vega && vega.pos ? vega.pos.z : 22) + 1, ry: -1.8 }); } }]), { icon: '🌍', label: 'Story pausieren – freies Spiel', run: () => { C.openPanel(null); quit(); } }] : [{ icon: '▶', label: s.m || done ? 'Story fortsetzen' : 'Story beginnen', primary: true, run: start }, { icon: '🌍', label: 'Im freien Spiel bleiben', run: () => C.openPanel(null) }]);
  }
  RW.Story = {
    init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; void E; void MID; G = C.G; S = C.S; dom(); if (S.story && S.story.on) document.documentElement.classList.add('story-on'); },
    tick, fail, after, start, quit, menu, marker, MISSIONS, begin, dialog,
    /** Aktion: Dialog weiter oder Mission bei Vega annehmen; true = verbraucht */
    press() { if (talk) { nextLine(); return true; } return false; },
    near(p) { return active() && !cur && !talk && vega && vega.pos && !st().end && Math.hypot(vega.pos.x - p.x, vega.pos.z - p.z) < 3 ? { kind: 'vega', label: '📖 Mission ' + (st().m + 1) + ': ' + MISSIONS[st().m].name } : null; },
    act(it) { if (it.kind === 'vega') { begin(); return true; } return false; },
    quiet: () => !!cur && ['kill', 'chase'].includes(cur.step && cur.step.t),
    cmds: () => active() ? [{ icon: '📖', label: 'Story', run: menu }] : [], get cur() { return cur; }, get talking() { return !!talk; }, get active() { return active(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
