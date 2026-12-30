import { CHARACTERS, getCharacter, type CharacterId } from '@shared/characters';
import { BOARDS } from '@shared/board/boards';
import { ITEMS, BUDDIES, OWN_DICE } from '@shared/core/items';
import { ROUND_CHOICES, type Difficulty, type GameConfig } from '@shared/core/types';
import type { SaveData as Resume } from '@shared/core/core';
import { MINIS, POOL } from '@shared/mini';
import { audio } from '../audio/audio';
import { devices, maxLocal } from '../game/input';
import { face } from '../game/hud';
import { GuestSession, HostSession, type Msg, type Opts, type Result, type Seat, type Start } from '../game/session';
import { SPACE, spaceIcon } from '../game/spaces';
import type { SpaceKind } from '@shared/core/types';
import type { Look } from '../game/boardview';
import { inviteLink, isCode, joinRoom, normCode, openRoom, p2pSupported, type HostNet, type Link } from '../net/p2pLink';
import { Engine } from '../render/engine';
import { makePortraits } from '../render/portraits';
import { btn, cr, focusFirst, gl, h, installNav, setClick } from '../ui/dom';
import { qrCanvas } from '../ui/qr';
import { ACHIEVEMENTS, HAT_COSMETICS, isUnlocked, recordGame, TRAILS, unlockingAchievement } from './achievements';
import { store } from './save';
import { TitleView } from './title';

const RESUME = 'partyverse.save.partie';
type Mode = 'party' | 'arena';
interface Setup { mode: Mode; board: string; rounds: number; bonus: boolean; difficulty: Difficulty; humans: number; chars: CharacterId[]; games: number }
interface LobbyP { id: string; name: string; character: CharacterId; look: Look; owner: Seat['owner'] }
type LobbyMsg =
  | { k: 'hello'; name: string; character: CharacterId; look: Look }
  | { k: 'lobby'; players: LobbyP[]; you: string; mode: Mode; board: string; rounds: number; games: number; bonus: boolean }
  | { k: 'full' } | { k: 'bye' };
const DIFF: Record<Difficulty, string> = { easy: 'Leicht', normal: 'Mittel', hard: 'Schwer' };
const isChar = (c: unknown): c is CharacterId => CHARACTERS.some((x) => x.id === c);
const cleanName = (s: unknown): string => String(s ?? '').replace(/[<>&"\p{Cc}]/gu, '').trim().slice(0, 14) || 'Gast';
const cleanLook = (l: unknown): Look => { const o = (l ?? {}) as Partial<Look>; return { hat: HAT_COSMETICS.some((x) => x.id === o.hat) ? o.hat! : null, trail: TRAILS.some((x) => x.color === o.trail) ? o.trail! : null }; };

export class App {
  readonly e: Engine;
  private ui = h('div', { class: 'ui' });
  private title: TitleView | null = null;
  private ses: HostSession | GuestSession | null = null;
  private set: Setup;
  private t0 = 0;
  private net: { host: HostNet; links: Map<string, Link>; players: LobbyP[]; tv: boolean; playing: boolean } | null = null;
  private guest: { link: Link; code: string } | null = null;
  private cleanup: Array<() => void> = [];

  constructor(private readonly host: HTMLElement, readonly tv: boolean) {
    host.textContent = '';
    this.e = new Engine(host, store.data.settings.quality);
    host.append(this.ui);
    const l = store.data.lastSetup;
    this.set = { mode: 'party', board: BOARDS.some((b) => b.id === l.board) ? l.board : BOARDS[0]!.id, rounds: l.rounds, bonus: l.bonus, difficulty: l.difficulty, humans: 1, chars: [store.data.profile.character], games: 5 };
    installNav();
    setClick((n) => audio.sfx(n, 0.8));
    this.apply();
    addEventListener('keydown', (e) => {
      if (!this.ses) return;
      if ((e.code === 'Escape' || e.code === 'KeyP') && !this.ui.querySelector('.over')) { if (e.code === 'Escape' && document.querySelector('.prompt [data-back]')) return; e.preventDefault(); this.pause(); }
      if (e.code === 'Space') this.ses.held = true;
    });
    addEventListener('keyup', (e) => { if (e.code === 'Space' && this.ses) this.ses.held = false; });
    this.e.renderer.domElement.addEventListener('pointerdown', () => { if (this.ses) this.ses.held = true; });
    for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { if (this.ses) this.ses.held = false; });
    let st = false;
    this.e.onFrame.push(() => {
      // Start-Taste am Controller öffnet das Pausemenü
      const p = this.ses && !document.documentElement.classList.contains('eg-hold') ? [...(navigator.getGamepads?.() ?? [])].some((g) => g?.buttons[9]?.pressed) : false;
      if (p && !st && !this.ui.querySelector('.over')) this.pause();
      st = p;
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.ses instanceof HostSession && !this.net && !this.ui.querySelector('.over')) this.pause(); });
  }
  async boot(room: string): Promise<void> {
    await document.fonts.load('600 20px Fredoka').catch(() => undefined);
    makePortraits(this.e);
    if (this.tv) { this.home(); await this.hostLobby(true); }
    else if (room) { this.home(); this.join(room); }
    else this.home();
  }
  private apply(): void {
    const s = store.data.settings;
    audio.settings(s);
    document.documentElement.classList.toggle('large', s.largeText);
    document.documentElement.classList.toggle('calm', s.reducedMotion);
  }
  private opts(): Opts {
    const s = store.data.settings;
    return { calm: !s.cameraShake || s.reducedMotion, fast: s.speed === 'fast' };
  }
  private look(): Look {
    const c = store.data.cosmetics;
    return { hat: c.hat, trail: TRAILS.find((t) => t.id === c.trail)?.color ?? null };
  }
  // ───── Bildschirme ─────
  private screen(cls: string, ...kids: Array<HTMLElement | null>): HTMLElement {
    for (const f of this.cleanup.splice(0)) f();
    const el = h('div', { class: 'scr pv-menu ' + cls }, kids);
    if (this.title && cls === 'side') this.title.low = true;
    this.ui.replaceChildren(el);
    // Konto-Knopf der easygames-Cloud nur im Hauptmenü, sonst verdeckt er Knöpfe
    document.body.classList.toggle('quiet', cls !== 'home');
    requestAnimationFrame(() => focusFirst(el));
    return el;
  }
  private stage(shift = 0): TitleView {
    if (!this.title) this.title = new TitleView(this.e);
    this.title.shift = shift;
    this.title.low = false;
    if (this.e.view !== this.title) this.e.setView(this.title);
    audio.music('menue');
    return this.title;
  }
  private top(t: string, back: () => void = () => this.home()): HTMLElement {
    return h('div', { class: 'top' }, btn('← Zurück', back, 'back', { 'data-back': true }), h('h2', null, t));
  }
  private resume(): Resume | null {
    try { const r = JSON.parse(localStorage.getItem(RESUME) ?? 'null') as Resume | null; return r && r.v === 2 && BOARDS.some((b) => b.id === r.cfg.boardId) ? r : null; } catch { return null; }
  }
  home(): void {
    this.leave();
    this.stage(1).show(null);
    const r = this.resume();
    this.screen('home',
      h('div', { class: 'logo' }, h('h1', null, h('span', null, 'PARTY'), h('span', null, 'VERSE')), h('p', null, 'Würfeln, zocken, Kronen klauen')),
      h('nav', { class: 'mainmenu' },
        r ? btn([h('i', null, '▶️'), h('span', null, h('b', null, 'Weiterspielen'), h('small', null, `${BOARDS.find((b) => b.id === r.cfg.boardId)!.name}, Runde ${r.state.round}`))], () => this.continue(r), 'mm go') : null,
        btn([h('i', null, '🎲'), h('span', null, h('b', null, 'Party'), h('small', null, '6 Welten, 1 bis 4 Spieler'))], () => { this.set.mode = 'party'; this.setup(); }, 'mm primary'),
        btn([h('i', null, '🎮'), h('span', null, h('b', null, 'Minispiel-Arena'), h('small', null, `${MINIS.length} Minispiele frei wählen`))], () => { this.set.mode = 'arena'; this.arena(); }, 'mm'),
        btn([h('i', null, '🌐'), h('span', null, h('b', null, 'Online & Handys'), h('small', null, 'Mitspielen per Link, Code oder QR'))], () => this.online(), 'mm on'),
        h('div', { class: 'mini4' }, btn(['👒', h('small', null, 'Aussehen')], () => this.wardrobe()), btn(['🏆', h('small', null, 'Erfolge')], () => this.trophies()), btn(['📖', h('small', null, 'Regeln')], () => this.help()), btn(['⚙️', h('small', null, 'Optionen')], () => this.options()))));
  }
  private seg<T extends string | number | boolean>(label: string, opts: Array<[T, string]>, get: () => T, set: (v: T) => void): HTMLElement {
    const box = h('div', { class: 'segs' });
    const draw = (): void => { box.replaceChildren(...opts.map(([v, t]) => btn(t, () => { set(v); draw(); (box.querySelector('.sel') as HTMLElement | null)?.focus({ preventScroll: true }); }, get() === v ? 'sel' : '', { 'aria-pressed': String(get() === v) }))); };
    draw();
    return h('div', { class: 'seg' }, h('label', null, label), box);
  }
  private boardPick(onChange: () => void = () => undefined): HTMLElement {
    const list = h('div', { class: 'boards' }), info = h('div', { class: 'binfo' });
    const draw = (): void => {
      const b = BOARDS.find((x) => x.id === this.set.board)!;
      list.replaceChildren(...BOARDS.map((x) => btn([h('img', { src: `bilder/${x.id}.webp`, alt: '', loading: 'lazy' }), h('b', null, x.name), h('span', { class: 'st' }, '★'.repeat(x.stars) + '☆'.repeat(5 - x.stars))], () => { this.set.board = x.id; draw(); onChange(); (list.querySelector('.sel') as HTMLElement).focus({ preventScroll: true }); }, 'bcard' + (x.id === this.set.board ? ' sel' : ''))));
      info.replaceChildren(h('b', null, b.sub), h('ul', null, b.rules.map((r) => h('li', null, r))));
    };
    draw();
    return h('div', { class: 'bpick' }, list, info);
  }
  private keep(): void {
    store.update((d) => { d.lastSetup = { board: this.set.board, rounds: this.set.rounds, bonus: this.set.bonus, humans: this.set.humans, difficulty: this.set.difficulty }; });
  }
  private rules(): HTMLElement[] {
    const s = this.set;
    return [
      this.seg('Runden', ROUND_CHOICES.map((r) => [r, String(r)]), () => s.rounds, (v) => { s.rounds = v; }),
      this.seg('Bonuskronen am Ende', [[true, 'An'], [false, 'Aus']], () => s.bonus, (v) => { s.bonus = v; }),
      this.seg('Computergegner', (Object.keys(DIFF) as Difficulty[]).map((d) => [d, DIFF[d]]), () => s.difficulty, (v) => { s.difficulty = v; }),
    ];
  }
  private setup(): void {
    this.stage(0).show(null);
    this.screen('wide', this.top('Wohin geht die Party?'), this.boardPick(), h('div', { class: 'opts' }, ...this.rules(), h('p', { class: 'note' }, `Eine Partie über ${this.set.rounds} Runden dauert ungefähr 3 Minuten je Runde.`)), h('div', { class: 'foot' }, btn('Weiter: Figuren wählen', () => { this.keep(); this.pickChars(() => this.setup()); }, 'primary go')));
  }
  /** Mitspieler an diesem Gerät und ihre Figuren */
  private pickChars(back: () => void): void {
    this.stage(0).show(null);
    const s = this.set;
    let cur = 0;
    const el = this.screen('wide', this.top('Wer spielt mit?', back)), body = h('div', { class: 'chars' });
    el.append(body);
    const draw = (): void => {
      const max = maxLocal(), n = Math.min(s.humans, max);
      s.humans = n;
      s.chars = s.chars.slice(0, n);
      cur = Math.min(cur, n - 1);
      const dev = devices(n), sel = s.chars[cur], c = sel ? getCharacter(sel) : null;
      body.replaceChildren(
        this.seg('Menschen an diesem Gerät', ([1, 2, 3, 4] as number[]).filter((x) => x <= max).map((x) => [x, String(x)]), () => s.humans, (v) => { s.humans = v; cur = Math.min(s.chars.length, v - 1); draw(); }),
        h('p', { class: 'note' }, n === 1 ? 'Die anderen übernimmt der Computer.' : 'Reihum die Figur wählen. Auf dem Brett teilt ihr euch das Gerät, in Minispielen steuert jeder für sich.', max < 4 ? ` Für ${max + 1} Spieler einen Controller anschließen – oder Handys über „Online“ dazuholen.` : ''),
        h('div', { class: 'slots4' }, Array.from({ length: n }, (_, i) => btn([s.chars[i] ? face(s.chars[i]!) : h('span', { class: 'face none' }, '?'), h('b', null, n === 1 ? store.data.profile.name : `Spieler ${i + 1}`), n > 1 ? h('small', null, dev[i]!.name) : null], () => { cur = i; draw(); }, 'pslot' + (i === cur ? ' sel' : '')))),
        h('div', { class: 'cgrid' }, CHARACTERS.map((q) => { const used = s.chars.findIndex((x) => x === q.id); return btn([face(q.id), h('b', null, q.name)], () => { s.chars[cur] = q.id; if (cur < n - 1 && !s.chars[cur + 1]) cur++; draw(); }, 'cc' + (used === cur ? ' sel' : ''), { disabled: used >= 0 && used !== cur }); })),
        c ? h('div', { class: 'cinfo' }, h('b', null, `${c.name}, ${c.species}`), h('span', null, c.tagline), h('span', null, `Eigener Würfel „${OWN_DICE[c.id]!.name}“: ${OWN_DICE[c.id]!.faces.join(' · ')}`)) : h('div'),
        h('div', { class: 'foot' }, btn(s.mode === 'party' ? 'Party starten!' : 'Los geht’s!', () => this.launchLocal(), 'primary go', { disabled: s.chars.filter(Boolean).length < n })));
      requestAnimationFrame(() => { if (!el.contains(document.activeElement)) (body.querySelector<HTMLElement>('.cc.sel') ?? body.querySelector<HTMLElement>('.cc:not([disabled])'))?.focus({ preventScroll: true }); });
    };
    draw();
    const re = (): void => draw();
    addEventListener('gamepadconnected', re);
    addEventListener('gamepaddisconnected', re);
    this.cleanup.push(() => { removeEventListener('gamepadconnected', re); removeEventListener('gamepaddisconnected', re); });
  }
  private fill(seats: Seat[]): Seat[] {
    const free = CHARACTERS.map((c) => c.id).filter((c) => !seats.some((s) => s.character === c)).sort(() => Math.random() - 0.5);
    for (let i = seats.length; i < 4; i++) { const c = free.shift()!; seats.push({ id: 'c' + i, name: getCharacter(c).name, character: c, look: { hat: null, trail: null }, owner: 'bot', difficulty: this.set.difficulty }); }
    return seats;
  }
  private config(seats: Seat[], arena: string[] | null): Start {
    const s = this.set, cfg: GameConfig = { boardId: s.board, rounds: s.rounds, bonus: s.bonus, players: seats.map((q) => ({ id: q.id, name: q.name, character: q.character, kind: q.owner === 'bot' ? 'bot' : 'human', difficulty: q.difficulty })) };
    return { cfg, seats, arena: arena ? { ids: arena } : null };
  }
  private picked: string[] = [];
  private launchLocal(): void {
    const s = this.set;
    if (s.humans === 1) store.update((d) => { d.profile.character = s.chars[0]!; });
    const seats: Seat[] = s.chars.map((c, i) => ({ id: 'p' + i, name: s.humans === 1 ? store.data.profile.name : `Spieler ${i + 1}`, character: c, look: i ? { hat: null, trail: null } : this.look(), owner: 'local', difficulty: 'normal' }));
    this.launch(this.config(this.fill(seats), s.mode === 'arena' ? this.picked : null), new Map());
  }
  private continue(r: Resume): void {
    const seats: Seat[] = r.cfg.players.map((p, i) => ({ id: p.id, name: p.name, character: p.character, look: i ? { hat: null, trail: null } : this.look(), owner: p.kind === 'human' ? 'local' : 'bot', difficulty: p.difficulty ?? 'normal' }));
    if (seats.filter((q) => q.owner === 'local').length > maxLocal()) return this.toast('Dafür brauchst du wieder genug Controller.');
    this.set.mode = 'party';
    this.set.board = r.cfg.boardId;
    this.launch({ cfg: r.cfg, seats, arena: null }, new Map(), r);
  }
  private loading(t = 'Die Welt wird aufgebaut …'): void {
    this.ui.replaceChildren(h('div', { class: 'load' }, h('i', null, '🎲'), h('b', null, t)));
  }
  private launch(st: Start, links: Map<string, Link>, load?: Resume): void {
    for (const f of this.cleanup.splice(0)) f();
    this.loading();
    const s = new HostSession(this.e, this.host, this.opts());
    this.ses = s;
    this.t0 = Date.now();
    this.host.append(this.ui);
    s.onSave = (d) => { if (st.arena || links.size) return; try { if (d) localStorage.setItem(RESUME, JSON.stringify(d)); else localStorage.removeItem(RESUME); } catch { /* voll */ } };
    s.onEnd = (r) => this.end(st, r, links.size > 0);
    this.gameUi(links.size > 0);
    document.body.classList.add('quiet');
    setTimeout(() => void s.begin(st, links, load).then(() => undefined, (e: unknown) => this.crash(e)), 60);
    this.whenReady(s);
  }
  private whenReady(s: HostSession | GuestSession): void {
    const f = (): void => { if (s.view || s.root.querySelector('.mscreen')) { this.ui.querySelector('.load')?.remove(); this.e.onFrame = this.e.onFrame.filter((x) => x !== f); } };
    this.e.onFrame.push(f);
  }
  private crash(e: unknown): void {
    console.error(e);
    this.toast('Da ist etwas schiefgegangen. Deine Partie ist bis zum Rundenanfang gesichert.');
    this.home();
  }
  private gameUi(online: boolean): void {
    this.ui.replaceChildren(h('div', { class: 'load' }, h('i', null, '🎲'), h('b', null, online ? 'Alle machen sich bereit …' : 'Die Welt wird aufgebaut …')), h('button', { class: 'pbtn', type: 'button', 'aria-label': 'Pause', 'data-pad-skip': true, on: { click: () => this.pause() } }, '⏸'));
  }
  private pause(): void {
    const s = this.ses;
    if (!s || this.ui.querySelector('.over')) return;
    if (!this.net && !this.guest) s.paused = true;
    const close = (): void => { el.remove(); s.paused = false; };
    const el = h('div', { class: 'over pv-menu' }, h('div', { class: 'box' }, h('h2', null, this.net || this.guest ? 'Menü' : 'Pause'),
      this.net ? h('p', { class: 'note' }, `Raumcode ${this.net.host.code} – wer rausfliegt, kann damit wieder einsteigen.`) : null,
      btn('Weiter', close, 'primary', { 'data-back': true }), this.audioRows(), btn('Partie verlassen', () => { el.remove(); this.home(); }, 'warn'),
      !this.net && !this.guest && !(s as HostSession).root.classList.contains('ar') ? h('p', { class: 'note' }, 'Du kannst später am Anfang dieser Runde weiterspielen.') : null));
    this.ui.append(el);
    focusFirst(el);
  }
  private end(st: Start, r: Result, online: boolean): void {
    const me = st.seats.filter((q) => (this.ses instanceof GuestSession ? q.id === this.guestId : q.owner === 'local')).map((q) => q.id), s = r.state, arena = !!st.arena;
    let fresh: string[] = [];
    if (me.length) {
      const best = r.rank.findIndex((id) => me.includes(id)), p = s.players[r.rank[best]!]!;
      store.update((d) => {
        if (arena) { d.stats.minigamesPlayed += r.minis; d.stats.minigamesWon += p.stats.miniWins; }
        else fresh = recordGame(d, { world: st.cfg.boardId, won: best === 0, online, rounds: st.cfg.rounds, players: 4, coinsEarned: p.stats.maxCoins + p.stats.miniCoins, steps: p.stats.steps, minigameWins: p.stats.miniWins, minigamesPlayed: r.minis, seconds: (Date.now() - this.t0) / 1000, finalCrowns: p.crowns, rank: best + 1 });
      });
    }
    const w = s.players[r.rank[0]!]!, host = this.net !== null, guest = this.guest !== null;
    const el = h('div', { class: 'over pv-menu final' }, h('div', { class: 'box big' }, h('div', { class: 'fw' }, face(w.character, 'huge'), h('div', null, h('small', null, 'Sieger'), h('h2', null, w.name), h('p', null, `„${getCharacter(w.character).lines.win}“`))),
      h('div', { class: 'ftab' }, r.rank.map((id, i) => { const p = s.players[id]!; return h('div', { class: 'fr' + (me.includes(id) ? ' me' : ''), style: `--c:${getCharacter(p.character).colors.primary}` }, h('b', { class: 'pl' }, `${i + 1}.`), face(p.character), h('span', { class: 'nm' }, p.name), arena ? h('b', null, `${p.coins} Punkte`) : h('span', { class: 'vals' }, cr(p.crowns), gl(p.coins)), h('small', null, `🎮 ${p.stats.miniWins} Siege`), arena ? null : h('small', null, `👣 ${p.stats.steps} Felder`)); })),
      fresh.length ? h('div', { class: 'newach' }, fresh.map((id) => { const a = ACHIEVEMENTS.find((x) => x.id === id)!; return h('span', null, '🏆 ', h('b', null, a.name), ' – ', a.description); })) : null,
      h('div', { class: 'row' }, guest ? h('p', { class: 'note' }, 'Der Gastgeber kann gleich die nächste Runde starten.') : btn(host ? 'Zurück in den Raum' : 'Nochmal!', () => { if (host) this.backToLobby(); else { this.leave(); this.launch(this.config(st.seats, arena ? st.arena!.ids : null), new Map()); } }, 'primary go'), btn('Hauptmenü', () => this.home(), ''))));
    this.ui.append(el);
    focusFirst(el);
  }
  /** Laufende Partie und Verbindungen beenden */
  private leave(keepNet = false): void {
    this.ses?.dispose(keepNet);
    this.ses = null;
    if (!keepNet) {
      if (this.net) { for (const l of this.net.links.values()) { l.send({ k: 'bye' }); setTimeout(() => l.close(), 300); } this.net.host.close(); this.net = null; }
      this.guest?.link.close();
      this.guest = null;
    }
  }
  toast(t: string): void {
    const e = h('div', { class: 'toast', role: 'status' }, t);
    this.host.append(e);
    setTimeout(() => e.remove(), 4200);
  }
  // ───── Minispiel-Arena ─────
  private arenaList(): HTMLElement {
    const grid = h('div', { class: 'mgrid' }), det = h('div', { class: 'mdet' });
    const T: Record<string, string> = { ffa: 'Alle', '2v2': '2:2', '1v3': '1:3', duel: 'Duell', boss: 'Boss' };
    const draw = (id: string): void => { const m = MINIS.find((x) => x.id === id)!; det.replaceChildren(h('b', null, `${m.icon} ${m.name}`), h('span', null, m.desc)); };
    for (const m of MINIS) { const b = btn([h('i', null, m.icon), h('b', null, m.name), h('small', null, T[m.type])], () => { this.picked = [m.id]; this.pickChars(() => this.arena()); }, 'mc'); b.addEventListener('focus', () => draw(m.id)); b.addEventListener('pointerenter', () => draw(m.id)); grid.append(b); }
    draw(MINIS[0]!.id);
    return h('div', { class: 'mwrap' }, grid, det);
  }
  private draw(n: number): string[] {
    const bag = POOL.filter((m) => m.type !== 'duel').map((m) => m.id).sort(() => Math.random() - 0.5);
    return bag.slice(0, n);
  }
  private arena(): void {
    this.stage(0).show(null);
    this.screen('wide', this.top('Minispiel-Arena'), h('div', { class: 'opts line' }, this.seg('Turnier: zufällige Spiele', [[3, '3'], [5, '5'], [10, '10']], () => this.set.games, (v) => { this.set.games = v; }), btn('Turnier starten', () => { this.picked = this.draw(this.set.games); this.pickChars(() => this.arena()); }, 'primary go')), h('p', { class: 'note' }, 'Oder ein Minispiel aussuchen:'), this.arenaList());
  }
  // ───── Online ─────
  private nameField(): HTMLElement {
    const i = h('input', { type: 'text', maxlength: 14, value: store.data.profile.name, 'aria-label': 'Dein Name', autocomplete: 'off' });
    i.addEventListener('change', () => { store.update((d) => { d.profile.name = cleanName(i.value); }); i.value = store.data.profile.name; });
    return h('div', { class: 'seg' }, h('label', null, 'Dein Name'), i);
  }
  private charRow(sel: () => CharacterId, set: (c: CharacterId) => void, taken: () => CharacterId[] = () => []): HTMLElement {
    const box = h('div', { class: 'cgrid sm' });
    const draw = (): void => { box.replaceChildren(...CHARACTERS.map((q) => btn([face(q.id), h('b', null, q.name)], () => { set(q.id); draw(); }, 'cc' + (sel() === q.id ? ' sel' : ''), { disabled: taken().includes(q.id) && sel() !== q.id }))); };
    draw();
    return box;
  }
  private online(code = ''): void {
    this.leave();
    this.stage(0).show(null);
    if (!p2pSupported()) { this.screen('wide', this.top('🌐 Online & Handys'), h('p', { class: 'note' }, 'Dieser Browser kann keine Online-Verbindungen aufbauen. Offline spielen geht trotzdem.')); return; }
    const inp = h('input', { type: 'text', class: 'code', maxlength: 5, value: code, placeholder: 'CODE', 'aria-label': 'Raumcode', autocomplete: 'off', autocapitalize: 'characters' });
    inp.addEventListener('input', () => { inp.value = normCode(inp.value); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && isCode(inp.value)) this.join(inp.value); });
    this.screen('wide', this.top('🌐 Online & Handys'), h('p', { class: 'note' }, 'Bis zu 4 Spieler, jeder an seinem eigenen Gerät: Handy, PC, Tablet oder TV. Alle treten per Link, Code oder QR-Code bei, egal wo sie sind.'),
      h('div', { class: 'on2' },
        h('div', { class: 'pane' }, h('h3', null, 'Raum eröffnen'), h('p', null, 'Du bist Gastgeber und wählst Welt und Regeln.'), btn('🌐 Raum eröffnen', () => void this.hostLobby(false), 'primary go'), btn('📺 Auf dem TV: nur zeigen, Handys spielen', () => void this.hostLobby(true), '')),
        h('div', { class: 'pane' }, h('h3', null, 'Beitreten'), h('p', null, 'Code vom Gastgeber eingeben:'), inp, btn('Beitreten', () => { if (isCode(inp.value)) this.join(inp.value); else this.toast('Der Code hat 5 Zeichen.'); }, 'go')),
        h('div', { class: 'pane' }, h('h3', null, 'Du'), this.nameField(), this.charRow(() => store.data.profile.character, (c) => store.update((d) => { d.profile.character = c; })))));
  }
  private async hostLobby(tv: boolean): Promise<void> {
    this.loading('Raum wird eröffnet …');
    let host: HostNet;
    try { host = await openRoom(); } catch (e) { this.toast((e as Error).message); return this.online(); }
    const p = store.data.profile, players: LobbyP[] = tv ? [] : [{ id: 'p0', name: p.name, character: p.character, look: this.look(), owner: 'local' }];
    this.net = { host, links: new Map(), players, tv, playing: false };
    let nr = 1;
    host.onLink((l) => {
      let id = '';
      l.onMessage((raw) => {
        const m = raw as LobbyMsg, net = this.net;
        if (!net || m.k !== 'hello') return;
        if (net.playing) {
          if (id) return;
          if (!(this.ses instanceof HostSession && this.ses.rejoin(cleanName(m.name), l))) l.send({ k: 'full' });
          return;
        }
        const want = isChar(m.character) ? m.character : 'pip', taken = net.players.filter((q) => q.id !== id).map((q) => q.character), c = taken.includes(want) ? CHARACTERS.find((x) => !taken.includes(x.id))!.id : want;
        if (id) { const q = net.players.find((x) => x.id === id); if (q) { q.name = cleanName(m.name); q.character = c; q.look = cleanLook(m.look); } }
        else {
          if (net.players.length >= 4) { l.send({ k: 'full' }); return; }
          id = 'g' + nr++;
          net.links.set(id, l);
          net.players.push({ id, name: cleanName(m.name), character: c, look: cleanLook(m.look), owner: 'remote' });
          audio.sfx('item');
        }
        this.lobby();
      });
      l.onClose(() => { const net = this.net; if (!net || !id) return; if (net.playing) return; net.links.delete(id); net.players = net.players.filter((q) => q.id !== id); this.lobby(); });
    });
    this.lobby();
  }
  private tell(): void {
    const n = this.net!, s = this.set;
    for (const [id, l] of n.links) l.send({ k: 'lobby', players: n.players, you: id, mode: s.mode, board: s.board, rounds: s.rounds, games: s.games, bonus: s.bonus } satisfies LobbyMsg);
  }
  private plist(players: LobbyP[], me: string): HTMLElement {
    return h('div', { class: 'plist' }, [0, 1, 2, 3].map((i) => { const p = players[i]; return h('div', { class: 'pl4' + (p ? '' : ' e') + (p?.id === me ? ' me' : '') }, p ? face(p.character) : h('span', { class: 'face none' }, '🤖'), h('b', null, p ? p.name : 'Computer')); }));
  }
  private lobby(): void {
    const n = this.net;
    if (!n) return;
    this.tell();
    const old = this.ui.querySelector('.lobby'), scroll = old?.scrollTop ?? 0, foc = document.activeElement?.textContent ?? '';
    this.stage(0).show(null);
    const link = inviteLink(n.host.code), s = this.set, ch = (): void => this.tell();
    const wrap = (e: HTMLElement): HTMLElement => { e.addEventListener('click', () => setTimeout(ch, 0)); return e; };
    const el = this.screen('wide lobby' + (n.tv ? ' tv' : ''), this.top('🌐 Dein Raum', () => this.home()),
      h('div', { class: 'on2' },
        h('div', { class: 'pane inv' }, h('div', { class: 'qr' }, qrCanvas(link, n.tv ? 420 : 240)), h('div', null, h('p', null, 'Mit dem Handy scannen oder Code eingeben:'), h('div', { class: 'bigcode' }, n.host.code),
          h('div', { class: 'row' }, btn('🔗 Link kopieren', () => { void navigator.clipboard?.writeText(link).then(() => this.toast('Link kopiert!'), () => this.toast(link)); }), typeof navigator.share === 'function' ? btn('📤 Teilen', () => { void navigator.share({ title: 'PARTYVERSE', text: `Spiel mit! Code: ${n.host.code}`, url: link }).catch(() => undefined); }) : null))),
        h('div', { class: 'pane' }, h('h3', null, `Mitspieler (${n.players.length} von 4)`), this.plist(n.players, 'p0'), h('p', { class: 'note' }, n.tv ? 'Der Fernseher zeigt die Party. Gespielt wird mit den Handys.' : 'Freie Plätze übernimmt der Computer.'),
          n.tv ? null : this.charRow(() => n.players[0]!.character, (c) => { n.players[0]!.character = c; store.update((d) => { d.profile.character = c; }); this.lobby(); }, () => n.players.slice(1).map((q) => q.character)))),
      h('div', { class: 'opts' }, this.seg('Was spielt ihr?', [['party' as Mode, '🎲 Party'], ['arena' as Mode, '🎮 Minispiel-Turnier']], () => s.mode, (v) => { s.mode = v; this.lobby(); })),
      s.mode === 'party' ? wrap(this.boardPick()) : null,
      wrap(h('div', { class: 'opts' }, ...(s.mode === 'party' ? this.rules() : [this.seg('Anzahl Spiele', [[3, '3'], [5, '5'], [10, '10']], () => s.games, (v) => { s.games = v; }), this.rules()[2]!]))),
      h('div', { class: 'foot' }, btn(n.players.length ? 'Party starten!' : 'Warte auf Handys …', () => this.startOnline(), 'primary go', { disabled: !n.players.length })));
    el.scrollTop = scroll;
    if (foc && old) requestAnimationFrame(() => ([...el.querySelectorAll('button')].find((b) => b.textContent === foc && !b.disabled))?.focus({ preventScroll: true }));
  }
  private startOnline(): void {
    const n = this.net!;
    this.keep();
    n.playing = true;
    const seats: Seat[] = n.players.map((p) => ({ ...p, difficulty: 'normal' }));
    this.launch(this.config(this.fill(seats), this.set.mode === 'arena' ? this.draw(this.set.games) : null), n.links);
  }
  private backToLobby(): void {
    const n = this.net!;
    this.leave(true);
    n.playing = false;
    n.players = n.players.filter((p) => p.owner === 'local' || n.links.get(p.id)?.state === 'open');
    for (const id of [...n.links.keys()]) if (!n.players.some((p) => p.id === id)) n.links.delete(id);
    this.lobby();
  }
  private guestId = '';
  private join(code: string): void {
    this.leave();
    this.stage(0).show(null);
    this.loading('Verbinde mit Raum ' + code + ' …');
    void joinRoom(code).then((link) => {
      this.guest = { link, code };
      const hello = (): void => link.send({ k: 'hello', name: store.data.profile.name, character: store.data.profile.character, look: this.look() } satisfies LobbyMsg);
      link.onMessage((raw) => {
        const m = raw as LobbyMsg | Msg;
        if (this.guest?.link !== link) return;
        if (m.k === 'lobby') { this.ses?.dispose(true); this.ses = null; this.guestLobby(m, hello); }
        else if (m.k === 'full') { this.toast('Der Raum ist voll oder das Spiel läuft schon.'); this.online(); }
        else if (m.k === 'bye') { this.toast('Der Gastgeber hat den Raum geschlossen.'); this.home(); }
        else if (m.k === 'start') this.guestStart(m, link, code);
      });
      link.onClose(() => { if (this.guest?.link === link && !this.ses) { this.toast('Die Verbindung zum Raum ist weg.'); this.online(code); } });
      hello();
      setTimeout(hello, 1500);
    }, (e: Error) => { this.toast(e.message); this.online(code); });
  }
  private guestLobby(m: Extract<LobbyMsg, { k: 'lobby' }>, hello: () => void): void {
    this.stage(0).show(null);
    const me = m.players.find((p) => p.id === m.you), foc = document.activeElement?.textContent ?? '', had = !!this.ui.querySelector('.lobby');
    const name = this.nameField();
    name.querySelector('input')!.addEventListener('change', hello);
    const el = this.screen('wide lobby', this.top('🌐 Im Raum', () => this.home()),
      h('div', { class: 'on2' }, h('div', { class: 'pane' }, h('h3', null, 'Mitspieler'), this.plist(m.players, m.you), h('p', { class: 'note' }, m.mode === 'party' ? `Gespielt wird ${BOARDS.find((b) => b.id === m.board)?.name ?? ''} über ${m.rounds} Runden.` : `Minispiel-Turnier über ${m.games} Spiele.`), h('p', { class: 'waitl' }, 'Der Gastgeber startet gleich …')),
        h('div', { class: 'pane' }, h('h3', null, 'Du'), name, this.charRow(() => me?.character ?? 'pip', (c) => { store.update((d) => { d.profile.character = c; }); hello(); }, () => m.players.filter((q) => q.id !== m.you).map((q) => q.character)))));
    if (had && foc) requestAnimationFrame(() => ([...el.querySelectorAll('button')].find((b) => b.textContent === foc))?.focus({ preventScroll: true }));
  }
  private guestStart(m: Extract<Msg, { k: 'start' }>, link: Link, code: string): void {
    for (const f of this.cleanup.splice(0)) f();
    this.ses?.dispose(true);
    this.guestId = m.you;
    this.t0 = Date.now();
    const s = new GuestSession(this.e, this.host, this.opts(), link);
    this.ses = s;
    this.host.append(this.ui);
    this.gameUi(true);
    s.onEnd = (r) => this.end(m.start, r, true);
    s.onLost = () => { if (this.ses !== s) return; this.toast(`Verbindung verloren. Mit Code ${code} kannst du wieder einsteigen.`); this.online(code); };
    this.whenReady(s);
    void s.begin(m).catch((e: unknown) => this.crash(e));
  }
  // ───── Aussehen, Erfolge, Regeln, Optionen ─────
  private wardrobe(): void {
    const t = this.stage(1);
    const show = (): void => t.show(store.data.profile.character, store.data.cosmetics.hat, this.look().trail);
    const row = (kind: 'hat' | 'trail', list: ReadonlyArray<{ id: string; name: string; color?: number }>): HTMLElement => {
      const box = h('div', { class: 'wear' });
      const draw = (): void => {
        const cur = store.data.cosmetics[kind];
        box.replaceChildren(btn('Ohne', () => { store.update((q) => { q.cosmetics[kind] = null; }); draw(); show(); }, cur ? '' : 'sel'), ...list.map((c) => { const ok = isUnlocked(store.data, kind, c.id), a = unlockingAchievement(kind, c.id); return btn([c.color !== undefined ? h('i', { class: 'dot', style: `background:#${c.color.toString(16).padStart(6, '0')}` }) : null, h('b', null, c.name), ok ? null : h('small', null, `🔒 ${a?.description ?? ''}`)], () => { store.update((q) => { q.cosmetics[kind] = c.id; }); draw(); show(); }, cur === c.id ? 'sel' : '', { disabled: !ok }); }));
      };
      draw();
      return box;
    };
    this.screen('side', this.top('Aussehen'), this.nameField(), this.charRow(() => store.data.profile.character, (c) => { store.update((q) => { q.profile.character = c; }); this.set.chars = [c]; show(); }), h('h3', null, 'Hut'), row('hat', HAT_COSMETICS), h('h3', null, 'Glitzerspur'), row('trail', TRAILS));

    show();
  }
  private trophies(): void {
    this.stage(0).show(null);
    const s = store.data, st = s.stats, n = Object.keys(s.achievements).length;
    this.screen('wide', this.top(`Erfolge (${n} von ${ACHIEVEMENTS.length})`), h('div', { class: 'stats' }, ([['Partien', st.games], ['Siege', st.wins], ['Minispiele', st.minigamesPlayed], ['Minispiel-Siege', st.minigamesWon], ['Felder gelaufen', st.steps]] as const).map(([a, b]) => h('span', null, h('b', null, b), a))),
      h('div', { class: 'ach' }, ACHIEVEMENTS.map((a) => { const ok = typeof s.achievements[a.id] === 'number', p = Math.min(1, a.progress(st) / a.goal); return h('div', { class: 'ac' + (ok ? ' ok' : ''), tabindex: 0 }, h('i', null, ok ? '🏆' : '🔒'), h('div', null, h('b', null, a.name), h('span', null, a.description), a.goal > 1 && !ok ? h('em', null, h('u', { style: `width:${p * 100}%` })) : null)); })));
  }
  private help(): void {
    this.stage(0).show(null);
    const K: SpaceKind[] = ['blue', 'red', 'item', 'event', 'lucky', 'unlucky', 'vs', 'villain', 'bank', 'chaos', 'shop', 'ghost', 'station', 'gate'];
    const sec = (t: string, ...k: HTMLElement[]): HTMLElement => h('section', { tabindex: 0 }, h('h3', null, t), ...k);
    this.screen('wide help', this.top('So wird gespielt'),
      sec('Das Ziel', h('p', null, 'Sammle Glimmer und kauf dafür Kronen. Wer nach der letzten Runde die meisten Kronen hat, gewinnt. Bei Gleichstand zählen die Glimmer.')),
      sec('Eine Runde', h('p', null, 'Alle würfeln reihum mit dem Zehnerwürfel oder dem eigenen Würfel ihrer Figur und ziehen über das Brett. Danach treten alle in einem Minispiel an. Die Farbe des letzten Felds bestimmt die Teams.')),
      sec('Steuerung', h('p', null, 'Überall gleich: Stick zum Laufen, A und B für Aktionen. Tastatur: WASD oder Pfeile, Leertaste oder Enter = A, Umschalt oder E = B. Am Handy erscheinen Stick und Knöpfe von selbst. Tippen und halten spult Computerzüge vor.')),
      sec('Felder', h('div', { class: 'hl' }, K.map((k) => h('div', null, h('img', { src: spaceIcon(k), alt: '' }), h('span', null, h('b', null, SPACE[k].name), SPACE[k].desc))))),
      sec('Gegenstände', h('div', { class: 'hl' }, Object.values(ITEMS).map((i) => h('div', null, h('i', null, i.icon), h('span', null, h('b', null, i.name), i.desc))))),
      sec('Gefährten', h('p', null, 'Ab Runde 3 taucht ein Gefährte auf. Wer ihn erreicht, startet einen Wettstreit; der Sieger bekommt ihn für drei Runden.'), h('div', { class: 'hl' }, Object.values(BUDDIES).map((i) => h('div', null, h('i', null, i.icon), h('span', null, h('b', null, i.name), i.desc))))),
      sec('Eigene Würfel', h('div', { class: 'hl' }, CHARACTERS.map((c) => h('div', null, face(c.id), h('span', null, h('b', null, `${c.name}: ${OWN_DICE[c.id]!.name}`), OWN_DICE[c.id]!.faces.join(' · ')))))),
      sec('Endspurt', h('p', null, 'In den letzten Runden zählen blaue und rote Felder doppelt, das Endspurt-Rad ändert die Regeln, und wer auf dem Feld eines anderen landet, fordert ihn zum Duell. Vorher stört Graf Störfunk mit einem Bosskampf.')),
      sec('Welten', h('div', { class: 'hl' }, BOARDS.map((b) => h('div', null, h('i', null, '★'.repeat(b.stars)), h('span', null, h('b', null, b.name), b.rules.join(' ')))))),
      sec('Mitwirkende', h('p', null, 'Spiel, Figuren, Musik und Welten: easygames. 3D-Modelle teils von KayKit, Kenney und Quaternius (CC0). Schrift: Fredoka (OFL).')));
  }
  private audioRows(): HTMLElement {
    const r = (t: string, k: 'master' | 'music' | 'sfx'): HTMLElement => {
      const i = h('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(store.data.settings[k] * 100), 'aria-label': t });
      i.addEventListener('input', () => { store.update((d) => { d.settings[k] = +i.value / 100; d.settings.muted = false; }); this.apply(); if (k !== 'music') audio.sfx('coin', 0.7); });
      return h('div', { class: 'seg' }, h('label', null, t), i);
    };
    return h('div', { class: 'aud' }, r('Lautstärke', 'master'), r('Musik', 'music'), r('Effekte', 'sfx'));
  }
  private options(): void {
    this.stage(1).show(null);
    const s = (): typeof store.data.settings => store.data.settings, up = (f: (x: typeof store.data.settings) => void): void => { store.update((d) => f(d.settings)); this.apply(); };
    this.screen('side', this.top('Optionen'), this.nameField(), this.audioRows(),
      this.seg('Grafik', [['auto', 'Automatisch'], ['low', 'Niedrig'], ['medium', 'Mittel'], ['high', 'Hoch']], () => s().quality, (v) => { up((x) => { x.quality = v; }); this.e.setQuality(v); }),
      this.seg('Tempo auf dem Brett', [['normal', 'Normal'], ['fast', 'Schnell']], () => s().speed, (v) => up((x) => { x.speed = v; })),
      this.seg('Kamerawackeln', [[true, 'An'], [false, 'Aus']], () => s().cameraShake, (v) => up((x) => { x.cameraShake = v; })),
      this.seg('Große Schrift', [[false, 'Aus'], [true, 'An']], () => s().largeText, (v) => up((x) => { x.largeText = v; })),
      this.seg('Weniger Bewegung', [[false, 'Aus'], [true, 'An']], () => s().reducedMotion, (v) => up((x) => { x.reducedMotion = v; })),
      document.fullscreenEnabled ? btn('⛶ Vollbild', () => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen().catch(() => undefined); }) : null);

  }
}
