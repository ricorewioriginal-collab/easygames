/* Tausend Banner – Spielstand (localStorage „tausendbanner-…“, wird von cloud/anmacha-cloud.js mitgesichert) */
import { HEROES } from './cast.js';
import { STAGES, ORDER } from './stages.js';
import { wayIds, WEG } from './wege.js';
import { base, clean, BAG, worth } from './waffen.js';
import { fresh } from './auftrag.js';
const KEY = 'tausendbanner-save', CFG = 'tausendbanner-cfg';
const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ohne Speicher weiterspielen */ } };
const num = (v, d = 0) => Number.isFinite(v) ? v : d;
export const cfg = Object.assign({ music: 0.55, sfx: 0.8, voice: 0.6, q: 'auto', sens: 1, invY: false, shake: 1, rumble: true, auto: null, fps: false, numbers: false, diff: 'normal', hero: 'linyao', hero2: 'kangwu' }, read(CFG) || {});
export const saveCfg = () => write(CFG, cfg);
const raw = read(KEY) || {};
export const S = { v: 1, jade: num(raw.jade), ko: num(raw.ko), off: num(raw.off), time: num(raw.time), games: num(raw.games), highscore: num(raw.highscore), heroes: raw.heroes || {}, done: raw.done || {}, up: Object.assign({ hp: 0, at: 0, df: 0, mus: 0, horse: 0 }, raw.up), best: Object.assign({ hits: 0, ko: 0, t1000: 0, wave: 0 }, raw.best), seen: raw.seen || {}, bag: clean(raw.bag), day: fresh(raw.day), days: num(raw.days), duo: num(raw.duo), wins: num(raw.wins) };
export const save = () => write(KEY, S);
export function reset() { try { localStorage.removeItem(KEY); } catch (e) { /* egal */ } location.reload(); }
export const hero = id => S.heroes[id] || (S.heroes[id] = { lv: 1, xp: 0, loot: 0, ko: 0 });
export const need = lv => 45 + lv * 32;
export const LOOT = [0, 3, 8, 16, 28]; export const RANKS = ['Bambusgriff', 'Eisen', 'Stahl', 'Drachenstahl', 'Himmelsklinge'];
export const rankOf = l => { let r = 1; LOOT.forEach((n, i) => { if (l >= n) r = i + 1; }); return r; };
export const UP = { hp: ['Lebenskraft', '+6 % Leben je Stufe', 0.06], at: ['Waffenkunst', '+5 % Angriff je Stufe', 0.05], df: ['Rüstung', '+5 % Abwehr je Stufe', 0.05], mus: ['Drachenzorn', 'Zornleiste füllt sich schneller', 0.05], horse: ['Schlachtross', '+4 % Reittempo je Stufe', 0.04] }; export const UPMAX = 10; export const upCost = n => 60 + n * 55;
export const gear = id => { const h = hero(id); return h.eq ? S.bag.find(i => i.i === h.eq) || null : null; };
export function addItem(it) { S.bag.push(it); let j = 0; const used = new Set(Object.values(S.heroes).map(h => h.eq)); while (S.bag.length > BAG) { const c = S.bag.filter(i => i !== it && !used.has(i.i) && i.r < 4).sort((a, b) => a.r - b.r || a.lv - b.lv)[0]; if (!c) break; S.bag.splice(S.bag.indexOf(c), 1); j += worth(c); } S.jade += j; return j; }
export const today = () => (S.day = fresh(S.day));
export const wayDone = id => wayIds(id).filter(w => S.done[w]).length;
export function stats(D) { const g = gear(D.id), a = g ? g.a : {}, b = g ? base(g) : 0, s = stats0(D); s.hp = Math.round(s.hp * (1 + (a.hp || 0))); s.at *= (1 + b) * (1 + (a.at || 0)); s.df *= 1 + (a.df || 0); s.wx = { krit: a.krit || 0, zorn: a.zorn || 0, leben: a.leben || 0, tempo: a.tempo || 0, weite: a.weite || 0, gold: g && g.r === 4 ? 1 : 0 }; return s; }
function stats0(D) { const h = hero(D.id), l = h.lv - 1, r = rankOf(h.loot), u = S.up; return { hp: Math.round((360 + l * 11) * D.st.hp * (1 + u.hp * 0.06)), at: (16 + l * 0.95) * D.st.at * (1 + (r - 1) * 0.13) * (1 + u.at * 0.05), df: (1 + l * 0.022) * D.st.df * (1 + u.df * 0.05), sp: 6.1 * D.st.sp, mus: 100 / (1 + u.mus * 0.05), horse: 1 + u.horse * 0.04, wrank: r, lv: h.lv }; }
export function addXp(id, xp) { const h = hero(id); let up = 0; h.xp += xp; while (h.lv < 50 && h.xp >= need(h.lv)) { h.xp -= need(h.lv); h.lv++; up++; } if (h.lv >= 50) h.xp = 0; return up; }
export const unlocked = D => !D.unlock || (D.unlock === 'final' && ['k5', 't5', 'l5'].some(s => S.done[s])) || (D.unlock === 'ko10000' && S.ko >= 10000);
export const stageOpen = id => { const s = STAGES[id]; if (s.day) return true; if (s.way) return s.kap === 1 || !!S.done[wayIds(s.way)[s.kap - 2]]; return s.n === 1 || !!S.done[ORDER[s.house][s.n - 2]]; };
export const campaign = () => Object.values(ORDER).flat().filter(i => S.done[i]).length, finals = () => ['k5', 't5', 'l5'].filter(i => S.done[i]).length, ways = () => Object.keys(WEG).filter(h => wayDone(h) === 3).length;
export const RANKV = { S: 4, A: 3, B: 2, C: 1 };
export { HEROES };
