// Wände aller Häuser: von außen an jeder Stelle der vier Wände einlaufen; Lücken (nicht nur die Tür) werden gemeldet
//   node tools/test-zotik/waende-haus.cjs [welt …]
const { chromium, ARGS, open, skip } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, {});
  await p.evaluate(() => { __zotik.startDbg(); const Z = __zotik, S = Z.S(); S.stage = 8; S.lvl = 20; Z.X.noDetour = 1; for (const e of Z.E) e.dead = true; });
  await p.waitForTimeout(1500); for (let i = 0; i < 6; i++) { await skip(p); await p.waitForTimeout(200); }
  const W = process.argv.slice(2).map(Number).filter(Boolean); const worlds = W.length ? W : [1,2,3,4,5,6,7,8,9,10,11,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40];
  let bad = 0;
  for (const w of worlds) {
    if (w !== 1) await p.evaluate(n => __zotik.switchWorld(n), w); await p.waitForTimeout(w === 1 ? 500 : 2500); for (let i = 0; i < 4; i++) { await skip(p); await p.waitForTimeout(150); }
    const r = await p.evaluate(() => { const Z = __zotik, out = []; for (const H of Z.HOUSES) { const gaps = [];
        const walls = [['x', 1], ['x', -1], ['z', 1], ['z', -1]];
        for (const [ax, sg] of walls) { const L = ax === 'x' ? H.d : H.w, half = ax === 'x' ? H.w / 2 : H.d / 2;
          for (let u = -L / 2 + .3; u <= L / 2 - .3; u += .4) { let lx = ax === 'x' ? sg * (half + 1.4) : u, lz = ax === 'x' ? u : sg * (half + 1.4);
            const o = { x: 0, z: 0, y: H.y + .2 }; const set = () => { o.x = H.x + lx * H.c + lz * H.s; o.z = H.z - lx * H.s + lz * H.c; };
            const back = (ax === 'x') ? () => { lx -= sg * .15; } : () => { lz -= sg * .15; };
            let inside = false; for (let i = 0; i < 26; i++) { back(); set(); Z.pushOut(o, .5); const dx = o.x - H.x, dz = o.z - H.z, ix = dx * H.c - dz * H.s, iz = dx * H.s + dz * H.c; lx = ix; lz = iz; if (Math.abs(ix) < half - .6 && Math.abs(iz) < (ax === 'x' ? L / 2 : half) - .6 && Math.abs(ix) < H.w / 2 - .6 && Math.abs(iz) < H.d / 2 - .6) { inside = true; break; } }
            if (inside) gaps.push([ax, sg, +u.toFixed(1)]); } }
        out.push({ x: Math.round(H.x), z: Math.round(H.z), w: Math.round(H.w), d: Math.round(H.d), n: gaps.length, g: gaps.slice(0, 40) }); } return out; });
    const hs = r.filter(h => h.n > 0), tot = r.length;
    // Tür = höchstens ~3 m breit (8 Proben); mehr gilt als Loch
    const holes = hs.filter(h => { const by = {}; for (const [a, s, u] of h.g) (by[a + s] = by[a + s] || []).push(u); return Object.values(by).some(v => v.length > 8) || Object.keys(by).length > 2; });
    bad += holes.length; console.log(`Welt ${w}: ${tot} Häuser, ${hs.length} mit Eingang, ${holes.length} mit Loch/zu vielen Eingängen`); for (const h of holes) console.log('   Loch', JSON.stringify(h));
  }
  console.log(p.errs.length ? 'Fehler: ' + p.errs.join(' | ') : 'keine Fehler'); await b.close(); process.exit(bad ? 1 : 0); })();
