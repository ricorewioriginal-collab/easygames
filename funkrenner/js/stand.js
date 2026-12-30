/* Funkrenner – Spielstand: Funken, Helden, Rekorde, Freischaltung, Aufträge, Tagesstrecke. Alles ohne Grafik, gespeichert in localStorage. */
import { WELTEN, HELDEN, WERKSTATT, AUFTRAEGE, auftragLohn, endlos } from './inhalt.js';
export const KEY = 'funkrenner-neu-v1', ALT = 'funkrenner-save';
const LEER = () => ({ v: 1, fk: 0, held: 'zisch', helden: { zisch: 1 }, werk: {}, lauf: {}, blitz: {}, endlos: {}, weit: 0, tag: { d: '', p: 0 }, tagBest: 0, auf: [0, 1, 2], stufe: {}, start: {}, z: {}, letzt: { m: 'lauf', w: 0 }, opt: { ton: 1, musik: .7, guete: 'auto', wackel: 1, geist: 1 } });
const lade = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export class Stand {
  constructor() {
    const d = lade(KEY); this.d = LEER(); if (d && typeof d === 'object') { for (const k in this.d) if (d[k] !== undefined && typeof d[k] === typeof this.d[k]) this.d[k] = d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) ? { ...this.d[k], ...d[k] } : d[k]; }
    else { const a = lade(ALT), n = Math.max(0, Math.min(2000, Math.floor(+(a?.coins ?? a?.muenzen ?? 0)) || 0)); if (n) { this.d.fk = n; this.gruss = n; } }
    if (!HELDEN.some(h => h.id === this.d.held) || !this.d.helden[this.d.held]) this.d.held = 'zisch'; if (this.d.auf.length !== 3) this.d.auf = [0, 1, 2]; if (!WELTEN[this.d.letzt.w]) this.d.letzt = { m: 'lauf', w: 0 };
  }
  sichern() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch { /* privater Modus: ohne Speicher weiterspielen */ } }
  neu() { const o = this.d.opt; this.d = LEER(); this.d.opt = o; this.sichern(); }
  get held() { return HELDEN.find(h => h.id === this.d.held); }
  sterne() { let n = 0; for (const k in this.d.lauf) n += this.d.lauf[k].m.filter(Boolean).length; for (const k in this.d.blitz) n += this.d.blitz[k].w || 0; return n; }
  geschafft(w) { let n = 0; for (let i = 0; i < 4; i++) if (this.d.lauf[w + '-' + i]) n++; for (let i = 0; i < 3; i++) if (this.d.blitz[w + '-' + i]) n++; return n; }
  weltFrei(w) { return w === 0 || this.geschafft(w) > 0 || (this.geschafft(w - 1) >= 2 && this.weltFrei(w - 1)); }
  frei(m, w, i) { return this.weltFrei(w) && (i === 0 || !!this.d[m][w + '-' + (i - 1)] || !!this.d[m][w + '-' + i]); }
  kaufHeld(id) { const h = HELDEN.find(q => q.id === id); if (this.d.helden[id] || this.d.fk < h.preis) return false; this.d.fk -= h.preis; this.d.helden[id] = 1; this.d.held = id; this.sichern(); return true; }
  kaufWerk(id) { const w = WERKSTATT.find(q => q.id === id), s = this.d.werk[id] || 0; if (s >= w.max || this.d.fk < w.preis[s]) return false; this.d.fk -= w.preis[s]; this.d.werk[id] = s + 1; this.sichern(); return true; }
  /* Tagesstrecke: für alle gleich, wechselt um Mitternacht */
  heute() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  tagesstrecke() { const [y, m, t] = this.heute().split('-').map(Number), n = Math.floor(Date.UTC(y, m - 1, t) / 864e5); return { ...endlos(n % 6, 50000 + n * 37), tages: true, name: 'Tagesstrecke' }; }
  tagBest() { return this.d.tag.d === this.heute() ? this.d.tag.p : 0; }
  /* Ergebnis eintragen → was es dafür gibt */
  eintragen(G, E) {
    const D = this.d, L = G.L, k = L.welt + '-' + L.nr, lohn = [], gib = (t, n) => { if (n > 0) { lohn.push([t, n]); D.fk += n; } }; let rekord = false; const vorher = WELTEN.map((_, w) => this.weltFrei(w)); gib('Gesammelt', E.funken);
    if (L.tages) { const h = this.heute(); if (D.tag.d !== h) { gib('Tagesstrecke', 100); D.tag = { d: h, p: 0 }; } if (E.punkte > D.tag.p) { D.tag.p = E.punkte; rekord = true; } D.tagBest = Math.max(D.tagBest, E.punkte); }
    else if (L.endlos) { if (E.punkte > (D.endlos[L.welt] || 0)) { D.endlos[L.welt] = E.punkte; rekord = true; } D.weit = Math.max(D.weit, E.meter); }
    else if (E.sieg && G.modus === 'lauf') { const a = D.lauf[k], n = E.marken.filter((m, i) => m && !a?.m[i]).length; gib(a ? 'Neue Sterne' : 'Erster Zieleinlauf', n * 40); rekord = !a || E.punkte > a.p; D.lauf[k] = { m: E.marken.map((m, i) => +!!(m || a?.m[i])), p: Math.max(E.punkte, a?.p || 0) }; }
    else if (E.sieg) { const a = D.blitz[k], n = Math.max(0, E.wertung - (a?.w || 0)); gib(L.boss && !a ? 'Boss besiegt' : a ? 'Besserer Rang' : 'Erster Zieleinlauf', n * 50 + (L.boss && !a ? 150 : 0)); rekord = !a || E.zeit < a.z; const besser = !a || E.wertung > a.w || E.wertung === a.w && 'SABCD'.indexOf(E.rang) < 'SABCD'.indexOf(a.r); D.blitz[k] = { w: Math.max(E.wertung, a?.w || 0), r: besser ? E.rang : a.r, p: Math.max(E.punkte, a?.p || 0), z: rekord ? E.zeit : a.z }; }
    const S = E.stat, z = { funken: E.funken, meter: E.meter, bots: (E.bots || 0) + (S.bots || 0), sprung: S.sprung, kraft: S.kraft, loop: S.loop, ecken: S.ecken, sterne: E.sterne, bosse: +(E.sieg && !!L.boss), rutsch: S.rutsch, ziel: S.ziel, fehlerfrei: +(E.sieg && E.treffer === 0) }; for (const n in z) D.z[n] = (D.z[n] || 0) + (Math.round(z[n]) || 0);
    const auf = this.auftraege().map(a => ({ ...a })); let zahl = 0; for (let i = 0; i < 3; i++) { let a = this.auftraege()[i]; if (a && a.ist >= a.soll) { gib('Auftrag: ' + a.text, a.lohn); D.stufe[a.k] = a.st + 1; D.start[a.k] = D.z[a.k]; zahl++; this.naechster(i); } }
    const offen = WELTEN.findIndex((_, w) => !vorher[w] && this.weltFrei(w)); this.sichern(); return { lohn, rekord, summe: lohn.reduce((s, l) => s + l[1], 0), offen, auf, erledigt: zahl };
  }
  auftraege() { return this.d.auf.map(i => { const a = AUFTRAEGE[i]; if (!a) return null; const [k, text, Z] = a, st = this.d.stufe[k] || 0; if (st >= Z.length) return { k, st, fertig: 1, text: 'Alle Stufen geschafft', ist: 0, soll: Infinity, lohn: 0 }; const n = Z[st]; return { k, st, ist: Math.min(n, Math.max(0, (this.d.z[k] || 0) - (this.d.start[k] || 0))), soll: n, lohn: auftragLohn[st], text: text.replace('{n}', n.toLocaleString('de-DE')) }; }); }
  naechster(i) { const D = this.d; for (let q = 1; q <= AUFTRAEGE.length; q++) { const n = (Math.max(...D.auf) + q) % AUFTRAEGE.length; if (!D.auf.includes(n) && (D.stufe[AUFTRAEGE[n][0]] || 0) < AUFTRAEGE[n][2].length) { D.auf[i] = n; D.start[AUFTRAEGE[n][0]] = D.z[AUFTRAEGE[n][0]] || 0; return; } } }
  /* Geist der eigenen Bestzeit: bleibt auf dem Gerät, wird nicht in die Cloud gelegt */
  geist(k, neu) { try { if (neu) localStorage.setItem('frgeist-' + k, JSON.stringify(neu)); else return lade('frgeist-' + k); } catch { /* Speicher voll */ } return null; }
}
