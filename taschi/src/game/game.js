// Game: state machine, main loop, save handling, region/interior transitions
// and all story / interaction scripts.
import { venueName } from '../data/towns.js';
import { THREE } from '../engine/three.js';
import { Renderer, PROFILES } from '../engine/renderer.js';
import { Sky } from '../engine/sky.js';
import { lookOf } from '../engine/look.js';
import * as Vista from '../logic/vista.js';
import { globalUniforms } from '../engine/materials.js';
import { Preview } from '../engine/preview.js';
import { Settings } from '../core/settings.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { Radio } from '../core/radio.js';
import { radioTicker } from '../ui/radio.js';
import { createRng } from '../core/rng.js';
import { UI, h } from '../ui/ui.js';
import { lookForRole } from '../engine/characters.js';
import { HUD } from '../ui/hud.js';
import { openPauseMenu, openShop, openStorage, openTravel } from '../ui/menus.js';
import { openDaycare, hatchScene, openCamp, openWheel, openTower } from '../ui/extras.js';
import { openOnline, joinCodeFromUrl, coopLobby } from '../ui/online.js';
import { openPhotoMode } from '../ui/photo.js';
import * as Tower from '../logic/tower.js';
import * as Daycare from '../logic/daycare.js';
import { titleScreen, slotScreen, creatorScreen, introSlides, starterPreview } from '../ui/screens.js';
import { logo, sparks, townCard, LOAD_TIPS } from '../ui/brand.js';
import { World } from './world.js';
import { BattleScene } from './battle-scene.js';
import { REGIONS } from '../data/regions.js';
import { SPECIES } from '../data/species.js';
import { ITEMS } from '../data/items.js';
import { MOVES } from '../data/moves.js';
import { TYPES } from '../data/types.js';
import { TRAINERS, GUILD_BATTLES, GUILD_MEMBERS, RIVAL_STAGES, rivalTrainer, trainerHeld, rematchTrainer } from '../data/trainers.js';
import * as Daily from '../logic/daily.js';
import * as Ride from '../logic/ride.js';
import * as Raid from '../logic/raid.js';
import { preloadModels } from '../engine/models.js';
const nameOf = (m) => m.nick || SPECIES[m.id].name;
import { ULME, GUILD_SCENES, LEAGUE_FINALE, CREDITS, CHAPTERS, RIVAL, professorLines, playerText } from '../data/story.js';
import { makeMonster, healMonster, maxHp, evolve, teachMove } from '../logic/monster.js';
import { gainsText } from '../logic/battle.js';
import { AMBUSHES, ARRIVALS, JUNA, PUZZLE_TIPS } from '../data/adventure.js';
import { createCreature, displayScale } from '../engine/creatures.js';
import { rollEncounter, regionPool, levelRange, rollFishing, judgeBite, BITE_WINDOW } from '../logic/encounters.js';
import { createStore, newSave, exportJSON, importJSON } from '../logic/save.js';
import * as P from '../logic/progress.js';
import * as Items from '../logic/items.js';
import * as Cheats from '../logic/cheats.js';

export const STATES = Object.freeze({ BOOT: 'boot', TITLE: 'title', CREATOR: 'creator', LOADING: 'loading', WORLD: 'world', BATTLE: 'battle', CUTSCENE: 'cutscene' });
const TRANSITIONS = {
  boot: ['title'], title: ['creator', 'loading', 'title'], creator: ['loading', 'title'], loading: ['world', 'cutscene', 'title'],
  world: ['battle', 'loading', 'cutscene', 'title'], battle: ['world', 'loading', 'cutscene'], cutscene: ['world', 'battle', 'loading', 'title']
};
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const LEGEND_REGION = { tiefenlied: 1, sturmkron: 11, mondhueter: 13, auraflamme: 14 };

export class Game {
  constructor(root, canvas) {
    this.state = STATES.BOOT;
    this.settings = new Settings();
    this.quality = PROFILES[this.settings.get('graphics')];
    this.renderer = new Renderer(canvas, this.settings.get('graphics'));
    this.renderer.adaptive = this.settings.get('adaptive');
    this.input = new Input(this.settings);
    this.audio = new Audio(this.settings);
    this.ui = new UI(root, { audio: this.audio, input: this.input, settings: this.settings });
    this.ui.voice.getPlayer = () => this.save?.player;
    this.ui.textFilter = (t) => playerText(t, this.save?.player?.gender);
    this.preview = new Preview();
    this.store = createStore(localStorage);
    this.slot = this.store.selected();
    this.rng = createRng(Date.now());
    this.world = new World(this);
    this.sky = new Sky(this.world.scene, this.quality);
    this.sky.onThunder = () => this.audio.sfx('thunder');
    this.battleScene = new BattleScene(this);
    this.hud = new HUD(this);
    this.radio = new Radio(this.settings, this.audio);
    this.radioBar = radioTicker(this);
    this.hud.show(false);
    this.save = newSave();
    this.busy = 0;
    this.renderer.onResize = (w, hh) => { for (const c of [this.world.camera, this.battleScene.camera]) { c.aspect = w / hh; c.updateProjectionMatrix(); } this.preview.resize(); };
    this.renderer.resize();
    this.settings.on('change', (k) => {
      if (k === 'graphics') { this.quality = PROFILES[this.settings.get('graphics')]; this.renderer.setProfile(this.settings.get('graphics')); this.ui.toast('Grafikprofil: ' + this.quality.label + ' (gilt vollständig ab dem nächsten Gebietswechsel)'); }
      if (k === 'adaptive') this.renderer.adaptive = this.settings.get('adaptive');
    });
    this.clock = new THREE.Clock();
    this.autosaveT = 0; this.titleT = 0;
    const unlock = () => { this.audio.unlock(); this.radio.resume(); };
    addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.state === STATES.WORLD) this.saveNow(); });
    addEventListener('pagehide', () => { if (this.state === STATES.WORLD) this.saveNow(); });
    window.__taschi = this; // used by automated browser tests
  }
  setState(next) {
    if (this.state === next) return true;
    if (!TRANSITIONS[this.state]?.includes(next)) { console.warn('TASCHI: invalid transition', this.state, '→', next); return false; }
    this.state = next;
    document.body.dataset.state = next;
    this.input.flush();
    this.hud.show(next === STATES.WORLD);
    return true;
  }

  // ------------------------------------------------------------------ boot & title
  async boot(progress) {
    progress(0.2, 'Welt vorbereiten …');
    await this.world.loadRegion(0, 'start', (p, t) => progress(0.2 + p * 0.7, t));
    setTimeout(() => preloadModels(), 4000);   // 3D-Modell-Taschis im Hintergrund laden
    this.world.buildPlayer();
    this.world.player.root.visible = false;
    progress(1, 'Bereit');
    this.loop();
    this.setState(STATES.TITLE);
    this.showTitle();
  }
  showTitle() {
    this.ui.clear();
    this.hud.show(false);
    this.audio.play('title');
    this.audio.setAmbience('birds');
    const sum = this.store.summary(this.slot);
    const scr = titleScreen(this, {
      onContinue: () => this.continueGame(),
      onOnline: async (join) => { await this.continueGame(); if (this.state === STATES.WORLD && this.save?.team.length) this.openOnline(join); },
      joinCode: joinCodeFromUrl(),
      onNew: async () => {
        if (!sum.empty) { const c = await this.ui.ask([{ text: 'Auf Platz ' + this.slot + ' gibt es schon ein Abenteuer. Überschreiben? (Exportiere es vorher, wenn du es behalten möchtest.)' }], ['Abbrechen', 'Überschreiben'], { cancelIndex: 0 }); if (c !== 1) return; }
        this.newGame();
      },
      onSlots: async () => { const n = await slotScreen(this); if (n) { this.slot = n; this.store.select(n); this.showTitle(); } },
      onSettings: () => { openPauseMenu(this, 'options', { only: true }); }
    });
    this.ui.push(scr);
    this.titleScreenRef = scr;
    if (this.loadWarnings?.length) { for (const w of this.loadWarnings) this.ui.toast(w, '⚠'); this.loadWarnings = null; }
  }
  stashCloud() { const c = document.getElementById('cloudMount'); const holder = document.getElementById('cloudHolder'); if (c && holder && c.parentNode !== holder) holder.append(c); }
  async continueGame() {
    const { save, warnings } = this.store.load(this.slot);
    if (!save) { this.ui.toast('Kein Spielstand gefunden.'); return; }
    for (const w of warnings) this.ui.toast(w, '⚠');
    this.save = save;
    if (!save.team.length || !save.flags.introDone) { this.stashCloud(); this.ui.clear(); this.setState(STATES.LOADING); await this.enterLocation(save.location); this.setState(STATES.WORLD); return; }
    this.stashCloud();
    this.ui.clear();
    this.setState(STATES.LOADING);
    await this.enterLocation(save.location);
    this.setState(STATES.WORLD);
    this.ui.toast('Willkommen zurück, ' + save.player.name + '!');
    if (!save.player.gender && !save.flags.lookOffered) await this.offerLookUpdate();
  }
  // Saves from before the character update: offer the new creator once.
  async offerLookUpdate() {
    const s = this.save;
    s.flags.lookOffered = true;
    const c = await this.ui.ask([{ text: 'Neu: Du kannst jetzt wählen, ob du männlich, weiblich oder divers bist, dir einen neuen Namen geben und dein Trainer-Outfit gestalten. Möchtest du das jetzt tun?' }], ['Jetzt gestalten', 'Später (Menü › Trainer › Umkleiden)'], { cancelIndex: 1 });
    if (c === 0) {
      const p = await creatorScreen(this, { mode: 'upgrade', player: s.player });
      if (p) { s.player.name = p.name; this.applyLook(p); }
    }
    this.saveNow(true);
  }
  applyLook(p) {
    const s = this.save;
    s.player.look = p.look; s.player.gender = p.gender; s.player.preset = p.preset;
    if (this.world.player) this.world.buildPlayer();
  }
  async openWardrobe() {
    const p = await creatorScreen(this, { mode: 'wardrobe', player: this.save.player });
    if (!p) return false;
    this.applyLook(p);
    this.audio.sfx('item');
    this.ui.toast('Neues Outfit!', '👕');
    this.saveNow(true);
    return true;
  }
  async newGame() {
    this.stashCloud();
    this.ui.clear();
    this.setState(STATES.CREATOR);
    this.audio.play('lab');
    const p = await creatorScreen(this);
    this.save = newSave(p);
    this.store.write(this.slot, this.save);
    await introSlides(this);
    this.save.flags.introDone = true;
    this.setState(STATES.LOADING);
    await this.enterLocation({ map: 'region:0', spawn: 'start' });
    this.setState(STATES.WORLD);
    this.saveNow(true);
  }
  async toTitle() {
    this.saveNow(true);
    this.ui.clear();
    this.setState(STATES.TITLE);
    await this.loadWithScreen(() => this.world.loadRegion(0, 'start'));
    this.world.player.root.visible = false;
    if (this.world.follower) this.world.follower.c.root.visible = false;
    this.showTitle();
  }

  // ------------------------------------------------------------------ locations
  // Ladebildschirm. town = Regionsnummer: Stadt-Titelkarte mit Motiv (beim Betreten einer Stadt).
  async loadWithScreen(fn, label = 'Unterwegs …', town = null) {
    const bar = h('i'), txt = h('div.loadtext', {}, town === null ? label : 'Lädt …');
    const el = town === null
      ? h('div.screen.loadscreen', {}, sparks(10, 3), h('div.ls-center', {}, logo('md'), h('div.loadbar', {}, bar), txt, h('div.tip', {}, LOAD_TIPS[Math.floor(Math.random() * LOAD_TIPS.length)])))
      : h('div.screen.loadscreen.town', {}, townCard(town, bar, txt));
    const scr = { el, onInput: () => true };
    this.ui.push(scr);
    const t0 = performance.now(), min = town === null ? 350 : 1600;
    try { return await fn((p, t) => { bar.style.width = Math.round(p * 100) + '%'; if (t) txt.textContent = t; }); }
    finally { bar.style.width = '100%'; const dt = performance.now() - t0; if (dt < min) await wait(min - dt); el.classList.add('out'); await wait(town === null ? 0 : 260); this.ui.pop(scr); }
  }
  async enterLocation(loc) {
    const [kind, id] = String(loc.map).split(':');
    const r = Number(id) || 0;
    this.world.buildPlayerIfNeeded?.();
    await this.loadWithScreen(async (prog) => {
      if (kind === 'region') await this.world.loadRegion(r, loc.spawn || { x: loc.x, z: loc.z, ry: loc.ry }, prog);
      else { await this.world.loadRegion(r, 'heal', prog); }
    }, kind === 'region' ? (r === 16 ? 'Sternengipfel' : REGIONS[r].name) : 'Unterwegs …', kind === 'region' ? r : null);
    this.world.buildPlayer();
    let sp = loc.spawn ? (this.world.current.layout.spawn[loc.spawn] || this.world.current.layout.spawn.start) : loc;
    // saves from before the map expansion may point at a spot that is now
    // blocked (a tree or rock) – fall back to the heal centre then
    if (!loc.spawn && this.world.current.type === 'region' && this.world.blocked(sp.x, sp.z)) sp = this.world.current.layout.spawn.heal || this.world.current.layout.spawn.start;
    this.world.placePlayer(sp.x, sp.z, sp.ry ?? 0);
    this.world.player.root.visible = true;
    this.afterRegionLoaded();
  }
  afterRegionLoaded() {
    const r = this.world.current.region;
    const ob = Daily.outbreak(this.save);
    if (ob && ob.region === r) setTimeout(() => this.ui.toast('Massenausbruch! Heute zeigen sich hier besonders viele ' + ob.name + '.', '📣'), 3800);
    this.hud.banner(r === 16 ? 'Sternengipfel' : REGIONS[r].name, r === 16 ? 'Halle der Sternenliga' : REGIONS[r].town);
    this.updateMusic(true);
    this.world.updateGates();
    this.save.visited[r] = true;
  }
  async travelToRegion(r, spawn) {
    const fresh = r < 16 && !this.save.visited[r] && !this.save.flags['arrive:' + r];
    this.busy++;
    this.saveNow();
    await this.ui.fade(true);
    try {
      this.setState(STATES.LOADING);
      await this.loadWithScreen((prog) => this.world.loadRegion(r, spawn, prog), r === 16 ? 'Sternengipfel' : REGIONS[r].name, r);
      this.world.refreshFollower();
      this.afterRegionLoaded();
      this.setState(STATES.WORLD);
    } finally { await this.ui.fade(false); this.busy--; }
    this.saveNow();
    if (fresh && ARRIVALS[r]) await this.script(() => this.arrivalScene(r));
    await this.maybeRival();
  }
  // 🎬 Ankunft in einer neuen Region: Kamera kreist, Erzähler stimmt ein
  async arrivalScene(r) {
    this.save.flags['arrive:' + r] = true;
    const p = this.world.player.root.position;
    const end = this.cutscene({ x: p.x, z: p.z }, { dist: 13, pitch: 0.42, spin: 0.22 });
    try { await this.ui.say([{ who: 'Erzähler', text: ARRIVALS[r] }]); } finally { end(); }
    const o = this.objective();
    if (o.region === r) this.ui.toast('Ziel: ' + o.text, '➜');
  }
  // Auslöser beim Laufen: Gilden-Hinterhalt und Rätsel-Hinweis
  storyTriggers() {
    const c = this.world.current; if (c?.type !== 'region' || c.region >= 16 || this.state !== STATES.WORLD) return;
    const s = this.save, L = c.layout, p = this.world.player.root.position, r = c.region;
    if (!s.flags.firstQuest) return;
    if (L.ambush && P.ambushPending(s, r) && !(this.ambushCool > performance.now()) && Math.hypot(p.x - L.ambush.x, p.z - L.ambush.z) < L.ambush.r && s.team.some(m => m.hp > 0)) { this.script(() => this.ambushEvent(r)); return; }
    if (L.puzzle && !s.puzzles['region:' + r] && this.pzHintShown !== r && Math.hypot(p.x - L.puzzle.x, p.z - L.puzzle.z) < 19) {
      this.pzHintShown = r; this.audio.sfx('item');
      this.ui.toast(REGIONS[r].puzzle.name + ': ' + REGIONS[r].puzzle.hint + ' Mehr Tipps auf der Hinweistafel.', '🧩');
    }
  }
  // ⚠ Gilden-Hinterhalt: Gildenleute fangen ein wildes Taschi, Zwischensequenz, Kampf, Befreiung
  async ambushEvent(r) {
    const s = this.save, a = AMBUSHES[r], t = TRAINERS['amb_' + r], w = this.world;
    if (!a || !t || !P.ambushPending(s, r)) return;
    const pool = regionPool(r, 'grass'), monId = pool.length ? pool[(r * 7) % pool.length][0] : 'fellino';
    const mon = SPECIES[monId].name, fill = (arr) => arr.map(l => ({ ...l, text: l.text.replaceAll('{mon}', mon) }));
    const p = w.player.root.position, ry = w.player.root.rotation.y;
    const fx = p.x + Math.sin(ry) * 6, fz = p.z + Math.cos(ry) * 6;
    const names = a.member === 'kett' ? ['Kett', 'Kora'] : a.format === 'double' ? ['Gildenhelfer', 'Gildenhelferin'] : ['Gildenhelfer'];
    const gang = names.map((nm, i) => { const side = (i - (names.length - 1) / 2) * 1.8; return w.addNPC({ id: 'amb' + i, role: 'grunt', name: nm, x: fx + Math.cos(ry) * side, z: fz - Math.sin(ry) * side, ry: ry + Math.PI, look: lookForRole(a.member === 'kett' ? 'twin' : 'grunt', nm) }); });
    const cap = createCreature(monId, { outline: false }), cx = fx + Math.sin(ry) * 2.2, cz = fz + Math.cos(ry) * 2.2;
    cap.root.scale.setScalar(displayScale(monId, 'world') * 0.9); cap.root.position.set(cx, w.current.height(cx, cz), cz); cap.root.rotation.y = ry + Math.PI;
    w.scene.add(cap.root); w.extras = [...(w.extras || []), cap];
    const actor = (who) => gang.find(n => n.name === who) || (/Gildenhelfer/.test(who) ? gang[0] : null);
    const say = async (lines) => { for (const l of lines) { const n = actor(l.who); n?.ch.setTalking(true, l.mood); await this.ui.say([l], { guild: true }); n?.ch.setTalking(false); } };
    let won = false;
    try {
      this.audio.sfx('encounter'); this.audio.play('guild');
      let end = this.cutscene({ x: (p.x + fx) / 2, z: (p.z + fz) / 2 }, { dist: 9, pitch: 0.32, yaw: ry + 1.3 });
      try { await this.ui.say([{ text: '— ' + a.title + ' —' }]); await say(fill(a.intro)); } finally { end(); }
      const res = await this.trainerBattle(t, gang[0], { music: 'guildBattle' });
      if (res.outcome !== 'win') { this.ambushCool = performance.now() + 20000; return; }
      won = true;
      for (const n of gang) n.ch.hold?.('defeat');
      end = this.cutscene({ x: cx, z: cz }, { dist: 7, pitch: 0.3, spin: 0.2 });
      try {
        // das befreite Taschi springt vor Freude
        const t0 = performance.now(), y0 = cap.root.position.y;
        await new Promise(res => { const step = () => { const u = (performance.now() - t0) / 900; cap.root.position.y = y0 + Math.abs(Math.sin(u * Math.PI * 2)) * 0.8; if (u < 1) requestAnimationFrame(step); else { cap.root.position.y = y0; res(); } }; step(); });
        this.audio.sfx('cry', { id: monId, sp: SPECIES[monId] }); cap.play?.('happy', 1);
        await say(fill(a.win));
      } finally { end(); }
      const got = P.grantReward(s, { coins: 120 + r * 50, items: r < 6 ? { taschiball: 3, trank: 2 } : { superball: 3, supertrank: 2 } });
      s.dex[monId] = s.dex[monId] || 1;
      this.ui.toast('Gilden-Hinterhalt gestoppt! ' + got.join(', '), '✦');
    } finally {
      for (const n of gang) n.walkTo = { x: n.ch.root.position.x + 30, z: n.ch.root.position.z - 30, speed: 5.5, done: () => { w.scene.remove(n.ch.root); w.npcs = w.npcs.filter(x => x !== n); } };
      const away = { x: cx + (won ? 20 : 0), z: cz + (won ? 20 : 0) };
      const t0 = performance.now(), sx = cap.root.position.x, sz = cap.root.position.z;
      const run = () => { const u = Math.min(1, (performance.now() - t0) / 1800); cap.setMoving?.(6); cap.root.position.x = sx + (away.x - sx) * u; cap.root.position.z = sz + (away.z - sz) * u; if (u < 1 && won) requestAnimationFrame(run); else { w.scene.remove(cap.root); w.extras = (w.extras || []).filter(x => x !== cap); cap.dispose?.(); } };
      run();
      w.refreshBeacons(); this.updateMusic(true); this.saveNow(true);
    }
  }
  // 🧩 Hinweistafel am Rätsel: jeder Besuch zeigt den nächsten Tipp
  async puzzleHint(r) {
    const s = this.save, pz = REGIONS[r].puzzle, tips = [pz.hint, ...(PUZZLE_TIPS[pz.kind] || [])];
    if (s.puzzles['region:' + r]) return this.ui.say([{ text: 'Auf der Hinweistafel leuchtet ein Siegel: „' + pz.name + '“ ist gelöst!' }]);
    const k = 'pzhint:' + r, i = (s.flags[k] || 0) % tips.length;
    s.flags[k] = i + 1;
    await this.ui.say([{ who: 'Hinweistafel', text: pz.name + ' – Tipp ' + (i + 1) + '/' + tips.length + ': ' + tips[i] }]);
  }
  // Rivale Rian waits on arrival in selected regions (see RIVAL_STAGES).
  async maybeRival() {
    const s = this.save, c = this.world.current;
    if (c?.type !== 'region') return;
    const stage = RIVAL_STAGES.findIndex(x => x.region === c.region);
    if (stage < 0 || s.trainers['rival_' + stage] || !s.flags.starter || !s.team.some(m => m.hp > 0)) return;
    const t = rivalTrainer(stage, s.flags.starter), lines = RIVAL.stages[stage];
    const p = this.world.player.root.position, ry = this.world.player.root.rotation.y;
    let sx = p.x + Math.sin(ry) * 7, sz = p.z + Math.cos(ry) * 7;
    if (this.world.blocked(sx, sz)) { sx = p.x + 2; sz = p.z + 2; }
    const n = this.world.addNPC({ id: 'rival', role: 'trainer', name: RIVAL.name, x: sx, z: sz, ry: ry + Math.PI, talk: 'rival' });
    const say = async (arr) => { const live = this.world.npcs.includes(n); for (const l of arr) { if (live) n.ch.setTalking(true, l.mood); await this.ui.say([{ who: 'Rivale ' + RIVAL.name, text: l.text }]); } if (live) n.ch.setTalking(false); };
    try {
      this.busy++;
      this.audio.sfx('encounter');
      const endCine = this.cutscene({ x: p.x + Math.sin(ry) * 2.5, z: p.z + Math.cos(ry) * 2.5 }, { dist: 7, yaw: ry + 1.2 });
      await new Promise(res => { n.walkTo = { x: p.x + Math.sin(ry) * 1.6, z: p.z + Math.cos(ry) * 1.6, speed: 4, done: res }; });
      try { await say(lines.before); } finally { endCine(); }
      const res = await this.trainerBattle(t, n, { music: stage === 4 ? 'champion' : 'trainer' });
      if (res.outcome === 'win') {
        await say(lines.win);
        if (stage === 4) { P.grantReward(s, { items: { vitaltrank: 3, sternball: 3, levelbonbon: 2 } }); this.ui.toast('Von Rian erhalten: 3× Großtinktur, 3× Sternkapsel, 2× Stufenhonig', '🎒'); }
      } else if (res.outcome === 'lose') await say(lines.lose);
    } finally {
      this.busy--;
      if (this.world.npcs.includes(n)) n.walkTo = { x: n.ch.root.position.x + 25, z: n.ch.root.position.z + 25, speed: 5, done: () => { this.world.scene.remove(n.ch.root); this.world.npcs = this.world.npcs.filter(x => x !== n); } };
      this.saveNow();
    }
  }
  async enterInterior(kind) {
    const c = this.world.current;
    const ret = { region: c.region, x: this.world.player.root.position.x, z: this.world.player.root.position.z, ry: this.world.player.root.rotation.y + Math.PI };
    this.busy++;
    this.audio.sfx('door');
    await this.ui.fade(true);
    this.setState(STATES.LOADING);
    await this.world.loadInterior(kind, c.region, {});
    this.world.current.returnTo = ret;
    this.world.refreshFollower();
    this.setState(STATES.WORLD);
    this.updateLeagueGates();
    this.updateMusic(true);
    await this.ui.fade(false);
    this.busy--;
    if (kind === 'arena') this.arenaWelcome();
  }
  async leaveInterior() {
    const ret = this.world.current.returnTo;
    this.busy++;
    this.audio.sfx('door');
    await this.ui.fade(true);
    this.setState(STATES.LOADING);
    await this.loadWithScreen((prog) => this.world.loadRegion(ret.region, { x: ret.x, z: ret.z, ry: ret.ry }, prog), REGIONS[Math.min(15, ret.region)]?.name);
    this.world.refreshFollower();
    this.updateMusic(true);
    this.world.updateGates();
    this.setState(STATES.WORLD);
    await this.ui.fade(false);
    this.busy--;
  }
  updateLeagueGates() { for (const d of this.world.current?.interior?.dynamic || []) if (d.kind === 'leagueGate') d.mesh.visible = this.save.league <= d.idx; }
  inTown() { const c = this.world.current; if (!c || c.type !== 'region' || c.region === 16) return true; const p = this.world.player.root.position, L = c.layout; return Math.hypot(p.x - L.plaza.x, p.z - L.plaza.z) < 42; }
  updateMusic(force = false) {
    const c = this.world.current; if (!c) return;
    let track, amb;
    if (c.type === 'interior') { track = c.interior.music; amb = c.interior.ambience; }
    else if (c.region === 16) { track = this.save.flags.summitDone ? 'league' : 'guild'; amb = 'sky'; }
    else {
      const g = REGIONS[c.region];
      const nearGuild = c.layout.guild && this.save.guild[g.guild] !== 'done' && this.world.player.root.position.distanceTo(new THREE.Vector3(c.layout.guild.x, this.world.player.root.position.y, c.layout.guild.z)) < 28;
      // unterwegs: schwungvolle Reisefassung des Gebietsthemas (songs.js)
      const own = lookOf(c.region).ambience || g.ambience;
      track = nearGuild ? 'guild' : this.inTown() ? g.music : g.music + ':route';
      amb = this.isNight() && ['birds', 'forest', 'jungle', 'plains', 'savanna', 'sky'].includes(own) ? 'night' : own;
    }
    this.audio.setNight(this.isNight());
    if (force || track !== this.audio.track?.id) this.audio.play(track);
    this.audio.setAmbience(amb);
  }
  isNight() { const m = this.save.worldTime; return m < 6 * 60 || m >= 20 * 60; }
  northOpen() { const r = this.world.current?.region; return r === 15 ? P.summitOpen(this.save) : P.northGateOpen(this.save, r); }

  // ------------------------------------------------------------------ saving
  saveNow(milestone = false) {
    const w = this.world, s = this.save;
    if (!s.team.length && !s.flags.introDone) return;
    if (w.current && w.player) {
      // beim Surfen zählt das Ufer, an dem man losgeschwommen ist
      const at = w.mount?.mode === 'surf' && w.mount.shore ? w.mount.shore : { x: w.player.root.position.x, z: w.player.root.position.z, ry: w.player.root.rotation.y };
      if (w.current.type === 'region') s.location = { map: 'region:' + w.current.region, x: +at.x.toFixed(2), z: +at.z.toFixed(2), ry: +at.ry.toFixed(2) };
      else { const r = w.current.returnTo; s.location = { map: 'region:' + r.region, x: +r.x.toFixed(2), z: +r.z.toFixed(2), ry: r.ry }; }
    }
    this.store.write(this.slot, s);
    if (milestone) this.store.backup(this.slot, s);
  }
  exportSave() {
    this.saveNow();
    const blob = new Blob([exportJSON(this.save)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'taschi-spielstand-' + this.save.player.name + '.json';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    this.ui.toast('Spielstand exportiert', '⇩');
  }
  importSave() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = async () => {
      try {
        const f = inp.files?.[0]; if (!f) return;
        const s = importJSON(await f.text());
        this.store.backup(this.slot, this.save);
        this.save = s; this.store.write(this.slot, s);
        this.ui.clear();
        this.setState(STATES.LOADING);
        await this.enterLocation(s.location);
        this.setState(STATES.WORLD);
        this.ui.toast('Spielstand importiert', '⇧');
      } catch (e) { this.ui.say([{ text: 'Import fehlgeschlagen: ' + (e.message || e) }]); }
    };
    inp.click();
  }
  async toggleFullscreen() { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { this.ui.toast('Vollbild ist hier nicht verfügbar.'); } }

  // ------------------------------------------------------------------ main loop
  loop() {
    const frame = () => {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, this.clock.getDelta());
      globalUniforms.uTime.value += dt;
      this.input.update();
      if (this.ui.blocking) this.ui.handleInput(this.input);
      const worldActive = this.state === STATES.WORLD && !this.ui.blocking && !this.busy;
      if (worldActive) this.worldInput();
      if (this.state === STATES.WORLD) this.tickTime(dt);
      const disco = (this.state === STATES.WORLD || this.state === STATES.BATTLE) && Cheats.isOn(this.save, 'disco');
      this.radio.update(dt); this.radioBar.update(this.state === STATES.WORLD || this.state === STATES.BATTLE);
      if (disco !== !!this.cheatDisco) { this.cheatDisco = disco; document.body.classList.toggle('cheat-disco', disco); }
      if (this.state === STATES.BATTLE) {
        const bs = this.battleScene;
        bs.update(dt);
        if (bs.inWorld && this.world.current?.map) {
          // Kampf in der offenen Welt: Weltszene mit der Kampfkamera zeichnen
          this.world.current.map.update(globalUniforms.uTime.value, dt, bs.camera, bs.focus);
          this.sky.update(dt, this.save.worldTime, bs.focus, bs.camera);
          this.renderer.render(this.world.scene, bs.camera, 'day', this.regionGrade());
        } else this.renderer.render(bs.scene, bs.camera, bs.indoor ? 'indoor' : 'battle', bs.indoor ? null : lookOf(bs.region).grade);
      } else {
        if (this.state === STATES.TITLE) this.titleCamera(dt);
        else this.world.update(dt, this.input, worldActive);
        if (this.coop && this.state === STATES.WORLD) this.coop.update(dt);
        if (this.state !== STATES.TITLE && this.world.player) this.sky.update(dt, this.save.worldTime, this.world.player.root.position, this.world.camera);
        else this.sky.update(dt, 10 * 60, new THREE.Vector3(0, 0, 14), this.world.camera);
        this.renderer.render(this.world.scene, this.world.camera, this.world.current?.type === 'interior' ? 'indoor' : 'day', this.regionGrade());
      }
      this.preview.update(dt);
      this.hud.update(dt);
      this.renderer.adapt(dt);
      this.input.endFrame();
    };
    requestAnimationFrame(frame);
  }
  regionGrade() { const c = this.world.current; return c?.type === 'region' ? lookOf(c.region).grade : null; }
  titleCamera(dt) {
    this.titleT += dt * 0.05;
    const c = this.world.camera;
    c.position.set(Math.sin(this.titleT) * 46, 26, 14 + Math.cos(this.titleT) * 46);
    c.lookAt(0, 2, 12);
    if (this.world.current?.map) this.world.current.map.update(globalUniforms.uTime.value, dt, c, c.position);
  }
  tickTime(dt) {
    const s = this.save;
    s.playTime += dt;
    const mode = this.settings.get('dayCycle');
    if (Cheats.isOn(s, 'freeze')) { /* Cheat: Zeit steht */ }
    else if (mode === 'day') s.worldTime = 11 * 60;
    else if (mode === 'realtime') { const d = new Date(); s.worldTime = d.getHours() * 60 + d.getMinutes(); }
    else s.worldTime = (s.worldTime + dt) % 1440; // 1 real second = 1 game minute
    this.autosaveT += dt;
    if (this.autosaveT > 30) { this.autosaveT = 0; this.saveNow(); }
    if (Math.floor(s.playTime) % 3 === 0 && Math.floor(s.playTime - dt) % 3 !== 0) this.updateMusic();
  }
  worldInput() {
    const i = this.input;
    if (i.pressed('menu')) { this.audio.sfx('confirm'); openPauseMenu(this, 'team'); return; }
    if (i.pressed('team')) { openPauseMenu(this, 'team'); return; }
    if (i.pressed('map')) { openPauseMenu(this, 'map'); return; }
    if (i.pressed('ride')) { this.toggleRide(); return; }
    if (i.pressed('confirm') && this.world.near) { const e = this.world.near; this.script(() => this.interact(e)); }
    i.pressed('back');
  }
  async script(fn) {
    if (this.busy) return;
    this.busy++;
    try { await fn(); } catch (e) { console.error('TASCHI script error', e); this.ui.toast('Fehler: ' + e.message, '⚠'); }
    finally { this.busy--; this.input.flush(); }
  }

  // ------------------------------------------------------------------ objectives
  objective() { return P.mainObjective(this.save); }
  objectiveTarget() {
    const o = this.objective(), c = this.world.current;
    if (!c || c.type !== 'region' || (o.region !== null && o.region !== c.region && !(o.region === 16 && c.region === 15))) {
      if (c?.type === 'region' && o.region !== null && o.region !== undefined) { const L = c.layout; const g = L.gates.find(gt => (o.region > c.region ? gt.id === 'north' : gt.id === 'south')); return g || null; }
      return null;
    }
    const L = c.layout;
    switch (o.target) {
      case 'professor': return L.ulme || L.buildings.find(b => b.kind === 'lab')?.door;
      case 'podium': return L.dome?.podium;
      case 'puzzle': return L.puzzle;
      case 'ambush': return L.ambush;
      case 'arena': return L.buildings.find(b => b.kind === 'arena')?.door;
      case 'champion': return L.pavilion;
      case 'guild': return L.guild && this.save.guild[REGIONS[c.region]?.guild] !== 'done' && this.guildBattlesAt(REGIONS[c.region].guild)[0]?.where !== 'station' ? L.guild : L.buildings.find(b => b.kind === 'station')?.door || L.guild;
      case 'north': case 'league': return c.region === 16 ? (this.save.flags.summitDone ? L.buildings.find(b => b.kind === 'league')?.door : { x: 0, z: -10 }) : L.gates.find(g => g.id === 'north');
    }
    return null;
  }
  guildBattlesAt(site) {
    return (GUILD_BATTLES[site] || []).filter(t => !this.save.trainers[t.id]).map(t => ({ id: t.id, name: GUILD_MEMBERS[t.member].name, look: t.member === 'kett' ? 'twin' : GUILD_MEMBERS[t.member].look === 'twins' ? 'twin' : t.member, where: site === 2 && t.id !== 'g2_grunt' ? 'station' : 'camp' }));
  }

  // ------------------------------------------------------------------ interactions
  async interact(e) {
    const s = this.save, c = this.world.current, r = c.region;
    this.world.player.play('interact', 0.5);
    switch (e.kind) {
      case 'npc': return this.talkToNPC(e.npc);
      case 'wild': return this.wildBattle(e.wild);
      case 'door': {
        if (e.target === 'arena' && !P.arenaOpen(s, r)) { this.audio.sfx('error'); return this.ui.say([{ text: 'Das Tor der ' + REGIONS[r].gym.theme + ' ist mit einem Lichtsiegel verschlossen. Ein Schild: „Wer die Arena betreten will, löse zuerst das Rätsel ' + REGIONS[r].puzzle.name + ' am Siegelplatz.“' }]); }
        if (e.target === 'station' && !s.bag.gildenschluessel) { this.audio.sfx('error'); return this.ui.say([{ text: 'Eine schwere Stahltür mit violett-orangem Schloss. Ohne Gildenschlüssel kommst du hier nicht hinein.' }]); }
        if (e.target === 'station' && s.guild[2] === 'done') return this.ui.say([{ text: 'Die Forschungsstation ist versiegelt. Professor Ignis untersucht die Maschine.' }]);
        if (e.target === 'league' && !s.flags.summitDone) { this.audio.sfx('error'); return this.ui.say([{ text: 'Die Halle ist von Vargas Maschine abgeriegelt. Halte die Schattengilde auf!' }]); }
        if (e.target === 'house') return this.enterInterior('house');
        return this.enterInterior(e.target);
      }
      case 'exit': return this.leaveInterior();
      case 'knock': { const reg = REGIONS[Math.min(15, r)]; const n = reg.npcs[(e.id.length + r) % reg.npcs.length]; return this.ui.say([{ text: 'Du klopfst. Von drinnen ruft jemand: „Komm später wieder, ich backe gerade!“' }, { who: n.name, text: 'Übrigens: ' + n.lines.pre[0] }]); }
      case 'look': return this.ui.say([{ text: e.text }]);
      case 'pzhint': return this.puzzleHint(r);
      case 'wardrobe': return this.openWardrobe();
      case 'landmark': return this.ui.say([{ text: e.label + '. ' + landmarkText(r, this.world.current.layout.landmark.kind) }]);
      case 'vista': return this.vistaView(r);
      case 'gate': return this.useGate(e);
      case 'chest': return this.openChest(e);
      case 'item': return this.pickItem(e);
      case 'gatedItem': { this.audio.sfx('item'); Items.add(s.bag, e.reward.item, 1); s.found[e.reward.id] = true; if (e.mesh) e.mesh.visible = false; return this.ui.say([{ text: 'Du findest: ' + ITEMS[e.reward.item].name + '!' }]); }
      case 'obstacle': return this.obstacle(e);
      case 'legend': return this.legend();
      case 'guild': return this.guildEvent(e.site);
      case 'champion': { const n = this.world.npcs.find(x => x.champion); return n ? this.talkToNPC(n) : null; }
      case 'heal': return this.healAt(e);
      case 'pc': return openStorage(this);
      case 'save': this.saveNow(true); this.audio.sfx('item'); return this.ui.say([{ text: 'Du trägst deine Reise ins Buch ein. Der Spielstand wurde gesichert.' }]);
      case 'travel': { const to = await openTravel(this); if (to !== null && to !== undefined) { this.ui.toast('Das Flugtaxi hebt ab …', '✈'); await this.travelToRegion(to, 'heal'); } return; }
      case 'shop': return openShop(this, REGIONS[Math.min(15, r)].npcs.find(n => n.role === 'haendler')?.name || 'Verkäufer');
      case 'dexinfo': return this.ui.say([{ who: 'Forschungscomputer', text: 'Taschibuch-Auswertung: ' + P.caughtCount(s) + ' gefangene und ' + P.seenCount(s) + ' gesehene Arten. Hinweis: Manche Taschis zeigen sich nur nachts, in Höhlen oder am Wasser.' }]);
      case 'crystal': return this.caveCrystal(e);
      case 'rare': return this.rareEncounter();
      case 'machine': return this.ui.say([{ text: 'Auf dem Display der Maschine steht: „Projekt Lichtspeicher – Zielwert: 16 Lichter“. Daneben kleben Zettel mit zittriger Schrift: „Brix, prüfe die Kristallspannung!“' }]);
      case 'puzzle': return this.puzzleAct(e);
      case 'fish': return this.fish();
      case 'daycare': return this.daycareTalk();
      case 'wheel': return openWheel(this);
      case 'tower': return this.towerFlow();
      case 'raid': return this.raidAt();
      case 'starter': return this.starterBall(e);
    }
  }
  async useGate(e) {
    const s = this.save, r = this.world.current.region;
    if (e.gate === 'north' && !this.northOpen()) {
      this.audio.sfx('error');
      if (r === 15) return this.ui.say([{ who: 'Torwächter', text: s.badges < 16 ? 'Nur wer alle sechzehn Licht-Siegel trägt, darf zum Sternengipfel.' : !s.champions[15] ? 'Besiege zuerst ' + REGIONS[15].champion.name + '.' : 'Die Gilde hat das Tor elektronisch verriegelt. Ohne passende Zugangskarte geht hier nichts.' }]);
      return this.ui.say([{ who: 'Torwächter', text: 'Das Nordtor öffnet sich erst, wenn du den Champion von ' + REGIONS[r].name + ', ' + REGIONS[r].champion.name + ', besiegt hast.' }]);
    }
    if (!s.team.length) return this.ui.say([{ text: 'Ohne eigenes Taschi ist es da draußen zu gefährlich.' }]);
    const to = e.to;
    const spawn = e.gate === 'north' ? 'south' : (to === 15 && r === 16 ? 'north' : 'north');
    const ok = await this.ui.ask([{ text: e.label + '?' }], ['Reisen', 'Bleiben'], { cancelIndex: 1 });
    if (ok !== 0) return;
    await this.travelToRegion(to, spawn);
  }
  async openChest(e) {
    const s = this.save, key = e.chestKey || 'region:' + this.world.current.region;
    if (s.chests[key]) return this.ui.say([{ text: 'Die Truhe ist leer.' }]);
    s.chests[key] = true;
    if (e.mesh?.userData.lid) { const lid = e.mesh.userData.lid; const t0 = performance.now(); const step = () => { const u = Math.min(1, (performance.now() - t0) / 500); lid.rotation.x = -1.9 * u; if (u < 1) requestAnimationFrame(step); }; step(); }
    this.audio.sfx('chest');
    const r = this.world.current.region;
    const reward = { coins: 80 + r * 30, items: { taschiball: 4, trank: 2, ...(r >= 4 ? { superball: 2 } : {}), ...(r >= 9 ? { supertrank: 2 } : {}), ...(key.startsWith('cave') ? { sternsplitter: 1 } : {}) } };
    const got = P.grantReward(s, reward);
    await wait(400);
    return this.ui.say([{ text: 'In der Truhe liegen: ' + got.join(', ') + '.' }]);
  }
  async pickItem(e) {
    const s = this.save, it = e.item;
    this.audio.sfx('item');
    if (e.mesh) e.mesh.visible = false;
    if (it.flag) { s.flags[it.flag] = true; s.found[it.id] = true; return this.ui.say([{ text: 'Du hast etwas gefunden: ' + it.label + '! Bring es zu der Person, die es vermisst.' }]); }
    s.found[it.id] = true;
    Items.add(s.bag, it.item, it.count || 1);
    return this.ui.say([{ text: 'Versteckter Fund: ' + (it.count > 1 ? it.count + '× ' : '') + ITEMS[it.item].name + '!' }]);
  }
  async obstacle(e) {
    const s = this.save, o = e.obstacle;
    const need = o.kind === 'boulder' ? ['gestein', 'erde'] : ['feuer', 'pflanze'];
    const helper = s.team.find(m => m.hp > 0 && (need.includes(SPECIES[m.id].type) || need.includes(SPECIES[m.id].type2)));
    const text = o.kind === 'boulder' ? 'Ein riesiger Felsbrocken versperrt einen schmalen Pfad. Ein starkes Gestein- oder Erde-Taschi könnte ihn zur Seite rollen.' : 'Dichtes Dornengestrüpp versperrt den Weg. Ein Feuer- oder Pflanzen-Taschi könnte es beiseiteschaffen.';
    if (!helper) return this.ui.say([{ text }]);
    const c = await this.ui.ask([{ text }, { text: SPECIES[helper.id].name + ' könnte helfen. Soll es?' }], ['Ja', 'Nein'], { cancelIndex: 1 });
    if (c !== 0) return;
    this.audio.sfx(o.kind === 'boulder' ? 'push' : 'hit', { type: 'feuer' });
    if (e.mesh) { const t0 = performance.now(); const step = () => { const u = Math.min(1, (performance.now() - t0) / 700); e.mesh.scale.setScalar(1 - u * 0.99); e.mesh.position.x += 0.02; if (u < 1) requestAnimationFrame(step); else e.mesh.visible = false; }; step(); }
    s.found['obstacle:' + this.world.current.region] = true;
    await wait(700);
    return this.ui.say([{ text: SPECIES[helper.id].name + ' hat den Weg freigemacht!' }]);
  }
  async healAt() {
    const s = this.save, c = this.world.current;
    const nurse = this.world.npcs.find(n => n.id === 'nurse');
    if (nurse) { nurse.facePlayer = true; nurse.ch.setTalking(true, 'happy'); }
    const ok = await this.ui.ask([{ who: nurse ? 'Schwester Hanna' : 'Heilquelle', text: nurse ? 'Willkommen im Heilzentrum! Sollen wir deine Taschis wieder fit machen?' : 'Das Licht der Quelle schimmert warm. Deine Taschis heilen?' }], ['Ja, bitte', 'Nein danke'], { cancelIndex: 1 });
    if (nurse) nurse.ch.setTalking(false);
    if (ok !== 0) { if (nurse) nurse.facePlayer = false; return; }
    this.audio.stopMusic();
    this.audio.sfx('heal');
    const glow = c.interior?.healGlow;
    if (glow) { const t0 = performance.now(); await new Promise(res => { const step = () => { const u = (performance.now() - t0) / 1800; glow.material.opacity = Math.max(0, Math.sin(u * Math.PI * 4)) * 0.7; if (u < 1) requestAnimationFrame(step); else { glow.material.opacity = 0; res(); } }; step(); }); }
    else await wait(1600);
    for (const m of s.team) healMonster(m);
    s.lastHeal = { map: 'region:' + c.region, spawn: 'heal' };
    this.world.refreshFollower();
    this.updateMusic(true);
    this.saveNow(true);
    if (nurse) { nurse.ch.play('wave', 1.2); nurse.facePlayer = false; }
    return this.ui.say([{ who: nurse ? 'Schwester Hanna' : '', text: 'Deine Taschis sind wieder topfit! Dein Spielstand wurde gesichert. Pass gut auf sie auf!' }]);
  }

  // ------------------------------------------------------------------ talking
  async talkToNPC(n) {
    const s = this.save, r = this.world.current.region;
    const ch = n.ch;
    n.facePlayer = true;
    try {
      if (n.id === 'ulme') return await this.ulmeTalk(n);
      if (n.trainer) return await this.trainerTalk(n);
      if (n.professor) return await this.professorTalk(n);
      if (n.id === 'nurse') return await this.healAt();
      if (n.id === 'clerk') return await openShop(this, n.name);
      if (n.id === 'daycare') return await this.daycareTalk();
      if (n.talk === 'giver') return await this.questTalk(n, P.questById(n.quest));
      if (n.talk === 'adventurer') {
        const reg = REGIONS[r], a = n.adv, nxt = REGIONS[r + 1]?.name || 'Sternengipfel';
        const fill = (t) => t.replace(/\{town\}/g, reg.town).replace(/\{landmark\}/g, reg.landmark.name).replace(/\{venue\}/g, venueName(r)).replace(/\{champion\}/g, reg.champion.name).replace(/\{next\}/g, nxt);
        n.talkIdx = ((n.talkIdx ?? (r + a.idx)) + 1) % a.lines.length;
        ch.setTalking(true, 'talk');
        await this.ui.say([{ who: a.name, text: fill(a.lines[n.talkIdx]) }]);
        ch.setTalking(false);
        return;
      }
      if (n.talk === 'resident') {
        const line = residentLine(n.data, s, r);
        const q = (REGIONS[r].quests || []).find(q => q.giver === n.data.name);
        ch.setTalking(true, 'talk');
        await this.ui.say([{ who: n.data.name, text: line }]);
        ch.setTalking(false);
        if (q) await this.questTalk(n, P.questById(q.id));
        return;
      }
      if (n.talk === 'zotik') return await this.zotikClone(n);
      if (n.talk === 'parents') return await this.parentsTalk(n);
      if (n.talk === 'rival') { ch.setTalking(true, 'happy'); await this.ui.say([{ who: 'Rivale ' + RIVAL.name, text: 'Wir sehen uns weiter oben auf dem Weg!' }]); ch.setTalking(false); return; }
      if (n.talk === 'family') { ch.setTalking(true); await this.ui.say([{ who: n.name, text: 'Schön, dass du vorbeischaust! Setz dich, wir haben gerade Tee gekocht. Hast du schon ' + REGIONS[Math.min(15, r)].landmark.name + ' gesehen?' }]); ch.setTalking(false); return; }
      if (n.talk === 'assistant') { ch.setTalking(true); await this.ui.say([{ who: n.name, text: 'Der Professor ist so stolz auf dich! Wusstest du, dass Taschis schneller wachsen, wenn sie im Team mitkämpfen?' }]); ch.setTalking(false); return; }
      if (n.talk === 'brix') { ch.setTalking(true, 'happy'); await this.ui.say([{ who: 'Brix', text: s.league >= 5 ? 'Sternenmeister! Schnurrik und ich bauen jetzt Nistkästen statt Fangmaschinen.' : 'Die Lichter sind frei. Viel Glück in der Sternenliga!' }]); ch.setTalking(false); return; }
      if (n.talk === 'varga') { ch.setTalking(true, 'sad'); await this.ui.say([{ who: 'Varga', text: 'Ich helfe, die gestohlenen Taschis heimzubringen. Das ist das Mindeste. Danke, dass du mich aufgehalten hast.' }]); ch.setTalking(false); return; }
      ch.setTalking(true); await this.ui.say([{ who: n.name, text: 'Hallo! Schönes Wetter heute, oder?' }]); ch.setTalking(false);
    } finally { n.facePlayer = false; }
  }
  async questTalk(n, q) {
    if (!q) return;
    const s = this.save, st = P.questState(s, q);
    const who = q.giver;
    const juna = who === JUNA.name;
    if (st.status === 'new') {
      if (juna && !s.flags.junaMet) { s.flags.junaMet = true; n.ch?.setTalking(true, 'talk'); await this.ui.say([{ who, text: JUNA.intro }]); n.ch?.setTalking(false); }
      const c = await this.ui.ask([{ who, text: q.desc + ' Hilfst du mir?' }], ['Ja, mache ich', 'Später'], { cancelIndex: 1 });
      if (c === 0) {
        P.acceptQuest(s, q); this.audio.sfx('item'); this.ui.toast('Neue Aufgabe: ' + q.title, '📜'); this.world.refreshBeacons();
        if (P.questState(s, q).status === 'ready') return this.questTalk(n, q); // schon gefunden
      }
    } else if (st.status === 'ready') {
      const res = P.turnInQuest(s, q);
      if (res.ok) {
        this.audio.sfx('chest'); n.ch?.play('cheer', 1.2);
        if (q.note) { n.ch?.setTalking(true, 'surprised'); await this.ui.say([{ who, text: 'Zeig her … ' + q.note }, { who, text: JUNA.thanks[q.region % JUNA.thanks.length] }]); n.ch?.setTalking(false); }
        await this.ui.say([{ who, text: 'Wunderbar, vielen Dank! Hier, das ist für dich.' }, { text: 'Erhalten: ' + res.rewards.join(', ') }]); this.saveNow(true);
      }
    } else if (st.status === 'done') {
      if (juna) await this.ui.say([{ who, text: 'Die Spur hier ist gesichert. In der nächsten Region wartet die nächste Notiz – wir sehen uns!' }]);
    } else if (st.status === 'active') {
      const step = q.steps[st.step];
      await this.ui.say([{ who, text: 'Wie läuft es? ' + step.text + ' ' + P.stepProgress(s, step) }]);
    }
  }
  async ulmeTalk(n) {
    const s = this.save, f = s.flags;
    const say = async (lines) => { for (const l of lines) { n.ch.setTalking(true, l.mood); await this.ui.say([l]); } n.ch.setTalking(false); };
    if (!f.metUlme) {
      await say(ULME.greet);
      f.metUlme = true; this.saveNow();
      this.ui.toast('Neues Ziel: Untersuche die Taschi-Kapseln unter der Glaskuppel.', '➜');
      return;
    }
    if (!f.starterChosen) return say(ULME.reminder);
    if (!f.firstBattle) return this.firstBattle(n);
    if (!f.firstQuest) return this.ulmeFinish(n);
  }
  async starterBall(e) {
    const s = this.save, f = s.flags;
    if (!f.metUlme) return this.ui.say([{ text: 'Drei Taschi-Kapseln liegen versiegelt auf dem Podest. Professor Ulme wartet draußen vor der Kuppel.' }]);
    if (f.starterChosen) return this.ui.say([{ text: 'Die übrigen Kapseln bleiben für die nächsten Trainer hier.' }]);
    const ok = await starterPreview(this, e.species);
    if (!ok) return;
    // starter partners hatch with strong potential (like gift partners in modern games)
    const iv = () => this.rng.int(12, 15), m = makeMonster(e.species, 5, this.rng, { iv: { hp: iv(), atk: iv(), def: iv(), speed: iv() }, friendship: 120 });
    s.team.push(m); s.dex[e.species] = 2; f.starterChosen = true; f.starter = e.species;
    this.audio.sfx('catch');
    this.world.player.play('cheer', 1.4);
    this.world.refreshFollower();
    await wait(600);
    await this.ui.say([{ text: SPECIES[e.species].name + ' springt aus der Kapsel und schaut dich neugierig an. Ihr seid jetzt ein Team!' }]);
    const ulme = this.world.npcs.find(x => x.id === 'ulme');
    if (ulme) await this.firstBattle(ulme);
  }
  async firstBattle(ulme) {
    const s = this.save;
    for (const l of ULME.afterStarter) { ulme.ch.setTalking(true, l.mood); await this.ui.say([l]); }
    ulme.ch.setTalking(false);
    const foe = makeMonster('fellino', 3, this.rng);
    const res = await this.battle({ kind: 'wild', foeTeam: [foe], canRun: false, canCatch: false, ai: 0, music: 'battle' });
    s.flags.firstBattle = true;
    for (const m of s.team) healMonster(m);
    if (res.outcome === 'lose') await this.ui.say([{ who: 'Professor Ulme', text: 'Keine Sorge, das passiert den Besten. Ich habe dein Taschi schon wieder versorgt.' }]);
    await this.ulmeFinish(ulme);
  }
  async ulmeFinish(ulme) {
    const s = this.save;
    for (const l of [...ULME.afterBattle, RIVAL.ulme]) { ulme.ch.setTalking(true, l.mood); await this.ui.say([l]); }
    ulme.ch.setTalking(false);
    P.grantReward(s, { items: { taschiball: 5, heilball: 2, trank: 3 }, keyItem: 'pfadkarte' });
    this.audio.sfx('item');
    s.flags.firstQuest = true; s.flags.travelStarted = true;
    for (const q of P.regionQuests(0)) if (q.id === 'q0_lost') P.acceptQuest(s, q);
    this.ui.toast('Erhalten: 5× Taschi-Kapsel, 2× Pflegekapsel, 3× Heiltropfen, Pfadkarte', '🎒');
    setTimeout(() => this.ui.toast('Vom Südpfad hallen Hilferufe herüber …', '⚠'), 2600);
    // Ulme walks back to his lab
    const lab = this.world.current.layout.buildings.find(b => b.kind === 'lab');
    ulme.facePlayer = false;
    ulme.walkTo = { x: lab.door.x, z: lab.door.z, speed: 2.4, done: () => { this.world.scene.remove(ulme.ch.root); this.world.npcs = this.world.npcs.filter(x => x !== ulme); } };
    this.saveNow(true);
  }
  async professorTalk(n) {
    const s = this.save, r = Math.min(15, this.world.current.region), region = REGIONS[r];
    const lines = r === 0 && s.flags.firstQuest && !s.flags['prof:0'] ? [{ who: 'Professor Ulme', text: 'Hier in meinem Labor erforsche ich Taschis. Komm jederzeit vorbei, wenn du Fragen hast!', mood: 'happy' }] : professorLines(region, s, region);
    for (const l of lines) { n.ch.setTalking(true, l.mood); await this.ui.say([l]); }
    n.ch.setTalking(false);
    s.flags['prof:' + r] = true;
    const q = P.questById('prof_' + r);
    await this.questTalk(n, q);
    // story hints
    const chap = P.chapterOf(s);
    if (!s.flags['chapter:' + chap]) { s.flags['chapter:' + chap] = true; await this.ui.say([{ who: region.professor.title, text: 'Neuigkeiten: ' + CHAPTERS[chap].text }]); }
    // research reward: heal team as a courtesy
    if (s.team.some(m => m.hp < maxHp(m))) { for (const m of s.team) healMonster(m); this.ui.toast(region.professor.title + ' hat dein Team versorgt.', '❤'); }
  }

  // ------------------------------------------------------------------ trainers
  trainerSpotted(n) {
    this.script(async () => {
      this.audio.sfx('encounter');
      const mark = h('div.toast', {}, '❗ ' + n.name);
      this.ui.toastBox.append(mark); setTimeout(() => mark.remove(), 1500);
      const p = this.world.player.root.position, rp = n.ch.root.position;
      const d = Math.hypot(p.x - rp.x, p.z - rp.z);
      const tx = rp.x + (p.x - rp.x) / d * (d - 1.3), tz = rp.z + (p.z - rp.z) / d * (d - 1.3);
      await new Promise(res => { n.walkTo = { x: tx, z: tz, speed: 3.5, done: res }; });
      this.world.player.root.rotation.y = Math.atan2(rp.x - p.x, rp.z - p.z);
      await this.trainerTalk(n);
    });
  }
  async trainerTalk(n) {
    const s = this.save, t = TRAINERS[n.trainer], r = this.world.current.region;
    if (!t) return;
    if (t.kind === 'guild') return this.guildEvent(t.site);
    if (t.kind === 'leader') return this.leaderTalk(n, t);
    if (t.kind === 'champion') return this.championTalk(n, t);
    if (t.kind === 'league') return this.leagueTalk(n, t);
    if (s.trainers[t.id]) {
      n.ch.setTalking(true);
      if (Daily.rematchReady(s, t.id) && s.team.some(m => m.hp > 0)) {
        const pick = await this.ui.ask([{ who: t.cls + ' ' + t.name, text: 'Na, wieder da? Ich habe trainiert! Lust auf eine Revanche?' }], ['Revanche!', 'Später'], { cancelIndex: 1 });
        n.ch.setTalking(false);
        if (pick !== 0) return;
        const top = Math.max(...s.team.map(m => m.lv));
        const rt = rematchTrainer(t, top);
        n.ch.setTalking(true, 'happy'); await this.ui.say([{ who: t.cls + ' ' + t.name, text: rt.intro }]); n.ch.setTalking(false);
        const res = await this.trainerBattle(rt, n, { rematch: true });
        if (res.outcome === 'win') { Daily.markRematch(s, t.id); this.saveNow(); }
        return;
      }
      await this.ui.say([{ who: t.cls + ' ' + t.name, text: t.defeat + ((s.badges || 0) >= 2 ? ' Morgen fordere ich dich wieder heraus!' : ' Viel Erfolg auf deiner Reise!') }]); n.ch.setTalking(false); return;
    }
    if (!s.team.some(m => m.hp > 0)) return this.ui.say([{ who: t.name, text: 'Deine Taschis sind erschöpft. Ruh dich erst im Heilzentrum aus!' }]);
    n.ch.setTalking(true, 'happy'); await this.ui.say([{ who: t.cls + ' ' + t.name, text: t.intro }]); n.ch.setTalking(false);
    await this.trainerBattle(t, n);
    void r;
  }
  async trainerBattle(t, n, extra = {}) {
    const s = this.save;
    const team = t.team.map(x => makeMonster(x.id, x.lv, this.rng));
    trainerHeld(t, s.badges).forEach((id, i) => { if (id && team[i]) team[i].held = id; });
    const music = t.kind === 'leader' ? 'gym' : t.kind === 'champion' || t.kind === 'rematch' ? 'champion' : t.kind === 'league' ? (t.id === 'league_4' ? 'finale' : 'champion') : t.kind === 'guild' ? (t.member === 'varga' && t.site === 7 ? 'finale' : 'guildBattle') : 'trainer';
    const res = await this.battle({ kind: 'trainer', foeTeam: team, format: t.format, foeStar: ['leader', 'champion', 'league', 'rival'].includes(t.kind) && (this.save.badges || 0) >= 1, ai: t.ai, items: t.items, trainerName: t.name, trainerTitle: t.cls, trainerLookDef: lookOfTrainer(t), pair: t.format === 'double', reward: t.reward, defeatText: t.defeat, music, ...extra });
    if (res.outcome === 'win') { if (!extra.rematch) s.trainers[t.id] = true; s.coins += t.reward; s.stats.wins = (s.stats.wins || 0) + 1; this.saveNow(); }
    return res;
  }
  async arenaWelcome() {
    const r = this.world.current.region, s = this.save;
    if (s.flags['arenaHint:' + r]) return;
    s.flags['arenaHint:' + r] = true;
    await this.ui.say([{ who: 'Arena-Berater', text: 'Willkommen in der ' + REGIONS[r].gym.theme + '! Vor der Arenaleitung musst du die Herausforderung in der Mitte meistern. Das Gitter öffnet sich, sobald sie gelöst ist.' }]);
  }
  async leaderTalk(n, t) {
    const s = this.save, r = t.region, region = REGIONS[r];
    const who = 'Arenaleitung ' + t.name;
    const say = async (text, mood = 'talk') => { n.ch.setTalking(true, mood); await this.ui.say([{ who, text }]); n.ch.setTalking(false); };
    if (s.badges > r) return say('Du trägst das Siegel dieser Arena schon. ' + (s.champions[r] ? 'Und auch der Champion hat dich anerkannt!' : region.champion.name + ' erwartet dich am Champion-Ort „' + venueName(r) + '“.'), 'happy');
    if (s.badges < r) return say('Komm wieder, wenn du die vorherigen Siegel gesammelt hast.');
    if (region.guild !== undefined && P.guildNext(s, region.guild) !== 'done') return say('Die Schattengilde treibt in ' + region.name + ' ihr Unwesen! Kümmere dich zuerst darum – die Region braucht dich.', 'worried');
    const pending = ['gymtr_' + r + '_0', 'gymtr_' + r + '_1'].filter(id => !s.trainers[id]);
    if (pending.length) return say('Erst wenn du meine Schüler in der Arena besiegt hast, trete ich gegen dich an.');
    await say(region.gym.intro, 'happy');
    const res = await this.trainerBattle(t, n, { indoor: true });
    if (res.outcome !== 'win') return;
    s.badges = r + 1;
    if (r === 0) this.ui.toast('Neu: die Sternstufe! Im Attacken-Menü einmal pro Kampf zünden – alle Werte steigen.', '★');
    P.grantReward(s, { items: { levelbonbon: 1, ...(r < 5 ? { superball: 3 } : r < 10 ? { supertrank: 3 } : { vitaltrank: 2 }) } });
    this.audio.sfx('levelup'); this.world.player.play('cheer', 1.6);
    await this.ui.say([{ text: 'Du erhältst das Licht-Siegel von ' + region.name + '! (' + s.badges + '/16)' }, { who, text: 'Jetzt wartet ' + region.champion.name + ' am Champion-Ort „' + venueName(r) + '“. Erst wer den Champion besiegt, darf weiterreisen.' }]);
    this.saveNow(true);
  }
  async championTalk(n, t) {
    const s = this.save, r = t.region, region = REGIONS[r];
    const who = 'Champion ' + region.champion.name;
    const say = async (text, mood = 'talk') => { n.ch.setTalking(true, mood); await this.ui.say([{ who, text }]); n.ch.setTalking(false); };
    if (s.champions[r]) {
      if (P.postgame(s) && !s.trainers['rematch_' + r]) {
        const c = await this.ui.ask([{ who, text: 'Sternenmeister! Ich habe hart trainiert. Eine Revanche auf höchstem Niveau?' }], ['Revanche!', 'Später'], { cancelIndex: 1 });
        if (c === 0) { const rt = TRAINERS['rematch_' + r]; const res = await this.trainerBattle(rt, n); if (res.outcome === 'win') { P.grantReward(s, { items: { sternball: 2, vitaltrank: 1 } }); this.ui.toast('Revanche gewonnen!', '♛'); } }
        return;
      }
      return say(region.champion.defeat, 'happy');
    }
    if (s.badges <= r) return say('Erst mit dem Siegel von ' + region.gym.leader + ' kannst du mich herausfordern.');
    await say(region.champion.intro);
    const res = await this.trainerBattle(t, n);
    if (res.outcome !== 'win') return;
    s.champions[r] = true;
    this.world.updateGates();
    this.audio.sfx('levelup'); this.world.player.play('cheer', 1.6);
    await this.ui.say([{ text: 'Du hast ' + region.champion.name + ' besiegt und ' + region.name + ' gemeistert!' }, { text: r < 15 ? 'Das Nordtor nach ' + REGIONS[r + 1].name + ' ist jetzt offen.' : 'Der Weg zum Sternengipfel liegt hinter dem Nordtor von Himmelskrone.' }]);
    this.saveNow(true);
  }

  // ------------------------------------------------------------------ Schattengilde
  async guildEvent(site) {
    const s = this.save;
    if (!s.team.some(m => m.hp > 0)) return this.ui.say([{ text: 'Deine Taschis sind zu erschöpft für einen Kampf. Heile sie zuerst.' }]);
    if (P.guildNext(s, site) === 'done') return this.ui.say([{ text: site === 7 ? 'Die Maschine ist abgeschaltet. Die Lichter leuchten wieder.' : 'Hier campierte die Schattengilde. Nur ein paar leere Käfige sind übrig.' }]);
    const scene = GUILD_SCENES[site];
    const list = GUILD_BATTLES[site];
    const inStation = this.world.current.type === 'interior' && this.world.current.kind === 'station';
    // first contact: intro scene
    if (!s.flags['guildIntro:' + site]) {
      this.audio.play('guild');
      s.flags['guildIntro:' + site] = true;
      await this.ui.say([{ text: '— ' + scene.title + ' —' }]);
      if (site !== 2 || inStation) await this.ui.say(scene.intro, { guild: true });
      else await this.ui.say([{ who: 'Gildenhelfer', text: 'Halt! Die Forschungsstation am Glutkegel ist Sperrgebiet. Wer hier rein will, muss an mir vorbei!', mood: 'angry' }], { guild: true });
    }
    if (site === 2 && inStation && !s.flags['guildIntro:station']) { s.flags['guildIntro:station'] = true; await this.ui.say(scene.intro, { guild: true }); }
    // fight the remaining members in order (camp or station part)
    for (const def of list) {
      if (s.trainers[def.id]) continue;
      const where = site === 2 && def.id !== 'g2_grunt' ? 'station' : 'camp';
      if (site === 2 && where === 'station' && !inStation) {
        await this.ui.say([{ text: 'Der Gildenhelfer lässt einen Schlüssel fallen und flieht in die Forschungsstation!' }]);
        if (!s.bag.gildenschluessel) { Items.add(s.bag, 'gildenschluessel', 1); this.ui.toast('Erhalten: Gildenschlüssel', '🗝'); }
        return;
      }
      const t = TRAINERS[def.id];
      const npc = this.world.npcs.find(x => x.trainer === def.id);
      if (def.member !== 'grunt' && def !== list[0]) { npc?.ch.setTalking(true, 'angry'); await this.ui.say([{ who: t.name, text: guildTaunt(def.member, site) }], { guild: true }); npc?.ch.setTalking(false); }
      const res = await this.trainerBattle(t, npc);
      if (res.outcome !== 'win') return;
      if (npc) { npc.ch.hold('defeat'); }
    }
    // site complete
    s.guild[site] = 'done';
    await this.ui.say(scene.win, { guild: true });
    P.grantReward(s, { coins: 300 + site * 150, items: { superball: 3 + site, trank: 2 } });
    if (site === 6) { Items.add(s.bag, 'brixcode', 1); this.ui.toast('Erhalten: Brix’ Zugangskarte', '🗝'); if (!s.flags.meisterball) { s.flags.meisterball = true; Items.add(s.bag, 'meisterball', 1); await this.ui.say([{ who: 'Brix', text: 'Und nimm das hier. Mein Prototyp: eine Kronkapsel. Sie fängt jedes Taschi – ich will nie wieder, dass jemand so etwas für Varga baut.' }]); this.ui.toast('Erhalten: Kronkapsel', '◉'); } }
    if (site === 7) return this.summitFinale();
    this.ui.toast('Die Schattengilde ist aus der Region vertrieben! Gefangene Taschis befreit.', '✦');
    this.world.refreshBeacons();
    for (const npc of this.world.npcs.filter(x => x.guild)) { npc.walkTo = { x: npc.ch.root.position.x + 30, z: npc.ch.root.position.z + 30, speed: 5, done: () => { this.world.scene.remove(npc.ch.root); this.world.npcs = this.world.npcs.filter(x => x !== npc); } }; }
    const camp = this.world.current.map?.dynamic.find(d => d.kind === 'guildCamp');
    if (camp) { const bal = camp.group.children[0]; const t0 = performance.now(); const step = () => { const u = (performance.now() - t0) / 4000; bal.position.y = u * 40; if (u < 1) requestAnimationFrame(step); else bal.visible = false; }; step(); }
    this.updateMusic(true);
    this.saveNow(true);
  }
  async summitFinale() {
    const s = this.save;
    s.flags.summitDone = true;
    s.story.chapter = 5;
    this.world.player.play('cheer', 2);
    await this.ui.fade(true, true);
    await this.ui.fade(false, true);
    this.ui.toast('Die sechzehn Lichter leuchten wieder!', '★');
    this.saveNow(true);
    await this.travelToRegion(16, 'south');
  }
  async leagueTalk(n, t) {
    const s = this.save, i = Number(t.id.split('_')[1]);
    const who = t.cls + ' ' + t.name;
    if (s.league > i) { n.ch.setTalking(true, 'happy'); await this.ui.say([{ who, text: i === 4 && s.league >= 5 ? 'Sternenmeister! Komm jederzeit zurück, wenn du eine neue Herausforderung suchst.' : 'Du hast diese Prüfung bereits bestanden.' }]); n.ch.setTalking(false); return; }
    if (s.league < i) return this.ui.say([{ who, text: 'Bestehe zuerst die vorherige Prüfung.' }]);
    n.ch.setTalking(true); await this.ui.say([{ who, text: t.intro }]); n.ch.setTalking(false);
    const res = await this.trainerBattle(t, n, { indoor: true });
    if (res.outcome !== 'win') return;
    s.league = Math.max(s.league, i + 1);
    this.updateLeagueGates();
    this.ui.toast('Meisterprüfung ' + (i + 1) + '/5 bestanden!', '★');
    this.saveNow(true);
    if (i === 4) await this.leagueFinale();
  }
  async leagueFinale() {
    const s = this.save;
    this.audio.play('credits');
    await this.ui.say(LEAGUE_FINALE);
    if (!s.dex.schnurrik || s.dex.schnurrik !== 2) {
      const m = makeMonster('schnurrik', 50, this.rng);
      s.dex.schnurrik = 2;
      if (s.team.length < 6) s.team.push(m); else s.box.push(m);
      this.ui.toast('Schnurrik schließt sich deinem Team an!', '🐾');
    }
    await this.credits();
    s.story.chapter = 6;
    this.saveNow(true);
    await this.ui.say([{ text: 'Postgame: Die vier uralten Wächter warten an ihren Schreinen, alle Champions fordern dich zur Revanche heraus – und der Taschibuch ist noch nicht vollständig!' }]);
  }
  credits() {
    return new Promise(res => {
      const box = h('div.slides');
      const el = h('div.screen', { style: { background: 'radial-gradient(ellipse at center, #2a2f5a, #05070f)' } }, box);
      let i = 0;
      const next = () => { if (i >= CREDITS.length) { this.ui.pop(scr); res(); return; } box.replaceChildren(h('h2', {}, CREDITS[i++])); setTimeout(next, 2600); };
      const scr = { el, onInput: (inp) => { if (inp.pressed('back')) { i = CREDITS.length; } inp.nav(); return true; } };
      this.ui.push(scr); next();
    });
  }

  // ------------------------------------------------------------------ Zotik, Eltern
  // Zotik: Bei Professor Ulmes Experiment mit der Lichtkammer riss ein Lichtspalt auf – heraus kam ein Taschi, das genauso
  // aussieht wie der Abenteurer Zotik aus einer anderen Welt. Legendär, kämpft erst mit Trägern des Moos-Siegels.
  async zotikClone(n) {
    const s = this.save, ch = n.ch, me = !!s.player?.look?.zotik;
    if (!s.flags.zotikMet) {
      s.flags.zotikMet = true;
      ch.play('look', 1.4);
      await this.ui.say([
        { text: me ? 'Vor der Glaskuppel steht ein Fuchs mit grünem Schal und Schwert – er sieht genauso aus wie du! Er legt den Kopf schief und macht jede deiner Bewegungen nach.' : 'Vor der Glaskuppel steht ein Fuchs mit grünem Schal und einem Schwert auf dem Rücken. Er mustert dich mit leuchtend grünen Augen.' },
        { who: 'Assistent Jo', text: 'Ah, du hast Zotik entdeckt! Das ist … unser Unfall. Professor Ulme wollte mit der Lichtkammer messen, wie stark die Bindung zwischen Mensch und Taschi ist. Dann gab es einen Knall, ein Lichtspalt ging auf – und heraus sprang er.' },
        { who: 'Assistent Jo', text: me ? 'Er ist ein Klon von dir – ein Lichtabbild aus deiner Welt, aber ein echtes Taschi. Der Professor nennt ihn legendär. Ob er dir folgt, wenn du ihm zeigst, wer das Original ist?' : 'Er ist ein Klon: das genaue Abbild eines Abenteurers aus einer anderen Welt, aber ein echtes Taschi. Der Professor nennt ihn legendär. Gefangen hat ihn noch niemand.' }
      ]);
    }
    if (!s.flags.starter || !s.team.some(m => m.hp > 0)) return this.ui.say([{ text: 'Zotik schaut auf deinen leeren Gürtel und dreht sich weg. Ohne eigenes Taschi beachtet er dich nicht.' }]);
    if ((s.badges || 0) < 1) { ch.play('interact', 0.8); return this.ui.say([{ text: 'Zotik zieht sein Schwert ein Stück heraus – und schiebt es wieder zurück. Er kämpft nur gegen jemanden, der das Moos-Siegel von Fels-Fiete trägt.' }]); }
    const c = await this.ui.ask([{ text: 'Zotik zieht sein Schwert. Die Klinge beginnt hell zu leuchten …' }, { text: 'Willst du gegen Zotik kämpfen?' }], ['Kämpfen', 'Später'], { cancelIndex: 1 });
    if (c !== 0) return;
    this.audio.sfx('encounter');
    const res = await this.battle({ kind: 'wild', foeTeam: [makeMonster('zotik', 16, this.rng)], canRun: true, canCatch: true, ai: 2, music: 'champion' });
    if (res.outcome === 'caught') {
      s.legends.zotik = 'caught';
      this.world.scene.remove(ch.root); this.world.npcs = this.world.npcs.filter(x => x !== n);
      await this.ui.say([{ text: me ? 'Zotik reist jetzt mit dir – das Original und sein Lichtabbild, Seite an Seite.' : 'Zotik reist jetzt mit dir. Assistent Jo wird es kaum glauben!' }]);
    } else if (res.outcome === 'win') await this.ui.say([{ text: 'Zotik springt zurück und verschwindet hinter der Glaskuppel. Bald steht er wieder davor.' }]);
  }
  async parentsTalk(n) {
    const s = this.save, ch = n.ch, caught = s.legends?.zotik === 'caught' || s.dex.zotik === 2;
    ch.setTalking(true, 'happy');
    const lines = !s.flags.starter ? ['Guten Morgen, Schatz! Professor Ulme wartet schon vor der Glaskuppel. Heute bekommst du dein erstes Taschi!']
      : caught ? ['Du hast den Fuchs aus dem Experiment gefangen? Dann pass gut auf ihn auf – er hat ja sonst niemanden auf dieser Welt.', 'Wir sind stolz auf dich. Komm uns besuchen, wann immer du magst!']
      : ['Seit Professor Ulmes Experiment schaut abends ein Fuchs mit Schwert durch unser Fenster. Die Leute nennen ihn Zotik.', 'Iss ordentlich, bevor du losziehst! Und ruf an, wenn du ein Siegel gewonnen hast.'];
    for (const t of lines) await this.ui.say([{ who: n.name, text: t }]);
    ch.setTalking(false);
  }

  // ------------------------------------------------------------------ legends, caves
  async legend() {
    const s = this.save, r = this.world.current.region;
    const id = Object.keys(LEGEND_REGION).find(k => LEGEND_REGION[k] === r);
    const sp = SPECIES[id];
    if (!s.champions[r]) return this.ui.say([{ text: 'Eine uralte Inschrift: „Nur wer den Champion dieser Region besiegt hat, darf den Wächter wecken.“' }]);
    if (s.legends[id] === 'caught' || s.dex[id] === 2) return this.ui.say([{ text: 'Der Schrein ist still. ' + sp.name + ' reist nun mit dir.' }]);
    const pp = this.world.player.root.position, pr = this.world.player.root.rotation.y;
    const endCine = this.cutscene({ x: pp.x + Math.sin(pr) * 2, z: pp.z + Math.cos(pr) * 2 }, { dist: 9, pitch: 0.4, spin: 0.18, yaw: pr + Math.PI });
    let c;
    try { c = await this.ui.ask([{ text: 'Der Schrein beginnt zu leuchten … ' + sp.bio }, { text: 'Willst du den Wächter rufen?' }], ['Rufen', 'Lieber nicht'], { cancelIndex: 1 }); }
    finally { endCine(); }
    if (c !== 0) return;
    this.world.cam.shake = 0.6; this.audio.sfx('thunder');
    const res = await this.battle({ kind: 'wild', foeTeam: [makeMonster(id, 50 + (r % 10), this.rng)], canRun: true, canCatch: true, ai: 2, music: 'champion' });
    if (res.outcome === 'caught') s.legends[id] = 'caught';
    else if (res.outcome === 'win') await this.ui.say([{ text: sp.name + ' zieht sich in den Schrein zurück. Vielleicht kannst du es später erneut rufen.' }]);
  }
  async caveCrystal(e) {
    const s = this.save, key = 'crystal:' + e.cave + ':' + e.idx;
    if (s.found[key]) return this.ui.say([{ text: 'Der Kristall glimmt nur noch schwach.' }]);
    s.found[key] = true;
    if (e.mesh) e.mesh.material.emissiveIntensity = 0.1;
    if (e.light) e.light.intensity = 0.2;
    this.audio.sfx('item');
    const item = ['kristallsplitter', 'eiskristall', 'sternsplitter'][e.idx % 3];
    Items.add(s.bag, item, 1);
    await this.ui.say([{ text: 'Du löst einen Splitter vom Kristall: ' + ITEMS[item].name + '! Ein Höhlen-Taschi schreckt hoch!' }]);
    await this.randomEncounter('cave');
  }
  async rareEncounter() {
    const s = this.save, r = this.world.current.region, key = 'rare:' + r + ':' + new Date().toDateString();
    if (s.found[key]) return this.ui.say([{ text: 'Im Spalt ist es ruhig. Vielleicht morgen wieder.' }]);
    s.found[key] = true;
    const m = rollEncounter(r, this.rng, { habitat: 'cave', levelBoost: 5 });
    await this.ui.say([{ text: 'Aus dem funkelnden Spalt springt ein besonders kräftiges ' + SPECIES[m.id].name + '!' }]);
    return this.battle({ kind: 'wild', foeTeam: [m], canRun: true, canCatch: true, ai: 1 });
  }

  // ------------------------------------------------------------------ puzzles
  async puzzleAct(e) {
    const pv = e.pv; if (!pv) return;
    const res = pv.act(e, this.world.player.root.position);
    this.onPuzzleResult(pv, res);
  }
  onPuzzleResult(pv, res) {
    if (res.sound) this.audio.sfx(res.sound);
    if (res.text && !res.solved) this.ui.toast(res.text);
    if (res.solved && !this.save.puzzles[pv.key]) {
      this.save.puzzles[pv.key] = true;
      this.world.player.play('cheer', 1.2);
      this.world.refreshBeacons();
      if (pv.key.startsWith('gym:')) { const bar = this.world.current.interior?.barrier; if (bar) bar.visible = false; this.ui.toast('Das Gitter zur Arenaleitung öffnet sich!', '✦'); }
      else { P.grantReward(this.save, { coins: 100 + this.world.current.region * 20 }); this.ui.toast('Rätsel gelöst! Das Siegel der Arena erlischt. ★' + (100 + this.world.current.region * 20), '✦'); }
      this.saveNow(true);
    }
  }

  // ------------------------------------------------------------------ battles
  // ------------------------------------------------------------------ pension & eier
  // Schritte sammeln und gebündelt verarbeiten (spart Arbeit pro Frame)
  onSteps(d) {
    this.walkAcc = (this.walkAcc || 0) + d;
    if (this.walkAcc < 8) return;
    const n = Math.floor(this.walkAcc); this.walkAcc -= n;
    const s = this.save;
    s.stats.steps = (s.stats.steps || 0) + n;
    if (!s.daycare?.mons.length && !s.eggs?.length) return;
    const out = Daycare.walk(s, n, this.rng);
    if (out.egg) this.ui.toast('Wirtin Ilse lässt ausrichten: In der Pension liegt ein Ei!', '🥚');
    if (out.hatched.length && !this.busy) this.script(async () => { for (const egg of out.hatched) await hatchScene(this, egg); });
  }
  async daycareTalk() {
    const s = this.save, dc = Daycare.ensureDaycare(s);
    if (!s.flags.daycareMet) { s.flags.daycareMet = true; await this.ui.say([{ who: 'Wirtin Ilse', text: 'Willkommen in der Pension Sonnenblume! Ich passe auf bis zu zwei Taschis auf, während du unterwegs bist. Wer sich gut versteht, bringt mir manchmal ein Ei – frag mich nicht, woher es kommt!' }]); }
    else if (dc.egg) await this.ui.say([{ who: 'Wirtin Ilse', text: 'Da bist du ja! Deine Taschis hatten ein Ei bei sich. Möchtest du es mitnehmen?' }]);
    await openDaycare(this);
  }

  // ------------------------------------------------------------------ camp & kampfturm
  // ⭐ Sternennest-Raid: zu zweit gegen einen Riesen (Ranger-Helfer oder Freund online)
  async raidAt() {
    const s = this.save, r = Math.min(15, this.world.current.region);
    if (!s.flags.firstQuest || !s.team.length) return this.ui.say([{ text: 'Ein Kranz aus leuchtenden Kristallen. Tief im Inneren regt sich etwas Großes …' }]);
    const raid = Raid.raidOf(s, r), sp = SPECIES[raid.id];
    if (Raid.raidDone(s, raid)) return this.ui.say([{ text: 'Das Sternennest ist ruhig. Morgen wartet hier ein neuer Riese.' }]);
    if (!s.team.some(m => m.hp > 0)) return this.ui.say([{ text: 'Deine Taschis sind zu erschöpft. Ruh dich erst im Heilzentrum aus.' }]);
    const friend = this.coop?.partnerHere?.();
    const stars = '★'.repeat(raid.stars) + '☆'.repeat(5 - raid.stars);
    const pp = this.world.player.root.position;
    const endCine = this.cutscene({ x: (pp.x + this.world.current.layout.nest.x) / 2, z: (pp.z + this.world.current.layout.nest.z) / 2 }, { dist: 8, pitch: 0.35, spin: 0.2 });
    let c;
    const choices = [...(friend ? ['🌐 Mit ' + friend.name] : []), '🤝 Mit Ranger-Helfer', 'Später'];
    try { c = await this.ui.ask([{ text: 'Im Sternennest glüht ein riesiges ' + sp.name + (raid.shiny ? ' ✨' : '') + '! ' + stars }, { text: 'Es hat ein Vielfaches an KP und greift zweimal pro Runde an. Zu zweit habt ihr eine Chance!' }], choices, { cancelIndex: choices.length - 1 }); }
    finally { endCine(); }
    if (c === choices.length - 1 || c === null || c === undefined) return;
    if (friend && c === 0) return this.coop.inviteRaid(raid);
    return this.raidBattle(raid);
  }
  // friend: { name, look, mon } (Koop online), share: gemeinsame KP
  async raidBattle(raid, { friend = null, share = null } = {}) {
    const s = this.save, sp = SPECIES[raid.id];
    const boss = Raid.makeBoss(raid, this.rng);
    const helper = friend ? { name: friend.name, m: Object.assign(friend.mon, { ally: friend.name }) } : Raid.makeHelper(raid, s, this.rng);
    const lead = s.team.find(m => m.hp > 0);
    const playerTeam = [lead, helper.m, ...s.team.filter(m => m !== lead)];
    const res = await this.battle({ kind: 'wild', format: 'double', foeTeam: [boss], playerTeam, canRun: true, canCatch: false, ai: 2, music: 'champion', exhibition: true,
      allyName: helper.name, allyLook: friend?.look || lookForRole('trainer', helper.name), raidShare: share });
    if (res.outcome === 'lose') { for (const m of s.team) healMonster(m); return this.ui.say([{ text: 'Der Riese war zu stark und zieht sich ins Nest zurück. ' + helper.name + ' versorgt deine Taschis.' }]); }
    if (res.outcome !== 'win') return;
    Raid.markRaid(s, raid);
    const got = P.grantReward(s, Raid.raidReward(raid.stars));
    await this.ui.say([{ who: helper.name, text: 'Geschafft! Gemeinsam sind wir unschlagbar!' }, { text: 'Belohnung: ' + got.join(', ') + '.' }]);
    const ball = ['sternball', 'superball', 'taschiball'].find(b => (s.bag[b] | 0) > 0);
    if (!ball) return this.ui.say([{ text: 'Du hast keine Kapsel dabei, um ' + sp.name + ' zu fangen.' }]);
    const k = await this.ui.ask([{ text: sp.name + ' ist erschöpft und schaut dich an. Mit einer ' + ITEMS[ball].name + ' fangen?' }], ['Fangen', 'Freilassen'], { cancelIndex: 1 });
    if (k !== 0) return;
    Items.remove(s.bag, ball, 1);
    const caught = makeMonster(raid.id, raid.lv, this.rng, raid.shiny ? { shiny: true } : {});
    caught.ball = ball; caught.caughtIn = raid.region;
    s.dex[caught.id] = 2; this.dexRewards();
    s.stats.caught = (s.stats.caught || 0) + 1; s.stats.raids = (s.stats.raids || 0) + 1;
    if (s.team.length < 6) s.team.push(caught); else s.box.push(caught);
    this.audio.sfx('item');
    await this.ui.say([{ text: sp.name + ' wurde gefangen! ' + (s.team.includes(caught) ? 'Es ist jetzt in deinem Team.' : 'Es wurde ins Lager geschickt.') }]);
    this.saveNow(true);
  }
  // 🔭 Aussichtspunkt: Kamerafahrt durchs Gebiet, beim ersten Mal Stempel und Belohnung (logic/vista.js)
  async vistaView(r) {
    const s = this.save, w = this.world, L = w.current.layout, lm = L.landmark, V = L.vista, big = ['volcano', 'bigtree', 'lighthouse'].includes(lm.kind);
    this.audio.sfx('puzzle');
    const cut = (at, o) => { const stop = this.cutscene(at, o), k = w.cine, d = k.dist, c = Math.cos(k.pitch) * d; w.camera.position.set(k.target.x + Math.sin(k.yaw) * c, Math.max(k.target.y + Math.sin(k.pitch) * d, w.current.height(k.target.x + Math.sin(k.yaw) * c, k.target.z + Math.cos(k.yaw) * c) + 1.5), k.target.z + Math.cos(k.yaw) * c); w.cam.target.copy(k.target); return stop; };
    const skip = { el: h('div'), quit: false, onInput: (i) => { if (i.pressed('confirm') || i.pressed('back')) skip.quit = true; i.nav(); return true; } };
    const hold = async (ms) => { const t0 = performance.now(); while (performance.now() - t0 < ms && !skip.quit) await new Promise(k => setTimeout(k, 60)); };
    const scope = h('div.scope'); let stop = () => {};
    this.ui.push(skip);
    try {
      this.ui.root.append(scope);
      stop = cut({ x: V.x + (lm.x - V.x) * 0.4, z: V.z + (lm.z - V.z) * 0.4 }, { dist: 13, pitch: 0.2, yaw: V.ry + Math.PI, spin: 0.05 }); await hold(2200);
      scope.remove();
      stop(); stop = cut({ x: lm.x, y: w.current.height(lm.x, lm.z) + (big ? 12 : 4.5), z: lm.z }, { dist: big ? 40 : 21, pitch: 0.28, yaw: V.ry + 2.4, spin: 0.2 }); await hold(3600);
      stop(); stop = cut({ x: L.plaza.x, y: w.current.height(L.plaza.x, L.plaza.z) + 2, z: L.plaza.z }, { dist: 36, pitch: 0.42, yaw: 0.5, spin: 0.13 }); await hold(3000);
    } finally { scope.remove(); stop(); this.ui.pop(skip); }
    const res = Vista.stamp(s, r), lines = [{ who: '🔭 ' + REGIONS[r].name, text: Vista.VISTA_TEXT[r] }];
    if (res.first) { this.audio.sfx('levelup'); lines.push({ text: 'Neuer Stempel im Gebietspass: ' + REGIONS[r].name + ' (' + res.count + ' von 16)! Dazu ★' + res.coins + ' Sternmünzen.' }); }
    for (const x of res.rewards) lines.push({ text: x.at + ' Stempel gesammelt! Du erhältst ' + x.count + '× ' + x.name + '.' });
    if (res.count === 16 && res.first) lines.push({ text: 'Du hast alle 16 Aussichtspunkte gefunden. Von nun an trägst du den Titel „Weltenwanderer“!' });
    await this.ui.say(lines);
    if (res.first) this.saveNow(true);
  }
  // 🎬 Zwischensequenz: Kinobalken, HUD aus, Kamera kreist um die Szene.
  // at: Mittelpunkt {x, y?, z}, dist/pitch/spin optional. Liefert eine Stopp-Funktion.
  cutscene(at, { dist = 6, pitch = 0.28, spin = 0.12, yaw = null } = {}) {
    const w = this.world; if (!w.current) return () => {};
    const y = at.y ?? (w.current.type === 'region' ? w.current.height(at.x, at.z) : 0) + 1.3;
    w.cine = { target: new THREE.Vector3(at.x, y, at.z), dist, pitch, spin, yaw: yaw ?? w.cam.yaw + 0.6 };
    document.body.classList.add('cine'); this.hud.show(false);
    let done = false;
    return () => { if (done) return; done = true; w.cine = null; document.body.classList.remove('cine'); if (this.state === STATES.WORLD) this.hud.show(true); };
  }
  // 🕊 Fliegen: Ein Flug-Taschi aus dem Team trägt dich zu jedem besuchten Ort
  async flyMenu() {
    const s = this.save;
    if (this.state !== STATES.WORLD) return;
    this.ui.clear();
    if (this.world.current?.type !== 'region') return this.ui.toast('Fliegen geht nur draußen.', '🕊');
    if (this.world.mount?.mode === 'surf') return this.ui.toast('Schwimm erst ans Ufer.', '🕊');
    const m = Ride.flyMount(s);
    if (!m) { this.audio.sfx('error'); return this.ui.toast(Ride.flyHint(s), '🕊'); }
    const to = await openTravel(this, { title: '🕊 Fliegen mit ' + nameOf(m), text: nameOf(m) + ' bringt dich zu jedem Heilzentrum, das du schon besucht hast.' });
    if (to === null || to === undefined) return;
    await this.script(() => this.flyTo(to, m));
  }
  async flyTo(to, m) {
    const w = this.world, anim = (from, dest, secs) => new Promise(res => { const t0 = performance.now(); const step = () => { const u = Math.min(1, (performance.now() - t0) / (secs * 1000)), e = u * u * (3 - 2 * u); w.lift = from + (dest - from) * e; if (u < 1) requestAnimationFrame(step); else res(); }; step(); });
    w.setMount('ride', m); w.lift = 0;
    this.audio.sfx('confirm');
    this.ui.toast(nameOf(m) + ' hebt ab!', '🕊');
    w.cam.pitch = Math.max(w.cam.pitch, 0.5);
    await anim(0, 26, 1.8);
    await this.travelToRegion(to, 'heal');
    if (this.world.current?.type === 'region') {
      this.world.setMount('ride', m); this.world.lift = 22;
      await anim(22, 0, 1.6);
    }
    this.world.setMount(null); delete this.world.lift; delete w.lift;
    if (!this.save.flags.flyMet) { this.save.flags.flyMet = true; this.ui.toast('Fliegen findest du im Menü unter Team oder Karte.', '🕊'); }
  }
  // 📷 Fotomodus (aus dem Menü, nur draußen und drinnen in der Welt)
  async openPhoto() {
    if (this.state !== STATES.WORLD || !this.world.current) return;
    this.ui.clear();
    await openPhotoMode(this);
  }
  async openCamp() { if (!this.save.team.length) return; await openCamp(this); }
  // 🌐 Online-Tausch und -Kampf (Menü › Team, Titelbild oder Einladungslink #join=CODE)
  // Koop: Online-Menü mit dem verbundenen Freund erneut öffnen (Tauschen, Kämpfen)
  async coopLobby() { if (!this.coop?.open) return; this.ui.clear(); this.onlineOpen = true; try { await coopLobby(this, this.coop); } finally { this.onlineOpen = false; this.saveNow(); } }
  async openOnline(join = null) {
    if (!this.save?.team.length) { this.ui.toast('Du brauchst mindestens ein Taschi.', '🌐'); return; }
    if (this.onlineOpen) return;
    this.onlineOpen = true;
    this.ui.clear();
    try { await openOnline(this, { join }); } finally { this.onlineOpen = false; this.saveNow(); }
  }
  async towerFlow() {
    const s = this.save;
    if (!Tower.towerOpen(s)) return this.ui.say([{ who: 'Turmwächterin Vera', text: 'Der Kampfturm steht allen offen, die mindestens ' + Tower.TOWER_BADGES + ' Licht-Siegel tragen. Komm wieder, wenn du so weit bist!' }]);
    if (!s.flags.towerMet) { s.flags.towerMet = true; await this.ui.say([{ who: 'Turmwächterin Vera', text: 'Willkommen am Kampfturm-Terminal! Von hier aus geht es per Lichtsprung in den Turm. Drei Taschis, alle auf Level 50, und so viele Siege wie möglich. Für Siege gibt es Turmpunkte.' }]); }
    const picked = await openTower(this);
    if (!picked) return;
    Tower.startRun(s, picked);
    const copies = picked.map(Tower.towerCopy);
    let earned = 0;
    while (s.tower.run) {
      const run = s.tower.run, op = Tower.opponent(run);
      for (const c of copies) healMonster(c);
      const go = await this.ui.ask([{ who: 'Turmwächterin Vera', text: 'Etage ' + Tower.floorOf(run.streak) + ', Kampf ' + (run.streak % Tower.FLOOR_SIZE + 1) + ' von ' + Tower.FLOOR_SIZE + (op.boss ? ' – der Etagenboss!' : '.') + ' Dein Team ist geheilt. Serie: ' + run.streak + '.' }], ['Weiterkämpfen', 'Pause machen'], { cancelIndex: 1 });
      if (go !== 0) break;
      await this.ui.say([{ who: op.cls + ' ' + op.name, text: op.intro }]);
      const res = await this.battle({ kind: 'trainer', foeTeam: Tower.buildFoe(op, this.rng), ai: op.ai, items: op.items, trainerName: op.name, trainerTitle: op.cls, trainerLookDef: { role: op.boss ? 'champion' : 'trainer', name: op.name },
        playerTeam: copies, playerBag: {}, exhibition: true, music: op.boss ? 'champion' : 'trainer', defeatText: op.defeat, indoor: true });
      if (res.outcome !== 'win') { Tower.endRun(s); break; }
      const tp = Tower.recordWin(s); earned += tp;
      this.ui.toast('+' + tp + ' TP (Serie ' + s.tower.run.streak + ')', '◆');
      this.saveNow();
    }
    const streak = s.tower.run ? s.tower.run.streak : null;
    if (streak !== null) Tower.endRun(s);
    this.saveNow(true);
    return this.ui.say([{ who: 'Turmwächterin Vera', text: (streak === null ? 'Die Serie ist vorbei.' : 'Gute Pause!') + ' Du hast ' + earned + ' TP verdient. Dein Rekord: ' + s.tower.best + ' Siege in Folge.' }]);
  }

  // ------------------------------------------------------------------ angeln
  // ------------------------------------------------------------------ reiten & surfen
  toggleRide() {
    const w = this.world, s = this.save;
    if (w.mount?.mode === 'surf') return this.ui.toast('Schwimm ans Ufer, um abzusteigen.', '🌊');
    if (w.mount) { w.setMount(null); this.audio.sfx('back'); return this.ui.toast('Du steigst ab.', '🐾'); }
    if (w.current?.type !== 'region') return this.ui.toast('Drinnen wird nicht geritten.', '🐾');
    const m = Ride.rideMount(s);
    if (!m) { this.audio.sfx('error'); return this.ui.toast(Ride.rideHint(s), '🐾'); }
    w.setMount('ride', m);
    this.audio.sfx('confirm');
    if (!s.flags.rideMet) { s.flags.rideMet = true; this.ui.toast(nameOf(m) + ' trägt dich jetzt. Reiten ist schneller als Rennen!', '🐾'); }
    else this.ui.toast('Du reitest auf ' + nameOf(m) + '.', '🐾');
  }
  async startSurf() {
    const w = this.world, s = this.save, m = Ride.surfMount(s), spot = w.fishSpot;
    if (!m || !spot) return this.ui.toast(Ride.surfHint(s), '🌊');
    const p = w.player.root, shore = { x: p.position.x, z: p.position.z, ry: p.rotation.y };
    if (w.mount) w.setMount(null);
    p.position.x = spot.x; p.position.z = spot.z;
    w.setMount('surf', m, shore);
    this.audio.sfx('confirm');
    this.ui.toast(nameOf(m) + ' trägt dich übers Wasser. Schwimm ans Ufer, um an Land zu gehen.', '🌊');
  }

  async fish() {
    const s = this.save;
    if (Ride.surfMount(s) && this.world.mount?.mode !== 'surf') {
      const c = await this.ui.ask([{ text: 'Das Wasser ist ruhig. Was möchtest du tun?' }], ['🌊 Surfen', '🎣 Angeln', 'Abbrechen'], { cancelIndex: 2 });
      if (c === 0) return this.startSurf();
      if (c !== 1) return;
    }
    if (!s.bag.angel) {
      Items.add(s.bag, 'angel', 1); this.audio.sfx('item');
      await this.ui.say([{ who: 'Anglerin Mira', text: 'Du schaust so sehnsüchtig aufs Wasser! Nimm meine alte Angel. Wirf aus und drück genau dann, wenn es zieht – nicht vorher!' }, { text: 'Du erhältst: Angel! (Basis-Items)' }]);
    }
    if (!s.team.some(m => m.hp > 0)) return this.ui.say([{ text: 'Deine Taschis sind zu erschöpft. Ruh dich erst im Heilzentrum aus.' }]);
    const res = await this.castLine();
    if (res === 'cancel') return;
    if (res !== 'hit') { this.audio.sfx('error'); return this.ui.toast(res === 'early' ? 'Zu früh gezogen – nichts dran.' : 'Zu spät … es ist entwischt.', '🎣'); }
    const r = Math.min(15, this.world.current.region);
    this.audio.sfx('encounter');
    await this.battle({ kind: 'wild', foeTeam: [rollFishing(r, this.rng, { night: this.isNight() })], canCatch: true, ai: 0 });
  }
  // Reaktionsspiel: Bestätigen (A / E / Antippen), sobald „!“ erscheint. Zurück bricht ab.
  castLine() {
    return new Promise(resolve => {
      const mark = h('div.fishmark', {}, '…'), info = h('p', {}, 'Die Angel ist ausgeworfen. Warte, bis es zieht!');
      const el = h('div#dialog', {}, h('div.dlg.fishing', { onclick: () => press() }, h('div.name', {}, '🎣 Angeln'), mark, info, this.ui.hintsBar([['confirm', 'Ziehen'], ['back', 'Einholen']])));
      const biteAt = performance.now() + 1400 + this.rng.next() * 2600;
      let over = false;
      const end = (r) => { if (over) return; over = true; clearTimeout(t1); clearTimeout(t2); this.ui.pop(screen); resolve(r); };
      const press = () => end(judgeBite(performance.now(), biteAt));
      const t1 = setTimeout(() => { mark.textContent = '❗'; mark.classList.add('bite'); info.textContent = 'Es zieht! Jetzt!'; this.audio.sfx('confirm'); if (this.settings.get('vibration')) navigator.vibrate?.(120); }, biteAt - performance.now());
      const t2 = setTimeout(() => end('late'), biteAt - performance.now() + BITE_WINDOW + 50);
      const screen = { el, onInput: (inp) => { if (inp.pressed('confirm')) press(); else if (inp.pressed('back')) end('cancel'); inp.nav(); return true; } };
      this.world.player.play('interact', 1.2);
      this.ui.push(screen);
    });
  }

  async randomEncounter(habitat = 'grass') {
    const r = Math.min(15, this.world.current.region);
    if (!this.save.team.some(m => m.hp > 0)) return;
    let foe = rollEncounter(r, this.rng, { habitat, night: this.isNight() });
    // Massenausbruch des Tages: jede zweite Gras-Begegnung, dreifache Schillerchance
    const ob = habitat === 'grass' ? Daily.outbreak(this.save) : null;
    if (ob && ob.region === r && this.rng.next() < 0.5) { foe = makeMonster(ob.id, foe.lv, this.rng); if (this.rng.next() < 3 / 400) foe.shiny = true; }
    this.audio.sfx('encounter');
    const double = habitat === 'grass' && this.save.team.filter(m => m.hp > 0).length >= 2 && this.rng.next() < 0.06;
    const team = double ? [foe, rollEncounter(r, this.rng, { habitat })] : [foe];
    await this.battle({ kind: 'wild', foeTeam: team, format: double ? 'double' : undefined, canCatch: !double, ai: 0 });
  }
  encounterFromWild(w) { this.script(() => this.wildBattle(w)); }
  // Kampf gegen ein sichtbares wildes Taschi: Level und Geschlecht wie auf dem Namensschild, Kampf genau dort
  async wildBattle(w) {
    if (!this.save.team.some(m => m.hp > 0)) return;
    const r = Math.min(15, this.world.current.region);
    const [lo, hi] = levelRange(r);
    const m = makeMonster(w.id, w.lv ?? this.rng.int(lo, hi), this.rng);
    if (w.g) m.g = w.g;
    this.audio.sfx('encounter');
    await this.battle({ kind: 'wild', foeTeam: [m], ai: 0, anchor: w.c.root.position.clone(), wildRef: w });
    this.world.removeWild(w);
  }
  async battle(opts) {
    const s = this.save;
    if (opts.kind === 'wild' && Cheats.isOn(s, 'shiny')) for (const m of opts.foeTeam || []) m.shiny = true;
    const prev = this.state;
    // swirl transition
    const swirl = h('div.swirl'); this.ui.root.append(swirl);
    this.audio.play(opts.music || (opts.kind === 'wild' ? 'battle' : 'trainer'), { restart: true });
    await wait(650);
    this.setState(STATES.BATTLE);
    swirl.remove();
    const region = this.world.current.region;
    const indoor = opts.indoor ?? (this.world.current.type === 'interior');
    if (opts.trainerLookDef) opts.trainerLook = lookForRole(opts.trainerLookDef.role, opts.trainerLookDef.name);
    const res = await this.battleScene.run({ ...opts, region, indoor });
    s.stats.battles = (s.stats.battles || 0) + 1;
    if (res.outcome === 'caught') {
      const c = res.caught;
      c.caughtIn = region; c.ball = res.ball;
      s.dex[c.id] = 2; this.dexRewards();
      s.stats.caught = (s.stats.caught || 0) + 1;
      s.stats['caughtIn:' + Math.min(15, region)] = (s.stats['caughtIn:' + Math.min(15, region)] || 0) + 1;
      if (s.team.length < 6) s.team.push(c); else s.box.push(c);
      this.ui.toast(SPECIES[c.id].name + (s.team.includes(c) ? ' ist jetzt in deinem Team.' : ' wurde ins Lager geschickt.'), '◉');
    }
    if (res.outcome === 'lose' && !opts.exhibition) { await this.whiteout(); return res; }
    this.setState(prev === STATES.BATTLE ? STATES.WORLD : STATES.WORLD);
    this.world.refreshFollower();
    this.updateMusic(true);
    this.saveNow();
    return res;
  }
  async whiteout() {
    const s = this.save;
    const lost = Math.floor(s.coins * 0.1);
    s.coins -= lost;
    await this.ui.fade(true);
    for (const m of s.team) healMonster(m);
    this.setState(STATES.WORLD);
    const [, id] = String(s.lastHeal.map).split(':');
    const r = Number(id) || 0;
    this.setState(STATES.LOADING);
    await this.loadWithScreen((prog) => this.world.loadRegion(r, 'heal', prog), REGIONS[Math.min(15, r)]?.name, r);
    this.world.refreshFollower();
    this.afterRegionLoaded();
    this.setState(STATES.WORLD);
    await this.ui.fade(false);
    await this.ui.say([{ text: 'Du bist mit deinen erschöpften Taschis zum Heilzentrum geeilt. Sie sind wieder fit. (Verloren: ★' + lost + ')' }]);
    this.saveNow();
  }
  // Asks whether `m` should learn `moveId` when four moves are known; returns
  // true when the move was learned. Used after battles, evolutions, EP candy
  // and the move reminder.
  async offerMove(m, moveId) {
    if (m.moves.some(x => x.id === moveId)) return false;
    const mv = MOVES[moveId], name = m.nick || SPECIES[m.id].name;
    if (m.moves.length < 4) { teachMove(m, moveId); this.ui.toast(name + ' hat ' + mv.name + ' gelernt!', '✦'); return true; }
    const pick = await this.ui.ask([{ who: SPECIES[m.id].name, text: name + ' möchte ' + mv.name + ' (' + TYPES[mv.type].name + ', ' + (mv.power ? 'Stärke ' + mv.power : 'Status') + ') lernen, kennt aber schon vier Attacken. Welche soll es vergessen?' }],
      [...m.moves.map(x => 'Vergessen: ' + MOVES[x.id].name + ' (' + (MOVES[x.id].power || 'Status') + ')'), mv.name + ' nicht lernen'], { cancelIndex: 4 });
    if (pick >= 0 && pick < 4) { const old = MOVES[m.moves[pick].id].name; teachMove(m, moveId, pick); this.ui.toast('1, 2 und … schwupp! ' + old + ' vergessen – ' + mv.name + ' gelernt!', '✦'); return true; }
    this.ui.toast(name + ' hat ' + mv.name + ' nicht gelernt.');
    return false;
  }
  // Applies level-up events outside of battle (EP candy): moves and evolution.
  async processGrowth(m, events) {
    for (const e of events) {
      if (e.type === 'levelup') this.ui.toast((m.nick || SPECIES[m.id].name) + ' erreicht Level ' + e.level + '! ' + gainsText(e.gains), '▲');
      if (e.type === 'learn') this.ui.toast((m.nick || SPECIES[m.id].name) + ' hat ' + MOVES[e.move].name + ' gelernt!', '✦');
      if (e.type === 'learnFull') await this.offerMove(m, e.move);
    }
    const evo = events.find(e => e.type === 'evolve');
    if (evo) {
      const from = m.id;
      const ok = await this.ui.ask([{ text: 'Nanu? ' + (m.nick || SPECIES[from].name) + ' entwickelt sich!' }], ['Entwicklung zulassen', 'Abbrechen'], { cancelIndex: 1 });
      if (ok !== 0) { await this.ui.say([{ text: (m.nick || SPECIES[from].name) + ' hat sich nicht entwickelt.' }]); return; }
      const { offers } = evolve(m, evo.to);
      await this.evolveInWorld(m, { from, to: evo.to });
      for (const id of offers) await this.offerMove(m, id);
    }
  }
  // Taschibuch milestones: rewards for every new chapter of the collection
  dexRewards() {
    const s = this.save, n = Object.values(s.dex).filter(v => v === 2).length;
    const STEPS = [[10, { superball: 5 }], [25, { supertrank: 5, sternball: 2 }], [50, { levelbonbon: 3, sternball: 3 }], [100, { levelbonbon: 5, vitaltrank: 5 }], [150, { sternball: 10 }], [200, { levelbonbon: 10 }], [260, { sternball: 20, levelbonbon: 20 }]];
    for (const [need, items] of STEPS) if (n >= need && !(s.flags.dexReward >= need)) {
      s.flags.dexReward = need; P.grantReward(s, { items });
      this.ui.toast('Taschibuch: ' + need + ' Arten gefangen! Belohnung: ' + Object.entries(items).map(([k, v]) => v + '× ' + (ITEMS[k]?.name || k)).join(', '), '📕');
    }
  }
  evolveInWorld(m, ev) {
    this.audio.sfx('evolve');
    this.save.dex[ev.to] = 2; this.dexRewards();
    this.world.refreshFollower();
    return this.ui.say([{ text: 'Was? ' + SPECIES[ev.from].name + ' entwickelt sich … zu ' + SPECIES[ev.to].name + '!' }]);
  }
}

// --------------------------------------------------------------------------
function residentLine(npc, s, r) {
  const lines = s.champions[r] ? npc.lines.done : s.badges > r ? npc.lines.post : npc.lines.pre;
  const key = 'talk:' + r + ':' + npc.name;
  const i = (s.flags[key] = ((s.flags[key] || 0) + 1)) - 1;
  return lines[i % lines.length];
}
function lookOfTrainer(t) {
  const roleFor = { leader: 'leader', champion: 'champion', rematch: 'champion', league: t.id === 'league_4' ? 'lyra' : 'champion', gymTrainer: 'trainer', route: t.format === 'double' ? 'kind' : 'trainer', guild: { varga: 'varga', selma: 'selma', brix: 'brix', kett: 'twin', grunt: 'grunt' }[t.member] };
  return { role: roleFor[t.lookKind || t.kind] || 'trainer', name: t.name };
}
function guildTaunt(member, site) {
  // am Gipfel zweifeln die Zwillinge schon (Hinterhalt am Wolkenweg)
  if (site === 7 && member === 'kett') return 'Wir haben Varga ein letztes Mal versprochen, den Weg zu bewachen. – Danach hören wir auf. Ehrlich!';
  return { varga: 'Du schon wieder. Diesmal halte ich mich nicht zurück.', selma: 'Bühne frei für meinen großen Auftritt!', brix: 'Bitte … mach es mir nicht so schwer.', kett: 'Diesmal sind wir vorbereitet! – Sind wir? – Ja!' }[member] || 'Aus dem Weg!';
}
function landmarkText(r, kind) {
  if (r === 16) return 'Die Maschine summt bedrohlich. Violette Kabel führen zu sechzehn Kristallen.';
  const t = { mill: 'Das Mühlrad dreht sich gemächlich. An der Wand hängen alte Bilder mit Runenzeichen.', lighthouse: 'Von hier oben sieht man weit über das Meer.', windmills: 'Die Windräder surren. Elektro-Taschis tanzen um die Masten.', shrine: 'Ein stiller Ort. Steinerne Laternen säumen den Weg.', mushrooms: 'Riesige Pilze leuchten sanft im Halbdunkel.', windtower: 'Der Wind pfeift durch den alten Turm.', volcano: 'Der Glutkegel brodelt. Die Luft flimmert vor Hitze.', observatory: 'Durch das Teleskop sieht man die sechzehn Lichter am Himmel.', boardwalk: 'Die Stelzenhäuser knarzen im Nebel.', frozenlake: 'Das Eis des Spiegelsees singt leise.', bigtree: 'Der Weltenbaum ist so groß, dass Häuser in seiner Krone wohnen.', stormtowers: 'Zwischen den Kupferstäben knistert es.', crystalspires: 'Die Kristalle summen in einem tiefen Ton.', moonarch: 'Der steinerne Bogen glänzt silbern.', suntemple: 'Die Sonnenscheibe auf dem Tempel dreht sich langsam.', skybridge: 'Schwebende Inseln, verbunden durch Wolkenbrücken.' };
  return t[kind] || '';
}
