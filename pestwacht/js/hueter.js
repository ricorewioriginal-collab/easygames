/* Pestwacht · Hüter zu Fuß: Tragen, Sammeln, Handgriffe an Gebäuden, Bitten der Bewohner, Laternen, Helfer, Ausrüstung,
 * Überleben (Wärme, Laternenöl, Gesundheit) und Streifzüge in die Wildnis. Reine Spiellogik ohne DOM, Orte in Metern. */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {}, H = PW.Hueter = {};
  const C = () => PW.City, D2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  // ---------- Ausrüstung ----------
  H.AUSR = {
    trage: { name: 'Rückentrage', icon: '📦', text: l => 'Trägt ' + H.trageN(l) + ' Lasten', cost: l => ({ wood: 40 * l, cloth: 8 * l }) },
    laterne: { name: 'Handlaterne', icon: '🏮', text: l => 'Lichtkreis ' + H.lichtR(l).toFixed(1) + ' m, Öl für ' + Math.round(100 / H.oelRate(l) / 60 * 10) / 10 + ' Minuten', cost: l => ({ iron: 14 * l, herb: 12 * l }) },
    klinge: { name: 'Klinge', icon: '⚔️', text: l => 'Schaden ' + H.hieb(l), cost: l => ({ iron: 24 * l, wood: 20 * l }) },
    mantel: { name: 'Mantel', icon: '🛡️', text: l => 'Gesundheit ' + H.hpMax(l) + ', Kälteschutz ' + Math.round((1 - H.kalt(l)) * 100) + ' %', cost: l => ({ cloth: 14 * l, food: 20 * l }) },
    werkzeug: { name: 'Werkzeug', icon: '🔨', text: l => 'Arbeitet ' + Math.round((H.werk(l) - 1) * 100) + ' % schneller', cost: l => ({ iron: 16 * l, stone: 30 * l }) }
  };
  H.AMAX = 10;
  H.trageN = l => 10 + 5 * l; H.lichtR = l => 5 + .45 * l; H.oelRate = l => .42 / (1 + .12 * (l - 1)); H.hieb = l => 14 + 6 * l; H.hpMax = l => 90 + 22 * l; H.kalt = l => 1 / (1 + .14 * (l - 1)); H.werk = l => 1 + .18 * (l - 1);
  H.ausrWhy = function (S, k) { const f = H.state(S), l = f.a[k], hq = C().hqLv(S); if (l >= H.AMAX) return 'Höchststufe erreicht'; if (l >= hq + 2) return 'Ratshaus Stufe ' + (l - 1) + ' nötig'; if (!C().lv(S, 'schmiede') && l >= 2) return 'Schmiede nötig'; if (!PW.canPay(S.res, H.AUSR[k].cost(l))) return 'Zu wenig Rohstoffe'; return null; };
  H.ausrUp = function (S, k) { if (H.ausrWhy(S, k)) return false; const f = H.state(S); PW.pay(S.res, H.AUSR[k].cost(f.a[k]), S.spent); f.a[k]++; PW.stat(S, 'ausr'); return true; };

  // ---------- Helfer ----------
  H.HELFER = {
    traeger: { name: 'Träger', icon: '🎒', text: 'Bringt laufend Holz, Stein und Nahrung ins Lager' },
    licht: { name: 'Laternenwärter', icon: '🏮', text: 'Füllt erloschene Laternen in den Gassen nach' },
    pflege: { name: 'Pfleger', icon: '🩺', text: 'Kümmert sich ohne dich um die Kranken' },
    bau: { name: 'Zimmerleute', icon: '🔨', text: 'Packen auf jeder Baustelle mit an' },
    bote: { name: 'Bote', icon: '✉️', text: 'Erfüllt Bitten der Bewohner aus dem Vorrat' }
  };
  H.helferMax = S => 1 + Math.floor(C().hqLv(S) * .8); H.helferN = S => Object.keys(H.HELFER).reduce((n, k) => n + (H.state(S).helfer[k] || 0), 0);
  H.helferCost = S => ({ coin: Math.round((40 + 35 * H.helferN(S)) * (PW.Herz ? PW.Herz.preis(S) : 1)), food: 30 });
  H.helferWhy = function (S) { if (H.helferN(S) >= H.helferMax(S)) return 'Höchstens ' + H.helferMax(S) + ' Helfer bei dieser Ratshaus-Stufe'; if (!PW.canPay(S.res, H.helferCost(S))) return 'Zu wenig Rohstoffe'; return null; };
  H.helferUp = function (S, k) { if (!H.HELFER[k] || H.helferWhy(S)) return false; PW.pay(S.res, H.helferCost(S), S.spent); H.state(S).helfer[k] = (H.state(S).helfer[k] || 0) + 1; return true; };
  H.helferWeg = function (S, k) { const f = H.state(S); if (!f.helfer[k]) return false; f.helfer[k]--; return true; };

  // ---------- Zustand ----------
  H.state = function (S) {
    let f = S.fuss; if (!f) f = S.fuss = { x: 3, z: 22, hp: 112, warm: 100, oel: 100, last: {}, lampen: {}, bitten: [], uid: 0, bn: 0, pf: {}, geb: {} };
    if (!f.a) f.a = { trage: 1, laterne: 1, klinge: 1, mantel: 1, werkzeug: 1 }; if (!f.helfer) f.helfer = {}; if (!f.acc) f.acc = {}; return f;
  };
  H.lastN = f => Object.keys(f.last).reduce((n, k) => n + f.last[k], 0); H.platz = f => H.trageN(f.a.trage) - H.lastN(f);
  H.nimm = function (f, k, n) { n = Math.min(n, H.platz(f)); if (n > 0) f.last[k] = (f.last[k] || 0) + n; return Math.max(0, n); };
  /* Last ins Lager bringen */
  H.bedarf = f => { const o = {}; f.bitten.forEach(q => { o[q.k] = (o[q.k] || 0) + q.n; }); return o; };
  H.uebrig = f => { const b = H.bedarf(f); return Object.keys(f.last).reduce((n, k) => n + Math.max(0, f.last[k] - (b[k] || 0)), 0); };
  H.bringe = function (S, behalten) { const f = H.state(S), r = {}, b = behalten ? H.bedarf(f) : {}; let n = 0; for (const k in f.last) { const v = f.last[k] - (b[k] || 0); if (v <= 0) continue; r[k] = v * H.WERT[k]; n += v; f.last[k] -= v; if (!f.last[k]) delete f.last[k]; } if (!n) return null; PW.addRes(S.res, r, S._caps); PW.stat(S, 'geliefert', n); return r; };
  H.WERT = { wood: 4, stone: 3, iron: 2, food: 4, water: 4, herb: 3, med: 1, cloth: 1, coin: 5, know: 3 };   // Vorratseinheiten je Last

  // ---------- Bitten der Bewohner ----------
  H.BITTEN = [
    { k: 'food', n: 3, t: ['Meine Kinder haben seit gestern nichts gegessen.', 'Ein Laib Brot, mehr brauche ich nicht.', 'Die Suppe ist aus. Hilfst du uns?'] }, { k: 'water', n: 3, t: ['Der Eimer ist leer und meine Knie sind müde.', 'Sauberes Wasser für den Waschtrog, bitte.'] },
    { k: 'wood', n: 4, t: ['Unser Feuer geht aus. Bring uns Holz.', 'Das Dach leckt, ich brauche Bretter.'] }, { k: 'med', n: 2, hq: 2, t: ['Mein Bruder fiebert. Hast du Arznei?', 'Der Husten wird schlimmer, bitte hilf.'] }, { k: 'cloth', n: 2, t: ['Die Nächte sind kalt. Hast du eine Decke?'] }, { k: 'herb', n: 2, t: ['Ein paar Kräuter für den Umschlag, bitte.'] }, { k: 'stone', n: 3, hq: 2, t: ['Der Herd ist eingestürzt. Ich brauche Steine.'] }
  ];
  H.bitte = function (S) { const f = H.state(S), hq = C().hqLv(S), l = H.BITTEN.filter(b => !b.hq || hq >= b.hq), b = l[PW.randInt(S, l.length)]; const q = { id: ++f.uid, k: b.k, n: b.n + Math.floor(hq / 4), t: b.t[PW.randInt(S, b.t.length)], platz: PW.randInt(S, 1000), bis: S.time + 420 }; f.bitten.push(q); return q; };
  H.erfuelle = function (S, id) { const f = H.state(S), q = f.bitten.find(b => b.id === id); if (!q || (f.last[q.k] || 0) < q.n) return null; f.last[q.k] -= q.n; if (!f.last[q.k]) delete f.last[q.k]; return lohn(S, q); };
  const tat = (S, n, t) => { if (PW.Herz) PW.Herz.tat(S, n, t); };
  function lohn(S, q, bote) { const f = H.state(S); if (!bote) tat(S, 2.2, 'Eine Bitte erfüllt'); f.bitten.splice(f.bitten.indexOf(q), 1); S.pop.sat = Math.min(100, S.pop.sat + 1.5); S.pop.grief = Math.max(0, (S.pop.grief || 0) - 1); PW.stat(S, 'bitten'); const r = { coin: 14 + 5 * C().hqLv(S) }; PW.addRes(S.res, r, S._caps); if (S.meta) S.meta.buch += 15; return r; }
  /* Waren aus dem Vorrat mitnehmen, die gerade erbeten werden */
  H.holeFuer = function (S) { const f = H.state(S), out = {}; f.bitten.forEach(q => { const fehlt = q.n - (f.last[q.k] || 0) + (out['_' + q.k] || 0); if (fehlt <= 0) { return; } const n = Math.min(fehlt, H.platz(f), Math.floor(S.res[q.k] / H.WERT[q.k])); if (n > 0) { S.res[q.k] -= n * H.WERT[q.k]; H.nimm(f, q.k, n); out[q.k] = (out[q.k] || 0) + n; } }); return Object.keys(out).length ? out : null; };

  // ---------- Laternen in den Gassen ----------
  H.LAMPE = 300; H.lampeAn = (S, id) => { const v = H.state(S).lampen[id]; return v == null ? true : v > S.time; };
  H.lampeFuell = function (S, id) { const f = H.state(S); f.lampen[id] = S.time + H.LAMPE * (.8 + PW.rand(S) * .5); PW.stat(S, 'lampen'); return true; };
  H.dunkel = S => { const f = H.state(S); return Object.keys(f.lampen).filter(k => f.lampen[k] <= S.time).length; };
  H.nacht = S => { const t = (S.time % PW.DAY) / PW.DAY; return t < .2 || t > .72; };

  // ---------- Handgriffe ----------
  /* Ein Arbeitsschlag an einem Gebäude: liefert, was in die Trage wandert, oder Fortschritt */
  H.HAND = { saege: ['wood', 'haemmern', 'Holz sägen'], farm: ['food', 'pflegen', 'Ernten'], kraeuter: ['herb', 'pflegen', 'Kräuter pflücken'], brunnen: ['water', 'pflegen', 'Wasser schöpfen'], steinbruch: ['stone', 'haemmern', 'Stein brechen'], mine: ['iron', 'haemmern', 'Erz schürfen'], apotheke: ['med', 'pflegen', 'Arznei mischen'], markt: ['coin', 'reden', 'Waren feilbieten'], akademie: ['know', 'reden', 'Bücher ordnen'] };
  H.hand = function (S, b) { const h = H.HAND[b.t], f = H.state(S); if (!h || b.lv < 1) return null; if (b.t === 'apotheke') { if (S.res.herb < 4) return null; S.res.herb -= 4; } const n = H.nimm(f, h[0], 1); if (n) PW.stat(S, 'handgriffe'); return n ? h[0] : null; };
  H.bau = function (S, b, dt) { if (b.st === 'ok' || !(b.rem > 0)) return false; b.rem = Math.max(.05, b.rem - dt * 3 * H.werk(H.state(S).a.werkzeug)); return true; };
  H.PFLEGE = 45; H.kannPflegen = (S, i) => S.pop.t > 0 && S.res.med >= 1 && !(H.state(S).pf[i] > S.time);
  H.pflege = function (S, i) { if (!H.kannPflegen(S, i)) return false; const f = H.state(S); S.res.med -= 1; f.pf[i] = S.time + H.PFLEGE; S.pop.t--; S.pop.rec++; PW.stat(S, 'cured'); PW.stat(S, 'gepflegt'); tat(S, .7); S._curedNow = (S._curedNow || 0) + 1; return true; };

  // ---------- Zeitschritt in der Zuflucht ----------
  H.tick = function (S, dt) {
    const f = H.state(S), h = f.helfer, m = dt / 60; f.next = f.next == null ? S.time + 25 : f.next;
    if (S.time >= f.next) { f.next = S.time + 45 + PW.rand(S) * 50; if (f.bitten.length < Math.min(5, 2 + Math.floor(C().hqLv(S) / 2)) && !S.waves.active) H.bitte(S); }
    for (let i = f.bitten.length - 1; i >= 0; i--) if (f.bitten[i].bis < S.time) { f.bitten.splice(i, 1); S.pop.grief = (S.pop.grief || 0) + .5; }
    if (h.traeger) PW.addRes(S.res, { wood: 5 * h.traeger * m, stone: 3 * h.traeger * m, food: 4 * h.traeger * m }, S._caps);
    if (h.bau) S.city.b.forEach(b => { if (b.st !== 'ok' && b.rem > .1) b.rem = Math.max(.05, b.rem - dt * .3 * h.bau); });
    const acc = (k, r) => { f.acc[k] = (f.acc[k] || 0) + r; if (f.acc[k] >= 1) { f.acc[k] = 0; return true; } return false; };
    if (h.licht && acc('l', h.licht * dt / 20)) { const k = Object.keys(f.lampen).find(k => f.lampen[k] <= S.time); if (k) H.lampeFuell(S, k); }
    if (h.pflege && acc('p', h.pflege * dt / 40) && S.pop.t > 0 && S.res.med >= 1) { S.res.med--; S.pop.t--; S.pop.rec++; PW.stat(S, 'cured'); }
    if (h.bote && acc('b', h.bote * dt / 50)) { const q = f.bitten.find(q => S.res[q.k] >= q.n * H.WERT[q.k]); if (q) { S.res[q.k] -= q.n * H.WERT[q.k]; lohn(S, q, 1); } }
    S._safety = Math.max(-6, -H.dunkel(S) * 1.2);
  };
  /* Körper des Hüters: Wärme, Öl, Gesundheit. ort: {feuer, drin, wild, licht} */
  H.leib = function (S, dt, ort) {
    const f = H.state(S), n = H.nacht(S), mx = H.hpMax(f.a.mantel), k = H.kalt(f.a.mantel);
    if (ort.feuer) { f.warm = Math.min(100, f.warm + dt * 14); f.oel = Math.min(100, f.oel + dt * 9); f.hp = Math.min(mx, f.hp + dt * 5); }
    else if (ort.drin) f.warm = Math.min(100, f.warm + dt * 5); else f.warm = Math.max(0, f.warm - dt * (ort.wild ? .55 : .16) * (n ? 1.5 : .6) * k);
    if (ort.wild) f.oel = Math.max(0, f.oel - dt * H.oelRate(f.a.laterne)); else if (n && !ort.feuer) f.oel = Math.max(0, f.oel - dt * .08);
    if (!ort.wild && f.hp < mx) f.hp = Math.min(mx, f.hp + dt * .8); if (f.warm <= 0) f.hp -= dt * 1.4; if (ort.wild && f.oel <= 0) f.hp -= dt * 1.1; return f.hp > 0;
  };
  /* Zusammenbruch: die halbe Last geht verloren, Erwachen unter der Linde */
  H.falle = function (S) { const f = H.state(S); for (const k in f.last) { f.last[k] = Math.floor(f.last[k] / 2); if (!f.last[k]) delete f.last[k]; } f.hp = H.hpMax(f.a.mantel) * .5; f.warm = 60; f.oel = 50; f.w = null; f._w = null; f.x = 0; f.z = 8; PW.stat(S, 'gefallen'); };

  // ---------- Wildnis ----------
  H.GEB = [
    { id: 'hain', name: 'Flüsterhain', art: 'wald', hq: 1, g: 34, baum: 26, fels: 6, kraut: 9, beere: 7, kiste: 4, seele: 1, nest: 1, foe: ['kriecher'], text: 'Alter Lindenwald vor dem Tor. Holz, Beeren und die ersten Nebelkriecher.' },
    { id: 'hof', name: 'Verlassener Hof', art: 'dorf', hq: 1, g: 38, baum: 14, fels: 5, kraut: 6, beere: 5, kiste: 8, seele: 2, nest: 2, foe: ['kriecher', 'schatten'], text: 'Die Bauern sind fort. In den Scheunen liegt noch Vorrat.' },
    { id: 'bruch', name: 'Kalter Bruch', art: 'fels', hq: 2, g: 40, baum: 8, fels: 22, erz: 8, kraut: 3, kiste: 5, seele: 1, nest: 2, foe: ['kriecher', 'hetzer'], text: 'Aufgegebener Steinbruch mit Erzadern und Hetzern in den Spalten.' },
    { id: 'moor', name: 'Grauwasser', art: 'moor', hq: 3, g: 42, baum: 12, fels: 4, kraut: 20, beere: 4, kiste: 5, seele: 2, nest: 3, foe: ['kriecher', 'schatten', 'hetzer'], text: 'Im Moor wächst das beste Heilkraut. Der Nebel steht hier hüfthoch.' },
    { id: 'kloster', name: 'Sankt Ilse', art: 'ruine', hq: 4, g: 44, baum: 8, fels: 10, kraut: 8, buch: 8, kiste: 8, seele: 3, nest: 3, foe: ['schatten', 'hetzer'], text: 'Ausgebranntes Kloster. Zwischen den Mauern liegen Bücher und Arznei.' },
    { id: 'fluss', name: 'Salzfurt', art: 'dorf', hq: 5, g: 46, baum: 12, fels: 8, kraut: 8, beere: 6, kiste: 14, seele: 3, nest: 4, foe: ['kriecher', 'schatten', 'hetzer'], text: 'Gestrandete Händlerkarren am alten Flussübergang.' },
    { id: 'schacht', name: 'Blindschacht', art: 'fels', hq: 6, g: 46, baum: 4, fels: 20, erz: 20, kiste: 8, seele: 2, nest: 4, foe: ['hetzer', 'schatten'], text: 'Tiefe Erzgruben. Was hier lebt, hat lange kein Licht gesehen.' },
    { id: 'herz', name: 'Das graue Herz', art: 'moor', hq: 7, g: 50, baum: 10, fels: 12, erz: 8, kraut: 14, buch: 6, kiste: 12, seele: 4, nest: 6, foe: ['kriecher', 'schatten', 'hetzer'], text: 'Von hier steigt der Nebel auf.' }
  ];
  H.WESEN = {
    kriecher: { name: 'Nebelkriecher', hp: 20, dmg: 5, v: 3.3, r: .5, s: 1, xp: 1 }, schatten: { name: 'Fahler', hp: 48, dmg: 9, v: 2.0, r: .45, s: 1, xp: 2 }, hetzer: { name: 'Hetzer', hp: 62, dmg: 12, v: 4.6, r: .75, s: 1, xp: 3 },
    koloss: { name: 'Nebelkoloss', hp: 720, dmg: 26, v: 1.7, r: 1.9, s: 1, xp: 40, boss: 1 }
  };
  H.NODE = { baum: ['wood', 5, 'Fällen', 'hieb'], fels: ['stone', 5, 'Abbauen', 'haemmern'], erz: ['iron', 4, 'Schürfen', 'haemmern'], kraut: ['herb', 2, 'Pflücken', 'pflegen'], beere: ['food', 3, 'Sammeln', 'pflegen'], buch: ['know', 2, 'Einpacken', 'beugen'], kiste: [null, 1, 'Durchsuchen', 'beugen'], seele: [null, 1, 'Mitnehmen', 'reden'], nest: [null, 1, 'Ausbrennen', 'zauber'] };
  H.gebWhy = function (S, i) { const g = H.GEB[i]; if (!g) return 'Unbekannt'; if (C().hqLv(S) < g.hq) return 'Ratshaus Stufe ' + g.hq + ' nötig'; if (i && !(H.state(S).geb[H.GEB[i - 1].id] || {}).frei) return H.GEB[i - 1].name + ' zuerst befreien'; if (S.waves.active) return 'Die Zuflucht wird angegriffen'; return null; };
  /* Aufbau eines Gebiets: gleicher Startwert, gleiche Karte */
  H.karte = function (i) {
    const g = H.GEB[i], r = PW.makeRng('geb' + g.id), R = g.g, N = [], id = { n: 0 }, frei = (x, z, d) => !N.some(q => Math.hypot(q.x - x, q.z - z) < d) && Math.hypot(x, z - R + 6) > 7 && Math.abs(x) + Math.abs(z) < R * 1.7;
    const setz = (art, n, d, rand) => { for (let k = 0, t = 0; k < n && t < 400; t++) { const a = r() * 6.283, q = (rand ? .55 + r() * .4 : Math.sqrt(r()) * .92) * R, x = Math.cos(a) * q, z = Math.sin(a) * q; if (!frei(x, z, d)) continue; N.push({ id: ++id.n, art, x, z, ry: r() * 6.283, s: .85 + r() * .4 }); k++; } };
    const bau = []; const haus = { dorf: 4, ruine: 3, fels: 1, moor: 1, wald: 0 }[g.art]; for (let k = 0, t = 0; k < haus && t < 200; t++) { const a = r() * 6.283, q = (.25 + r() * .45) * R, x = Math.cos(a) * q, z = Math.sin(a) * q; if (bau.some(b => Math.hypot(b.x - x, b.z - z) < 14) || Math.hypot(x, z - R + 6) < 13) continue; bau.push({ x, z, ry: 0, s: k }); N.push({ id: 0, art: '-', x, z }); N.push({ id: 0, art: '-', x: x + 2.5, z }); N.push({ id: 0, art: '-', x: x - 2.5, z }); k++; }
    setz('nest', g.nest, 13, true); setz('seele', g.seele, 7); setz('kiste', g.kiste, 5); ['erz', 'fels', 'baum', 'kraut', 'beere', 'buch'].forEach(a => setz(a, g[a] || 0, a === 'baum' || a === 'fels' ? 3 : 2.2)); return { g, R, bau, nodes: N.filter(n => n.id), start: { x: 0, z: R - 5 } };
  };
  H.betrete = function (S, i) {
    if (H.gebWhy(S, i)) return null; const f = H.state(S), k = H.karte(i), z = f.geb[k.g.id] = f.geb[k.g.id] || { weg: {}, n: 0 }, w = { i, k, foes: [], uid: 0, t: 0, held: [], schl: 0, fx: [], beute: {}, stufe: i }; z.n++;
    k.nodes.forEach(n => { n.n = H.NODE[n.art][1]; const v = z.weg[n.id]; if (v) { if (n.art === 'seele' || n.art === 'nest' || v > S.time) n.n = 0; else delete z.weg[n.id]; } if (n.art === 'nest' && n.n) n.hp = n.max = 130 * (1 + i * .5); });
    f.w = i; f._w = w; const P = (S.meta && S.meta.form || []).filter(h => h && S.heroes[h]); (P.length ? P : PW.Heroes.list(S)).slice(0, 3).forEach((h, j) => { const st = PW.Heroes.stats(S, h), fern = /fern|alchemist|heiler/.test(PW.HERO[h].cls); w.held.push({ id: h, x: (j - 1) * 1.6, z: k.start.z + 2, yaw: Math.PI, dmg: 8 + st.atk * .55, fern, heil: /heiler/.test(PW.HERO[h].cls), cd: 0, clip: 'wacht', t: 0 }); });
    k.nodes.filter(n => n.art === 'nest' && n.n).forEach(n => { for (let j = 0; j < 4 + i; j++) H.brut(S, w, n.x, n.z, k.g.foe[j % k.g.foe.length], n); }); for (let j = 0; j < 4 + i * 2; j++) { const a = PW.rand(S) * 6.28, q = PW.rand(S) * k.R * .7; H.brut(S, w, Math.cos(a) * q, Math.sin(a) * q - 6, k.g.foe[j % k.g.foe.length]); }
    f.x = k.start.x; f.z = k.start.z; return w;
  };
  H.brut = function (S, w, x, z, art, nest) { const d = H.WESEN[art], a = PW.rand(S) * 6.28, q = 1 + PW.rand(S) * 3.5, m = 1 + w.stufe * .32; const e = { id: ++w.uid, art, x: x + Math.cos(a) * q, z: z + Math.sin(a) * q, hp: d.hp * m, max: d.hp * m, dmg: d.dmg * (1 + w.stufe * .2), yaw: a, wach: 0, cd: 0, st: 0, an: 0, tot: 0, hx: x, hz: z, nest: nest ? nest.id : 0, ph: PW.rand(S) * 6 }; w.foes.push(e); return e; };
  H.schaden = function (S, w, e, n, x, z) { if (e.tot) return; e.hp -= n; e.st = Math.max(e.st, .12); e.wach = 1; const d = Math.hypot(e.x - x, e.z - z) || 1, k = H.WESEN[e.art].boss ? .05 : .45; e.x += (e.x - x) / d * k; e.z += (e.z - z) / d * k; w.fx.push({ k: 'treffer', x: e.x, z: e.z, n: Math.round(n) }); if (e.hp <= 0) { e.tot = 1.4; w.schl++; PW.stat(S, 'wesen'); w.fx.push({ k: 'tod', x: e.x, z: e.z, boss: H.WESEN[e.art].boss }); if (S.meta) S.meta.buch += H.WESEN[e.art].xp; if (H.WESEN[e.art].boss) sieg(S, w); } };
  function sieg(S, w) { const z = H.state(S).geb[w.k.g.id]; if (z.frei) return; z.frei = 1; w.frei = 1; const r = { briefe: 2, buch: 200 + 80 * w.i, harz: 10 + 3 * w.i, marken: 20, res: { coin: 120 + 60 * w.i } }; w.lohn = S.meta ? PW.Meta.give(S, r) : []; PW.stat(S, 'gebiete'); PW.log(S, '🌿 ' + w.k.g.name + ' ist vom Nebel befreit', 'gut'); }
  /* Schlag des Hüters: Bogen vor der Figur; trifft Wesen und Nester */
  H.schlag = function (S, w, p, faktor) { const f = H.state(S), n = H.hieb(f.a.klinge) * (faktor || 1); let t = 0; w.foes.forEach(e => { if (e.tot) return; const d = D2(e, p), r = 2.3 + H.WESEN[e.art].r; if (d > r) return; let a = Math.atan2(e.x - p.x, e.z - p.z) - p.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 1.15 || d < 1) { H.schaden(S, w, e, n, p.x, p.z); t++; } }); w.k.nodes.forEach(q => { if (q.art === 'nest' && q.n && D2(q, p) < 3.4) { nestHieb(S, w, q, n); t++; } }); return t; };
  function nestHieb(S, w, q, n) { q.hp -= n; w.fx.push({ k: 'treffer', x: q.x, z: q.z, n: Math.round(n) }); const l = Math.floor(q.hp / q.max * 4); if (l < (q.l == null ? 4 : q.l)) { q.l = l; const m = 3 + Math.min(6, w.i); for (let i = 0; i < m; i++) H.brut(S, w, q.x, q.z, w.k.g.foe[i % w.k.g.foe.length], q).wach = 1; } if (q.hp <= 0 && q.n) { q.n = 0; H.state(S).geb[w.k.g.id].weg[q.id] = 1; PW.stat(S, 'nester'); w.fx.push({ k: 'nest', x: q.x, z: q.z }); if (!w.k.nodes.some(x => x.art === 'nest' && x.n) && !H.state(S).geb[w.k.g.id].frei) { const b = H.brut(S, w, q.x, q.z, 'koloss'); b.wach = 1; w.boss = b.id; w.fx.push({ k: 'boss', x: q.x, z: q.z }); } } }
  /* Lichtstoß der Handlaterne */
  H.licht = function (S, w, p) { const f = H.state(S); if (f.oel < 18 || (w.lcd || 0) > 0) return false; f.oel -= 18; w.lcd = 7; const R = H.lichtR(f.a.laterne) + 2.5; w.foes.forEach(e => { if (!e.tot && D2(e, p) < R) { H.schaden(S, w, e, H.hieb(f.a.klinge) * 1.3 + 8 * f.a.laterne, p.x, p.z); e.st = H.WESEN[e.art].boss ? .5 : 2.2; } }); w.fx.push({ k: 'licht', x: p.x, z: p.z, r: R }); return true; };
  /* Sammeln: ein Arbeitsschlag an einem Fundort. Liefert Beschreibung für die Anzeige */
  H.ernte = function (S, w, n) {
    if (!n.n) return null; const f = H.state(S), d = H.NODE[n.art], z = f.geb[w.k.g.id]; if (n.art === 'nest') return null;
    if (d[0]) { const v = H.nimm(f, d[0], 1); if (!v) return { voll: 1 }; n.n--; if (!n.n) z.weg[n.id] = S.time + 600; PW.stat(S, 'gesammelt'); return { k: d[0], n: v }; }
    n.n = 0; if (n.art === 'seele') { z.weg[n.id] = 1; const p = S.pop; if (PW.rand(S) < .3) p.r++; else p.h++; PW.stat(S, 'gerettet'); tat(S, 3, 'Einen Verirrten heimgebracht'); if (S.meta) S.meta.buch += 40; return { seele: 1 }; }
    z.weg[n.id] = S.time + 900; const l = ['coin', 'cloth', 'med', 'iron', 'food', 'know'], out = {}; for (let i = 0; i < 2 + Math.floor(w.i / 2); i++) { const k = l[PW.randInt(S, l.length)], v = H.nimm(f, k, 1 + PW.randInt(S, 3)); if (v) out[k] = (out[k] || 0) + v; } if (S.meta && PW.rand(S) < .35) { const h = 1 + PW.randInt(S, 3); S.meta.harz += h; out.harz = h; } PW.stat(S, 'kisten'); return { kiste: out };
  };
  /* Dunkler Weg: einem Verirrten die Habe nehmen */
  H.raube = function (S, w, n) { if (n.art !== 'seele' || !n.n) return null; const f = H.state(S); n.n = 0; f.geb[w.k.g.id].weg[n.id] = 1; const c = 45 + 25 * w.i; PW.addRes(S.res, { coin: c, cloth: 6 }, S._caps); tat(S, -7, 'Einen Verirrten ausgeraubt und zurückgelassen'); return c; };
  /* Bewegung der Wesen und Begleiter. p = Hüter; frei(e, r) schiebt aus Hindernissen */
  H.schritt = function (S, dt, p, frei) {
    const f = H.state(S), w = f._w; if (!w) return; w.t += dt; w.lcd = Math.max(0, (w.lcd || 0) - dt); const L = f.oel > 0 ? H.lichtR(f.a.laterne) : 0, nacht = H.nacht(S) ? 1.15 : 1; w.fx.length > 60 && w.fx.splice(0, w.fx.length - 60);
    for (const e of w.foes) {
      const d = H.WESEN[e.art]; if (e.tot) { e.tot -= dt; continue; } e.cd -= dt; e.an = Math.max(0, e.an - dt); if (e.st > 0) { e.st -= dt; e.geht = 0; continue; } const dp = D2(e, p); if (!e.wach && dp < 12.5) { e.wach = 1; w.foes.forEach(o => { if (D2(o, e) < 5) o.wach = 1; }); } if (e.wach && dp > 30 && !d.boss) e.wach = 0;
      let z = p, dz = dp; if (e.wach) for (const h of w.held) { const q = D2(h, e); if (q < dz - 2 && !h.um) { z = h; dz = q; } } if (!e.wach) { const t = w.t * .3 + e.ph; z = { x: e.hx + Math.cos(t) * 3, z: e.hz + Math.sin(t * 1.3) * 3 }; dz = D2(z, e); }
      const re = d.r + .75; e.geht = 0; if (e.wach && dz < re) { if (e.cd <= 0 && !(e.hol > 0)) { e.hol = d.boss ? .75 : .32; e.an = d.boss ? 1.2 : .7; } } else if (dz > .3) { let v = d.v * nacht * (e.wach ? 1 : .35) * (dp < L && !d.boss ? .55 : dp < L ? .8 : 1); e.x += (z.x - e.x) / dz * v * dt; e.z += (z.z - e.z) / dz * v * dt; e.geht = v; }
      if (e.hol > 0) { e.hol -= dt; if (e.hol <= 0) { e.cd = d.boss ? 1.9 : 1.05; if (d.boss) { w.fx.push({ k: 'stampf', x: e.x, z: e.z, r: 3.9 }); if (dp < 3.9) treffe(S, w, p, e.dmg); w.held.forEach(h => { if (D2(h, e) < 3.9) { h.um = 5; } }); } else if (z === p && dp < re + .5) treffe(S, w, p, e.dmg); else if (z.dmg) { z.lp = (z.lp == null ? 5 : z.lp) - 1; if (z.lp <= 0) { z.um = 8; z.lp = 5; } } } }
      const y = Math.atan2(z.x - e.x, z.z - e.z); let a = y - e.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); e.yaw += a * Math.min(1, dt * 7);
      for (const o of w.foes) if (o !== e && !o.tot) { const x = e.x - o.x, q = e.z - o.z, m = d.r + H.WESEN[o.art].r, l2 = x * x + q * q; if (l2 < m * m && l2 > 1e-4) { const l = Math.sqrt(l2), s = (m - l) * .3; e.x += x / l * s; e.z += q / l * s; } } if (frei) frei(e, d.r);
    }
    w.foes = w.foes.filter(e => !(e.tot < 0 && e.hp <= 0));
    w.held.forEach((h, j) => { h.t += dt; h.cd -= dt; if (h.um > 0) { h.um -= dt; h.clip = 'fallen'; h.t = Math.min(h.t, 1.1); if (h.um <= 0) { h.um = 0; h.t = 0; } return; } let b = null, bd = h.fern ? 11 : 8; for (const e of w.foes) if (!e.tot && e.wach) { const q = D2(e, h); if (q < bd && D2(e, p) < 14) { bd = q; b = e; } } if (h.schl > 0) { h.schl -= dt; if (h.schl <= 0 && h.ziel && !h.ziel.tot) { H.schaden(S, w, h.ziel, h.dmg, h.x, h.z); if (h.fern) w.fx.push({ k: 'pfeil', x: h.x, z: h.z, tx: h.ziel.x, tz: h.ziel.z }); } }
      const reich = b ? (h.fern ? 9 : 1.4 + H.WESEN[b.art].r) : 0; let z = null; if (b && bd > reich) z = b; else if (!b) { const a = p.yaw + Math.PI + (j - 1) * .8; z = { x: p.x + Math.sin(a) * 2.6, z: p.z + Math.cos(a) * 2.6 }; } if (b && bd <= reich) { h.yaw = Math.atan2(b.x - h.x, b.z - h.z); if (h.cd <= 0) { h.cd = 1.5; h.clip = h.fern ? (h.heil ? 'zauber' : 'schuss') : 'hieb'; h.t = 0; h.schl = .42; h.ziel = b; if (h.heil) f.hp = Math.min(H.hpMax(f.a.mantel), f.hp + 3); } else if (h.t > .95) { if (h.clip !== 'wacht') h.t = 0; h.clip = 'wacht'; } return; }
      const q = z ? D2(z, h) : 0; if (z && q > (b ? .1 : .8)) { const v = Math.min(q * 1.8, q > 6 ? 6.4 : 5); h.x += (z.x - h.x) / q * v * dt; h.z += (z.z - h.z) / q * v * dt; h.yaw = Math.atan2(z.x - h.x, z.z - h.z); const c = v > 2.6 ? 'laufenW' : 'gehenW'; if (h.clip !== c) { h.clip = c; h.t = 0; } if (q > 26) { h.x = p.x; h.z = p.z + 1; } } else { if (h.clip !== 'wacht') h.t = 0; h.clip = 'wacht'; } if (frei) frei(h, .4); });
  };
  function treffe(S, w, p, n) { const f = H.state(S); if (p.roll > 0) return; f.hp -= n; w.fx.push({ k: 'aua', x: p.x, z: p.z, n: Math.round(n) }); }
  H.verlasse = function (S) { const f = H.state(S), w = f._w; f._w = null; f.w = null; f.x = 0; f.z = 46; if (w) PW.stat(S, 'streifzuege'); return w; };
  if (typeof module !== 'undefined' && module.exports) module.exports = PW;
})(typeof window !== 'undefined' ? window : globalThis);
