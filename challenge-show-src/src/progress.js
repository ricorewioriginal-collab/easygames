// Speichern, Garderobe, Level, Münzen, Erfolge. Alte Spielstände der Challenge-Show werden übernommen.
import { COLS, NAMES, ROUNDS } from './core.js'; import { ARTEN, HUETE, MUSTER, GESICHTER } from './figure.js';
const P = 'challenge-show-'; export const LS = { get(k, d) { try { const v = localStorage.getItem(P + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) { } } };
const old = LS.get('settings', {}); if (!old.v) { if (old.hat !== undefined) old.hat = Math.min(6, (old.hat | 0) + 1); if (old.len === 'voll') old.len = 'normal'; old.v = 2; }
export const SET = Object.assign({ v: 2, sound: true, music: true, voice: true, subs: true, vib: true, mv: 70, sv: 90, q: -1, name: '', col: 0, art: 0, hat: 1, pat: 0, face: 0, jub: 0, n: 16, diff: 'normal', len: 'normal', seen: {} }, old);
export const ST = Object.assign({ shows: 0, wins: 0, best: 0, rounds: 0, pts: 0, bestPlace: 0, xp: 0, coins: 150, own: [], ach: {}, g: {}, online: 0, daily: null, dailyN: 0, gems: 0, gold: 0, bumps: 0, jumps: 0, untouched: 0 }, LS.get('stats', {}));
export const saveSet = () => LS.set('settings', SET), saveSt = () => { LS.set('stats', ST); if (ST.pts > (LS.get('highscore', 0) || 0)) LS.set('highscore', ST.pts); }; saveSet();
export const JUBEL = ['Hüpfer', 'Schunkeln', 'Pirouette', 'Moonwalk', 'Luftgitarre', 'Rückwärtssalto'];
// Garderobe: Preis in Münzen, need = Bedingung statt Preis
export const SHOP = {
  art: ARTEN.map((n, i) => ({ n, p: [0, 0, 0, 0, 300, 400, 500, 800][i] })), col: COLS.map((c, i) => ({ n: c, c, p: 0 })),
  hat: HUETE.map((n, i) => ({ n, p: [0, 0, 0, 0, 0, 0, 0, 0, 150, 250, 300, 200, 350, 300, 400, 350, 0, 900][i], need: i === 7 ? ['w', 1, 'Gewinne eine Show'] : i === 16 ? ['w', 10, 'Gewinne 10 Shows'] : null })),
  pat: MUSTER.map((n, i) => ({ n, p: [0, 0, 0, 120, 160, 220, 260, 700][i] })), face: GESICHTER.map((n, i) => ({ n, p: [0, 0, 80, 120, 160][i] })), jub: JUBEL.map((n, i) => ({ n, p: [0, 0, 150, 250, 350, 600][i] })),
};
export const owned = (k, i) => { const o = SHOP[k][i]; if (!o) return false; if (o.need) return ST.wins >= o.need[1] || ST.own.includes(k + i); return !o.p || ST.own.includes(k + i); };
export function buy(k, i) { const o = SHOP[k][i]; if (owned(k, i)) return true; if (o.need || ST.coins < o.p) return false; ST.coins -= o.p; ST.own.push(k + i); saveSt(); return true; }
if (SET.hat && !owned('hat', SET.hat)) ST.own.push('hat' + SET.hat);
export const look = () => ({ art: SET.art, hat: SET.hat, pat: SET.pat, face: SET.face, jub: SET.jub }), color = () => COLS[SET.col] || COLS[0];
export const cleanLook = l => { l = l || {}; const c = (v, n) => Math.max(0, Math.min(n - 1, v | 0)); return { art: c(l.art, 8), hat: c(l.hat, 18), pat: c(l.pat, 8), face: c(l.face, 5), jub: c(l.jub, 6) }; };
// Level: jede Stufe braucht etwas mehr
export function level(xp = ST.xp) { let l = 1, n = 200; while (xp >= n) { xp -= n; l++; n = 200 + (l - 1) * 60; } return { l, x: xp, n }; }
export function award(xp, coins) { const a = level().l; ST.xp += xp; ST.coins += coins; const b = level().l; if (b > a) ST.coins += (b - a) * 100; saveSt(); return b > a ? b : 0; }
const RANKS = [[1, 'Frischling'], [3, 'Kandidat'], [6, 'Showtalent'], [10, 'Publikumsliebling'], [15, 'Finalist'], [22, 'Weltenbummler'], [30, 'Kronenjäger'], [40, 'Sturmlegende']]; export const rank = l => RANKS.filter(r => l >= r[0]).pop()[1];
const g = id => ST.g[id] || { p: 0, w: 0 }; export const game = g;
export const ACH = [
  ['erste', 'Vorhang auf', 'Spiele deine erste Show', () => ST.shows, 1], ['krone1', 'Erste Krone', 'Gewinne eine Show', () => ST.wins, 1], ['krone5', 'Kronensammler', 'Gewinne 5 Shows', () => ST.wins, 5], ['krone25', 'Kronensturm', 'Gewinne 25 Shows', () => ST.wins, 25], ['treppe', 'Auf dem Treppchen', 'Werde mindestens Dritter', () => ST.bestPlace && ST.bestPlace <= 3 ? 1 : 0, 1], ['runden25', 'Zäh wie Karamell', 'Überstehe 25 Runden', () => ST.rounds, 25], ['runden100', 'Unverwüstlich', 'Überstehe 100 Runden', () => ST.rounds, 100],
  ['welten', 'Weltenbummler', 'Spiele alle 13 Spiele', () => ROUNDS.filter(r => g(r).p).length, 13], ['meister', 'Alleskönner', 'Schaffe jedes der 13 Spiele einmal', () => ROUNDS.filter(r => g(r).w).length, 13], ['keks', 'Ruhige Hand', 'Schaffe 5 Keks-Runden', () => g('keks').w, 5], ['bruecke', 'Schwindelfrei', 'Schaffe 5 Wackelbrücken', () => g('bruecke').w, 5], ['tempel', 'Tempelläufer', 'Schaffe 5 Dschungel-Sprints', () => g('parcours').w, 5], ['gipfel', 'Gipfelstürmer', 'Gewinne den Kronengipfel', () => g('gipfel').w, 1], ['vulkan', 'Feuerfest', 'Gewinne das Schubs-Finale 3 Mal', () => g('finale').w, 3],
  ['kristall', 'Funkelfinger', 'Sammle 100 Eiskristalle', () => ST.gems, 100], ['gold', 'Goldrausch', 'Sammle 10 Goldkristalle', () => ST.gold, 10], ['rempel', 'Rempelkönig', 'Schubse 50 Kandidaten', () => ST.bumps, 50], ['huepf', 'Hüpfburg', 'Springe 500 Mal', () => ST.jumps, 500], ['punkte', 'Volle Kasse', 'Hole 1500 Punkte in einer Show', () => ST.pts, 1500], ['online', 'Gemeinsam stark', 'Spiele eine Online-Show', () => ST.online, 1], ['tag', 'Stammgast', 'Spiele 7 Tages-Shows', () => ST.dailyN, 7], ['mode', 'Modezar', 'Besitze 10 gekaufte Teile', () => ST.own.length, 10], ['level', 'Showlegende', 'Erreiche Level 20', () => level().l, 20],
].map(([id, n, d, f, m]) => ({ id, n, d, f, m }));
export function checkAch() { const out = []; for (const a of ACH) if (!ST.ach[a.id] && a.f() >= a.m) { ST.ach[a.id] = 1; ST.coins += 50; out.push(a); } if (out.length) saveSt(); return out; }
export const today = () => { const d = new Date(); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }; // UTC: weltweit dieselbe Tages-Show
