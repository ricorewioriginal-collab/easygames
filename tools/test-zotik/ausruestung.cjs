// Ausrüstung: automatisch ausrüsten (Modi), Set-Boni, Vorlagen, Gruppe auto, Menü-Gruppen. node tools/test-zotik/ausruestung.cjs [bildordner]
const L = require('./lib.cjs'); const dir = process.argv[2];
(async () => { const b = await L.chromium.launch({ args: L.ARGS }); let ok = 0, bad = 0; const t = (n, c, x) => { if (c) ok++; else { bad++; console.log('FEHLER', n, x || ''); } };
  for (const vp of [{ width: 960, height: 540, n: 'quer' }, { width: 390, height: 780, n: 'hoch' }]) {
    const p = await L.open(b, { render: true, ctx: { viewport: vp, hasTouch: vp.n === 'hoch' } });
    await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; S.party = ['lyra', 'rovan']; Object.assign(S.inv, { w_mond: 1, w_dorn: 1, w_stern: 1, a_wander: 1, a_rinde: 1, a_stern: 1, c_mond: 1, c_amul: 1 }); S.gear = { w: 'w_mond', a: 'a_wander', c: 'c_mond' }; });
    await L.intro(p);
    const r = await p.evaluate(() => { const Z = __zotik, S = Z.S(), o = {}; o.set0 = Z.gsum('hp');
      Z.autoEquip('atk', true); o.atk = JSON.stringify(S.gear); o.atkV = Z.gsum('atk');
      Z.autoEquip('def', true); o.def = JSON.stringify(S.gear);
      Z.unequipAll(); o.none = JSON.stringify(S.gear);
      S.gear = { w: 'w_mond', a: 'a_wander', c: 'c_mond' }; o.mond3 = Z.gsum('mp'); S.gear = { w: 'w_mond', a: 'a_wander', c: '' }; o.mond2 = Z.gsum('hp');
      S.gear = { w: 'w_dorn', a: 'a_wander', c: '' }; Z.loSave(1); Z.unequipAll(); Z.loLoad(1); o.lo = JSON.stringify(S.gear);
      S.autoEq = 'best'; S.gear = { w: 'w_mond', a: 'a_wander', c: 'c_mond' }; Z.giveGear('c_glueck', true); Z.giveGear('a_stern', true); o.auto = JSON.stringify(S.gear); S.autoEq = '';
      Z.toggleMenu(true, 'equip'); const c = document.getElementById('mcont'); o.btn = c.querySelectorAll('[data-ae]').length; o.sets = c.querySelectorAll('.eqset').length;
      c.querySelector('[data-ae="best"]').click(); o.grp = [...document.querySelectorAll('#tabs .tg')].map(x => x.textContent).join('|');
      Z.renderMenu('party'); document.getElementById('cgAuto').click(); o.cmp = JSON.stringify(S.cl.rovan.g) + JSON.stringify(S.cl.lyra.g); return o; });
    t(vp.n + ' Auto Angriff', r.atkV > 20 && /w_stern/.test(r.atk), r.atk + r.atkV); t(vp.n + ' Auto Abwehr', /a_stern/.test(r.def), r.def); t(vp.n + ' ablegen', /"w":"","a":"","c":""/.test(r.none), r.none);
    t(vp.n + ' Set 3 Teile', r.mond3 >= 40 + 0 && r.mond3 > 20, r.mond3); t(vp.n + ' Set 2 Teile', r.mond2 >= 30, r.mond2); t(vp.n + ' Vorlage', /w_dorn/.test(r.lo) && /a_wander/.test(r.lo), r.lo);
    t(vp.n + ' Auto bei Fund', /a_stern/.test(r.auto), r.auto); t(vp.n + ' Knöpfe', r.btn === 4 && r.sets >= 2, r.btn + '/' + r.sets); t(vp.n + ' Gruppen', /Abenteuer/.test(r.grp), r.grp); t(vp.n + ' Gefährten', /g_/.test(r.cmp), r.cmp);
    if (dir) { await p.evaluate(() => { __zotik.toggleMenu(true, 'equip'); }); await p.waitForTimeout(400); await p.screenshot({ path: dir + '/ausruestung-' + vp.n + '.png' });
      await p.evaluate(() => __zotik.renderMenu('inv')); await p.waitForTimeout(300); await p.screenshot({ path: dir + '/hauptmenue-' + vp.n + '.png' });
      await p.evaluate(() => __zotik.renderMenu('party')); await p.waitForTimeout(300); await p.screenshot({ path: dir + '/gruppe-' + vp.n + '.png' }); }
    t(vp.n + ' keine Fehler', !p.errs.length, p.errs.join(' | ')); await p.close(); }
  console.log(ok + '/' + (ok + bad) + ' bestanden'); await b.close(); process.exit(bad ? 1 : 0); })();
