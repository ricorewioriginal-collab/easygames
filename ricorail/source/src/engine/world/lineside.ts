// Streckenausrüstung: Oberleitung, Signale (Ks-System, eigene Modelle), Baken, Hektometertafeln, Gleismagnete, Kabeltrog, Lärmschutz.
import type * as THREE from 'three';
import type { V3 } from './geo';
import { C, type CB } from './chunk';
import { AD, board } from './decals';
import { F_BR, F_TUN } from './field';
import { rgb, type RGB } from './geo';
import { hash2 } from './noise';
import { SURF } from './surfaces';

export interface DigitSet { mesh: THREE.InstancedMesh; ids: string[]; cache: Int8Array }
const SPAN = 60;

/** Kettenwerk: Fahrdraht im Zickzack, durchhängendes Tragseil, Hänger; Betonmasten mit Rohrauslegern */
export function catenary(b: CB, ti: number, sA: number, sB: number, fAt: (s: number) => number) {
  const { ctx, q } = b, t = ctx.idx.tracks[ti], g = b.st, P = b.P, gl = ctx.gapL[ti], gr = ctx.gapR[ti];
  const at = (s: number, l: number, dh: number): V3 => { t.point(Math.min(t.len, Math.max(0, s)), P); return [P.x - P.dz * l, P.y + dh, P.z + P.dx * l]; };
  const stag = (s: number) => { const k = Math.floor(s / SPAN), f = s / SPAN - k, a = k % 2 ? 0.28 : -0.28; return a * (1 - 2 * f); };
  const sag = (s: number, tun: boolean) => { const f = s / SPAN - Math.floor(s / SPAN); return tun ? 5.75 : 7.0 - 3.6 * f * (1 - f); };
  const wire = (a: V3, c: V3, nx: number, nz: number, r: number) => {
    const y = (p: V3, d: number): V3 => [p[0], p[1] + d, p[2]], l = (p: V3, d: number): V3 => [p[0] + nx * d, p[1], p[2] + nz * d];
    g.quad(y(a, -r), y(c, -r), y(c, r), y(a, r), C.wire, nx, 0, nz); g.quad(y(c, -r), y(a, -r), y(a, r), y(c, r), C.wire, -nx, 0, -nz);
    if (q.level !== 'low') { g.quad(l(a, -r), l(a, r), l(c, r), l(c, -r), C.wire, 0, -1, 0); }
  };
  g.use(0);
  const st = q.wires ? 10 : 20;
  for (let s = Math.ceil(sA / st) * st; s < sB; s += st) {
    const e = Math.min(t.len, s + st); if (e - s < 0.5) continue;
    const tun = (fAt(s) & F_TUN) !== 0, a = at(s, stag(s), 5.5), nx = -P.dz, nz = P.dx, c = at(e, stag(e - 0.001), 5.5);
    wire(a, c, nx, nz, 0.022);
    const ma = at(s, stag(s) * 0.4, sag(s, tun)), mc = at(e, stag(e - 0.001) * 0.4, sag(e - 0.001, tun)); wire(ma, mc, nx, nz, 0.018);
    if (q.wires && !tun) { const h = at(s + 5, stag(s + 5), 5.5), m = at(s + 5, stag(s + 5) * 0.4, sag(s + 5, false)); g.quad([h[0] - P.dx * 0.01, h[1], h[2] - P.dz * 0.01], [h[0] + P.dx * 0.01, h[1], h[2] + P.dz * 0.01], [m[0] + P.dx * 0.01, m[1], m[2] + P.dz * 0.01], [m[0] - P.dx * 0.01, m[1], m[2] - P.dz * 0.01], C.wire, nx, 0, nz); }
  }
  const ms = gr < 7 && gl >= 7 ? -1 : 1, mid = gr < 7 && gl < 7;
  for (let s = Math.ceil(sA / SPAN) * SPAN; s < sB; s += SPAN) {
    if (fAt(s) & F_TUN) { const w = at(s, 0, 7.2), v = at(s, 0, 5.5); g.use(SURF.flat).bar(v, w, 0.05, C.mast, 3); g.use(0); continue; }
    t.point(s, P);
    const nx = -P.dz * ms, nz = P.dx * ms, x = P.x, y = P.y, z = P.z, dx = P.dx, dz = P.dz, sg = stag(s) * ms;
    const Q = (l: number, h: number): V3 => [x + nx * l, y + h, z + nz * l];
    if (mid) { // mittlere Gleise: Hängesäule vom Querträger
      g.use(SURF.flat).bar(Q(1.6, 8.3), Q(1.6, 5.6), 0.06, C.mast, 4); g.bar(Q(1.6, 7.0), Q(sg * 0.4, 7.0), 0.03, C.mast, 3); g.bar(Q(1.6, 5.8), Q(sg, 5.52), 0.025, C.mast, 3); g.use(0); continue;
    }
    // Reicht der Bahnhofskopf über mehrere Gleise, trägt ein Joch
    const w = ms > 0 ? ctx.idx.sideGaps(x, z, -P.dz, P.dx, ti, 26) : null;
    const ml = 3.35, mx = x + nx * ml, mz = z + nz * ml, gy = Math.min(y - 0.9, b.H(mx, mz)) - 0.2;
    g.use(SURF.flat);
    // H-Profil: zwei Flansche und Steg
    if (q.level === 'low') g.box(mx, gy, mz, dx, dz, 0.24, 0.24, y + 8.2 - gy, C.mast);
    else { for (const k of [-0.11, 0.11]) g.box(mx + nx * k, gy, mz + nz * k, dx, dz, 0.24, 0.03, y + 8.2 - gy, C.mast); g.box(mx, gy, mz, dx, dz, 0.03, 0.2, y + 8.2 - gy, C.mast); }
    g.use(SURF.concrete).box(mx, gy - 0.6, mz, dx, dz, 0.8, 0.8, 0.95, C.platEdge); g.use(SURF.flat);
    // Ausleger: Spitzenrohr, Schrägrohr, Seitenhalter, Isolatoren
    g.bar(Q(ml - 0.12, 7.35), Q(sg * 0.4 - 0.25, 7.12), 0.035, C.mast, 4); g.bar(Q(ml - 0.12, 5.75), Q(sg * 0.4 + 0.15, 7.1), 0.04, C.mast, 4);
    g.bar(Q(1.75, 6.42), Q(sg - 0.9, 5.95), 0.025, C.mast, 3); g.bar(Q(sg - 0.9 * Math.sign(sg || 1), 5.8), Q(sg, 5.53), 0.015, C.mast, 3);
    g.bar(Q(ml - 0.15, 7.34), Q(ml - 0.6, 7.31), 0.075, C.insul, 6); g.bar(Q(ml - 0.15, 5.78), Q(ml - 0.52, 5.95), 0.075, C.insul, 6);
    // Speiseleitung auf der Mastspitze
    if (q.wires && s + SPAN <= t.len && !(fAt(s + SPAN - 1) & F_TUN)) { const a = Q(ml + 0.35, 8.35); t.point(s + SPAN, P); const c: V3 = [P.x - P.dz * ms * (ml + 0.35), P.y + 8.35, P.z + P.dx * ms * (ml + 0.35)]; const m: V3 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - 0.7, (a[2] + c[2]) / 2]; g.use(0); wire(a, m, nx, nz, 0.016); wire(m, c, nx, nz, 0.016); }
    // Mastnummer
    if (q.level !== 'low') { const n = Math.floor(s / 60) % 100; for (const [k, d] of [[-0.05, Math.floor(n / 10)], [0.05, n % 10]]) board(b.dec, AD.dw(d), mx - nx * 0.13 - dx * k, y + 1.7, mz - nz * 0.13 - dz * k, -nx, -nz, 0.11, 0.15); }
    void w;
  }
  g.use(0);
}

/** Lampenlage je Signalart (seitlich, Höhe, vor) – Kombinationssignal: rot oben, grün links, gelb rechts */
const KS: V3[] = [[0, 5.28, 0.2], [0.24, 4.72, 0.2], [-0.24, 4.72, 0.2]];
export function buildSignals(b: CB) {
  const list = b.ctx.sigs.get(b.chunk.key); if (!list) return;
  const g = b.st, hi = b.q.level !== 'low';
  for (const s of list) {
    const { x, y, z, fx, fz, sx, sz } = s;
    const gy = Math.min(y - 0.8, b.H(x, z)) - 0.2;
    let lamps: V3[];
    // Lichter rechts/links aus Sicht des Lokführers: rechts = (fz, −fx)
    const rx = fz, rz = -fx;
    if (s.kind === 2) { // Lichtsperrsignal, niedrig
      g.use(SURF.concrete).box(x, gy, z, fx, fz, 0.4, 0.5, y - 0.25 - gy, C.platEdge); g.use(SURF.flat).box(x, y - 0.25, z, fx, fz, 0.28, 0.62, 0.62, C.sigHead); g.use(0);
      lamps = [[-0.17, 0.18, 0.15], [0.17, 0.18, 0.15], [-0.17, -0.03, 0.15], [0.17, 0.2, 0.152]];
    } else {
      g.use(SURF.concrete).box(x, gy, z, fx, fz, 0.7, 0.7, y - 0.55 - gy, C.platEdge); g.use(SURF.flat);
      if (hi) { // Gittermast
        for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.bar([x + fx * 0.14 * u + rx * 0.14 * v, y - 0.55, z + fz * 0.14 * u + rz * 0.14 * v], [x + fx * 0.09 * u + rx * 0.09 * v, y + 5.9, z + fz * 0.09 * u + rz * 0.09 * v], 0.02, C.sigMast, 3);
        for (let k = 0; k < 9; k++) { const y0 = y - 0.4 + k * 0.68, d = k % 2 ? 1 : -1; for (const f of [-0.12, 0.12]) g.bar([x + fx * f + rx * 0.12 * d, y0, z + fz * f + rz * 0.12 * d], [x + fx * f - rx * 0.12 * d, y0 + 0.68, z + fz * f - rz * 0.12 * d], 0.012, C.sigMast, 3); }
        // Leiter und Arbeitsbühne
        for (const k of [-0.18, 0.18]) g.bar([x - fx * 0.42 + rx * k, y - 0.5, z - fz * 0.42 + rz * k], [x - fx * 0.42 + rx * k, y + 5.4, z - fz * 0.42 + rz * k], 0.015, C.sigMast, 3);
        for (let k = 0; k < 14; k++) g.bar([x - fx * 0.42 - rx * 0.18, y - 0.2 + k * 0.4, z - fz * 0.42 - rz * 0.18], [x - fx * 0.42 + rx * 0.18, y - 0.2 + k * 0.4, z - fz * 0.42 + rz * 0.18], 0.01, C.sigMast, 3);
      } else g.box(x, y - 0.6, z, fx, fz, 0.18, 0.18, 6.4, C.sigMast);
      // Signalschirm mit abgeschrägten Ecken, Rahmen und Blenden
      const sc = (l: number, h: number, f = 0.1): V3 => [x + rx * l + fx * f, y + h, z + rz * l + fz * f];
      const W = 0.52, h0 = 4.3, h1 = 5.68, e = 0.2, bk = -0.12;
      const ring: [number, number][] = [[-W + e, h0], [W - e, h0], [W, h0 + e], [W, h1 - e], [W - e, h1], [-W + e, h1], [-W, h1 - e], [-W, h0 + e]];
      g.use(0);
      g.quad(sc(-W + e, h0), sc(W - e, h0), sc(W - e, h1), sc(-W + e, h1), C.sigHead, fx, 0, fz); g.quad(sc(-W, h0 + e), sc(-W + e, h0), sc(-W + e, h1), sc(-W, h1 - e), C.sigHead, fx, 0, fz); g.quad(sc(W - e, h0), sc(W, h0 + e), sc(W, h1 - e), sc(W - e, h1), C.sigHead, fx, 0, fz);
      g.quad(sc(-W, h0, bk), sc(W, h0, bk), sc(W, h1, bk), sc(-W, h1, bk), C.sigMast, -fx, 0, -fz);
      for (let k = 0; k < 8; k++) { const [a, c] = ring[k], [d, f] = ring[(k + 1) % 8]; g.quad(sc(a, c, bk), sc(d, f, bk), sc(d, f), sc(a, c), C.sigMast, rx * (a + d), (c + f) / 2 - (h0 + h1) / 2, rz * (a + d)); }
      lamps = KS;
      if (hi) for (const [l, hh] of lamps) { const N = 6, r = 0.135; for (let k = 0; k < N; k++) { const a0 = Math.PI * (k / N), a1 = Math.PI * ((k + 1) / N); g.quad(sc(l + Math.cos(a0) * r, hh + Math.sin(a0) * r), sc(l + Math.cos(a1) * r, hh + Math.sin(a1) * r), sc(l + Math.cos(a1) * r, hh + Math.sin(a1) * r, 0.34), sc(l + Math.cos(a0) * r, hh + Math.sin(a0) * r, 0.34), C.sigHead, rx * Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), rz * Math.cos((a0 + a1) / 2)); } }
      // Zs 3: Geschwindigkeitsanzeiger über dem Schirm
      if (s.kind === 0) { g.box(x + fx * 0.02, y + 5.78, z + fz * 0.02, fx, fz, 0.2, 0.7, 0.72, C.sigHead); b.digPos.push(x + fx * 0.14, y + 6.14, z + fz * 0.14, Math.atan2(fx, fz)); b.digIds.push(s.id); }
      // Mastschild und gelbes Dreieck (Vorsignalfunktion), Signalbezeichnung
      board(b.dec, AD.wrw, x, y + 2.35, z, fx, fz, 0.32, 0.72, 0, 0.17); board(b.dec, AD.tri, x, y + 1.95, z, fx, fz, 0.34, 0.34, 0, 0.17);
    }
    b.lampIds.push(s.id); b.lampKind.push(s.kind); b.lampFirst.push(b.lampPos.length / 4);
    for (const [l, hh, f] of lamps) b.lampPos.push(x + (s.kind === 2 ? sx : rx) * l + fx * f, y + hh, z + (s.kind === 2 ? sz : rz) * l + fz * f, Math.atan2(fx, fz));
  }
}

const WALLS: RGB[] = [rgb(0x7d8f6a), rgb(0x9aa39a), rgb(0x8c9a86), rgb(0xa39a86)];
/** Kleinteile entlang der Gleise */
export function lineside(b: CB) {
  const { ctx } = b, runs = ctx.runs.get(b.chunk.key), g = b.st, P = b.P, hi = b.q.level !== 'low';
  // Baken 3–2–1 vor Hauptsignalen
  for (const s of ctx.sigs.get(b.chunk.key) ?? []) {
    const t = ctx.idx.tracks[s.ti];
    if (s.kind === 2) continue;
    // Gleismagnete (PZB): 2000 Hz am Signal, 500 Hz 250 m davor
    for (const d of s.kind === 0 ? [0, 250] : [0]) { const ss = s.s - s.dir * d; if (ss < 0 || ss > t.len) continue; t.point(ss, P); const k = s.dir; const x = P.x - P.dz * k * 1.12, z = P.z + P.dx * k * 1.12; g.use(SURF.flat).box(x, P.y - 0.2, z, P.dx, P.dz, 0.7, 0.26, 0.17, C.yellow); g.use(0); }
    if (s.kind !== 0) continue;
    for (const [d, cell] of [[250, AD.bake3], [175, AD.bake2], [100, AD.bake1]] as const) {
      const ss = s.s - s.dir * d; if (ss < 0 || ss > t.len || ctx.idx.flag[ctx.idx.base[s.ti] + t.seg(ss)] & (F_TUN | F_BR)) continue;
      t.point(ss, P); const k = s.lat, x = P.x - P.dz * k, z = P.z + P.dx * k;
      if (ctx.idx.nearest(x, z, 2.2, null, NR)) continue;
      const gy = Math.min(P.y - 0.8, b.H(x, z)); g.use(SURF.flat).box(x, gy, z, P.dx, P.dz, 0.08, 0.08, P.y + 1.55 - gy, C.sigMast); g.use(0); board(b.dec, cell, x, P.y + 0.35, z, s.fx, s.fz, 0.42, 1.25, 0, 0.06);
    }
  }
  if (!runs) return;
  for (const r of runs) {
    const t = ctx.idx.tracks[r.t], sA = t.cs[r.i0], sB = t.cs[r.i1 + 1], gl = ctx.gapL[r.t], gr = ctx.gapR[r.t];
    if (t.def.yard) continue;
    const fl = (s: number) => ctx.idx.flag[ctx.idx.base[r.t] + t.seg(s)];
    const sd = gr >= 7 ? 1 : gl >= 7 ? -1 : 0; if (!sd) continue;
    // Hektometertafeln alle 200 m
    for (let s = Math.ceil(sA / 200) * 200; s < sB; s += 200) {
      if (fl(s) & F_TUN) continue;
      t.point(s, P); const x = P.x - P.dz * sd * 2.75, z = P.z + P.dx * sd * 2.75, km = Math.floor(s / 1000) % 100, hm = Math.floor((s % 1000) / 100);
      g.use(SURF.flat).box(x, P.y - 1, z, P.dx, P.dz, 0.06, 0.06, 1.5, C.sigMast); g.use(0);
      for (const f of [1, -1]) { const X = P.dx * f, Z = P.dz * f; board(b.dec, AD.white, x, P.y + 0.45, z, X, Z, 0.44, 0.62, 0, 0.04);
        const dg = (d: number, l: number, h: number, w: number, hh: number) => board(b.dec, AD.db(d), x + Z * l, P.y + h, z - X * l, X, Z, w, hh, 0, 0.05);
        if (km > 9) dg(Math.floor(km / 10), -0.09, 0.76, 0.2, 0.28); dg(km % 10, km > 9 ? 0.09 : 0, 0.76, 0.2, 0.28); dg(hm, 0, 0.48, 0.2, 0.26); }
    }
    if (!hi) continue;
    // Kabeltrog
    for (let s = Math.ceil(sA / 20) * 20; s < sB; s += 20) {
      const e = Math.min(t.len, s + 20); if (e - s < 1 || fl(s) & (F_TUN | F_BR)) continue;
      const A = side(t, s, sd * 3.55, P), D = side(t, s, sd * 3.95, P), B = side(t, e, sd * 3.55, P), E = side(t, e, sd * 3.95, P);
      if (ctx.idx.nearest(A[0], A[2], 2.6, null, NR)) continue;
      const u = (p: V3, d: number): V3 => [p[0], p[1] + d, p[2]];
      g.use(SURF.concrete); g.quad(u(A, -0.68), u(D, -0.68), u(E, -0.68), u(B, -0.68), C.platEdge, 0, 1, 0); g.quad(u(A, -1), u(B, -1), u(B, -0.68), u(A, -0.68), C.platEdge, P.dz * sd, 0, -P.dx * sd); g.use(0);
    }
    // Lärmschutzwände am Ortsrand
    for (let s = Math.ceil(sA / 5) * 5; s < sB; s += 5) {
      const k = Math.floor(s / 260), h = hash2(k, r.t, ctx.seed + 7); if (h > 0.6 || fl(s) & (F_TUN | F_BR)) continue;
      t.point(s, P); let near = 1e9; for (const sp of ctx.stPts) near = Math.min(near, Math.hypot(sp.x - P.x, sp.z - P.z));
      if (near < 330 || near > 1300) continue;
      const e = Math.min(t.len, s + 5), A = side(t, s, sd * 5.4, P), B = side(t, e, sd * 5.4, P), nx = -P.dz, nz = P.dx;
      if (ctx.idx.nearest(A[0], A[2], 4.6, null, NR) || xing(b, A[0], A[2])) continue;
      const u = (p: V3, d: number): V3 => [p[0], p[1] + d, p[2]], col = WALLS[Math.floor(h * 100) % 4];
      g.use(SURF.concrete); for (const sg of [1, -1]) { g.quad(u(A, -1.2), u(B, -1.2), u(B, -0.4), u(A, -0.4), C.platEdge, nx * sg, 0, nz * sg); g.use(h < 0.3 ? SURF.wood : SURF.metal); g.quad(u(A, -0.4), u(B, -0.4), u(B, 2.2), u(A, 2.2), col, nx * sg, 0, nz * sg); g.use(SURF.concrete); }
      g.use(SURF.flat).box(A[0], A[1] - 1.2, A[2], P.dx, P.dz, 0.18, 0.22, 3.55, C.mast); g.use(0);
      if (hash2(Math.floor(s / 5), r.t, 9) < 0.09) { const f = -sd, X = -P.dz * f, Z = P.dx * f; board(b.dec, AD.graf(Math.floor(h * 1000) % 4), (A[0] + B[0]) / 2, A[1] - 0.2, (A[2] + B[2]) / 2, X, Z, 3.6, 1.8, 0, 0.05); }
    }
  }
}
const NR = { seg: -1, d: 0, y: 0, t: 0 };
function side(t: { point(s: number, o: CB['P']): CB['P'] }, s: number, l: number, P: CB['P']): V3 { t.point(s, P); return [P.x - P.dz * l, P.y, P.z + P.dx * l]; }
function xing(b: CB, x: number, z: number) { for (const l of b.ctx.xings.values()) for (const g of l) if (Math.hypot(g.x - x, g.z - z) < 25) return true; return false; }
