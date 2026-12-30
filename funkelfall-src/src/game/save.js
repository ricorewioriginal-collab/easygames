// Spielstand: ein JSON unter einem Schluessel (reist mit der Cloud), Geisterlaeufe getrennt und nur lokal.
import { LEVELS, LEGACY, byId } from '../data/levels.js';
import { HEROES, SKINS } from '../data/heroes.js';
export const KEY = 'funkelfall-v1', OLD = 'kiko-sterneninseln-v1', GHOST = 'funkelfallgeist-', ACH = 'anmacha-gameach.funkelfall';
export const KEYS0 = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', jump: 'Space', act: 'KeyE', dash: 'ShiftLeft' };
const fresh = () => ({ v: 1, lv: {}, coins: 0, hero: 'kiko', skins: {}, own: {}, seen: {}, ach: {}, stat: { gems: 0, coins: 0, kills: 0, jumps: 0, falls: 0, time: 0, pounds: 0, wins: 0 }, day: { last: '', streak: 0, best: {} }, last: 0, imported: 0, set: { music: .55, sfx: .8, q: 'auto', lang: '', follow: true, shake: true, sens: 1, help: false, hand: 'r', size: 1, keys: { ...KEYS0 } } });
const num = (v, a, b, d) => typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
export const TRIAL_NEED = [10, 20, 32, 45, 60, 80];
export class Save {
  constructor(store) { this.ls = store || (typeof localStorage !== 'undefined' ? localStorage : null); this.load(); }
  load() {
    let d = null; try { this.raw = this.ls?.getItem(KEY); d = JSON.parse(this.raw); } catch { } this.d = this.clean(d); if (!this.d.imported) this.legacy(); return this.d;
  }
  clean(d) {
    const o = fresh(); if (!d || typeof d !== 'object') d = {}; for (const l of LEVELS) { const r = d.lv?.[l.id]; if (r && typeof r === 'object') o.lv[l.id] = { s: num(r.s, 0, 7, 0) | 0, m: num(r.m, 0, 3, 0) | 0, t: num(r.t, 0, 36000, 0), p: num(r.p, 0, 1e7, 0) | 0, n: num(r.n, 0, 1e6, 1) | 0 }; }
    o.coins = num(d.coins, 0, 1e8, 0) | 0; o.hero = HEROES.some(h => h.id === d.hero) ? d.hero : 'kiko'; for (const h of HEROES) { const n = d.own?.[h.id]; o.own[h.id] = Array.isArray(n) ? n.filter(x => SKINS.some(s => s.id === x)) : []; const s = d.skins?.[h.id]; o.skins[h.id] = s === 0 || o.own[h.id].includes(s) ? s : 0; }
    for (const k of ['seen', 'ach']) if (d[k] && typeof d[k] === 'object') for (const [a, b] of Object.entries(d[k])) if (/^[\w-]{1,40}$/.test(a)) o[k][a] = num(b, 0, 1e14, 1); for (const k in o.stat) o.stat[k] = num(d.stat?.[k], 0, 1e12, 0); if (d.day) { o.day.last = /^\d{4}-\d\d-\d\d$/.test(d.day.last) ? d.day.last : ''; o.day.streak = num(d.day.streak, 0, 1e5, 0) | 0; for (const [a, b] of Object.entries(d.day.best || {}).slice(-30)) if (/^\d{4}-\d\d-\d\d$/.test(a)) o.day.best[a] = num(b, 0, 36000, 0); }
    o.last = num(d.last, 0, LEVELS.length - 1, 0) | 0; o.imported = d.imported ? 1 : 0; const s = d.set || {}; o.set.music = num(s.music, 0, 1, o.set.music); o.set.sfx = num(s.sfx, 0, 1, o.set.sfx); if (['auto', 'low', 'mid', 'high'].includes(s.q)) o.set.q = s.q; if (['de', 'en'].includes(s.lang)) o.set.lang = s.lang; for (const k of ['follow', 'shake', 'help']) if (typeof s[k] === 'boolean') o.set[k] = s[k]; o.set.sens = num(s.sens, .3, 2, 1); o.set.size = num(s.size, .8, 1.4, 1); if (['l', 'r'].includes(s.hand)) o.set.hand = s.hand; for (const k in KEYS0) if (typeof s.keys?.[k] === 'string' && /^[A-Za-z]\w{0,20}$/.test(s.keys[k])) o.set.keys[k] = s.keys[k]; return o;
  }
  /** Fortschritt aus dem alten KIKO uebernehmen (20 Level, frueher 8) */
  legacy() {
    let o = null; try { o = JSON.parse(this.ls?.getItem(OLD)); } catch { } if (!o || !Array.isArray(o.stars) || !Array.isArray(o.best)) return 0; const map = o.version === 1 && o.stars.length === 8 ? [0, 1, 5, 6, 10, 11, 15, 19] : null; let n = 0;
    o.best.forEach((b, i) => { const id = LEGACY[map ? map[i] : i]; if (!id || !(b > 0)) return; const st = num(o.stars[i], 0, 3, 0) | 0, r = o.records?.[i]; const q = this.d.lv[id] ||= { s: 0, m: 0, t: 0, p: 0, n: 0 }; q.s |= (1 << st) - 1; q.m = Math.max(q.m, num(r?.medal, 1, 3, 1) | 0); q.p = Math.max(q.p, num(b, 0, 1e7, 0) | 0); q.n = Math.max(1, q.n); q.old = 1; n++; });
    if (n) { this.d.imported = 1; this.d.coins += n * 40; if (HEROES.some(h => h.id === o.character)) this.d.hero = o.character; this.importedN = n; this.write(); } return n;
  }
  write() { try { const s = JSON.stringify(this.d); this.ls?.setItem(KEY, s); this.raw = s; } catch { } }
  /** kam inzwischen ein neuerer Stand aus der Cloud? */
  refresh() { try { if (this.ls.getItem(KEY) === this.raw) return false; this.load(); return true; } catch { return false; } }
  rec(id) { return this.d.lv[id]; }
  stars(id) { const s = this.d.lv[id]?.s || 0; return (s & 1) + (s >> 1 & 1) + (s >> 2 & 1); }
  get total() { return LEVELS.reduce((n, l) => n + this.stars(l.id), 0); }
  get done() { return LEVELS.filter(l => this.d.lv[l.id]?.n).length; }
  open(i) {
    const l = LEVELS[i]; if (!l) return false; if (this.d.lv[l.id]?.n) return true; if (l.trial) return this.total >= TRIAL_NEED[l.w] && this.worldOpen(l.w); if (i === 0) return true; let j = i - 1; while (j >= 0 && LEVELS[j].trial) j--; if (this.d.lv[LEVELS[j].id]?.n) return true;
    if (LEGACY.includes(l.id)) { const k = LEGACY.indexOf(l.id); if (k > 0 && this.d.lv[LEGACY[k - 1]]?.old) return true; } return false;
  }
  worldOpen(w) { return LEVELS.some(l => l.w === w && !l.trial && this.open(l.i)); }
  next() { const i = LEVELS.findIndex(l => !l.trial && this.open(l.i) && !this.d.lv[l.id]?.n); return i < 0 ? this.d.last : i; }
  finish(id, r) { // r: {mask, time, hits, falls, score, coins, help}
    const q = this.d.lv[id] ||= { s: 0, m: 0, t: 0, p: 0, n: 0 }, o = { ...q }; const n = (r.mask & 1) + (r.mask >> 1 & 1) + (r.mask >> 2 & 1); const m = r.help ? Math.min(2, n >= 2 ? 2 : 1) : n === 3 && !r.hits && !r.falls ? 3 : n >= 2 ? 2 : 1; const nw = r.mask & ~q.s; q.s |= r.mask; q.m = Math.max(q.m, m); const rec = !r.help && (!q.t || r.time < q.t); if (rec) q.t = Math.round(r.time * 100) / 100; q.p = Math.max(q.p, r.score); q.n++; delete q.old; const bonus = (o.n ? 0 : 50) + ((nw & 1) + (nw >> 1 & 1) + (nw >> 2 & 1)) * 30 + (m > o.m ? (m - o.m) * 25 : 0); this.d.coins += r.coins + bonus; this.write(); return { medal: m, rec, bonus, first: !o.n, was: o.t };
  }
  ghost(id) { try { const s = atob(this.ls.getItem(GHOST + id) || ''); if (!s) return null; const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Int16Array(b.buffer); } catch { return null; } }
  setGhost(id, a) { try { const b = new Uint8Array(Int16Array.from(a.slice(0, 9000)).buffer); let s = ''; for (const x of b) s += String.fromCharCode(x); this.ls.setItem(GHOST + id, btoa(s)); } catch { } }
}
const W = ['Sonnenwiesen', 'Glitzerwald', 'Korallenbucht', 'Frosthöhen', 'Glutgipfel', 'Sternenhimmel'], WE = ['Sunny Meadows', 'Glimmerwood', 'Coral Cove', 'Frost Heights', 'Ember Peaks', 'Starry Sky'], BO = ['brummbart', 'spora', 'kaeptn', 'frorr', 'magmaul', 'star-heart'], WI = ['🌻', '🍄', '🐚', '❄️', '🌋', '🌌'];
export const ACHS = [
  { id: 'first', icon: '✨', de: 'Erster Funke', en: 'First spark', dd: 'Schaffe dein erstes Level.', ed: 'Finish your first level.', f: s => s.done >= 1 },
  ...BO.map((b, i) => ({ id: 'w' + i, icon: WI[i], de: W[i] + ' befreit', en: WE[i] + ' freed', dd: 'Besiege den Boss dieser Welt.', ed: 'Beat the boss of this world.', f: s => !!s.d.lv[b]?.n })),
  { id: 'all', icon: '👑', de: 'Sternenheld', en: 'Star hero', dd: 'Schaffe alle 36 Hauptlevel.', ed: 'Finish all 36 main levels.', f: s => LEVELS.every(l => l.trial || s.d.lv[l.id]?.n) },
  { id: 'st25', icon: '⭐', de: 'Sternensucher', en: 'Star seeker', dd: 'Sammle 25 Sterne.', ed: 'Collect 25 stars.', f: s => s.total >= 25 }, { id: 'st75', icon: '🌟', de: 'Sternenfänger', en: 'Star catcher', dd: 'Sammle 75 Sterne.', ed: 'Collect 75 stars.', f: s => s.total >= 75 }, { id: 'st126', icon: '💫', de: 'Der ganze Himmel', en: 'The whole sky', dd: 'Sammle alle 126 Sterne.', ed: 'Collect all 126 stars.', f: s => s.total >= 126 },
  { id: 'gold1', icon: '🥇', de: 'Makellos', en: 'Flawless', dd: 'Hole eine Goldmedaille: alle 3 Sterne, kein Treffer, kein Sturz.', ed: 'Win a gold medal: all 3 stars, no hit, no fall.', f: s => Object.values(s.d.lv).some(r => r.m === 3) }, { id: 'gold12', icon: '🏆', de: 'Goldregen', en: 'Golden rain', dd: 'Hole 12 Goldmedaillen.', ed: 'Win 12 gold medals.', f: s => Object.values(s.d.lv).filter(r => r.m === 3).length >= 12 },
  { id: 'trial1', icon: '🎯', de: 'Geprüft', en: 'Tested', dd: 'Bestehe eine Sternprüfung.', ed: 'Pass a star trial.', f: s => LEVELS.some(l => l.trial && s.d.lv[l.id]?.n) }, { id: 'trial6', icon: '🔥', de: 'Meisterprüfung', en: 'Master exam', dd: 'Bestehe alle sechs Sternprüfungen.', ed: 'Pass all six star trials.', f: s => LEVELS.every(l => !l.trial || s.d.lv[l.id]?.n) },
  { id: 'coin1k', icon: '🪙', de: 'Funkensammler', en: 'Spark collector', dd: 'Sammle insgesamt 1.000 Funken.', ed: 'Collect 1,000 sparks in total.', f: s => s.d.stat.coins >= 1000 }, { id: 'coin10k', icon: '💰', de: 'Funkenschatz', en: 'Spark hoard', dd: 'Sammle insgesamt 10.000 Funken.', ed: 'Collect 10,000 sparks in total.', f: s => s.d.stat.coins >= 10000 },
  { id: 'kill50', icon: '👟', de: 'Hopserschreck', en: 'Hopper scare', dd: 'Besiege 50 Gegner.', ed: 'Defeat 50 enemies.', f: s => s.d.stat.kills >= 50 }, { id: 'kill300', icon: '💥', de: 'Freie Bahn', en: 'Clear the way', dd: 'Besiege 300 Gegner.', ed: 'Defeat 300 enemies.', f: s => s.d.stat.kills >= 300 }, { id: 'pound', icon: '☄️', de: 'Sternstampfer', en: 'Star pounder', dd: 'Stampfe 50 Mal.', ed: 'Pound 50 times.', f: s => s.d.stat.pounds >= 50 },
  { id: 'skin', icon: '🎨', de: 'Neuer Anzug', en: 'New outfit', dd: 'Kaufe einen Anzug.', ed: 'Buy an outfit.', f: s => Object.values(s.d.own).some(a => a.length) }, { id: 'heroes', icon: '🤝', de: 'Alle für einen', en: 'All for one', dd: 'Schaffe mit jeder der vier Figuren ein Level.', ed: 'Finish a level with each hero.', f: s => HEROES.every(h => s.d.seen['h-' + h.id]) }, { id: 'coop', icon: '🎉', de: 'Zusammen stark', en: 'Better together', dd: 'Schaffe ein Level zu mehreren.', ed: 'Finish a level in co-op.', f: s => !!s.d.seen.coop },
  { id: 'day1', icon: '📅', de: 'Tagesinsel', en: 'Daily island', dd: 'Schaffe eine Tagesinsel.', ed: 'Finish a daily island.', f: s => s.d.day.streak >= 1 || Object.keys(s.d.day.best).length > 0 }, { id: 'day7', icon: '🗓️', de: 'Stammgast', en: 'Regular', dd: 'Schaffe an 7 Tagen in Folge die Tagesinsel.', ed: 'Finish the daily island 7 days in a row.', f: s => s.d.day.streak >= 7 }, { id: 'fast', icon: '⚡', de: 'Schneller Blitz', en: 'Quick flash', dd: 'Schaffe ein Hauptlevel in unter 60 Sekunden.', ed: 'Finish a main level in under 60 seconds.', f: s => LEVELS.some(l => !l.trial && s.d.lv[l.id]?.t > 0 && s.d.lv[l.id].t < 60) }, { id: 'par', icon: '⏱️', de: 'Unter Soll', en: 'Under par', dd: 'Schaffe eine Sternprüfung unter der Sollzeit.', ed: 'Beat the par time of a star trial.', f: s => LEVELS.some(l => l.trial && s.d.lv[l.id]?.t > 0 && s.d.lv[l.id].t <= l.par) },
];
export function checkAch(s) { const n = []; for (const a of ACHS) if (!s.d.ach[a.id] && a.f(s)) { s.d.ach[a.id] = Date.now(); n.push(a); } if (n.length) s.write(); try { s.ls?.setItem(ACH, JSON.stringify({ t: 'FUNKELFALL', d: ACHS.map(a => ({ id: a.id, icon: a.icon, title: a.de, desc: a.dd })), u: s.d.ach })); } catch { } return n; }
void byId;
