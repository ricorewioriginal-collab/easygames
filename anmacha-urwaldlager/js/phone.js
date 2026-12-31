/* Urwaldlager – Buschtelefon: eigenes Interview-Set (Sessel, altes Telefon, Bambuswand), Fragen aus dem Off,
   Antworten als Sprechblase, Zuschauer-Reaktion mit Trend. Auch für die Morgen-Clips der Mit-Camper. */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R, UI = UL.UI, A = UL.A, D = UL.D, esc = UL.esc;
  const Ph = UL.Phone = {};

  // Zuschauer-Platz (1 = beliebteste/r) unter allen, die noch im Lager sind
  Ph.rank = (c) => { const l = UL.Show.alive().slice().sort((a, b) => UL.Show.pop(b) - UL.Show.pop(a)); return { pos: l.indexOf(c) + 1, n: l.length }; };

  class PhoneSet extends R.Stage {
    constructor(theme) {
      super();
      const sc = this.scene, studio = theme === 'studio';
      sc.background = new T.Color(R.lin ? R.lin(0x120c08) : 0x120c08);
      const Q = UL.Requisiten, P = Q.P, rn = new UL.RNG(21); this.env = {}; R.hell.value = 1; if (R.mitHdr) R.mitHdr('abend', e => { sc.environment = e.env; sc.environmentIntensity = 0.22; });
      sc.add(new T.HemisphereLight(0xffdcae, 0x3a2412, 0.42));
      const key = new T.SpotLight(R.lin(0xffd09a), 13, 9, 0.75, 0.7, 1.7); key.position.set(1.5, 2.9, 2.5); key.target.position.set(0, 1, -0.4); key.castShadow = R.quality() !== 'low'; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; sc.add(key, key.target);
      const rim = new T.PointLight(R.lin(studio ? 0xff5ab0 : 0x70d8a0), 3.4, 6, 1.6); rim.position.set(-1.6, 2.3, -0.55); sc.add(rim);
      this.key = key;
      // Hütte: Rohrwand aus Bambus, Querstangen mit Seil, Dielenboden, Teppich, Blätterdach
      const bam = R.mat(studio ? 0x8a6a4a : 0xb08a4a, { art: 'holz', roughness: 0.42 }), dk = R.mat(0x5a3c20, { art: 'holz' }), seil = R.mat(0xd0b680, { art: 'stoff' }), rohr = new T.CylinderGeometry(0.058, 0.06, 4.4, 16), ring = new T.TorusGeometry(0.061, 0.008, 6, 18), L = [], N = [];
      const stelle = (x, z) => { const y = 2.2 + rn.range(-0.03, 0.03); L.push([x, y, z]); for (let k = 0; k < 9; k++) N.push([x, 0.2 + k * 0.48 + rn.range(-0.08, 0.08), z]); }; for (let x = -2.3; x <= 2.3; x += 0.121) stelle(x, -1.14); for (const s of [-1, 1]) for (let z = -1.05; z <= 3.2; z += 0.121) stelle(s * 2.32, z);
      const M = new T.Matrix4(), c = new T.Color(); for (const [geo, l, kipp] of [[rohr, L, 0], [ring, N, 1]]) { const im = new T.InstancedMesh(geo, bam, l.length); l.forEach((p, i) => { M.makeRotationX(kipp ? Math.PI / 2 : 0).setPosition(...p); im.setMatrixAt(i, M); im.setColorAt(i, c.setScalar(kipp ? 0.55 : 0.72 + ((i * 7) % 10) * 0.05)); }); im.receiveShadow = true; sc.add(im); }
      for (const y of [0.75, 2.15, 3.3]) { P(sc, new T.CylinderGeometry(0.045, 0.045, 4.7, 14), dk, 0, y, -1.04, 0, 0, Math.PI / 2); for (let x = -2; x <= 2; x += 0.8) P(sc, new T.TorusGeometry(0.075, 0.016, 8, 20), seil, x, y, -1.07, 0.5, 0.8); }
      for (let i = 0; i < 16; i++) P(sc, new T.BoxGeometry(0.29, 0.05, 5), R.mat(i % 2 ? 0x7a5434 : 0x6c4a2c, { art: 'holz' }), -2.32 + i * 0.31, -0.03, 1.1); P(sc, new T.CylinderGeometry(1.35, 1.35, 0.018, 60), R.mat(0x8a3428, { art: 'stoff' }), 0, 0.012, 0.1); P(sc, new T.TorusGeometry(1.32, 0.022, 8, 80), R.mat(0xe0c070, { art: 'stoff' }), 0, 0.02, 0.1, Math.PI / 2);
      const sign = UL.Lager && UL.Lager.schild ? null : null; void sign; const sg = R.sign([D.SHOW.phone.toUpperCase()], 1.9, 0.36, { bg: '#3a2410', w: 640, h: 122, font: '900 70px "Red Hat Display", system-ui' }); sg.position.set(0, 2.72, -0.98); P(sc, new T.BoxGeometry(2.06, 0.5, 0.05), dk, 0, 2.72, -1.01); sc.add(sg); for (const x of [-0.85, 0.85]) P(sc, new T.CylinderGeometry(0.01, 0.01, 0.5, 8), seil, x, 3.2, -1.0);
      // Sessel und altes Telefon auf einem Hocker
      this.chair = A.sized('kf_armchair', 1.05); this.chair.position.set(0, 0, -0.45); sc.add(this.chair);
      const stool = Q.stumpf(0.55, 0.27); stool.position.set(0.88, 0, -0.18); sc.add(stool);
      const ph = new T.Group(); ph.position.set(0.88, 0.56, -0.18); ph.rotation.y = -0.35; sc.add(ph); const rot = R.mat(studio ? 0xc83a80 : 0xb0241c, { art: 'lack', roughness: 0.22 }), gold = R.mat(0xc89a40, { art: 'metall', roughness: 0.3 }), hell = R.mat(0xf2ead8, { art: 'lack' });
      { const g = new T.CylinderGeometry(0.095, 0.17, 0.13, 40, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * 1.12); g.computeVertexNormals(); P(ph, g, rot, 0, 0.065, 0); P(ph, new T.CylinderGeometry(0.175, 0.18, 0.016, 40), gold, 0, 0.008, 0).scale.x = 1.12; const w = new T.Group(); w.position.set(0, 0.088, 0.112); w.rotation.x = 0.96; ph.add(w); P(w, new T.CylinderGeometry(0.072, 0.075, 0.014, 40), hell, 0, 0, 0); P(w, new T.TorusGeometry(0.058, 0.015, 10, 40), gold, 0, 0.012, 0, Math.PI / 2); for (let i = 0; i < 10; i++) { const a = 0.6 + i * 0.52; P(w, new T.CylinderGeometry(0.0085, 0.0085, 0.01, 14), dk, Math.cos(a) * 0.058, 0.024, Math.sin(a) * 0.058); } for (const s of [-1, 1]) P(ph, Q.rohr([[s * 0.05, 0.12, -0.02], [s * 0.1, 0.17, -0.02], [s * 0.115, 0.215, -0.02]], 0.012), gold); }
      const hand = this.hand = new T.Group(); hand.position.set(0, 0.225, -0.02); ph.add(hand); P(hand, Q.rohr([[-0.145, 0, 0], [-0.08, 0.03, 0], [0, 0.036, 0], [0.08, 0.03, 0], [0.145, 0, 0]], 0.017), rot); for (const s of [-1, 1]) P(hand, Q.lat([[0, -0.034], [0.036, -0.034], [0.042, -0.02], [0.03, 0.012], [0, 0.018]]), rot, s * 0.145, 0, 0, 0, 0, s * 0.35); this.phone = ph;
      { const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([0.15 + u * 0.12 + Math.cos(u * 60) * 0.014, 0.05 - u * 0.5 * (u < 0.9 ? 1 : 1), -0.05 + Math.sin(u * 60) * 0.014]); } P(ph, Q.rohr(pts, 0.004, 240), dk); }
      // Deko: Fackel, Laterne, Pflanzen, Bilderrahmen
      if (A.has('kd_torch_mounted')) { const t = A.sized('kd_torch_mounted', 0.9); t.position.set(-1.75, 1.2, -0.98); sc.add(t); this.torch = t; } if (UL.Lager && UL.Lager.laterne) { const l = UL.Lager.laterne(); l.traverse(o => { if (o.isLight) o.visible = false; }); l.position.set(1.7, 2.0, -0.7); sc.add(l); }
      for (const [n, h, x, z, r] of [['fl_monstera', 1.25, -1.5, -0.55, 1], ['fl_farn', 0.8, 1.75, -0.5, 2], ['fl_faecher', 1.5, -2.0, -0.35, 3], ['fl_farn', 0.6, -1.05, -0.85, 0]]) if (A.has(n)) { const b = A.sized(n, h); b.position.set(x, 0, z); b.rotation.y = r; sc.add(b); }
      this.camBase = new T.Vector3(0, 1.3, UL.portrait() ? 3.2 : 2.4); this.lookAt = new T.Vector3(0, 0.95, -0.4);
      this.camera.position.copy(this.camBase); this.camera.lookAt(this.lookAt);
      this.zoom = 0; this.t = 0;
    }
    update(dt) {
      this.tick(dt); this.t += dt;
      // Handkamera: leichtes Wackeln, langsamer Zoom auf das Gesicht
      const z = this.zoom, c = this.camera;
      c.position.set(this.camBase.x + Math.sin(this.t * 0.7) * 0.04, this.camBase.y + 0.05 * z + Math.sin(this.t * 1.1) * 0.02, this.camBase.z - (UL.portrait() ? 1.1 : 0.8) * z);
      c.lookAt(this.lookAt.x, this.lookAt.y + 0.2 * z, this.lookAt.z);
      this.key.intensity = 13 + Math.sin(this.t * 13) * 0.4 + Math.sin(this.t * 7) * 0.4;
    }
  }

  // Overlay: REC, Bauchbinde
  function overlay(c, sub) {
    const el = document.createElement('div'); el.className = 'phonecam';
    el.innerHTML = `<div class="rec">● REC</div><div class="lower"><b>${esc(c.name)}</b><small>${esc(sub || c.job || '')}</small></div>`;
    document.getElementById('ui').appendChild(el); return el;
  }
  // Zuschauer-Reaktion: fliegende Emojis + Trend-Chip
  Ph.react = (d, c) => {
    const ui = document.getElementById('ui'); if (!ui) return;
    const pool = [].concat(d.sym > 0 ? ['❤️', '👏', '🥰'] : d.sym < 0 ? ['👎', '😠', '🙄'] : [], d.ent > 2 ? ['😂', '🍿', '🔥'] : []);
    if (!pool.length) pool.push('📺');
    const n = Math.min(18, 4 + Math.round((Math.abs(d.sym || 0) + Math.abs(d.ent || 0)) * 1.5));
    const box = document.createElement('div'); box.className = 'reactfx';
    for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.textContent = UL.pick(pool); s.style.left = (8 + Math.random() * 84) + '%'; s.style.animationDelay = (Math.random() * 0.9).toFixed(2) + 's'; s.style.fontSize = (22 + Math.random() * 20) + 'px'; box.appendChild(s); }
    if (c) { const r = Ph.rank(c); const t = document.createElement('div'); t.className = 'trend ' + (d.sym > 0 ? 'up' : d.sym < 0 ? 'down' : ''); t.innerHTML = `📺 Zuschauer: ${d.sym > 0 ? '▲ mögen das' : d.sym < 0 ? '▼ finden das daneben' : '● neugierig'}${d.ent > 2 ? ' · 😂 unterhaltsam' : ''}<br><b>Trend: Platz ${r.pos} von ${r.n}</b>`; box.appendChild(t); }
    ui.appendChild(box); setTimeout(() => box.remove(), 3600);
  };

  // Set öffnen, Figur in den Sessel setzen; gibt {st, f, close} zurück
  async function open(theme, c) {
    const prev = R.stage;
    await UI.fade(true, 0.3);
    UI.cmd([]); UI.hint({});
    const st = new PhoneSet(theme);
    const f = UL.makeFig(c.look); st.scene.add(f.root); st.figs.push(f);
    f.root.position.set(0, 0.05, 0.2); f.root.rotation.y = 0; f.set('sit');
    R.set(st);
    UL.Audio.sfx('phone');
    await UI.fade(false, 0.35);
    const close = async (restore) => { UL.Tags.del('b:phone'); await UI.fade(true, 0.3); if (restore && prev) R.set(prev); await UI.fade(false, 0.3); };
    return { st, f, close };
  }
  const say = (f, text, sec = 3.6) => UL.Tags.set('b:phone', v => v.copy(f.root.position).add(new T.Vector3(0, f.height + 0.35, 0)), esc(text), 'bubble', sec);

  // Spieler im Buschtelefon: zwei Fragen, jede Antwort wirkt aufs Voting → Summe {sym, ent}
  Ph.interview = async ({ theme, me, others }) => {
    const { st, f, close } = await open(theme, me);
    const hud = overlay(me, 'im ' + D.SHOW.phone);
    const qs = UL.rng.shuffle(D.PHONE.slice()).slice(0, UL.bot ? 1 : 2), sum = { sym: 0, ent: 0 }, said = [];
    for (const q of qs) {
      const tgt = UL.pick(others) || me, x = UL.Show.first(tgt);
      st.zoom = 0.2;
      const i = await UI.choose('📞 ' + D.SHOW.phone, `<i>„${esc(q.q)}“</i>`, q.a.map((a, k) => ({ label: a[0].replace(/\{x\}/g, x), value: k + 1 })), { who: 'Stimme aus dem Off', icon: '📞', cls: 'clear' });
      if (!i) break;
      const a = q.a[i - 1], txt = a[0].replace(/\{x\}/g, x);
      st.zoom = 0.75; f.play(a[2] >= 4 ? 'cheer' : 'interact'); say(f, txt);
      UL.Audio.sfx(a[1] < 0 ? 'ooh' : a[2] >= 4 ? 'laugh' : 'ok');
      const d = { sym: a[1], ent: a[2] }; Ph.react(d, me);
      sum.sym += a[1]; sum.ent += a[2]; said.push(txt);
      if (a[0].includes('{x}') && a[1] < 0 && tgt !== me) UL.Show.rel(me, tgt, -6);
      await UL.sleep(UL.bot ? 0.05 : 3.4);
    }
    hud.remove();
    await close(true);
    return { sum, said };
  };

  // Morgen-Clips: Mit-Camper reden im Buschtelefon (oft über dich)
  Ph.clips = async ({ theme, list }) => {
    if (!list.length) return;
    const prev = R.stage;
    for (const { c, text } of list) {
      const { st, f } = await open(theme, c);
      const hud = overlay(c, 'Gestern im ' + D.SHOW.phone);
      st.zoom = 0.4; f.play('interact');
      await UI.say('camp', text, { name: '📞 ' + UL.Show.first(c) });
      hud.remove(); UL.Tags.del('b:phone');
    }
    await UI.fade(true, 0.3); if (prev) R.set(prev); await UI.fade(false, 0.3);
  };
})();
