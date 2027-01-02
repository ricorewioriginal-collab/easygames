/* Aetherion – Tempo: hält das Spiel flüssig, ohne das Bild unnötig grob zu machen.
   Gemessen wird in Fenstern von gut einer Sekunde, einzelne Ladehänger zählen nicht. Wird es zu langsam, spart das Spiel zuerst dort,
   wo man es kaum sieht (Schatten jedes zweite Bild, Leuchten), erst danach sinkt die Auflösung. Bringt das nichts, geht sie sofort wieder hoch.
   Feld und Kampf merken sich ihre Werte getrennt. */
const UNTEN = 50, OBEN = 57, BODEN = 0.7, SCHRITT = 0.1;
const neu = () => ({ skala: 1, spar: 0, lahm: 0, gut: 0, warte: 2, vor: 0, sperre: 0, pause: 12, hoch: 99 });
export class Tempo {
  constructor(stufen = 2) { this.stufen = stufen; this.z = {}; this.ort = 'feld'; this.stock = 0; this.leeren(); }
  get s() { return (this.z[this.ort] ||= neu()); }
  get skala() { return this.s.skala; } get spar() { return this.s.spar; }
  leeren() { this.t = this.n = 0; }
  /* Kampf oder Feld; nach einem Wechsel oder Laden kurz abwarten */
  setze(ort) { if (ort === this.ort) return false; this.ort = ort; this.s.warte = 2; this.s.vor = 0; this.leeren(); return true; }
  ruhe() { this.s.warte = Math.max(this.s.warte, 2); this.leeren(); }
  /* raw = Dauer des letzten Bildes in Sekunden; gibt true zurück, wenn sich etwas geändert hat */
  bild(raw) {
    if (raw > 0.25 && ++this.stock < 8) { this.ruhe(); return false; } if (raw <= 0.25) this.stock = 0; if (raw > 0.1 && this.n && raw > 4 * this.t / this.n) return false; this.t += raw; this.n++; if (this.t < 1.1) return false;
    const f = this.f = this.n / this.t, s = this.s; this.leeren(); s.hoch++; if (s.sperre > 0) s.sperre--; if (s.warte > 0) { s.warte--; return false; }
    if (s.vor) { const v = s.vor; s.vor = 0; if (f < UNTEN && f < v * 1.06) { s.skala = Math.min(1, +(s.skala + SCHRITT).toFixed(2)); s.sperre = 60; s.lahm = 0; return true; } } // weniger Bildpunkte helfen nicht: Bremse liegt woanders
    if (f < UNTEN) { s.gut = 0; if (++s.lahm < 2) return false; s.lahm = 0; if (s.hoch < 8) { s.pause = Math.min(90, s.pause * 2); s.hoch = 99; } if (s.spar < this.stufen) { s.spar++; s.warte = 1; return true; } if (s.skala > BODEN + 0.01 && !s.sperre) { s.vor = f; s.skala = +(s.skala - SCHRITT).toFixed(2); s.warte = 1; return true; } return false; }
    s.lahm = 0; if (f < OBEN) { s.gut = 0; return false; } s.gut++; if (s.skala < 1 && s.gut >= Math.min(s.pause, 90) / 4) { s.skala = Math.min(1, +(s.skala + SCHRITT).toFixed(2)); s.gut = 0; s.hoch = 0; s.warte = 1; return true; } if (s.skala >= 1 && s.spar && s.gut >= s.pause) { s.spar--; s.gut = 0; s.hoch = 0; return true; } return false;
  }
}
