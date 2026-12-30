// Steuert Menü, HUD, Werkzeuge, Fenster und Speichern. Spielregeln liegen in core/, Darstellung in rendering/.
import { BUILDING, BUILDINGS, CATEGORY_LABEL, ROAD_COST } from './catalogs/buildings';
import { CROPS, ITEM, ITEMS, MARKET, ORDERS, RECIPE } from './catalogs/items';
import { ACHIEVEMENTS, QUEST, QUESTS, TASK_TEMPLATES } from './catalogs/quests';
import { Audio, type Sfx } from './audio/audio';
import { MASTERY, pieceInfo } from './catalogs/extras';
import { makeCode, normCode } from './online/protocol';
import type { Face } from './rendering/characters';
import { AVATAR_LOOKS } from './story/cast';
import { CHAPTERS, SCENES, sceneAfter, type Scene } from './story/scenes';
import { Cinema } from './ui/cinema';
import { albumPanel, boardPanel, cinemaPanel, coins, dailyPanel, franchisePanel, lightPanel, momentPanel, staffRow } from './ui/extras';
import { icon } from './ui/icons';
import { LiveUi, type Friend } from './ui/liveui';
import { City, footprint, GIFT_AMOUNT, GIFT_ITEMS, maxEnergy, NEIGHBOR_HELPS, newCityState, SECTOR, sectorCost, utcDay, xpToNext } from './core/city';
import { localKV, parse, SaveManager, saveKey, type Slot } from './core/save';
import type { Building, BuildingDef, Category, CityState, GameEvent, Mode, QuestDef, Rot } from './core/types';
import { Controls } from './input/controls';
import { SEASON_LABEL, seasonOf } from './rendering/season';
import type { Season } from './core/season';
import { World, type Quality } from './rendering/world';
import { bridge, NeighborApi, SocialError } from './social/api';
import { helpable, msgName, toPublic, validMsg, visitState, type InboxMsg, type PublicCity } from './social/codec';

import { fmtDur, fmtTime, h, num } from './ui/dom';
import { CAST } from './story/cast';

/** Öffentliche Adresse des Spiels (GitHub Pages von easygames), für Links, die man weitergibt. */
export const PUBLIC_URL = 'https://ricorewioriginal-collab.github.io/easygames/lumenau/';

type Tool = 'normal' | 'build' | 'road' | 'move' | 'rotate' | 'demolish' | 'info' | 'expand';

interface Settings {
  music: number;
  fx: number;
  amb: number;
  muted: boolean;
  quality: 'auto' | Quality;
  dayNight: boolean;
  weather: boolean;
  bubbles: boolean;
  anim: boolean;
  voice: boolean;
  autoOnline: boolean;
}
export interface Profile {
  name: string;
  crest: string;
  /** zufällige Spielerkennung und dauerhafter Freundescode für Online-Besuche */
  pid?: string;
  code?: string;
  look?: number;
  friends?: Friend[];
  /** Stellen, die man bei Freunden übernommen hat: "pid:uid" */
  jobs?: string[];
}

const SETTINGS_KEY = 'lumenau.settings';
const AUTOQ_KEY = 'lumenau.autoq';
const PROFILE_KEY = 'lumenau.profile';
/** Bestwerte der Hauptstadt für die easygames-Rangliste (cloud/anmacha-board.js liest level und pop). */
const BOARD_KEY = 'lumenau.profile.best';
const CRESTS = ['🏰', '🦁', '🦅', '🌻', '⚓', '🍀', '⭐', '🐻', '🦊', '🌊', '🍎', '🎡'];
const CAT_ICON: Record<Category, string> = {
  residential: '🏠', business: '🏪', farm: '🌾', community: '🏛️', production: '🏭', storage: '📦', transport: '🚂', decoration: '🌳', special: '🗼',
};
const EVENT_NAME: Record<Season, string> = { spring: '🌸 Frühlingsputz', summer: '☀️ Sommerfest', autumn: '🍂 Herbstfest', winter: '❄️ Wintermarkt' };
const BUILD_TABS: Category[] = ['residential', 'business', 'farm', 'production', 'community', 'storage', 'transport', 'special', 'decoration'];
const BUBBLES = [
  'Was für ein schöner Tag in {c}!', 'Der neue Laden ist super!', 'Ich liebe unseren Park.', 'Hat jemand frische Brötchen?', 'Endlich ein Zuhause!',
  'Die Straßen werden immer belebter.', 'Mehr Blumen, bitte!', 'Die Bürgermeisterin macht das toll.', 'Ich geh heute shoppen.', 'Hach, diese Aussicht!',
  'Unser Viertel wird richtig gemütlich.', 'Riecht nach frischem Mehl …', 'Wann kommt der nächste Zug?', 'Hier will ich nie wieder weg!',
];

function loadJSON<T>(k: string, def: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? { ...def, ...(JSON.parse(v) as T) } : def;
  } catch {
    return def;
  }
}
function saveJSON(k: string, v: unknown): void {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* privater Modus */
  }
}

function defIcon(d: BuildingDef): string {
  return d.model.sign ?? (d.cat === 'decoration' ? { tree: '🌳', flowers: '🌷', bench: '🪑', lamp: '💡', fountain: '⛲', fence: '🚧', path: '🟫' }[d.model.kind] ?? '✨' : CAT_ICON[d.cat]);
}

export class App {
  ui = document.getElementById('ui')!;
  canvas = document.getElementById('scene') as HTMLCanvasElement;
  world!: World;
  controls!: Controls;
  audio = new Audio();
  city!: City;
  saves!: SaveManager;
  slot: Slot = 'main';
  offset = 0;
  settings: Settings = loadJSON<Settings>(SETTINGS_KEY, { music: 0.4, fx: 0.7, amb: 0.3, muted: false, quality: 'auto', dayNight: true, weather: true, bubbles: true, anim: true, voice: false, autoOnline: false });
  profile: Profile = loadJSON<Profile>(PROFILE_KEY, { name: 'Bürgermeister:in', crest: '🏰' });
  tool: Tool = 'normal';
  placing: { def: string; x: number; y: number; rot: Rot; moveUid?: number; set: boolean } | null = null;
  roadStroke: { sx: number; sy: number; tiles: [number, number][] } | null = null;
  lastStroke: [number, number][] = [];
  panel: HTMLElement | null = null;
  panelRefresh: (() => void) | null = null;
  saveTimer = 0;
  syncState: 'ok' | 'saving' | 'conflict' | 'error' = 'ok';
  inGame = false;
  unsub: (() => void) | null = null;
  fps = { t: 0, n: 0, checked: false };
  autoQ = loadJSON<{ q: Quality; res: number }>(AUTOQ_KEY, { q: matchMedia('(pointer:coarse)').matches ? 'medium' : 'high', res: 1 });
  appliedQ: Quality | null = null;
  seenQuestIntro = new Set<string>();
  els: Record<string, HTMLElement> = {};
  e2e = new URLSearchParams(location.search).has('e2e');
  // Nachbarn
  visit: { nid: string; pub: PublicCity; city: City } | null = null;
  inbox: InboxMsg[] = [];
  publishedAt = 0;
  pendingNeighbor = new URLSearchParams(location.search).get('nachbar');
  pendingLive = normCode(new URLSearchParams(location.search).get('besuch'));
  live = new LiveUi(this);
  cinema!: Cinema;
  noScenes = new URLSearchParams(location.search).has('noscene');
  sceneQueue: Scene[] = [];
  combo = { n: 0, t: 0 };
  /** Steuerung per Pfeiltasten, Fernbedienung oder Controller: Fadenkreuz in der Bildmitte */
  cursor = false;

  async start(progress: (p: number, msg: string) => void): Promise<void> {
    progress(0.15, 'Die Küste wird geformt …');
    SaveManager.adoptLegacy(localKV);
    if (!this.profile.pid || !this.profile.code) {
      this.profile.pid ??= 'p' + makeCode() + makeCode();
      this.profile.code ??= makeCode();
      this.saveProfile();
    }
    await new Promise((r) => setTimeout(r, 0));
    const preview = this.loadSlot('main') ?? newCityState('Lumenau', 'relaxed', Date.now());
    this.city = new City(preview, () => this.clock());
    this.world = new World(this.canvas, this.city);
    this.cinema = new Cinema({ world: this.world, audio: this.audio, root: this.ui, portrait: (w, f) => this.portrait(w, f), choices: {}, speak: (w, t) => this.speak(w, t), hush: () => window.speechSynthesis?.cancel() });
    progress(0.6, 'Häuser werden gebaut …');
    await new Promise((r) => setTimeout(r, 0));
    this.applySettings();
    this.world.resize();
    this.controls = new Controls(this.canvas, this.world, {
      tap: (x, y) => this.onTap(x, y),
      hover: (x, y) => this.onHover(x, y),
      paints: () => this.tool === 'road',
      paint: (x, y, ph) => this.onPaint(x, y, ph),
    });
    this.controls.enabled = false;
    window.addEventListener('resize', () => this.world.resize());
    window.addEventListener('keydown', (e) => this.onKey(e));
    window.addEventListener('pointerdown', () => this.audio.unlock(), { capture: true });
    window.addEventListener('keydown', () => this.audio.unlock(), { capture: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.saveNow();
      else if (this.inGame) this.tick();
    });
    window.addEventListener('pagehide', () => (this.saveNow(), this.live.room?.close()));
    this.canvas.addEventListener('pointermove', (e) => this.inGame && this.sweep(e.clientX, e.clientY));
    this.canvas.addEventListener('pointerdown', (e) => { this.setCursor(false); if (this.inGame) this.sweep(e.clientX, e.clientY, 60); });
    window.addEventListener('storage', (e) => {
      // Gelöscht (anderer Tab) zählt auch: sonst würde dieser Tab die Stadt beim nächsten Speichern wieder anlegen.
      if (this.inGame && e.key === saveKey(this.slot) && (e.newValue === null || this.saves.storedRev() > this.city.s.rev)) this.conflict();
    });
    window.addEventListener('online', () => this.hud());
    window.addEventListener('offline', () => this.hud());
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.saveNow();
      this.fatal('Die Grafik wurde vom Browser zurückgesetzt. Dein Spielstand ist gespeichert.');
    });
    progress(0.9, 'Spielstand wird geladen …');
    let last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      this.controls.frame(dt);
      this.cinema.frame(dt);
      this.world.frame(this.settings.anim || this.cinema.playing ? dt : 0);
      this.live.frame(dt);
      this.frameExtras(dt);
      this.measureFps(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    setInterval(() => this.tick(), 1000);
    setInterval(() => this.bubble(), 9000);
    (window as unknown as { __rv: unknown }).__rv = {
      app: this,
      get city() {
        return (window as unknown as { __rvApp: App }).__rvApp.city;
      },
      advance: this.e2e ? (sec: number) => ((this.offset += sec * 1000), this.tick()) : undefined,
      stats: () => this.world.stats(),
      /** Nur für Tests: Bildschirmpunkt der Feldmitte und Kamera auf ein Feld richten. */
      screen: (x: number, y: number) => this.world.project(x + 0.5, 0, y + 0.5),
      look: (x: number, y: number) => (this.world.target.set(x, 0, y), this.world.placeCamera()),
      save: () => this.saveNow(),
      /** Nur für Tests: Größe jedes Vorschaubilds (leere Bilder sind sehr klein). */
      thumbSizes: this.e2e ? () => BUILDINGS.map((d) => [d.id, this.world.thumbnail(d).length] as const) : undefined,
      world: this.e2e ? this.world : undefined,
      scenes: this.e2e ? SCENES : undefined,
    };
    (window as unknown as { __rvApp: App }).__rvApp = this;
    progress(1, 'Fertig!');
    this.showMenu();
  }

  clock(): number {
    return Date.now() + this.offset;
  }
  loadSlot(slot: Slot): CityState | null {
    return new SaveManager(localKV, slot).load();
  }

  // ================================================================ Einstellungen
  applySettings(): void {
    const s = this.settings;
    this.audio.vol = { music: s.music, fx: s.fx, amb: s.amb };
    this.audio.muted = s.muted;
    this.audio.apply();
    const q: Quality = s.quality === 'auto' ? this.autoQ.q : s.quality;
    this.world.resScale = s.quality === 'auto' ? this.autoQ.res : new URLSearchParams(location.search).has('fast') ? 0.35 : 1;
    if (q !== this.appliedQ) { this.appliedQ = q; this.world.setQuality(q); }
    this.world.dayNight = s.dayNight;
    this.world.weatherOn = s.weather;
    this.world.setSeason(s.weather ? seasonOf(new Date()) : 'summer');
    saveJSON(SETTINGS_KEY, s);
  }
  measureFps(dt: number): void {
    if (this.fps.checked || this.settings.quality !== 'auto' || !this.inGame) return;
    this.fps.t += dt;
    this.fps.n++;
    if (this.fps.t > 5) {
      const f = this.fps.n / this.fps.t, a = this.autoQ;
      this.fps = { t: 0, n: 0, checked: true };
      if (f >= 28 || (a.q === 'low' && a.res <= 0.6)) return;
      // Stufe für Stufe leichter, bis es flüssig läuft; die gefundene Stufe gilt auch beim nächsten Start.
      if (a.q === 'low') a.res = Math.max(0.6, a.res - 0.2);
      else a.q = a.q === 'high' ? 'medium' : 'low';
      this.fps.checked = false;
      saveJSON(AUTOQ_KEY, a);
      this.appliedQ = null;
      this.applySettings();
      this.toast('Grafik automatisch angepasst, damit es flüssig läuft.');
    }
  }

  // ================================================================ Menü
  showMenu(): void {
    this.leaveGame();
    this.parkCloud();
    this.ui.innerHTML = '';
    const main = this.loadSlot('main');
    const creative = this.loadSlot('creative');
    const ch = main ? this.chapterOf(main) : 0;
    const cont = main
      ? h('button', { class: 'big-btn primary', id: 'btn-continue', 'data-pad-first': true, onclick: () => this.enter(this.loadSlot('main')!, 'main') },
          h('span', { class: 'cr' }, main.crest || '🏙️'),
          h('span', {}, 'Weiterspielen', h('small', {}, `${main.name} · Level ${main.level} · ${ch > 8 ? 'Geschichte abgeschlossen' : `Kapitel ${ch}`}`)))
      : null;
    const cloud = document.getElementById('cloudMount');
    const mb = (id: string, ic: string, label: string, fn: () => void): HTMLElement => h('button', { class: 'mini', id, onclick: () => (this.audio.play('click'), fn()) }, icon(ic), label);
    const card = h('div', { class: 'menu-card' },
      cont,
      h('button', { class: `big-btn ${main ? '' : 'primary'}`, id: 'btn-new', onclick: () => this.newCityDialog() }, icon('home'), h('span', {}, 'Neue Stadt', h('small', {}, main ? 'Beginnt die Geschichte von vorn' : 'Beginne die Geschichte, ganz ohne Konto'))),
      h('button', { class: 'big-btn', id: 'btn-menu-online', onclick: () => (main ? (this.enter(this.loadSlot('main')!, 'main'), void this.neighborsPanel('live')) : this.newCityDialog()) }, h('span', { class: 'cr' }, '🌐'), h('span', {}, 'Online mit Freunden', h('small', {}, 'Besuchen und aushelfen in Echtzeit'))),
      h('button', { class: 'big-btn', id: 'btn-creative', onclick: () => this.enter(creative ?? newCityState('Sandkasten', 'creative', this.clock()), 'creative') }, icon('edit'), h('span', {}, 'Kreativ-Sandkasten', h('small', {}, 'Alles frei, ohne Kosten und Wertung'))),
      h('div', { class: 'minis' }, mb('btn-menu-board', 'trophy', 'Ranglisten', () => this.openBoard()), mb('btn-menu-profile', 'user', 'Profil', () => this.profilePanel()), mb('btn-menu-settings', 'gear', 'Optionen', () => this.settingsPanel()), mb('btn-menu-help', 'help', 'Hilfe', () => this.helpPanel()), mb('btn-menu-full', 'full', 'Vollbild', () => this.toggleFullscreen()), mb('btn-menu-hub', 'game', 'easygames', () => (location.href = '../'))),
      h('details', { class: 'cloud-card' }, h('summary', {}, '☁️ Spielstand mit Google sichern'), h('div', { id: 'menuCloud' })),
    );
    this.ui.append(h('div', { id: 'menu' }, h('div', { class: 'title' }, h('div', { class: 'logo', 'aria-label': 'Lumenau' }, 'Lumenau'), h('div', { class: 'tagline' }, 'Stadt am Licht')), card));
    if (cloud) {
      cloud.classList.remove('hidden');
      document.getElementById('menuCloud')!.append(cloud);
    }
    // Titelbild: langsame Fahrt über die eigene Küste in der Abendsonne
    const l = this.world.anchor('light');
    this.world.mood = 'dusk';
    this.titleCam = { x: l.x, z: l.z, t: 0 };
    this.audio.setTheme('menu');
  }
  titleCam: { x: number; z: number; t: number } | null = null;
  /** Kapitel der Hauptgeschichte (9 = abgeschlossen). */
  chapterOf(s: CityState): number {
    const q = QUESTS.find((x) => x.chapter && !s.quests[x.id]?.claimed);
    return q?.chapter ?? 9;
  }
  saveProfile(): void {
    saveJSON(PROFILE_KEY, this.profile);
  }
  portraits = new Map<string, string>();
  portrait(who: string, face: Face = 'normal'): string {
    const k = who + face;
    let u = this.portraits.get(k);
    if (!u) {
      const look = who === 'du' ? AVATAR_LOOKS[this.profile.look ?? 0]! : who.startsWith('av') ? AVATAR_LOOKS[Number(who.slice(2))]! : CAST[who]!.look;
      u = this.world.portrait(look, face);
      this.portraits.set(k, u);
    }
    return u;
  }
  thumbUrl(id: string): string {
    let u = this.thumbs.get(id);
    if (!u) this.thumbs.set(id, (u = this.world.thumbnail(BUILDING.get(id)!)));
    return u;
  }
  speak(who: string, text: string): void {
    const sy = window.speechSynthesis;
    if (!this.settings.voice || this.settings.muted || !sy) return;
    sy.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    u.pitch = Math.max(0.5, Math.min(1.7, CAST[who]?.pitch ?? 1));
    u.volume = this.settings.fx;
    const v = sy.getVoices().find((x) => x.lang.startsWith('de'));
    if (v) u.voice = v;
    sy.speak(u);
  }
  // ================================================================ Filmszenen
  async playScene(sc: Scene, replay = false): Promise<void> {
    if (this.cinema.playing || !this.inGame) return;
    this.closePanel();
    this.setTool('normal');
    this.controls.enabled = false;
    this.world.clearLoot();
    const s = this.city.s;
    if (!s.scenes.includes(sc.id)) s.scenes.push(sc.id);
    (this.cinema as unknown as { host: { choices: Record<string, string> } }).host.choices = replay ? { ...s.choices } : s.choices;
    if (!replay) this.saveNow();
    const look = CAST.du!.look;
    CAST.du!.look = AVATAR_LOOKS[this.profile.look ?? 0]!;
    try {
      await this.cinema.play(sc);
    } finally {
      CAST.du!.look = look;
      this.controls.enabled = this.inGame;
      this.world.sync();
      this.hud();
    }
    if (!replay) this.saveNow();
    this.nextUp();
  }
  /** Nach Szenen und Fenstern: erst wartende Szenen, dann Tagesbonus, dann die nächste Aufgabe. */
  nextUp(): void {
    if (!this.inGame || this.panel || this.cinema.playing || this.live.visit || this.visit) return;
    const sc = this.sceneQueue.shift();
    if (sc) return void this.playScene(sc);
    if (this.city.bonusReady() && (this.city.s.stats.collectRent ?? 0) > 0 && !this.bonusShown) {
      this.bonusShown = true;
      return dailyPanel(this);
    }
    this.introQuest();
  }
  bonusShown = false;

  lookPicker(): HTMLElement {
    const box = h('div', { class: 'looks' });
    const draw = (): void => {
      box.replaceChildren(...AVATAR_LOOKS.map((_, i) => h('button', { class: i === (this.profile.look ?? 0) ? 'on' : '', 'aria-label': `Figur ${i + 1}`, onclick: () => { this.profile.look = i; this.saveProfile(); this.portraits.clear(); draw(); } }, h('img', { src: this.portrait('av' + i, 'happy'), alt: '' }))));
    };
    draw();
    return box;
  }
  newCityDialog(): void {
    let mode: Mode = 'nostalgic';
    const name = h('input', { type: 'text', id: 'cityname', maxlength: 28, value: 'Lumenau', 'aria-label': 'Stadtname' }) as HTMLInputElement;
    const who = h('input', { type: 'text', id: 'playername', maxlength: 24, value: this.profile.name === 'Bürgermeister:in' ? '' : this.profile.name, placeholder: 'Dein Name', 'aria-label': 'Dein Name' }) as HTMLInputElement;
    const seg = h('div', { class: 'seg' });
    const modes: [Mode, string, string][] = [
      ['nostalgic', '⚡ Nostalgisch', 'Klassischer Energie- und Sammelzyklus: Aktionen kosten Energie, die sich alle 3 Minuten auflädt.'],
      ['relaxed', '🌿 Entspannt', 'Keine Energie, alle Wartezeiten halbiert.'],
    ];
    const info = h('p', { class: 'meta' });
    const draw = () => {
      seg.innerHTML = '';
      for (const [m, label, txt] of modes) {
        seg.append(h('button', { class: m === mode ? 'on' : '', onclick: () => ((mode = m), draw()) }, label));
        if (m === mode) info.textContent = txt;
      }
    };
    draw();
    this.openPanel('Neue Stadt gründen', h('div', {},
      h('p', {}, h('b', {}, 'Wer bist du?')), this.lookPicker(), who,
      h('p', {}, h('b', {}, 'Wie heißt deine Stadt?')), name,
      h('p', {}, h('b', {}, 'Spielweise')), seg, info,
      this.loadSlot('main') ? h('p', { style: 'color:#a12b22' }, '⚠️ Deine bisherige Stadt wird ersetzt. Die vorige Fassung bleibt als Sicherung im Browser.') : null,
      h('div', { class: 'btns' },
        h('button', { class: 'btn good', id: 'btn-found', onclick: () => {
          const s = newCityState(name.value, mode, this.clock());
          const sm = new SaveManager(localKV, 'main');
          sm.load();
          sm.force(s, this.clock());
          this.profile.name = who.value.trim().slice(0, 24) || this.profile.name;
          this.saveProfile();
          this.portraits.clear();
          this.closePanel();
          this.enter(s, 'main', true);
        } }, 'Ankommen'),
        h('button', { class: 'btn alt', onclick: () => this.closePanel() }, 'Abbrechen'),
      )));
  }

  // ================================================================ Spiel betreten/verlassen
  enter(state: CityState, slot: Slot, fresh = false): void {
    this.titleCam = null;
    this.world.cine = null;
    this.world.mood = null;
    this.closePanel();
    this.slot = slot;
    this.saves = new SaveManager(localKV, slot);
    this.saves.load();
    this.city = new City(state, () => this.clock());
    this.unsub = this.city.on((e) => this.onEvent(e));
    this.world.setCity(this.city);
    this.world.setZoom(1);
    this.inGame = true;
    this.controls.enabled = true;
    this.buildHud();
    this.city.update();
    this.world.sync();
    this.hud();
    this.saveNow();
    // Übernommene Städte: Szenen früherer Kapitel gelten als gesehen und stehen im Kino bereit
    const s = this.city.s;
    if (!fresh && !s.scenes.length && s.quests.m01?.claimed) s.scenes = SCENES.filter((x) => x.after === 'start' || s.quests[x.after]?.claimed).map((x) => x.id);
    this.sceneQueue = [];
    if (slot === 'main' && !this.noScenes) for (const x of SCENES) if (!s.scenes.includes(x.id) && (x.after === 'start' ? !s.quests.m01?.claimed : s.quests[x.after]?.claimed)) this.sceneQueue.push(x);
    this.nextUp();
    if (slot === 'main') void this.socialStart();
    if (this.pendingLive) {
      const c = this.pendingLive;
      this.pendingLive = '';
      this.sceneQueue = [];
      if (slot === 'main') this.live.join(c);
    } else if (slot === 'main' && this.settings.autoOnline && !this.e2e) this.live.open();
  }
  leaveGame(): void {
    if (!this.inGame) return;
    if (this.cinema.playing) this.cinema.skip();
    this.live.leave();
    if (this.visit) this.closeVisit();
    this.world.clearLoot();
    this.saveNow();
    this.setTool('normal');
    this.unsub?.();
    this.inGame = false;
    this.controls.enabled = false;
    this.closePanel();
  }

  // ================================================================ HUD
  buildHud(): void {
    this.parkCloud();
    this.ui.innerHTML = '';
    const tb = (id: string, ic: string, label: string, fn: () => void) =>
      (this.els[id] = h('button', { class: 'tb', id: `tb-${id}`, onclick: () => (this.audio.play('click'), fn()), 'aria-label': label }, icon(ic), label));
    const pill = (id: string, cls: string, title: string, fn: () => void): HTMLElement => (this.els[id] = h('button', { class: `pill ${cls}`, id: `hud-${id}`, title, 'aria-label': title, onclick: fn }));
    const hud = h('div', { id: 'hud' },
      (this.els.city = h('button', { class: 'badge-city', 'aria-label': 'Profil', onclick: () => this.profilePanel() })),
      h('div', { class: 'pills' },
        pill('coins', 'coin', 'Münzen', () => this.sellPanel()),
        pill('energy', 'energy', 'Energie', () => this.toast(this.city.nextEnergyIn() ? `⚡ Nächster Energiepunkt in ${fmtTime(this.city.nextEnergyIn())}.` : '⚡ Deine Energie ist voll.')),
        pill('pop', 'pop', 'Einwohner', () => this.buildMenu('community')),
        pill('goods', 'goods', 'Lager', () => this.storagePanel())),
      (this.els.sync = h('button', { class: 'syncdot', 'aria-label': 'Speichern', onclick: () => (this.syncState === 'conflict' ? this.conflict() : this.saveNow(true)) })),
    );
    const bar = h('nav', { id: 'bar', 'aria-label': 'Spielmenü' },
      tb('build', 'build', 'Bauen', () => this.buildMenu()),
      tb('road', 'road', 'Straße', () => this.setTool(this.tool === 'road' ? 'normal' : 'road')),
      tb('board', 'board', 'Aufträge', () => boardPanel(this)),
      tb('friends', 'friends', 'Freunde', () => void this.neighborsPanel('live')),
      tb('edit', 'edit', 'Umbauen', () => this.els.tools!.classList.toggle('open')),
      tb('menu', 'menu', 'Mehr', () => this.commandMenu()),
    );
    const tools = (this.els.tools = h('div', { id: 'tools', 'aria-label': 'Werkzeuge' },
      ...([['normal', 'tap', 'Spielen'], ['move', 'move', 'Versetzen'], ['rotate', 'rotate', 'Drehen'], ['demolish', 'demolish', 'Abriss'], ['info', 'info', 'Info']] as [Tool, string, string][]).map(([t, e, l]) =>
        (this.els['tool-' + t] = h('button', { class: 'tb', id: `tool-${t}`, onclick: () => (this.setTool(t), t === 'normal' && this.els.tools!.classList.remove('open')), 'aria-label': l }, icon(e), l))),
    ));
    this.els.placebar = h('div', { id: 'placebar', class: 'hidden' });
    this.els.story = h('button', { id: 'story', 'aria-label': 'Aufgabe', onclick: () => this.storyTap() });
    this.els.questfab = h('div', { id: 'questfab' });
    this.els.toast = h('div', { id: 'toast', 'aria-live': 'polite' });
    this.els.combo = h('div', { id: 'combo', class: 'off' });
    this.els.reticle = h('div', { id: 'reticle', class: 'hidden' }, h('small', {}));
    this.els.collect = h('button', { id: 'collectall', class: 'hidden', 'aria-label': 'Alles einsammeln', title: 'Alles Fertige auf einmal einsammeln', onclick: () => this.collectAll() });
    this.ui.append(hud, this.els.story, this.els.questfab, this.els.collect, tools, bar, this.els.placebar, this.els.combo, this.els.reticle, this.els.toast);
    this.setTool('normal');
  }
  /** Ein Befehlsmenü für alle Geräte: Tippen, Klicken, Fernbedienung und Controller nutzen dieselben Knöpfe. */
  commandMenu(): void {
    const c = this.city;
    const it = (id: string, ic: string, label: string, fn: () => void, n = 0): HTMLElement => h('button', { class: 'cmd', id: `cmd-${id}`, onclick: () => (this.audio.play('click'), fn()) }, icon(ic), label, n ? h('span', { class: 'badge' }, n) : null);
    const claim = this.claimable();
    this.openPanel(c.s.name, h('div', { class: 'cmds' },
      it('quests', 'quests', 'Aufgaben', () => this.questPanel(), claim),
      it('light', 'light', 'Leuchtturm', () => lightPanel(this), c.lightOpen() ? 1 : 0),
      it('album', 'album', 'Sammelalbum', () => albumPanel(this)),
      it('shops', 'shops', 'Geschäfte', () => this.shopsPanel()),
      it('storage', 'storage', 'Lager & Markt', () => this.storagePanel()),
      it('transport', 'transport', 'Transport', () => this.transportPanel()),
      it('expand', 'expand', 'Land kaufen', () => (this.closePanel(), this.setTool('expand'))),
      it('branch', 'branch', 'Filialen', () => franchisePanel(this), c.franchisePending() ? 1 : 0),
      it('daily', 'gift', 'Tagesbonus', () => dailyPanel(this), c.bonusReady() ? 1 : 0),
      it('build', 'build', 'Bauen', () => this.buildMenu()),
      it('road', 'road', 'Straße', () => (this.closePanel(), this.setTool('road'))),
      it('board', 'board', 'Aufträge', () => boardPanel(this)),
      it('friends', 'friends', 'Freunde', () => void this.neighborsPanel('live')),
      it('move', 'move', 'Versetzen', () => (this.closePanel(), this.setTool('move'))),
      it('demolish', 'demolish', 'Abreißen', () => (this.closePanel(), this.setTool('demolish'))),
      it('cinema', 'film', 'Kino', () => cinemaPanel(this)),
      it('rank', 'trophy', 'Ranglisten', () => this.openBoard()),
      it('profile', 'user', 'Profil', () => this.profilePanel()),
      it('settings', 'gear', 'Optionen', () => this.settingsPanel()),
      it('help', 'help', 'Hilfe', () => this.helpPanel()),
      it('home', 'home', 'Hauptmenü', () => (this.closePanel(), this.showMenu())),
    ), true, true);
  }
  claimable(): number {
    const s = this.city.s;
    return this.city.activeQuests().filter((q) => s.quests[q.id]?.done).length + [...(s.daily?.tasks ?? []), ...(s.weekly?.tasks ?? [])].filter((t) => t.c >= t.n && !t.claimed).length;
  }
  mainQuest(): QuestDef | undefined {
    return this.city.activeQuests().find((q) => q.chapter);
  }
  storyTap(): void {
    const q = this.mainQuest();
    this.audio.play('click');
    if (q) this.questDetail(q);
    else this.questPanel();
  }

  hud(): void {
    if (!this.inGame || !this.els.city) return;
    const c = this.city;
    const s = c.s;
    const need = xpToNext(s.level);
    const pct = Math.min(100, (s.xp / need) * 100);
    this.els.city.replaceChildren(h('span', { class: 'ring', style: `--p:${pct}` }, h('b', {}, s.level)), h('span', { class: 'nm' }, h('b', {}, s.name), h('small', {}, c.creative ? 'Kreativ' : `${num(s.xp)}/${num(need)} EP`)));
    const set = (id: string, a: string, b = ''): void => void this.els[id]!.replaceChildren(h('i', {}), h('b', {}, a), b ? h('small', {}, b) : '');
    set('coins', c.creative ? '∞' : num(s.coins));
    set('pop', num(c.population()), `/${num(c.popCap())}`);
    if (c.energyOn) {
      c.regen();
      set('energy', `${s.energy}`, `/${maxEnergy(s.level)}`);
    }
    this.els.energy!.classList.toggle('hidden', !c.energyOn);
    set('goods', `${c.storageUsed()}`, `/${c.storageCap()}`);
    this.els.goods!.classList.toggle('warn', c.storageUsed() >= c.storageCap() * 0.92);
    const off = !navigator.onLine;
    const st = this.syncState;
    this.els.sync!.className = `syncdot ${st} ${off ? 'offline' : ''}`;
    this.els.sync!.title = st === 'conflict' ? 'Konflikt: antippen' : st === 'error' ? 'Speicherfehler' : st === 'saving' ? 'Speichert …' : off ? 'Offline · auf dem Gerät gespeichert' : 'Gespeichert';
    // Hauptgeschichte als Karte, weitere Aufgaben als Porträts
    const qs = c.activeQuests();
    const mq = this.mainQuest();
    const story = this.els.story!;
    story.classList.toggle('hidden', c.creative || !mq);
    if (mq) {
      const done = !!s.quests[mq.id]?.done;
      const v = mq.goals.map((_, i) => c.goalValue(mq, i));
      const f = v.reduce((a, x) => a + x.have / x.need, 0) / v.length;
      story.className = done ? 'done' : '';
      story.replaceChildren(h('img', { src: this.portrait(mq.giver, done ? 'happy' : 'normal'), alt: '' }), h('span', {}, h('small', {}, `Kapitel ${mq.chapter} · ${CHAPTERS[(mq.chapter ?? 1) - 1]}`), h('b', {}, mq.title), done ? h('em', {}, 'Belohnung abholen!') : h('i', { class: 'pb' }, h('u', { style: `width:${f * 100}%` }))));
    }
    const fab = this.els.questfab!;
    const rank = (q: QuestDef): number => (s.quests[q.id]?.done ? 0 : q.season ? 1 : 2);
    const side = qs.filter((q) => q !== mq).sort((a, b) => rank(a) - rank(b)).slice(0, innerHeight < 480 ? 2 : 3);
    fab.replaceChildren(...side.map((q) => {
      const done = s.quests[q.id]?.done;
      return h('button', { class: `qf ${done ? 'done' : ''} ${q.season ? 'ev' : ''}`, title: q.title, 'aria-label': q.title, onclick: () => this.questDetail(q) }, h('img', { src: this.portrait(q.giver, done ? 'happy' : 'normal'), alt: '' }));
    }));
    const nReady = this.visit || this.live.visit ? 0 : c.collectable().length;
    this.els.collect!.classList.toggle('hidden', nReady < 2 || this.tool !== 'normal');
    this.els.collect!.replaceChildren(icon('storage'), h('span', {}, 'Alles einsammeln'), h('b', {}, nReady));
    this.badge('menu', this.claimable() + (c.bonusReady() && (s.stats.collectRent ?? 0) > 0 ? 1 : 0) + (c.franchisePending() ? 1 : 0));
    this.badge('board', s.board.filter((_, i) => c.orderReady(i)).length);
    this.badge('friends', this.inbox.length);
    for (const id of ['build', 'road']) this.els[id]?.classList.remove('pulse');
    if (s.tutorial === 'on' && mq?.hint && !s.quests[mq.id]?.done && this.els[mq.hint]) this.els[mq.hint]!.classList.add('pulse');
    this.panelRefresh?.();
  }
  /** Alles Fertige auf einmal einsammeln (gleiche Regeln wie einzelnes Antippen). */
  bulk = false;
  collectAll(): void {
    if (!this.inGame || this.visit || this.live.visit) return;
    const spots = this.city.collectable().slice(0, 24).map((b) => ({ uid: b.uid, cat: this.city.def(b).cat }));
    this.bulk = true;
    let r: { n: number; msg?: string };
    try {
      r = this.city.collectAll();
    } finally {
      this.bulk = false;
    }
    if (r.n) {
      for (const s of spots) { const p = this.world.buildingTop(s.uid); if (p) this.world.loot(p, s.cat === 'farm' || s.cat === 'production' ? 'good' : 'coin', 1, (x, y) => this.grabbed(s.cat === 'farm' || s.cat === 'production' ? 'good' : 'coin', x, y)); }
      if (r.msg) this.toast(r.msg);
    } else this.fail(r.msg ?? 'Gerade ist nichts fertig.');
    this.world.sync();
    this.hud();
    this.scheduleSave();
  }
  badge(id: string, n: number): void {
    const el = this.els[id];
    if (!el) return;
    el.querySelector('.badge')?.remove();
    if (n > 0) el.append(h('span', { class: 'badge' }, n));
  }

  tick(): void {
    if (!this.inGame) return;
    this.city.update();
    if (this.live.visit) this.live.visit.update();
    if (!this.cinema.playing) this.audio.setTheme(document.getElementById('huntbar') ? 'finale' : this.world.u.uNight.value > 0.5 ? 'night' : 'day');
    if (!this.cinema.playing) this.world.sync();
    this.hud();
  }
  // ================================================================ Beute, Schwung, Fadenkreuz
  sweep(x: number, y: number, r = 46): void {
    if (this.live.visit || this.visit || this.cinema.playing) return;
    this.world.sweepLoot(x, y, r);
  }
  /** Ein Fundstück am Boden wurde aufgesammelt: fliegt zur Anzeige und füllt den Lichtrausch. */
  grabbed(kind: 'coin' | 'xp' | 'good' | 'piece', x: number, y: number): void {
    if (!this.inGame || this.cinema.playing) return;
    const to = this.els[{ coin: 'coins', xp: 'city', good: 'goods', piece: 'menu' }[kind]]?.getBoundingClientRect();
    if (to && this.settings.anim) {
      const el = h('i', { class: `fly ${kind}`, style: `left:${x}px;top:${y}px` });
      document.body.append(el);
      const a = el.animate?.([{ transform: 'translate(-50%,-50%) scale(1.1)' }, { transform: `translate(calc(-50% + ${(to.left + to.width * 0.3 - x) * 0.4}px), calc(-50% + ${(to.top + to.height / 2 - y) * 0.6 - 60}px)) scale(1.2)`, offset: 0.45 }, { transform: `translate(calc(-50% + ${to.left + 18 - x}px), calc(-50% + ${to.top + to.height / 2 - y}px)) scale(.5)` }], { duration: 620, easing: 'cubic-bezier(.5,0,.7,1)' });
      if (a) a.onfinish = () => { el.remove(); };
      else el.remove();
    }
    this.combo.n++;
    this.combo.t = 4;
    this.audio.play('coin', Math.min(14, this.combo.n));
    const step = [10, 25, 50, 90].find((n) => n >= this.combo.n) ?? 90;
    const el = this.els.combo!;
    el.className = '';
    el.replaceChildren(h('b', {}, `Lichtrausch ×${this.combo.n}`), h('i', {}, h('u', { style: `width:${Math.min(100, (this.combo.n / step) * 100)}%` })));
    this.city.comboReward(this.combo.n);
  }
  frameExtras(dt: number): void {
    if (this.titleCam) {
      const t = this.titleCam, a = -0.5 + Math.sin((t.t += dt) * 0.05) * 0.55, V = this.world.target.constructor as new (x: number, y: number, z: number) => typeof this.world.target;
      const p = innerWidth < innerHeight;
      this.world.cine = { pos: new V(t.x + Math.cos(a) * 17, 2.6 + Math.sin(t.t * 0.11) * 0.5, t.z + Math.sin(a) * 17 + 4), look: new V(t.x + (p ? 0 : 4), p ? 1.2 : 2.9, t.z + (p ? 0 : -3)), fov: p ? 46 : 32 };
    }
    if (!this.inGame) return;
    if (this.combo.t > 0 && (this.combo.t -= dt) <= 0) { this.combo.n = 0; this.els.combo?.classList.add('off'); }
    if (this.cursor && !this.panel && !this.cinema.playing) {
      const x = innerWidth / 2, y = innerHeight / 2;
      this.world.sweepLoot(x, y, 90);
      if (this.live.placing) this.live.hover(x, y);
      else if (this.roadStroke) this.onPaint(x, y, 'move');
      else this.onHover(x, y);
    }
  }
  setCursor(on: boolean): void {
    if (on === this.cursor) return;
    this.cursor = on;
    this.els.reticle?.classList.toggle('hidden', !on);
  }

  // ================================================================ Ereignisse → Rückmeldung
  onEvent(e: GameEvent): void {
    const sfx: Record<string, Sfx> = { harvested: 'harvest', planted: 'plant', supplied: 'deliver', delivery: 'deliver', road: 'road', placed: 'build', delivered: 'deliver', upgraded: 'build', expanded: 'level', started: 'click', orderStarted: 'deliver', bought: 'coin' };
    if (sfx[e.type] && !this.bulk) this.audio.play(sfx[e.type]!);
    switch (e.type) {
      case 'reward':
        if ((e.coins || e.xp) && !this.bulk) {
          const p = e.uid !== undefined ? this.world.buildingTop(e.uid) : null;
          if (p) {
            if (e.coins) this.world.loot(p, 'coin', Math.min(6, 1 + Math.floor(e.coins / 60)), (x, y) => this.grabbed('coin', x, y));
            if (e.xp) this.world.loot(p, 'xp', Math.min(2, 1 + Math.floor(e.xp / 20)), (x, y) => this.grabbed('xp', x, y));
          } else this.audio.play('coin');
          this.floatAt(e.uid, h('span', {}, e.coins ? coins(`+${num(e.coins)}`) : null, e.xp ? h('span', { class: 'xp' }, `+${e.xp}`) : null));
        }
        break;
      case 'harvested':
      case 'produced':
        if (this.bulk) break;
        { const p = e.uid !== undefined ? this.world.buildingTop(e.uid) : null; if (p) this.world.loot(p, 'good', Math.min(4, e.n ?? 1), (x, y) => this.grabbed('good', x, y)); }
        this.floatAt(e.uid, `+${e.n} ${ITEM.get(e.id ?? '')?.icon ?? ''}`, 300);
        if (e.type === 'produced') this.audio.play('harvest');
        break;
      case 'finished': {
        const d = BUILDING.get(e.id ?? '');
        if (d?.cat === 'residential' && e.uid) {
          this.world.moveIn(e.uid, e.n ?? 3);
          this.floatAt(e.uid, `+${e.n} Einwohner ziehen ein`, 300);
        }
        if (d && d.cat !== 'decoration') {
          this.audio.play('build');
          const p = e.uid !== undefined ? this.world.buildingTop(e.uid) : null;
          if (p) this.world.burst(p, ['#ffd76a', '#ffffff', '#8fe0ff'], 60, 2.6, 9, 1.8, 1.3);
        }
        break;
      }
      case 'piece': {
        const i = pieceInfo(e.id ?? '');
        if (!i) break;
        const p = e.uid !== undefined ? this.world.buildingTop(e.uid) : null;
        if (p) this.world.loot(p, 'piece', 1, (x, y) => this.grabbed('piece', x, y));
        this.toast(`${i.icon} Fundstück: ${i.name} (${i.col.name})`, 'good');
        if (this.city.setReady(i.col.id)) this.toast(`📔 Sammlung „${i.col.name}“ ist komplett!`, 'good');
        break;
      }
      case 'mastery': {
        const c = ITEM.get(e.id ?? '');
        this.confetti(70);
        this.toast(`${c?.icon} ${c?.name}: Meisterstern ${e.n}/${MASTERY.length}! Ertrag +1.`, 'good');
        break;
      }
      case 'combo':
        this.audio.play('combo', (e.n ?? 10) / 10);
        this.floatAt(undefined, h('span', { class: 'bigfloat' }, 'Lichtrausch! ', coins(`+${num(e.coins ?? 0)}`)));
        break;
      case 'hearts':
        this.toast(`❤️ Dein Ruf steigt: Stufe ${e.n}!`, 'good');
        this.confetti(80);
        break;
      case 'moment':
        this.audio.play('pop');
        this.toast('❗ In der Stadt passiert gerade etwas!');
        break;
      case 'light':
        this.confetti(120);
        break;
      case 'levelup':
        this.audio.play('level');
        this.confetti();
        this.levelUp(e.n ?? 1, e.coins ?? 0);
        break;
      case 'questDone': {
        const q = QUEST.get(e.id ?? '');
        if (q) {
          this.audio.play('quest');
          this.toast(`📜 Erfüllt: ${q.title} – Belohnung abholen!`, 'good');
        }
        break;
      }
      case 'questClaimed':
        {
          const sc = sceneAfter(e.id ?? '');
          if (sc && !this.noScenes && !this.city.s.scenes.includes(sc.id)) this.sceneQueue.push(sc);
          setTimeout(() => this.nextUp(), 500);
        }
        break;
      case 'achievement': {
        const a = ACHIEVEMENTS.find((x) => x.id === e.id);
        if (a) {
          this.toast(`${a.icon} Erfolg: ${a.name}`, 'good');
          this.confetti(60);
        }
        break;
      }
      case 'expanded':
        this.toast('🗺️ Neues Gebiet erschlossen!', 'good');
        break;
      case 'gift':
        this.audio.play('deliver');
        this.floatAt(undefined, `+${e.n} ${ITEM.get(e.id ?? '')?.icon ?? '🎁'}`);
        break;
      case 'unlocked': {
        const d = BUILDING.get(e.id ?? '');
        if (d) {
          this.toast(`🎁 Neue Event-Deko freigeschaltet: ${d.name} (Bauen → Deko)`, 'good');
          this.confetti(90);
        }
        break;
      }
    }
    if (this.bulk) return; // Sammelaktion aktualisiert einmal am Ende
    this.world.sync();
    this.hud();
    this.scheduleSave();
  }

  floatXY(x: number, y: number, text: string | HTMLElement): void {
    const el = h('div', { class: 'float', style: `left:${x}px;top:${y}px` }, text);
    document.body.append(el);
    setTimeout(() => el.remove(), 1500);
  }
  floatAt(uid: number | undefined, text: string | HTMLElement, delay = 0): void {
    if (this.bulk || this.cinema.playing) return;
    const p = uid !== undefined ? this.world.buildingTop(uid) : null;
    const pos = p ? this.world.project(p.x, p.y + 0.6, p.z) : { x: innerWidth / 2, y: innerHeight / 2 };
    setTimeout(() => this.floatXY(pos.x, pos.y, text), delay);
  }
  toast(msg: string, kind: '' | 'good' | 'bad' = ''): void {
    const host = this.els.toast;
    if (!host) return;
    const el = h('div', { class: `toast ${kind}` }, msg);
    host.append(el);
    while (host.children.length > 3) host.firstElementChild?.remove();
    setTimeout(() => el.remove(), kind === 'bad' ? 2600 : 3200);
  }
  fail(msg?: string): void {
    this.audio.play('error');
    this.toast(msg ?? 'Das geht gerade nicht.', 'bad');
  }
  bubble(): void {
    if (this.ui.querySelector('.panel')) return;
    if (!this.inGame || this.visit || this.live.visit || this.cinema.playing || !this.settings.bubbles || this.panel || document.hidden) return;
    const homes = this.city.s.buildings.filter((b) => b.state === 'done' && ['residential', 'business'].includes(BUILDING.get(b.def)!.cat));
    if (!homes.length) return;
    const b = homes[Math.floor(Math.random() * homes.length)]!;
    const p = this.world.buildingTop(b.uid);
    if (!p) return;
    const pos = this.world.project(p.x, p.y + 0.9, p.z);
    if (pos.x < 0 || pos.y < 60 || pos.x > innerWidth || pos.y > innerHeight - 80) return;
    const t = BUBBLES[Math.floor(Math.random() * BUBBLES.length)]!.replace('{c}', this.city.s.name);
    const el = h('div', { class: 'bubble', style: `left:${pos.x}px;top:${pos.y}px` }, t);
    this.ui.append(el);
    setTimeout(() => el.remove(), 3600);
  }

  // ================================================================ Speichern
  scheduleSave(): void {
    if (!this.inGame) return;
    this.syncState = this.syncState === 'conflict' ? 'conflict' : 'saving';
    clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => this.saveNow(), 1200);
  }
  saveNow(manual = false): void {
    if (!this.inGame || !this.saves || this.syncState === 'conflict') return;
    clearTimeout(this.saveTimer);
    const r = this.saves.save(this.city.s, this.clock());
    if (r.ok) {
      this.syncState = 'ok';
      this.recordBest();
      if (manual) this.toast('💾 Gespeichert.');
    } else if (r.msg === 'conflict') this.conflict();
    else {
      this.syncState = 'error';
      this.toast('Speichern fehlgeschlagen: ' + r.msg, 'bad');
    }
    this.hud();
  }
  /** Nur die Hauptstadt zählt (nicht der Kreativ-Sandkasten); Bestwerte sinken nie. */
  recordBest(): void {
    if (this.slot !== 'main' || this.city.creative) return;
    const old = loadJSON<{ level?: number; pop?: number }>(BOARD_KEY, {});
    const level = Math.max(old.level ?? 0, this.city.s.level);
    const pop = Math.max(old.pop ?? 0, this.city.population());
    if (level !== old.level || pop !== old.pop) saveJSON(BOARD_KEY, { level, pop });
  }
  /** Zentrale easygames-Ranglisten-Seite eingebettet, Lumenau vorgewählt (funktioniert auch in den Apps, gleicher Ordner-Aufbau). */
  openBoard(): void {
    const frame = h('iframe', { src: '../ranglisten.html?embed=1&game=lumenau', title: 'Ranglisten', class: 'board-frame', loading: 'lazy' });
    this.openPanel('Ranglisten', frame, true, true);
  }
  conflict(): void {
    this.syncState = 'conflict';
    this.hud();
    const stored = parse(localStorage.getItem(saveKey(this.slot)));
    this.openPanel(stored ? 'Neuerer Spielstand gefunden' : 'Spielstand wurde gelöscht', h('div', {},
      h('p', {}, stored
        ? 'Deine Stadt wurde inzwischen in einem anderen Tab oder auf einem anderen Gerät weitergespielt. Damit nichts verloren geht, wurde hier nicht überschrieben.'
        : 'Diese Stadt wurde in einem anderen Tab gelöscht. Dieser Tab speichert sie nicht wieder, außer du willst es.'),
      stored ? h('div', { class: 'kv' },
        h('span', {}, 'Gespeicherter Stand'), h('span', {}, `Level ${stored.level} · ${num(stored.coins)} 💰 · ${new Date(stored.savedAt).toLocaleString('de-DE')}`),
        h('span', {}, 'Dieser Tab'), h('span', {}, `Level ${this.city.s.level} · ${num(this.city.s.coins)} 💰`)) : null,
      h('div', { class: 'btns' },
        stored ? h('button', { class: 'btn good', onclick: () => {
          const s = this.saves.adopt();
          this.syncState = 'ok';
          this.closePanel();
          if (s) this.enter(s, this.slot);
        } }, 'Neueren Stand laden') : h('button', { class: 'btn good', id: 'btn-conflict-menu', onclick: () => {
          this.closePanel();
          this.showMenu(); // syncState bleibt bis hier 'conflict', damit beim Verlassen nicht gespeichert wird
          this.syncState = 'ok';
        } }, 'Zum Menü'),
        h('button', { class: 'btn alt', onclick: () => {
          this.syncState = 'ok';
          this.saves.force(this.city.s, this.clock());
          this.closePanel();
          this.toast('Dieser Stand wurde gespeichert.');
          this.hud();
        } }, 'Diesen Stand behalten'),
      )), false);
  }

  // ================================================================ Werkzeuge
  zoomBefore = 0;
  setTool(t: Tool): void {
    if (this.tool === 'expand') { this.world.showSectors(false); if (t !== 'expand' && this.zoomBefore) { this.world.zoom = this.zoomBefore; this.zoomBefore = 0; } }
    this.tool = t;
    if (t !== 'build' && t !== 'move') {
      this.placing = null;
      this.world.showGhost(null);
    }
    this.world.showTile(0, 0, null);
    for (const k of ['normal', 'move', 'rotate', 'demolish', 'info']) this.els['tool-' + k]?.classList.toggle('on', k === t || (k === 'normal' && ['build', 'road', 'expand'].includes(t)));
    this.els.road?.classList.toggle('on', t === 'road');
    this.els.expand?.classList.toggle('on', t === 'expand');
    this.els.build?.classList.toggle('on', t === 'build');
    if (t === 'expand') {
      this.world.showSectors(true);
      // Herauszoomen, damit die kaufbaren Gebiete rund um die Stadt zu sehen sind
      const z = innerWidth < innerHeight ? 0.5 : 0.62;
      if (this.world.zoom > z) { this.zoomBefore ||= this.world.zoom; this.world.zoom = z; }
    }
    this.placebar();
  }

  placebar(msg?: string, ok?: boolean): void {
    const pb = this.els.placebar;
    if (!pb) return;
    pb.innerHTML = '';
    const t = this.tool;
    const label: Partial<Record<Tool, string>> = {
      road: `🛣️ Ziehen oder tippen = Straße bauen (${ROAD_COST} 💰/Feld)`,
      move: this.placing ? 'Neuen Platz antippen' : '↔️ Tippe ein Gebäude zum Versetzen an',
      rotate: '🔄 Tippe ein Gebäude zum Drehen an',
      demolish: '💥 Tippe ein Gebäude oder eine Straße zum Abreißen an',
      info: 'ℹ️ Tippe ein Gebäude für Details an',
      expand: (() => { const c = sectorCost(this.city.s.sectors.length), k = this.city; return k.creative || (k.population() >= c.pop && k.s.coins >= c.coins) ? '🗺️ Tippe ein gelbes Gebiet zum Erschließen an' : `🗺️ Neues Land braucht ${num(c.pop)} Einwohner und ${num(c.coins)} Münzen`; })(),
    };
    if (t === 'normal') return pb.classList.add('hidden');
    pb.classList.remove('hidden');
    if ((t === 'build' || t === 'move') && this.placing) {
      const d = BUILDING.get(this.placing.def)!;
      const chk = this.placing.set ? this.checkPlacing() : { ok: false, msg: 'Platz auf der Karte antippen' };
      pb.append(
        h('span', { class: 'msg' }, `${defIcon(d)} ${d.name}${this.placing.moveUid ? '' : ` · ${num(d.cost)} 💰`}`, h('br'), h('small', {}, msg ?? chk.msg ?? 'Passt! ✓ zum Bauen')),
        h('button', { onclick: () => this.rotatePlacing(), 'aria-label': 'Drehen', title: 'Drehen (R)' }, '⟳'),
        h('button', { class: 'ok', id: 'place-ok', disabled: !chk.ok || ok === false, onclick: () => this.confirmPlace(), 'aria-label': 'Bauen' }, '✓'),
        h('button', { class: 'no', onclick: () => this.setTool('normal'), 'aria-label': 'Abbrechen' }, '✕'),
      );
      return;
    }
    pb.append(h('span', { class: 'msg' }, msg ?? label[t] ?? ''));
    if (t === 'road' && this.lastStroke.length)
      pb.append(h('button', { onclick: () => this.undoRoad(), id: 'road-undo' }, '↶ Rückgängig'));
    pb.append(h('button', { class: 'no', onclick: () => this.setTool('normal') }, '✕'));
  }

  checkPlacing(): { ok: boolean; msg?: string } {
    const p = this.placing!;
    return this.city.canPlace(p.def, p.x, p.y, p.rot, p.moveUid, !!p.moveUid);
  }
  rotatePlacing(): void {
    if (!this.placing) return;
    this.placing.rot = ((this.placing.rot + 1) % 4) as Rot;
    this.refreshGhost();
  }
  refreshGhost(): void {
    const p = this.placing;
    if (!p) return;
    const chk = this.checkPlacing();
    this.world.showGhost(p.set ? p.def : null, p.x, p.y, p.rot, chk.ok);
    this.placebar();
  }
  startPlacing(defId: string, moveUid?: number): void {
    const b = moveUid ? this.city.get(moveUid) : undefined;
    this.closePanel();
    this.tool = moveUid ? 'move' : 'build';
    const t = this.world.target;
    const d = BUILDING.get(defId)!;
    this.placing = { def: defId, x: b?.x ?? Math.floor(t.x - d.w / 2), y: b?.y ?? Math.floor(t.z - d.h / 2), rot: b?.rot ?? 0, moveUid, set: !!b || !matchMedia('(pointer:fine)').matches };
    if (this.placing.set && !b) this.placing.set = true;
    this.setToolButtons();
    this.refreshGhost();
  }
  setToolButtons(): void {
    for (const k of ['normal', 'move', 'rotate', 'demolish', 'info']) this.els['tool-' + k]?.classList.toggle('on', k === this.tool);
    this.els.build?.classList.toggle('on', this.tool === 'build');
  }
  confirmPlace(): void {
    const p = this.placing;
    if (!p) return;
    if (p.moveUid) {
      const r = this.city.move(p.moveUid, p.x, p.y, p.rot);
      if (!r.ok) return this.fail(r.msg);
      this.audio.play('build');
      this.setTool('normal');
      return;
    }
    const r = this.city.place(p.def, p.x, p.y, p.rot);
    if (!r.ok) return this.fail(r.msg);
    const d = BUILDING.get(p.def)!;
    if (d.materials && this.city.get(r.uid!)?.state === 'site') this.toast(`🧱 Fundament gelegt – liefere jetzt Material an die Baustelle.`);
    // Kleine, häufige Objekte bleiben im Baumodus
    if (['decoration', 'farm'].includes(d.cat) && this.city.canPlace(p.def, p.x, p.y, p.rot).msg !== undefined) {
      this.refreshGhost();
      return;
    }
    this.setTool('normal');
  }

  tileAt(cx: number, cy: number): ReturnType<World['pick']> {
    // Beim Bauen und Straßenziehen zählt das Feld unter dem Zeiger, nicht das Gebäude davor
    return this.world.pick(cx, cy, ['build', 'road', 'expand'].includes(this.tool) || (this.tool === 'move' && !!this.placing));
  }

  onHover(cx: number, cy: number): void {
    if (!this.inGame || this.cinema.playing) return;
    if (this.live.placing) return this.live.hover(cx, cy);
    if (!this.placing && this.tool !== 'road') return;
    const t = this.tileAt(cx, cy);
    if (!t) return;
    if ((this.tool === 'build' || (this.tool === 'move' && this.placing)) && this.placing) {
      const d = BUILDING.get(this.placing.def)!;
      const { w, h: hh } = footprint(d, this.placing.rot);
      const nx = t.x - Math.floor((w - 1) / 2);
      const ny = t.y - Math.floor((hh - 1) / 2);
      if (nx !== this.placing.x || ny !== this.placing.y || !this.placing.set) {
        this.placing.x = nx;
        this.placing.y = ny;
        this.placing.set = true;
        this.refreshGhost();
      }
    } else if (this.tool === 'road') this.world.showTile(t.x, t.y, this.city.canRoad(t.x, t.y).ok);
  }

  onTap(cx: number, cy: number): void {
    if (!this.inGame) return;
    if (this.panel) return this.closePanel();
    if (this.cinema.playing) return;
    if (this.live.visit) return this.live.tap(cx, cy);
    if (this.visit) {
      const t = this.tileAt(cx, cy);
      const vb = t ? (t.uid !== undefined ? this.visit.city.get(t.uid) : this.visit.city.at(t.x, t.y)) : undefined;
      if (vb) this.helpAt(vb);
      return;
    }
    const t = this.tileAt(cx, cy);
    if (!t) return;
    if (t.lantern !== undefined) return this.live.room?.catch(t.lantern);
    if (t.landmark === 'light' && ['normal', 'info'].includes(this.tool)) return lightPanel(this);
    const b = t.uid !== undefined && !['build', 'expand'].includes(this.tool) && !(this.tool === 'move' && this.placing) ? this.city.get(t.uid) : this.city.at(t.x, t.y);
    if (this.tool === 'normal' && b && this.city.s.moment?.uid === b.uid) return momentPanel(this);
    switch (this.tool) {
      case 'build':
      case 'move': {
        if (this.tool === 'move' && !this.placing) {
          if (!b) return;
          if (b.def === 'rathaus') return this.fail('Das Rathaus bleibt an seinem Platz.');
          return this.startPlacing(b.def, b.uid);
        }
        const p = this.placing!;
        const d = BUILDING.get(p.def)!;
        const { w, h: hh } = footprint(d, p.rot);
        const nx = t.x - Math.floor((w - 1) / 2);
        const ny = t.y - Math.floor((hh - 1) / 2);
        if (p.set && nx === p.x && ny === p.y) return this.confirmPlace();
        p.x = nx;
        p.y = ny;
        p.set = true;
        this.refreshGhost();
        if (matchMedia('(pointer:fine)').matches && this.checkPlacing().ok) this.confirmPlace();
        return;
      }
      case 'road':
        return;
      case 'rotate': {
        if (!b) return;
        const r = this.city.move(b.uid, b.x, b.y, ((b.rot + 1) % 4) as Rot);
        if (!r.ok) this.fail(r.msg);
        else this.audio.play('click');
        return;
      }
      case 'demolish': {
        if (!b) {
          if (this.city.roads().has(`${t.x},${t.y}`)) {
            const r = this.city.removeRoad(t.x, t.y);
            if (!r.ok) this.fail(r.msg);
            else this.audio.play('road');
          }
          return;
        }
        return this.confirmDemolish(b);
      }
      case 'info':
        if (b) this.infoPanel(b);
        return;
      case 'expand': {
        const sx = Math.floor(t.x / SECTOR);
        const sy = Math.floor(t.y / SECTOR);
        const can = this.city.canExpand(sx, sy);
        if (this.city.s.sectors.includes(`${sx},${sy}`)) return;
        const c = sectorCost(this.city.s.sectors.length);
        this.openPanel('Gebiet erschließen', h('div', {},
          h('p', {}, `Neues Bauland (${SECTOR}×${SECTOR} Felder) für ${this.city.creative ? 'kostenlos' : `${num(c.coins)} 💰`}. Benötigt ${c.pop} Einwohner.`),
          !can.ok ? h('p', { style: 'color:#a12b22' }, can.msg ?? '') : null,
          h('div', { class: 'btns' },
            h('button', { class: 'btn good', disabled: !can.ok, id: 'btn-expand', onclick: () => {
              const r = this.city.expand(sx, sy);
              this.closePanel();
              if (!r.ok) return this.fail(r.msg);
              this.world.showSectors(true);
            } }, 'Erschließen'),
            h('button', { class: 'btn alt', onclick: () => this.closePanel() }, 'Abbrechen'))));
        return;
      }
      default:
        if (b) this.interact(b);
    }
  }

  /** Normales Antippen: das Naheliegende sofort tun (Kassieren, Ernten, Beliefern), sonst passendes Fenster. */
  interact(b: Building): void {
    const st = this.city.status(b);
    const d = BUILDING.get(b.def)!;
    switch (st.kind) {
      case 'rent':
      case 'cash':
      case 'harvest':
      case 'withered':
      case 'ready': {
        const r = this.city.collect(b.uid);
        if (!r.ok) this.fail(r.msg);
        return;
      }
      case 'supply': {
        const r = this.city.supply(b.uid);
        if (!r.ok) {
          this.infoPanel(b);
          this.toast(r.msg ?? '', 'bad');
        }
        return;
      }
      case 'plant':
        return this.seedPanel(b);
      case 'idle':
        return d.cat === 'production' ? this.productionPanel(b) : this.ordersPanel(b);
      default:
        return this.infoPanel(b);
    }
  }

  onPaint(cx: number, cy: number, phase: 'start' | 'move' | 'end' | 'cancel'): void {
    if (phase === 'cancel') {
      this.roadStroke = null;
      this.placebar();
      return;
    }
    const t = this.tileAt(cx, cy);
    if (phase === 'start') {
      if (!t) return;
      this.roadStroke = { sx: t.x, sy: t.y, tiles: [[t.x, t.y]] };
    } else if (this.roadStroke && t) {
      const { sx, sy } = this.roadStroke;
      // L-förmiger Weg: erst die längere Achse, dann die kürzere
      const tiles: [number, number][] = [];
      const horizFirst = Math.abs(t.x - sx) >= Math.abs(t.y - sy);
      const cx2 = horizFirst ? t.x : sx;
      const cy2 = horizFirst ? sy : t.y;
      const line = (x0: number, y0: number, x1: number, y1: number) => {
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let i = 0; i <= n; i++) tiles.push([x0 + Math.sign(x1 - x0) * Math.min(i, Math.abs(x1 - x0)), y0 + Math.sign(y1 - y0) * Math.min(i, Math.abs(y1 - y0))]);
      };
      line(sx, sy, cx2, cy2);
      line(cx2, cy2, t.x, t.y);
      this.roadStroke.tiles = tiles.filter((p, i) => tiles.findIndex((q) => q[0] === p[0] && q[1] === p[1]) === i);
      const last = this.roadStroke.tiles[this.roadStroke.tiles.length - 1]!;
      this.world.showTile(last[0], last[1], this.city.canRoad(last[0], last[1]).ok);
      const cost = this.roadStroke.tiles.filter(([x, y]) => this.city.canRoad(x, y).ok).length * ROAD_COST;
      this.placebar(`🛣️ ${this.roadStroke.tiles.length} Felder · ${cost} 💰 – loslassen zum Bauen`);
    }
    if (phase === 'end' && this.roadStroke) {
      const placed: [number, number][] = [];
      let err: string | undefined;
      for (const [x, y] of this.roadStroke.tiles) {
        const r = this.city.placeRoad(x, y);
        if (r.ok) placed.push([x, y]);
        else if (!err && !/schon eine Straße/.test(r.msg ?? '')) err = r.msg;
      }
      this.roadStroke = null;
      if (placed.length) this.lastStroke = placed;
      else if (err) this.fail(err);
      this.placebar();
    }
  }
  undoRoad(): void {
    for (const [x, y] of this.lastStroke) this.city.removeRoad(x, y, true);
    this.lastStroke = [];
    this.placebar();
    this.world.sync();
    this.hud();
    this.scheduleSave();
  }

  onKey(e: KeyboardEvent): void {
    const t = e.target as HTMLElement | null;
    const field = !!t?.closest?.('input:not([type=range]):not([type=checkbox]),textarea,select');
    const k = e.key.toLowerCase();
    if (k === 'escape' || k === 'backspace' || k === 'browserback') {
      if (field && k === 'backspace') return;
      if (k !== 'escape' && !this.inGame && !this.panel) return;
      e.preventDefault();
      if (this.cinema.playing) return this.cinema.skip();
      if (this.panel) { if (this.panel.querySelector('.x')) this.closePanel(); return; }
      if (this.live.placing) return void document.getElementById('live-cancel')?.click();
      if (this.inGame) { this.roadStroke = null; this.setTool('normal'); }
      return;
    }
    if (field) return;
    const arrow = k.startsWith('arrow');
    if (this.cinema.playing) {
      if (arrow && document.querySelector('.choices')) return void (e.preventDefault(), this.focusMove(document.getElementById('cinema')!, k));
      if ((k === 'enter' || k === ' ') && !t?.closest('button')) { e.preventDefault(); document.getElementById('cinema')?.click(); }
      return;
    }
    // Menüs und Fenster: mit Pfeiltasten von Knopf zu Knopf (Fernbedienung, Tastatur, Controller)
    const root = this.panel ?? (this.ui.querySelector<HTMLElement>('.askbox') || document.getElementById('menu') || document.getElementById('chat'));
    if (root) {
      if (arrow && !(t instanceof HTMLInputElement && t.type === 'range' && (k === 'arrowleft' || k === 'arrowright'))) { e.preventDefault(); this.focusMove(root, k); }
      return;
    }
    if (!this.inGame) return;
    if (arrow) {
      (document.activeElement as HTMLElement | null)?.blur?.();
      this.setCursor(true);
      return;
    }
    if (k === 'enter' && !e.repeat) {
      if (t?.closest('button')) return;
      e.preventDefault();
      const x = innerWidth / 2, y = innerHeight / 2;
      if (!this.cursor) { this.setCursor(true); return; }
      if (this.live.visit) { const p = this.live.placing ? null : this.world.pick(x, y); if (p && p.uid === undefined && p.lantern === undefined && !this.live.placing) return void this.ui.querySelector<HTMLElement>('#livebar button')?.focus(); return this.live.tap(x, y); }
      if (this.tool === 'road') return this.onPaint(x, y, this.roadStroke ? 'end' : 'start');
      if (this.placing && this.tool !== 'normal') return this.confirmPlace();
      const p = this.tileAt(x, y);
      if (this.tool === 'normal' && p && p.uid === undefined && !p.landmark && p.lantern === undefined && !this.city.at(p.x, p.y)) return this.commandMenu();
      return this.onTap(x, y);
    }
    if (k === 'q') this.world.yaw += Math.PI / 2;
    if (k === 'e') this.world.yaw -= Math.PI / 2;
    if (k === 'f') this.toggleFullscreen();
    if (k === 'r') { if (this.live.placing) this.live.rotate(); else if (this.placing) this.rotatePlacing(); }
    if (this.visit || this.live.visit) return;
    if (k === 'b') this.buildMenu();
    if (k === 't') this.setTool(this.tool === 'road' ? 'normal' : 'road');
    if (k === 'l') this.questPanel();
    if (k === 'm') this.commandMenu();
    if (k === 'c') this.collectAll();
    if (k === 'o') boardPanel(this);
  }
  /** Nächsten Knopf in Pfeilrichtung wählen (nach Lage auf dem Bildschirm). */
  focusMove(root: HTMLElement, dir: string): void {
    const els = [...root.querySelectorAll<HTMLElement>('button,input,select,textarea,summary,a[href]')].filter((x) => !(x as HTMLButtonElement).disabled && x.getClientRects().length);
    if (!els.length) return;
    const cur = document.activeElement as HTMLElement | null;
    if (!cur || !root.contains(cur) || !els.includes(cur)) {
      const first = els.find((x) => x.matches('[data-pad-first],.primary,.good')) ?? els.find((x) => !x.matches('.x,.tab')) ?? els[0]!;
      first.focus();
      return first.scrollIntoView({ block: 'nearest' });
    }
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best: HTMLElement | null = null, bs = Infinity;
    for (const x of els) {
      if (x === cur) continue;
      const b = x.getBoundingClientRect(), dx = b.left + b.width / 2 - ax, dy = b.top + b.height / 2 - ay;
      const [main, side] = dir === 'arrowleft' ? [-dx, dy] : dir === 'arrowright' ? [dx, dy] : dir === 'arrowup' ? [-dy, dx] : [dy, dx];
      if (main < 4) continue;
      const sc = main + Math.abs(side) * 2.4;
      if (sc < bs) { bs = sc; best = x; }
    }
    best?.focus();
    best?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  confirmDemolish(b: Building): void {
    const d = BUILDING.get(b.def)!;
    const refund = this.city.creative ? 0 : this.city.demolishRefund(b);
    this.openPanel(`${d.name} abreißen?`, h('div', {},
      h('p', {}, `Du erhältst ${num(refund)} 💰 zurück (die Hälfte des Baupreises). Gelieferte Materialien und laufende Vorgänge gehen verloren.`),
      h('div', { class: 'btns' },
        h('button', { class: 'btn bad', id: 'btn-demolish', onclick: () => {
          const r = this.city.demolish(b.uid);
          this.closePanel();
          if (!r.ok) this.fail(r.msg);
          else this.audio.play('build');
        } }, 'Abreißen'),
        h('button', { class: 'btn alt', onclick: () => this.closePanel() }, 'Behalten'))));
  }

  // ================================================================ Fenster
  openPanel(title: string, body: HTMLElement, closable = true, wide = false, tabs?: HTMLElement, refresh?: () => void): void {
    this.closePanel();
    const kb = this.cursor || document.documentElement.classList.contains('eg-pad');
    const p = h('section', { class: `panel ${wide ? 'wide' : ''}`, role: 'dialog', 'aria-label': title },
      h('header', {}, h('h2', {}, title), closable ? h('button', { class: 'x', 'aria-label': 'Schließen', onclick: () => this.closePanel() }, '✕') : null),
      tabs ?? null,
      h('div', { class: 'body' }, body));
    p.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.ui.append(p);
    this.panel = p;
    this.panelRefresh = refresh ?? null;
    this.ui.classList.add('has-panel');
    if (kb) this.focusMove(p, 'arrowdown');
  }
  /** Der Cloud-Bereich gehört dem easygames-Skript: vor dem Leeren von Menü, HUD oder Fenster zurück in den body. */
  parkCloud(): void {
    const cloud = document.getElementById('cloudMount');
    if (cloud && cloud.parentElement !== document.body) {
      cloud.classList.add('hidden');
      document.body.append(cloud);
    }
  }
  closePanel(): void {
    this.parkCloud();
    const had = this.panel;
    this.panel?.remove();
    this.panel = null;
    this.panelRefresh = null;
    this.ui.classList.remove('has-panel');
    if (had && this.inGame) setTimeout(() => this.sceneQueue.length && this.nextUp(), 350);
  }
  /** Fenster mit Inhalt, der sich jede Sekunde aktualisiert (Timer). */
  livePanel(title: string, render: () => HTMLElement, wide = false, tabs?: HTMLElement): void {
    const holder = h('div', {}, render());
    this.openPanel(title, holder, true, wide, tabs, () => {
      const sc = holder.parentElement?.scrollTop ?? 0;
      // Nicht unter dem Finger neu aufbauen; Fokus für Tastatur und Controller behalten
      const btns = [...holder.querySelectorAll('button')], fi = btns.indexOf(document.activeElement as HTMLButtonElement);
      if (holder.querySelector('button:active')) return;
      holder.replaceChildren(render());
      if (fi >= 0) holder.querySelectorAll('button')[fi]?.focus({ preventScroll: true });
      if (holder.parentElement) holder.parentElement.scrollTop = sc;
    });
  }

  buildMenu(cat: Category = 'residential'): void {
    if (!this.inGame) return;
    const tabs = h('div', { class: 'tabs', role: 'tablist' });
    const grid = h('div', { class: 'grid' });
    const draw = (c: Category) => {
      tabs.innerHTML = '';
      for (const t of BUILD_TABS) tabs.append(h('button', { class: `tab ${t === c ? 'on' : ''}`, role: 'tab', onclick: () => draw(t) }, `${CAT_ICON[t]} ${CATEGORY_LABEL[t]}`));
      grid.innerHTML = '';
      this.thumbObs?.disconnect();
      const list = BUILDINGS.filter((b) => b.cat === c && b.level < 99).sort((a, b) => a.level - b.level || a.cost - b.cost);
      for (const d of list) {
        const evLocked = !!(d.event || d.reward) && !this.city.creative && !this.city.s.unlocks?.includes(d.id);
        const locked = (d.level > this.city.s.level && !this.city.creative) || evLocked;
        const maxed = !!d.max && this.city.count(d.id) >= d.max;
        const meta: string[] = [`${d.w}×${d.h}`];
        if (d.pop) meta.push(`👥 ${d.pop}`, `💰 ${d.rent}/${fmtDur(this.city.dur(d.rentTime ?? 0) / 1000)}`);
        if (d.revenue) meta.push(`💵 ${d.revenue}/${fmtDur(this.city.dur(d.saleTime ?? 0) / 1000)}`, `ab 👥 ${d.minPop}`);
        if (d.popCap) meta.push(`+${d.popCap} Einwohnergrenze`);
        if (d.storage) meta.push(`+${d.storage} Lager`);
        if (d.appeal) meta.push(`✨ +${d.appeal}`);
        if (d.recipes) meta.push(d.recipes.map((r) => ITEM.get(RECIPE.get(r)!.output)!.icon).join(' '));
        if (d.materials) meta.push('🧱 ' + Object.entries(d.materials).map(([k, v]) => `${v} ${ITEM.get(k)!.icon}`).join(' '));
        if (d.buildTime) meta.push(`🔨 ${fmtDur(this.city.dur(d.buildTime) / 1000)}`);
        grid.append(h('button', {
          class: `card ${locked || maxed ? 'locked' : ''}`, 'data-def': d.id, title: d.desc,
          onclick: () => (evLocked ? this.fail(d.reward ? `Besonderes Stück: ${d.reward}.` : `Belohnung aus dem Event „${EVENT_NAME[d.event!]}“ – schließe dessen Aufgaben ab.`) : locked ? this.fail(`Ab Stadtlevel ${d.level}.`) : maxed ? this.fail('Davon gibt es schon eines.') : this.startPlacing(d.id)),
        },
          this.thumbPic(d), h('b', {}, d.name), h('div', { class: 'meta' }, meta.join(' · ')),
          h('div', { class: 'price' }, evLocked ? `🎁 ${d.reward ?? EVENT_NAME[d.event!]}` : locked ? `Level ${d.level}` : d.cost ? coins(d.cost) : 'kostenlos')));
      }
    };
    draw(cat);
    this.openPanel('Bauen', grid, true, true, tabs);
  }

  // ---------------------------------------------------------------- Vorschaubilder im Baumenü
  thumbs = new Map<string, string>();
  thumbJobs: { id: string; el: HTMLElement }[] = [];
  /** Bildfeld einer Baukarte: erst das Symbol, dann das gerenderte 3D-Modell (gecacht, verteilt auf mehrere Bilder). */
  thumbPic(d: BuildingDef): HTMLElement {
    const pic = h('div', { class: 'pic' }, defIcon(d));
    const url = this.thumbs.get(d.id);
    if (url) pic.replaceChildren(h('img', { src: url, alt: '', draggable: 'false' }));
    else if (url === undefined) {
      pic.dataset.def = d.id;
      // Nur sichtbare Karten rendern: spart Arbeit, wenn man nicht bis ganz unten scrollt.
      if (typeof IntersectionObserver === 'undefined') this.queueThumb(d.id, pic);
      else {
        this.thumbObs ??= new IntersectionObserver((list) => {
          for (const e of list)
            if (e.isIntersecting) {
              this.thumbObs!.unobserve(e.target);
              this.queueThumb((e.target as HTMLElement).dataset.def!, e.target as HTMLElement);
            }
        });
        this.thumbObs.observe(pic);
      }
    }
    return pic;
  }
  thumbObs: IntersectionObserver | null = null;
  queueThumb(id: string, el: HTMLElement): void {
    this.thumbJobs.push({ id, el });
    if (this.thumbJobs.length === 1) requestAnimationFrame(() => this.runThumbs());
  }
  runThumbs(): void {
    const t0 = performance.now();
    while (this.thumbJobs.length && performance.now() - t0 < 12) {
      const j = this.thumbJobs.shift()!;
      if (!j.el.isConnected) continue;
      let url = this.thumbs.get(j.id);
      if (url === undefined) {
        try {
          url = this.world.thumbnail(BUILDING.get(j.id)!);
        } catch {
          url = ''; // Symbol bleibt stehen
        }
        this.thumbs.set(j.id, url);
      }
      if (url) j.el.replaceChildren(h('img', { src: url, alt: '', draggable: 'false' }));
    }
    if (this.thumbJobs.length) requestAnimationFrame(() => this.runThumbs());
  }

  // ---------------------------------------------------------------- Konfetti
  confetti(count = 140): void {
    if (!this.settings.anim || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = h('canvas', { class: 'confetti', 'aria-hidden': 'true' }) as HTMLCanvasElement;
    const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = innerWidth * dpr;
    c.height = innerHeight * dpr;
    document.body.append(c);
    const g = c.getContext('2d')!;
    const cols = ['#ffd54f', '#ff8c2b', '#2f7fd1', '#2fa45a', '#ff6b9d', '#59b4ff', '#ffffff'];
    const ps = Array.from({ length: count }, () => ({
      x: innerWidth * (0.3 + Math.random() * 0.4), y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 900, vy: -300 - Math.random() * 700,
      r: Math.random() * 6, vr: (Math.random() - 0.5) * 12, w: 6 + Math.random() * 6, col: cols[Math.floor(Math.random() * cols.length)]!,
    }));
    let last = performance.now();
    const end = last + 2600;
    const step = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, innerWidth, innerHeight);
      g.globalAlpha = Math.max(0, Math.min(1, (end - t) / 600));
      for (const p of ps) {
        p.vy += 1100 * dt;
        p.vx *= 1 - dt * 1.5;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.r);
        g.fillStyle = p.col;
        g.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2);
        g.restore();
      }
      if (t < end) requestAnimationFrame(step);
      else c.remove();
    };
    requestAnimationFrame(step);
  }

  statusText(b: Building): string {
    const st = this.city.status(b);
    const left = st.at ? fmtTime(st.at - this.city.now()) : '';
    const m: Record<string, string> = {
      materials: '🧱 Baustelle wartet auf Material', building: `🔨 Im Bau – fertig in ${left}`, noroad: '🚧 Keine Straße angeschlossen',
      rent: '💰 Miete abholbereit', wait: `⏳ Nächste Miete in ${left}`, supply: '📦 Braucht Waren', cash: '💵 Ausverkauft – Einnahmen kassieren',
      selling: `🛍️ Verkauft – fertig in ${left}`, plant: '🌱 Bereit zum Säen', harvest: '🌾 Reif – ernten!', withered: '🥀 Verwelkt – gibt noch die halbe Ernte. Freunde können es wiederbeleben.', growing: `🌿 Wächst – reif in ${left}`,
      idle: '💤 Bereit für einen Auftrag', ready: '✅ Fertig – abholen!', working: `⚙️ Läuft – fertig in ${left}`, none: '',
    };
    return m[st.kind] ?? '';
  }

  infoPanel(b: Building): void {
    const render = (): HTMLElement => {
      const cur = this.city.get(b.uid);
      if (!cur) return h('p', {}, 'Dieses Gebäude gibt es nicht mehr.');
      const d = BUILDING.get(cur.def)!;
      const c = this.city;
      const kv = h('div', { class: 'kv' });
      const add = (k: string, v: string) => kv.append(h('span', {}, k), h('span', {}, v));
      add('Art', `${CAT_ICON[d.cat]} ${CATEGORY_LABEL[d.cat]}`);
      if (d.pop) {
        add('Einwohner', `${d.pop}`);
        add('Miete', `${c.rentOf(cur)} 💰 alle ${fmtDur(c.dur(d.rentTime ?? 0) / 1000)}`);
        add('Zufriedenheit', `${c.happiness()} % (Mietfaktor ×${c.rentFactor().toFixed(2).replace('.', ',')})`);
      }
      if (d.revenue) {
        add('Erlös', `${c.revenueOf(cur)} 💰 in ${fmtDur(c.dur(d.saleTime ?? 0) / 1000)}`);
        add('Braucht', `${d.stockPer} × ` + (d.accepts ?? []).map((i) => `${ITEM.get(i)!.icon} ${ITEM.get(i)!.name} (${c.item(i)})`).join(', '));
      }
      if (d.pop || d.revenue) {
        add('Attraktivität', `+${Math.round(c.appeal(cur) * 100)} % durch Deko`);
        add('Ausbaustufe', `${cur.lvl ?? 1} / 3`);
      }
      if (d.popCap) add('Einwohnergrenze', `+${d.popCap}`);
      if (d.happiness) add('Zufriedenheit', `+${d.happiness}`);
      if (d.appeal) add('Attraktivität', `+${d.appeal} im Umkreis von ${d.radius} Feldern`);
      if (d.storage) add('Lagerplätze', `+${d.storage}`);
      if (d.bonus) add('Stadtbonus', Object.entries(d.bonus).map(([k, v]) => `+${Math.round(v * 100)} % ${{ rent: 'Miete', revenue: 'Erlös', xp: 'Erfahrung' }[k]}`).join(', '));
      const acts = h('div', { class: 'btns' });
      const st = c.status(cur);
      if (['rent', 'cash', 'harvest', 'withered', 'ready'].includes(st.kind)) acts.append(h('button', { class: 'btn good', onclick: () => this.act(c.collect(cur.uid)) }, 'Abholen'));
      if (st.kind === 'supply') acts.append(h('button', { class: 'btn good', id: 'btn-supply', disabled: !c.supplyChoice(cur), onclick: () => this.act(c.supply(cur.uid)) }, '📦 Beliefern'));
      if (st.kind === 'plant') acts.append(h('button', { class: 'btn good', onclick: () => this.seedPanel(cur) }, '🌱 Säen'));
      if (st.kind === 'idle') acts.append(h('button', { class: 'btn good', onclick: () => (d.cat === 'production' ? this.productionPanel(cur) : this.ordersPanel(cur)) }, 'Auftrag wählen'));
      if (cur.state === 'site') acts.append(h('button', { class: 'btn good', onclick: () => this.sitePanel(cur) }, '🧱 Material liefern'));
      if ((d.pop || d.revenue) && cur.state === 'done' && (cur.lvl ?? 1) < 3)
        acts.append(h('button', { class: 'btn warn', disabled: !c.creative && c.s.coins < c.upgradeCost(cur), onclick: () => this.act(c.upgrade(cur.uid)) }, `⬆️ Ausbauen (${num(c.upgradeCost(cur))} 💰, +20 %)`));
      if (d.id !== 'rathaus') {
        acts.append(h('button', { class: 'btn alt', onclick: () => this.startPlacing(cur.def, cur.uid) }, '↔️ Versetzen'));
        acts.append(h('button', { class: 'btn alt', onclick: () => this.act(c.move(cur.uid, cur.x, cur.y, ((cur.rot + 1) % 4) as Rot)) }, '🔄 Drehen'));
        acts.append(h('button', { class: 'btn alt', onclick: () => this.confirmDemolish(cur) }, '💥 Abreißen'));
      }
      return h('div', {}, h('div', { class: 'infohead' }, h('img', { src: this.thumbUrl(d.id), alt: '' }), h('div', {}, h('b', {}, this.statusText(cur)), h('p', { class: 'meta' }, d.desc, cur.fr ? ` Filiale von ${cur.fr}.` : ''))), kv, staffRow(this, cur), acts);
    };
    this.livePanel(`${defIcon(BUILDING.get(b.def)!)} ${BUILDING.get(b.def)!.name}`, render);
  }
  act(r: { ok: boolean; msg?: string }): void {
    if (!r.ok) this.fail(r.msg);
  }

  seedPanel(b: Building): void {
    const d = BUILDING.get(b.def)!;
    const render = () => {
      const g = h('div', { class: 'grid' });
      for (const c of CROPS) {
        const locked = c.level > this.city.s.level && !this.city.creative;
        g.append(h('button', { class: `card ${locked ? 'locked' : ''}`, 'data-crop': c.id, onclick: () => {
          if (locked) return this.fail(`${c.name} gibt es ab Level ${c.level}.`);
          const r = this.city.plant(b.uid, c.id);
          if (!r.ok) return this.fail(r.msg);
          this.closePanel();
        } },
          h('div', { class: 'pic' }, c.icon), h('b', {}, c.name),
          h('div', { class: 'meta' }, `⏱ ${fmtDur(this.city.dur(c.time * (d.growFactor ?? 1)) / 1000)} · Ertrag ${this.city.cropYield(c.id)} · +${c.xp} EP`),
          h('div', { class: 'price' }, locked ? `🔒 Level ${c.level}` : `${c.seed} 💰`)));
      }
      const empty = this.city.s.buildings.filter((x) => BUILDING.get(x.def)!.cat === 'farm' && x.state === 'done' && !x.job);
      const all = h('div', { class: 'btns' }, h('span', { class: 'meta' }, `${empty.length} freie Äcker. `),
        h('button', { class: 'btn alt', onclick: () => {
          const last = (this.city.s.stats.lastCrop ?? 0) as number;
          const crop = CROPS[last] && CROPS[last]!.level <= this.city.s.level ? CROPS[last]! : CROPS[0]!;
          let n = 0;
          for (const p of empty) if (this.city.plant(p.uid, crop.id).ok) n++;
          if (!n) this.fail('Keine Energie oder Münzen mehr.');
          this.closePanel();
        } }, `Alle freien mit ${CROPS[(this.city.s.stats.lastCrop ?? 0) as number]?.icon ?? '🍓'} besäen`));
      return h('div', {}, g, all);
    };
    this.livePanel('Was soll wachsen?', render, true);
    // Merkt sich die zuletzt gewählte Pflanze für „Alle besäen“
    this.panel?.addEventListener('click', (e) => {
      const id = (e.target as HTMLElement).closest('[data-crop]')?.getAttribute('data-crop');
      const i = CROPS.findIndex((c) => c.id === id);
      if (i >= 0) this.city.s.stats.lastCrop = i;
    }, { capture: true });
  }

  productionPanel(b: Building): void {
    const render = () => {
      const cur = this.city.get(b.uid);
      if (!cur) return h('p', {}, '–');
      const d = BUILDING.get(cur.def)!;
      const wrap = h('div', {}, h('p', {}, h('b', {}, this.statusText(cur))));
      if (cur.job && this.city.status(cur).kind === 'ready') wrap.append(h('button', { class: 'btn good', onclick: () => this.act(this.city.collect(cur.uid)) }, 'Abholen'));
      for (const rid of d.recipes ?? []) {
        const r = RECIPE.get(rid)!;
        const out = ITEM.get(r.output)!;
        const has = Object.entries(r.inputs).every(([k, v]) => this.city.item(k) >= v);
        wrap.append(h('div', { class: 'row' },
          h('div', { style: 'font-size:30px' }, out.icon),
          h('div', { class: 'f' }, h('b', {}, `${r.amount} × ${out.name}`),
            h('small', {}, Object.entries(r.inputs).map(([k, v]) => `${v} ${ITEM.get(k)!.icon} ${ITEM.get(k)!.name} (${this.city.item(k)})`).join(' + ') + ` · ⏱ ${fmtDur(this.city.dur(r.time) / 1000)}`)),
          h('button', { class: 'btn', disabled: !!cur.job || !has, 'data-recipe': rid, onclick: () => this.act(this.city.startProduction(cur.uid, rid)) }, 'Starten')));
      }
      return wrap;
    };
    this.livePanel(`${defIcon(BUILDING.get(b.def)!)} ${BUILDING.get(b.def)!.name}`, render);
  }

  ordersPanel(b: Building): void {
    const render = () => {
      const cur = this.city.get(b.uid);
      if (!cur) return h('p', {}, '–');
      const d = BUILDING.get(cur.def)!;
      const wrap = h('div', {}, h('p', {}, h('b', {}, this.statusText(cur))));
      if (cur.job && this.city.status(cur).kind === 'ready') wrap.append(h('button', { class: 'btn good', onclick: () => this.act(this.city.collect(cur.uid)) }, 'Lieferung abholen'));
      for (const o of ORDERS.filter((x) => x.station === d.station)) {
        const locked = o.level > this.city.s.level && !this.city.creative;
        const give = o.give ? Object.entries(o.give).map(([k, v]) => `${v} ${ITEM.get(k)!.icon} (${this.city.item(k)})`).join(' ') : '';
        const get = o.get ? Object.entries(o.get).map(([k, v]) => `${v} ${ITEM.get(k)!.icon} ${ITEM.get(k)!.name}`).join(' ') : '';
        wrap.append(h('div', { class: 'row' },
          h('div', { class: 'f' }, h('b', {}, o.name),
            h('small', {}, `${give ? 'Liefert ab: ' + give + ' → ' : ''}${get ? 'Bringt ' + get : ''}${o.coins ? ` ${num(o.coins)} 💰` : ''} · ⏱ ${fmtDur(this.city.dur(o.time) / 1000)} · +${o.xp} ⭐`)),
          h('button', { class: 'btn', 'data-order': o.id, disabled: !!cur.job || locked, onclick: () => this.act(this.city.startOrder(cur.uid, o.id)) }, locked ? `🔒 ${o.level}` : o.cost ? `${num(o.cost)} 💰` : 'Senden')));
      }
      return wrap;
    };
    this.livePanel(`${defIcon(BUILDING.get(b.def)!)} ${BUILDING.get(b.def)!.name}`, render);
  }

  sitePanel(b: Building): void {
    const render = () => {
      const cur = this.city.get(b.uid);
      if (!cur) return h('p', {}, '–');
      const d = BUILDING.get(cur.def)!;
      const wrap = h('div', {}, h('p', {}, `Großbauten entstehen in Phasen: Fundament ✓ → Material liefern → Bauzeit → fertig.`));
      for (const [k, need] of Object.entries(d.materials ?? {})) {
        const got = cur.delivered?.[k] ?? 0;
        const it = ITEM.get(k)!;
        const missing = need - got;
        wrap.append(h('div', { class: 'row' }, h('div', { style: 'font-size:28px' }, it.icon),
          h('div', { class: 'f' }, h('b', {}, `${it.name}: ${got}/${need}`), h('small', {}, `Im Lager: ${this.city.item(k)}`), h('div', { class: 'prog' }, h('i', { style: `width:${(got / need) * 100}%` }))),
          missing > 0 && MARKET[k] ? h('button', { class: 'btn alt', onclick: () => this.act(this.city.buyMaterial(k, Math.max(0, missing - this.city.item(k)) || 1)) }, `Kaufen (${MARKET[k]} 💰/Stk)`) : null));
      }
      wrap.append(h('div', { class: 'btns' }, h('button', { class: 'btn good', id: 'btn-deliver', onclick: () => this.act(this.city.deliver(cur.uid)) }, '🧱 Alles Vorhandene liefern')),
        h('p', { class: 'meta' }, 'Material kommt per Zug und Schiff, aus dem Sägewerk oder vom Baustoffhändler (teurer, aber sofort). Nachbarhilfe ist nie Pflicht.'));
      return wrap;
    };
    this.livePanel(`🧱 Baustelle: ${BUILDING.get(b.def)!.name}`, render);
  }

  shopsPanel(): void {
    const render = () => {
      const c = this.city;
      const shops = c.s.buildings.filter((b) => BUILDING.get(b.def)!.cat === 'business');
      if (!shops.length) return h('div', {}, h('p', {}, 'Noch keine Geschäfte. Baue eine Bäckerei oder einen Mini-Markt an einer Straße!'), h('button', { class: 'btn', onclick: () => this.buildMenu('business') }, '🏪 Geschäft bauen'));
      const wrap = h('div', {});
      let readyCash = 0, needSupply = 0;
      for (const b of shops) {
        const d = BUILDING.get(b.def)!;
        const st = c.status(b);
        if (st.kind === 'cash') readyCash++;
        if (st.kind === 'supply') needSupply++;
        wrap.append(h('div', { class: 'row' },
          h('div', { style: 'font-size:28px' }, defIcon(d)),
          h('div', { class: 'f' }, h('b', {}, d.name), h('small', {}, `${this.statusText(b)} · ${c.revenueOf(b)} 💰 · braucht ${d.stockPer}× ${(d.accepts ?? []).map((i) => ITEM.get(i)!.icon).join('/')}`)),
          st.kind === 'cash' ? h('button', { class: 'btn good', onclick: () => this.act(c.collect(b.uid)) }, 'Kassieren')
            : st.kind === 'supply' ? h('button', { class: 'btn', disabled: !c.supplyChoice(b), onclick: () => this.act(c.supply(b.uid)) }, 'Beliefern')
              : h('button', { class: 'btn alt', onclick: () => (this.closePanel(), this.world.focus(b.uid)) }, 'Zeigen')));
      }
      const top = h('div', { class: 'btns' },
        h('button', { class: 'btn good', disabled: !readyCash, onclick: () => shops.forEach((b) => c.status(b).kind === 'cash' && c.collect(b.uid)) }, `Alle kassieren (${readyCash})`),
        h('button', { class: 'btn', disabled: !needSupply, onclick: () => shops.forEach((b) => c.status(b).kind === 'supply' && c.supply(b.uid)) }, `Alle beliefern (${needSupply})`));
      return h('div', {}, top, wrap);
    };
    this.livePanel('Geschäfte', render, true);
  }

  transportPanel(): void {
    const st = this.city.s.buildings.filter((b) => BUILDING.get(b.def)!.cat === 'transport');
    const info = h('div', {});
    for (const id of ['bahnhof', 'hafen', 'flughafen']) {
      const d = BUILDING.get(id)!;
      const own = st.find((b) => b.def === id);
      info.append(h('div', { class: 'row' }, h('div', { style: 'font-size:28px' }, { rail: '🚂', sea: '🚢', air: '✈️' }[d.station!]),
        h('div', { class: 'f' }, h('b', {}, d.name), h('small', {}, own ? this.statusText(own) : `${d.desc} Ab Level ${d.level}.`)),
        own ? h('button', { class: 'btn', onclick: () => (own.state === 'site' ? this.sitePanel(own) : this.ordersPanel(own)) }, 'Öffnen')
          : h('button', { class: 'btn alt', disabled: d.level > this.city.s.level && !this.city.creative, onclick: () => this.startPlacing(id) }, 'Bauen')));
    }
    this.openPanel('Transport und Lieferungen', info);
  }

  sellPanel(): void {
    this.storagePanel();
  }
  storagePanel(): void {
    const render = () => {
      const c = this.city;
      const wrap = h('div', {}, h('p', {}, `Belegt: ${c.storageUsed()} von ${c.storageCap()} Plätzen. Scheunen, Silos und Lagerhäuser schaffen mehr Platz. Überschuss kauft der Wochenmarkt sofort, Kunden am Schwarzen Brett zahlen mehr.`),
        h('div', { class: 'prog' }, h('i', { style: `width:${Math.min(100, (c.storageUsed() / c.storageCap()) * 100)}%` })));
      const kinds: [string, string][] = [['crop', '🌾 Ernte'], ['good', '🏭 Waren'], ['import', '🚂 Importe'], ['material', '🧱 Baumaterial']];
      for (const [k, label] of kinds) {
        const items = ITEMS.filter((i) => i.kind === k && c.item(i.id) > 0);
        if (!items.length) continue;
        wrap.append(h('h3', {}, label), h('div', { class: 'grid' }, ...items.map((i) => h('div', { class: 'card', style: 'min-height:0' }, h('div', { class: 'pic' }, i.icon), h('b', {}, `${c.item(i.id)}× ${i.name}`), h('div', { class: 'btns' }, h('button', { class: 'btn alt sm', 'data-sell': i.id, title: 'Auf dem Wochenmarkt verkaufen', onclick: () => this.act(c.sell(i.id, Math.min(5, c.item(i.id)))) }, `${Math.min(5, c.item(i.id))}× `, coins(c.sellPrice(i.id) * Math.min(5, c.item(i.id)))))))));
      }
      wrap.append(h('h3', {}, '🏗️ Baustoffhändler'), h('p', { class: 'meta' }, 'Sofort verfügbar, aber teurer als Lieferungen.'));
      for (const [id, price] of Object.entries(MARKET)) {
        const it = ITEM.get(id)!;
        wrap.append(h('div', { class: 'row' }, h('div', { style: 'font-size:26px' }, it.icon), h('div', { class: 'f' }, h('b', {}, it.name), h('small', {}, `${price} 💰 pro Stück · im Lager ${c.item(id)}`)),
          h('button', { class: 'btn alt', onclick: () => this.act(c.buyMaterial(id, 1)) }, '+1'),
          h('button', { class: 'btn alt', onclick: () => this.act(c.buyMaterial(id, 5)) }, '+5')));
      }
      return wrap;
    };
    this.livePanel('Lager und Markt', render, true);
  }

  // ================================================================ Quests
  questProgressEl(q: QuestDef): HTMLElement {
    const goals = h('div', {});
    q.goals.forEach((g, i) => {
      const v = this.city.goalValue(q, i);
      let label = '';
      if ('ev' in g) {
        const names: Record<string, string> = { harvest: 'Ernten', plant: 'Säen', produce: 'Herstellen', supply: 'Beliefern', collectRent: 'Miete kassieren', collectShop: 'Kassieren', road: 'Straßen', order: 'Lieferungen', expand: 'Gebiete erschließen', upgrade: 'Ausbauen', build: 'Bauen', buildCat: 'Bauen', help: 'Freunden helfen', gift: 'Verschenken', moment: 'Stadtmomente', board: 'Kundenaufträge', piece: 'Fundstücke', set: 'Sammlungen eintauschen', staff: 'Personal einstellen', franchise: 'Filiale eröffnen', hunt: 'Lichterjagd' };
        const what = g.id ? (ITEM.get(g.id)?.name ?? BUILDING.get(g.id)?.name ?? CATEGORY_LABEL[g.id as Category] ?? { rail: 'Zug', sea: 'Schiff', air: 'Flugzeug' }[g.id] ?? g.id) : '';
        label = `${names[g.ev] ?? g.ev}${what ? ': ' + what : ''}`;
      } else if ('own' in g) label = `Besitze: ${BUILDING.get(g.own)?.name}`;
      else if ('ownCat' in g) label = `Besitze: ${CATEGORY_LABEL[g.ownCat]}`;
      else if ('pop' in g) label = 'Einwohner';
      else if ('level' in g) label = 'Stadtlevel';
      else if ('light' in g) label = 'Bauabschnitte am Leuchtturm';
      else label = 'Erschlossene Gebiete';
      goals.append(h('div', { style: 'margin:6px 0' }, h('small', {}, `${label} – ${num(v.have)}/${num(v.need)}`), h('div', { class: 'prog' }, h('i', { style: `width:${(v.have / v.need) * 100}%` }))));
    });
    return goals;
  }
  rewardText(q: QuestDef): string {
    const r = q.reward;
    const deco = r.unlock ? BUILDING.get(r.unlock) : undefined;
    return [r.coins ? `${num(r.coins)} 💰` : '', r.xp ? `${r.xp} ⭐` : '', r.energy ? `${r.energy} ⚡` : '', deco ? `🎁 ${deco.name}` : ''].filter(Boolean).join(' · ');
  }
  questDetail(q: QuestDef): void {
    const render = () => {
      const p = this.city.s.quests[q.id];
      if (p?.claimed) return h('p', {}, 'Erledigt! 🎉');
      const npc = CAST[q.giver]!;
      const target = this.questTarget(q);
      return h('div', {},
        h('div', { class: 'npc' }, h('img', { src: this.portrait(q.giver, p?.done ? 'happy' : 'normal'), alt: '' }), h('div', {}, h('b', {}, `${npc.name}`, h('small', {}, ` ${npc.role}`)), h('p', {}, q.text))),
        this.questProgressEl(q),
        h('p', {}, h('b', {}, 'Belohnung: '), this.rewardText(q)),
        h('div', { class: 'btns' },
          p?.done ? h('button', { class: 'btn good', id: 'btn-claim', onclick: () => {
            const r = this.city.claimQuest(q.id);
            if (!r.ok) return this.fail(r.msg);
            this.closePanel();
          } }, 'Belohnung abholen') : null,
          !p?.done && target ? h('button', { class: 'btn', onclick: target }, '🧭 Hinführen') : null,
          this.city.s.tutorial === 'on' && q.chapter ? h('button', { class: 'btn alt', onclick: () => ((this.city.s.tutorial = 'skipped'), this.closePanel(), this.hud(), this.scheduleSave()) }, 'Tutorial-Hinweise aus') : null));
    };
    this.livePanel(q.chapter ? `Kapitel ${q.chapter}: ${q.title}` : q.title, render);
  }
  /** Navigationshilfe: Kamera zum passenden Gebäude oder Baumenü an der richtigen Stelle. */
  questTarget(q: QuestDef): (() => void) | null {
    for (const g of q.goals) {
      if ('light' in g) return () => lightPanel(this);
      if ('ev' in g && g.ev === 'board') return () => boardPanel(this);
      if ('ev' in g && (g.ev === 'set' || g.ev === 'piece')) return () => albumPanel(this);
      if ('ev' in g && ['help', 'gift', 'franchise', 'hunt'].includes(g.ev)) return () => void this.neighborsPanel('live');
      if ('ev' in g && g.ev === 'staff') return () => this.buildMenu('community');
      const id = 'own' in g ? g.own : 'ev' in g && g.ev === 'build' ? g.id : 'ev' in g && g.ev === 'supply' ? g.id : undefined;
      if (id && BUILDING.has(id)) {
        const b = this.city.s.buildings.find((x) => x.def === id);
        return b ? () => (this.closePanel(), this.world.focus(b.uid)) : () => this.buildMenu(BUILDING.get(id)!.cat);
      }
      if ('ev' in g && ['harvest', 'plant'].includes(g.ev)) {
        const b = this.city.s.buildings.find((x) => BUILDING.get(x.def)!.cat === 'farm');
        return b ? () => (this.closePanel(), this.world.focus(b.uid)) : () => this.buildMenu('farm');
      }
      if ('ev' in g && g.ev === 'produce') return () => this.buildMenu('production');
      if ('ev' in g && g.ev === 'road') return () => (this.closePanel(), this.setTool('road'));
      if ('ev' in g && g.ev === 'expand') return () => (this.closePanel(), this.setTool('expand'));
      if ('ev' in g && g.ev === 'order') return () => this.transportPanel();
      if ('ev' in g && (g.ev === 'collectRent' || g.ev === 'collectShop')) {
        const b = this.city.s.buildings.find((x) => ['rent', 'cash'].includes(this.city.status(x).kind));
        if (b) return () => (this.closePanel(), this.world.focus(b.uid));
      }
      if ('buildCat' === ('ev' in g ? g.ev : '') && 'id' in g && g.id) return () => this.buildMenu(g.id as Category);
      if ('pop' in g) return () => this.buildMenu('residential');
    }
    return null;
  }
  introQuest(): void {
    if (!this.inGame || this.city.creative || this.panel || this.cinema.playing || this.live.visit) return;
    const q = this.city.activeQuests().find((x) => !!x.chapter && !this.city.s.quests[x.id]?.done);
    if (q && !this.seenQuestIntro.has(q.id) && (this.city.s.tutorial === 'on' || !this.city.s.stats[`intro_${q.id}`])) {
      this.seenQuestIntro.add(q.id);
      this.city.s.stats[`intro_${q.id}`] = 1;
      this.questDetail(q);
    }
  }

  questPanel(tab: 'story' | 'tasks' | 'ach' = 'story'): void {
    const tabs = h('div', { class: 'tabs' });
    const t = (id: typeof tab, label: string) => h('button', { class: `tab ${id === tab ? 'on' : ''}`, onclick: () => this.questPanel(id) }, label);
    tabs.append(t('story', '📜 Aufgaben'), t('tasks', '📅 Täglich & Woche'), t('ach', '🏆 Erfolge'));
    const render = () => {
      const c = this.city;
      if (c.creative) return h('p', {}, 'Im Kreativ-Sandkasten gibt es keine Aufgaben und keine Wertung.');
      const wrap = h('div', {});
      if (tab === 'story') {
        for (const q of c.activeQuests()) {
          const p = c.s.quests[q.id];
          const npc = CAST[q.giver]!;
          wrap.append(h('div', { class: 'row' }, h('img', { class: 'th', src: this.portrait(q.giver), alt: '' }),
            h('div', { class: 'f' }, h('b', {}, q.title), h('small', {}, `${npc.name} · ${this.rewardText(q)}`), this.questProgressEl(q)),
            p?.done ? h('button', { class: 'btn good', onclick: () => this.act(c.claimQuest(q.id)) }, 'Abholen') : h('button', { class: 'btn alt', onclick: () => this.questDetail(q) }, 'Details')));
        }
        const done = Object.values(c.s.quests).filter((q) => q.claimed).length;
        wrap.append(h('p', { class: 'meta' }, `${done} Aufgaben erledigt.`));
      } else if (tab === 'tasks') {
        for (const [label, ts, weekly] of [['Heute', c.s.daily, false], ['Diese Woche', c.s.weekly, true]] as const) {
          wrap.append(h('h3', {}, label));
          ts?.tasks.forEach((task, i) => {
            const tpl = TASK_TEMPLATES.find((x) => x.id === task.tpl)!;
            wrap.append(h('div', { class: 'row' }, h('div', { class: 'f' }, h('b', {}, tpl.text.replace('{n}', String(task.n))), h('small', {}, `${task.c}/${task.n} · ${tpl.coins + 10 * c.s.level} 💰 · ${tpl.xp} ⭐`), h('div', { class: 'prog' }, h('i', { style: `width:${(task.c / task.n) * 100}%` }))),
              task.claimed ? h('span', {}, '✅') : h('button', { class: 'btn good', disabled: task.c < task.n, onclick: () => this.act(c.claimTask(weekly, i)) }, 'Abholen')));
          });
        }
        wrap.append(h('p', { class: 'meta' }, 'Kein Druck: Verpasste Aufgaben verfallen ohne Nachteil, morgen gibt es neue.'));
      } else {
        const g = h('div', { class: 'grid' });
        for (const a of ACHIEVEMENTS) {
          const have = c.s.achievements.includes(a.id);
          g.append(h('div', { class: `card ${have ? '' : 'locked'}`, style: 'min-height:0' }, h('div', { class: 'pic' }, a.icon), h('b', {}, a.name), h('div', { class: 'meta' }, `${num(Math.min(a.n, c.s.stats[a.stat] ?? 0))}/${num(a.n)}`)));
        }
        wrap.append(g);
      }
      return wrap;
    };
    this.livePanel('Aufgaben', render, true, tabs);
  }

  levelUp(level: number, got: number): void {
    const unlocked = BUILDINGS.filter((b) => b.level === level).map((b) => `${defIcon(b)} ${b.name}`);
    const crops = CROPS.filter((c) => c.level === level).map((c) => `${c.icon} ${c.name}`);
    if (this.live.visit || this.cinema.playing || document.getElementById('huntbar')) return this.toast(`🎉 Stadtlevel ${level}!`, 'good');
    setTimeout(() => {
      if (!this.inGame || this.panel || this.cinema.playing || this.sceneQueue.length) return this.toast(`🎉 Stadtlevel ${level}! ${unlocked.slice(0, 2).join(', ')}`, 'good');
      this.openPanel(`Stadtlevel ${level}!`, h('div', {},
        h('p', {}, `Glückwunsch! Du erhältst ${num(got)} Münzen${this.city.energyOn ? ' und volle Energie' : ''}.`),
        unlocked.length || crops.length ? h('p', {}, h('b', {}, 'Neu freigeschaltet: '), [...unlocked, ...crops].join(', ')) : null,
        h('div', { class: 'btns' }, h('button', { class: 'btn good', onclick: () => this.closePanel() }, 'Weiter bauen'))));
    }, 500);
  }

  // ================================================================ Sonstige Fenster
  // ================================================================ Nachbarn (Firestore, Spark-Tarif, ohne Server)
  async socialApi(): Promise<NeighborApi | null> {
    try {
      const acc = await bridge()?.account?.();
      return acc ? new NeighborApi(acc) : null;
    } catch {
      return null;
    }
  }
  /** Nach dem Betreten der eigenen Stadt: Kurzansicht veröffentlichen und Post zählen (still, nur wenn angemeldet). */
  async socialStart(): Promise<void> {
    const api = await this.socialApi();
    if (!api) {
      if (this.pendingNeighbor && this.inGame) void this.neighborsPanel('find');
      return;
    }
    try {
      await this.publishCity(api);
      await this.loadInbox(api);
      if (this.pendingNeighbor && this.inGame && !this.visit) void this.neighborsPanel('find');
    } catch {
      /* offline oder Regeln noch nicht veröffentlicht: das Fenster zeigt es beim Öffnen */
    }
  }
  async publishCity(api: NeighborApi, force = false): Promise<void> {
    if (this.slot !== 'main' || this.city.creative) return;
    if (!force && Date.now() - this.publishedAt < 10 * 60_000) return;
    await api.putCity(toPublic(this.city.s, this.city.population(), Date.now()));
    this.publishedAt = Date.now();
  }
  async loadInbox(api: NeighborApi): Promise<void> {
    const all = await api.inbox();
    const today = utcDay(Date.now());
    this.inbox = all.filter((m) => !m.done && validMsg(m, Date.now()));
    this.badge('friends', this.inbox.length);
    // Erledigtes von gestern und früher aufräumen (die Regeln erlauben Löschen erst ab dem Folgetag)
    for (const m of all.filter((x) => (x.done || !validMsg(x, Date.now())) && x.day < today).slice(0, 20)) void api.remove(m.id).catch(() => undefined);
  }
  /** Immer die öffentliche easygames-Seite, auch in den Apps (dort wäre location z. B. appassets.local). */
  inviteLink(uid: string): string {
    return `${PUBLIC_URL}?nachbar=${encodeURIComponent(uid)}`;
  }

  shareLink(): void {
    const url = this.live.link(), nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    const text = `Besuch mich in ${this.city.s.name}! Mein Code: ${this.profile.code}`;
    if (nav.share) void nav.share({ title: 'Lumenau', text, url }).catch(() => undefined);
    else void navigator.clipboard?.writeText(url).then(() => this.toast('📋 Link kopiert. Schick ihn deinen Freunden!', 'good'), () => this.toast(url));
  }
  /** Freunde in Echtzeit: eigene Stadt öffnen, per Code beitreten, letzte Freunde. */
  liveTab(): HTMLElement {
    const inp = h('input', { type: 'text', id: 'live-code', maxlength: 8, placeholder: 'Code, z. B. K7M2QX', autocapitalize: 'characters', autocomplete: 'off', 'aria-label': 'Code der Stadt' }) as HTMLInputElement;
    const go = (): void => this.live.join(inp.value);
    inp.addEventListener('keydown', (e) => e.key === 'Enter' && go());
    const on = this.live.hosting, fr = this.profile.friends ?? [];
    const auto = h('input', { type: 'checkbox' }) as HTMLInputElement;
    auto.checked = this.settings.autoOnline;
    auto.addEventListener('change', () => { this.settings.autoOnline = auto.checked; this.applySettings(); });
    return h('div', { class: 'livetab' },
      h('section', { class: 'livecard' }, h('h3', {}, '🌐 Deine Stadt online öffnen'), h('p', {}, 'Freunde treten per Link oder Code von überall bei, auf Handy, PC und TV. Ihr seht euch in Echtzeit, helft euch und jagt zusammen Laternen.'),
        h('div', { class: 'code', id: 'live-mycode' }, ...this.profile.code!.split('').map((c) => h('b', {}, c))),
        h('div', { class: 'btns' }, h('button', { class: `btn ${on ? 'bad' : 'good'}`, id: 'btn-live-open', onclick: () => { if (on) this.live.leave(false); else this.live.open(); void this.neighborsPanel('live'); } }, on ? 'Wieder schließen' : 'Jetzt öffnen'), h('button', { class: 'btn alt', id: 'btn-live-share', onclick: () => this.shareLink() }, 'Einladung teilen')),
        h('label', { class: 'set' }, 'Beim Spielen immer für Freunde öffnen', auto)),
      h('section', { class: 'livecard' }, h('h3', {}, 'Freunde besuchen'), h('div', { class: 'joinrow' }, inp, h('button', { class: 'btn', id: 'btn-live-join', onclick: go }, 'Besuchen')),
        fr.length ? h('div', {}, ...fr.map((f) => h('div', { class: 'row' }, h('div', { class: 'big' }, '🏡'), h('div', { class: 'f' }, h('b', {}, f.name), h('small', {}, `${f.city} · ${f.code}`)), h('button', { class: 'btn', onclick: () => this.live.join(f.code) }, 'Besuchen'), h('button', { class: 'btn alt', 'aria-label': 'Entfernen', onclick: () => { this.profile.friends = fr.filter((x) => x !== f); this.saveProfile(); void this.neighborsPanel('live'); } }, '✕')))) : h('p', { class: 'meta' }, 'Hier erscheinen deine Freunde nach dem ersten Besuch.')));
  }
  async neighborsPanel(tab: 'live' | 'mine' | 'post' | 'find' = 'live'): Promise<void> {
    const tabs = h('div', { class: 'tabs' });
    const t = (id: typeof tab, label: string) => h('button', { class: `tab ${id === tab ? 'on' : ''}`, 'data-tab': id, onclick: () => void this.neighborsPanel(id) }, label);
    tabs.append(t('live', '🌐 Online'), t('mine', 'Nachbarn'), t('post', `📬 Post${this.inbox.length ? ` (${this.inbox.length})` : ''}`), t('find', 'Neue finden'));
    const body = h('div', {}, h('p', { class: 'meta' }, 'Lädt …'));
    if (tab === 'live') return this.openPanel('Freunde', this.liveTab(), true, true, tabs);
    this.openPanel('Freunde', body, true, true, tabs);
    const panel = this.panel;
    const show = (...els: HTMLElement[]) => {
      if (this.panel === panel) body.replaceChildren(...els);
    };
    if (this.city.creative || this.slot !== 'main') return show(h('p', {}, 'Im Kreativ-Sandkasten gibt es keine Nachbarn. In deiner eigenen Stadt geht es los.'));
    const b = bridge();
    if (!b?.account) return show(h('p', {}, 'Nachbarn gibt es in der easygames-Fassung mit Google-Anmeldung.'));
    const api = await this.socialApi();
    if (!api) {
      return show(h('div', {},
        h('p', {}, 'Melde dich einmal mit Google an. Dann siehst du die Städte anderer Spieler, besuchst sie, hilfst beim Wachsen und schickst Baumaterial.'),
        h('p', { class: 'meta' }, 'Andere sehen nur Stadtname, Wappen, Motto, Level, Einwohnerzahl und deine Gebäude. Dein Google-Name und deine E-Mail bleiben privat.'),
        h('div', { class: 'btns' }, h('button', { class: 'btn good', id: 'btn-social-login', onclick: async () => {
          await b.signIn?.();
          void this.neighborsPanel(tab);
        } }, 'Mit Google anmelden'))));
    }
    const retry = (e: unknown) => show(h('div', {},
      h('p', { style: 'color:#a12b22' }, e instanceof SocialError ? e.message : 'Das hat nicht geklappt.'),
      e instanceof SocialError && e.status === 403 ? h('p', { class: 'meta' }, 'Hinweis für den Betreiber: Die Regeln aus cloud/firestore.rules müssen in der Firebase-Konsole veröffentlicht sein.') : h('span'),
      h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: () => void this.neighborsPanel(tab) }, 'Nochmal versuchen'))));
    try {
      await this.publishCity(api);
      const mine = await api.neighbors();
      const isMine = new Set(mine.map((n) => n.uid));
      if (tab === 'mine') {
        const wrap = h('div', {});
        if (!mine.length) wrap.append(h('p', {}, 'Noch keine Nachbarn. Unter „Neue finden“ siehst du Städte anderer Spieler, oder du schickst jemandem deinen Einladungslink.'));
        for (const n of mine) {
          const left = this.city.helpsLeft(n.uid);
          wrap.append(h('div', { class: 'row', 'data-neighbor': n.uid }, h('div', { style: 'font-size:28px' }, '🏘️'),
            h('div', { class: 'f' }, h('b', {}, n.name || 'Nachbarstadt'), h('small', {}, `🤝 heute noch ${left}× helfen${this.city.canGift(n.uid) ? ' · 🎁 Geschenk möglich' : ''}`)),
            h('button', { class: 'btn', onclick: () => void this.startVisit(n.uid) }, 'Besuchen'),
            h('button', { class: 'btn alt', disabled: !this.city.canGift(n.uid), 'aria-label': 'Geschenk', onclick: () => this.giftDialog(n.uid, n.name) }, '🎁'),
            h('button', { class: 'btn alt', 'aria-label': 'Entfernen', onclick: async () => {
              try {
                await api.removeNeighbor(n.uid);
                void this.neighborsPanel('mine');
              } catch (e) {
                this.fail(e instanceof SocialError ? e.message : undefined);
              }
            } }, '✕')));
        }
        const link = this.inviteLink(api.uid);
        wrap.append(h('h3', {}, 'Einladungslink'),
          h('div', { class: 'row' }, h('input', { class: 'f', readonly: true, value: link, 'aria-label': 'Einladungslink', onclick: (e: Event) => (e.target as HTMLInputElement).select() }),
            h('button', { class: 'btn', onclick: () => {
              const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
              if (nav.share) void nav.share({ title: 'Lumenau', text: `Werde mein Nachbar in ${this.city.s.name}!`, url: link }).catch(() => undefined);
              else void navigator.clipboard?.writeText(link).then(() => this.toast('📋 Link kopiert.', 'good'));
            } }, 'Teilen')),
          h('p', { class: 'meta' }, `Pro Nachbar und Tag: ${NEIGHBOR_HELPS}× helfen und ein Geschenk. Wer dir hilft, bringt dir Münzen und Erfahrung.`));
        return show(wrap);
      }
      if (tab === 'post') {
        await this.loadInbox(api);
        const wrap = h('div', {});
        if (!this.inbox.length) wrap.append(h('p', {}, 'Keine neue Post. Nachbarn, die dich besuchen oder beschenken, erscheinen hier.'));
        else wrap.append(h('div', { class: 'btns' }, h('button', { class: 'btn good', id: 'btn-claim-all', onclick: async () => {
          for (const m of [...this.inbox]) if (m.type !== 'hello' && !(await this.claimMsg(api, m))) break;
          void this.neighborsPanel('post');
        } }, 'Alles annehmen')));
        for (const m of this.inbox) {
          const who = msgName(m);
          const text = m.type === 'visit' ? `${who} hat dir ${m.n}× geholfen.` : m.type === 'gift' ? `${who} schenkt dir ${GIFT_AMOUNT}× ${ITEM.get(m.item ?? '')?.name ?? 'Material'}.` : `${who} ist jetzt dein Nachbar.`;
          const icon = m.type === 'visit' ? '🤝' : m.type === 'gift' ? ITEM.get(m.item ?? '')?.icon ?? '🎁' : '👋';
          wrap.append(h('div', { class: 'row', 'data-msg': m.id }, h('div', { style: 'font-size:28px' }, icon), h('div', { class: 'f' }, h('b', {}, text)),
            m.type === 'hello' && !isMine.has(m.from)
              ? h('button', { class: 'btn', onclick: async () => {
                  try {
                    await api.addNeighbor(m.from, who, Date.now());
                    await this.claimMsg(api, m);
                  } catch (e) {
                    this.fail(e instanceof SocialError ? e.message : undefined);
                  }
                  void this.neighborsPanel('post');
                } }, 'Auch hinzufügen')
              : h('button', { class: 'btn good', onclick: async () => {
                  await this.claimMsg(api, m);
                  void this.neighborsPanel('post');
                } }, m.type === 'hello' ? 'OK' : 'Annehmen')));
        }
        return show(wrap);
      }
      // Neue finden: zuletzt gespielte Städte, dazu eine per Einladungslink geöffnete
      const list = (await api.recentCities(30)).filter((c) => c.uid !== api.uid && !isMine.has(c.uid));
      if (this.pendingNeighbor && this.pendingNeighbor !== api.uid && !isMine.has(this.pendingNeighbor)) {
        const inv = await api.getCity(this.pendingNeighbor);
        if (inv) list.unshift(inv);
      }
      this.pendingNeighbor = null;
      const wrap = h('div', {});
      if (!list.length) wrap.append(h('p', {}, 'Gerade keine weiteren Städte gefunden. Schick deinen Einladungslink an Freunde!'));
      for (const c of list.filter((x, i, a) => a.findIndex((y) => y.uid === x.uid) === i)) {
        wrap.append(h('div', { class: 'row', 'data-city': c.uid }, h('div', { style: 'font-size:28px' }, String(c.crest || '🏰').slice(0, 8)),
          h('div', { class: 'f' }, h('b', {}, String(c.name).slice(0, 24)), h('small', {}, `Level ${c.level} · ${num(Number(c.pop) || 0)} Einwohner${c.slogan ? ` · „${String(c.slogan).slice(0, 60)}“` : ''}`)),
          h('button', { class: 'btn alt', onclick: () => void this.startVisit(c.uid) }, 'Ansehen'),
          h('button', { class: 'btn good', onclick: async () => {
            try {
              await api.addNeighbor(c.uid, String(c.name), Date.now());
              await api.send(c.uid, 'hello', utcDay(Date.now()), this.city.s.name).catch(() => undefined);
              this.toast(`👥 ${String(c.name)} ist jetzt dein Nachbar.`, 'good');
            } catch (e) {
              this.fail(e instanceof SocialError ? e.message : undefined);
            }
            void this.neighborsPanel('find');
          } }, 'Hinzufügen')));
      }
      return show(wrap);
    } catch (e) {
      retry(e);
    }
  }

  /** Post annehmen: erst auf dem Server als erledigt markieren (verhindert doppeltes Annehmen, auch auf anderen Geräten), dann gutschreiben. */
  async claimMsg(api: NeighborApi, m: InboxMsg): Promise<boolean> {
    if (m.type === 'gift') {
      const can = this.city.canReceiveGift(m.item ?? '');
      if (!can.ok) {
        this.fail(can.msg);
        return false;
      }
    }
    try {
      await api.markDone(m.id);
    } catch (e) {
      this.fail(e instanceof SocialError ? e.message : undefined);
      return false;
    }
    if (m.type === 'visit') this.city.receiveVisit(m.n ?? 1);
    else if (m.type === 'gift') this.city.receiveGift(m.item ?? '');
    this.inbox = this.inbox.filter((x) => x.id !== m.id);
    this.badge('friends', this.inbox.length);
    this.saveNow();
    return true;
  }

  async startVisit(nid: string): Promise<void> {
    const api = await this.socialApi();
    if (!api) return;
    let pub: PublicCity | null;
    try {
      pub = await api.getCity(nid);
    } catch (e) {
      return this.fail(e instanceof SocialError ? e.message : undefined);
    }
    if (!pub) return this.fail('Diese Stadt gibt es nicht mehr.');
    this.saveNow();
    this.closePanel();
    this.setTool('normal');
    const vc = new City(visitState(pub, this.clock()), () => this.clock());
    this.visit = { nid, pub, city: vc };
    this.world.statusFor = (b) => (helpable(b.def) && b.state === 'done' && this.city.helpsLeft(nid) > 0 && !this.city.helpedToday(nid, b.uid) ? 'help' : undefined);
    this.world.setCity(vc);
    this.ui.classList.add('visiting');
    this.visitBar();
    this.audio.play('click');
  }
  visitBar(): void {
    const v = this.visit;
    if (!v) return;
    let bar = this.els.visitbar;
    if (!bar) {
      bar = this.els.visitbar = h('div', { id: 'visitbar' });
      this.ui.append(bar);
    }
    const left = this.city.helpsLeft(v.nid);
    bar.replaceChildren(
      h('div', { class: 'msg' }, h('b', {}, `${String(v.pub.crest || '🏰').slice(0, 8)} ${v.city.s.name}`), h('small', {}, ` · Level ${v.city.s.level}`), h('br'),
        h('small', {}, left ? `🤝 Tippe auf Gebäude mit 🤝 und hilf (noch ${left}× heute)` : '🤝 Heute hast du hier genug geholfen. Danke!')),
      h('button', { id: 'btn-visit-gift', disabled: !this.city.canGift(v.nid), onclick: () => this.giftDialog(v.nid, v.city.s.name) }, '🎁'),
      h('button', { class: 'ok', id: 'btn-visit-home', onclick: () => void this.endVisit() }, '🏠 Heim'));
  }
  helpAt(b: Building): void {
    const v = this.visit!;
    const d = BUILDING.get(b.def)!;
    if (!helpable(b.def) || b.state !== 'done') return this.toast(`${d.name}: Hier gibt es nichts zu helfen.`);
    const r = this.city.helpNeighbor(v.nid, b.uid);
    if (!r.ok) return this.fail(r.msg);
    this.floatAt(b.uid, '🤝 Geholfen!', 200);
    this.world.sync();
    this.visitBar();
  }
  /** Besuch beenden ohne Netz (z. B. beim Verlassen des Spiels). */
  closeVisit(): { nid: string; helped: number; name: string } | null {
    const v = this.visit;
    if (!v) return null;
    this.visit = null;
    this.world.statusFor = null;
    this.ui.classList.remove('visiting');
    this.els.visitbar?.remove();
    delete this.els.visitbar;
    this.world.setCity(this.city);
    this.world.sync();
    this.hud();
    this.saveNow();
    return { nid: v.nid, helped: NEIGHBOR_HELPS - this.city.helpsLeft(v.nid), name: v.city.s.name };
  }
  async endVisit(): Promise<void> {
    const r = this.closeVisit();
    if (!r || r.helped < 1) return;
    const api = await this.socialApi();
    try {
      await api?.send(r.nid, 'visit', utcDay(Date.now()), this.city.s.name, { n: r.helped });
      this.toast(`🤝 ${r.name} erfährt, dass du geholfen hast.`, 'good');
    } catch {
      /* Heute schon gemeldet (eine Besuchsnachricht pro Tag) oder offline: die eigene Belohnung bleibt. */
    }
  }
  giftDialog(nid: string, name: string): void {
    if (!this.city.canGift(nid)) return this.toast('Heute hast du dieser Stadt schon etwas geschenkt.');
    const g = h('div', { class: 'grid' });
    for (const id of GIFT_ITEMS) {
      const it = ITEM.get(id)!;
      g.append(h('button', { class: 'card', 'data-gift': id, onclick: async () => {
        const api = await this.socialApi();
        if (!api) return;
        try {
          await api.send(nid, 'gift', utcDay(Date.now()), this.city.s.name, { item: id });
        } catch (e) {
          return this.fail(e instanceof SocialError && e.status === 403 ? 'Heute schon verschenkt (oder die Nachbar-Regeln fehlen noch).' : e instanceof SocialError ? e.message : undefined);
        }
        this.city.markGifted(nid);
        this.audio.play('deliver');
        this.toast(`🎁 ${GIFT_AMOUNT}× ${it.name} an ${name} geschickt.`, 'good');
        this.scheduleSave();
        this.closePanel();
        this.visitBar();
      } }, h('div', { class: 'pic' }, it.icon), h('b', {}, it.name), h('div', { class: 'meta' }, `${GIFT_AMOUNT}× · kostet dich nichts`)));
    }
    this.openPanel(`🎁 Geschenk für ${name}`, h('div', {}, h('p', {}, 'Such ein Baumaterial aus. Einmal am Tag pro Nachbar, und es kostet dich nichts.'), g));
  }

  profilePanel(): void {
    const s = this.inGame ? this.city.s : null;
    const name = h('input', { type: 'text', maxlength: 24, value: this.profile.name, 'aria-label': 'Anzeigename' }) as HTMLInputElement;
    const city = h('input', { type: 'text', maxlength: 28, value: s?.name ?? '', 'aria-label': 'Stadtname' }) as HTMLInputElement;
    const slogan = h('input', { type: 'text', maxlength: 60, value: s?.slogan ?? '', placeholder: 'z. B. „Wo die Sonne zuerst lacht“', 'aria-label': 'Slogan' }) as HTMLInputElement;
    const crest = h('div', { class: 'seg' });
    let pick = s?.crest ?? this.profile.crest;
    const drawCrest = () => {
      crest.innerHTML = '';
      for (const c of CRESTS) crest.append(h('button', { class: c === pick ? 'on' : '', onclick: () => ((pick = c), drawCrest()) }, c));
    };
    drawCrest();
    const cloudHost = h('div', {});
    const body = h('div', {},
      this.lookPicker(), h('p', {}, h('b', {}, 'Dein Name')), name,
      s ? h('div', {}, h('p', {}, h('b', {}, 'Stadtname')), city, h('p', {}, h('b', {}, 'Slogan')), slogan) : null,
      h('p', {}, h('b', {}, 'Stadtwappen')), crest,
      s ? h('div', { class: 'kv', style: 'margin-top:12px' },
        h('span', {}, 'Level'), h('span', {}, String(s.level)),
        h('span', {}, 'Einwohner'), h('span', {}, num(this.city.population())),
        h('span', {}, 'Gebäude'), h('span', {}, String(s.buildings.length)),
        h('span', {}, 'Erfolge'), h('span', {}, `${s.achievements.length}/${ACHIEVEMENTS.length}`),
        h('span', {}, 'Gegründet'), h('span', {}, new Date(s.createdAt).toLocaleDateString('de-DE'))) : null,
      h('h3', {}, '☁️ Google-Speicherstand'), cloudHost,
      h('div', { class: 'btns' },
        h('button', { class: 'btn good', onclick: () => {
          this.profile = { ...this.profile, name: name.value.trim() || 'Bürgermeister:in', crest: pick };
          saveJSON(PROFILE_KEY, this.profile);
          if (s) {
            s.name = city.value.trim().slice(0, 28) || s.name;
            s.slogan = slogan.value.trim().slice(0, 60);
            s.crest = pick;
            this.scheduleSave();
          }
          this.closePanel();
          this.hud();
        } }, 'Speichern'),
        h('button', { class: 'btn alt', id: 'btn-profile-board', onclick: () => this.openBoard() }, '🏆 Rangliste'),
        h('button', { class: 'btn alt', onclick: () => this.exportData() }, '⬇️ Daten exportieren'),
        h('button', { class: 'btn bad', onclick: () => this.deleteData() }, '🗑️ Lokale Daten löschen')));
    this.openPanel('Profil', body);
    const cloud = document.getElementById('cloudMount');
    if (cloud) {
      cloud.classList.remove('hidden');
      cloudHost.append(cloud);
    } else cloudHost.append(h('p', { class: 'meta' }, 'Google-Speicher ist nur in der easygames-Fassung verfügbar.'));
  }
  exportData(): void {
    const data: Record<string, string | null> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith('lumenau.')) data[k] = localStorage.getItem(k);
    }
    const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' })), download: `lumenau-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
  }
  deleteData(): void {
    this.openPanel('Alle lokalen Daten löschen?', h('div', {},
      h('p', {}, 'Löscht Städte, Sicherungen, Profil und Einstellungen von Lumenau in diesem Browser. Cloud-Daten bei Google löschst du nach der Anmeldung im Google-Bereich. Das kann nicht rückgängig gemacht werden.'),
      h('div', { class: 'btns' },
        h('button', { class: 'btn bad', onclick: () => {
          this.inGame = false;
          const keys: string[] = [];
          for (let i = 0; i < localStorage.length; i++) if (localStorage.key(i)!.startsWith('lumenau.')) keys.push(localStorage.key(i)!);
          keys.forEach((k) => localStorage.removeItem(k));
          location.reload();
        } }, 'Endgültig löschen'),
        h('button', { class: 'btn alt', onclick: () => this.closePanel() }, 'Abbrechen'))));
  }

  settingsPanel(): void {
    const s = this.settings;
    const range = (label: string, key: 'music' | 'fx' | 'amb') => {
      const r = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: s[key], 'aria-label': label }) as HTMLInputElement;
      r.addEventListener('input', () => ((s[key] = Number(r.value)), this.applySettings()));
      return h('label', { class: 'set' }, label, r);
    };
    const check = (label: string, key: 'muted' | 'dayNight' | 'weather' | 'bubbles' | 'anim' | 'voice') => {
      const c = h('input', { type: 'checkbox', 'aria-label': label }) as HTMLInputElement;
      c.checked = s[key];
      c.addEventListener('change', () => ((s[key] = c.checked), this.applySettings()));
      return h('label', { class: 'set' }, label, c);
    };
    const q = h('select', { 'aria-label': 'Grafikqualität' }) as HTMLSelectElement;
    for (const [v, l] of [['auto', 'Automatisch'], ['low', 'Niedrig (schont Akku)'], ['medium', 'Mittel'], ['high', 'Hoch (Umgebungsverdeckung, 4K-Schatten)']]) q.append(h('option', { value: v, selected: s.quality === v }, l));
    q.addEventListener('change', () => ((s.quality = q.value as Settings['quality']), (this.fps.checked = false), (this.appliedQ = null), this.autoQ.q === 'low' && s.quality === 'auto' && (this.autoQ = { q: 'medium', res: 1 }), this.applySettings()));
    const modeSeg = h('div', { class: 'seg' });
    if (this.inGame && !this.city.creative) {
      for (const [m, l] of [['nostalgic', '⚡ Nostalgisch'], ['relaxed', '🌿 Entspannt']] as [Mode, string][])
        modeSeg.append(h('button', { class: this.city.s.mode === m ? 'on' : '', onclick: () => (this.city.setMode(m), this.scheduleSave(), this.hud(), this.settingsPanel()) }, l));
    }
    this.openPanel('Einstellungen', h('div', {},
      this.inGame && !this.city.creative ? h('div', {}, h('p', {}, h('b', {}, 'Spielweise')), modeSeg, h('p', { class: 'meta' }, 'Nostalgisch: Energie für Aktionen, lädt alle 3 Min. Entspannt: keine Energie, halbe Wartezeiten.')) : null,
      range('Musik', 'music'), range('Effekte', 'fx'), range('Umgebung', 'amb'), check('Stumm', 'muted'), check('Figuren in Szenen vorlesen', 'voice'),
      h('label', { class: 'set' }, 'Grafik', q), check('Tag und Nacht', 'dayNight'), check(`Wetter und Jahreszeiten (jetzt ${SEASON_LABEL[seasonOf(new Date())]})`, 'weather'), check('Sprechblasen der Bewohner', 'bubbles'), check('Animationen', 'anim'),
      h('div', { class: 'btns' },
        h('button', { class: 'btn alt', onclick: () => this.toggleFullscreen() }, '⛶ Vollbild'),
        h('button', { class: 'btn alt', onclick: () => this.helpPanel() }, '❓ Hilfe')),
      h('p', { class: 'meta' }, `Lumenau ${__APP_VERSION__} · Eine eigenständige Entwicklung von RicoReWi.`)));
  }

  helpPanel(): void {
    const p = (t: string, x: string): HTMLElement => h('p', {}, h('b', {}, t + ' '), x);
    this.openPanel('So funktioniert Lumenau', h('div', {},
      p('Häuser', 'bringen Einwohner und Miete. Tippe auf die Münze über dem Haus. Mehr Einwohner erlauben Gemeinschaftsgebäude und eingestelltes Personal.'),
      p('Felder und Tiere', 'liefern Zutaten. In der Spielweise „Nostalgisch“ welkt Reifes nach vielen Stunden und gibt nur noch die halbe Ernte. Wer oft erntet, verdient Meistersterne.'),
      p('Betriebe und Geschäfte', 'machen daraus Waren und Umsatz. Kunden am Schwarzen Brett zahlen am meisten.'),
      p('Lichtrausch', 'Fahre mit Finger oder Maus über Münzen, Sterne und Kisten am Boden. Je länger die Kette, desto größer der Bonus.'),
      p('Fundstücke', 'fallen beim Einsammeln ab. Fünf verschiedene ergeben eine Sammlung zum Eintauschen.'),
      p('Der Leuchtturm', 'ist das Herz der Geschichte. Bring Material hin, wenn über ihm das Symbol leuchtet.'),
      p('Freunde', 'besuchst du in Echtzeit per Link oder Code: helfen, schenken, Filialen eröffnen, Stellen übernehmen und Laternen jagen.'),
      p('Zeit', 'läuft weiter, wenn das Spiel zu ist. Die Stadt verfällt nie.'),
      h('h3', {}, 'Steuerung'),
      h('div', { class: 'kv' }, h('span', {}, 'Handy'), h('span', {}, 'Ein Finger schiebt, zwei zoomen, Tippen wählt'), h('span', {}, 'Maus'), h('span', {}, 'Ziehen schiebt, Mausrad zoomt'), h('span', {}, 'Tastatur, TV'), h('span', {}, 'Pfeile bewegen das Fadenkreuz, OK/Enter wählt, auf freiem Boden öffnet es das Befehlsmenü, Esc/Zurück geht zurück'), h('span', {}, 'Controller'), h('span', {}, 'Stick bewegt, A wählt, B zurück, X sammelt alles ein, Y dreht, LB/RB zoomt, Start öffnet das Befehlsmenü'), h('span', {}, 'Kürzel'), h('span', {}, 'B Bauen, T Straße, O Aufträge, L Aufgaben, M Menü, C Einsammeln, Q/E Kamera drehen, R Gebäude drehen')),
      h('p', { class: 'meta' }, 'Gespeichert wird automatisch auf diesem Gerät, mit Google-Anmeldung auch auf allen anderen.')));
  }

  toggleFullscreen(): void {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => this.toast('Vollbild wird hier nicht unterstützt.'));
  }

  fatal(msg: string): void {
    const el = h('div', { id: 'err' }, h('div', {},
      h('h2', {}, 'Hoppla!'), h('p', {}, msg),
      h('div', { class: 'btns', style: 'justify-content:center' },
        h('button', { class: 'btn good', onclick: () => location.reload() }, 'Neu laden'),
        h('button', { class: 'btn alt', onclick: () => void resetCaches() }, 'Cache leeren & neu laden'))));
    document.body.append(el);
  }
}

export async function resetCaches(): Promise<void> {
  try {
    const regs = (await navigator.serviceWorker?.getRegistrations()) ?? [];
    await Promise.all(regs.map((r) => r.unregister()));
    const keys = (await caches?.keys()) ?? [];
    await Promise.all(keys.filter((k) => k.startsWith('eg-lumenau-')).map((k) => caches.delete(k)));
  } catch {
    /* egal */
  }
  location.reload();
}
