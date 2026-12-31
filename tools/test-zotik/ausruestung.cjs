// Ausrüstung: automatisch ausrüsten (Modi), Set-Boni, Vorlagen, Gruppe auto, Menü-Gruppen. node tools/test-zotik/ausruestung.cjs [bildordner]
const L = require('./lib.cjs'); const dir = process.argv[2];
(async () => { const b = await L.chromium.launch({ args: L.ARGS }); let ok = 0, bad = 0; const t = (n, c, x) => { if (c) ok++; else { bad++; console.log('FEHLER', n, x || ''); } };
  for (const vp of [{ width: 960, height: 540, n: 'quer' }, { width: 390, height: 780, n: 'hoch' }]) {
    const p = await L.open(b, { render: true, ctx: { viewport: vp, hasTouch: vp.n === 'hoch' } });
    await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; S.party = ['lyra', 'rovan']; Object.assign(S.inv, { w_mond: 1, w_dorn: 1, w_stern: 1, a_wander: 1, a_rinde: 1, a_stern: 1, c_mond: 1, c_amul: 1 }); S.gear = { w: 'w_mond', a: 'a_wander', c: 'c_mond' }; });
    await L.intro(p);
    let o2; const r = await p.evaluate(() => { const Z = __zotik, S = Z.S(), o = {}; o.set0 = Z.gsum('hp');
      Z.autoEquip('atk', true); o.atk = JSON.stringify(S.gear); o.atkV = Z.gsum('atk');
      Z.autoEquip('def', true); o.def = JSON.stringify(S.gear);
      Z.unequipAll(); o.none = JSON.stringify(S.gear);
      S.gear = { w: 'w_mond', a: 'a_wander', c: 'c_mond' }; o.mond3 = Z.gsum('mp'); S.gear = { w: 'w_mond', a: 'a_wander', c: '' }; o.mond2 = Z.gsum('hp');
      S.gear = { w: 'w_dorn', a: 'a_wander', c: '' }; Z.loSave(1); Z.unequipAll(); Z.loLoad(1); o.lo = JSON.stringify(S.gear);
      S.autoEq = 'best'; S.gear = { w: 'w_mond', a: 'a_wander', c: 'c_mond' }; Z.giveGear('c_glueck', true); Z.giveGear('a_stern', true); o.auto = JSON.stringify(S.gear); S.autoEq = '';
      Z.toggleMenu(true, 'equip'); const c = document.getElementById('mcont'); o.btn = c.querySelectorAll('[data-ae]').length; o.sets = c.querySelectorAll('.eqset').length;
      c.querySelector('[data-ae="best"]').click(); o.grp = [...document.querySelectorAll('#tabs .tg')].map(x => x.textContent).join('|');
      Z.renderMenu('party'); document.getElementById('cgAuto').click(); o.cmp = JSON.stringify(S.cl.rovan.g) + JSON.stringify(S.cl.lyra.g);
      Object.assign(S.inv, { k_kappe: 1, k_stern: 1, h_leder: 1, h_dorn: 1, c_amul: 1 }); S.gear.d = ''; Z.autoEquip('best', true); o.slots6 = JSON.stringify(S.gear); o.atkNew = Z.gsum('atk');
      Z.toggleMenu(true, 'equip'); const c2 = document.getElementById('mcont'); o.eqs = c2.querySelectorAll('.eqslot').length; o.fig = !!c2.querySelector('#eqfig'); o.sub = c2.querySelectorAll('.stab button').length;
      c2.querySelector('[data-es="k"]').click(); o.kopf = document.querySelectorAll('#mcont .eqit').length;
      Z.renderMenu('start'); const c3 = document.getElementById('mcont'); o.tiles = c3.querySelectorAll('.sttile').length; o.mem = c3.querySelectorAll('.st-m').length; o.main = document.querySelectorAll('#tabs button').length;
      Z.renderMenu('opts'); const c4 = document.getElementById('mcont'); o.opt = ['mRadio', 'mSound', 'mGfx', 'mCombat', 'mSpeech'].every(id => c4.contains(document.getElementById(id))); o.bar = document.querySelectorAll('#mbox .mb > button').length;
      Z.renderMenu('equip'); o.back = document.querySelectorAll('#mbox .mb > #mRadio').length; return o; });
    await p.waitForTimeout(500); o2 = await p.evaluate(() => { const cv = document.getElementById('eqfig'); if (!cv) return 0; const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n; });
    t(vp.n + ' 3D-Figur gezeichnet', o2 > 3000, o2); t(vp.n + ' sechs Plätze', r.eqs === 6 && r.fig, r.eqs); t(vp.n + ' Kopf-Liste', r.kopf >= 2, r.kopf); t(vp.n + ' Startseite', r.tiles === 8 && r.mem >= 2 && r.main === 5, r.tiles + '/' + r.mem + '/' + r.main);
    t(vp.n + ' Optionen enthalten Radio', r.opt && r.bar === 3 && r.back === 1, r.opt + '/' + r.bar + '/' + r.back); t(vp.n + ' Auto 6 Plätze', /"k":"k_stern"/.test(r.slots6) && /"h":"h_dorn"/.test(r.slots6), r.slots6); t(vp.n + ' Untermenü', r.sub >= 3, r.sub);
    t(vp.n + ' Auto Angriff', r.atkV > 20 && /w_stern/.test(r.atk), r.atk + r.atkV); t(vp.n + ' Auto Abwehr', /a_stern/.test(r.def), r.def); t(vp.n + ' ablegen', /"w":"","a":"","c":""/.test(r.none), r.none);
    t(vp.n + ' Set 3 Teile', r.mond3 >= 40 + 0 && r.mond3 > 20, r.mond3); t(vp.n + ' Set 2 Teile', r.mond2 >= 30, r.mond2); t(vp.n + ' Vorlage', /w_dorn/.test(r.lo) && /a_wander/.test(r.lo), r.lo);
    t(vp.n + ' Auto bei Fund', /a_stern/.test(r.auto), r.auto); t(vp.n + ' Knöpfe', r.btn === 4 && r.sets >= 2, r.btn + '/' + r.sets); t(vp.n + ' Gefährten', /g_/.test(r.cmp), r.cmp);
    if (dir) { await p.evaluate(() => { __zotik.toggleMenu(true, 'equip'); }); await p.waitForTimeout(400); await p.screenshot({ path: dir + '/ausruestung-' + vp.n + '.png' });
      await p.evaluate(() => __zotik.renderMenu('start')); await p.waitForTimeout(300); await p.screenshot({ path: dir + '/startseite-' + vp.n + '.png' });
      await p.evaluate(() => __zotik.renderMenu('opts')); await p.waitForTimeout(300); await p.screenshot({ path: dir + '/optionen-' + vp.n + '.png' });
      await p.evaluate(() => __zotik.renderMenu('party')); await p.waitForTimeout(300); await p.screenshot({ path: dir + '/gruppe-' + vp.n + '.png' }); }
    t(vp.n + ' keine Fehler', !p.errs.length, p.errs.join(' | ')); await p.close(); }
  console.log(ok + '/' + (ok + bad) + ' bestanden'); await b.close(); process.exit(bad ? 1 : 0); })();
