/* EASYCLASH – Computergegner: liest nur, was ein Mensch auch sieht, reagiert mit Verzögerung und macht je nach Stufe Fehler. */
import { SP, ULTCOST, dist, spec } from './sim.js';
export class AI {
  constructor(lv = 2, seed = 5) { this.lv = lv; this.s = seed * 7919 + 13; this.t = 0; this.plan = 'near'; this.pt = 0; this.q = []; this.hold = {}; this.mem = []; }
  r() { this.s = (Math.imul(this.s, 1103515245) + 12345) >>> 0; return (this.s >>> 8) / 16777216; }
  think(W, i) {
    const F = W.f[i], O = W.f[1 - i], L = this.lv, r = () => this.r(), D = dist(F, O), I = { mx: 0, mz: 0 }, ux = (O.x - F.x) / (D || 1), uz = (O.z - F.z) / (D || 1); this.t++; const T = this.t;
    if (W.clash) { if (T % Math.max(3, 11 - L * 2) === 0) I.l = 1; return I; } if (W.phase !== 'fight') return I;
    const skill = [.12, .28, .5, .72, .9][L], slow = [22, 15, 10, 6, 3][L];
    this.mem.push(O.st + (O.mv ? O.id : '')); if (this.mem.length > slow) this.mem.shift(); const seen = this.mem[0] || '', atk = seen.startsWith('atk'), castN = seen.startsWith('cast');
    // Abwehr und Befreiung
    if (F.st === 'hit' && F.sub >= 1 && F.t === 6 && r() < skill * (F.hp < F.max * .5 ? .28 : .12)) { I.G = true; return I; }
    if (F.st === 'blown' || F.st === 'down') { if (T % 5 === 0 && r() < skill) I.j = 1; if (F.st === 'down') I.mx = -ux; return I; }
    if (atk && D < 3.2 && F.st === 'free' && !this.g && r() < skill * .3) this.g = 12 + Math.floor(r() * 16); if (this.g > 0) { this.g--; I.G = true; if (this.g === 4 && r() < skill * .4) { this.g = 0; I.G = false; I.l = 1; } return I; }
    const threat = W.proj.some(p => p.o !== i && !p.clone && Math.hypot(p.x - F.x, p.y - F.y, p.z - F.z) < 6) || W.beams.some(b => b.o !== i && b.len > D - 5) || (castN && D < 5); if (threat && F.st === 'free' && T % slow === 0 && r() < skill * .8) { if (r() < .45) this.g = 24; else { I.d = 1; const s = r() < .5 ? 1 : -1; I.mx = -uz * s; I.mz = ux * s; if (r() < .4) I.J = true; } return I; }
    // laufende Kombination weiterführen
    if (F.st === 'atk' && F.hit) { if (T % 3 === 0) { if (F.mv.kb || F.mv.up || F.mv.sp) { if (r() < skill * .7) I.d = 1; if (F.mv.up && r() < .4) I.j = 1; } else if (F.ki > 35 && r() < skill * .07) { I.s = 1; if (r() < .5) { I.mx = ux; I.mz = uz; } } else if (r() < .16 + skill * .1) { I.h = 1; const q = r(); if (q < .4) { I.mx = ux; I.mz = uz; } else if (q < .6) { I.mx = -ux; I.mz = -uz; } } else if (r() < .5 + skill * .5) I.l = 1; } return I; }
    if (F.st === 'cast' || F.st === 'form') return I;
    if (--this.pt <= 0) {   // neuer Plan
      const far = D > 7, a = r(); this.pt = 20 + Math.floor(r() * 45); this.side = r() < .5 ? 1 : -1;
      if (F.aw >= 100 && F.form < F.ch.forms.length && r() < .3 + skill * .7) this.plan = 'form'; else if (F.ki >= ULTCOST && r() < .1 + skill * .22 && !O.inv) this.plan = 'ult'; else if (O.st === 'stun') this.plan = 'near'; else if (far && F.ki < 45 && a < .5) this.plan = 'charge'; else if (F.ki >= SP[spec(F, 's1').k].cost && a < (far ? .5 : .2) + skill * .08) this.plan = r() < .5 ? 's1' : 's2'; else if (far && a < .68) this.plan = 'shoot'; else if (a > .93) this.plan = 'fly'; else if (a > .87) this.plan = 'circle'; else this.plan = 'near'; this.pn = 0; const ru = W.runes && W.runes[0]; if (ru && r() < .3 + skill * .4) { this.plan = 'rune'; this.pt = 90; }
    }
    this.pn++; const go = (k = 1) => { I.mx = ux * k; I.mz = uz * k; };
    switch (this.plan) {
      case 'form': if (this.pn < 3) I.t = 1; else this.pt = 0; break;
      case 'ult': if (this.pn === 2) I.u = 1; if (this.pn > 6) this.pt = 0; break;
      case 's1': if (this.pn === 2) I.s = 1; if (this.pn > 6) this.pt = 0; break;
      case 's2': go(); if (this.pn === 2) I.s = 1; if (this.pn > 6) this.pt = 0; break;
      case 'charge': I.E = true; if (D < 4.5 || F.ki > 92) this.pt = 0; else if (this.pt < 3 && F.ki < 80) this.pt = 15; break;
      case 'shoot': I.mx = -uz * this.side; I.mz = ux * this.side; if (this.pn % 14 === 1) I.e = 1; if (D < 4) this.pt = 0; break;
      case 'circle': I.mx = -uz * this.side; I.mz = ux * this.side; break;
      case 'fly': if (this.pn === 1 || this.pn === 12) I.j = 1; I.J = this.pn > 12 && this.pn < 40; go(.7); break;
      case 'rune': { const u = W.runes[0]; if (!u) { this.pt = 0; break; } const l = Math.hypot(u.x - F.x, u.z - F.z) || 1; I.mx = (u.x - F.x) / l; I.mz = (u.z - F.z) / l; if (F.fly && F.y > u.y) I.dn = true; if (D < 3 && T % 20 === 0) this.pt = 0; break; }
      default: { const high = O.y - F.y; if (high > 1.8 && !F.fly && T % 10 === 0) I.j = 1; if (F.fly && high < -1.5) I.dn = true; if (D > 1.6) go(); if (D > 6 && T % 24 === 0 && r() < .6) I.d = 1; if (D < 2.8 && F.st === 'free' && T % Math.max(2, slow >> 1) === 0 && O.st !== 'down') { const a = r(); if (O.st === 'guard' && a < .25 + skill * .4) I.k = 1; else if (a < .74) I.l = 1; else if (a < .96) { I.h = 1; } else I.k = 1; } }
    } if (F.fly && this.plan !== 'fly' && O.gr && T % 90 === 0) I.dn = true; return I;
  }
}
