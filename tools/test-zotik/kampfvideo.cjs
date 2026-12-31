// Kurzes Kampfvideo (Hochformat, 12 Bilder/s, gerendert Bild für Bild, damit es auch ohne GPU flüssig wirkt): node tools/test-zotik/kampfvideo.cjs <ausgabe.mp4> [welt] [sekunden]
const { chromium, devices } = require('playwright'); const { ARGS, open, intro } = require('./lib.cjs'); const fs = require('fs'), cp = require('child_process');
const OUT = process.argv[2] || '/tmp/kampf.mp4', W = +(process.argv[3] || 2), SEC = +(process.argv[4] || 9), FPS = 12, DIR = '/tmp/kv'; fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: true, ctx: Object.assign({}, devices['Pixel 7']) });
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
  await p.evaluate(w => { const Z = __zotik; Z.switchWorld(w); Z.step(1 / 30, 8); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } }, W);
  await p.evaluate(() => __zotik.kitReady()); await p.waitForTimeout(1500);
  await p.evaluate(() => { const Z = __zotik, f = Z.pl.face, mk = (k, a, d) => { const e = Z.spawnEnemy(k, Z.pl.x + Math.sin(f + a) * d, Z.pl.z + Math.cos(f + a) * d); e.aggro = 99; e.st = 'chase'; return e }; mk('wolf', -.6, 6); mk('skw', .5, 6.5); mk('rift', .1, 9); Z.pl.iframes = 0; Z.noRender = true; window.__dg = 0 });
  await p.keyboard.press('KeyQ');
  const n = SEC * FPS;
  for (let i = 0; i < n; i++) {
    await p.evaluate(() => { const Z = __zotik; window.__dg -= 1 / 12; let best = null, bd = 1e9, wind = null;
      for (const e of Z.E) { if (e.dead) continue; const d = Math.hypot(e.x - Z.pl.x, e.z - Z.pl.z); if (d < bd) { bd = d; best = e } if (e.st === 'wind' && d < 4.2) wind = e }
      let alive = 0; for (const e of Z.E) if (!e.dead) alive++;
      if (alive < 2 && !window.__wv) { window.__wv = 1; setTimeout(() => { window.__wv = 0 }, 1200); const f = Z.pl.face; [['wolf', -.7, 6], ['skw', .6, 6.5], ['rift', 0, 9]].forEach(([k, a, d]) => { const e = Z.spawnEnemy(k, Z.pl.x + Math.sin(f + a) * d, Z.pl.z + Math.cos(f + a) * d); e.aggro = 99; e.st = 'chase' }) }
      if (Z.pl.hp !== undefined && Z.S().hp < 40) Z.S().hp = 100;
      if (wind && window.__dg <= 0 && Math.random() < .55) { Z.dodge(); window.__dg = 1.4 }
      else if (best && bd < 4.8 && Z.pl.atk < 0) Z.startAttack();
      else if (best && bd >= 4.8) { const a = Math.atan2(best.x - Z.pl.x, best.z - Z.pl.z); Z.pl.x += Math.sin(a) * .35; Z.pl.z += Math.cos(a) * .35 }
      Z.step(1 / 60, 5); Z.renderer.render(Z.scene, Z.camera) });
    await p.screenshot({ path: `${DIR}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 82 });
  }
  await b.close(); cp.execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i ${DIR}/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -movflags +faststart -crf 26 ${OUT}`); console.log('Video', OUT, fs.statSync(OUT).size);
})();
