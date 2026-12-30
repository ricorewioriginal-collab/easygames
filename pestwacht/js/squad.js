/* Pestwacht · Heldentrupp: kleine Echtzeitkämpfe mit vier Helden (Aschepfad, Glockenturm, Tagesunhold, Wettstreit). Ohne DOM, wiederholbar durch Startwert.
 * Vorne zwei, hinten zwei. Fähigkeiten laden durch Angriffe und Treffer. Die Wachlaterne steht hinter dem Trupp und kennt drei Lichtkünste. */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {};
  const Q = PW.Squad = {};

  // ---------- Regionen des Aschepfads: 8 × 12 Etappen ----------
  Q.PER = 12;
  Q.REGIONS = [
    { name: 'Lindenhain', terr: 'ebene', foes: ['ratte', 'gaenger'], boss: 'bestie', text: 'Vor den Toren fallen graue Flocken. Die Wege um die Zuflucht müssen wieder frei werden.' },
    { name: 'Flüsterwald', terr: 'wald', foes: ['ratte', 'schleicher', 'kraehe'], boss: 'schwarmfuerst', text: 'Zwischen den Stämmen wispern Stimmen. Wer ihnen antwortet, kommt nicht zurück.' },
    { name: 'Moor der Lichter', terr: 'sumpf', foes: ['gaenger', 'nebelwirker', 'ratte'], boss: 'faeulnismutter', text: 'Irrlichter tanzen über schwarzem Wasser. Eines davon gehört zu uns.' },
    { name: 'Kaltbrunn', terr: 'ruinen', foes: ['bandit', 'aschling', 'schleicher'], boss: 'hauptmann', text: 'Veits alte Stadt. Das Tor, das er nicht halten konnte, steht noch offen.' },
    { name: 'Sieben Zinnen', terr: 'gebirge', foes: ['bandit', 'bestie', 'kraehe'], boss: 'hauptmann', text: 'Auf den Pässen wachen Verlorene, die ihren Eid vergessen haben.' },
    { name: 'Glasfrost', terr: 'frost', foes: ['aschling', 'nebelwirker', 'kraehe'], boss: 'bestie', text: 'Der Nebel gefriert zu Splittern. Nur die Laterne hält die Finger warm.' },
    { name: 'Aschefeld', terr: 'asche', foes: ['aschling', 'gaenger', 'nebelwirker', 'bestie'], boss: 'faeulnismutter', text: 'Hier begann das Grau. Der Boden atmet.' },
    { name: 'Erloschene Esse', terr: 'glut', foes: ['aschling', 'schleicher', 'nebelwirker', 'bestie'], boss: 'schwarmfuerst', text: 'Tief unter der Asche glimmt eine zweite Linde. Jemand muss sie wecken.' }
  ];
  Q.STAGES = Q.REGIONS.length * Q.PER;
  // Gegner: rolle v = Nahkampf, f = Fernkampf; Werte im Verhältnis zur Etappenstärke
  Q.FOES = {
    ratte: { name: 'Aschkriecher', foe: 'ratte', size: 1.35, hp: 0.62, atk: 0.75, def: 5, r: 'v', cd: 0.9, spd: 3.4, oath: 'dorn' }, gaenger: { name: 'Graugänger', look: 'gaenger', size: 1.15, hp: 1.05, atk: 0.9, def: 8, r: 'v', cd: 1.4, spd: 1.8, oath: 'flut' },
    kraehe: { name: 'Nebelschwinge', foe: 'kraehe', size: 1.7, hp: 0.6, atk: 1.0, def: 4, r: 'f', cd: 1.2, spd: 3, oath: 'glut' }, bandit: { name: 'Plünderer', look: 'raeuber', size: 1.2, hp: 1.15, atk: 1.05, def: 12, r: 'v', cd: 1.3, spd: 2.4, oath: 'glut' },
    schleicher: { name: 'Schleicher', look: 'schleicher', size: 1.1, hp: 0.75, atk: 1.35, def: 6, r: 'v', cd: 1.0, spd: 3.6, dive: 1, oath: 'dorn' }, nebelwirker: { name: 'Nebelwirker', look: 'nebelwirker', size: 1.15, hp: 0.8, atk: 1.15, def: 6, r: 'f', cd: 1.7, spd: 1.8, heals: 1, oath: 'flut' },
    aschling: { name: 'Aschling', look: 'aschling', size: 1.25, hp: 1.35, atk: 1.0, def: 16, r: 'v', cd: 1.5, spd: 2, oath: 'glut' }, bestie: { name: 'Hornbestie', foe: 'bestie', size: 1.15, hp: 2.1, atk: 1.4, def: 14, r: 'v', cd: 1.9, spd: 1.9, oath: 'dorn' },
    schwarmfuerst: { name: 'Nebelkoloss', foe: 'schwarmfuerst', size: 0.95, hp: 6, atk: 1.8, def: 14, r: 'v', cd: 1.7, spd: 1.2, boss: 1, oath: 'dorn' }, faeulnismutter: { name: 'Moormutter', foe: 'faeulnismutter', size: 0.95, hp: 6.5, atk: 1.6, def: 12, r: 'f', cd: 1.9, spd: 1, boss: 1, oath: 'flut' },
    hauptmann: { name: 'Eidbrecher', foe: 'hauptmann', size: 0.95, hp: 6, atk: 2, def: 17, r: 'v', cd: 1.8, spd: 1.6, boss: 1, oath: 'glut' }
  };
  Q.ARTS = {
    lohe: { name: 'Lohe', icon: '🔥', lv: 1, cd: 16, desc: 'Flammen treffen alle Gegner.' }, balsam: { name: 'Balsam', icon: '💚', lv: 3, cd: 20, desc: 'Heilt alle Helden.' }, bann: { name: 'Bannlicht', icon: '✨', lv: 6, cd: 22, desc: 'Betäubt alle Gegner für 3 Sekunden.' }
  };
  Q.MODS = [
    { id: 'zaeh', name: 'Zähe Brut', desc: 'Gegner haben 25 % mehr Leben.', f: b => b.u.forEach(u => { if (u.s) { u.hp *= 1.25; u.max = u.hp; } }) }, { id: 'eile', name: 'Hast', desc: 'Alle greifen 25 % schneller an.', f: b => { b.haste = 1.25; } },
    { id: 'nebel', name: 'Dichter Nebel', desc: 'Heilung wirkt nur halb.', f: b => { b.healK = 0.5; } }, { id: 'glocke', name: 'Klare Glocke', desc: 'Helden beginnen mit halb geladener Fähigkeit.', f: b => b.u.forEach(u => { if (!u.s) u.en = 50; }) },
    { id: 'dunkel', name: 'Finsternis', desc: 'Lichtkünste laden doppelt so lange.', f: b => { b.lampK = 0.5; } }, { id: 'duenn', name: 'Dünne Luft', desc: 'Rüstung zählt nur halb.', f: b => { b.defK = 0.5; } }
  ];

  const POS = [[-2.0, -1.15], [-2.0, 1.15], [-4.0, -1.5], [-4.0, 1.5]], FPOS = [[2.2, -1.1], [2.2, 1.1], [3.5, 0], [4.2, -1.7], [4.2, 1.7], [5.2, -0.5]];
  Q.heroUnit = function (S, id, slot) {
    const st = PW.Heroes.stats(S, id), d = PW.HERO[id], k = S.meta ? Q.lampBonus(S.meta.lamp.lv) : 1;
    return mk({ s: 0, id, name: d.name.split(' ')[0], look: 'h_' + id, size: 1.3, hp: st.hp * 2.2 * k, atk: st.atk * k, def: st.def * 1.2, r: st.ranged || d.cls === 'heiler' ? 'f' : 'v', cd: d.cls === 'fern' ? 1.0 : 1.25, spd: 2.8, oath: d.oath, skill: d.skill.id, x: POS[slot][0] - 5, z: POS[slot][1], hx: POS[slot][0], hz: POS[slot][1], lv: S.heroes[id].lv });
  };
  Q.lampBonus = lv => 1 + 0.03 * (lv - 1);
  function mk(o) { return Object.assign({ en: 0, act: 'walk', at: 0, t: 0.4, dt: 0, hurt: 0, buf: {}, dmg: 0, healed: 0 }, o, { max: o.hp }); }
  function foe(type, pw, slot, wave, over) {
    const F = Q.FOES[type], p = FPOS[slot % FPOS.length];
    return mk(Object.assign({ s: 1, id: type, name: F.name, look: F.look, foe: F.foe, size: F.size, hp: 235 * pw * F.hp, atk: 14.5 * pw * F.atk, def: F.def * Math.pow(pw, 0.4), r: F.r, cd: F.cd, spd: F.spd, oath: F.oath, heals: F.heals, dive: F.dive, boss: F.boss, x: p[0] + 7, z: p[1], hx: p[0], hz: p[1], wave }, over || {}));
  }
  // Stärke einer Etappe: wächst stetig, Bosse etwas darüber
  Q.stagePower = i => 0.6 * Math.pow(1.034, i) + i * 0.022;
  Q.stage = function (i) { const r = Math.floor(i / Q.PER), n = i % Q.PER, R = Q.REGIONS[r]; return { i, r, n, name: R.name + ' ' + (n + 1), region: R, boss: n === Q.PER - 1 ? R.boss : n === 5 ? 'bestie' : null, need: Math.round(80 * Math.pow(1.042, i)) * 10, key: r + '-' + n }; };
  Q.foesOf = function (i) { const s = Q.stage(i), r = PW.makeRng('pfad' + i), F = s.region.foes, waves = [], nW = s.boss ? 2 : 2 + (s.n > 6 ? 1 : 0); for (let w = 0; w < nW; w++) { const last = w === nW - 1, list = [], n = Math.min(6, 3 + Math.floor(s.n / 5) + (s.r > 3 ? 1 : 0) + (w ? 1 : 0)); if (last && s.boss) { list.push(s.boss); for (let k = 0; k < 2 + (s.r > 2 ? 1 : 0); k++) list.push(F[Math.floor(r() * F.length)]); } else for (let k = 0; k < n; k++) list.push(F[Math.floor(r() * F.length)]); waves.push(list); } return waves; };

  Q.power = function (S, form) { let p = 0; (form || []).forEach(id => { if (!id || !S.heroes[id]) return; const s = PW.Heroes.stats(S, id); p += s.hp * 0.32 + s.atk * 7 + s.def * 5; }); return Math.round(p * (S.meta ? Q.lampBonus(S.meta.lamp.lv) : 1)); };
  Q.autoForm = function (S) { const own = PW.Heroes.list(S).sort((a, b) => Q.power(S, [b]) - Q.power(S, [a])), f = [null, null, null, null], back = id => /fern|alchemist|heiler/.test(PW.HERO[id].cls); own.forEach(id => { const o = back(id) ? [2, 3] : [0, 1], k = o.find(i => !f[i]); if (k != null) f[k] = id; }); own.forEach(id => { if (f.indexOf(id) < 0) { const k = f.findIndex(x => !x); if (k >= 0) f[k] = id; } }); return f; };

  // ---------- Kampf ----------
  Q.make = function (S, o) {
    const b = { kind: o.kind, terr: o.terr, seed: String(o.seed || 1), r: PW.makeRng('kampf' + o.seed), t: 0, limit: o.limit || 90, u: [], shots: [], fx: [], num: [], wave: 0, waves: o.waves || [], pw: o.pw, auto: o.auto !== false, done: null, dead: 0, haste: 1, healK: 1, lampK: 1, defK: 1, dmg: 0, endless: !!o.endless,
      lamp: { lv: S.meta ? S.meta.lamp.lv : 1, cd: {} }, flash: 0, over: o.over, mod: o.mod || null };
    Object.keys(Q.ARTS).forEach(k => { b.lamp.cd[k] = Q.ARTS[k].cd * 0.4; });
    (o.form || []).forEach((id, i) => { if (id && S.heroes[id]) b.u.push(Q.heroUnit(S, id, i)); });
    if (o.foes) o.foes.forEach(f => b.u.push(mk(f))); else spawn(b);
    if (o.mod) { const M = Q.MODS.find(m => m.id === o.mod); if (M) M.f(b); b.modF = M; }
    return b;
  };
  function spawn(b) { b.waves[b.wave].forEach((t, k) => { const boss = Q.FOES[t].boss; b.u.push(foe(t, b.pw, boss ? 2 : k + (b.waves[b.wave].some(x => Q.FOES[x].boss) && k < 3 ? 0 : 0), b.wave, b.over)); }); if (b.modF && b.modF.id === 'zaeh') b.u.forEach(u => { if (u.s && u.wave === b.wave && b.wave) { u.hp *= 1.25; u.max = u.hp; } }); }
  const live = (b, s) => b.u.filter(u => u.s === s && u.hp > 0);
  const num = (b, u, v, c) => { if (b.num.length < 40) b.num.push({ x: u.x, y: 1.3 * u.size, z: u.z, v, c }); };
  Q.adv = (a, d) => (PW.OATHS[a] && PW.OATHS[a].beats === d ? 1.3 : PW.OATHS[d] && PW.OATHS[d].beats === a ? 0.8 : 1);
  function hurt(b, a, d, raw, o) {
    if (d.hp <= 0) return; o = o || {}; const k = a ? Q.adv(a.oath, d.oath) : 1; let v = raw * k * (o.pierce ? 1 : 60 / (60 + d.def * b.defK)) * (0.92 + b.r() * 0.16); const crit = a && !o.noCrit && b.r() < 0.12; if (crit) v *= 1.7;
    if (d.buf.schild > 0) v *= 0.5; if (d.buf.taunt > 0) v *= 0.4; v = Math.max(1, v); d.hp -= v; d.hurt = 0.18; d.en = Math.min(100, d.en + 100 * Math.min(0.12, v / d.max)); if (a) { a.dmg += v; if (!a.s) b.dmg += v; } num(b, d, Math.round(v), crit ? 'krit' : k > 1 ? 'stark' : d.s ? '' : 'weh');
    b.fx.push({ k: 'hit', x: d.x, z: d.z, c: o.c, n: crit ? 9 : 4, sfx: 'treffer' }); if (d.hp <= 0) { d.hp = 0; d.dt = 0; b.fx.push({ k: 'die', x: d.x, z: d.z, sfx: 'tod' }); if (!d.s) b.dead++; }
  }
  function heal(b, a, d, v) { if (d.hp <= 0) return; v = Math.min(d.max - d.hp, v * b.healK); if (v < 1) return; d.hp += v; if (a) a.healed += v; num(b, d, '+' + Math.round(v), 'heil'); b.fx.push({ k: 'heal', x: d.x, z: d.z }); }
  function target(b, u) {
    const E = live(b, 1 - u.s); if (!E.length) return null; const tn = E.find(e => e.buf.taunt > 0); if (tn) return tn;
    const score = e => Math.hypot(e.x - u.x, e.z - u.z) + (u.dive ? (e.r === 'f' ? -9 : 0) : 0); return E.sort((x, y) => score(x) - score(y))[0];
  }
  const shot = (b, a, d, col, f, big) => b.shots.push({ x0: a.x, z0: a.z, x1: d.x, z1: d.z, t: 0, T: Math.max(0.16, Math.hypot(a.x - d.x, a.z - d.z) / 15), col, f, big, arc: big ? 1.6 : 0.35 });
  const COL = { glut: '#ffb060', dorn: '#a8f0a0', flut: '#90dcff' };
  Q.ready = u => !u.s && u.hp > 0 && u.en >= 100;
  Q.cast = function (b, u) {
    if (b.done || u.hp <= 0 || u.en < 100 || u.buf.stun > 0) return false; const E = live(b, 1 - u.s), A = live(b, u.s), c = COL[u.oath]; if (!E.length) return false; const strong = E.slice().sort((x, y) => y.hp - x.hp)[0];
    u.en = 0; u.act = 'cast'; u.at = 0; u.t = Math.max(u.t, 0.8); b.fx.push({ k: 'hit', x: u.x, z: u.z, c, n: 14, sfx: 'skill' }); b.said = { t: b.t, id: u.id, s: u.s };
    switch (u.skill) {
      case 'segen': A.forEach(a => heal(b, u, a, a.max * 0.2 + u.atk * 3)); break; case 'dunst': A.forEach(a => { a.buf.regen = 6; a.buf.regV = a.max * 0.035 + u.atk * 0.6; }); break;
      case 'schildwall': A.forEach(a => { a.buf.schild = 6; }); break; case 'bollwerk': u.buf.taunt = 6; heal(b, u, u, u.max * 0.15); break; case 'flanke': A.forEach(a => { a.buf.wut = 7; }); break;
      case 'pfeilhagel': E.forEach(e => shot(b, u, e, c, () => hurt(b, u, e, u.atk * 2.6, { c }), 1)); break; case 'kalkbombe': E.forEach(e => shot(b, u, e, c, () => hurt(b, u, e, u.atk * 2.4 * (e.boss ? 1.3 : 1), { c }), 1)); break;
      case 'hinterhalt': E.sort((x, y) => x.x - y.x).slice(0, 3).forEach(e => { e.buf.stun = 2.5; hurt(b, u, e, u.atk * 2.2, { c }); }); break; case 'rammstoss': shot(b, u, strong, c, () => { hurt(b, u, strong, u.atk * 5.5, { c }); strong.buf.stun = 1.5; b.fx.push({ k: 'burst', x: strong.x, z: strong.z, c }); }, 1); break;
      case 'durchschlag': shot(b, u, strong, c, () => hurt(b, u, strong, u.atk * 6, { pierce: 1, c }), 1); break; case 'feuerphiole': E.forEach(e => shot(b, u, e, c, () => { e.buf.brand = 5; e.buf.brV = u.atk * 0.75; hurt(b, u, e, u.atk, { c }); }, 1)); break;
      case 'sturm': { const l = E.filter(e => e.r === 'f'); (l.length ? l : [strong]).slice(0, 3).forEach(e => { hurt(b, u, e, u.atk * 3.6, { c }); b.fx.push({ k: 'burst', x: e.x, z: e.z, c }); }); break; }
      default: hurt(b, u, strong, u.atk * 4, { c });
    } return true;
  };
  Q.artReady = (b, k) => !b.done && b.lamp.lv >= Q.ARTS[k].lv && b.lamp.cd[k] <= 0;
  Q.art = function (b, k) {
    if (!Q.artReady(b, k)) return false; b.lamp.cd[k] = Q.ARTS[k].cd; b.flash = 1; const p = 14 + 9 * b.lamp.lv, E = live(b, 1);
    if (k === 'lohe') E.forEach(e => { b.fx.push({ k: 'burst', x: e.x, z: e.z, c: '#ffb060' }); hurt(b, null, e, p * 2.6, { c: '#ffb060' }); }); if (k === 'balsam') live(b, 0).forEach(a => heal(b, null, a, p * 3.2 + a.max * 0.1)); if (k === 'bann') E.forEach(e => { e.buf.stun = 3; b.fx.push({ k: 'burst', x: e.x, z: e.z, c: '#fff0c0' }); });
    return true;
  };
  Q.step = function (b, dt) {
    b.flash = Math.max(0, b.flash - dt * 2); b.u.forEach(u => { if (u.hp <= 0) u.dt += dt; u.hurt = Math.max(0, u.hurt - dt); }); if (b.done) return; b.t += dt;
    Object.keys(b.lamp.cd).forEach(k => { b.lamp.cd[k] = Math.max(0, b.lamp.cd[k] - dt * b.lampK); });
    for (const u of b.u) {
      if (u.hp <= 0) continue; const B = u.buf;
      if (B.regen > 0) { u._r = (u._r || 0) + dt; if (u._r >= 1) { u._r = 0; heal(b, null, u, B.regV); } } if (B.brand > 0) { u._b = (u._b || 0) + dt; if (u._b >= 1) { u._b = 0; hurt(b, null, u, B.brV, { c: '#ff9a4a', noCrit: 1 }); if (u.hp <= 0) continue; } }
      ['regen', 'brand', 'schild', 'taunt', 'wut', 'stun'].forEach(k => { if (B[k] > 0) B[k] -= dt; }); if (B.stun > 0) { u.act = 'idle'; continue; }
      u.en = Math.min(100, u.en + dt * 3.2); if (u.act === 'hit' || u.act === 'cast') { u.at += dt * (u.act === 'hit' ? 1.9 : 1.4); if (u.at >= 1) u.act = 'idle'; }
      const tg = target(b, u);
      if (!tg) { const dx = u.hx - u.x, dz = u.hz - u.z, d = Math.hypot(dx, dz); if (d > 0.08) { const s = Math.min(d, u.spd * dt); u.x += dx / d * s; u.z += dz / d * s; u.act = 'walk'; } else if (u.act === 'walk') u.act = 'idle'; continue; }
      const reach = u.r === 'f' ? 9 : 0.95 + 0.35 * (u.size + tg.size) * (tg.boss || u.boss ? 1.5 : 0.7), dx = tg.x - u.x, dz = tg.z - u.z, d = Math.hypot(dx, dz), home = u.r === 'f' ? Math.hypot(u.hx - u.x, u.hz - u.z) : 0;
      if (home > 0.15) { const hx = u.hx - u.x, hz = u.hz - u.z, s = Math.min(home, u.spd * dt); u.x += hx / home * s; u.z += hz / home * s; if (u.act !== 'hit' && u.act !== 'cast') u.act = 'walk'; continue; }
      if (d > reach) { const s = Math.min(d - reach, u.spd * dt * 1.15); let sx = 0, sz = 0; b.u.forEach(o => { if (o !== u && o.hp > 0 && o.s === u.s) { const ex = u.x - o.x, ez = u.z - o.z, e = Math.hypot(ex, ez); if (e < 0.9 && e > 0.01) { sx += ex / e * 0.5; sz += ez / e * 0.5; } } }); u.x += (dx / d + sx) * s; u.z = PW.clamp(u.z + (dz / d + sz) * s, -2.7, 2.7); if (u.act !== 'hit' && u.act !== 'cast') u.act = 'walk'; continue; }
      if (u.act === 'walk') u.act = 'idle'; if ((u.s || b.auto) && u.en >= 100) { if (u.s) { if (u.skill) Q.cast(b, u); else { u.en = 0; u.act = 'cast'; u.at = 0; u.t = 0.9; live(b, 0).forEach(e => { if (u.boss || e === tg) shot(b, u, e, '#c8b0ff', () => hurt(b, u, e, u.atk * (u.boss ? 1.5 : 1.8), { c: '#c8b0ff' }), 1); }); } } else if (!/segen|dunst/.test(u.skill) || live(b, 0).some(a => a.hp < a.max * 0.75)) Q.cast(b, u); }
      u.t -= dt * b.haste; if (u.t <= 0 && u.act !== 'cast') {
        u.t = u.cd; u.act = 'hit'; u.at = 0; u.en = Math.min(100, u.en + 11); const pw = u.atk * (B.wut > 0 ? 1.5 : 1);
        if (u.heals || PW.HERO[u.id] && PW.HERO[u.id].cls === 'heiler') { const w = live(b, u.s).filter(a => a.hp < a.max * 0.9).sort((x, y) => x.hp / x.max - y.hp / y.max)[0]; if (w) { shot(b, u, w, '#a8f0c0', () => heal(b, u, w, pw * (u.s ? 0.8 : 2.4))); continue; } }
        if (u.r === 'f') shot(b, u, tg, u.s ? '#c8b0ff' : COL[u.oath], () => hurt(b, u, tg, pw)); else hurt(b, u, tg, pw);
      }
    }
    b.shots = b.shots.filter(p => { p.t += dt; if (p.t < p.T) return true; p.f(); return false; });
    if (b.fx.length > 60) b.fx.splice(0, b.fx.length - 60);
    if (!live(b, 0).length) b.done = { win: false }; else if (!live(b, 1).length) { if (b.wave + 1 < b.waves.length) { if ((b.gap = (b.gap || 0) + dt) > 0.7) { b.gap = 0; b.wave++; spawn(b); live(b, 0).forEach(a => heal(b, null, a, a.max * 0.08)); } } else b.done = { win: true }; }
    if (!b.done && b.t >= b.limit) b.done = { win: false, time: 1 };
    if (b.done) b.done.stars = b.done.win ? 1 + (b.dead === 0 ? 1 : 0) + (b.t <= b.limit * 0.5 ? 1 : 0) : 0;
  };
  Q.run = function (b, max) { let g = 0; while (!b.done && g++ < (max || 4000)) { Q.step(b, 0.05); b.fx.length = 0; b.num.length = 0; } return b.done; };

  if (typeof module !== 'undefined' && module.exports) module.exports = PW;
})(typeof window !== 'undefined' ? window : globalThis);
