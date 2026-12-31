// Spielstand: Fortschritt, Ehre, Aussehen und Einstellungen. Uebernimmt Name und Rekorde des Vorgaengers.
import { STARTER, WEG, LOOKS, FIGUREN } from '../data/daten.js';
const P = 'sendemast-sumo-', K = P + 'save'; const lies = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }, schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
export { P, lies, schreib };
const NEU = () => ({ v: 1, ehre: 0, frei: [...STARTER], looks: {}, an: {}, weg: {}, figur: 'baer', st: { spiele: 0, siege: 0, ko: 0, wuerfe: 0, rettung: 0, zeit: 0 }, welle: 0, meister: 0, champ: 0, tag: '', tage: 0, geuebt: false, ende: false, set: { musik: .6, klang: .9, vib: true, namen: true, grafik: 'auto', auto: null }, wahl: { typ: 'ffa', cpu: 3, st: 1, siege: 2, arena: -1, regeln: [] } });
export function laden() {
  const a = NEU(), b = lies(K, null); if (b && typeof b === 'object') { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' ? { ...a[k], ...b[k] } : b[k]; a.frei = [...new Set([...STARTER, ...(a.frei || [])])].filter(i => FIGUREN.some(f => f.id === i)); if (!a.frei.includes(a.figur)) a.figur = 'baer'; return a; }
  const o = lies(P + 'stats', null), hs = +lies(P + 'highscore', 0) || 0, s = lies(P + 'settings', null); if (o) { a.st.spiele = o.matches || 0; a.st.siege = o.won || 0; a.st.ko = o.ko || 0; a.ehre = Math.min(600, (o.won || 0) * 25 + (o.ko || 0) * 5); a.champ = o.champ || 0; } a.meister = hs; if (s) { a.set.musik = s.music === false ? 0 : .6; a.set.klang = s.sound === false ? 0 : .9; a.set.vib = s.vib !== false; } return a;
}
export const sichern = S => { schreib(K, S); };
export const sterne = S => Object.values(S.weg).reduce((a, x) => a + x.filter(Boolean).length, 0);
export const naechster = S => { for (let i = 0; i < WEG.length; i++) if (!S.weg[i]?.[0]) return i; return WEG.length - 1; };
export const offen = (S, i) => i === 0 || !!S.weg[i - 1]?.[0];
export const lookVon = (S, f) => { const i = S.an[f] || 0; return i && (S.looks[f] || []).includes(i) && LOOKS[i] ? i : 0; };
