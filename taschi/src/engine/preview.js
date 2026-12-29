// Secondary renderer for UI: live 3D previews (starter balls, status page,
// Taschibuch, character creator) and cached portrait thumbnails.
import { THREE } from './three.js';
import { createCreature, displayScale } from './creatures.js';
import { createCharacter } from './characters.js';

const PORTRAITS = new URL('../../assets/portraits/', import.meta.url).href;

export class Preview {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa6b8, 0.75));
    const d = new THREE.DirectionalLight(0xffffff, 0.55); d.position.set(2, 4, 3); this.scene.add(d);
    const base = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.12 }));
    base.rotation.x = -Math.PI / 2; this.scene.add(base); this.base = base;
    this.model = null; this.active = null; this.spin = true; this.t = 0;
  }
  clearModel() { if (this.model) { this.scene.remove(this.model.root); this.model.dispose?.(); this.model = null; } }
  showCreature(id, { shiny = false } = {}) {
    this.clearModel();
    const c = createCreature(id, { outline: true, shiny });
    const s = displayScale(id, 'battle');
    c.root.scale.setScalar(s * 0.62);
    this.scene.add(c.root); this.model = c;
    this.frame(1.25 * s * 0.62 + 0.4, 0.55 * s);
    return c;
  }
  showCharacter(look) {
    this.clearModel();
    const ch = createCharacter(look, { outline: true });
    this.scene.add(ch.root); this.model = { root: ch.root, update: (dt) => ch.update(dt), character: ch };
    this.frame(1.0, 0.85);
    return ch;
  }
  frame(height, lookY) { this.camera.position.set(0, lookY + height * 0.35, height * 2.6 + 1.2); this.camera.lookAt(0, lookY * 0.95, 0); }
  attach(container) {
    this.active = container;
    container.append(this.canvas);
    this.resize();
  }
  detach() { if (this.active && this.canvas.parentNode === this.active) this.active.removeChild(this.canvas); this.active = null; this.clearModel(); }
  resize() {
    if (!this.active) return;
    const r = this.active.getBoundingClientRect();
    const w = Math.max(64, r.width), hgt = Math.max(64, r.height);
    this.renderer.setSize(w, hgt, false);
    this.camera.aspect = w / hgt; this.camera.updateProjectionMatrix();
  }
  update(dt) {
    if (!this.active || !this.model) return;
    if (!this.canvas.isConnected) { this.active = null; return; }
    this.t += dt;
    if (this.spin) this.model.root.rotation.y = Math.sin(this.t * 0.6) * 0.6 + 0.2;
    this.model.update?.(dt);
    this.renderer.render(this.scene, this.camera);
  }
  // Porträt einer Art: vorab gerendert (tools/portraits.mjs), damit Menüs und Taschi-Buch sofort da sind
  thumbnail(id) { return PORTRAITS + id + '.webp'; }
  // Porträt frisch rendern (Werkzeug und Tests)
  renderPortrait(id, size = 192) {
    this.clearModel(); const c = createCreature(id, {}), r = c.root, b = new THREE.Box3().setFromObject(r), z = new THREE.Vector3(), m = new THREE.Vector3(); b.getSize(z); b.getCenter(m); m.y += c.baseY || 0;
    r.rotation.y = 0.55; this.scene.add(r); for (let i = 0; i < 12; i++) c.update(1 / 60);
    const pr = this.renderer.getPixelRatio(); this.renderer.setPixelRatio(1); this.renderer.setSize(size * 2, size * 2, false); this.camera.aspect = 1; const R = Math.max(z.y, Math.min(z.x, 1.5), z.z * 0.72) * 0.6 + 0.06, D = R / Math.tan(16 * Math.PI / 180);
    this.camera.position.set(m.x, m.y + R * 0.35, m.z + D); this.camera.lookAt(m); this.camera.updateProjectionMatrix(); this.base.visible = false; this.renderer.render(this.scene, this.camera);
    const o = document.createElement('canvas'); o.width = o.height = size; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(this.canvas, 0, 0, size, size); const url = o.toDataURL('image/webp', 0.86); this.base.visible = true; this.scene.remove(r); c.dispose(); this.renderer.setPixelRatio(pr); if (this.active) this.resize(); return url;
  }
}
