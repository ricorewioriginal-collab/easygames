// Schaubild: alle Attacken-Effekte im Kampf (klein und groß) mit Fehlerprüfung.
// Run: node tests/e2e/battlefx.mjs <ordner> [region] [breite] [höhe] [touch]
import { startSeeded } from './helpers.mjs';
const [dir, region = 0, w = 960, h = 540, touch] = process.argv.slice(2);
const t = await startSeeded({ width: +w, height: +h, touch: !!touch }, (s) => { for (let r = 0; r < 17; r++) s.trainers['amb_' + r] = true; s.location = { map: 'region:' + region, x: 0, z: 60, ry: Math.PI }; });
const { page, errors, close } = t;
const frames = (n) => page.evaluate((n) => new Promise(r => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
let bad = 0;
try {
  await page.evaluate(async (touch) => { const g = window.__taschi; g.renderer.adaptive = false; if (!touch) g.renderer.setProfile('high'); g.world.encounterCooldown = 999; const { makeMonster } = await import('./src/logic/monster.js'); g.battle({ kind: 'wild', foeTeam: [makeMonster('glutzahn', 8)] }); }, touch);
  await page.waitForFunction(() => document.querySelector('.bact.fight'), null, { timeout: 120000 });
  await frames(15);
  await page.screenshot({ path: `${dir}/fx-00-menu.png` });
  const list = [['flame', 'feuer'], ['water', 'wasser'], ['leaf', 'pflanze'], ['spark', 'elektro'], ['ice', 'eis'], ['shadow', 'geist'], ['beam', 'feuer'], ['rock', 'gestein'], ['quake', 'erde'], ['wind', 'flug'], ['hit', 'normal']];
  for (const [i, [fx, type]] of list.entries()) {
    // Zeit im Effekt steuern: Bild bei ~45 % der Laufzeit, unabhängig von der Geschwindigkeit des Rechners
    await page.evaluate(([fx, type]) => { const b = window.__taschi.battleScene, m = [...b.models.values()], a = b.up(m.find(x => x.side === 0).c.root.position, 1.1), tt = b.up(m.find(x => x.side === 1).c.root.position, 1.1); window.__fx = b.efx.play(fx, type, a, tt, true).then(() => { window.__fxDone = true; }); window.__fxDone = false; }, [fx, type]);
    await page.waitForTimeout({ flame: 1400, water: 1300, ice: 1200, beam: 900, shadow: 1300, rock: 900, spark: 300 }[fx] ?? 800);
    await page.screenshot({ path: `${dir}/fx-${String(i + 1).padStart(2, '0')}-${fx}.png` });
    await page.waitForFunction(() => window.__fxDone && !window.__taschi.battleScene.efx.list.length, null, { timeout: 60000 });
  }
  if (errors.length) bad = 1;
  console.log('battlefx', bad ? errors.map(e => e.slice(0, 1500)) : 'ok', await page.evaluate(() => JSON.stringify(window.__taschi.renderer.stats)));
} catch (e) { bad = 1; console.log('FEHLER', e.message, errors.map(e => e.slice(0, 1500))); } finally { await close(); }
process.exit(bad);
