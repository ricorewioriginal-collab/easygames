// Schaubild: jedes Gebiet (Stadt, Route, Wahrzeichen) und optional ein Kampf dort, dazu eine Fehlerprüfung.
// Run: node tests/e2e/regions.mjs <ordner> [0,1,2…] [profil] [breite] [höhe] [stunde] [views]
import { startSeeded } from './helpers.mjs';
const [dir = '/tmp/taschi-regions', list = '', profile = 'high', w = 960, h = 540, hour = 11, viewArg = 'town,route,mark'] = process.argv.slice(2);
const ids = list ? list.split(',').map(Number) : [...Array(16).keys()];
const t = await startSeeded({ width: +w, height: +h, touch: process.env.TOUCH === '1' }, (s) => { for (let r = 0; r < 17; r++) s.trainers['amb_' + r] = true; });
const { page, errors, close } = t;
const frames = (n) => page.evaluate((n) => new Promise(r => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
let failed = 0;
try {
  await page.evaluate((p) => { const g = window.__taschi; g.renderer.setProfile(p); g.renderer.adaptive = false; }, profile);
  for (const r of ids) {
    await page.evaluate(async ([r, hour]) => { const g = window.__taschi; await g.world.loadRegion(r, 'start'); g.save.worldTime = hour * 60; g.sky?.setWeather?.('clear'); g.hud.show(false); }, [r, hour]);
    for (const v of viewArg.split(',')) {
      const ok = await page.evaluate(([v, hour]) => {
        const g = window.__taschi, L = g.world.current.layout, W = g.world;
        g.save.worldTime = hour * 60;
        const free = (x, z) => { for (let d = 0; d < 14; d += 1) for (let a = 0; a < 6.28; a += 0.5) { const px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; if (!W.blocked(px, pz)) return [px, pz]; } return [x, z]; };
        let p, tgt;
        if (v === 'sky') { p = free(L.plaza.x + 26, L.plaza.z + 30); tgt = [p[0] * 1.2, p[1] - 90]; }
        else if (v === 'town') { p = free(L.plaza.x, L.plaza.z + L.plaza.r + 5); tgt = [L.plaza.x, L.plaza.z]; }
        else if (v === 'vista') { p = free(L.vista.x - Math.sin(L.vista.ry) * 3, L.vista.z - Math.cos(L.vista.ry) * 3); tgt = [L.landmark.x, L.landmark.z]; }
        else if (v === 'mark') { if (!L.landmark) return false; const m = L.landmark, k = Math.hypot(m.x, m.z) || 1; p = free(m.x - m.x / k * 24, m.z - m.z / k * 24); tgt = [m.x, m.z]; }
        else { const m = L.grass[Math.min(2, L.grass.length - 1)]; p = free(m.x + m.rx + 2, m.z + 2); tgt = [m.x, m.z]; }
        W.placePlayer(p[0], p[1], Math.atan2(tgt[0] - p[0], tgt[1] - p[1])); W.cam.pitch = matchMedia('(pointer:coarse)').matches ? 0.48 : v === 'sky' ? 0.12 : v === 'vista' ? 0.24 : v === 'mark' ? 0.2 : 0.36; return true;
      }, [v, hour]);
      if (!ok) continue;
      await frames(12);
      await page.screenshot({ path: `${dir}/r${String(r).padStart(2, '0')}-${v}.png`, timeout: 90000 });
    }
    const st = await page.evaluate(() => window.__taschi.renderer.stats);
    console.log(r, 'calls', st.calls, 'tris', st.tris, errors.length ? (++failed, errors.splice(0).map(e => e.length > 900 ? (e.match(/ERROR:[^\n]*/g) || [e.slice(0, 300)]).join(' ') : e).join(' | ').slice(0, 1500)) : 'ok');
  }
} catch (e) { console.log('FEHLER', e.message, errors); failed++; } finally { await close(); }
process.exit(failed ? 1 : 0);
