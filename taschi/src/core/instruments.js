// Instrumente und Schlagwerk: kurze Klänge werden beim ersten Gebrauch berechnet
// (Saiten nach Karplus-Strong, Klangstäbe additiv, Streicher/Chor/Bläser als
// Schleifen aus Wellentabellen) und danach nur noch abgespielt. Das klingt voller als
// einfache Oszillatoren und kostet auf dem Handy weniger Rechenzeit. Keine Audiodateien.
const SR = 24000, TAU = Math.PI * 2;
export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; };

const norm = (d, peak = 0.9) => { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); if (m > 0) for (let i = 0; i < d.length; i++) d[i] *= peak / m; return d; };
// gezupfte Saite: bright 0…1, dur in s, damp Abklingfaktor, pick Anschlagstelle
function string(f, { dur = 2, bright = 0.5, damp = 0.996, pick = 0.18, body = 0 } = {}) {
  const n = Math.floor(SR * dur), out = new Float32Array(n), P = SR / f, N = Math.floor(P - 0.5), fr = P - 0.5 - N, line = new Float32Array(N + 1);
  let lp = 0; for (let i = 0; i <= N; i++) { lp += (rnd() - lp) * (0.15 + bright * 0.85); line[i] = lp; }
  const pk = Math.max(1, Math.floor(N * pick)); for (let i = N; i >= pk; i--) line[i] -= line[i - pk] * 0.9;
  const loss = Math.pow(damp, 220 / Math.max(110, f)); let p = 0, prev = 0, ap = 0, apx = 0; const C = (1 - fr) / (1 + fr);
  for (let i = 0; i < n; i++) { const x = line[p]; const y = (x * 0.5 + prev * 0.5) * loss; prev = x; const a = C * y + apx - C * ap; apx = y; ap = a; line[p] = a; out[i] = x; p = (p + 1) % N; }
  if (body) { let b1 = 0, b2 = 0; const w = TAU * body / SR, r = 0.985; for (let i = 0; i < n; i++) { const y = out[i] * 0.06 + 2 * r * Math.cos(w) * b1 - r * r * b2; b2 = b1; b1 = y; out[i] = out[i] * 0.8 + y * 0.5; } }
  fade(out, 0.002, 0.12); return norm(out);
}
const fade = (d, a, r) => { const A = Math.max(1, a * SR), R = Math.max(1, r * SR), n = d.length; for (let i = 0; i < A && i < n; i++) d[i] *= i / A; for (let i = 0; i < R && i < n; i++) d[n - 1 - i] *= i / R; };
// Klangstäbe, Glocken, Tasten: [Verhältnis, Stärke, Abklingzeit]
function modal(f, parts, dur, { click = 0, vib = 0 } = {}) {
  const n = Math.floor(SR * dur), out = new Float32Array(n);
  for (const [r, a, t] of parts) { const fr = f * r; if (fr > SR * 0.45) continue; const w = TAU * fr / SR, k = Math.exp(-1 / (t * SR)); let e = a, s = Math.sin(0), c = 1; const cw = Math.cos(w), sw = Math.sin(w); for (let i = 0; i < n; i++) { out[i] += s * e; e *= k; const q = s * cw + c * sw; c = c * cw - s * sw; s = q; } }
  if (click) for (let i = 0; i < SR * 0.012; i++) out[i] += rnd() * click * (1 - i / (SR * 0.012));
  if (vib) for (let i = 0; i < n; i++) out[i] *= 1 - vib * 0.5 + vib * 0.5 * Math.cos(TAU * 5.4 * i / SR);
  fade(out, 0.0015, 0.08); return norm(out);
}
// nahtlose Schleife: Wellentabelle aus Teiltönen, mehrere leicht verstimmte Stimmen; alle Frequenzen passen ganzzahlig in die Länge
function loop(f, amps, { dur = 2, voices = 3, detune = 6, vib = 0, vr = 5, breath = 0, trem = 0 } = {}) {
  const n = Math.floor(SR * dur), out = new Float32Array(n), T = 1024, tab = new Float32Array(T + 1);
  amps.forEach((a, i) => { if (f * (i + 1) > SR * 0.42) return; const ph = i * i * 0.7; for (let k = 0; k <= T; k++) tab[k] += Math.sin(TAU * (i + 1) * k / T + ph) * a; });
  for (let v = 0; v < voices; v++) {
    const cents = voices > 1 ? (v / (voices - 1) - 0.5) * 2 * detune : 0, cyc = Math.round(f * Math.pow(2, cents / 1200) * dur), vc = Math.round(vr * dur), vph = v * 2.1;
    for (let i = 0; i < n; i++) { let p = cyc * i / n + v * 0.37 + (vib ? Math.sin(TAU * vc * i / n + vph) * vib * f / vr / TAU : 0); p -= Math.floor(p); const x = p * T, k = x | 0; out[i] += tab[k] + (tab[k + 1] - tab[k]) * (x - k); }
  }
  if (breath) { let l = 0, h = 0; const nz = new Float32Array(n); for (let i = 0; i < n; i++) { const w = rnd(); l += (w - l) * 0.35; h += (l - h) * 0.06; nz[i] = l - h; } const X = 2400; for (let i = 0; i < X; i++) nz[n - X + i] = nz[n - X + i] * (1 - i / X) + (nz[i] || 0) * (i / X); norm(out, 1); for (let i = 0; i < n; i++) out[i] += nz[(i + 2400) % n] * breath; }
  if (trem) { const c = Math.round(5 * dur); for (let i = 0; i < n; i++) out[i] *= 1 - trem + trem * Math.cos(TAU * c * i / n); }
  return norm(out, 0.8);
}
const saw = (n, r = 1) => Array.from({ length: n }, (_, i) => 1 / Math.pow(i + 1, r)), odd = (n, r = 1) => Array.from({ length: n }, (_, i) => i % 2 ? 0.06 / (i + 1) : 1 / Math.pow(i + 1, r));
const formant = (f, F) => Array.from({ length: 26 }, (_, i) => { const x = f * (i + 1); return F.reduce((s, [c, w, a]) => s + a * Math.exp(-Math.pow((x - c) / w, 2)), 0.02) / Math.pow(i + 1, 0.55); });

// kind: 'hit' (einmalig) oder 'loop' (gehalten: a Anschwellen, r Ausklang, lp Tiefpass als Vielfaches des Grundtons)
export const INSTRUMENTS = {
  harp: { g: 0.9, make: (f) => string(f, { dur: 2.2, bright: 0.45, damp: 0.9975, pick: 0.3 }) }, guitar: { g: 0.85, make: (f) => string(f, { dur: 1.8, bright: 0.6, damp: 0.995, pick: 0.15, body: 180 }) },
  koto: { g: 0.85, make: (f) => string(f, { dur: 1.6, bright: 0.95, damp: 0.993, pick: 0.08, body: 420 }) }, banjo: { g: 0.75, make: (f) => string(f, { dur: 0.9, bright: 1, damp: 0.986, pick: 0.1, body: 520 }) },
  sitar: { g: 0.75, make: (f) => { const d = string(f, { dur: 2, bright: 0.95, damp: 0.997, pick: 0.06 }); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * 3 + 0.35) - 0.336; return norm(d, 0.8); } },
  kbass: { g: 1.25, make: (f) => string(f, { dur: 1.3, bright: 0.28, damp: 0.994, pick: 0.22, body: 110 }) }, pizz: { g: 0.9, make: (f) => string(f, { dur: 0.5, bright: 0.4, damp: 0.97, pick: 0.25, body: 300 }) },
  piano: { g: 0.95, make: (f) => modal(f, [[1, 1, 1.1], [2.001, 0.5, 0.8], [3.004, 0.3, 0.55], [4.01, 0.18, 0.4], [5.02, 0.1, 0.3], [6.03, 0.07, 0.22], [7.05, 0.04, 0.18]], 2.2, { click: 0.05 }) },
  epiano: { g: 0.95, make: (f) => modal(f, [[1, 1, 1.2], [2, 0.12, 0.5], [3, 0.08, 0.4], [14, 0.12, 0.06]], 2, { vib: 0.25 }) },
  marimba: { g: 1.05, make: (f) => modal(f, [[1, 1, 0.34], [3.93, 0.32, 0.1], [9.2, 0.12, 0.04]], 0.9, { click: 0.12 }) }, xylo: { g: 0.85, make: (f) => modal(f, [[1, 1, 0.16], [3, 0.4, 0.08], [6, 0.18, 0.04]], 0.5, { click: 0.16 }) },
  celesta: { g: 0.8, make: (f) => modal(f, [[1, 1, 0.9], [2, 0.2, 0.4], [4, 0.28, 0.22], [8, 0.08, 0.1]], 1.8, { click: 0.03 }) }, musicbox: { g: 0.75, make: (f) => modal(f, [[1, 1, 0.7], [5.4, 0.3, 0.16], [8.9, 0.14, 0.08]], 1.5, { click: 0.06 }) },
  vibes: { g: 0.85, make: (f) => modal(f, [[1, 1, 1.5], [3.98, 0.24, 0.35], [10, 0.05, 0.1]], 2.4, { vib: 0.35 }) }, bell: { g: 0.6, make: (f) => modal(f, [[0.5, 0.35, 1.8], [1, 1, 1.4], [1.19, 0.4, 1.1], [2, 0.5, 0.8], [2.74, 0.25, 0.5], [4.1, 0.16, 0.3]], 2.6) },
  steelpan: { g: 0.9, make: (f) => modal(f, [[1, 1, 0.5], [2, 0.65, 0.42], [3.01, 0.22, 0.24], [4.02, 0.16, 0.15]], 1.2, { click: 0.05, vib: 0.15 }) }, glass: { g: 0.62, make: (f) => modal(f, [[1, 1, 1.6], [2.32, 0.32, 0.9], [4.25, 0.18, 0.5], [6.63, 0.08, 0.25]], 2.6) },
  strings: { loop: 1, g: 0.55, a: 0.16, r: 0.35, lp: 7, make: (f) => loop(f, saw(20, 1.05), { voices: 5, detune: 9, vib: 0.0022 }) }, spicc: { loop: 1, g: 0.62, a: 0.012, r: 0.09, lp: 9, make: (f) => loop(f, saw(20, 0.95), { voices: 4, detune: 8 }) },
  violin: { loop: 1, g: 0.5, a: 0.07, r: 0.16, lp: 9, make: (f) => loop(f, saw(18, 0.9), { voices: 2, detune: 3, vib: 0.006, vr: 5.5 }) }, choir: { loop: 1, g: 0.6, a: 0.3, r: 0.5, make: (f) => loop(f, formant(f, [[700, 160, 1], [1150, 180, 0.55], [2700, 300, 0.16]]), { voices: 4, detune: 11, vib: 0.004, breath: 0.03 }) },
  flute: { loop: 1, g: 0.62, a: 0.05, r: 0.12, make: (f) => loop(f, [1, 0.32, 0.12, 0.04], { voices: 1, vib: 0.0045, vr: 5, breath: 0.09, trem: 0.05 }) }, panflute: { loop: 1, g: 0.66, a: 0.035, r: 0.14, make: (f) => loop(f, [1, 0.08, 0.2, 0.03, 0.06], { voices: 1, vib: 0.003, breath: 0.2 }) },
  ocarina: { loop: 1, g: 0.66, a: 0.03, r: 0.1, make: (f) => loop(f, [1, 0.06, 0.04], { voices: 1, vib: 0.004, breath: 0.045 }) }, shaku: { loop: 1, g: 0.62, a: 0.09, r: 0.2, make: (f) => loop(f, [1, 0.4, 0.2, 0.08], { voices: 1, vib: 0.009, vr: 4.5, breath: 0.2 }) },
  clarinet: { loop: 1, g: 0.55, a: 0.035, r: 0.09, lp: 10, make: (f) => loop(f, odd(14, 1.05), { voices: 1, vib: 0.002, breath: 0.015 }) }, brass: { loop: 1, g: 0.55, a: 0.04, r: 0.14, lp: 6, swell: 1, make: (f) => loop(f, saw(16, 0.75), { voices: 3, detune: 6, vib: 0.0015 }) },
  horn: { loop: 1, g: 0.62, a: 0.09, r: 0.22, lp: 4, swell: 1, make: (f) => loop(f, saw(9, 1.1), { voices: 3, detune: 5 }) }, accordion: { loop: 1, g: 0.45, a: 0.04, r: 0.1, lp: 9, make: (f) => loop(f, odd(16, 0.8), { voices: 2, detune: 13 }) },
  lead: { loop: 1, g: 0.42, a: 0.012, r: 0.1, lp: 8, make: (f) => loop(f, saw(20, 0.9), { voices: 3, detune: 10, vib: 0.002 }) }, chip: { loop: 1, g: 0.36, a: 0.005, r: 0.05, make: (f) => loop(f, odd(16, 1), { voices: 1, vib: 0.0025 }) },
  sbass: { loop: 1, g: 0.85, a: 0.008, r: 0.06, lp: 5, make: (f) => loop(f, saw(12, 1.15), { voices: 2, detune: 5 }) }, cello: { loop: 1, g: 0.7, a: 0.08, r: 0.18, lp: 7, make: (f) => loop(f, saw(16, 1), { voices: 3, detune: 5, vib: 0.002 }) }, warm: { loop: 1, g: 0.55, a: 0.5, r: 0.7, lp: 3, make: (f) => loop(f, saw(8, 1.4), { voices: 4, detune: 12 }) }
};

const len = (s) => new Float32Array(Math.floor(SR * s));
const hp = (d, c) => { let l = 0; for (let i = 0; i < d.length; i++) { l += (d[i] - l) * c; d[i] -= l; } return d; }, lpf = (d, c) => { let l = 0; for (let i = 0; i < d.length; i++) { l += (d[i] - l) * c; d[i] = l; } return d; };
const nz = (s, t, k = 1) => { const d = len(s); for (let i = 0; i < d.length; i++) d[i] = rnd() * k * Math.exp(-i / SR / t); return d; };
const mixd = (...L) => { const o = new Float32Array(Math.max(...L.map(d => d.length))); for (const d of L) for (let i = 0; i < d.length; i++) o[i] += d[i]; return o; };
const sweep = (s, f0, f1, tf, t, k = 1) => { const d = len(s); let p = 0; for (let i = 0; i < d.length; i++) { const x = i / SR; p += (f1 + (f0 - f1) * Math.exp(-x / tf)) / SR; d[i] = Math.sin(TAU * p) * k * Math.exp(-x / t); } return d; };
export const DRUMS = {
  kick: () => norm(mixd(sweep(0.4, 170, 48, 0.03, 0.12), hp(nz(0.02, 0.004, 0.4), 0.3))), deep: () => norm(mixd(sweep(0.8, 130, 40, 0.05, 0.28), nz(0.03, 0.005, 0.2))),
  snare: () => norm(mixd(sweep(0.18, 260, 180, 0.02, 0.06, 0.6), hp(nz(0.26, 0.075, 0.8), 0.25))), brush: () => norm(lpf(hp(nz(0.2, 0.06, 1), 0.3), 0.6)), rim: () => norm(modalN(1650, 0.02, 0.08)),
  clap: () => { const d = len(0.3); for (const o of [0, 0.011, 0.024]) { const c = hp(nz(0.2, o === 0.024 ? 0.07 : 0.008, 1), 0.2); for (let i = 0; i < c.length && i + o * SR < d.length; i++) d[Math.floor(i + o * SR)] += c[i]; } return norm(lpf(d, 0.55)); },
  hat: () => norm(hp(hp(nz(0.07, 0.016), 0.6), 0.6), 0.6), open: () => norm(hp(hp(nz(0.4, 0.12), 0.6), 0.6), 0.6), shaker: () => { const d = hp(nz(0.1, 0.04), 0.5); fade(d, 0.022, 0.02); return norm(d, 0.5); },
  tom: () => norm(sweep(0.4, 190, 92, 0.05, 0.15)), taiko: () => norm(mixd(sweep(0.9, 120, 58, 0.04, 0.26), lpf(nz(0.12, 0.03, 1.2), 0.2))), conga: () => norm(mixd(sweep(0.3, 330, 250, 0.015, 0.09), nz(0.015, 0.004, 0.5))), bongo: () => norm(mixd(sweep(0.2, 520, 420, 0.01, 0.05), nz(0.01, 0.003, 0.4))),
  wood: () => norm(modalN(920, 0.03, 0.12)), tri: () => norm(mixd(modalN(4180, 0.35, 0.9), modalN(6620, 0.22, 0.9), modalN(9300, 0.12, 0.9)), 0.5), crash: () => { const d = hp(hp(nz(1.9, 0.5), 0.5), 0.5); return norm(d, 0.6); }, tamb: () => norm(mixd(hp(nz(0.16, 0.05), 0.7), modalN(7100, 0.05, 0.16), modalN(8900, 0.04, 0.16)), 0.5),
  timp: () => norm(mixd(sweep(1.1, 100, 82, 0.03, 0.4), sweep(0.7, 150, 123, 0.03, 0.2, 0.4))), anvil: () => norm(mixd(modalN(1210, 0.2, 0.6), modalN(2870, 0.16, 0.6), modalN(4630, 0.1, 0.6)), 0.7)
};
function modalN(f, t, s) { const d = len(s); for (let i = 0; i < d.length; i++) d[i] = Math.sin(TAU * f * i / SR) * Math.exp(-i / SR / t); return d; }

export class SampleBank {
  constructor(ctx) { this.ctx = ctx; this.cache = new Map(); this.queue = []; }
  wrap(data) { const b = this.ctx.createBuffer(1, data.length, SR); b.getChannelData(0).set(data); return b; }
  // Grundtöne im Abstand von 4 Halbtönen, dazwischen über die Abspielgeschwindigkeit
  note(inst, midi) { const root = Math.round(midi / 4) * 4, k = inst + root; if (!this.cache.has(k)) this.cache.set(k, this.wrap(INSTRUMENTS[inst].make(mtof(root)))); return { buffer: this.cache.get(k), rate: Math.pow(2, (midi - root) / 12) }; }
  drum(name) { const k = 'd:' + name; if (!this.cache.has(k)) this.cache.set(k, this.wrap(DRUMS[name]())); return this.cache.get(k); }
  // im Leerlauf vorab berechnen, damit beim Musikwechsel nichts stockt
  warm(jobs) { for (const [i, m] of jobs) { const k = m === null ? 'd:' + i : i + Math.round(m / 4) * 4; if (!this.cache.has(k) && !this.queue.some(q => q[2] === k)) this.queue.push([i, m, k]); } this.pump(); }
  pump() { if (this.busy || !this.queue.length) return; this.busy = true; setTimeout(() => { this.busy = false; const [i, m] = this.queue.shift(); if (m === null) this.drum(i); else this.note(i, m); this.pump(); }, 12); }
}
