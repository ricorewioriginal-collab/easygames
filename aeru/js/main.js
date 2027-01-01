/* AERU – Hauptprogramm: Bild, Licht, Schleife, Level laden, Spielregeln (Edelsteine, Drachen, Eier, Funkel), Menüs, Flug, Bosse. */
import * as T from 'three';
import { EffectComposer } from '../vendor/addons/postprocessing/EffectComposer.js'; import { RenderPass } from '../vendor/addons/postprocessing/RenderPass.js'; import { UnrealBloomPass } from '../vendor/addons/postprocessing/UnrealBloomPass.js'; import { OutputPass } from '../vendor/addons/postprocessing/OutputPass.js';
import { sky, motes, loadNature, texReady, uTime, uRes, setAniso, dispose } from './kit.js';
import { preloadMon, Creature } from './mon.js'; import { World } from './world.js'; import { Bau } from './bau.js'; import { Ents, GEM, eggMesh, glowTex } from './ents.js'; import { Hero } from './hero.js'; import { Cam } from './cam.js'; import { FX } from './fx.js';
import { Input } from './input.js'; import { Sound } from './audio.js'; import { UI, ICON } from './ui.js'; import * as SV from './save.js'; import { LEVELS, THEMES, REALMS, ORDER } from './levels.js'; import { Cine, INTRO, ENDE } from './cine.js'; import { Boss } from './boss.js'; import { Flight } from './flight.js'; import { Leben } from './leben.js';
const { sin, cos, min, max, hypot, atan2, PI, abs } = Math, $ = s => document.querySelector(s), cfg = SV.cfg, sleep = ms => new Promise(r => setTimeout(r, ms)), clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const mobile = matchMedia('(pointer:coarse)').matches && !matchMedia('(pointer:fine)').matches, tvish = /[?&]tv\b/.test(location.search) || /TV|Tizen|Web0S|SmartTV|AFT/i.test(navigator.userAgent);
const QUAL = { low: { dpr: 1, shadow: 0, grass: 0.35, trees: 0.6, bloom: 0, particles: 500, motes: 60 }, mid: { dpr: 1.35, shadow: 1024, grass: 0.65, trees: 0.85, bloom: 0, particles: 800, motes: 120 }, high: { dpr: 1.7, shadow: 2048, grass: 1, trees: 1, bloom: 1, particles: 1100, motes: 220 }, ultra: { dpr: 2, shadow: 3072, grass: 1.35, trees: 1.15, bloom: 1, particles: 1500, motes: 320 } };
const autoQ = () => { const m = navigator.deviceMemory || 4, c = navigator.hardwareConcurrency || 4; if (tvish) return 'low'; if (mobile) return m <= 3 || c <= 4 ? 'low' : 'mid'; return c <= 4 || m <= 4 ? 'mid' : 'high'; }, qname = () => QUAL[cfg.q] ? cfg.q : autoQ();
const cv = $('#gl'); let R, composer, bloom, scene, camera;
const G = window.AERU = { LEVELS,
  cfg, S: null, Q: QUAL[qname()], L: null, id: null, W: null, E: null, H: null, C: null, fx: null, mode: 'boot', alive: true, health: 3, paused: false, t: 0, pr: null,
  qName: () => autoQ(), qNeu() { this.Q = QUAL[qname()]; composer = null; R.shadowMap.enabled = !!this.Q.shadow; this.resize(); if (this.id) { const m = this.mode, pz = this.paused; this.load(this.id, { keep: 1, quiet: 1 }).then(() => { if (m === 'title' || m === 'menu') { this.mode = m; this.paused = pz; } }); } },
  sfx(n, v) { this.snd.play(n, v); }, shake(a) { this.C.shake(a); this.inp.rumble(a, 140); },
  toast(t, once) { if (once) { if (this.S?.seen[once]) return; if (this.S) this.S.seen[once] = 1; } this.ui.toast(t); },
  resize() { const w = innerWidth, h = innerHeight; R.setPixelRatio(min(devicePixelRatio || 1, this.Q.dpr)); R.setSize(w, h, false); R.getDrawingBufferSize(uRes.value); camera.aspect = w / h; camera.updateProjectionMatrix(); if (composer) { composer.setPixelRatio(R.getPixelRatio()); composer.setSize(w, h); } document.documentElement.classList.toggle('hoch', w < h); },
  /* ---------- Level laden */
  async load(id, o = {}) {
    this.mode = 'load'; this.paused = false; await this.fade(1); const L = LEVELS[id]; if (!L) { this.ui.toast('Dieses Gebiet ist noch im Nebel.'); this.mode = 'play'; this.fade(0); return; }
    const prev = this.id; this.id = id; this.L = L; this.th = THEMES[L.theme]; this.flight?.dispose(); this.flight = null; this.boss?.dispose(); this.boss = null;
    if (this.lv) { dispose(this.lv); this.E?.dispose(); for (const c of this.E?.foes || []) c.c.dispose(); for (const c of this.E?.fodder || []) c.c.dispose(); for (const c of this.E?.thieves || []) c.c.dispose(); for (const c of this.E?.dragons || []) c.c.dispose(); for (const c of this.E?.npcs || []) c.c.dispose(); }
    const lv = this.lv = new T.Group(); scene.add(lv); const th = this.th;
    await preloadMon(this.needMon(L)); await loadNature();
    const W = this.W = new World(L, this.Q, th); lv.add(W.g); const B = this.bau = new Bau(W, th); L.build?.(B, W);
    if (L.exit) L.portals = [...(L.portals || []).filter(p => !p.exit), { at: L.exit, exit: 1, name: 'Zurück: ' + LEVELS[REALMS[L.realm - 1].hub].name, col: '#ffffff', col2: '#8ad8ff', ry: L.exitRy ?? 0 }];
    const E = this.E = new Ents(this, W, L, null, this.fx); E.build(lv); lv.add(B.build()); this.pr = SV.lv(id); E.apply(this.pr); E.funkel(lv);
    const avoid = [...E.gems.map(g => [g.x, g.z, 1.4]), ...E.breaks.map(b => [b.p.x, b.p.z, 2]), ...E.dragons.map(d => [d.p.x, d.p.z, 4]), ...E.portals.map(p => [p.p.x, p.p.z, 6]), ...Object.values(W.nodes).map(n => [n.x, n.z, n.r * 0.5]), ...E.foes.map(e => [e.home.x, e.home.z, 2])]; W.plants(avoid); this.leben?.dispose(); this.leben = new Leben(this, W, th, L, lv);
    // Himmel, Licht, Nebel
    if (this.sky) { this.sky.dome.removeFromParent(); this.sky.env.dispose(); } this.sky = sky(R, th); scene.add(this.sky.dome); scene.environment = this.sky.env.texture; scene.fog = new T.Fog(th.fog[0], th.fog[1], th.fog[2]); R.toneMappingExposure = th.exp || 1.05;
    const sd = this.sky.dir; this.sun.color.set(th.sun[0]); this.sun.intensity = th.sun[1]; this.sunDir = sd.clone(); this.hemi.color.set(th.hemi[0]); this.hemi.groundColor.set(th.hemi[1]); this.hemi.intensity = th.hemi[2]; if (bloom) bloom.strength = (th.bloom || 0.6) * 0.55;
    if (this.mote) this.mote.removeFromParent(); this.mote = motes(th.motes || 'staub', this.Q.motes, [60, 24, 60]); lv.add(this.mote);
    for (const p of B.lights.slice(0, 6)) { const l = new T.PointLight('#ffb860', 6, 9, 1.8); l.position.set(p[0], p[1], p[2]); lv.add(l); }
    // Totale
    const tv = E.gems.filter(g => !g.loose).reduce((a, g) => a + g.v, 0) + E.breaks.reduce((a, b) => a + b.val, 0) + E.foes.reduce((a, e) => a + e.val, 0) + Object.entries(L.targets || {}).reduce((a, [k, v]) => a + v.length * (k === 'ring' ? 2 : 5), 0); this.tot = { g: tv, d: E.dragons.length + (L.reward ? 1 : 0), e: E.thieves.length }; this.pr.tot = this.tot;
    // Startpunkt
    const H = this.H; H.flying = false; let sp = L.spawn, from = o.from && E.portals.find(p => p.q.to === o.from);
    if (from) { const p = from.p, ry = from.ry; H.place(p.x + sin(ry + PI) * -0 + sin(ry) * 0 - sin(ry) * -5 * -1 * -1, p.y, p.z + cos(ry) * 5, ry + PI); const gx = p.x + sin(ry) * 0, gz = p.z + cos(ry) * 5.5; H.place(gx, W.ground(gx, gz), gz, ry); }
    else if (o.at) H.place(o.at.x, o.at.y, o.at.z, o.at.yaw || 0);
    else { const q = typeof sp[0] === 'string' ? E.pos(sp) : E.pos([sp[0], sp[1]]); H.place(q.x, W.ground(q.x, q.z), q.z, sp[3] ?? sp[2] ?? 0); }
    this.check = { x: H.pos.x, y: H.pos.y, z: H.pos.z, yaw: H.yaw }; this.alive = true; if (!o.keep) this.health = 3; this.ui.health(this.health); E.fp.copy(H.pos).y += 1.4;
    if (L.kind === 'flight') { this.flight = new Flight(this, L, lv); H.flying = true; H.pos.y = W.terrain(H.pos.x, H.pos.z) + 14; }
    if (L.kind === 'boss') this.boss = new Boss(this, L, lv);
    this.C.override = null; this.C.snap(H); this.stats(); this.S.at = id; SV.store();
    R.compile(scene, camera); await texReady(); this.snd.music(th.music); this.mode = 'play'; this.inp.settle(); await this.fade(0);
    if (!o.quiet) this.ui.card(L.name, { hub: 'Heimatwelt · ' + REALMS[L.realm - 1].name, level: REALMS[L.realm - 1].name, flight: 'Flugprüfung', boss: 'Bosskampf' }[L.kind]);
    if (L.kind === 'flight') this.flight.start(); if (L.kind === 'boss') this.boss.start();
  },
  needMon(L) { const s = new Set(['aeru', 'funkel', 'wolli', 'dieb']); for (const f of L.foes || []) { const d = { kobold: 'imp', eber: 'boar', panzer: 'beetle', krabbe: 'crab', ritter: 'lizard', oger: 'ogre', golem: 'golem', baum: 'treant', pilz: 'shroom', frosch: 'frog', fleder: 'bat', spinne: 'spider', schleim: 'slime', frost: 'frostling', harpye: 'harpy', skorpion: 'scorpion', irrlicht: 'wisp' }[f[0]]; if (d) s.add(d); } for (const d of L.dragons || []) s.add(d.m); if (L.reward) s.add(L.reward.m); for (const n of L.npcs || []) s.add(n.m); for (const m of Boss.needs(L)) s.add(m); return [...s]; },
  async fade(v) { const f = $('#fade'); f.classList.toggle('an', !!v); await sleep(v ? 420 : 300); },
  /* ---------- Zahlen */
  stats(show) { const p = this.pr, t = this.tot; this.ui.stats({ g: p.v || 0, gt: t.g, d: p.d.length + (p.x.includes('reward') ? 1 : 0), dt: t.d, e: p.e.length, et: t.e }, show); },
  realmDragons(r) { let n = 0; for (const id of ORDER[r]) { const p = this.S.lv[id]; if (p) n += p.d.length + (p.x.includes('reward') ? 1 : 0); } return n; },
  known(id) { return this.pr?.g.includes(id); },
  gem(g) { const p = this.pr; if (g.id != null && !p.g.includes(g.id)) p.g.push(g.id); p.v = (p.v || 0) + g.v; const now = this.t; this.gk = now - (this.gT ?? -9) < 0.9 ? min(12, (this.gk || 0) + 1) : 0; this.gT = now; this.snd.play('gem' + g.v, 1, 2 ** (this.gk / 12 * 0.7)); this.stats('gem'); this.dirty = 1; if (p.v >= this.tot.g && !p.x.includes('alle')) { p.x.push('alle'); this.ui.card('Alle Edelsteine!', this.L.name + ' · ' + this.tot.g + ' ◆', 3000); this.snd.play('sieg'); } },
  gemValue(v, at) { this.E.spill(at.x, at.y, at.z, v, 'bonus' + Math.random()); },
  heal() { if (this.health < 3) { this.health++; this.ui.health(this.health); this.snd.play('heil'); } },
  hit(from) { if (!this.alive || this.H.inv > 0 || this.cine) return; if (!this.H.hurt(from, this)) return; this.health--; this.ui.health(this.health); if (this.health < 0) this.down(); else if (this.health === 0) this.toast('Funkel ist fort! Feuer einen Wolli an – sein Lichtfalter holt Funkel zurück.', 'tip-funkel0'); },
  async down() { this.alive = false; this.sfx('autsch'); this.ui.card('Uff!', 'Aeru braucht eine Pause', 1800); await sleep(900); await this.fade(1); const c = this.check; this.H.place(c.x, c.y, c.z, c.yaw); this.C.snap(this.H); this.health = 3; this.ui.health(3); this.alive = true; if (this.H.flying) this.H.pos.y += 10; await this.fade(0); },
  async fell() { if (this.falling) return; this.falling = 1; this.sfx(this.W.waterY > -90 ? 'platsch' : 'wahl'); this.fx.dust(this.H.pos.x, this.W.waterY, this.H.pos.z, 10, 1.5, '#e8f8ff'); this.health--; this.ui.health(this.health); await this.fade(1); if (this.health < 0) { this.health = 3; this.ui.health(3); const c = this.check; this.H.place(c.x, c.y, c.z, c.yaw); } else { const s = this.H.safe; this.H.place(s.x, s.y, s.z, this.H.yaw); } this.C.snap(this.H); await this.fade(0); this.falling = 0; },
  bash(p) { this.E.bash(p); this.boss?.bash(p); }, bonk(p, yaw, soft) { if (!soft) this.boss?.bonk?.(p, yaw); },
  bounce(e) { const h = this.H; h.charging = 0; h.speed = 0; h.bonk = 0.5; h.st = 'air'; h.on = false; h.vel.set(-sin(h.yaw) * 6, 4, -cos(h.yaw) * 6); this.sfx('bonk'); this.shake(0.3); this.toast(`${e.d.n} ist zu schwer zum Rammen – feuer ihn an!`, 'tip-' + e.d.m); },
  foeDown(e) { this.boss?.minion?.(e); }, broke(b) { },
  catchThief(s) { if (s.done) return; s.done = true; s.fade = 0; this.sfx('ei'); this.fx.spark(s.p.x, s.p.y + 0.8, s.p.z, s.col, 24, 6); this.pr.e.push(s.id); SV.store(); this.stats('ei'); this.ui.card(s.name + ' zurückerobert!', 'Drachenei ' + this.pr.e.length + ' / ' + this.tot.e, 2600); },
  async freeDragon(d) { if (d.free || this.cine) return; d.free = true; this.pr.d.push(d.id); this.check = { x: this.H.pos.x, y: this.H.pos.y, z: this.H.pos.z, yaw: this.H.yaw }; SV.store(); await this.cines.free(d); this.stats('drache'); this.afterDragon(); },
  afterDragon() { const r = this.L.realm, n = this.realmDragons(r), need = REALMS[r - 1].need; if (n === need) this.toast(`${n} Drachen befreit – das Bossportal in der Heimatwelt ist offen!`); },
  npc(n) { if (this.cine) return; const id = n.q.id; if (id === 'wimbel' || id === 'wimbel2' || id === 'wimbel3') return this.wimbel(n); },
  wimbel(n) { const r = this.L.realm, S = this.S, next = REALMS[r], bossDone = SV.lv(REALMS[r - 1].boss).x.includes('boss'); const say = (t, go) => { this.mode = 'dlg'; this.ui.say([['Kapitänin Wimbel', t, '#8ad8ff']], () => { this.mode = 'play'; go?.(); }); };
    if (next && bossDone) { const opts = [{ t: `Nach ${next.name} fliegen`, go: () => { this.ui.close(); this.mode = 'play'; S.realm = max(S.realm, r + 1); this.load(next.hub); } }]; if (r > 1) opts.push({ t: `Zurück nach ${REALMS[r - 2].name}`, go: () => { this.ui.close(); this.mode = 'play'; this.load(REALMS[r - 2].hub); } }); opts.push({ t: 'Noch nicht', go: () => { this.ui.close(); this.mode = 'play'; } }); this.mode = 'menu'; this.ui.open({ title: 'Kapitänin Wimbel', sub: 'Die „Pustewind“ ist startklar. Wohin?', items: opts, back: () => { this.ui.close(); this.mode = 'play'; } }); return; }
    if (r > 1) { this.mode = 'menu'; this.ui.open({ title: 'Kapitänin Wimbel', sub: next ? 'Erst wenn hier der Boss besiegt ist, fliegen wir weiter. Zurück geht immer.' : 'Weiter als bis hierher fliegt die Pustewind nicht.', items: [{ t: `Zurück nach ${REALMS[r - 2].name}`, go: () => { this.ui.close(); this.mode = 'play'; this.load(REALMS[r - 2].hub); } }, { t: 'Hierbleiben', go: () => { this.ui.close(); this.mode = 'play'; } }], back: () => { this.ui.close(); this.mode = 'play'; } }); return; }
    say(`Ahoi, Kleiner! Mein Luftschiff, die Pustewind, bringt dich nach ${next.name}. Aber erst muss Brams weg – der Rüpel hält den Wind gefangen. Sein Turnierplatz öffnet sich, wenn du ${REALMS[r - 1].need} Drachen in den Sonnwiesen befreit hast.`); },
  portal(p) { if (this.cine || this.mode !== 'play') return; const q = p.q; if (q.exit) return this.load(REALMS[this.L.realm - 1].hub, { from: this.id });
    if (q.boss) { const r = this.L.realm, n = this.realmDragons(r), need = REALMS[r - 1].need; if (n < need) { this.toast(`Das Bossportal ist versiegelt. Befreie ${need} Drachen in ${REALMS[r - 1].name} (${n} / ${need}).`); return; } }
    this.sfx('portal'); this.load(q.to); },
  target(t) { this.flight?.hitTarget(t); },
  /* ---------- Sprachausgabe (eingebettet über anmacha-cloud.js) */
  speak(txt, who) { if (!cfg.voice) return; try { const m = window.AnmachaCloud?.speak || window.EasyGamesSpeak; if (m) { m(txt, { lang: 'de-DE' }); return; } const u = new SpeechSynthesisUtterance(txt); u.lang = 'de-DE'; u.rate = 1.05; u.pitch = /Morbel/.test(who) ? 0.7 : /Funkel/.test(who) ? 1.5 : /Aeru/.test(who) ? 1.3 : 1; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* ohne Stimme */ } },
  hush() { try { speechSynthesis.cancel(); } catch (e) { /* egal */ } },
  /* ---------- Menüs */
  pause() { if (this.mode !== 'play') return; this.mode = 'menu'; this.paused = true; this.snd.play('klick'); const hub = this.L.kind === 'hub', back = () => this.resume();
    this.ui.open({ title: 'Pause', sub: `${this.L.name} · ${REALMS[this.L.realm - 1].name}`, back, items: [{ t: 'Weiter', go: back }, { t: 'Reiseführer', go: () => this.atlas(1) }, { t: 'Einstellungen', go: () => this.ui.settings(() => this.pause2()) }, ...(hub ? [] : [{ t: 'Zurück zur Heimatwelt', go: () => { this.ui.close(); this.paused = false; this.load(REALMS[this.L.realm - 1].hub, { from: this.id }); } }]), { t: 'Zum Titelbild', go: () => { this.ui.close(); this.title(); } }] }); },
  pause2() { this.mode = 'play'; this.pause(); },
  resume() { this.ui.close(); this.paused = false; this.mode = 'play'; this.inp.settle(); },
  atlas(fromPause) { if (this.mode !== 'play' && !fromPause) return; this.mode = 'menu'; this.paused = true; const S = this.S, rows = []; for (const r of REALMS) { if (r.id > S.realm) { rows.push(`<h3 class="zu">${r.name} · noch hinter den Wolken</h3>`); continue; } rows.push(`<h3 style="--c:${r.col}">${r.name} <small>${this.realmDragons(r.id)} Drachen befreit</small></h3>`); for (const id of ORDER[r.id]) { const L = LEVELS[id]; if (!L) continue; const p = S.lv[id], t = p?.tot; const k = L.kind === 'flight' ? (p?.x.includes('reward') ? '✓ Flug gemeistert' : 'Flugprüfung') : L.kind === 'boss' ? (p?.x.includes('boss') ? '✓ besiegt' : 'Bosskampf') : ''; rows.push(`<div class="arow${id === this.id ? ' hier' : ''}"><b>${L.name}</b><span>${ICON.gem}${p?.v || 0}${t ? ' / ' + t.g : ''}</span><span>${ICON.drache}${p ? p.d.length + (p.x.includes('reward') ? 1 : 0) : 0}${t ? ' / ' + t.d : ''}</span><span>${ICON.ei}${p?.e.length || 0}${t ? ' / ' + t.e : ''}</span><em>${k}</em></div>`); } }
    const back = () => fromPause ? this.pause2() : this.resume(); this.ui.open({ title: 'Reiseführer', html: `<div class="atlas">${rows.join('')}</div>`, cls: 'breit', back, items: [{ t: 'Zurück', go: back }] }); },
  async title() { this.mode = 'title'; this.paused = false; this.ui.close(); $('#hud').hidden = true; $('#touch').hidden = true; if (!this.id || this.L.kind !== 'hub' || this.L.realm !== 1) { if (!this.S) this.S = SV.S || SV.tmp(); await this.load('sonnhof', { quiet: 1 }); } this.mode = 'title'; this.snd.music('titel');
    const go = () => { const has = SV.has(); this.ui.open({ logo: '<span class="l1">AERU</span><span class="l2">Die Sterneninseln</span>', cls: 'titel', foot: 'Ein easygames-Abenteuer · Handy, PC, TV und Controller', items: [...(has ? [{ t: 'Weiterspielen', s: this.saveInfo(), go: () => this.cont() }] : []), { t: has ? 'Neues Abenteuer' : 'Abenteuer beginnen', go: () => has ? this.ui.open({ title: 'Neues Abenteuer?', sub: 'Der bisherige Spielstand wird überschrieben.', items: [{ t: 'Ja, neu beginnen', go: () => this.neu() }, { t: 'Abbrechen', go }], back: go }) : this.neu() }, { t: 'Einstellungen', go: () => this.ui.settings(go) }, { t: 'Steuerung', go: () => this.ui.controls(go) }, { t: 'Mitwirkende', go: () => this.credits(go) }, { t: 'Spielesammlung', go: () => { location.href = '../'; } }] }); }; go(); },
  saveInfo() { const S = SV.S; if (!S) return ''; let d = 0, g = 0; for (const k in S.lv) { d += S.lv[k].d.length + (S.lv[k].x.includes('reward') ? 1 : 0); g += S.lv[k].v || 0; } return `${LEVELS[S.at]?.name || ''} · ${d} Drachen · ${g} Edelsteine`; },
  credits(back) { this.ui.open({ title: 'Mitwirkende', cls: 'breit', html: `<p class="cred">Spiel, Welt, Figuren, Geschichte und Code: <b>easygames</b> (RicoReWi).<br>Musik: eigene Kompositionen mit Aufnahmen der <b>VSCO 2 Community Edition</b> (CC0). Figuren-Baukasten und viele Klänge aus <b>Aetherion</b> (eigene Arbeiten).<br>Bäume und Oberflächen: Poly Haven (CC0). Geräusche: freesound.org und Kenney (CC0), Liste in LIZENZEN.md.<br>Schrift: Saira, Fira Sans (SIL OFL). Grafik: three.js (MIT).</p>`, back, items: [{ t: 'Zurück', go: back }] }); },
  async neu() { this.ui.close(); this.S = SV.neu(); $('#hud').hidden = false; this.touchUI(); await this.load('sonnhof', { quiet: 1 }); await this.cines.play(INTRO); this.S.intro = true; SV.store(); this.ui.card('Sonnhof', 'Heimatwelt · Sonnwiesen'); this.toast('Befreie die Drachen aus dem Kristall – lauf einfach gegen eine Statue.'); },
  async cont() { this.ui.close(); this.S = SV.S; $('#hud').hidden = false; this.touchUI(); await this.load(this.S.at || 'sonnhof'); },
  touchUI() { const on = this.inp.dev === 'touch' || (mobile && this.inp.dev !== 'pad' && this.inp.dev !== 'key'); $('#touch').hidden = !on; document.documentElement.classList.toggle('coarse', on); },
  /* ---------- Schleife */
  frame(dt) {
    this.t += dt; uTime.value = this.t; const inp = this.inp, H = this.H; if (!H || this.mode === 'boot') return;
    const play = this.mode === 'play' && !this.paused, mv = inp.poll(dt);
    if (this.mode === 'title') { const a = this.t * 0.05; this.C.override = { from: new T.Vector3(sin(a) * 46, 22, cos(a) * 46 + 10), look: new T.Vector3(0, 6, -6), dur: 0, t: 0, fov: 50 }; this.C.cine(dt); H.update(dt, { x: 0, y: 0 }, 0, {}, () => false, this.W, this); this.E.update(dt, H, this.C); }
    else if (this.cine) { this.cine.update(dt); H.update(dt, { x: 0, y: 0 }, this.C.yaw, {}, () => false, this.W, this); this.E.update(dt, H, this.C); this.C.update(dt, H, this.W, null); }
    else if (play) {
      inp.playing = true; const press = a => inp.take(a); if (press('pause')) { this.pause(); return; } if (press('atlas')) { this.atlas(); return; } if (press('hint')) { this.E.hint = 2.4; this.sfx('funkel'); }
      H.update(dt, mv, this.C.yaw, inp.held, press, this.W, this); inp.clear();
      if (H.flame > 0) this.E.flame(H.mouth, H.headF.clone().setY(0).normalize()); if (H.charging || H.flying && H.boosting) this.E.charge(H, H.superT > 0); if (H.flying) this.flight?.update(dt);
      this.E.update(dt, H, this.C); this.boss?.update(dt); this.C.update(dt, H, this.W, mv); this.ui.tick(dt);
      if (!H.flying && (H.pos.y < this.W.killY || (this.W.waterY > -90 && H.pos.y < this.W.waterY - 0.35))) this.fell();
      this.snd.loop('k_wind', H.st === 'glide' || H.flying ? 0.35 : 0); this.S.t += dt; if ((this.saveT = (this.saveT || 0) + dt) > 4 && this.dirty) { this.saveT = 0; this.dirty = 0; SV.store(); }
      // Portal-Schild
      const pn = this.E.portals.find(p => p.near && !p.q.exit); if (pn !== this.pShown) { this.pShown = pn; if (pn) { const pr = this.S.lv[pn.q.to], t = pr?.tot; this.ui.promptOn(`<b>${pn.q.name}</b>${t ? `<span>${ICON.gem}${pr.v || 0}/${t.g}</span><span>${ICON.drache}${pr.d.length + (pr.x.includes('reward') ? 1 : 0)}/${t.d}</span>` + (t.e ? `<span>${ICON.ei}${pr.e.length}/${t.e}</span>` : '') : '<span>noch nicht betreten</span>'}${pn.q.boss && this.realmDragons(this.L.realm) < REALMS[this.L.realm - 1].need ? `<span class="zu">🔒 ${this.realmDragons(this.L.realm)} / ${REALMS[this.L.realm - 1].need} Drachen</span>` : ''}`); } else this.ui.promptOn(null); }
    } else { this.ui.tick(dt, true); }
    // Licht folgt Aeru (Schattenfeld)
    const p = H.pos; this.sun.position.set(p.x + this.sunDir.x * 60, p.y + this.sunDir.y * 60, p.z + this.sunDir.z * 60); this.sun.target.position.copy(p); if (this.mote) this.mote.material.uniforms.o.value.set(camera.position.x - 30, camera.position.y - 10, camera.position.z - 30); this.bau?.update(this.t); this.leben?.update(dt, camera, H); this.fx.update(dt, innerHeight * R.getPixelRatio() * 0.9);
  },
};
/* ---------- Start */
async function boot() {
  R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.toneMapping = T.ACESFilmicToneMapping; R.outputColorSpace = T.SRGBColorSpace; R.shadowMap.enabled = !!G.Q.shadow; R.shadowMap.type = T.PCFSoftShadowMap; setAniso(min(8, R.capabilities.getMaxAnisotropy()));
  scene = new T.Scene(); camera = new T.PerspectiveCamera(55, 1, 0.1, 900); G.scene = scene; G.camera = camera; G.R = R;
  const sun = G.sun = new T.DirectionalLight('#fff', 3); sun.castShadow = !!G.Q.shadow; const sz = G.Q.shadow || 1024; sun.shadow.mapSize.set(sz, sz); const sc = sun.shadow.camera; sc.left = sc.bottom = -34; sc.right = sc.top = 34; sc.near = 1; sc.far = 160; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target); G.hemi = new T.HemisphereLight('#cfe', '#664', 0.7); scene.add(G.hemi); G.sunDir = new T.Vector3(0.5, 0.7, 0.4);
  G.fx = new FX(scene, G.Q); G.snd = new Sound(); G.inp = new Input(cv); G.ui = new UI(G); G.C = new Cam(camera); G.cines = new Cine(G);
  G.inp.touch($('#touch')); G.inp.onDev = d => { if (G.mode === 'play') G.touchUI(); }; G.inp.on = (a, rep) => { if ((G.mode === 'menu' || G.mode === 'title' || G.mode === 'dlg' || G.ui.dlg) && G.ui.key(a)) { G.inp.clear(); return; } if (G.cine && (a === 'ok' || a === 'fire' || a === 'pause')) { G.cine.skip(a); G.inp.clear(); } };
  cv.addEventListener('click', () => { if (G.mode === 'play' && cfg.mouse && !mobile && G.inp.dev !== 'touch' && !G.inp.lock) cv.requestPointerLock?.()?.catch?.(() => {}); });
  addEventListener('resize', () => G.resize()); G.resize(); window.__aeruBoot?.();
  await preloadMon(['aeru', 'funkel', 'wolli', 'dieb']); G.H = new Hero(scene, G.fx); window.__aeruBoot?.();
  let last = performance.now(), acc = 0; const loop = now => { requestAnimationFrame(loop); let dt = min(0.05, (now - last) / 1000); last = now; G.frame(dt); render(); fps(dt); }; requestAnimationFrame(loop);
  const q = new URLSearchParams(location.search); if (q.get('level')) { G.S = SV.S || SV.neu(); $('#hud').hidden = false; G.touchUI(); await G.load(q.get('level')); } else await G.title(); window.__aeruReady = true;
}
function render() { if (G.Q.bloom) { if (!composer) { composer = new EffectComposer(R); composer.addPass(new RenderPass(scene, camera)); bloom = new UnrealBloomPass(new T.Vector2(innerWidth, innerHeight), (G.th?.bloom || 0.6) * 0.55, 0.6, 0.82); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.setPixelRatio(R.getPixelRatio()); composer.setSize(innerWidth, innerHeight); } composer.render(); } else R.render(scene, camera); }
// Automatische Grafikstufe: bei dauerhaft langsamen Bildern eine Stufe herunter
let fA = 0, fN = 0, fT = 0; function fps(dt) { fA += dt; fN++; if (fA > 3) { const f = fN / fA; G.fpsNow = f; fA = 0; fN = 0; if (cfg.q === 'auto' && f < 26 && G.mode === 'play' && ++fT >= 2) { fT = 0; const k = Object.keys(QUAL), i = k.indexOf(qname()); if (i > 0) { G.Q = QUAL[k[i - 1]]; composer = null; R.shadowMap.enabled = !!G.Q.shadow; G.resize(); } } } }
boot().catch(e => { console.error(e); const b = $('#bootErr'); if (b) { b.hidden = false; b.textContent = 'AERU konnte nicht starten: ' + e.message; } });
