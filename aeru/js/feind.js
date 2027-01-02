/* AERU – Werte der Gegner: eine Rechnung für Echtzeit und Rundenkampf (Stufe, Leben, Schwächen, Haltung, Schaden) und die Lebensanzeige
   über Gegnern in der Welt. Leben wächst mit dem üblichen Schaden der Stufe, damit Kämpfe auf jeder Stufe etwa gleich viele Treffer brauchen. */
import * as T from 'three';
const { max, min, round, hypot, random } = Math;
export const EL = { fire: ['🔥', 'Feuer'], ice: ['❄️', 'Eis'], thunder: ['⚡', 'Blitz'], wind: ['🌪️', 'Wind'], light: ['✨', 'Licht'], stoss: ['💥', 'Stoß'] };
export const SCHW = { obsidian: ['ice', 'light'], schnapp: ['fire', 'ice'], dornigel: ['fire', 'wind'], lanzer: ['thunder', 'light'], hornisse: ['wind', 'ice'], speier: ['ice', 'stoss'], panzerhorn: ['ice', 'stoss'], eiskoloss: ['fire', 'stoss'], schlacke: ['ice', 'stoss'], glotzauge: ['light', 'thunder'], kutte: ['light', 'fire'], mimik: ['fire', 'stoss'], kobold: ['fire', 'light'], eber: ['ice', 'thunder'], panzer: ['stoss', 'thunder'], krabbe: ['stoss', 'thunder'], ritter: ['stoss', 'ice'], oger: ['fire', 'wind'], golem: ['fire', 'wind'], baum: ['fire', 'ice'], pilz: ['fire', 'wind'], frosch: ['thunder', 'light'], fleder: ['wind', 'light'], spinne: ['fire', 'ice'], schleim: ['ice', 'thunder'], frost: ['fire', 'stoss'], harpye: ['thunder', 'wind'], skorpion: ['stoss', 'ice'], irrlicht: ['stoss', 'light'], zahnfisch: ['thunder', 'stoss'], kugelfisch: ['fire', 'ice'], qualle: ['fire', 'wind'], finsterling: ['light', 'thunder'], weckling: ['thunder', 'fire'], ritzel: ['stoss', 'thunder'], kesselchen: ['ice', 'fire'], stempler: ['fire', 'thunder'], radierling: ['fire', 'wind'], fussel: ['fire', 'light'], tintenteufel: ['stoss', 'light'], lochmaul: ['fire', 'light'] };
const roh = (kraft, def) => kraft * 3.1 * 100 / (100 + def * 7), TREFFER = 2; // so viele einfache Treffer hält ein kleiner Gegner aus
// k = Art, d = FOE[k], plus = Stufenzuschlag, na = Gegner mit Namen (Wächter, Duell)
export function feindWerte(G, k, d, plus = 0, na) {
  const S = G.S?.lvl || 1, R = G.L?.realm || 1, grund = [0, 1, 5, 9, 13, 17, 21, 25][R] || 1, lv = max(1, min(grund, S + 2) + plus, min(S - 1 + plus, grund + 9)), gross = d.ai === 'big' ? 1.55 : d.ai === 'fly' ? 0.85 : 1, def = 4 + lv * 1.2;
  return { lv, max: round(roh(12 + lv * 2, def) * TREFFER * 1.1 * gross * (na ? 2.6 : 1)), atk: 8 + lv * 2.1 + (na ? 2 : 0), def, mag: 7 + lv * 1.8, schw: SCHW[k] || [], wall: gross > 1 || na ? 5 : 3, ep: round((7 + lv * 1.5) * (gross > 1 ? 1.5 : 1) * (na ? 2 : 1)) };
}
// u = Ziel { def, bruch }; mal = Takt (1 bis 1,5) oder in Echtzeit 1,25, nach perfektem Ausweichen 1,5
export const schaden = (u, kraft, mal, schwach) => max(1, round(roh(kraft, u.def) * mal * (0.92 + random() * 0.16) * (schwach ? 1.5 : 1) * (u.bruch > 0 ? 1.35 : 1)));
// Stärke einer Figur: Licht, Wind und Eis nutzen die Magie, alles andere den Angriff (wie im Rundenkampf)
export const staerke = (p, el, magie) => magie || ['light', 'wind', 'ice'].includes(el) ? max(p.mag, p.atk * 0.9) : p.atk;
const V = new T.Vector3();
export class Anzeige {
  constructor(G) { this.G = G; this.el = document.getElementById('feinde'); this.L = []; this.Z = []; }
  zahl(e, t, col = '#fff', dick) { const o = document.createElement('div'); o.className = 'fz' + (dick ? ' dick' : ''); o.textContent = t; o.style.color = col; this.el.appendChild(o); this.Z.push({ o, t: 0, x: (random() - 0.5) * 44, p: e.p.clone().setY(e.p.y + this.hoch(e)) }); if (this.Z.length > 14) this.Z.shift().o.remove(); }
  hoch(e) { return min(4.4, max(0.9, e.c.height * e.c.g.scale.y * 0.84)); }
  an(p, o, dy, los) { V.copy(p); V.y += dy; V.project(this.G.camera); const da = V.z < 1 && Math.abs(V.x) < 1.05 && Math.abs(V.y) < 1.05; if (da) { const x = (V.x + 1) / 2 * innerWidth; let y = (1 - V.y) / 2 * innerHeight; if (los) { for (let n = 0; n < 4; n++) { const k = los.find(q => Math.abs(q[0] - x) < 112 && Math.abs(q[1] - y) < 40); if (!k) break; y = k[1] - 41; } los.push([x, y]); } o.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } return da; }
  leer() { for (const q of this.L) { q.e = null; q.o.hidden = true; } for (const z of this.Z) z.o.remove(); this.Z.length = 0; }
  update(dt) {
    const G = this.G, E = G.E, h = G.H.pos, an = G.mode === 'play' && !G.cine && !G.H.flying && !G.spiele.an; if (!an) { if (this.war) { this.war = 0; this.leer(); } return; } this.war = 1;
    for (let i = this.Z.length - 1; i >= 0; i--) { const z = this.Z[i]; z.t += dt; if (z.t > 0.9) { z.o.remove(); this.Z.splice(i, 1); continue; } z.o.hidden = !this.an(z.p, z.o, 0.3 + z.t * 1.3); z.o.style.marginLeft = z.x + 'px'; z.o.style.opacity = min(1, (0.9 - z.t) * 3); }
    const nah = E.foes.filter(e => !e.dead && !e.c.fern && (e.q = hypot(e.p.x - h.x, e.p.z - h.z) + Math.abs(e.p.y - h.y)) < (e.duell || e.zuletzt > E.t - 4 ? 26 : 13)).sort((a, b) => a.q - b.q).slice(0, 5), los = [];
    for (const q of this.L) if (q.e && !nah.includes(q.e)) { q.e = null; q.o.hidden = true; }
    for (const e of nah) { E.werte(e); let q = this.L.find(q => q.e === e); if (!q) { q = this.L.find(q => !q.e); if (!q) { const o = document.createElement('div'); o.className = 'fb'; o.innerHTML = '<p><b></b><small></small></p><i></i><span></span>'; this.el.appendChild(o); this.L.push(q = { o }); } q.e = e; q.w = ''; }
      const K = G.S.kennt?.[e.k] || [], w = [e.hp, e.brr, e.bruch > 0, K.length, e.lv].join(); if (q.w !== w) { q.w = w; const [b, s] = q.o.firstChild.children; b.textContent = e.d.n; s.textContent = 'St. ' + e.lv; q.o.children[1].style.setProperty('--v', max(0, e.hp / e.max)); q.o.lastChild.textContent = (e.bruch > 0 ? 'Haltung gebrochen' : '◆'.repeat(max(0, e.brr)) + '◇'.repeat(max(0, e.wall - e.brr))) + '  ' + e.schw.map(x => K.includes(x) ? EL[x][0] : '?').join(' '); q.o.classList.toggle('bruch', e.bruch > 0); }
      q.o.hidden = !this.an(e.p, q.o, this.hoch(e) + 0.3, los); q.o.style.opacity = e.q < 9 || e.duell || e.zuletzt > E.t - 4 ? 1 : 0.7; }
  }
}
