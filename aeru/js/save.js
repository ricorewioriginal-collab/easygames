/* AERU – Einstellungen und Spielstand (localStorage, Cloud über anmacha-cloud.js mit Präfix aeru-save-v4) */
const KC = 'aeru-cfg-v4', KS = 'aeru-save-v4';
const DEF = { music: 0.7, sfx: 0.85, q: 'auto', camS: 1, inv: false, rumble: true, voice: true, subs: true, shake: true, mouse: true };
export const cfg = Object.assign({}, DEF, read(KC));
export function saveCfg() { write(KC, cfg); }
function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } }
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* voll oder gesperrt */ } }
// Fortschritt je Level: g = gesammelte Edelsteine (Ids), d = befreite Drachen, e = Eier, x = Sonderziele (Flug, Boss)
export const fresh = () => ({ v: 4, intro: false, at: 'sonnhof', lv: {}, seen: {}, realm: 1, fig: 'aeru', geld: 0, end: false, t: 0, made: Date.now() });
export let S = load();
function load() { const s = read(KS); if (!s || s.v !== 4) return null; if (s.geld == null) { s.geld = 0; for (const k in s.lv || {}) s.geld += s.lv[k].v || 0; } return Object.assign(fresh(), s); }
export function has() { return !!S; }
export function neu() { S = fresh(); store(); return S; }
export function store() { if (S) write(KS, S); }
let TMP = null; // Titelbild ohne Spielstand: nichts speichern
export const tmp = () => (TMP ||= fresh());
export const lv = id => ((S || tmp()).lv[id] ||= { g: [], d: [], e: [], x: [], best: 0 });
export function wipe() { try { localStorage.removeItem(KS); } catch (e) { /* egal */ } S = null; }
