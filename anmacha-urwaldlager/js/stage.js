/* Urwaldlager – Bühnen: Namensschilder, Kamerafahrten, Moderationsposten (Dschungel-Baumhaus oder Studio-Pult) */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R, A = UL.A;

  // ---------- Namensschilder und Sprechblasen ----------
  const Tags = UL.Tags = { list: new Map() };
  const v = new T.Vector3();
  Tags.set = (id, getPos, html, cls = 'tag', ttl = 0) => {
    let t = Tags.list.get(id);
    if (!t) { const el = document.createElement('div'); document.getElementById('labels').appendChild(el); t = { el }; Tags.list.set(id, t); }
    t.getPos = getPos; t.ttl = ttl; if (t.html !== html || t.cls !== cls) { t.el.className = cls; t.el.innerHTML = html; t.html = html; t.cls = cls; t.w = 0; }
    return t;
  };
  Tags.del = (id) => { const t = Tags.list.get(id); if (t) { t.el.remove(); Tags.list.delete(id); } };
  Tags.clear = () => { Tags.list.forEach(t => t.el.remove()); Tags.list.clear(); };
  Tags.bubble = (id, getPos, text, sec = 3) => (UL.talk && UL.talk(id, Math.min(sec, 0.6 + text.length * 0.055)), 0) || Tags.set('b:' + id, getPos, UL.esc(text), 'bubble', sec);
  Tags.update = (dt, cam) => {
    if (!cam) return;
    const w = innerWidth, h = innerHeight, vis = [];
    Tags.list.forEach((t, id) => {
      if (t.ttl) { t.ttl -= dt; if (t.ttl <= 0) { Tags.del(id); return; } }
      t.getPos(v); v.project(cam);
      const on = v.z < 1 && v.z > -1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      t.el.style.display = on ? '' : 'none';
      if (on) { const x = (v.x + 1) / 2 * w, m = t.cls === 'bubble' ? Math.min(w / 2, 115) : 0; vis.push({ t, x: m ? UL.clamp(x, m, w - m) : x, y: (1 - v.y) / 2 * h, z: v.z }); }
    });
    // Namensschilder nicht übereinander: nähere zuerst, weiter entfernte rutschen nach oben (Größe nur nach Textänderung messen)
    vis.sort((a, b) => a.z - b.z);
    const placed = [];
    for (const o of vis) {
      const t = o.t; if (!t.w) { t.w = t.el.offsetWidth || 60; t.h = t.el.offsetHeight || 20; }
      if (t.cls !== 'bubble') for (let k = 0; k < 6; k++) { const hit = placed.find(p => Math.abs(p.x - o.x) < (p.w + t.w) / 2 + 2 && Math.abs(p.y - o.y) < (p.h + t.h) / 2 + 1); if (!hit) break; o.y = hit.y - (hit.h + t.h) / 2 - 2; }
      placed.push({ x: o.x, y: o.y, w: t.w, h: t.h });
      t.el.style.left = o.x.toFixed(0) + 'px'; t.el.style.top = o.y.toFixed(0) + 'px';
    }
  };

  // ---------- Kamerafahrt ----------
  UL.Cine = class {
    constructor(cam) { this.cam = cam; this.from = null; this.to = null; this.t = 1; this.dur = 1; this.look = new T.Vector3(); this.lookFrom = new T.Vector3(); this.lookTo = new T.Vector3(); this.drift = 0; }
    cut(pos, look) { this.cam.position.copy(pos); this.look.copy(look); this.lookTo.copy(look); this.to = pos.clone(); this.from = pos.clone(); this.t = 1; this.cam.lookAt(look); }
    move(pos, look, dur = 1.5) { this.from = this.cam.position.clone(); this.to = pos.clone(); this.lookFrom.copy(this.look); this.lookTo.copy(look); this.t = 0; this.dur = dur; }
    update(dt) {
      if (this.t < 1 && this.to) {
        this.t = Math.min(1, this.t + dt / this.dur); const k = UL.smooth(this.t);
        this.cam.position.lerpVectors(this.from, this.to, k); this.look.lerpVectors(this.lookFrom, this.lookTo, k);
      } else if (this.drift && this.to) { this.cam.position.x += Math.sin(performance.now() / 2400) * this.drift * dt; }
      this.cam.lookAt(this.look);
    }
  };

  // ---------- Figuren-Helfer ----------
  // Figur mit Kennung (wer spricht gerade?) – Moderatoren, Doc, Ranger und Camper bewegen beim Reden den Mund
  const tagOf = look => { const D = UL.D; for (const c of D.HOSTS.concat([D.DOC, D.RANGER], D.CAST)) if (c.look === look) return c.id; const S = UL.Show && UL.Show.S, m = S && S.campers.find(c => c.look === look); return m ? m.id : ''; };
  UL.makeFig = (look, h) => { const f = new A.Figure(look, { height: h || 1.75 }); f.tag = tagOf(look); return f; };
  const talkers = new Map();
  UL.talk = (id, sec) => { if (id) talkers.set(id, performance.now() + sec * 1000); };
  UL.hush = id => talkers.delete(id);
  UL.talkNow = id => !!id && (talkers.get(id) || 0) > performance.now();
  UL.faceTo = (fig, x, z) => { fig.root.rotation.y = Math.atan2(x - fig.root.position.x, z - fig.root.position.z); };

  // ---------- Moderationsposten ----------
  // Dschungel: Holzplattform am Waldrand mit Schild und Fackeln. Studio: Pult auf der Bühne vor der LED-Wand.
  UL.HostSet = class extends R.Stage {
    constructor(theme, { tod = 'day', withDoc = false, extra = null } = {}) {
      super();
      this.theme = theme;
      const sc = this.scene;
      if (theme === 'studio') {
        this.env = Env().studio(sc, { radius: 14, screenText: ['URWALDLAGER', tod === 'night' ? 'DIE ENTSCHEIDUNG' : 'LIVE'] });
        this.updaters.push(dt => this.env.update(dt));
        const desk = new T.Group(), dk = (w, h, d, c, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), R.mat(c)); m.position.set(0, y, z); m.castShadow = m.receiveShadow = true; desk.add(m); }; dk(3.2, 0.8, 0.6, 0x3a2a1c, 0.4, 0); dk(3.4, 0.07, 0.8, 0x8a5a32, 0.83, 0); dk(3.42, 0.04, 0.03, 0xffc040, 0.78, 0.4); desk.position.set(0, 0, -0.95); sc.add(desk);
        const front = R.sign(['URWALDLAGER', 'Die Promi-Show'], 2.6, 0.7, { w: 512, h: 140, font: '900 54px system-ui' }); front.position.set(0, 0.42, -0.63); sc.add(front);
        this.spot = new T.SpotLight(R.lin(0xfff2d0), 1.3, 30, 0.5, 0.6); this.spot.position.set(0, 9, 7); this.spot.target.position.set(0, 1, -1.5); sc.add(this.spot, this.spot.target);
      } else {
        this.env = Env().jungle(sc, { tod, radius: 10, clear: [{ x: 0, z: 1.5, r: 8.5, k: 0.5 }], seed: 11 });
        // Moderationsplattform: Planken, Geländer, Schild, Fackeln, dahinter Hängebrücke und Felsen
        const L = UL.Lager, Q = UL.Requisiten, HO = Q.H(0x86623c), RI = R.mat(0x6e5238, { art: 'rinde' }); this.h = (x, z) => this.env.height(x, z);
        for (let i = 0; i < 22; i++) Q.P(sc, new T.BoxGeometry(0.31, 0.09, 4.1), HO, -3.5 + (i + 0.5) * 7 / 22, 0.255, -1.5); Q.P(sc, new T.BoxGeometry(7, 0.2, 3.9), RI, 0, 0.1, -1.5);
        for (let i = 0; i < 8; i++) Q.P(sc, new T.CylinderGeometry(0.06, 0.075, 1.3), RI, -3.5 + i, 0.9, -3.45); for (const y of [0.85, 1.45]) Q.P(sc, new T.CylinderGeometry(0.045, 0.05, 7.3), RI, 0, y, -3.45, 0, 0, Math.PI / 2 + 0.01);
        const board = this.board = L.schild(['URWALDLAGER', 'Die Promi-Show'], 3.3, 1.05); board.position.set(0, 2.75, -3.5); sc.add(board); for (const x of [-1.8, 1.8]) Q.P(sc, new T.CylinderGeometry(0.09, 0.12, 3.6), RI, x, 1.75, -3.6);
        for (const x of [-3.55, 3.55]) { const t = Q.fackel(1.9); t.position.set(x, 0.2, -0.9); sc.add(t); const f = R.fire(0.32); f.position.set(x, 2.12, -0.9); this.add(f); }
        for (const x of [-2.6, 2.7]) { const l = L.laterne(tod === 'night' ? 0.8 : 0); l.position.set(x, 1.5, -3.4); sc.add(l); } const kb = Q.kiste(0.7); kb.position.set(-2.9, 0.3, -2.7); kb.rotation.y = 0.3; sc.add(kb); const fs = Q.fass(0.85); fs.position.set(2.9, 0.3, -2.8); sc.add(fs);
        const br = this.bridge = UL.ropeBridge(14, 1.6); br.position.set(6, 2.2, -11); br.rotation.y = 0.4; sc.add(br);
      }
      this.hosts = UL.D.HOSTS.map((h, i) => { const f = UL.makeFig(h.look, i ? 1.82 : 1.72); f.root.position.set(i ? 0.75 : -0.75, theme === 'studio' ? 0 : 0.3, -1.6); f.root.rotation.y = i ? -0.18 : 0.18; sc.add(f.root); this.figs.push(f); return f; });
      if (withDoc) { const d = this.doc = UL.makeFig(UL.D.DOC.look, 1.7); d.root.position.set(2.2, theme === 'studio' ? 0 : 0.3, -1.2); d.root.rotation.y = -0.6; sc.add(d.root); this.figs.push(d); }
      if (tod === 'night' && theme !== 'studio') { const kl = new T.PointLight(R.lin(0xffdcb0), 1.5, 14, 1.2); kl.position.set(0, 4.2, 4.2); sc.add(kl); }
      this.cine = new UL.Cine(this.camera);
      this.wide(true);
      if (extra) extra(this);
    }
    eye(f) { return f.root.position.clone().add(new T.Vector3(0, f.height * 0.82, 0)); }
    wide(cut) { const y = this.theme === 'studio' ? 0 : 0.3; const p = new T.Vector3(0, 1.9 + y, 4.6), l = new T.Vector3(0, 1.25 + y, -1.4); cut ? this.cine.cut(p, l) : this.cine.move(p, l, 1.2); }
    close(i) {
      const f = i === 'doc' ? this.doc : this.hosts[i]; if (!f) return;
      const e = this.eye(f), dir = new T.Vector3(Math.sin(f.root.rotation.y), 0, Math.cos(f.root.rotation.y));
      this.cine.move(e.clone().add(dir.multiplyScalar(2.4)).add(new T.Vector3(i === 0 ? 0.5 : -0.5, 0.1, 0)), e.clone().add(new T.Vector3(0, -0.15, 0)), 0.8);
    }
    // eine Zeile sprechen: Kamera auf Sprecher, Gestik
    async line(who, text) {
      const i = who === 'lotte' ? 0 : who === 'mats' ? 1 : who === 'doc' ? 'doc' : -1;
      if (i !== -1) { if (this.noClose) { this.cine.move(new T.Vector3(0, 2.3, 6.4), new T.Vector3(0, 1.5, -1), 1); } else if (Math.random() < 0.65) this.close(i); else this.wide(); const f = i === 'doc' ? this.doc : this.hosts[i]; if (f) f.play(UL.pick(['interact', 'use', 'idle2']), {}); }
      await UL.UI.say(who, text);
    }
    async mod(key, vars, all) {
      const L = UL.D.MOD[key]; if (!L) return;
      const list = all ? L : [UL.pick(L)];
      for (const [w, t] of list) await this.line(w, UL.UI.fmt(t, vars));
    }
    update(dt) { this.tick(dt); this.cine.update(dt); }
  };
  const Env = () => UL.Env;

})();
