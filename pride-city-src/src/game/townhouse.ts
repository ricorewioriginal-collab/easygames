/* Stadthäuser der Innenstadt statt KayKit-Klötzen: Baukörper mit echten Foto-Fassaden (ambientCG Facade018A–020A, CC0),
   Ladenfront aus Glas mit Pfeilern und Gesims, Markise in Pride-Farben, Dachkante und Technik auf dem Dach.
   Alle Häuser einer Szene landen in wenigen zusammengefassten Meshes (ein Zeichenaufruf je Material), nachts leuchten
   zufällige Fenster (Leuchtkarte aus den beleuchteten Varianten der Fassade) und die Schaufenster. */
import { Color3, PBRMaterial, type Scene, type TransformNode, type AbstractMesh } from '../engine/bjs';
import { pbr, canvasTex } from '../engine/geo';
import { worldTex } from '../engine/surfaces';
import { Batch } from './uptown';
import { PALETTES } from './palettes';
import type { World } from './World';

export const HOUSE_W = 8.8;          // Grundriss (Fassade 4,4 m vor der Kachelmitte, wie die Läden es erwarten)
const FLOOR = 3.4, AXES = 6, AX = HOUSE_W / 3; // Textur: 6 Fensterachsen × 6 Etagen
const FACADES = ['018', '019', '020'] as const;
/** gemalte Fassaden für Viertel mit eigenem Gesicht: 3 Altbau (Putz, Fensterläden, Stuck), 4 Art déco (Pastellputz, Fensterbänder, Bullaugen) */
export const FAC_ALTBAU = 3, FAC_DECO = 4;
const FAC_N = FACADES.length + 2;
/** leichte Anstriche wie an der Küste von Florida (Rosa, Mint, Pfirsich, Flieder, Himmelblau, Creme, unverändert) */
const TINTS: Array<[number, number, number]> = [[1.12, .9, .98], [.9, 1.08, 1], [1.12, .98, .86], [1, .92, 1.1], [.9, 1, 1.12], [1.08, 1.04, .94], [1, 1, 1]];

export interface HouseOpts { floors?: number; facade?: number; awning?: number; shop?: boolean; tint?: [number, number, number]; /** Walmdach aus Ziegeln (Altbau) */ hip?: boolean }
/** Häuser außerhalb der Stadt (Inseln, Welten): eigener Elternknoten, Kollision und Nachtlicht in eigener Hand */
export interface TownOpts { collide?: boolean; parent?: TransformNode; night?: PBRMaterial[] }

/** Farbton einer Welt (KayKit-Tönung bis 2,3) auf die Foto-Fassade übertragen: Farbton gedämpft, Helligkeit der Welt bleibt */
export function facadeTint(t: number[]): [number, number, number] {
  const m = (t[0] + t[1] + t[2]) / 3 || 1, k = Math.min(1.08, Math.max(.6, m / 1.5));
  return [0, 1, 2].map((i) => Math.min(1.35, Math.max(.55, 1 + (t[i] - m) / m * .55)) * k) as [number, number, number];
}

/* Gemalte Fassaden (Canvas, 512 × 512 = 6 Fensterachsen × 6 Etagen, kachelbar): heller Grund, damit der Anstrich je Haus
   (tint) die Farbe macht; Leuchtkarte mit zufällig erleuchteten Fenstern für die Nacht. */
function painted(sc: Scene, kind: 'altbau' | 'deco', night: PBRMaterial[]) {
  const S = 512, cw = S / AXES, ch = S / 6;
  let n = kind === 'altbau' ? 11 : 23; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const lit: boolean[] = Array.from({ length: 36 }, () => r() < .38);
  const grain = (g: CanvasRenderingContext2D) => { for (let i = 0; i < 2600; i++) { const v = r(); g.fillStyle = v < .5 ? `rgba(60,40,20,${.025 + r() * .05})` : `rgba(255,255,255,${.04 + r() * .08})`; const q = 1 + r() * 3; g.fillRect(r() * S, r() * S, q, q); } };
  const win = (g: CanvasRenderingContext2D, glow: boolean, fill: (i: number, x: number, y: number) => void) => {
    for (let fy = 0; fy < 6; fy++) for (let ax = 0; ax < AXES; ax++) { const i = fy * AXES + ax; if (glow) g.fillStyle = lit[i] ? (i % 3 ? '#ffd9a0' : '#ffe9c8') : '#000'; fill(i, ax * cw, fy * ch); }
  };
  const col = canvasTex(sc, S, S, (g) => {
    if (kind === 'altbau') {
      g.fillStyle = '#efe6d6'; g.fillRect(0, 0, S, S); grain(g);
      for (let fy = 0; fy < 6; fy++) { const y = fy * ch; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, y + ch - 7, S, 5); g.fillStyle = 'rgba(70,50,30,.22)'; g.fillRect(0, y + ch - 2, S, 2); }
      win(g, false, (i, x, y) => {
        const wx = x + cw * .3, ww = cw * .4, wy = y + ch * .2, wh = ch * .58;
        g.fillStyle = '#5d7a62'; g.fillRect(wx - ww * .42, wy, ww * .38, wh); g.fillRect(wx + ww * 1.04, wy, ww * .38, wh);          // Läden
        g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 6; k++) { g.fillRect(wx - ww * .42, wy + k * wh / 6, ww * .38, 1.5); g.fillRect(wx + ww * 1.04, wy + k * wh / 6, ww * .38, 1.5); }
        g.fillStyle = '#fbf8f2'; g.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);                                                     // Rahmen
        g.fillStyle = '#2b3440'; g.fillRect(wx, wy, ww, wh); g.fillStyle = 'rgba(160,190,215,.35)'; g.fillRect(wx + 2, wy + 2, ww * .45, wh * .5);
        g.fillStyle = '#fbf8f2'; g.fillRect(wx + ww / 2 - 1.5, wy, 3, wh); g.fillRect(wx, wy + wh * .38, ww, 3);
        g.fillStyle = '#e4d8c4'; g.fillRect(wx - 7, wy + wh + 3, ww + 14, 5);                                                  // Sims
        if (i % 2 === 0) { g.fillStyle = '#f8f1e4'; g.beginPath(); g.moveTo(wx - 8, wy - 6); g.lineTo(wx + ww / 2, wy - 16); g.lineTo(wx + ww + 8, wy - 6); g.fill(); }   // Stuckgiebel
        else { g.fillStyle = '#f8f1e4'; g.fillRect(wx - 6, wy - 11, ww + 12, 5); }
      });
    } else {
      g.fillStyle = '#f6f2ec'; g.fillRect(0, 0, S, S); grain(g);
      for (let fy = 0; fy < 6; fy++) {
        const y = fy * ch; g.fillStyle = '#2c3a48'; g.fillRect(cw * .55, y + ch * .3, S - cw * 2.2, ch * .4);                  // Fensterband
        g.fillStyle = 'rgba(170,205,230,.4)'; g.fillRect(cw * .55, y + ch * .3, S - cw * 2.2, ch * .14);
        g.fillStyle = '#ffffff'; for (let x = cw * .55; x <= S - cw * 1.65; x += cw * .55) g.fillRect(x - 1.5, y + ch * .3, 3, ch * .4);
        g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, y + ch * .74, S, 6); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, y + ch * .74 + 6, S, 3);   // Gesimsband
        g.fillStyle = '#ffffff'; g.fillRect(cw * .55 - 6, y + ch * .3 - 8, S - cw * 2.2 + 12, 5);                                   // Sonnendach
        const bx = S - cw * .82, by = y + ch * .5; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(bx, by, ch * .22, 0, 6.29); g.fill();       // Bullauge
        g.fillStyle = '#2c3a48'; g.beginPath(); g.arc(bx, by, ch * .17, 0, 6.29); g.fill();
      }
      g.fillStyle = 'rgba(0,0,0,.07)'; for (const x of [S - cw * 1.42, S - cw * 1.32, S - cw * 1.22]) g.fillRect(x, 0, 4, S);   // Lisenen
    }
  });
  const emi = canvasTex(sc, S, S, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
    if (kind === 'altbau') win(g, true, (_i, x, y) => g.fillRect(x + cw * .3, y + ch * .2, cw * .4, ch * .58));
    else for (let fy = 0; fy < 6; fy++) for (let k = 0; k < 4; k++) { const i = fy * AXES + k; g.fillStyle = lit[i] ? '#ffdcb0' : '#000'; const x0 = cw * .55 + k * (S - cw * 2.2) / 4; g.fillRect(x0, fy * ch + ch * .3, (S - cw * 2.2) / 4, ch * .4); }
  });
  for (const t of [col, emi]) t.wrapU = t.wrapV = 1;
  const m = new PBRMaterial('facade_' + kind, sc);
  m.albedoTexture = col; m.emissiveTexture = emi; m.emissiveColor = new Color3(0, 0, 0); m.roughness = .88; m.metallic = 0;
  night.push(m);
  return m;
}
/** Dachziegel (Biberschwanz, Terrakotta), kachelbar */
function tileTex(sc: Scene) {
  const t = canvasTex(sc, 256, 256, (g) => {
    g.fillStyle = '#a5482c'; g.fillRect(0, 0, 256, 256);
    let n = 5; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let row = 0; row < 16; row++) for (let c = 0; c < 17; c++) {
      const x = c * 16 - (row % 2) * 8, y = row * 16, l = 40 + r() * 22;
      g.fillStyle = `hsl(${12 + r() * 10},${48 + r() * 14}%,${l}%)`; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 15, y); g.lineTo(x + 15, y + 11); g.arc(x + 8, y + 11, 7, 0, Math.PI); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 1, y + 14, 14, 2);
    }
  });
  t.wrapU = t.wrapV = 1;
  return t;
}

/** Materialien einmal je Szene (Stadt und alle Inseln teilen sie: weniger Materialien, Texturen und Shader) */
const MATS = new WeakMap<Scene, ReturnType<typeof makeMats>>();
function makeMats(sc: Scene, night: PBRMaterial[]) {
  const fac = FACADES.map((id) => {
    const m = new PBRMaterial('facade' + id, sc);
    m.albedoTexture = worldTex(sc, `fac${id}_col.jpg`); m.bumpTexture = worldTex(sc, `fac${id}_nor.jpg`); m.invertNormalMapY = true;
    m.emissiveTexture = worldTex(sc, `fac${id}_emi.jpg`); m.emissiveColor = new Color3(0, 0, 0);
    m.roughness = .82; m.metallic = 0;
    night.push(m);
    return m;
  });
  fac.push(painted(sc, 'altbau', night), painted(sc, 'deco', night));
  const roof = pbr(sc, 0x55575c, .95); roof.albedoTexture = worldTex(sc, 'asphalt_col.jpg');
  const tiles = pbr(sc, 0xffffff, .8); tiles.albedoTexture = tileTex(sc);
  // Schaufenster: Alurahmen, Glastür in der Mitte, Spiegelungen; nachts warmes Licht von innen
  const W = 512, Hh = 216, frame = (g: CanvasRenderingContext2D, fill: string) => {
    g.fillStyle = fill; g.fillRect(0, 0, W, 10); g.fillRect(0, Hh - 14, W, 14); g.fillRect(0, 0, 10, Hh); g.fillRect(W - 10, 0, 10, Hh);
    for (const x of [150, 206, 306, 362]) g.fillRect(x - 4, 0, 8, Hh); g.fillRect(0, 52, W, 6);
  };
  const shopTex = canvasTex(sc, W, Hh, (g) => {
    const gr = g.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, '#3d5468'); gr.addColorStop(.5, '#1a2530'); gr.addColorStop(1, '#2c3c4a');
    g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 110, Hh); g.lineTo(i * 110 + 60, 0); g.lineTo(i * 110 + 85, 0); g.lineTo(i * 110 + 25, Hh); g.fill(); }
    g.fillStyle = '#5a3d2a'; g.fillRect(212, 62, 88, Hh - 76); g.fillStyle = '#1f2a33'; g.fillRect(220, 70, 72, Hh - 90); // Tür
    g.fillStyle = '#c9c9c4'; g.fillRect(284, 130, 4, 26);
    frame(g, '#8d9196');
  });
  const shopGlow = canvasTex(sc, W, Hh, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#fff1c8'); gr.addColorStop(1, '#c8823a');
    g.fillStyle = gr; g.fillRect(0, 0, W, Hh); frame(g, '#000');
  });
  const glass = pbr(sc, 0xffffff, .12, .2); glass.albedoTexture = shopTex; glass.emissiveTexture = shopGlow; glass.emissiveColor = new Color3(0, 0, 0); night.push(glass);
  const trim = pbr(sc, 0xd8d0c2, .7); trim.detailMap.texture = worldTex(sc, 'brick_detail.webp'); trim.detailMap.isEnabled = true; trim.detailMap.diffuseBlendLevel = .25; trim.detailMap.bumpLevel = .5;
  const aw = PALETTES[0].colors.map((cl) => pbr(sc, cl, .85));
  return { fac, roof, glass, trim, aw, tiles };
}

export class Townhouses {
  private fac = Array.from({ length: FAC_N }, () => new Batch(AX * AXES, FLOOR * 6));
  private tiles = new Batch(3, 3);
  private roof = new Batch(6, 6);
  private trim = new Batch(4, 4);
  private glass = new Batch(HOUSE_W - 1.9, 2.9);
  private aw = PALETTES[0].colors.map(() => new Batch(4, 4));
  private n = 0;
  constructor(private w: World, private o: TownOpts = {}) {}

  /** Haus mit Mittelpunkt x/z, Front zeigt in Richtung yaw (wie rotation.y). Liefert die Kollision. */
  add(x: number, z: number, yaw: number, o: HouseOpts = {}) {
    const i = this.n++, h = (i * 2654435761) >>> 0, rr = (k: number) => ((h >>> k) & 255) / 255;
    const floors = o.floors ?? 3 + Math.floor(rr(3) * 3), W = HOUSE_W, H = floors * FLOOR + .5;
    const s = Math.sin(yaw), c = Math.cos(yaw), rot: [number, number, number] = [0, yaw, 0];
    const at = (lx: number, lz: number): [number, number] => [x + s * lz + c * lx, z + c * lz - s * lx];
    const put = (b: Batch, lx: number, y: number, lz: number, sx: number, sy: number, sz: number, roof: Batch | null | undefined = undefined, tilt = 0) => {
      const [px, pz] = at(lx, lz); b.box(px, y, pz, sx, sy, sz, { rot: tilt ? [tilt, yaw, 0] : rot, roof });
    };
    const f = this.fac[(o.facade ?? Math.floor(rr(11) * 3)) % FAC_N];
    { const [px, pz] = at(0, 0); f.box(px, H / 2, pz, W, H, W, { rot, roof: this.roof, off: [Math.floor(rr(19) * AXES) / AXES, 0], tint: o.tint ?? TINTS[Math.floor(rr(7) * TINTS.length)] }); }
    // Ladenfront: Schaufenster, Pfeiler, Gesims über dem Erdgeschoss
    const fz = W / 2;
    if (o.shop !== false) {
      put(this.glass, 0, 1.55, fz + .04, W - 1.9, 2.9, .12);
      for (const e of [-1, 1]) put(this.trim, e * (W / 2 - .45), 1.6, fz + .08, .9, 3.2, .3, null);
      put(this.trim, 0, 3.15, fz + .12, W + .1, .32, .36);
      // Markise in Pride-Farben, leicht geneigt
      const a = (o.awning ?? Math.floor(rr(23) * this.aw.length)) % this.aw.length;
      put(this.aw[a], 0, 2.78, fz + .72, W - 2.4, .06, 1.35, undefined, .28);
    }
    // Dachkante und Technik
    put(this.trim, 0, H + .12, 0, W + .4, .3, W + .4);
    if (o.hip) {
      // Walmdach: vier geneigte Ziegelflächen, die sich zur Mitte hin überlappen
      const a = .6, run = W / 2 + .3, len = run / Math.cos(a), y = H + .3 + Math.tan(a) * run / 2;
      for (const e of [-1, 1]) {
        put(this.tiles, 0, y, e * run / 2, W + .6, .16, len, null, e * a);
        const [px, pz] = at(e * run / 2, 0); this.tiles.box(px, y, pz, len, .16, W + .6, { rot: [0, yaw, -e * a], roof: null });
      }
    } else if (rr(27) < .7) put(this.trim, (rr(5) - .5) * 4, H + .75, (rr(13) - .5) * 4, 1.6, 1, 1.1);
    const r = { x, z, hx: W / 2 - .1, hz: W / 2 - .1 };
    if (this.o.collide !== false) this.w.colliders.push(r);
    return { r, front: W / 2 };
  }

  /** Meshes bauen (einmal, nachdem alle Häuser angelegt sind) */
  build(sc: Scene) {
    const w = this.w, night = this.o.night ?? w.nightMats, par = this.o.parent;
    const still = (m: AbstractMesh) => {
      if (!par) return w.still(m);
      m.parent = par; m.isPickable = false; m.receiveShadows = true; m.computeWorldMatrix(true); m.freezeWorldMatrix();
      return m;
    };
    let M = MATS.get(sc); if (!M) MATS.set(sc, (M = makeMats(sc, night)));
    this.fac.forEach((b, k) => { const me = b.mesh(sc, 'houses' + k, M.fac[k]); if (me) still(me); });
    const { roof, glass, trim, tiles } = M;
    for (const [b, m, n] of [[this.roof, roof, 'roofs'], [this.glass, glass, 'shopglass'], [this.trim, trim, 'trim'], [this.tiles, tiles, 'rooftiles']] as const) { const me = b.mesh(sc, n, m); if (me) still(me); }
    PALETTES[0].colors.forEach((_cl, k) => { const me = this.aw[k].mesh(sc, 'awning' + k, M!.aw[k]); if (me) still(me); });
  }
}
