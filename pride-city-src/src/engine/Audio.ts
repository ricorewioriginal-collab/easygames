/* Klang: echte, frei nutzbare Aufnahmen (CC0, siehe CREDITS.md) aus assets/audio – Musik je Stimmung als Playlist,
   Effekte, Stimmen und Stadt-Atmo als kleine Klangdateien. Der alte Synthesizer bleibt nur als Ersatz, solange eine Datei
   noch lädt oder offline fehlt, und für die Rhythmus-Spiele (Beat im festen Takt). */

export type Sfx = 'rain' | 'thunder' | 'move' | 'ok' | 'back' | 'coin' | 'win' | 'miss' | 'hit' | 'open' | 'step' | 'cheer'
  | 'door' | 'engine' | 'horn' | 'siren' | 'glass' | 'pour' | 'phone' | 'shower' | 'cook' | 'kiss' | 'giggle' | 'sheets' | 'heart' | 'splash' | 'tram' | 'camera' | 'applause' | 'whoosh' | 'slap' | 'boing' | 'squeak' | 'boom' | 'rotor' | 'crash' | 'skid';

let ctx: AudioContext | null = null;
let master: GainNode, sfxBus: GainNode, musicBus: GainNode;
let musicTimer = 0;
let nextNote = 0;
let step = 0;
let song: Song | null = null;
export const vol = { music: .55, sfx: .8, /** Vibration (Handy und Controller) */ vib: true };

/* Vibration als Rückmeldung: Handy (navigator.vibrate) und Controller (Rumble), kostet nichts im Bild-Takt */
const BUZZ: Partial<Record<Sfx, number[]>> = { coin: [14], win: [30, 50, 70], hit: [28], slap: [32], boing: [22], miss: [70], phone: [90, 70, 90], door: [10], horn: [40], thunder: [120] };
let buzzT = 0;
export function buzz(p: number[]) {
  if (!vol.vib) return;
  const now = performance.now(); if (now - buzzT < 90) return; buzzT = now;
  try { if (matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(p); } catch { /* nicht unterstützt */ }
  try {
    for (const g of navigator.getGamepads?.() || []) {
      const a = (g as Gamepad & { vibrationActuator?: { playEffect?(t: string, o: object): Promise<unknown> } } | null)?.vibrationActuator;
      a?.playEffect?.('dual-rumble', { duration: p.reduce((x, y) => x + y, 0), strongMagnitude: p.length > 1 ? .6 : .25, weakMagnitude: .5 })?.catch?.(() => {});
    }
  } catch { /* kein Controller */ }
}
/** weitere Tonquellen (Autoradio), die dem Musikregler folgen */
export const onVolume: Array<() => void> = [];

export interface Song { bpm: number; chords: number[][]; bass?: boolean; hats?: boolean; kick?: boolean; lead?: number[] }

export const SONGS: Record<string, Song> = {
  title: { bpm: 104, chords: [[57, 61, 64, 68], [54, 57, 61, 64], [50, 54, 57, 61], [52, 56, 59, 64]], bass: true, hats: true, kick: true, lead: [76, 0, 73, 0, 71, 73, 0, 76, 78, 0, 76, 0, 73, 0, 71, 0] },
  city: { bpm: 96, chords: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], bass: true, hats: true },
  show: { bpm: 120, chords: [[57, 61, 64, 68], [54, 57, 61, 64], [50, 54, 57, 61], [52, 56, 59, 64]], bass: true, hats: true, kick: true, lead: [76, 0, 76, 78, 0, 80, 0, 76, 0, 73, 0, 76, 78, 0, 0, 0] },
  // Autoradio: Neon 88 (Synthwave) und Hafen Lounge (ruhig, ohne Schlagzeug)
  neon: { bpm: 108, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]], bass: true, hats: true, kick: true, lead: [69, 72, 76, 72, 69, 72, 76, 79, 77, 76, 72, 69, 67, 69, 72, 0] },
  lounge: { bpm: 84, chords: [[50, 53, 57, 60, 64], [55, 59, 62, 65], [48, 52, 55, 59, 62], [45, 48, 52, 55, 59]], bass: true, lead: [74, 0, 0, 72, 0, 69, 0, 0, 71, 0, 0, 67, 0, 0, 0, 0] },
  club: { bpm: 124, chords: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]], bass: true, hats: true, kick: true, lead: [81, 0, 79, 81, 0, 76, 0, 79, 0, 81, 0, 84, 81, 0, 79, 0] },
};
/** Rhythmus-Spiele brauchen den Beat im festen Takt: dafür bleibt der Sequenzer (Tanzbattle) */
SONGS.beatShow = SONGS.show; SONGS.beatClub = SONGS.club;

export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.connect(master);
  applyVolume();
  loadBank();
  if (want) playMood(want); else if (song) startLoop();
}

export function applyVolume() {
  for (const f of onVolume) f();
  if (!ctx) return;
  sfxBus.gain.value = vol.sfx;
  musicBus.gain.value = vol.music * .32;
  if (realBus) realBus.gain.value = vol.music * .85;
}

/* ---------- echte Klangdateien ---------- */
const AUDIO = './assets/audio/';
/** Effekt → Varianten in assets/audio/sfx (zufällig gewählt, leicht verstimmt, damit nichts mechanisch klingt) */
const BANK: Partial<Record<Sfx, string[]>> = {
  move: ['ui_move'], ok: ['ui_ok'], back: ['ui_back'], open: ['ui_open'], miss: ['ui_miss'],
  coin: ['coin1', 'coin2', 'cash'], win: ['win1', 'win2'], hit: ['punch1', 'punch2', 'punch3'], slap: ['slap'],
  step: ['step1', 'step2', 'step3', 'step4'], cheer: ['cheers', 'crowdaah'], applause: ['applause'],
  door: ['door1', 'door2'], engine: ['carstart'], horn: ['horn'], siren: ['siren'], glass: ['glass1', 'glass2'],
  pour: ['pour'], cook: ['cook'], giggle: ['giggle', 'laugh'], sheets: ['sheets1', 'sheets2'], splash: ['splash'],
  camera: ['camera'], crash: ['crash1', 'crash2'], shower: ['l_shower'],
};
/** Stimmen der Leute (Kauderwelsch-Silben wie in vielen Spielen, dazu echte Reaktionen) */
const VOICE = { m: ['vm1', 'vm2', 'vm3', 'vm4', 'vm5', 'vm6'], f: ['vf1', 'vf2', 'vf3', 'vf4', 'vf5'], w: ['vw1', 'vw2'] };
export type React = 'laugh' | 'gasp' | 'wolf' | 'whistle' | 'hello' | 'cheer' | 'aah';
const REACT: Record<React, string> = { laugh: 'laugh', gasp: 'gasp', wolf: 'wolfwhistle', whistle: 'whistle', hello: 'hello', cheer: 'cheers', aah: 'crowdaah' };
const bufs = new Map<string, AudioBuffer | null>();
const loading = new Map<string, Promise<AudioBuffer | null>>();
function getBuf(n: string): Promise<AudioBuffer | null> {
  let p = loading.get(n);
  if (!p) {
    p = fetch(AUDIO + 'sfx/' + n + '.m4a').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .then((b) => new Promise<AudioBuffer>((ok, no) => ctx!.decodeAudioData(b, ok, no)))
      .then((b) => { bufs.set(n, b); return b; }).catch(() => { bufs.set(n, null); return null; });
    loading.set(n, p);
  }
  return p;
}
/** alle kleinen Klänge im Hintergrund laden (~1,8 MB), nacheinander in Häppchen, damit das Spiel nicht hakt */
function loadBank() {
  if (!ctx || loading.size) return;
  const all = [...new Set([...Object.values(BANK).flat(), ...VOICE.m, ...VOICE.f, ...VOICE.w, ...Object.values(REACT), 'dog1', 'dog2', 'creak', 'l_engine'])] as string[];
  let i = 0;
  const next = () => { const part = all.slice(i, i += 4); if (part.length) Promise.all(part.map(getBuf)).then(() => setTimeout(next, 30)); };
  next();
}
/** Datei abspielen, falls geladen; true = gespielt. pan -1..1 für die Richtung */
function playBuf(n: string, g = 1, rate = 1, pan = 0, bus: GainNode = sfxBus, when = 0): AudioBufferSourceNode | null {
  const b = bufs.get(n); if (!ctx || !b) { if (ctx && !loading.has(n)) getBuf(n); return null; }
  const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; v.gain.value = g;
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); s.connect(v); v.connect(p); p.connect(bus); }
  else { s.connect(v); v.connect(bus); }
  s.start(when || ctx.currentTime); return s;
}
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
function playAny(names: string[], g = 1, rateVar = .06, pan = 0) {
  const ok = names.filter((n) => bufs.get(n)); if (!ok.length) { names.forEach((n) => { if (!loading.has(n)) getBuf(n); }); return false; }
  return !!playBuf(pick(ok), g, 1 + (Math.random() * 2 - 1) * rateVar, pan);
}
/** Person spricht (Sprechblase, Gespräch): Silben passend zu Mann/Frau, leiser je weiter weg (dist in m), pan = Richtung */
export function voice(g: 'm' | 'f' | 'w', dist = 3, pan = 0, pitch = 1) {
  if (!ctx) return;
  const k = Math.max(0, 1 - dist / 22); if (k <= 0) return;
  const n = 1 + Math.floor(Math.random() * 3), list = VOICE[g];
  for (let i = 0; i < n; i++) {
    const t = ctx.currentTime + i * (.2 + Math.random() * .12), b = pick(list);
    if (!bufs.get(b)) { getBuf(b); continue; }
    playBuf(b, .55 * k, pitch * (.94 + Math.random() * .12), pan, sfxBus, t);
  }
}
/** echte Reaktion (Lachen, Staunen, Pfiff, Hallo, Jubel) mit Entfernung */
export function react(k: React, dist = 3, pan = 0) {
  if (!ctx) return; const g = Math.max(0, 1 - dist / 26); if (g > 0) playBuf(REACT[k], .8 * g, .95 + Math.random() * .1, pan);
}

const freq = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

function tone(n: number, t: number, d: number, type: OscillatorType, g: number, bus: GainNode, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), v = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq(n), t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq(n + slide), t + d);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .01); v.gain.exponentialRampToValueAtTime(.0008, t + d);
  o.connect(v); v.connect(bus); o.start(t); o.stop(t + d + .05);
}
function noise(t: number, d: number, g: number, bus: GainNode, hp = 6000, lp = 0) {
  if (!ctx) return;
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * d), ctx.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain();
  f.type = lp ? 'bandpass' : 'highpass'; f.frequency.value = lp || hp; s.buffer = b;
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + d);
  s.connect(f); f.connect(v); v.connect(bus); s.start(t);
}

export function sfx(k: Sfx) {
  const b = BUZZ[k]; if (b) buzz(b);
  if (!ctx) return;
  const real = BANK[k];
  if (real && playAny(real, k === 'step' ? .45 : k === 'move' ? .5 : 1, k === 'step' ? .12 : .05)) return;
  const t = ctx.currentTime;
  switch (k) {
    case 'move': tone(84, t, .05, 'triangle', .12, sfxBus); break;
    case 'ok': tone(76, t, .08, 'triangle', .2, sfxBus); tone(83, t + .06, .12, 'triangle', .18, sfxBus); break;
    case 'back': tone(72, t, .1, 'triangle', .16, sfxBus, -5); break;
    case 'open': tone(67, t, .12, 'sine', .2, sfxBus, 12); break;
    case 'coin': tone(88, t, .07, 'square', .08, sfxBus); tone(95, t + .07, .2, 'square', .08, sfxBus); break;
    case 'win': [72, 76, 79, 84].forEach((n, i) => tone(n, t + i * .09, .3, 'triangle', .18, sfxBus)); break;
    case 'miss': tone(50, t, .18, 'sawtooth', .08, sfxBus, -4); break;
    case 'hit': tone(91, t, .06, 'square', .07, sfxBus); noise(t, .05, .08, sfxBus, 8000); break;
    case 'step': noise(t, .04, .03, sfxBus, 1800); break;
    case 'cheer': for (let i = 0; i < 6; i++) noise(t + i * .05, .25, .05, sfxBus, 1200 + i * 300); break;
    case 'applause': for (let i = 0; i < 40; i++) noise(t + Math.random() * 1.6, .03, .05 + Math.random() * .05, sfxBus, 0, 1500 + Math.random() * 2500); break;
    case 'door': tone(45, t, .12, 'square', .06, sfxBus, -3); noise(t, .08, .1, sfxBus, 0, 400); tone(40, t + .18, .2, 'sine', .25, sfxBus, -6); noise(t + .18, .1, .12, sfxBus, 0, 250); break;
    case 'engine': for (let i = 0; i < 3; i++) tone(31 + i, t + i * .12, .5, 'sawtooth', .07, sfxBus, 7); break;
    case 'horn': tone(64, t, .35, 'square', .06, sfxBus); tone(68, t, .35, 'square', .05, sfxBus); break;
    case 'rain': noise(t, 1.5, .022, sfxBus, 0, 2600); noise(t + .3, 1.3, .014, sfxBus, 7000); break;
    case 'thunder': noise(t, 2.6, .28, sfxBus, 0, 110); noise(t + .15, 1.8, .16, sfxBus, 0, 70); break;
    case 'siren': for (let i = 0; i < 4; i++) tone(i % 2 ? 76 : 81, t + i * .45, .45, 'triangle', .07, sfxBus); break;
    case 'glass': tone(100, t, .5, 'sine', .08, sfxBus); tone(105, t + .01, .4, 'sine', .05, sfxBus); break;
    case 'pour': noise(t, .9, .06, sfxBus, 0, 900); noise(t + .3, .6, .04, sfxBus, 0, 1400); break;
    case 'phone': tone(88, t, .07, 'sine', .12, sfxBus); tone(93, t + .09, .1, 'sine', .12, sfxBus); break;
    case 'shower': noise(t, 1.6, .05, sfxBus, 0, 5000); noise(t, 1.6, .03, sfxBus, 0, 2500); break;
    case 'cook': for (let i = 0; i < 18; i++) noise(t + i * .07 + Math.random() * .05, .03, .04, sfxBus, 0, 3000 + Math.random() * 2000); break;
    case 'kiss': noise(t, .06, .12, sfxBus, 0, 2200); tone(84, t + .02, .05, 'sine', .05, sfxBus, 5); break;
    case 'giggle': for (let i = 0; i < 4; i++) tone(74 + (i % 2) * 3, t + i * .11, .08, 'sine', .07, sfxBus, -2); break;
    case 'sheets': noise(t, .5, .05, sfxBus, 0, 1200); noise(t + .45, .6, .04, sfxBus, 0, 900); break;
    case 'heart': for (let i = 0; i < 3; i++) { tone(36, t + i * .7, .12, 'sine', .4, sfxBus, -4); tone(35, t + i * .7 + .18, .12, 'sine', .3, sfxBus, -4); } break;
    case 'splash': noise(t, .5, .12, sfxBus, 0, 800); noise(t + .05, .3, .06, sfxBus, 3000); break;
    case 'tram': tone(84, t, .5, 'sine', .08, sfxBus); tone(84, t + .6, .5, 'sine', .08, sfxBus); noise(t, 1.2, .03, sfxBus, 0, 300); break;
    case 'whoosh': noise(t, .16, .09, sfxBus, 0, 900); noise(t + .05, .12, .06, sfxBus, 0, 1800); break;
    case 'slap': noise(t, .05, .32, sfxBus, 0, 2600); noise(t, .09, .16, sfxBus, 0, 900); break;
    case 'boing': tone(52, t, .22, 'sine', .3, sfxBus, 9); tone(64, t + .04, .18, 'triangle', .12, sfxBus, -7); noise(t, .05, .12, sfxBus, 0, 700); break;
    case 'squeak': tone(86, t, .09, 'sine', .16, sfxBus, 7); tone(79, t + .09, .14, 'sine', .14, sfxBus, -9); noise(t, .05, .14, sfxBus, 0, 1200); break;
    case 'boom': noise(t, .9, .2, sfxBus, 0, 160); noise(t + .02, .5, .08, sfxBus, 0, 900); for (let i = 0; i < 10; i++) noise(t + .25 + Math.random() * .7, .03, .03, sfxBus, 4000); break;
    case 'crash': noise(t, .35, .3, sfxBus, 0, 500); noise(t, .2, .14, sfxBus, 3500); tone(33, t, .3, 'square', .1, sfxBus, -8); for (let i = 0; i < 5; i++) noise(t + .08 + Math.random() * .25, .05, .05, sfxBus, 6000); break;
    case 'skid': noise(t, .45, .05, sfxBus, 0, 2900); noise(t + .05, .35, .03, sfxBus, 0, 3600); break;
    case 'rotor': for (let i = 0; i < 8; i++) noise(t + i * .09, .06, .07, sfxBus, 0, 220); break;
    case 'camera': noise(t, .05, .15, sfxBus, 3000); noise(t + .09, .07, .1, sfxBus, 2000); break;
  }
}

/* ---------- Musik: echte Titel je Stimmung (Playlist, weich überblendet), sonst der kleine Sequenzer ---------- */
interface Track { f: string; t: string; a: string }
const H = 'HoliznaCC0';
const T = (f: string, t: string, a = H): Track => ({ f, t, a });
/** Stimmung → Titel (CC0, OpenGameArt). Titelbildschirm/Ladescreen, Stadt, Clubs, Shows, Lounge, Zuhause, Arcade */
export const TRACKS: Record<string, Track[]> = {
  title: [T('title', 'Back In The 80s'), T('daydreams', 'Day Dreams')],
  city: [T('nightlife', 'Night Life'), T('windowsdown', 'Windows Down'), T('lovelove', 'Love Love Love'), T('daydreams', 'Day Dreams')],
  club: [T('mutantclub', 'Mutant Club'), T('weusedtodance', 'We Used To Dance'), T('funkydisco', 'Funky Disco Beats', 'Fupi')],
  show: [T('happydance', 'Happy Dance'), T('makefunk', 'Make Funk')],
  lounge: [T('keepingcool', 'Keeping Cool'), T('bluemoon', 'Blue Moon Beach', 'Tsorthan Grove')],
  home: [T('laundry', 'Laundry On The Wire'), T('keepingcool', 'Keeping Cool')],
  neon: [T('nightlife', 'Night Life'), T('weusedtodance', 'We Used To Dance')],
};
let realBus: GainNode | null = null;
let deck: { el: HTMLAudioElement; g: GainNode } | null = null;
/** gewünschte und laufende Stimmung, zuletzt gespielter Titel */
let want: string | null = null, mood: string | null = null, deckMood: string | null = null, track: Track | null = null, fadeT = 0;
const turnOf: Record<string, number> = {};
const npSubs = new Set<(t: Track | null) => void>();
/** „Jetzt läuft“ (Ladescreen, Pause): Titel und Künstler der echten Musik */
export const nowPlaying = { get: () => (mood ? track : null), sub(f: (t: Track | null) => void) { npSubs.add(f); return () => npSubs.delete(f); } };
const npEmit = () => npSubs.forEach((f) => f(nowPlaying.get()));
/** Albumcover zum Titel (assets/audio/covers, selbst gestaltet im Pride-City-Stil) */
export const coverOf = (t: Track) => AUDIO + 'covers/' + t.f + '.webp';
/** aktuelle Stimmung (für den Ladescreen, der danach zurückschaltet) */
export const currentMusic = () => want;
function ensureDeck() {
  if (!ctx) return null;
  if (!deck) {
    realBus = ctx.createGain(); realBus.connect(master); realBus.gain.value = vol.music * .85;
    const el = new Audio(); el.preload = 'auto'; el.setAttribute('playsinline', '');
    const g = ctx.createGain(); g.gain.value = 0;
    try { ctx.createMediaElementSource(el).connect(g); g.connect(realBus); } catch { return null; }
    el.addEventListener('ended', () => { if (mood) playMood(mood, true); });
    el.addEventListener('error', () => { if (mood && el.getAttribute('src')) synthFor(mood); });
    deck = { el, g };
  }
  return deck;
}
/** Ersatz ohne Datei (offline, Fehler): Synthesizer derselben Stimmung */
function synthFor(m: string) { const d = deck; if (d) { d.el.pause(); d.el.removeAttribute('src'); } mood = null; npEmit(); song = SONGS[m] || SONGS.city; step = 0; startLoop(); }
function playMood(m: string, next = false) {
  const d = ensureDeck(); if (!d || !ctx) { if (ctx) synthFor(m); return; }
  clearInterval(musicTimer); song = null;
  const list = TRACKS[m], t = ctx.currentTime;
  // zurück zur selben Stimmung (nach Dialog, Minispiel): Titel läuft dort weiter, wo er war
  if (!next && deckMood === m && track && d.el.getAttribute('src') && !d.el.ended) {
    clearTimeout(fadeT); mood = m; d.g.gain.cancelScheduledValues(t); d.g.gain.setTargetAtTime(1, t, .4); d.el.play().then(npEmit).catch(() => synthFor(m)); return;
  }
  const i = (turnOf[m] ?? Math.floor(Math.random() * list.length)) % list.length; turnOf[m] = i + 1;
  const tr = list[i], start = () => {
    if (want !== m) return;
    mood = deckMood = m; track = tr; d.el.src = AUDIO + 'music/' + tr.f + '.m4a';
    d.g.gain.cancelScheduledValues(ctx!.currentTime); d.g.gain.setValueAtTime(0, ctx!.currentTime); d.g.gain.linearRampToValueAtTime(1, ctx!.currentTime + 1.2);
    d.el.play().then(npEmit).catch(() => synthFor(m));
  };
  clearTimeout(fadeT);
  if (d.el.getAttribute('src') && !d.el.paused && !next) { d.g.gain.cancelScheduledValues(t); d.g.gain.setTargetAtTime(0, t, .18); fadeT = window.setTimeout(start, 650); }
  else start();
}
function stopReal() {
  mood = null; npEmit();
  const d = deck; if (!d || !ctx) return;
  clearTimeout(fadeT); d.g.gain.cancelScheduledValues(ctx.currentTime); d.g.gain.setTargetAtTime(0, ctx.currentTime, .15);
  fadeT = window.setTimeout(() => { if (!mood) d.el.pause(); }, 700); // Titel bleibt geladen: kommt dieselbe Stimmung wieder, läuft er weiter
}
export function music(name: keyof typeof SONGS | keyof typeof TRACKS | null) {
  if (name && TRACKS[name]) {
    if (want === name) return;
    want = name; song = null;
    if (ctx) { clearInterval(musicTimer); playMood(name); }
    return;
  }
  if (want) { want = null; stopReal(); }
  const s = name ? SONGS[name as keyof typeof SONGS] : null;
  if (s === song) return;
  song = s || null; step = 0;
  if (ctx) { clearInterval(musicTimer); if (song) startLoop(); }
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
  if (!deck || !mood) return;
  if (document.hidden) deck.el.pause(); else deck.el.play().catch(() => {});
});
function startLoop() {
  if (!ctx) return;
  nextNote = ctx.currentTime + .05;
  clearInterval(musicTimer);
  musicTimer = window.setInterval(schedule, 50);
}
function schedule() {
  if (!ctx || !song) return;
  const s16 = 60 / song.bpm / 4;
  while (nextNote < ctx.currentTime + .2) {
    const bar = Math.floor(step / 16) % song.chords.length, i = step % 16, ch = song.chords[bar], t = nextNote;
    if (i === 0 || i === 8) ch.forEach((n) => tone(n, t, s16 * 7.5, 'sawtooth', .025, musicBus));
    if (i % 4 === 2) ch.forEach((n) => tone(n + 12, t, s16 * 1.2, 'triangle', .02, musicBus));
    if (song.bass && i % 2 === 0) tone(ch[0] - 24 + (i % 8 === 6 ? 12 : 0), t, s16 * 1.6, 'triangle', .16, musicBus);
    if (song.kick && i % 4 === 0) tone(40, t, .18, 'sine', .5, musicBus, -16);
    if (song.hats && i % 2 === 1) noise(t, .04, .06, musicBus, 7000);
    if (song.kick && (i === 4 || i === 12)) noise(t, .12, .1, musicBus, 1500);
    if (song.lead && song.lead[i]) tone(song.lead[i], t, s16 * 1.8, 'square', .03, musicBus);
    nextNote += s16; step++;
  }
}
/** Aktueller Takt in Schlägen (für Rhythmus-Minispiele), null ohne Ton */
export function beatClock(): { t: number; bpm: number } | null {
  if (!ctx || !song) return null;
  return { t: ctx.currentTime, bpm: song.bpm };
}

/* Stimmen der Nacht (18+, Abblende): Atmen, Seufzen und Stöhnen als echte Stimmlaute aus dem Synthesizer –
   ein Sägezahn mit leichtem Vibrato läuft durch zwei Formant-Filter (Vokal „ah“, „oh“ oder gesummtes „mmh“),
   darüber Atemrauschen. Tiefe und hohe Stimme wechseln sich ab, das Tempo steigt, das Bett knarzt im Takt. */
const VOWEL: Record<'a' | 'o' | 'm', [number, number, number]> = { a: [820, 1250, 2600], o: [520, 900, 2400], m: [260, 900, 2200] };
/** ein Seufzer/Stöhner: f0 Grundton (Hz), d Dauer, g Lautstärke, v Vokal */
export function moan(t: number, f0: number, d: number, g: number, v: 'a' | 'o' | 'm' = 'a') {
  if (!ctx) return;
  const o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), out = ctx.createGain();
  o.type = 'sawtooth';
  // Tonhöhe: kurz steigen, dann weich fallen (wie ein „Aah…“)
  o.frequency.setValueAtTime(f0 * .92, t); o.frequency.linearRampToValueAtTime(f0 * 1.12, t + d * .25); o.frequency.exponentialRampToValueAtTime(f0 * .78, t + d);
  lfo.frequency.value = 5.2 + Math.random(); lg.gain.value = f0 * .025; lfo.connect(lg); lg.connect(o.frequency);
  const [f1, f2, f3] = VOWEL[v];
  for (const [f, q, k] of [[f1, 6, 1], [f2, 8, v === 'm' ? .15 : .55], [f3, 10, .18]] as Array<[number, number, number]>) {
    const bp = ctx.createBiquadFilter(), bg = ctx.createGain(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; bg.gain.value = k;
    o.connect(bp); bp.connect(bg); bg.connect(out);
  }
  out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(g, t + d * .3); out.gain.setValueAtTime(g, t + d * .5); out.gain.exponentialRampToValueAtTime(.0005, t + d);
  out.connect(sfxBus);
  o.start(t); lfo.start(t); o.stop(t + d + .05); lfo.stop(t + d + .05);
  breath(t, d * .9, g * .5, v === 'm' ? 900 : 1600);
}
/** hörbares Atmen (gefiltertes Rauschen, an- und abschwellend) */
export function breath(t: number, d: number, g: number, f = 1400) {
  if (!ctx) return;
  const n0 = Math.ceil(ctx.sampleRate * d), b = ctx.createBuffer(1, n0, ctx.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < n0; i++) a[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 1.2;
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + d * .4); v.gain.linearRampToValueAtTime(0, t + d);
  s.connect(fl); fl.connect(v); v.connect(sfxBus); s.start(t);
}
/** Bettgestell knarzt einmal */
export function creak(t: number, g: number) {
  if (!ctx) return;
  tone(46 + Math.random() * 2, t, .16, 'sawtooth', g, sfxBus, 2); noise(t, .1, g * .8, sfxBus, 0, 700);
}

/** Haut auf Haut: kurzer, weicher Klatsch (tief gefiltert), für den Takt der Liebesszene */
export function skin(t: number, g: number) {
  if (!ctx) return;
  noise(t, .045, g, sfxBus, 0, 1100); noise(t + .01, .03, g * .45, sfxBus, 0, 2400);
}

/** Angedeutete Nacht hinter der Abblende: Küsse, Atmen, Stöhnen zweier Stimmen mit steigendem Tempo,
    Bett im Takt, Höhepunkt, Ausatmen, Kichern und Herzschlag. dur = Länge in Sekunden; voices = Grundtöne der beiden. */
export function nightSounds(dur = 2.6, voices: [number, number] = [120, 205]) {
  if (!ctx) return;
  const t0 = ctx.currentTime + .05;
  sfx('kiss'); setTimeout(() => sfx('sheets'), 250);
  let t = .45, i = 0;
  while (t < dur - 1.6) {
    const p = t / dur, gap = .95 - .5 * p, hi = i % 2 === 1, f = voices[hi ? 1 : 0] * (1 + p * .18 + Math.random() * .06);
    if (p < .25) breath(t0 + t, .6, .05 + .04 * p);
    else moan(t0 + t, f, .5 + .25 * (1 - p), .06 + .1 * p, p < .5 ? 'm' : i % 3 ? 'a' : 'o');
    if (p > .2) { creak(t0 + t + gap * .5, .025 + .045 * p); if (p > .55) creak(t0 + t + gap * .02, .03 + .04 * p); }
    if (i % 4 === 2) setTimeout(() => sfx('kiss'), t * 1000);
    t += gap; i++;
  }
  const top = Math.max(.8, dur - 1.6);
  moan(t0 + top, voices[0] * 1.25, 1.15, .2, 'a'); moan(t0 + top + .12, voices[1] * 1.2, 1.1, .17, 'o');
  breath(t0 + top + 1.2, 1, .08, 1100);
  setTimeout(() => { sfx('giggle'); sfx('heart'); }, (top + 1.6) * 1000);
}

/** Darkroom-Atmo (18+, nur Andeutung): gedämpfter Bass von nebenan, Flüstern, Seufzen und Atmen als gefilterte
    Rausch-Wellen, ab und zu ein Kichern. Läuft, solange alive() stimmt. */
export function darkAtmo(alive: () => boolean) {
  const tick = () => {
    if (!alive()) return;
    if (ctx) {
      const t = ctx.currentTime;
      tone(33, t, .35, 'sine', .22, sfxBus, -4); tone(33, t + .5, .35, 'sine', .18, sfxBus, -4);
      const r = Math.random();
      if (r < .45) { // tiefes Ausatmen/Seufzen: weich anschwellendes Rauschen um 500–900 Hz
        const d = .7 + Math.random() * .6, f = 500 + Math.random() * 400, n0 = Math.ceil(ctx.sampleRate * d), b = ctx.createBuffer(1, n0, ctx.sampleRate), a = b.getChannelData(0);
        for (let i = 0; i < n0; i++) a[i] = Math.random() * 2 - 1;
        const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; fl.type = 'bandpass'; fl.frequency.setValueAtTime(f, t + .9); fl.frequency.linearRampToValueAtTime(f * .7, t + .9 + d); fl.Q.value = 4;
        v.gain.setValueAtTime(0, t + .9); v.gain.linearRampToValueAtTime(.09, t + .9 + d * .35); v.gain.linearRampToValueAtTime(0, t + .9 + d);
        s.connect(fl); fl.connect(v); v.connect(sfxBus); s.start(t + .9);
        tone(57 + Math.floor(Math.random() * 5), t + .9, d * .8, 'sine', .018, sfxBus, -3);   // leiser Stimmton darunter
      } else if (r < .6) sfx('giggle');
      else if (r < .72) sfx('kiss');
    }
    setTimeout(tick, 1000 + Math.random() * 700);
  };
  tick();
}

/* ---------- Klavier: Noten aus Klavierlicht abspielen (Melodie + Begleitung), zeitgenau im Voraus geplant ---------- */
function piano(n: number, t: number, d: number, g: number, bus: GainNode) {
  if (!ctx) return;
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), v = ctx.createGain();
  o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = freq(n); o2.frequency.value = freq(n) * 2.001;
  const len = Math.min(2.5, Math.max(.25, d * 1.4));
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .006); v.gain.exponentialRampToValueAtTime(g * .35, t + .25); v.gain.exponentialRampToValueAtTime(.0005, t + len);
  o.connect(v); o2.connect(v); v.connect(bus); o.start(t); o2.start(t); o.stop(t + len + .05); o2.stop(t + len + .05);
}
/** Spielt [Zeit, Ton, Dauer] ab `delay` Sekunden; gibt eine Stopp-Funktion zurück */
export function playScore(mel: Array<[number, number, number]>, acc: Array<[number, number, number, number?]>, delay: number) {
  if (!ctx) return () => {};
  const bus = ctx.createGain(); bus.gain.value = vol.music * 1.1; bus.connect(master);
  const t0 = ctx.currentTime + delay;
  for (const [t, p, d] of mel) piano(p, t0 + t, d, .22, bus);
  for (const [t, p, d, v] of acc) piano(p, t0 + t, d, .1 * (v ?? .7), bus);
  return () => { try { bus.gain.setTargetAtTime(0, ctx!.currentTime, .05); setTimeout(() => bus.disconnect(), 300); } catch { /* schon weg */ } };
}
/** aktuelle Zeit der Tonausgabe (0 ohne Ton) */
/** Motor als Dauerton: Drehzahl 0–1 (null = aus). Zwei verstimmte Sägezähne hinter einem Tiefpass, leise unter dem Radio. */
let eng: { o: OscillatorNode; o2: OscillatorNode; f: BiquadFilterNode; g: GainNode } | null = null;
let engR: { s: AudioBufferSourceNode; g: GainNode; f: BiquadFilterNode } | null = null;
export function engineHum(rpm: number | null) {
  if (!ctx || !sfxBus) return;
  // echte Motor-Schleife (Drehzahl über die Abspielgeschwindigkeit), sonst der Synthesizer
  const b = bufs.get('l_engine');
  if (rpm === null) { if (engR) { const e = engR; engR = null; e.g.gain.setTargetAtTime(0, ctx.currentTime, .1); setTimeout(() => { try { e.s.stop(); } catch { /* schon aus */ } }, 500); } }
  else if (b || engR) {
    if (!engR && b) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.Q.value = .7; g.gain.value = 0;
      s.connect(f); f.connect(g); g.connect(sfxBus); s.start(); engR = { s, g, f };
    }
    const e = engR!, t = ctx.currentTime, r = Math.max(0, Math.min(1.2, rpm));
    e.s.playbackRate.setTargetAtTime(.55 + r * .95, t, .08); e.f.frequency.setTargetAtTime(700 + r * 2600, t, .1); e.g.gain.setTargetAtTime(.1 + r * .14, t, .1);
    if (eng) engineHumSynth(null);
    return;
  } else if (!loading.has('l_engine')) getBuf('l_engine');
  engineHumSynth(rpm);
}
function engineHumSynth(rpm: number | null) {
  if (!ctx || !sfxBus) return;
  if (rpm === null) { if (eng) { const e = eng; eng = null; e.g.gain.setTargetAtTime(0, ctx.currentTime, .08); setTimeout(() => { try { e.o.stop(); e.o2.stop(); } catch { /* schon aus */ } }, 400); } return; }
  if (!eng) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.Q.value = 2; g.gain.value = 0;
    o.connect(f); o2.connect(f); f.connect(g); g.connect(sfxBus); o.start(); o2.start();
    eng = { o, o2, f, g };
  }
  const t = ctx.currentTime, r = Math.max(0, Math.min(1.2, rpm));
  eng.o.frequency.setTargetAtTime(38 + r * 95, t, .08); eng.o2.frequency.setTargetAtTime(19 + r * 47.5, t, .08);
  eng.f.frequency.setTargetAtTime(260 + r * 900, t, .1); eng.g.gain.setTargetAtTime(.022 + r * .03, t, .1);
}
export function now() { return ctx ? ctx.currentTime : 0; }

/* ---------- Stadt-Atmo: echte Dauerschleifen (Verkehr, Wasser, Stimmengewirr, Wind, Vögel am Tag, Grillen nachts, Regen)
   plus Einzelgeräusche (Hunde, ferne Hupe/Sirene, Möwen). Pegel 0–1 je Schicht, null = aus. ---------- */
export interface AmbLevels { traffic: number; sea: number; crowd: number; wind: number; birds?: number; crickets?: number; rain?: number }
type AmbKey = keyof AmbLevels;
const AMB_GAIN: Required<AmbLevels> = { traffic: .5, sea: .55, crowd: .32, wind: .3, birds: .4, crickets: .3, rain: .5 };
const AMB_FILE: Record<AmbKey, string> = { traffic: 'l_traffic', sea: 'l_sea', crowd: 'l_crowd', wind: 'l_wind', birds: 'l_birds', crickets: 'l_crickets', rain: 'l_rain' };
const amb = new Map<AmbKey, GainNode>();
let ambWant: AmbLevels | null = null;
function ambLayer(k: AmbKey) {
  let g = amb.get(k); if (g || !ctx) return g || null;
  const b = bufs.get(AMB_FILE[k]); if (!b) { if (!loading.has(AMB_FILE[k])) getBuf(AMB_FILE[k]).then(() => ambWant && ambience(ambWant)); return null; }
  const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .03; s.loopEnd = b.duration - .03;
  g = ctx.createGain(); g.gain.value = 0;
  if (k === 'traffic') { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800; s.connect(f); f.connect(g); } else s.connect(g);
  g.connect(sfxBus); s.start(ctx.currentTime, Math.random() * b.duration * .8); amb.set(k, g); return g;
}
export function ambience(l: AmbLevels | null) {
  if (!ctx || !sfxBus) return;
  const t = ctx.currentTime; ambWant = l;
  for (const k of Object.keys(AMB_GAIN) as AmbKey[]) {
    const v = l ? Math.max(0, Math.min(1, l[k] ?? 0)) * AMB_GAIN[k] : 0;
    const g = v > 0 ? ambLayer(k) : amb.get(k); if (g) g.gain.setTargetAtTime(v, t, .6);
  }
}
export type AmbFx = 'bird' | 'cricket' | 'gull' | 'hornfar' | 'sirenfar' | 'dog' | 'bell' | 'bass' | 'steel';
/** Einzelgeräusch der Stadt, g = Lautstärke 0–1 (Entfernung) */
export function ambFx(k: AmbFx, g = 1) {
  if (!ctx || !sfxBus) return;
  const t = ctx.currentTime + .02, v = Math.max(0, Math.min(1, g)), pan = Math.random() * 1.4 - .7;
  if (k === 'dog' && playAny(['dog1', 'dog2'], .7 * v, .08, pan)) return;
  if (k === 'hornfar' && playBuf('horn', .22 * v, .9 + Math.random() * .15, pan)) return;
  if (k === 'sirenfar' && playBuf('siren', .3 * v, 1, pan)) return;
  if ((k === 'bird' && amb.has('birds')) || (k === 'cricket' && amb.has('crickets'))) return; // echte Schleife läuft schon
  switch (k) {
    case 'bird': { const b = 88 + Math.floor(Math.random() * 8); for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) tone(b + (i % 2) * 3, t + i * .11, .08, 'sine', .035 * v, sfxBus, i % 2 ? -4 : 5); break; }
    case 'cricket': for (let i = 0; i < 3; i++) tone(100, t + i * .07, .04, 'square', .006 * v, sfxBus); break;
    case 'gull': tone(83, t, .28, 'sawtooth', .02 * v, sfxBus, -6); tone(81, t + .32, .22, 'sawtooth', .016 * v, sfxBus, -5); break;
    case 'hornfar': tone(57, t, .35, 'square', .018 * v, sfxBus); tone(61, t, .35, 'square', .012 * v, sfxBus); break;
    case 'sirenfar': for (let i = 0; i < 4; i++) tone(i % 2 ? 76 : 72, t + i * .55, .5, 'sine', .02 * v, sfxBus); break;
    case 'bell': for (let i = 0; i < 3; i++) { const n = [67, 64, 60][i]; tone(n, t + i * .9, 2.2, 'sine', .03 * v, sfxBus); tone(n + 12, t + i * .9, 1.2, 'sine', .012 * v, sfxBus); tone(n + 19, t + i * .9, .8, 'triangle', .006 * v, sfxBus); } break;
    case 'bass': for (let i = 0; i < 8; i++) { tone(33, t + i * .48, .2, 'sine', .07 * v, sfxBus, -7); if (i % 2) noise(t + i * .48 + .24, .05, .012 * v, sfxBus, 0, 500); } break;
    case 'steel': { const m = [72, 76, 79, 76, 74, 77, 81, 79], s = Math.floor(Math.random() * 3); for (let i = 0; i < 6; i++) tone(m[(i + s) % m.length], t + i * .22, .35, 'triangle', .022 * v, sfxBus); break; }
    case 'dog': for (let i = 0; i < 2; i++) { tone(55, t + i * .22, .09, 'sawtooth', .05 * v, sfxBus, -5); noise(t + i * .22, .07, .04 * v, sfxBus, 0, 700); } break;
  }
}
/** Prüfhilfe (Tests, Konsole): Zustand der echten Klänge */
if (typeof window !== 'undefined') (window as unknown as { __pcAudio: () => object }).__pcAudio = () => ({ ctx: ctx?.state, want, mood, track: track?.t, paused: deck?.el.paused, time: deck?.el.currentTime, loaded: [...bufs.values()].filter(Boolean).length, failed: [...bufs.entries()].filter(([, b]) => !b).map(([n]) => n), amb: [...amb.keys()], song: !!song });
