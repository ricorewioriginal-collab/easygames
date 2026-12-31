/* Licht & Tiefe ohne Nachbearbeitung (läuft auf Handy und PC): Gegenlicht (Rim) aus der Horizontfarbe der Welt und weiche Kontaktschatten unter Zotik und Gegnern. */
import * as T from 'three';
export function createLicht(scene, touch) {
  const rim = new T.DirectionalLight(0xffffff, 0); scene.add(rim, rim.target);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(0,0,0,.8)'); gr.addColorStop(.55, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(cv), geo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false });
  const N = touch ? 8 : 14, pool = []; for (let i = 0; i < N; i++) { const m = new T.Mesh(geo, mat); m.visible = false; m.renderOrder = 2; m.frustumCulled = false; scene.add(m); pool.push(m); }
  const v = new T.Vector3(); let on = true, rk = .5;
  return {
    pool,
    atmos(a) { const h = a.hor || [.5, .5, .5]; rim.color.setRGB(Math.min(1, .35 + h[0] * 1.2), Math.min(1, .35 + h[1] * 1.2), Math.min(1, .4 + h[2] * 1.2)); rk = a.rim != null ? a.rim : 1.1 },
    set on(x) { on = x; if (!x) { rim.intensity = 0; pool.forEach(m => m.visible = false) } },
    update(camera, pl, hgt, list) {
      if (!on) return;
      v.set(pl.x - camera.position.x, 0, pl.z - camera.position.z).normalize();
      rim.position.set(pl.x + v.x * 40, pl.y + 26, pl.z + v.z * 40); rim.target.position.set(pl.x, pl.y + 1, pl.z); rim.intensity = rk * (touch ? .9 : 1);
      let i = 0;
      const put = (x, z, r, y0) => { if (i >= N) return; const m = pool[i++], gy = hgt(x, z), h = Math.max(0, (y0 == null ? gy : y0) - gy); m.visible = true; m.position.set(x, gy + .04, z); const s = r * 2.3 * (1 + h * .08); m.scale.set(s, 1, s); m.material.opacity = 1 };
      put(pl.x, pl.z, 1.0, pl.y);
      if (list) { const c = []; for (const e of list) { if (e.dead || !e.m.root.visible) continue; const d = (e.x - pl.x) ** 2 + (e.z - pl.z) ** 2; if (d < 900) c.push([d, e]) } c.sort((a, b) => a[0] - b[0]); for (const [, e] of c) put(e.x, e.z, (e.rad || .6) * (e.d && e.d.sc ? 1 : 1), e.m.root.position.y) }
      for (; i < N; i++) pool[i].visible = false;
    }
  };
}
