// Plapperpfoten – alle beweglichen Dinge aus einer Datei. mesh(name) liefert ein Netz, das nur seinen Bereich zeichnet.
import { T } from './engine.js';
import { readBin, geometry, propMaterial, detailTex } from './room.js';
class Props {
  constructor(file) { this.file = file; }
  async load() { return this.p = this.p || (async () => { const [h, det] = await Promise.all([readBin(this.file), detailTex()]); this.g = geometry(h); this.r = h.ranges; this.mat = propMaterial(det); this.det = det; this.subs = {}; })().catch(e => { this.p = null; throw e; }); }
  has(n) { return !!this.r?.[n]; }
  geo(n) {
    if (this.subs[n]) return this.subs[n]; const r = this.r[n]; if (!r) throw new Error('Ding fehlt: ' + n); const g = new T.BufferGeometry(); Object.assign(g.attributes, this.g.attributes);
    // eigener kleiner Ausschnitt statt der ganzen Datei: schneller im Schattenbild und beim Vervielfältigen. Eckennummern zählen je Ding ab r[8].
    const [o, c] = r, lo = r[8], idx = this.g.index.array.slice(o, o + c); let hi = 0; for (const i of idx) if (i > hi) hi = i; hi += lo;
    for (const k in this.g.attributes) { const a = this.g.attributes[k], s = a.itemSize, A = new a.constructor(a.array.slice(lo * s, (hi + 1) * s), s, a.normalized); g.setAttribute(k, A); } g.setIndex(new T.BufferAttribute(idx, 1));
    g.boundingBox = new T.Box3(new T.Vector3(r[2], r[3], r[4]), new T.Vector3(r[5], r[6], r[7])); g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere()); return this.subs[n] = g;
  }
  mesh(n, mat) { const m = new T.Mesh(this.geo(n), mat || this.mat); m.castShadow = true; m.name = n; return m; }
  tinted(n, color, opt = {}) { const m = propMaterial(this.det, { color, ...opt }); return this.mesh(n, m); }
  many(n, count, mat) { const m = new T.InstancedMesh(this.geo(n), mat || this.mat, count); m.frustumCulled = false; m.count = 0; return m; }
  // kleine Bilder für Knöpfe und Karten
  icon(eng, n, size = 128, tilt = .35, yaw = -.45) {
    const s = new T.Scene(), m = this.mesh(n), b = this.geo(n).boundingBox, c = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2; m.position.copy(c).negate(); const g = new T.Group(); g.add(m); g.rotation.set(tilt, yaw, 0); s.add(g); s.environment = eng.scene.environment; s.environmentIntensity = 1;
    const k = new T.DirectionalLight('#fff', 2.6); k.position.set(-2, 4, 5); s.add(k, new T.HemisphereLight('#fff', '#c0a0c0', .8)); const cam = new T.PerspectiveCamera(24, 1, .1, 50); cam.position.z = r / Math.sin(12 * Math.PI / 180) * .92; const nk = propMaterial.night.value; propMaterial.night.value = 0; const cv = eng.shot(s, cam, size, size); propMaterial.night.value = nk; return cv;
  }
}
export const props = new Props('props.bin'), out = new Props('walk.bin');   // out: Spaziergang, wird erst beim ersten Ausflug geladen
