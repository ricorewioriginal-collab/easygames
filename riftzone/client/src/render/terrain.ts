// Geländedarstellung: 128-m-Abschnitte mit vier Detailstufen (LOD), Rändern gegen Lücken, Biom-Farben und Wasser.
import * as THREE from 'three';
import { HEIGHT_RES, MAP_SIZE, WATER_LEVEL } from '../../../shared/src/constants';
import { fbm } from '../../../shared/src/math';
import { Biome, type Terrain } from '../../../shared/src/terrain';
import { patchTerrain } from './surfaces';

export const CHUNK = 128;
const NCH = MAP_SIZE / CHUNK;
const LODS = [2, 4, 8, 16];
const CMAP_RES = 4;

const BIOME_COLORS: Record<number, [number, number, number]> = {
  [Biome.Meadow]: [0.43, 0.74, 0.29],
  [Biome.Forest]: [0.27, 0.55, 0.24],
  [Biome.Beach]: [0.94, 0.85, 0.62],
  [Biome.Rock]: [0.55, 0.56, 0.6],
  [Biome.Snow]: [0.93, 0.96, 1.0],
  [Biome.Desert]: [0.87, 0.64, 0.4],
  [Biome.Crater]: [0.33, 0.25, 0.5],
  [Biome.Road]: [0.38, 0.37, 0.42],
  [Biome.Seabed]: [0.25, 0.47, 0.5],
  [Biome.Farm]: [0.64, 0.78, 0.33],
  [Biome.Town]: [0.62, 0.6, 0.58],
};

/** Farbkarte der Insel (auch für Minikarte). */
export class ColorMap {
  readonly n: number;
  readonly rgb: Uint8Array;
  /** Gewichte der Fototexturen: A = Gras, Waldboden, Sand, Fels · B = Schnee, Wüste, Asphalt, Pflaster */
  readonly splatA: Uint8Array;
  readonly splatB: Uint8Array;
  constructor(t: Terrain) {
    this.n = MAP_SIZE / CMAP_RES + 1;
    this.rgb = new Uint8Array(this.n * this.n * 3);
    this.splatA = new Uint8Array(this.n * this.n * 4);
    this.splatB = new Uint8Array(this.n * this.n * 4);
    const nrm = { x: 0, y: 1, z: 0 };
    for (let j = 0; j < this.n; j++) {
      for (let i = 0; i < this.n; i++) {
        const x = i * CMAP_RES,
          z = j * CMAP_RES;
        const h = t.height(x, z);
        t.normal(x, z, nrm);
        const slope = Math.sqrt(Math.max(0, 1 - nrm.y * nrm.y));
        const b = t.biome(x, z, h, slope);
        const c = BIOME_COLORS[b]!;
        let v = 1 + fbm(x / 23, z / 23, 11, 2) * 0.09 + fbm(x / 6, z / 6, 12, 1) * 0.04;
        let r = c[0],
          g = c[1],
          bl = c[2];
        if (b === Biome.Farm) {
          // Ackerstreifen
          const s = Math.sin((x + z * 0.3) / 3.2) > 0.2 ? 0.88 : 1.05;
          v *= s;
          if (Math.sin(x / 40 + z / 55) > 0.4) {
            r = 0.86;
            g = 0.74;
            bl = 0.3;
          }
        }
        if (b === Biome.Town) {
          // Pflasterplatten und Fugen
          const gx = ((x % 8) + 8) % 8,
            gz = ((z % 8) + 8) % 8;
          if (gx < 0.6 || gz < 0.6) v *= 0.82;
          else v *= ((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0 ? 1.04 : 0.96;
        }
        if (b === Biome.Road) v *= Math.abs((x + z) % 12) < 1 ? 1.25 : 1;
        if (b === Biome.Meadow || b === Biome.Forest) {
          // dunklere Hänge, hellere Gipfel
          v *= 1 - slope * 0.35 + Math.min(0.12, h / 400);
        }
        if (b === Biome.Seabed) {
          const d = Math.min(1, (WATER_LEVEL - h) / 12);
          r *= 1 - d * 0.5;
          g *= 1 - d * 0.35;
          bl *= 1 - d * 0.2;
        }
        // Texturgewichte
        const w = [0, 0, 0, 0, 0, 0, 0, 0];
        const patch = fbm(x / 31, z / 31, 21, 2);
        switch (b) {
          case Biome.Meadow:
            w[0] = 1;
            w[1] = Math.max(0, patch * 1.6 - 0.15);
            break;
          case Biome.Forest:
            w[1] = 1;
            w[0] = Math.max(0, -patch * 1.4 + 0.1);
            break;
          case Biome.Farm:
            if (Math.sin((x + z * 0.3) / 3.2) > 0.2) w[1] = 1;
            else w[0] = 1;
            break;
          case Biome.Beach:
          case Biome.Seabed:
            w[2] = 1;
            break;
          case Biome.Rock:
          case Biome.Crater:
            w[3] = 1;
            break;
          case Biome.Snow:
            w[4] = 1;
            w[3] = Math.max(0, patch * 1.2 - 0.2);
            break;
          case Biome.Desert:
            w[5] = 1;
            w[2] = Math.max(0, patch);
            break;
          case Biome.Road:
            w[6] = 1;
            break;
          default:
            w[7] = 1;
        }
        const ws = w.reduce((a2, c2) => a2 + c2, 0) || 1;
        const so = (j * this.n + i) * 4;
        for (let k = 0; k < 4; k++) {
          this.splatA[so + k] = Math.round((w[k]! / ws) * 255);
          this.splatB[so + k] = Math.round((w[k + 4]! / ws) * 255);
        }
        const o = (j * this.n + i) * 3;
        this.rgb[o] = Math.min(255, r * v * 255);
        this.rgb[o + 1] = Math.min(255, g * v * 255);
        this.rgb[o + 2] = Math.min(255, bl * v * 255);
      }
    }
  }
  sample(x: number, z: number, out: [number, number, number]): void {
    const fx = Math.max(0, Math.min(this.n - 1.001, x / CMAP_RES)),
      fz = Math.max(0, Math.min(this.n - 1.001, z / CMAP_RES));
    const i = Math.floor(fx),
      j = Math.floor(fz),
      u = fx - i,
      v = fz - j;
    for (let c = 0; c < 3; c++) {
      const a = this.rgb[(j * this.n + i) * 3 + c]!,
        b = this.rgb[(j * this.n + i + 1) * 3 + c]!,
        d = this.rgb[((j + 1) * this.n + i) * 3 + c]!,
        e = this.rgb[((j + 1) * this.n + i + 1) * 3 + c]!;
      out[c] = ((a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + e * u) * v) / 255;
    }
  }
}

function noiseTexture(): THREE.Texture {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d')!;
  const img = g.createImageData(s, s);
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      const v = 200 + fbm(x / 9, y / 9, 3, 3) * 40 + (Math.random() - 0.5) * 22;
      const o = (y * s + x) * 4;
      img.data[o] = img.data[o + 1] = img.data[o + 2] = Math.max(0, Math.min(255, v + 30));
      img.data[o + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

interface ChunkState {
  cx: number;
  cz: number;
  mesh: THREE.Mesh | null;
  lod: number;
  geos: (THREE.BufferGeometry | null)[];
  lastUsed: number;
}

export class TerrainView {
  readonly group = new THREE.Group();
  readonly material: THREE.MeshStandardMaterial;
  readonly water: THREE.Mesh;
  readonly waterU: Record<string, THREE.IUniform> = {};
  private chunks: ChunkState[] = [];
  private readonly terrain: Terrain;
  readonly colors: ColorMap;
  private frame = 0;
  lodBias = 1;
  viewDistance = 600;
  private readonly waterNormal: THREE.Texture;

  constructor(terrain: Terrain, colors: ColorMap) {
    this.terrain = terrain;
    this.colors = colors;
    this.material = new THREE.MeshStandardMaterial({ vertexColors: true, map: noiseTexture(), roughness: 0.95, metalness: 0 });
    const splat = (d: Uint8Array): THREE.DataTexture => {
      const t = new THREE.DataTexture(d, colors.n, colors.n, THREE.RGBAFormat);
      t.magFilter = t.minFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      return t;
    };
    patchTerrain(this.material, splat(colors.splatA), splat(colors.splatB), MAP_SIZE);
    for (let cz = 0; cz < NCH; cz++) for (let cx = 0; cx < NCH; cx++) this.chunks.push({ cx, cz, mesh: null, lod: -1, geos: [null, null, null, null], lastUsed: 0 });
    // Wasser
    this.waterNormal = waterNormalTexture();
    const wm = this.waterMaterial(terrain);
    const wg = new THREE.PlaneGeometry(MAP_SIZE * 3, MAP_SIZE * 3, 1, 1);
    wg.rotateX(-Math.PI / 2);
    const uv = wg.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 180, uv.getY(i) * 180);
    this.water = new THREE.Mesh(wg, wm);
    this.water.position.set(MAP_SIZE / 2, WATER_LEVEL - 0.05, MAP_SIZE / 2);
    this.water.renderOrder = 2;
    this.group.add(this.water);
    // Meeresboden in der Ferne
    const sb = new THREE.Mesh(new THREE.PlaneGeometry(MAP_SIZE * 6, MAP_SIZE * 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x14506a }));
    sb.position.set(MAP_SIZE / 2, -11, MAP_SIZE / 2);
    this.group.add(sb);
  }

  /** Wasser: Tiefe aus der Höhenkarte (türkis im Flachen, dunkelblau draußen), Brandungsschaum, Himmelsspiegelung, Sonnenglitzern */
  private waterMaterial(T: Terrain): THREE.ShaderMaterial {
    const n = 768;
    const d = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d[j * n + i] = Math.max(0, Math.min(255, 128 + (WATER_LEVEL - T.height(((i + 0.5) / n) * MAP_SIZE, ((j + 0.5) / n) * MAP_SIZE)) * 12));
    const dt = new THREE.DataTexture(d, n, n, THREE.RedFormat);
    dt.magFilter = dt.minFilter = THREE.LinearFilter;
    dt.unpackAlignment = 1;
    dt.needsUpdate = true;
    const u = THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      { time: { value: 0 }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color(1, 1, 1) }, sky: { value: new THREE.Color(0xa6d6ff) }, light: { value: 1 }, size: { value: MAP_SIZE } },
    ]) as Record<string, THREE.IUniform>;
    u.depth = { value: dt };
    u.nrm = { value: this.waterNormal };
    Object.assign(this.waterU, u);
    return new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      fog: true,
      vertexShader: `varying vec3 vW;
#include <fog_pars_vertex>
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
      fragmentShader: `precision highp float;
uniform float time, light, size; uniform vec3 sunDir, sunCol, sky; uniform sampler2D depth, nrm; varying vec3 vW;
#include <common>
#include <fog_pars_fragment>
void main(){
  vec2 st = vW.xz / size;
  float o = max(max(-st.x, st.x - 1.0), max(-st.y, st.y - 1.0));
  float dep = o > 0.0 ? 10.0 : (texture2D(depth, st).r * 255.0 - 128.0) / 12.0;
  vec2 p = vW.xz;
  vec3 a = texture2D(nrm, p / 11.0 + vec2(time * 0.018, time * 0.011)).xyz * 2.0 - 1.0;
  vec3 b = texture2D(nrm, p / 29.0 - vec2(time * 0.009, -time * 0.007)).xyz * 2.0 - 1.0;
  vec3 V = normalize(cameraPosition - vW);
  float dist = length(cameraPosition - vW);
  float cal = 1.0 / (1.0 + dist * 0.012);
  vec3 N = normalize(vec3((a.x + b.x) * 0.55 * cal, 1.0, (a.y + b.y) * 0.55 * cal));
  float t = clamp(dep / 9.0, 0.0, 1.0);
  vec3 c = mix(vec3(0.16, 0.78, 0.72), vec3(0.03, 0.42, 0.62), smoothstep(0.0, 0.3, t));
  c = mix(c, vec3(0.008, 0.13, 0.32), smoothstep(0.25, 1.0, t));
  c *= light * (0.85 + (a.x + b.y) * 0.22 * cal);
  float fr = pow(1.0 - max(0.0, dot(N, V)), 4.0);
  c = mix(c, sky, clamp(0.06 + fr * 0.75, 0.0, 0.8));
  float sp = pow(max(0.0, dot(N, normalize(V + sunDir))), 260.0);
  c += sunCol * sp * 2.2;
  // Schaum: Saum am Ufer und auslaufende Wellen
  float n = a.x * 0.5 + b.y * 0.5;
  float foam = 1.0 - smoothstep(0.02, 0.34 + n * 0.3, dep);
  float wave = sin(dep * 5.5 + time * 1.1 + n * 2.0) * 0.5 + 0.5;
  foam = max(foam, smoothstep(0.86, 0.97, wave) * (1.0 - smoothstep(0.3, 1.5, dep)) * 0.7);
  c = mix(c, vec3(0.95, 0.99, 1.0) * light, foam * 0.85);
  float al = mix(0.55, 0.95, smoothstep(0.0, 0.5, t));
  gl_FragColor = vec4(c, max(al, foam * 0.9));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`,
    });
  }

  private build(ch: ChunkState, lod: number): THREE.BufferGeometry {
    const res = LODS[lod]!;
    const n = CHUNK / res + 1;
    const T = this.terrain;
    const x0 = ch.cx * CHUNK,
      z0 = ch.cz * CHUNK;
    const skirt = 4 * (n - 1);
    const vcount = n * n + skirt * 2 + 8;
    const pos = new Float32Array(vcount * 3);
    const nor = new Float32Array(vcount * 3);
    const col = new Float32Array(vcount * 3);
    const uv = new Float32Array(vcount * 2);
    const idx: number[] = [];
    const tmp: [number, number, number] = [0, 0, 0];
    const nrm = { x: 0, y: 1, z: 0 };
    let v = 0;
    const put = (x: number, y: number, z: number): number => {
      pos[v * 3] = x;
      pos[v * 3 + 1] = y;
      pos[v * 3 + 2] = z;
      T.normal(x, z, nrm);
      nor[v * 3] = nrm.x;
      nor[v * 3 + 1] = nrm.y;
      nor[v * 3 + 2] = nrm.z;
      this.colors.sample(x, z, tmp);
      col[v * 3] = tmp[0];
      col[v * 3 + 1] = tmp[1];
      col[v * 3 + 2] = tmp[2];
      uv[v * 2] = x / 9;
      uv[v * 2 + 1] = z / 9;
      return v++;
    };
    const hAt = (x: number, z: number): number => {
      // exakte Rasterhöhe, wo möglich
      if (res === HEIGHT_RES) return T.at(Math.round(x / HEIGHT_RES), Math.round(z / HEIGHT_RES));
      return T.height(x, z);
    };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) put(x0 + i * res, hAt(x0 + i * res, z0 + j * res), z0 + j * res);
    for (let j = 0; j < n - 1; j++)
      for (let i = 0; i < n - 1; i++) {
        const a = j * n + i,
          b = a + 1,
          c = a + n,
          d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    // Ränder (Schürzen) gegen Risse zwischen Detailstufen
    const edge = (list: number[]): void => {
      const low: number[] = [];
      for (const k of list) {
        const x = pos[k * 3]!,
          y = pos[k * 3 + 1]!,
          z = pos[k * 3 + 2]!;
        low.push(put(x, y - 3 - res * 0.5, z));
      }
      for (let k = 0; k < list.length - 1; k++) {
        const a = list[k]!,
          b = list[k + 1]!,
          c = low[k]!,
          d = low[k + 1]!;
        idx.push(a, b, c, b, d, c, a, c, b, b, c, d);
      }
    };
    const top: number[] = [],
      bottom: number[] = [],
      left: number[] = [],
      right: number[] = [];
    for (let i = 0; i < n; i++) {
      top.push(i);
      bottom.push((n - 1) * n + i);
      left.push(i * n);
      right.push(i * n + n - 1);
    }
    edge(top);
    edge(bottom);
    edge(left);
    edge(right);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, v * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor.subarray(0, v * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(col.subarray(0, v * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv.subarray(0, v * 2), 2));
    g.setIndex(idx);
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }

  /** Detailstufen je nach Abstand zur Kamera wählen; ferne/alte Geometrien freigeben. */
  update(cam: THREE.Vector3, dt: number): void {
    this.frame++;
    this.waterU.time!.value += dt;
    let builds = 0;
    const far = this.viewDistance + CHUNK;
    for (const ch of this.chunks) {
      const mx = ch.cx * CHUNK + CHUNK / 2,
        mz = ch.cz * CHUNK + CHUNK / 2;
      const d = Math.max(0, Math.hypot(mx - cam.x, mz - cam.z) - CHUNK * 0.7);
      if (d > far) {
        if (ch.mesh) ch.mesh.visible = false;
        continue;
      }
      const hd = d / this.lodBias;
      const want = hd < 110 ? 0 : hd < 260 ? 1 : hd < 520 ? 2 : 3;
      if (ch.lod !== want || !ch.mesh) {
        let g = ch.geos[want];
        if (!g) {
          if (builds >= 2 && ch.mesh) {
            ch.mesh.visible = true;
            continue; // pro Bild nur wenige Neuberechnungen
          }
          g = this.build(ch, want);
          ch.geos[want] = g;
          builds++;
        }
        if (!ch.mesh) {
          ch.mesh = new THREE.Mesh(g, this.material);
          ch.mesh.receiveShadow = true;
          ch.mesh.matrixAutoUpdate = false;
          ch.mesh.updateMatrix();
          this.group.add(ch.mesh);
        } else ch.mesh.geometry = g;
        ch.lod = want;
      }
      ch.mesh.visible = true;
      ch.lastUsed = this.frame;
      // Ungenutzte feine Stufen freigeben
      for (let l = 0; l < want; l++) {
        if (ch.geos[l] && want - l >= 2) {
          ch.geos[l]!.dispose();
          ch.geos[l] = null;
        }
      }
    }
  }

  setSky(sky: { hour: number; night: number; sun: THREE.DirectionalLight; fog: THREE.Fog; sunDir: THREE.Vector3 }): void {
    const u = this.waterU;
    (u.sunDir!.value as THREE.Vector3).copy(sky.sunDir);
    (u.sunCol!.value as THREE.Color).copy(sky.sun.color).multiplyScalar(sky.sun.intensity * 0.4);
    (u.sky!.value as THREE.Color).copy(sky.fog.color);
    u.light!.value = 1 - sky.night * 0.65;
  }

  /** Alles laden, was nötig ist (beim Start, damit kein Ruckeln entsteht). */
  warm(cam: THREE.Vector3): void {
    for (let i = 0; i < 80; i++) this.update(cam, 0);
  }

  dispose(): void {
    for (const ch of this.chunks) for (const g of ch.geos) g?.dispose();
    this.material.map?.dispose();
    this.material.dispose();
  }
}

function waterNormalTexture(): THREE.Texture {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d')!;
  const img = g.createImageData(s, s);
  const hgt = (x: number, y: number): number => fbm(x / 14, y / 14, 77, 3) + 0.5 * Math.sin((x + y) / 6);
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      const dx = hgt(x + 1, y) - hgt(x - 1, y);
      const dy = hgt(x, y + 1) - hgt(x, y - 1);
      const o = (y * s + x) * 4;
      img.data[o] = 128 + dx * 90;
      img.data[o + 1] = 128 + dy * 90;
      img.data[o + 2] = 255;
      img.data[o + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
