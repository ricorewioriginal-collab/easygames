// Ablaufsteuerung und alle Menübildschirme: Start, Lobby, Modi, Spind, Herausforderungen, Statistik,
// Einstellungen, Gruppe/Freunde, Matchmaking, Ladebildschirm, Match, Ergebnis.
import { BACKS, EMOTES, GLIDERS, HATS, OUTFITS, PICKAXES, RARITY_LABEL, SKINS, VICTORY_POSES } from '../../shared/src/cosmetics';
import { HEROES, heroOfOutfit } from '../../shared/src/heroes';
import { DEFAULT_MAP, MAP, MAPS, POIS, mapById } from '../../shared/src/mapdef';
import { activateMap, currentMap, fetchHeights, mapThumb } from './core/maps';
import { MAX_LEVEL, levelFromXp } from '../../shared/src/progression';
import { MODES, isLive, rankDelta, rankOf, rankSkill, RANK_COLORS, type ModeId } from '../../shared/src/modes';
import { icon } from './ui/icons';
import { defaultConfig, type Cosmetics, type MatchConfig, type PlacementResult, type TeamSize } from '../../shared/src/types';
import { audio } from './audio/audio';
import { clear, fmtTime, h, hex, isTouchDevice } from './core/dom';
import { profile, type MatchSummary } from './core/profile';
import { DEFAULT_SETTINGS, KEY_ACTIONS, keyLabel, settings, type KeyAction, type Settings } from './core/settings';
import { load, save } from './core/storage';
import { Game } from './game/game';
import type { Session } from './game/session';
import { LocalTransport } from './net/local';
import { LIVE_CODES, P2PHost, peekLive, guestSocket, isCode, normCode } from './net/p2p';
import { OnlineClient, serverHttpUrl, type LeaderEntry, type LobbyMsg, type PartyMember, type PrivateLobby } from './net/online';
import { LobbyStage } from './render/preview';
import { preloadHumans } from './render/humans';
import { preloadBuggy } from './render/cars';
import { loadSurfaces } from './render/surfaces';
import type { Renderer3D } from './render/renderer';
import { confirmDialog, toast } from './ui/overlays';

type Kind = 'offline' | 'public' | 'private';

interface ModeChoice {
  mode: ModeId;
  kind: Kind;
  teamSize: TeamSize;
  build: boolean;
  players: number;
  botSkill: number;
  zone: 'normal' | 'fast';
  time: 'random' | 'day' | 'evening' | 'night';
  weather: 'random' | 'clear' | 'rain' | 'fog';
  /** Insel (mapdef.ts) */
  map: string;
}

const DEFAULT_MODE: ModeChoice = { mode: 'br', kind: 'offline', teamSize: 1, build: true, players: 60, botSkill: 1, zone: 'normal', time: 'random', weather: 'random', map: DEFAULT_MAP };
const TEAM_LABEL: Record<number, string> = { 1: 'Solo', 2: 'Duo', 4: 'Squad' };

interface Friend {
  id: string;
  name: string;
}

/** Adresse für Einladungen – Mehrspieler-Regel (easygames CLAUDE.md): immer die easygames-Homepage, nie die eigene
 *  Adresse (Android-App appassets…, lokal, Heimnetz, Spiegel), damit der Link auf jeder Plattform gleich funktioniert. */
const PUBLIC_GAME = 'https://ricorewioriginal-collab.github.io/easygames/riftzone/app/';
function inviteBase(): string {
  const cfg = (window as unknown as { EASYGAMES_PUBLIC_BASE?: string }).EASYGAMES_PUBLIC_BASE;
  if (cfg) return new URL('riftzone/app/', cfg.endsWith('/') ? cfg : cfg + '/').href;
  return PUBLIC_GAME;
}

export class App {
  private readonly ui: HTMLElement;
  private readonly stage: LobbyStage;
  private screen: HTMLElement | null = null;
  private game: Game | null = null;
  mode: ModeChoice;
  private readonly online = new OnlineClient();
  private onlineState: 'off' | 'connecting' | 'open' | 'closed' = 'off';
  private party: { code: string; members: PartyMember[] } | null = null;
  private priv: PrivateLobby | null = null;
  private queue: { count: number; needed: number; wait: number } | null = null;
  private presence = new Map<string, { online: boolean; inMatch: boolean; name: string }>();
  private friends: Friend[];
  private current: () => void = () => undefined;
  /** Online ohne eigenen Server: Raum auf einem Gerät (Gastgeber) oder beigetreten (Gast) */
  private p2p: { role: 'host' | 'guest'; code: string; host: P2PHost | null } | null = null;
  private p2pAsk = 0;

  constructor(private readonly R: Renderer3D) {
    this.ui = document.getElementById('ui')!;
    void preloadHumans();
    preloadBuggy().catch((e) => console.warn('Buggy nicht geladen', e));
    this.stage = new LobbyStage(R);
    void loadSurfaces(R.profile.name === 'high' || R.profile.name === 'ultra', R.profile.name !== 'low');
    this.mode = { ...DEFAULT_MODE, ...load<Partial<ModeChoice>>('mode', {}), kind: 'offline' };   // Start immer offline mit Bots; online wählt man im Menü
    if (!MODES[this.mode.mode]) this.mode.mode = 'br';
    if (this.mode.mode === 'br' && !this.mode.build) this.mode.mode = 'zero';   // alte Einstellung „ohne Bauen“
    this.mode.map = mapById(this.mode.map).id;
    this.watchLive();
    this.friends = load<Friend[]>('friends', []);
    this.online.onStatus = (s, reason) => {
      this.onlineState = s;
      if (s === 'closed' && this.live) return this.liveClosed();
      if (s === 'closed' && reason && this.mode.kind !== 'offline') toast(`Server: ${reason}`);
      if (s === 'closed') {
        this.party = null;
        this.priv = null;
        this.queue = null;
      }
      this.refresh();
    };
    this.online.onLobby = (m) => this.onLobbyMsg(m);
    this.online.socketFactory = (url) => {
      const [, role, code] = url.split(':');
      return role === 'host' && this.p2p?.host ? this.p2p.host.local() : guestSocket(code ?? '');
    };
    const qs = new URLSearchParams(location.search);
    const room = normCode(qs.get('room') ?? '');
    if (isCode(room)) setTimeout(() => this.joinRoom(room), 0);
    const liveQ = qs.get('live');
    if (liveQ !== null) this.autoLive = liveQ === 'meet' ? 'meet' : 'live';
    setInterval(() => this.ensureRoomLobby(), 5000);   // nach einem Match die Raum-Lobby wieder anlegen bzw. beitreten
    const srv = qs.get('server');
    if (srv) settings.set('serverUrl', srv);
    const join = qs.get('party');
    if (join && settings.data.serverUrl) {
      this.connectOnline();
      setTimeout(() => this.online.send({ t: 'party.join', code: join.toUpperCase() }), 1200);
    }
    this.applyAccess();
    settings.onChange(() => this.applyAccess());
  }

  private applyAccess(): void {
    document.body.classList.toggle('reduced', settings.data.reducedMotion);
    document.documentElement.style.setProperty('--ts', String(settings.data.textScale));
  }

  private set(el: HTMLElement): void {
    this.screen?.remove();
    this.screen = el;
    this.ui.appendChild(el);
    document.body.classList.toggle('acc', !!el.querySelector('.lbot'));
    el.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => audio.play('click'));
      b.addEventListener('pointerenter', () => audio.play('hover'));
    });
  }

  private refresh(): void {
    if (!this.game) this.current();
  }

  // ---------------- Start ----------------

  private autoLive: 'live' | 'meet' | null = null;

  showTitle(): void {
    this.stage.setCosmetics(this.lookCos());
    this.stage.offsetX = 0;
    this.stage.offsetY = -0.5;
    this.stage.start();
    let gone = false;
    const go = (): void => {
      if (gone) return;
      gone = true;
      audio.unlock();
      audio.setMusic('menu');
      this.showLobby();
      if (this.autoLive) void this.goLive(this.autoLive);
      this.autoLive = null;
    };
    const el = h(
      'div',
      { class: 'screen title', onclick: go, onkeydown: go, tabindex: '0' },
      h('div', { class: 'logo big' }, h('img', { src: 'assets/logo.webp', alt: 'RIFTZONE' })),
      h('p', { class: 'claim' }, 'Abspringen. Plündern. Bauen. Überleben.'),
      h('div', { class: 'grow' }),
      h('button', { class: 'btn primary' }, isTouchDevice() ? 'Tippen zum Starten' : 'Starten'),
      h('p', { class: 'fine' }, 'Ein eigenständiges Battle Royale von easygames'),
    );
    this.set(el);
    if (settings.data.serverUrl) this.connectOnline();
  }

  /** eigenes Aussehen; nach einem Sieg mit Siegerkrone */
  private lookCos(): Cosmetics {
    return profile.data.crown ? { ...profile.data.cos, hat: 5 } : profile.data.cos;
  }

  // ---------------- Lobby ----------------

  private chip(): HTMLElement {
    const L = profile.levelInfo;
    return h(
      'button',
      { class: 'chip', onclick: () => this.showPass(), title: 'Riftpass' },
      h('span', { class: 'lvl' }, String(L.level)),
      h('span', { class: 'col' }, h('b', null, profile.data.name, profile.data.crown ? h('i', { class: 'cr', html: icon('crown') }) : ''), h('span', { class: 'xpbar' }, h('i', { style: `width:${L.level >= MAX_LEVEL ? 100 : (L.into / L.need) * 100}%` }))),
    );
  }

  /** Kopfzeile aller Menüseiten: Logo, Reiter, Spielerkarte */
  private head(active: 'play' | 'hero' | 'locker' | 'pass' | 'stats' | 'set'): HTMLElement {
    const tab = (id: typeof active, ic: string, label: string, fn: () => void): HTMLElement => h('button', { class: `tab ${active === id ? 'on' : ''}`, onclick: fn, html: icon(ic) }, h('span', null, label));
    return h(
      'div',
      { class: 'lhead' },
      h('button', { class: 'logo', onclick: () => (location.href = '../../'), title: 'Alle Spiele' }, h('img', { src: 'assets/logo.webp', alt: 'RIFTZONE' })),
      h(
        'div',
        { class: 'ltabs' },
        tab('play', 'build', 'Spielen', () => this.showLobby()),
        tab('hero', 'hero', 'Helden', () => this.showLocker('hero')),
        tab('locker', 'bag', 'Spind', () => this.showLocker()),
        tab('pass', 'crown', 'Riftpass', () => this.showPass()),
        tab('stats', 'people', 'Karriere', () => this.showStats()),
        tab('set', 'gear', 'Optionen', () => this.showSettings(() => this.showLobby())),
      ),
      this.chip(),
    );
  }

  private subline(): string {
    const m = this.mode;
    if (this.p2p && !this.live) return `Raum ${this.p2p.code} · ${this.onlineState === 'open' ? `${this.priv?.members.length ?? 1} dabei` : 'verbinde …'}`;
    if (m.kind === 'public') return 'Online · Matchmaking';
    if (m.mode === 'ranked') return rankOf(profile.data.rank ?? 0).label;
    return `${mapById(m.map).name} · ${Math.min(m.players, MODES[m.mode].maxPlayers)} Rifter · Bots ${['leicht', 'normal', 'schwer'][m.botSkill]}`;
  }

  showLobby(): void {
    this.current = () => this.showLobby();
    this.ensureRoomLobby();
    this.stage.setCosmetics(this.lookCos());
    const others = this.party ? this.party.members.filter((m) => m.id !== this.online.myId) : (this.priv?.members.filter((m) => m.id !== this.online.myId) ?? []);
    this.stage.setMates(others.map((m, i) => m.cos ?? { ...profile.data.cos, hat: 0, outfit: [1, 5, 3][i % 3]! }));
    this.stage.yaw = Math.PI + 0.35;
    this.stage.offsetX = innerHeight < 520 ? 0.75 : 0;
    this.stage.offsetY = 0.3;
    this.stage.holding = -1;
    this.stage.start();
    const m = this.mode;
    const R = MODES[m.mode];
    const chals = profile.challenges();
    const open = chals.filter((c) => !c.done);
    const c = open[0] ?? chals[0]!;
    const sizes = R.sizes;
    const el = h(
      'div',
      { class: 'screen lob' },
      this.head('play'),
      h('div', { class: 'grow' }),
      h(
        'div',
        { class: 'lbot' },
        h(
          'button',
          { class: 'livebar', onclick: () => void this.goLive('live') },
          h('span', { class: 'dot', html: icon('live') }),
          h('span', { class: 'tx' }, h('b', null, 'Live-Insel'), h('small', null, '🌐 Online: jetzt mit allen spielen, die da sind')),
          h('span', { class: 'go' }, 'Los'),
        ),
        h(
          'button',
          { class: 'quest', onclick: () => this.showPass() },
          h('span', { class: 'col grow' }, h('b', null, c.text), h('span', { class: 'bar' }, h('i', { style: `width:${(c.progress / c.goal) * 100}%` }))),
          h('small', null, c.done ? 'Erledigt' : `${Math.floor(c.progress)}/${c.goal}`),
          h('em', null, `${chals.length - open.length}/${chals.length}`),
        ),
        h(
          'div',
          { class: 'mrow' },
          h(
            'button',
            { class: 'mcard', style: `background-image:url(assets/modes/${m.mode}.webp)`, onclick: () => this.showModes() },
            h('span', { class: 'mt' }, h('small', null, R.tag), h('b', null, R.name), h('span', null, this.subline())),
            h('span', { class: 'chg' }, 'Ändern'),
          ),
          h('button', { class: 'team', onclick: () => this.showParty(), title: 'Freunde', html: icon('people') }, h('span', null, this.p2p ? this.p2p.code : 'Freunde')),
        ),
        h(
          'div',
          { class: 'prow' },
          sizes.length > 1 && m.kind !== 'private'
            ? h('div', { class: 'seg' }, sizes.map((n) => h('button', { class: m.teamSize === n ? 'on' : '', onclick: () => ((this.mode = { ...this.mode, teamSize: n }), save('mode', this.mode), this.showLobby()) }, TEAM_LABEL[n]!)))
            : h('div', { class: 'seg one' }, h('span', null, TEAM_LABEL[m.teamSize]!)),
          h('button', { class: 'btn primary', onclick: () => this.play() }, this.playLabel()),
        ),
      ),
    );
    this.set(el);
  }

  /** Freunde und Gruppe als Fenster über der Lobby */
  showParty(): void {
    this.current = () => this.showParty();
    this.stage.offsetY = 0;
    this.set(
      h(
        'div',
        { class: 'screen lob' },
        this.head('play'),
        h('div', { class: 'content' }, h('div', { class: 'sheet scroll' }, h('div', { class: 'row nw' }, h('h2', { class: 'grow' }, 'Mit Freunden spielen'), h('button', { class: 'btn small', onclick: () => this.showLobby() }, 'Fertig')), h('p', { class: 'muted' }, '🌐 Online: Ein Gerät eröffnet den Raum, alle anderen treten per Code oder Link von überall bei.'), this.partyPanel())),
      ),
    );
  }

  // ---------------- Riftpass ----------------

  showPass(): void {
    this.current = () => this.showPass();
    this.stage.offsetX = 0;
    this.stage.offsetY = 0.3;
    this.stage.setCosmetics(this.lookCos());
    const L = profile.levelInfo;
    const kinds = [
      ['outfit', 'Outfit', OUTFITS.filter((o) => heroOfOutfit(o.id) === 0).map((o) => ({ id: o.id, name: o.name, level: o.level, color: o.colors[0], color2: o.colors[2] }))],
      ['hat', 'Kopf', HATS],
      ['back', 'Rücken', BACKS],
      ['glider', 'Gleiter', GLIDERS],
      ['pickaxe', 'Spitzhacke', PICKAXES],
      ['emote', 'Emote', EMOTES.map((e) => ({ ...e, color: 0x3ff2ff }))],
      ['victory', 'Siegerpose', VICTORY_POSES.map((e) => ({ ...e, color: 0xffb02e }))],
    ] as const;
    const all: { kind: string; label: string; id: number; name: string; level: number; color: number; color2?: number }[] = [];
    for (const [kind, label, list] of kinds) for (const o of list as readonly { id: number; name: string; level: number; color: number; color2?: number }[]) if (o.level > 1) all.push({ kind, label, ...o });
    all.sort((a, b) => a.level - b.level);
    const track = h(
      'div',
      { class: 'track' },
      all.map((o) => {
        const got = o.level <= L.level;
        const cosKind = o.kind !== 'emote';
        return h(
          'button',
          {
            class: `tier ${got ? 'got' : ''}`,
            style: `--c:${hex(o.color)};--c2:${hex(o.color2 ?? o.color)}`,
            onclick: () => {
              if (o.kind === 'outfit') this.stage.setCosmetics({ ...profile.data.cos, outfit: o.id });
              else if (o.kind === 'emote') this.stage.playEmote(o.id);
              else if (cosKind) this.stage.setCosmetics({ ...this.lookCos(), [o.kind]: o.id });
            },
          },
          h('span', { class: 'sw' }, h('img', { src: `assets/skins/${{ outfit: 'o', hat: 'h', back: 'b', glider: 'g', pickaxe: 'p', emote: 'e', victory: 'e' }[o.kind]}${o.kind === 'victory' ? EMOTES.findIndex((e) => e.anim === VICTORY_POSES[o.id]!.anim) : o.id}.webp`, alt: '', loading: 'lazy' })),
          h('b', null, o.name),
          h('small', null, o.label),
          h('em', { html: got ? '' : icon('lock') }, got ? `Stufe ${o.level} ✓` : ` Stufe ${o.level}`),
        );
      }),
    );
    const el = h(
      'div',
      { class: 'screen lob' },
      this.head('pass'),
      h('div', { class: 'grow' }),
      h(
        'div',
        { class: 'sheet' },
        h('div', { class: 'row' }, h('span', { class: 'lvl' }, String(L.level)), h('span', { class: 'col grow' }, h('b', null, 'Riftpass'), h('span', { class: 'xpbar' }, h('i', { style: `width:${L.level >= MAX_LEVEL ? 100 : (L.into / L.need) * 100}%` }))), h('small', { class: 'muted' }, L.level >= MAX_LEVEL ? 'Höchststufe' : `${L.into} / ${L.need} EP`)),
        track,
        h('h3', null, 'Aufträge'),
        h('div', { class: 'quests' }, profile.challenges().map((c) => h('div', { class: `quest ${c.done ? 'done' : ''}` }, h('em', null, c.weekly ? 'Woche' : 'Heute'), h('span', { class: 'col grow' }, h('b', null, c.text), h('span', { class: 'bar' }, h('i', { style: `width:${(c.progress / c.goal) * 100}%` }))), h('small', null, c.done ? '✓' : `+${c.xp} EP`)))),
      ),
    );
    this.set(el);
    requestAnimationFrame(() => {
      const next = track.querySelector('.tier:not(.got)') as HTMLElement | null;
      if (next) track.scrollLeft = Math.max(0, next.offsetLeft - 120);
    });
  }

  private playLabel(): string {
    if (this.mode.kind === 'public' && this.party && !this.isLeader()) return this.myReady() ? 'Bereit ✓' : 'Bereit';
    if (this.mode.kind === 'private') return this.priv ? (this.priv.host === this.online.myId ? 'Match starten' : 'Warte auf Host') : 'Lobby erstellen';
    return 'Spielen';
  }

  private isLeader(): boolean {
    return !!this.party?.members.find((m) => m.id === this.online.myId && m.leader);
  }

  private myReady(): boolean {
    return !!this.party?.members.find((m) => m.id === this.online.myId)?.ready;
  }

  private partyPanel(): HTMLElement {
    const box = h('div', { class: 'panel col', style: 'padding:14px' }, h('h3', null, 'Gruppe & Freunde'));
    if (this.p2p) return this.roomPanel(box);
    if (!settings.data.serverUrl) {
      const inp = h('input', { type: 'text', placeholder: 'Raumcode', maxlength: '5', style: 'width:110px;text-transform:uppercase' }) as HTMLInputElement;
      box.append(
        h('div', { class: 'row' }, h('button', { class: 'btn small rift', onclick: () => void this.openRoom() }, 'Raum eröffnen')),
        h('div', { class: 'row' }, inp, h('button', { class: 'btn small', onclick: () => this.joinRoom(normCode(inp.value)) }, 'Beitreten')),
        h('button', { class: 'btn small ghost', onclick: () => this.showSettings(() => this.showLobby(), 'online') }, 'Eigenen Server einrichten'),
      );
      return box;
    }
    if (this.onlineState !== 'open') {
      box.append(h('p', { class: 'muted', style: 'margin:0' }, this.onlineState === 'connecting' ? 'Verbinde mit dem Server …' : 'Nicht verbunden.'), h('button', { class: 'btn small', onclick: () => this.connectOnline() }, 'Verbinden'));
      return box;
    }
    if (this.party) {
      box.append(
        h('div', { class: 'row' }, h('span', null, 'Gruppencode '), h('b', { style: 'font-size:1.3rem;letter-spacing:.15em' }, this.party.code)),
        ...this.party.members.map((m) => h('div', { class: 'row' }, h('b', { class: 'grow' }, m.name, m.leader ? ' ★' : ''), h('small', { class: 'muted' }, `Stufe ${m.level}`), h('span', { class: 'tag' }, m.ready || m.leader ? 'bereit' : 'wartet'))),
        h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => this.copyInvite() }, 'Einladung kopieren'), h('button', { class: 'btn small danger', onclick: () => this.online.send({ t: 'party.leave' }) }, 'Verlassen')),
      );
    } else {
      const inp = h('input', { type: 'text', placeholder: 'Code', maxlength: '6', style: 'width:110px;text-transform:uppercase' }) as HTMLInputElement;
      box.append(
        h('div', { class: 'row' }, h('button', { class: 'btn small rift', onclick: () => this.online.send({ t: 'party.create' }) }, 'Gruppe erstellen')),
        h('div', { class: 'row' }, inp, h('button', { class: 'btn small', onclick: () => inp.value.trim() && this.online.send({ t: 'party.join', code: inp.value.trim().toUpperCase() }) }, 'Beitreten')),
      );
    }
    // Freunde
    const fl = h('div', { class: 'col', style: 'gap:6px;margin-top:8px' });
    fl.append(h('small', { class: 'muted' }, `Deine Spieler-ID: ${profile.data.id.slice(0, 8)}`));
    for (const f of this.friends) {
      const p = this.presence.get(f.id);
      fl.append(
        h(
          'div',
          { class: 'row' },
          h('span', { style: `width:8px;height:8px;border-radius:50%;background:${p?.online ? (p.inMatch ? 'var(--amber)' : 'var(--hp)') : '#555'}` }),
          h('span', { class: 'grow' }, p?.name || f.name),
          p?.online && !p.inMatch && this.party ? h('button', { class: 'btn small ghost', onclick: () => this.online.send({ t: 'invite', to: f.id }) }, 'Einladen') : h('small', { class: 'muted' }, p?.online ? (p.inMatch ? 'im Match' : 'online') : 'offline'),
          h('button', { class: 'btn small ghost', title: 'Entfernen', onclick: () => this.removeFriend(f.id) }, '✕'),
        ),
      );
    }
    const fin = h('input', { type: 'text', placeholder: 'Spieler-ID (8 Zeichen)', style: 'width:160px' }) as HTMLInputElement;
    fl.append(h('div', { class: 'row' }, fin, h('button', { class: 'btn small', onclick: () => this.addFriend(fin.value) }, 'Freund hinzufügen')));
    box.append(fl);
    return box;
  }

  // ---------------- Raum ohne Server ----------------

  private roomPanel(box: HTMLElement): HTMLElement {
    const r = this.p2p!;
    box.append(
      h('div', { class: 'row' }, h('span', null, 'Raumcode '), h('b', { style: 'font-size:1.3rem;letter-spacing:.15em' }, r.code)),
      h('small', { class: 'muted' }, r.role === 'host' ? 'Dein Gerät ist der Server. Lass das Spiel geöffnet, solange gespielt wird.' : 'Der Gastgeber startet das Match.'),
    );
    if (this.onlineState !== 'open') box.append(h('p', { class: 'muted', style: 'margin:0' }, this.onlineState === 'connecting' ? 'Verbinde …' : 'Nicht verbunden.'));
    if (this.priv) box.append(...this.priv.members.map((m) => h('div', { class: 'row' }, h('b', { class: 'grow' }, m.name, m.leader ? ' ★' : ''), h('small', { class: 'muted' }, `Stufe ${m.level}`))));
    box.append(h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => this.copyRoomInvite() }, 'Einladung kopieren'), h('button', { class: 'btn small danger', onclick: () => this.leaveRoom() }, 'Raum verlassen')));
    return box;
  }

  private async openRoom(): Promise<void> {
    if (this.p2p) return;
    this.online.disconnect();
    const host = new P2PHost(currentMap().heights, MAP.id);
    host.onError = (msg) => {
      toast(msg, 4000);
      this.leaveRoom();
    };
    this.p2p = { role: 'host', code: '…', host };
    this.onlineState = 'connecting';
    this.refresh();
    try {
      this.p2p.code = await host.listen();
    } catch (e) {
      host.stop();
      if (this.p2p?.host === host) this.p2p = null;
      this.onlineState = 'off';
      toast(`Raum konnte nicht eröffnet werden: ${(e as Error).message}`, 4000);
      this.refresh();
      return;
    }
    if (this.p2p?.host !== host) return;
    this.setMode('private');
    this.connectOnline();
  }

  private joinRoom(code: string): void {
    if (!isCode(code)) {
      toast('Bitte den 5-stelligen Raumcode eingeben');
      return;
    }
    this.leaveRoom(false);
    this.online.disconnect();
    this.p2p = { role: 'guest', code, host: null };
    this.setMode('private');
    this.connectOnline();
  }

  private leaveRoom(reconnect = true): void {
    if (!this.p2p) return;
    const r = this.p2p;
    this.p2p = null;
    if (this.mode.kind !== 'offline') this.setMode('offline');
    this.online.disconnect();
    r.host?.stop();
    this.onlineState = 'off';
    this.party = null;
    this.priv = null;
    this.queue = null;
    if (reconnect && settings.data.serverUrl) this.connectOnline();
    this.refresh();
  }

  private setMode(kind: Kind): void {
    this.mode = { ...this.mode, kind };
    save('mode', this.mode);
  }

  /** Im Raum gibt es genau eine private Lobby mit dem Raumcode: der Gastgeber legt sie (nach jedem Match neu) an, Gäste treten bei. */
  private ensureRoomLobby(): void {
    const r = this.p2p;
    if (!r || this.live || this.onlineState !== 'open' || this.priv || this.game || Date.now() - this.p2pAsk < 4000) return;
    this.p2pAsk = Date.now();
    if (r.role === 'host') {
      const c = this.matchConfig();
      this.online.send({ t: 'private.create', code: r.code, cfg: { mode: c.mode, teamSize: c.teamSize, build: c.build, maxPlayers: c.maxPlayers, fillBots: true, botSkill: c.botSkill, zoneScale: c.zoneScale } });
    } else this.online.send({ t: 'private.join', code: r.code });
  }

  private copyRoomInvite(): void {
    if (!this.p2p) return;
    const code = this.p2p.code;
    const url = `${inviteBase()}?room=${code}`;
    navigator.clipboard?.writeText(url).then(
      () => toast('Einladungslink kopiert'),
      () => toast(`Raumcode: ${code}`),
    );
  }

  private addFriend(id: string): void {
    const v = id.trim().toLowerCase();
    if (!/^[0-9a-f]{8,24}$/.test(v)) {
      toast('Bitte eine gültige Spieler-ID eingeben');
      return;
    }
    if (this.friends.some((f) => f.id.startsWith(v))) return;
    this.friends.push({ id: v, name: `Spieler ${v.slice(0, 4)}` });
    save('friends', this.friends);
    this.online.send({ t: 'friends', ids: this.friends.map((f) => f.id) });
    this.refresh();
  }

  private removeFriend(id: string): void {
    this.friends = this.friends.filter((f) => f.id !== id);
    save('friends', this.friends);
    this.refresh();
  }

  private copyInvite(): void {
    if (!this.party) return;
    const url = `${inviteBase()}?server=${encodeURIComponent(settings.data.serverUrl)}&party=${this.party.code}`;
    navigator.clipboard?.writeText(url).then(
      () => toast('Einladungslink kopiert'),
      () => toast(`Code: ${this.party!.code}`),
    );
  }

  // ---------------- Modi ----------------

  showModes(more = false): void {
    this.current = () => this.showModes(more);
    this.stage.offsetX = 0;
    const m = this.mode;
    const put = (o: Partial<ModeChoice>): void => {
      this.mode = { ...this.mode, ...o };
      save('mode', this.mode);
    };
    const pick = (id: ModeId): void => {
      if (isLive(id)) return void this.goLive(id as 'live' | 'meet');
      const R = MODES[id];
      put({ mode: id, build: R.build, players: R.players, teamSize: R.sizes.includes(this.mode.teamSize) ? this.mode.teamSize : R.sizes[0]!, ...(this.mode.kind === 'public' ? { kind: 'offline' as const } : {}) });
      this.p2pAsk = 0;
      this.showLobby();
    };
    const tile = (id: ModeId, wide = false): HTMLElement =>
      h(
        'button',
        { class: `mtile ${wide ? 'wide' : ''} ${m.mode === id ? 'on' : ''} ${isLive(id) ? 'lv' : ''}`, style: `background-image:url(assets/modes/${id}.webp)`, onclick: () => pick(id) },
        h('span', { class: 'mt' }, h('small', { html: isLive(id) ? icon('live') : '' }, isLive(id) ? ' Live · 🌐 Online' : MODES[id].tag), h('b', null, MODES[id].name), h('span', null, MODES[id].text)),
      );
    const opt = <K extends keyof ModeChoice>(k: K, v: ModeChoice[K], label: string, disabled = false): HTMLElement =>
      h('button', { class: `btn small ${m[k] === v ? 'sel' : ''}`, disabled, onclick: () => (put({ [k]: v } as Partial<ModeChoice>), k === 'kind' && v !== 'offline' ? this.connectOnline() : 0, this.showModes(true)) }, label);
    const maxP = MODES[m.mode].maxPlayers;
    const el = h(
      'div',
      { class: 'screen lob dim' },
      this.head('play'),
      h(
        'div',
        { class: 'scroll mlist' },
        h('h3', { class: 'mhead' }, 'Insel wählen'),
        h(
          'div',
          { class: 'maprow' },
          MAPS.map((mp) => {
            const card = h(
              'button',
              { class: `mapcard th-${mp.theme} ${m.map === mp.id ? 'on' : ''}`, onclick: () => (put({ map: mp.id }), this.showModes(more)) },
              h('span', { class: 'thumb' }),
              h('span', { class: 'mt' }, h('small', null, mp.tag), h('b', null, mp.name), h('span', null, mp.text)),
            );
            // Kartenbild nachladen (echte Insel aus Höhenkarte und Geländefarben)
            void mapThumb(mp.id).then((u) => ((card.firstElementChild as HTMLElement).style.backgroundImage = `url(${u})`));
            return card;
          }),
        ),
        h('small', { class: 'muted' }, 'Live-Insel und Online-Suche spielen immer auf Aurelia, Freundesräume auf der Insel des Gastgebers.'),
        h('h3', { class: 'mhead' }, 'Modus'),
        h('div', { class: 'mgrid' }, tile('live', true), tile('br', true), tile('zero'), tile('reload'), tile('blitz'), tile('ranked'), tile('meet', true)),
        h('button', { class: 'btn small', onclick: () => this.showModes(!more) }, more ? 'Eigene Regeln schließen' : 'Eigene Regeln'),
        more
          ? h(
              'div',
              { class: 'sheet col' },
              h('h3', null, `Rifter: ${Math.min(maxP, m.players)}`),
              (() => {
                const r = h('input', { type: 'range', min: '10', max: String(maxP), step: '1', value: String(Math.min(maxP, m.players)) }) as HTMLInputElement;
                r.oninput = () => {
                  this.mode.players = Number(r.value);
                  (r.previousElementSibling as HTMLElement).textContent = `Rifter: ${r.value}`;
                };
                r.onchange = () => save('mode', this.mode);
                return r;
              })(),
              h('small', { class: 'muted' }, 'Mehr Rifter brauchen mehr Rechenleistung. Für ältere Handys sind 30 bis 50 gut.'),
              h('h3', null, 'Bot-Stärke'),
              h('div', { class: 'row' }, opt('botSkill', 0, 'Leicht'), opt('botSkill', 1, 'Normal'), opt('botSkill', 2, 'Schwer')),
              h('h3', null, 'Sturm-Tempo'),
              h('div', { class: 'row' }, opt('zone', 'normal', 'Normal'), opt('zone', 'fast', 'Schnell')),
              h('h3', null, 'Tageszeit & Wetter'),
              h('div', { class: 'row' }, opt('time', 'random', 'Zufall'), opt('time', 'day', 'Tag'), opt('time', 'evening', 'Abend'), opt('time', 'night', 'Nacht')),
              h('div', { class: 'row' }, opt('weather', 'random', 'Zufall'), opt('weather', 'clear', 'Klar'), opt('weather', 'rain', 'Regen'), opt('weather', 'fog', 'Nebel')),
              settings.data.serverUrl && !this.p2p ? h('h3', null, 'Verbindung') : '',
              settings.data.serverUrl && !this.p2p ? h('div', { class: 'row' }, opt('kind', 'offline', 'Mit Bots'), opt('kind', 'public', 'Online-Suche'), opt('kind', 'private', 'Private Lobby')) : '',
            )
          : '',
      ),
    );
    this.set(el);
  }

  private matchConfig(): MatchConfig {
    const m = this.mode;
    const rnd = Math.random;
    const time = m.time === 'random' ? [9, 13, 16, 18.5, 21][Math.floor(rnd() * 5)]! : m.time === 'day' ? 12 : m.time === 'evening' ? 18.5 : 22;
    const weather = m.weather === 'random' ? (rnd() < 0.65 ? 0 : rnd() < 0.5 ? 1 : 2) : m.weather === 'clear' ? 0 : m.weather === 'rain' ? 1 : 2;
    const R = MODES[m.mode];
    return defaultConfig({
      mode: m.mode,
      teamSize: R.sizes.includes(m.teamSize) ? m.teamSize : R.sizes[0]!,
      build: R.build,
      maxPlayers: Math.min(R.maxPlayers, m.players),
      botSkill: m.mode === 'ranked' ? rankSkill(profile.data.rank ?? 0) : m.botSkill,
      zoneScale: R.zoneScale * (m.zone === 'fast' && R.zoneScale === 1 ? 0.55 : 1),
      timeOfDay: time,
      weather,
      map: mapById(m.map).id,
      label: `${R.name}${R.sizes.length > 1 ? ` · ${TEAM_LABEL[m.teamSize]}` : ''}`,
    });
  }

  private createPrivate(): void {
    const c = this.matchConfig();
    this.online.send({ t: 'private.create', cfg: { mode: c.mode, teamSize: c.teamSize, build: c.build, maxPlayers: c.maxPlayers, fillBots: true, botSkill: c.botSkill, zoneScale: c.zoneScale, map: c.map } });
  }

  // ---------------- Live-Insel ----------------

  /** Suche nach der Live-Insel: erst als Gast auf den festen Räumen anklopfen, sonst selbst Gastgeber werden */
  private live: { mode: 'live' | 'meet'; i: number; step: 'guest' | 'host' | 'play'; codes: string[]; free: string[]; known: boolean; tries: number; timer: ReturnType<typeof setTimeout> | null } | null = null;

  async goLive(mode: 'live' | 'meet'): Promise<void> {
    if (this.live && this.live.step !== 'play') return;
    if (this.p2p) this.leaveRoom(false);
    this.live = { mode, i: -1, step: 'guest', codes: [], free: [], known: false, tries: 0, timer: null };
    this.liveScreen('Suche die Live-Insel …');
    if (settings.data.serverUrl && this.onlineState === 'open') {
      this.online.send({ t: 'live.join', mode });
      return;
    }
    this.online.disconnect();
    this.onlineState = 'off';
    await this.liveSearch();
  }

  private liveScreen(text: string): void {
    const L = this.live;
    if (!L || this.game) return;
    this.stage.stop(); // verdeckt: Rechenzeit für den Verbindungsaufbau
    this.current = () => undefined;
    this.set(
      h(
        'div',
        { class: 'screen loading modebg', style: `background-image:linear-gradient(180deg,rgba(10,8,40,.35),rgba(10,8,40,.9)),url(assets/modes/${L.mode}.webp)` },
        h('div', { class: 'grow' }),
        h('div', { class: 'pulse', html: icon('live') }),
        h('h2', null, MODES[L.mode].name),
        h('p', null, text),
        h('button', { class: 'btn', onclick: () => this.stopLive() }, 'Abbrechen'),
      ),
    );
  }

  private stopLive(): void {
    const L = this.live;
    if (L?.timer) clearTimeout(L.timer);
    this.live = null;
    this.leaveRoom(true);
    this.showLobby();
  }

  /** nachsehen, welche Inseln offen sind; dann der Reihe nach beitreten, sonst selbst eine eröffnen */
  private async liveSearch(): Promise<void> {
    const L = this.live;
    if (!L) return;
    const codes = LIVE_CODES[L.mode];
    const p = await peekLive(codes).catch(() => null);
    if (this.live !== L) return;
    L.step = 'guest';
    L.i = -1;
    L.codes = (p ? p.open : [...codes]).filter((c) => c !== this.avoid);
    this.avoid = '';
    L.free = p ? p.free : [];
    L.known = !!p;
    this.liveNext();
  }

  /** nächster offener Raum; ist keiner mehr da, eröffnet dieses Gerät die Insel */
  private liveNext(full = false): void {
    const L = this.live;
    if (!L || L.step !== 'guest') return;
    if (L.timer) clearTimeout(L.timer);
    if (this.p2p) {
      if (!full && !L.known) L.free.push(this.p2p.code);
      this.p2p = null;
      this.online.disconnect();
    }
    if (++L.i >= L.codes.length) {
      void this.liveHost();
      return;
    }
    this.p2p = { role: 'guest', code: L.codes[L.i]!, host: null };
    L.timer = setTimeout(() => this.liveNext(), 24000);
    this.onlineState = 'off';
    this.connectOnline();
  }

  private async liveHost(): Promise<void> {
    const L = this.live;
    if (!L) return;
    L.step = 'host';
    this.liveScreen('Gerade ist niemand da – du eröffnest die Insel. Wer jetzt auf „Live“ tippt, landet bei dir.');
    // Die Live-Insel ist immer Aurelia (alle landen auf derselben Insel)
    await fetchHeights(DEFAULT_MAP);
    const host = new P2PHost(activateMap(DEFAULT_MAP).heights, DEFAULT_MAP);
    let code = '';
    let taken = false;
    for (const c of L.free) {
      try {
        if (await host.listenAt(c)) code = c;
        else taken = true;
      } catch {
        /* Vermittler nicht erreichbar */
      }
      break;
    }
    if (this.live !== L) return host.stop();
    if (!code) {
      host.stop();
      if (taken && ++L.tries < 4) return this.liveSearch(); // jemand war schneller: dort mitspielen
      this.liveAlone(L.mode);
      return;
    }
    host.keepLive();
    host.onError = (msg) => toast(msg, 4000);
    this.p2p = { role: 'host', code, host };
    this.onlineState = 'off';
    this.connectOnline();
  }

  /** kein Netz: Insel trotzdem spielen, nur ohne andere */
  private liveAlone(mode: 'live' | 'meet'): void {
    this.live = null;
    toast('Keine Verbindung zu anderen – du spielst die Insel mit Bots', 4500);
    const R = MODES[mode];
    this.launch(new LocalTransport(defaultConfig({ mode, teamSize: 1, build: R.build, maxPlayers: R.players, timeOfDay: 13 }), profile.data.name, this.lookCos(), activateMap(DEFAULT_MAP).heights), false, R.name, mode);
  }

  /** Raum, dessen Gastgeber gerade eingefroren ist */
  private avoid = '';
  private lastTick = -1;
  private lastTickAt = 0;
  private hiddenAt = 0;
  /** Live-Wächter: friert das Gerät des Gastgebers ein (App im Hintergrund), zieht die Insel um */
  private watchLive(): void {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.hiddenAt = Date.now();
      else {
        this.lastTickAt = Date.now();
        // Gastgeber war länger weg: die anderen sind schon umgezogen, also dort wieder einsteigen
        if (this.live?.step === 'play' && this.p2p?.role === 'host' && Date.now() - this.hiddenAt > 15000) this.liveClosed();
      }
    });
    setInterval(() => {
      const t = this.game?.session.latest?.tick ?? -1;
      if (t !== this.lastTick || document.hidden || this.live?.step !== 'play' || this.p2p?.role !== 'guest' || !this.game?.session.latest) {
        this.lastTick = t;
        this.lastTickAt = Date.now();
      } else if (Date.now() - this.lastTickAt > (this.game.session.results ? 24000 : 8000)) {
        this.avoid = this.p2p.code;
        this.liveClosed();
      }
    }, 1000);
  }

  /** Verbindung weg: beim Suchen weiter zum nächsten Raum, im Spiel zieht die Insel auf ein anderes Gerät um */
  private liveClosed(): void {
    const L = this.live!;
    if (L.step === 'guest') {
      setTimeout(() => this.live === L && L.step === 'guest' && this.liveNext(), 0);
      return;
    }
    if (L.step !== 'play') return;
    const mode = L.mode;
    this.live = null;
    this.p2p?.host?.stop();
    this.p2p = null;
    this.online.disconnect();
    this.launchId++;
    if (this.game) this.exitGame();
    toast('Der Gastgeber ist gegangen – die Insel zieht um …', 4000);
    // kleine Zufallspause, damit nicht alle gleichzeitig Gastgeber werden wollen
    setTimeout(() => void this.goLive(mode), 300 + Math.random() * 2500);
  }

  // ---------------- Spielen ----------------

  private play(): void {
    const m = this.mode;
    this.live = null;
    if (m.kind === 'offline') {
      void this.startOffline();
      return;
    }
    if (this.onlineState !== 'open') {
      this.connectOnline();
      toast('Verbinde mit dem Server …');
      return;
    }
    if (m.kind === 'public') {
      if (this.party && !this.isLeader()) {
        this.online.send({ t: 'party.ready', ready: !this.myReady() });
        return;
      }
      this.online.send({ t: 'queue', teamSize: m.teamSize, build: m.build });
      this.queue = { count: 1, needed: 2, wait: 0 };
      this.showQueue();
    } else {
      if (!this.priv) this.createPrivate();
      else if (this.priv.host === this.online.myId) this.online.send({ t: 'private.start' });
    }
  }

  private connectOnline(): void {
    const url = this.p2p ? (this.p2p.code === '…' ? '' : `p2p:${this.p2p.role}:${this.p2p.code}`) : settings.data.serverUrl;
    if (!url) return;
    if (this.online.connected || (this.onlineState === 'connecting' && this.online.ws)) return;
    this.online.connect(url, { name: profile.data.name, cos: profile.data.cos, profileId: profile.data.id, level: profile.level });
  }

  private onLobbyMsg(m: LobbyMsg): void {
    switch (m.t) {
      case 'welcome':
        this.p2pAsk = 0;
        if (this.live) {
          if (this.live.timer) clearTimeout(this.live.timer);
          this.live.timer = setTimeout(() => this.live?.step === 'guest' && this.liveNext(), 9000);
          this.online.send({ t: 'live.join', mode: this.live.mode });
          return;
        }
        this.ensureRoomLobby();
        if (this.friends.length) this.online.send({ t: 'friends', ids: this.friends.map((f) => f.id) });
        if (m.reconnect) toast('Verbinde dich wieder mit deinem Match …');
        break;
      case 'stats':
        break;
      case 'queue':
        this.queue = { count: m.count, needed: m.needed, wait: m.wait };
        if (!this.game) this.showQueue();
        return;
      case 'queueLeft':
        this.queue = null;
        break;
      case 'party':
        this.party = { code: m.code, members: m.members };
        break;
      case 'partyLeft':
        this.party = null;
        break;
      case 'private':
        this.priv = m.lobby;
        break;
      case 'privateLeft':
        this.priv = null;
        break;
      case 'matchFound':
        this.queue = null;
        if (this.live) {
          if (this.live.timer) clearTimeout(this.live.timer);
          this.live.step = 'play';
        }
        this.startOnline(m.mode ?? 'br');
        return;
      case 'liveFull':
        if (this.live?.step === 'guest') this.liveNext(true);
        return;
      case 'error':
        if (this.p2p && m.msg.includes(this.p2p.code)) break; // Raum-Lobby gerade nicht da (Gastgeber noch im Match): leise später erneut
        toast(m.msg, 3500);
        break;
      case 'presence':
        for (const p of m.list) this.presence.set(p.id, { online: p.online, inMatch: p.inMatch, name: p.name });
        for (const f of this.friends) {
          const p = this.presence.get(f.id);
          if (p?.name) f.name = p.name;
        }
        save('friends', this.friends);
        break;
      case 'invited': {
        const d = confirmDialog(`${m.name} lädt dich in eine Gruppe ein.`, 'Beitreten', () => this.online.send({ t: 'party.join', code: m.code }), () => undefined);
        this.ui.appendChild(d);
        break;
      }
      case 'lb':
        this.onlineLb = m.entries;
        break;
    }
    this.refresh();
  }

  private onlineLb: LeaderEntry[] | null = null;

  private showQueue(): void {
    this.current = () => this.showQueue();
    const q = this.queue;
    const el = h(
      'div',
      { class: 'screen dim loading' },
      h('div', { class: 'spinner' }),
      h('h2', null, 'Suche Match'),
      h('p', { class: 'muted' }, `${TEAM_LABEL[this.mode.teamSize]} · ${this.mode.build ? 'Bauen' : 'Ohne Bauen'}`),
      q ? h('p', null, `${q.count} Spieler in der Warteschlange · Start spätestens in ${fmtTime(q.wait)} (Bots füllen auf)`) : '',
      h(
        'button',
        {
          class: 'btn danger',
          onclick: () => {
            this.online.send({ t: 'cancel' });
            this.queue = null;
            this.showLobby();
          },
        },
        'Abbrechen',
      ),
    );
    this.set(el);
  }

  private loadingScreen(text: string, mode: ModeId = 'br'): void {
    const tips = [
      'Riftkisten leuchten golden – sie enthalten immer eine Waffe und Münzen.',
      'Halte die Feuertaste gedrückt und wische, um gleichzeitig zu zielen.',
      'Springe im Fall gegen eine Wand und tippe noch einmal: Du stößt dich ab.',
      'Ducken im Sprint lässt dich rutschen, beim Landen halbiert es den Sturzschaden.',
      'Im Sprint stößt du Türen einfach auf.',
      'Mit 100 Münzen zieht der Riftautomat eine starke Waffe.',
      'An der Werkbank hebst du die Seltenheit der Waffe in deiner Hand.',
      'Der Riftwächter im Krater trägt eine mythische Waffe. Er teilt sie ungern.',
      'Die Stoßwelle macht keinen Schaden, schleudert aber jeden vom Dach.',
      'Rauch nimmt auch Bots die Sicht.',
      'Markiere Gegner für dein Team: Taste T, auf dem Handy das Pin-Symbol.',
      'Wände aus Metall halten am meisten aus, brauchen aber Zeit, bis sie fest sind.',
      `Orte auf ${MAP.name}: ${POIS.slice(0, 6).map((p) => p.name).join(', ')} …`,
    ];
    this.set(
      h(
        'div',
        { class: 'screen loading modebg', style: `background-image:linear-gradient(180deg,rgba(10,8,40,.15) 40%,rgba(10,8,40,.92)),url(assets/modes/${mode}.webp)` },
        h('div', { class: 'logo' }, h('img', { src: 'assets/logo.webp', alt: 'RIFTZONE' })),
        h('div', { class: 'grow' }),
        h('h2', null, MODES[mode].name),
        h('p', { class: 'tip' }, tips[Math.floor(Math.random() * tips.length)]!),
        h('div', { class: 'loadbar' }, h('i')),
        h('small', { class: 'muted' }, text),
      ),
    );
  }

  private async startOffline(): Promise<void> {
    const cfg = this.matchConfig();
    await fetchHeights(mapById(cfg.map).id);
    this.launch(new LocalTransport(cfg, profile.data.name, this.lookCos(), activateMap(cfg.map).heights), false, cfg.label, cfg.mode);
  }

  private startOnline(mode: ModeId): void {
    this.dropGame(); // nächste Runde der Live-Insel
    const t = this.online.startMatch();
    this.launch(t, true, `${MODES[mode].name} · Online`, mode);
  }

  private launch(transport: LocalTransport | ReturnType<OnlineClient['startMatch']>, online: boolean, label: string, mode: ModeId = 'br'): void {
    const id = ++this.launchId;
    this.loadingScreen('Insel wird geladen …', mode);
    this.stage.stop();
    audio.setMusic('off');
    // Ladebild zeigen und auf die Oberflächen warten (sonst wäre der Boden anfangs glatt)
    void Promise.all([new Promise((r) => setTimeout(r, 60)), Promise.race([loadSurfaces(false, false), new Promise((r) => setTimeout(r, 6000))])]).then(() => {
      // inzwischen abgebrochen oder umgezogen
      if (id !== this.launchId) return void transport.leave();
      let game: Game | null = null;
      try {
        game = new Game({
          renderer: this.R,
          transport,
          online,
          modeLabel: label,
          ui: this.ui,
          onEnd: (r, selfId, winner, session) => this.onMatchEnd(r, selfId, winner, session, online, label),
          onExit: (reason) => void (this.game === game && this.exitGame(reason)),
          openSettings: (onClose) => this.showSettings(() => {
            this.screen?.remove();
            this.screen = null;
            onClose();
          }),
        });
      } catch (e) {
        console.error(e);
        toast('Match konnte nicht gestartet werden: ' + (e as Error).message, 5000);
        this.exitGame();
        return;
      }
      this.game = game;
      document.body.classList.add('in-match');
      const wait = setInterval(() => {
        if (this.game !== game) return clearInterval(wait);
        if (game.warmed && game.session.latest) {
          clearInterval(wait);
          this.screen?.remove();
          this.screen = null;
        }
      }, 100);
      setTimeout(() => {
        if (this.game === game && !game.session.latest) {
          clearInterval(wait);
          toast('Keine Antwort vom Match – zurück zur Lobby', 4000);
          this.exitGame();
        }
      }, 25000);
    });
  }

  private recorded = new Set<Session>();

  private onMatchEnd(results: PlacementResult[], selfId: number, winnerTeam: number, session: Session, online: boolean, label: string): void {
    const me = results.find((r) => r.id === selfId) ?? results[0]!;
    let summary: MatchSummary | null = null;
    if (!this.recorded.has(session)) {
      this.recorded.add(session);
      const mode = session.config?.mode ?? 'br';
      const ts = session.config?.teamSize ?? 1;
      const all = session.config?.maxPlayers ?? 100;
      summary = profile.recordMatch(me, all, ts, label, online, mode !== 'live' && mode !== 'meet');
      if (mode === 'ranked') {
        const before = profile.data.rank ?? 0;
        const d = rankDelta(before, me.place, Math.ceil(all / ts), me.kills);
        profile.data.rank = Math.max(0, before + d);
        profile.save();
        summary.rank = { before, after: profile.data.rank };
      }
      if (summary.levelAfter > summary.levelBefore) audio.play('levelUp');
    }
    this.showResults(results, me, winnerTeam, summary, session);
  }

  private showResults(results: PlacementResult[], me: PlacementResult, winnerTeam: number, summary: MatchSummary | null, session: Session): void {
    const won = me.place === 1;
    const teams = Math.ceil((session.config?.maxPlayers ?? 100) / (session.config?.teamSize ?? 1));
    const top = [...results].sort((a, b) => a.place - b.place || b.kills - a.kills).slice(0, 8);
    const L = levelFromXp(profile.data.xp);
    const el = h(
      'div',
      { class: 'screen lob res', style: `background-image:linear-gradient(180deg,rgba(20,12,80,.25),rgba(14,9,52,.94) 46%),url(assets/modes/${session.config?.mode ?? 'br'}.webp)` },
      h(
        'div',
        { class: 'rhead' },
        h('div', { class: `rplace ${won ? 'win' : ''}` }, won ? h('span', { class: 'cw', html: icon('crown') }) : '', won ? 'Rift-Sieg!' : `Platz ${me.place}`),
        h('div', null, won ? 'Letztes Team in der Riftzone' : `von ${teams} ${session.config?.teamSize === 1 ? 'Riftern' : 'Teams'} · ${MODES[session.config?.mode ?? 'br'].name}`),
      ),
      h(
        'div',
        { class: 'rcols scroll' },
        h(
          'div',
          { class: 'sheet' },
          h(
            'div',
            { class: 'statgrid' },
            [
              ['Ausschaltungen', me.kills],
              ['Schaden', me.damage],
              ['Überlebt', fmtTime(me.survived)],
              ['Kopftreffer', me.headshots],
              ['Gebaut', me.built],
              ['Gesammelt', me.harvested],
              ['Riftkisten', me.chests],
              ['Wiederbelebt', me.revives],
            ].map(([k, v]) => h('div', { class: 'stat' }, h('b', null, String(v)), h('span', null, String(k)))),
          ),
        ),
        h(
          'div',
          { class: 'sheet' },
          summary?.rank ? (() => {
            const a = rankOf(summary.rank.after);
            const d = summary.rank.after - summary.rank.before;
            return h('div', { class: 'rankbox', style: `--c:${hex(RANK_COLORS[a.rank]!)}` }, h('b', null, a.label), h('span', { class: 'xpbar' }, h('i', { style: `width:${a.need ? (a.into / a.need) * 100 : 100}%` })), h('em', null, `${d >= 0 ? '+' : ''}${d} Punkte`));
          })() : '',
          h('h3', null, 'Erfahrung'),
          summary ? summary.lines.map((l, i) => h('div', { class: 'xpline', style: `animation-delay:${i * 0.12}s` }, h('span', null, l.label), h('b', null, `+${l.xp}`))) : h('p', { class: 'muted' }, 'Bereits gewertet.'),
          summary ? h('div', { class: 'xpline' }, h('b', null, 'Gesamt'), h('b', { style: 'color:#ffdf2e' }, `+${summary.total} EP`)) : '',
          summary && summary.levelAfter > summary.levelBefore ? h('div', { class: 'tag', style: 'font-size:1rem;padding:8px 12px' }, `Stufe ${summary.levelAfter} erreicht! Neue Kosmetik im Spind.`) : '',
          h('div', { class: 'row', style: 'margin-top:6px' }, h('div', { class: 'lvl' }, String(L.level)), h('div', { class: 'xpbar grow' }, h('i', { style: `width:${(L.into / L.need) * 100}%` }))),
          h('h3', { style: 'margin-top:10px' }, 'Bestenliste des Matches'),
          h(
            'table',
            { class: 'stats' },
            h('tr', null, h('th', null, '#'), h('th', null, 'Name'), h('th', null, 'Ausgeschaltet'), h('th', null, top[0]?.score !== undefined ? 'Punkte' : 'Schaden')),
            top.map((r) => h('tr', { style: r.team === me.team ? 'color:var(--teal)' : '' }, h('td', null, String(r.place)), h('td', null, r.name + (r.bot ? ' (Bot)' : '')), h('td', null, String(r.kills)), h('td', null, String(r.score ?? r.damage)))),
          ),
          winnerTeam >= 0 && !won ? h('p', { class: 'muted' }, 'Das Match läuft eventuell noch – du kannst weiter zuschauen.') : '',
        ),
      ),
      h(
        'div',
        { class: 'rfoot' },
        this.live ? h('span', { class: 'muted grow' }, 'Die nächste Runde startet gleich von selbst.') : '',
        !session.results ? h('button', { class: 'btn small', onclick: () => (this.screen?.remove(), (this.screen = null)) }, 'Weiter zuschauen') : '',
        h('button', { class: 'btn small', onclick: () => this.exitGame() }, 'Zur Lobby'),
        h(
          'button',
          {
            class: 'btn primary',
            onclick: () => {
              const lv = this.live?.mode;
              if (lv) {
                this.screen?.remove();
                this.screen = null;
                return;
              }
              this.exitGame();
              this.play();
            },
          },
          this.live ? 'Weiter' : 'Nochmal',
        ),
      ),
    );
    this.set(el);
    if (document.pointerLockElement) document.exitPointerLock();
  }

  private launchId = 0;

  private dropGame(): void {
    this.launchId++;
    const g = this.game;
    this.game = null;
    if (g) {
      g.dispose();
      this.online.endMatch();
    }
  }

  private exitGame(_reason?: string): void {
    const g = this.game;
    document.body.classList.remove('in-match');
    // Live-Insel mitten in der Runde verlassen: bisher Geleistetes zählt trotzdem
    if (g && this.live?.mode === 'live' && !this.recorded.has(g.session) && (g.session.self?.score ?? 0) > 0) {
      const s = g.session.self!;
      this.recorded.add(g.session);
      profile.recordMatch({ id: 0, name: '', team: 0, bot: false, place: 24, kills: s.kills, damage: s.damage, assists: 0, revives: 0, survived: Math.min(600, Math.round(g.played)), built: 0, harvested: 0, headshots: 0, chests: 0, distance: 0, won: false }, 24, 1, 'Live-Insel', true, false);
    }
    this.dropGame();
    if (this.live) {
      this.live = null;
      this.leaveRoom(true);
    }
    audio.setMusic('menu');
    this.stage.start();
    this.showLobby();
  }

  // ---------------- Spind ----------------

  showLocker(tab: 'hero' | 'outfit' | 'hat' | 'back' | 'glider' | 'pickaxe' | 'skin' | 'emote' | 'victory' = 'outfit'): void {
    this.current = () => this.showLocker(tab);
    this.stage.offsetX = -1.15;
    this.stage.setCosmetics(profile.data.cos);
    this.stage.offsetY = 0.3;
    this.stage.yaw = tab === 'back' ? 0.5 : Math.PI + 0.35;
    const tabs: [typeof tab, string][] = [
      ['hero', 'Helden'],
      ['outfit', 'Outfit'],
      ['hat', 'Kopf'],
      ['back', 'Rücken'],
      ['glider', 'Gleiter'],
      ['pickaxe', 'Spitzhacke'],
      ['skin', 'Hautton'],
      ['emote', 'Emotes'],
      ['victory', 'Siegerpose'],
    ];
    const grid = h('div', { class: 'grid-items' });
    const cos = profile.data.cos;
    const item = (name: string, color: number, sub: string, equipped: boolean, locked: boolean, onClick: () => void, img = ''): HTMLElement =>
      h('button', { class: `cos-item ${equipped ? 'equipped' : ''} ${locked ? 'locked' : ''}`, onclick: locked ? undefined : onClick }, h('span', { class: 'sw', style: `--c:${color ? hex(color) : '#5a5f8a'}` }, img ? h('img', { src: `assets/skins/${img}.webp`, alt: '', loading: 'lazy' }) : ''), h('b', { class: 'nm' }, name), h('small', null, sub));
    const equip = (k: keyof Cosmetics, id: number): void => {
      profile.equip(k, id);
      this.stage.setCosmetics(profile.data.cos);
      if (k === 'pickaxe') this.stage.holding = 100;
      this.showLocker(tab);
    };
    const lockTxt = (lvl: number): string => (lvl <= profile.level ? '' : `ab Stufe ${lvl}`);
    if (tab === 'hero') {
      // Crossover-Helden: Outfit mit eigener Fähigkeit, Riftläufer = eigenes Outfit mit Riftschild
      const curHero = heroOfOutfit(cos.outfit);
      for (const hd of HEROES) {
        const el = item(hd.name, hd.color, `${hd.world} · ${hd.abilityName}`, curHero === hd.id, false, () => equip('outfit', hd.outfit >= 0 ? hd.outfit : profile.data.lastOutfit ?? 0), `o${hd.outfit >= 0 ? hd.outfit : profile.data.lastOutfit ?? 0}`);
        el.title = `${hd.abilityName}: ${hd.text} (Abklingzeit ${hd.cd} s)`;
        grid.append(el);
      }
    }
    if (tab === 'outfit') OUTFITS.filter((o) => heroOfOutfit(o.id) === 0).forEach((o) => grid.append(item(o.name, o.colors[0], lockTxt(o.level) || RARITY_LABEL[o.rarity]!, cos.outfit === o.id, !profile.unlocked('outfit', o.id), () => equip('outfit', o.id), `o${o.id}`)));
    if (tab === 'hat') HATS.forEach((o) => grid.append(item(o.name, o.color, lockTxt(o.level), cos.hat === o.id, !profile.unlocked('hat', o.id), () => equip('hat', o.id), o.id ? `h${o.id}` : '')));
    if (tab === 'back') BACKS.forEach((o) => grid.append(item(o.name, o.color, lockTxt(o.level), cos.back === o.id, !profile.unlocked('back', o.id), () => equip('back', o.id), o.id ? `b${o.id}` : '')));
    if (tab === 'glider') GLIDERS.forEach((o) => grid.append(item(o.name, o.color, lockTxt(o.level), cos.glider === o.id, !profile.unlocked('glider', o.id), () => equip('glider', o.id), `g${o.id}`)));
    if (tab === 'pickaxe') PICKAXES.forEach((o) => grid.append(item(o.name, o.color, lockTxt(o.level), cos.pickaxe === o.id, !profile.unlocked('pickaxe', o.id), () => equip('pickaxe', o.id), `p${o.id}`)));
    if (tab === 'skin') SKINS.forEach((c, i) => grid.append(item(`Ton ${i + 1}`, c, '', cos.skin === i, false, () => equip('skin', i))));
    if (tab === 'victory') VICTORY_POSES.forEach((o) => grid.append(item(o.name, 0xffb02e, lockTxt(o.level), cos.victory === o.id, !profile.unlocked('victory', o.id), () => (equip('victory', o.id), this.stage.playEmote(EMOTES.findIndex((e) => e.anim === o.anim))), `e${EMOTES.findIndex((e) => e.anim === o.anim)}`)));
    if (tab === 'emote') {
      EMOTES.forEach((e) => {
        const inWheel = profile.data.emotes.includes(e.id);
        grid.append(
          item(e.name, inWheel ? 0x3ff2ff : 0x2a2f45, lockTxt(e.level) || (inWheel ? 'im Emote-Rad' : 'antippen: Rad'), inWheel, !profile.unlocked('emote', e.id), () => {
            const list = profile.data.emotes;
            if (inWheel) profile.data.emotes = list.filter((x) => x !== e.id);
            else profile.data.emotes = [...list, e.id].slice(-6);
            profile.save();
            this.stage.playEmote(e.id);
            this.showLocker(tab);
          }, `e${e.id}`),
        );
      });
    }
    const nameIn = h('input', { type: 'text', value: profile.data.name, maxlength: '16', style: 'width:180px' }) as HTMLInputElement;
    const el = h(
      'div',
      { class: 'screen lob' },
      this.head(tab === 'hero' ? 'hero' : 'locker'),
      h(
        'div',
        { class: 'content lk' },
        h(
          'div',
          { class: 'sheet scroll' },
          h('div', { class: 'tabs' }, (tab === 'hero' ? [] : tabs.slice(1)).map(([k, l]) => h('button', { class: `btn small ${k === tab ? 'sel' : ''}`, onclick: () => this.showLocker(k) }, l))),
          tab === 'hat' ? h('small', { class: 'muted' }, 'Kopfteile passen auf alle Rifter-Outfits, die Kristallkrone auch auf Helden.') : '',
          tab === 'hero'
            ? h(
                'div',
                { class: 'hero-lore' },
                h('b', null, `${HEROES[heroOfOutfit(cos.outfit)]!.icon} ${HEROES[heroOfOutfit(cos.outfit)]!.abilityName}: `),
                HEROES[heroOfOutfit(cos.outfit)]!.text,
              )
            : '',
          grid,
            h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Name'), nameIn, h('button', { class: 'btn small', onclick: () => (profile.setName(nameIn.value), toast('Name gespeichert'), this.showLocker(tab)) }, 'Speichern')),
          h('p', { class: 'muted', style: 'font-size:.8rem' }, 'Neue Gegenstände schaltest du mit steigender Stufe frei. Erfahrung gibt es für Platzierung, Ausschaltungen und Herausforderungen.'),
        ),
      ),
    );
    this.set(el);
  }

  // ---------------- Statistik ----------------

  showStats(tab: 'overview' | 'history' | 'board' = 'overview'): void {
    this.current = () => this.showStats(tab);
    this.stage.offsetX = 1.4;
    const t = profile.data.totals;
    const body = h('div', { class: 'col' });
    if (tab === 'overview') {
      const kd = t.deaths ? (t.kills / t.deaths).toFixed(2) : String(t.kills);
      body.append(
        h(
          'div',
          { class: 'statgrid' },
          [
            ['Matches', t.matches],
            ['Siege', t.wins],
            ['Top 10', t.top10],
            ['Ausschaltungen', t.kills],
            ['K/D', kd],
            ['Schaden', t.damage],
            ['Spielzeit', fmtTime(t.survived)],
            ['Beste Platzierung', t.bestPlace || '–'],
            ['Meiste Ausschaltungen', t.bestKills],
            ['Kopftreffer', t.headshots],
            ['Gebaut', t.built],
            ['Gesammelt', t.harvested],
            ['Riftkisten', t.chests],
            ['Wiederbelebt', t.revives],
            ['Gelaufen', `${(t.distance / 1000).toFixed(1)} km`],
            ['Stufe', profile.level],
            ['Rang', rankOf(profile.data.rank ?? 0).label],
            ['Kronensiege', t.crowns ?? 0],
          ].map(([k, v]) => h('div', { class: 'stat' }, h('b', null, String(v)), h('span', null, String(k)))),
        ),
      );
    } else if (tab === 'history') {
      const hist = profile.data.history;
      body.append(
        hist.length
          ? h(
              'table',
              { class: 'stats' },
              h('tr', null, h('th', null, 'Datum'), h('th', null, 'Modus'), h('th', null, 'Platz'), h('th', null, 'Ausg.'), h('th', null, 'Schaden'), h('th', null, 'Zeit'), h('th', null, 'EP')),
              hist.map((e) => h('tr', null, h('td', null, new Date(e.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })), h('td', null, e.mode), h('td', { style: e.won ? 'color:var(--amber);font-weight:900' : '' }, `${e.place}/${e.of}`), h('td', null, String(e.kills)), h('td', null, String(e.damage)), h('td', null, fmtTime(e.survived)), h('td', null, `+${e.xp}`))),
            )
          : h('p', { class: 'muted' }, 'Noch keine Matches gespielt.'),
      );
    } else {
      const local = [...profile.data.history].sort((a, b) => a.place - b.place || b.kills - a.kills).slice(0, 10);
      body.append(
        h('h3', null, 'Deine besten Matches'),
        local.length ? h('table', { class: 'stats' }, h('tr', null, h('th', null, '#'), h('th', null, 'Platz'), h('th', null, 'Ausgeschaltet'), h('th', null, 'Modus')), local.map((e, i) => h('tr', null, h('td', null, String(i + 1)), h('td', null, `${e.place}/${e.of}`), h('td', null, String(e.kills)), h('td', null, e.mode)))) : h('p', { class: 'muted' }, 'Noch keine Matches.'),
        h('h3', { style: 'margin-top:12px' }, 'Server-Rangliste'),
      );
      if (!settings.data.serverUrl) body.append(h('p', { class: 'muted' }, 'Kein Server eingerichtet.'));
      else if (this.onlineLb) {
        body.append(
          h('table', { class: 'stats' }, h('tr', null, h('th', null, '#'), h('th', null, 'Name'), h('th', null, 'Siege'), h('th', null, 'Ausgeschaltet'), h('th', null, 'Matches')), this.onlineLb.map((e, i) => h('tr', null, h('td', null, String(i + 1)), h('td', null, e.name), h('td', null, String(e.wins)), h('td', null, String(e.kills)), h('td', null, String(e.matches))))),
        );
      } else {
        body.append(h('p', { class: 'muted' }, 'Lade …'));
        this.loadLeaderboard();
      }
    }
    const el = h(
      'div',
      { class: 'screen lob' },
      this.head('stats'),
      h(
        'div',
        { class: 'content' },
        h(
          'div',
          { class: 'panel col scroll', style: 'width:min(820px,100%)' },
          h('div', { class: 'tabs' }, h('button', { class: `btn small ${tab === 'overview' ? 'sel' : ''}`, onclick: () => this.showStats('overview') }, 'Übersicht'), h('button', { class: `btn small ${tab === 'history' ? 'sel' : ''}`, onclick: () => this.showStats('history') }, 'Matchhistorie'), h('button', { class: `btn small ${tab === 'board' ? 'sel' : ''}`, onclick: () => this.showStats('board') }, 'Ranglisten')),
          body,
        ),
      ),
    );
    this.set(el);
  }

  private loadLeaderboard(): void {
    const url = serverHttpUrl(settings.data.serverUrl) + '/api/leaderboard';
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { entries: LeaderEntry[] }) => {
        this.onlineLb = j.entries;
        this.refresh();
      })
      .catch(() => {
        this.onlineLb = [];
        this.refresh();
      });
  }

  // ---------------- Einstellungen ----------------

  showSettings(onClose: () => void, tab: 'gfx' | 'audio' | 'controls' | 'access' | 'online' = 'gfx'): void {
    if (!this.game) this.current = () => this.showSettings(onClose, tab);
    const S = settings.data;
    const row = (label: string, ctrl: HTMLElement, hint = ''): HTMLElement => h('div', { class: 'settings-row' }, h('div', null, label, hint ? h('div', { class: 'muted', style: 'font-size:.75rem' }, hint) : ''), h('div', { class: 'val' }, ctrl));
    const range = <K extends keyof Settings>(k: K, min: number, max: number, step: number, fmt: (v: number) => string = (v) => String(v)): HTMLElement => {
      const lab = h('span', { style: 'min-width:48px;text-align:right' }, fmt(S[k] as number));
      const r = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(S[k]) }) as HTMLInputElement;
      r.oninput = () => {
        lab.textContent = fmt(Number(r.value));
        settings.set(k, Number(r.value) as Settings[K]);
      };
      return h('div', { class: 'row grow', style: 'flex-wrap:nowrap' }, r, lab);
    };
    const toggle = <K extends keyof Settings>(k: K): HTMLElement => {
      const b = h('button', { class: `btn small ${S[k] ? 'sel' : ''}` }, S[k] ? 'An' : 'Aus');
      b.onclick = () => {
        settings.set(k, !S[k] as Settings[K]);
        b.className = `btn small ${S[k] ? 'sel' : ''}`;
        b.textContent = S[k] ? 'An' : 'Aus';
      };
      return b;
    };
    const choice = <K extends keyof Settings>(k: K, opts: [Settings[K], string][]): HTMLElement => {
      const wrap = h('div', { class: 'row' });
      const draw = (): void => {
        wrap.replaceChildren(...opts.map(([v, l]) => h('button', { class: `btn small ${S[k] === v ? 'sel' : ''}`, onclick: () => (settings.set(k, v), draw()) }, l)));
      };
      draw();
      return wrap;
    };
    const body = h('div', { class: 'col' });
    if (tab === 'gfx') {
      body.append(
        row('Grafikqualität', choice('quality', [['auto', 'Automatisch'], ['low', 'Niedrig'], ['medium', 'Mittel'], ['high', 'Hoch'], ['ultra', 'Ultra']]), `Aktuell: ${({ low: 'Niedrig', medium: 'Mittel', high: 'Hoch', ultra: 'Ultra' } as Record<string, string>)[this.R.profile.name]}`),
        row('Auflösung', range('renderScale', 0.5, 1.25, 0.05, (v) => `${Math.round(v * 100)} %`), 'Weniger spart Akku und Wärme'),
        row('Sichtweite', range('viewDistance', 250, 900, 25, (v) => `${v} m`)),
        row('Schatten', toggle('shadows')),
        row('Gras', toggle('grass')),
        row('Bildrate begrenzen', choice('fpsCap', [[0, 'Aus'], [30, '30'], [45, '45'], [60, '60']]), 'Schont Akku und verhindert Überhitzen'),
        row('Sichtfeld (FOV)', range('fov', 60, 95, 1, (v) => `${v}°`)),
        row('FPS anzeigen', toggle('showFps')),
      );
    } else if (tab === 'audio') {
      body.append(row('Gesamt', range('master', 0, 1, 0.05, (v) => `${Math.round(v * 100)}`)), row('Effekte', range('sfx', 0, 1, 0.05, (v) => `${Math.round(v * 100)}`)), row('Musik', range('music', 0, 1, 0.05, (v) => `${Math.round(v * 100)}`)), row('Oberfläche', range('ui', 0, 1, 0.05, (v) => `${Math.round(v * 100)}`)));
    } else if (tab === 'controls') {
      body.append(
        row('Maus-Empfindlichkeit', range('sensitivity', 0.2, 3, 0.05, (v) => v.toFixed(2))),
        row('Beim Zielen', range('aimSensitivity', 0.2, 1.5, 0.05, (v) => v.toFixed(2))),
        row('Y-Achse umkehren', toggle('invertY')),
        row('Touch-Empfindlichkeit', range('touchSensitivity', 0.3, 3, 0.05, (v) => v.toFixed(2))),
        row('Touch-Tastengröße', range('touchScale', 0.7, 1.5, 0.05, (v) => `${Math.round(v * 100)} %`)),
        row('Touch-Deckkraft', range('touchOpacity', 0.3, 1, 0.05, (v) => `${Math.round(v * 100)} %`)),
        row('Touch: automatisch feuern', toggle('touchAutoFire'), 'Feuert, wenn das Fadenkreuz auf einem Gegner liegt'),
        row('Touch: Sprint am Stick-Rand', toggle('touchSprintAuto')),
        row('Gamepad-Empfindlichkeit', range('gamepadSensitivity', 0.3, 3, 0.05, (v) => v.toFixed(2))),
        row('Vibration', toggle('vibration')),
        h('h3', { style: 'margin-top:12px' }, 'Tastenbelegung'),
      );
      for (const [a, label] of KEY_ACTIONS) {
        const b = h('button', { class: 'btn small key-btn' }, keyLabel(S.keys[a as KeyAction]));
        b.onclick = () => {
          b.classList.add('listening');
          b.textContent = 'Taste drücken …';
          const onKey = (e: KeyboardEvent): void => {
            e.preventDefault();
            window.removeEventListener('keydown', onKey, true);
            if (e.code !== 'Escape') settings.setKey(a as KeyAction, e.code);
            this.showSettings(onClose, tab);
          };
          window.addEventListener('keydown', onKey, true);
        };
        body.append(row(label, b));
      }
      body.append(h('div', { class: 'row', style: 'margin-top:8px' }, h('button', { class: 'btn small', onclick: () => (settings.resetKeys(), this.showSettings(onClose, tab)) }, 'Standardbelegung')));
      body.append(
        h('h3', { style: 'margin-top:12px' }, 'Gamepad'),
        h('p', { class: 'muted', style: 'font-size:.85rem' }, 'Linker Stick bewegen · rechter Stick zielen · RT feuern · LT zielen · A springen · B ducken · X interagieren · Y nachladen · LB/RB Waffe wechseln (im Baumodus: Wand/Rampe) · Steuerkreuz hoch: Boden/Emotes und Schnellchat · im Buggy: linker Stick oder RT Gas, LT Bremse, A Handbremse · rechter Stick drücken: Baumodus · Start: Pause · Select: Karte'),
      );
    } else if (tab === 'access') {
      body.append(
        row('Farbsehschwäche', choice('colorblind', [['none', 'Aus'], ['protan', 'Protan'], ['deutan', 'Deutan'], ['tritan', 'Tritan']]), 'Ersatzfarben für Seltenheiten'),
        row('Geräusche anzeigen', toggle('soundViz'), 'Zeigt Schüsse, Schritte und Kisten als Richtungsmarken'),
        row('Textgröße', range('textScale', 0.85, 1.4, 0.05, (v) => `${Math.round(v * 100)} %`)),
        row('Reduzierte Bewegung', toggle('reducedMotion'), 'Kein Kamerawackeln, weniger Animationen'),
        row('Kontrastreiches HUD', toggle('highContrast')),
      );
    } else {
      const inp = h('input', { type: 'text', value: S.serverUrl, placeholder: 'z. B. wss://riftzone.example.de', style: 'width:100%' }) as HTMLInputElement;
      body.append(
        row('Server-Adresse', inp, 'Dein eigener RIFTZONE-Server (siehe Anleitung). Leer = nur Offline.'),
        h(
          'div',
          { class: 'row' },
          h(
            'button',
            {
              class: 'btn small rift',
              onclick: () => {
                settings.set('serverUrl', inp.value.trim());
                this.online.disconnect();
                this.onlineState = 'off';
                if (inp.value.trim()) this.connectOnline();
                toast(inp.value.trim() ? 'Server gespeichert – verbinde …' : 'Online deaktiviert');
              },
            },
            'Speichern & verbinden',
          ),
          h('span', { class: 'muted' }, this.onlineState === 'open' ? 'Verbunden' : this.onlineState === 'connecting' ? 'Verbinde …' : 'Nicht verbunden'),
        ),
      );
    }
    const tabs: [typeof tab, string][] = [
      ['gfx', 'Grafik'],
      ['audio', 'Audio'],
      ['controls', 'Steuerung'],
      ['access', 'Barrierefreiheit'],
      ['online', 'Online'],
    ];
    const el = h(
      'div',
      { class: 'screen lob', style: this.game ? 'background:rgba(16,11,58,.94);z-index:50' : '' },
      this.game ? h('div', { class: 'lhead' }, h('button', { class: 'btn small', onclick: onClose }, '← Zurück'), h('h2', { class: 'grow', style: 'margin:0' }, 'Optionen')) : this.head('set'),
      h('div', { class: 'content' }, h('div', { class: 'sheet scroll', style: 'width:min(760px,100%);margin-inline:auto' }, h('div', { class: 'tabs' }, tabs.map(([k, l]) => h('button', { class: `btn small ${k === tab ? 'sel' : ''}`, onclick: () => this.showSettings(onClose, k) }, l))), body, h('button', { class: 'btn small', onclick: () => confirmReset() }, 'Alles zurücksetzen'))),
    );
    const confirmReset = (): void => {
      const d = confirmDialog('Alle Einstellungen auf Standard zurücksetzen?', 'Zurücksetzen', () => {
        for (const k of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) if (k !== 'serverUrl' && k !== 'playerName') settings.set(k, (DEFAULT_SETTINGS as unknown as Record<string, never>)[k]);
        settings.resetKeys();
        this.showSettings(onClose, tab);
      }, () => undefined);
      this.ui.appendChild(d);
    };
    this.set(el);
  }
}

export const _clear = clear;
