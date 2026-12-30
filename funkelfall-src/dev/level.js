import { loadModels } from '../src/gfx/assets.js';
import { Renderer } from '../src/gfx/render.js';
import { LevelView } from '../src/gfx/view.js';
import { World } from '../src/core/world.js';
import { level } from '../src/data/levels.js';
const q = new URLSearchParams(location.search); (async () => {
  await loadModels('./assets/'); const cv = document.querySelector('canvas'); const r = new Renderer(cv); r.set(+(q.get('q') ?? 2)); const w = new World(level(+q.get('l')), (q.get('h') || 'kiko').split(','), { god: true }); const v = new LevelView(r.R, w, { q: r.q }); v.resize(innerWidth, innerHeight); window.v = v; window.w = w; window.r = r;
  const at = q.get('at'); if (at) { const s = w.solids[+at]; const p = w.players[0]; if (q.get('gems')) { w.gems.forEach(g => g.got = 1); w.count = 5; } p.place(s.x, s.y, s.z, s.yaw); if (q.get('v')) { p.x += Math.sin(s.yaw) * +q.get('v'); p.z += Math.cos(s.yaw) * +q.get('v'); } v.hd = s.yaw; }
  const T = +(q.get('t') || 1); for (let t = 0; t < T; t += 1 / 30) { const run = q.get('run'); const a = v.camYaw || 0; w.step(1 / 30, [{ x: run ? Math.sin(a) : 0, z: run ? Math.cos(a) : 0, jump: q.get('jump') && t > T - .3, act: false, dash: false }]); v.step(1 / 30); w.ev.length = 0; }
  if (q.get('yaw')) { v.yaw = +q.get('yaw'); v.uT = 9; v.step(.001); } const t0 = performance.now(); r.render(v.scene, v.cam, v.T); r.R.getContext().finish(); console.warn('INFO', r.R.info.render.calls, r.R.info.render.triangles, Math.round(performance.now() - t0) + 'ms'); v.scene.traverse(o => { const a = o.geometry?.attributes.position?.array; if (a && a.some(x => x !== x)) console.warn('NAN', o.type, a.length, o.position.toArray().join(), JSON.stringify(Object.keys(o.geometry.attributes)), o.geometry.type); if (o.position && o.position.x !== o.position.x) console.warn('NANPOS', o.type); }); document.title = 'ok';
})().catch(e => { console.error(e.stack); });
