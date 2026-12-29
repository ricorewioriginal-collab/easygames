/* Tausend Banner – Waffenkammer: erbeutete Waffen mit Seltenheit und Eigenschaften (ohne Browser testbar). */
export const RAR = [['Schlicht', '#cfc2a4'], ['Gut', '#7ccf6a'], ['Selten', '#6aa8f0'], ['Meisterlich', '#c79af2'], ['Legendär', '#ffb52e']];
export const WNAME = { sword: 'Langschwert', spear: 'Mondspeer', staff: 'Windstab', hammer: 'Donnerhammer', twin: 'Zwillingssäbel', glaive: 'Bergglefe', fan: 'Eisenfächer', great: 'Großklinge' };
// Eigenschaft: [Text, Grundwert, Zuwachs je Seltenheit, Anzeige]
const pc = v => '+' + (Math.round(v * 1000) / 10).toLocaleString('de-DE') + ' %';
export const AFF = {
  at: ['Angriff', 0.05, 0.025, pc], hp: ['Leben', 0.06, 0.03, pc], df: ['Abwehr', 0.05, 0.025, pc], krit: ['Chance auf doppelten Schaden', 0.05, 0.025, pc], zorn: ['Drachenzorn je Treffer', 0.12, 0.06, pc], leben: ['Heilung je besiegtem Gegner', 0.002, 0.001, pc], tempo: ['Schlagtempo', 0.04, 0.018, pc], weite: ['Reichweite', 0.05, 0.025, pc], jade: ['Jade nach der Schlacht', 0.1, 0.06, pc], xp: ['Erfahrung', 0.08, 0.05, pc]
};
const ADJ = [['Alter', 'Altes'], ['Wacher', 'Waches'], ['Singender', 'Singendes'], ['Sturmgrauer', 'Sturmgraues'], ['Roter', 'Rotes'], ['Stiller', 'Stilles'], ['Goldener', 'Goldenes'], ['Dunkler', 'Dunkles']], SUF = ['der Krähen', 'des Nordwalls', 'der sieben Brunnen', 'vom Jadesee', 'der Wolken', 'des Glutflusses', 'der Kaiserstadt', 'des Bambusmeers', 'vom Eisenpass', 'der Drei Höfe'];
const FEM = { glaive: 1, great: 1 }, NEU = { sword: 1 }, PLU = { twin: 1 }; // Geschlecht für das Beiwort
const fit = (a, w) => NEU[w] ? a[1] : FEM[w] || PLU[w] ? a[0].slice(0, -1) : a[0];
export const MAXP = 5, BAG = 60;
export const base = i => (0.02 + i.r * 0.035 + i.lv * 0.0035) * (1 + (i.p || 0) * 0.18);
export const upCost = i => 30 + i.r * 25 + (i.p || 0) * (25 + i.r * 15);
export const worth = i => [6, 15, 36, 85, 200][i.r] + (i.p || 0) * 20;
export const descr = i => Object.entries(i.a).map(([k, v]) => `${AFF[k][0]} ${AFF[k][3](v)}`);
let last = 0; const uid = () => { last = Math.max(last + 1, Date.now()); return last.toString(36); };
export function rollRarity(luck, rnd = Math.random) { const w = [46 - luck * 9, 32, 15 + luck * 5, 6 + luck * 3, 1 + luck * 0.9].map(v => Math.max(1, v)), s = w.reduce((a, b) => a + b, 0); let q = rnd() * s; for (let i = 0; i < 5; i++) { q -= w[i]; if (q < 0) return i; } return 0; }
export function make(w, r, lv, rnd = Math.random) { const ks = Object.keys(AFF), a = {}, n = [0, 1, 2, 3, 4][r]; for (let i = 0; i < n; i++) { const k = ks.splice(rnd() * ks.length | 0, 1)[0], [, b, g] = AFF[k]; a[k] = Math.round((b + g * r) * (0.85 + rnd() * 0.3) * 10000) / 10000; } const adj = fit(ADJ[rnd() * ADJ.length | 0], w), nm = WNAME[w]; return { i: uid(), w, r, lv, p: 0, a, n: r === 0 ? nm : r < 3 ? `${adj} ${nm}` : `${nm} ${SUF[rnd() * SUF.length | 0]}` }; }
export function legend(D, name) { const E = { ice: { krit: 0.16, tempo: 0.1 }, light: { leben: 0.006, tempo: 0.1 }, wind: { weite: 0.16, zorn: 0.35 }, thunder: { krit: 0.15, weite: 0.14 }, fire: { at: 0.16, krit: 0.13 } }[D.elem]; return { i: uid(), w: D.weapon, r: 4, lv: 25, p: 0, a: { ...E, hp: 0.15, jade: 0.3 }, n: name, u: D.id }; }
const ok = v => Number.isFinite(v) && v >= 0;
export function clean(L) { return (Array.isArray(L) ? L : []).filter(i => i && typeof i === 'object' && WNAME[i.w] && RAR[i.r] && ok(i.lv) && typeof i.i === 'string' && i.a && typeof i.a === 'object').map(i => ({ ...i, p: Math.min(MAXP, ok(i.p) ? i.p : 0), n: String(i.n || WNAME[i.w]).slice(0, 60), a: Object.fromEntries(Object.entries(i.a).filter(([k, v]) => AFF[k] && ok(v) && v < 2)) })); }
