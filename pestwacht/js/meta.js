/* Pestwacht · Fortschritt der Helden und Dauerziele: Aschepfad, Ruhelohn, Wachlaterne, Taverne, Glockenturm, Tagesunhold, Wettstreit,
 * Bund, Wochenereignis, Anmeldekalender, Tageswerk, Wachbuch und überwucherte Viertel. Ohne DOM. Alles wird erspielt, es gibt keinen Kauf mit echtem Geld.
 * Mitspieler im Wettstreit und im Bund sind Computergegner bzw. Computerverbündete. */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {};
  const M = PW.Meta = {}, Q = () => PW.Squad;
  M.now = () => Date.now();
  M.day = t => { const d = new Date(t || M.now()); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); };
  M.week = t => Math.floor((M.day(t) + 3) / 7);
  M.INFO = { briefe: { name: 'Werbebriefe', icon: '✉️' }, buch: { name: 'Erfahrungsbücher', icon: '📘' }, harz: { name: 'Lindenharz', icon: '🍯' }, marken: { name: 'Wachtmarken', icon: '🎖️' }, siegel: { name: 'Heldensiegel', icon: '🔖' } };
  const KEYS = ['briefe', 'buch', 'harz', 'marken'];

  M.make = () => ({ path: 0, stars: {}, form: [null, null, null, null], lamp: { lv: 1 }, briefe: 3, buch: 200, harz: 10, marken: 0, seals: {}, idleAt: M.now(), tavern: { pity: 0, n: 0, freeDay: 0 }, tower: { f: 0 }, boss: { day: 0, tries: 0, best: 0, got: 0 }, ladder: { rank: 60, day: 0, tries: 0, claim: 0, best: 60 },
    bund: null, event: null, login: { n: 0, day: 0 }, daily: { day: 0, base: {}, got: [] }, book: { ch: 0, got: [] }, shop: { day: 0, got: {} }, quick: { day: 0, n: 0 }, squadWins: 0 });
  M.state = function (S) {
    if (!S.meta) S.meta = M.make(); const m = S.meta, d = M.make(); Object.keys(d).forEach(k => { if (m[k] === undefined) m[k] = d[k]; });
    const heroes = PW.Heroes.list(S); m.form = m.form.map(h => (h && S.heroes[h] ? h : null)); if (!m.form.some(Boolean) && heroes.length) m.form = Q().autoForm(S);
    roll(S, m); return m;
  };
  // Tages- und Wochenwechsel
  function roll(S, m) {
    const d = M.day(), w = M.week(); if (m.boss.day !== d) m.boss = { day: d, tries: 0, best: 0, got: 0 }; if (m.ladder.day !== d) { m.ladder.day = d; m.ladder.tries = 0; m.ladder.claim = 0; } if (m.shop.day !== d) m.shop = { day: d, got: {} }; if (m.quick.day !== d) m.quick = { day: d, n: 0 };
    if (m.daily.day !== d) m.daily = { day: d, base: snap(S), got: [] }; if (!m.event || m.event.w !== w) m.event = { w, base: snap(S), got: [] };
    if (m.bund) { if (m.bund.day !== d) { m.bund.day = d; m.bund.help = 0; m.bund.don = 0; } if (m.bund.w !== w) { m.bund.w = w; m.bund.hp = 1; m.bund.dmg = 0; m.bund.tries = {}; m.bund.got = 0; m.bund.t0 = M.now(); } }
  }
  const STATS = ['cured', 'built', 'waves', 'recruited', 'expeditions', 'researched', 'wardCured', 'harvests', 'heroUps', 'pathWins', 'kills', 'tavern', 'helps', 'trades', 'infected'];
  const snap = S => { const o = {}; STATS.forEach(k => { o[k] = Math.floor(S.stats[k] || 0); }); return o; };
  const delta = (S, base, k) => Math.max(0, Math.floor((S.stats[k] || 0) - (base[k] || 0)));

  // ---------- Belohnungen ----------
  // r: { briefe, buch, harz, marken, res: {...}, seals: { held: n }, siegel: n (zufälliger Held), hero: id }
  M.give = function (S, r, mul) {
    const m = S.meta, out = []; mul = mul || 1; KEYS.forEach(k => { if (r[k]) { const v = Math.round(r[k] * mul); m[k] += v; out.push([M.INFO[k].icon, v, M.INFO[k].name]); } });
    if (r.res) { const q = {}; Object.keys(r.res).forEach(k => { q[k] = Math.round(r.res[k] * mul); }); PW.addRes(S.res, q, S._caps); Object.keys(q).forEach(k => out.push([PW.RES_INFO[k].icon, q[k], PW.RES_INFO[k].name])); }
    if (r.seals) Object.keys(r.seals).forEach(h => { m.seals[h] = (m.seals[h] || 0) + r.seals[h]; out.push(['🔖', r.seals[h], 'Siegel: ' + PW.HERO[h].name.split(' ')[0], h]); });
    if (r.siegel) { const own = PW.Heroes.list(S), h = own[Math.floor(PW.rand(S) * own.length)]; if (h) { m.seals[h] = (m.seals[h] || 0) + r.siegel; out.push(['🔖', r.siegel, 'Siegel: ' + PW.HERO[h].name.split(' ')[0], h]); } }
    if (r.hero) { if (PW.Heroes.unlock(S, r.hero, 'Taverne')) out.push(['⭐', 1, PW.HERO[r.hero].name, r.hero]); else { m.seals[r.hero] = (m.seals[r.hero] || 0) + 20; out.push(['🔖', 20, 'Siegel: ' + PW.HERO[r.hero].name.split(' ')[0], r.hero]); } }
    return out;
  };

  // ---------- Dauerwirkung auf die Stadt ----------
  M.mods = function (S) { const m = S.meta, o = {}; if (!m) return o; const l = m.lamp.lv - 1; if (l > 0) { o['troop.atk'] = 0.01 * l; o.cure = 0.01 * l; } if (m.bund) { const b = M.bundLv(S); ['prod.food', 'prod.wood', 'prod.stone'].forEach(k => { o[k] = 0.02 * b; }); o['build.speed'] = 0.02 * b; } return o; };

  // ---------- Aschepfad ----------
  M.pathReward = function (i, first) { const s = Q().stage(i), k = 1 + i * 0.09; const r = first ? { buch: Math.round(60 * k), harz: 3 + Math.floor(i / 8), res: { coin: Math.round(40 * k) } } : { buch: Math.round(12 * k), res: { coin: Math.round(10 * k) } }; if (first && i % 3 === 2) r.briefe = 1; if (first && s.boss) { r.marken = 20 + 5 * s.r; r.briefe = (r.briefe || 0) + (s.n === 11 ? 3 : 1); r.siegel = 6 + s.r; } return r; };
  M.fight = function (S, kind, arg, auto) {
    const m = M.state(S), q = Q(), form = m.form, o = { kind, form, auto };
    if (kind === 'pfad') { const s = q.stage(arg); return q.make(S, Object.assign(o, { terr: s.region.terr, seed: 'p' + arg, waves: q.foesOf(arg), pw: q.stagePower(arg), limit: 90 })); }
    if (kind === 'turm') { const f = arg, r = PW.makeRng('turm' + f), T = Object.keys(q.FOES).filter(k => !q.FOES[k].boss), B = PW.BOSS_ORDER || ['schwarmfuerst', 'faeulnismutter', 'hauptmann'], w = []; for (let i = 0; i < 2; i++) { const l = []; if (i && f % 5 === 0) l.push(B[(f / 5 - 1) % B.length]); const n = i && f % 5 === 0 ? 2 : 4; for (let k = 0; k < n; k++) l.push(T[Math.floor(r() * T.length)]); w.push(l); } return q.make(S, Object.assign(o, { terr: ['ruinen', 'asche', 'frost', 'glut'][Math.floor((f - 1) / 10) % 4], seed: 't' + f, waves: w, pw: q.stagePower(f * 1.6), limit: 90, mod: q.MODS[(f - 1) % q.MODS.length].id })); }
    if (kind === 'unhold') { const t = M.bossOf(); return q.make(S, Object.assign(o, { terr: 'asche', seed: 'u' + M.day() + m.boss.tries, waves: [[t]], pw: 1.6 + m.path * 0.05, over: { hp: 1e9 }, limit: 45, endless: true })); }
    if (kind === 'bund') return q.make(S, Object.assign(o, { terr: 'glut', seed: 'b' + M.week() + (m.bund.day || 0), waves: [['schwarmfuerst']], pw: 2 + m.path * 0.05, over: { hp: 1e9 }, limit: 45, endless: true }));
    if (kind === 'liga') { const r = M.rival(arg), POSX = [[2, -1.15], [2, 1.15], [4, -1.5], [4, 1.5]]; return q.make(S, Object.assign(o, { terr: 'ebene', seed: 'l' + arg + '-' + m.ladder.tries + M.day(), limit: 90, foes: r.team.map((id, k) => { const d = PW.HERO[id], st = d.hp * PW.RARITY[d.rar].m, p = r.pw; return { s: 1, id, name: d.name.split(' ')[0], look: 'h_' + id, size: 1.3, hp: st * 2.2 * p, atk: d.atk * PW.RARITY[d.rar].m * p, def: d.def * Math.pow(p, 0.5), r: /fern|alchemist|heiler/.test(d.cls) ? 'f' : 'v', cd: 1.2, spd: 2.8, oath: d.oath, skill: d.skill.id, x: POSX[k][0] + 5, z: POSX[k][1], hx: POSX[k][0], hz: POSX[k][1] }; }) })); }
    return null;
  };
  M.finish = function (S, b, arg) {
    const m = M.state(S), win = b.done && b.done.win; let loot = [], note = '';
    if (win) { PW.stat(S, 'pathWins'); m.squadWins++; }
    if (b.kind === 'pfad' && win) { const first = arg === m.path, k = Q().stage(arg).key; if (first) { if (m.path === 0) m.idleAt = M.now(); m.path++; } m.stars[k] = Math.max(m.stars[k] || 0, b.done.stars); loot = M.give(S, M.pathReward(arg, first)); if (first) PW.log(S, '🏮 Aschepfad: ' + Q().stage(arg).name + ' ist wieder frei', 'gut'); S.stats.pathBest = Math.max(S.stats.pathBest || 0, m.path); }
    if (b.kind === 'turm' && win && arg === m.tower.f + 1) { m.tower.f = arg; loot = M.give(S, M.towerReward(arg)); S.stats.towerBest = arg; }
    if (b.kind === 'unhold') { m.boss.tries++; const d = Math.round(b.dmg); m.boss.best = Math.max(m.boss.best, d); note = 'Schaden: ' + PW.fmt(d); loot = M.give(S, { marken: 10 + 6 * M.bossRank(S, d), buch: 80 + 60 * M.bossRank(S, d), harz: 2 + M.bossRank(S, d) }); }
    if (b.kind === 'bund') { const d = Math.round(b.dmg), k = 'd' + M.day(); m.bund.tries[k] = (m.bund.tries[k] || 0) + 1; m.bund.dmg += d; m.bund.xp += 30; note = 'Schaden: ' + PW.fmt(d); loot = M.give(S, { marken: 15, harz: 4 }); }
    if (b.kind === 'liga') { m.ladder.tries++; if (win) { m.ladder.rank = Math.min(m.ladder.rank, arg); m.ladder.best = Math.min(m.ladder.best, m.ladder.rank); note = 'Neuer Rang: ' + m.ladder.rank; loot = M.give(S, { marken: 8, buch: 60 }); } }
    return { loot, note };
  };
  // Ruhelohn: sammelt sich in Echtzeit an, höchstens 12 Stunden
  M.IDLE_MAX = 12 * 3600;
  M.idleRate = function (S) { const p = S.meta.path; return p ? { coin: 26 + 3.2 * p, buch: 30 + 5 * p, harz: 1 + 0.09 * p, wood: 30 + 3 * p, stone: 20 + 2.4 * p } : null; };
  M.idleSecs = S => PW.clamp((M.now() - (S.meta.idleAt || M.now())) / 1000, 0, M.IDLE_MAX);
  const idleLoot = (S, h) => { const r = M.idleRate(S), l = r ? { buch: Math.floor(r.buch * h), harz: Math.floor(r.harz * h), res: { coin: Math.floor(r.coin * h), wood: Math.floor(r.wood * h), stone: Math.floor(r.stone * h) } } : null; return l; };
  M.idleClaim = function (S) { const s = M.idleSecs(S); if (!S.meta.path || s < 60) return null; const l = idleLoot(S, s / 3600); S.meta.idleAt = M.now(); return M.give(S, l); };
  M.quickLeft = S => 2 - S.meta.quick.n;
  M.idleQuick = function (S) { if (!S.meta.path || M.quickLeft(S) <= 0) return null; S.meta.quick.n++; return M.give(S, idleLoot(S, 2)); };

  // ---------- Wachlaterne und Heldenstufen ----------
  M.LAMP_MAX = 40; M.lampCost = lv => ({ harz: 6 + lv * 4, res: { coin: 60 + lv * 45, iron: 10 + lv * 8 } });
  M.lampWhy = function (S) { const m = S.meta, c = M.lampCost(m.lamp.lv); if (m.lamp.lv >= M.LAMP_MAX) return 'Höchststufe erreicht'; if (m.harz < c.harz) return 'Zu wenig Lindenharz'; if (!PW.canPay(S.res, c.res)) return 'Zu wenig Rohstoffe'; return null; };
  M.lampUp = function (S) { if (M.lampWhy(S)) return false; const c = M.lampCost(S.meta.lamp.lv); S.meta.harz -= c.harz; PW.pay(S.res, c.res, S.spent); S.meta.lamp.lv++; return true; };
  // Bücher füllen die Erfahrung; n = Anzahl Stufen
  M.bookNeed = h => Math.max(1, Math.ceil(PW.xpFor(h.lv) - h.xp));
  M.train = function (S, id, n) { const h = S.heroes[id]; let ups = 0; if (!h) return 0; for (let k = 0; k < (n || 1); k++) { const need = M.bookNeed(h); if (h.lv >= PW.Heroes.cap(h) || S.meta.buch < 1) break; const v = Math.min(need, S.meta.buch); S.meta.buch -= v; ups += PW.Heroes.addXp(S, id, v); if (v < need) break; } if (ups) PW.stat(S, 'heroUps', ups); return ups; };

  // ---------- Taverne ----------
  M.PITY = 20; M.ODDS = [{ k: 'held', p: 6, name: 'Held (vorhanden: 20 Siegel)' }, { k: 'siegel', p: 42, name: '4 bis 8 Heldensiegel' }, { k: 'buch', p: 32, name: 'Erfahrungsbücher (150)' }, { k: 'harz', p: 20, name: 'Lindenharz (8)' }];
  M.pool = S => PW.HEROES.filter(h => h.unlock === 'taverne' || h.unlock === 'gilde' || S.heroes[h.id]).map(h => h.id);
  M.canFree = S => S.meta.tavern.freeDay !== M.day();
  M.pull = function (S, n, free) {
    const m = M.state(S), t = m.tavern; if (free) { if (!M.canFree(S)) return null; t.freeDay = M.day(); n = 1; } else { if (m.briefe < n) return null; m.briefe -= n; } const out = [];
    for (let i = 0; i < n; i++) {
      t.n++; t.pity++; let x = PW.rand(S) * 100, k = 'harz'; for (const o of M.ODDS) { x -= o.p; if (x < 0) { k = o.k; break; } } if (t.pity >= M.PITY) k = 'held';
      if (k === 'held') { t.pity = 0; const P = M.pool(S), neu = P.filter(h => !S.heroes[h]), L = neu.length && PW.rand(S) < 0.75 ? neu : P; out.push({ k, l: M.give(S, { hero: L[Math.floor(PW.rand(S) * L.length)] })[0] }); } else out.push({ k, l: M.give(S, k === 'siegel' ? { siegel: 4 + Math.floor(PW.rand(S) * 5) } : k === 'buch' ? { buch: 150 } : { harz: 8 })[0] });
    } PW.stat(S, 'tavern', n); return out;
  };

  // ---------- Glockenturm, Tagesunhold, Wettstreit ----------
  M.towerReward = f => (f % 5 === 0 ? { marken: 15 + f, briefe: 2, siegel: 5 + Math.floor(f / 10) } : { buch: 60 + 14 * f, harz: 2 + Math.floor(f / 4), marken: 5 });
  M.bossOf = () => ['schwarmfuerst', 'faeulnismutter', 'hauptmann'][M.day() % 3];
  M.bossSteps = S => { const b = 2500 * (1 + S.meta.path * 0.12); return [0.5, 1, 2, 4, 7].map(k => Math.round(b * k)); }; M.bossRank = (S, d) => M.bossSteps(S).filter(x => d >= x).length;
  const RN = ['Alda', 'Benno', 'Cora', 'Dirk', 'Esther', 'Frieder', 'Gerda', 'Holger', 'Ingrid', 'Jasper', 'Klara', 'Lukas', 'Martha', 'Nils', 'Oda', 'Paul', 'Quirin', 'Rike', 'Sven', 'Thea', 'Udo', 'Vera', 'Willem', 'Xenia', 'York', 'Zita'];
  M.rival = function (rank) { const r = PW.makeRng('liga' + rank), p = PW.HEROES.map(h => h.id), front = p.filter(id => !/fern|alchemist|heiler/.test(PW.HERO[id].cls)), back = p.filter(id => front.indexOf(id) < 0), take = a => a.splice(Math.floor(r() * a.length), 1)[0], pw = 0.8 + Math.pow((60 - rank) / 59, 2) * 9 + (60 - rank) * 0.03; const team = [take(front), take(front), take(back), take(back)]; return { rank, name: RN[Math.floor(r() * RN.length)] + ' von ' + ['Tannau', 'Mooreck', 'Grauzinn', 'Lindhof', 'Kaltwasser', 'Rabensteg', 'Eichgrund'][Math.floor(r() * 7)], team, pw, power: Math.round(team.reduce((s, id) => { const d = PW.HERO[id], k = PW.RARITY[d.rar].m * pw; return s + d.hp * k * 0.32 + d.atk * k * 7 + d.def * k * 5; }, 0)) }; };
  M.rivals = function (S) { const k = S.meta.ladder.rank, l = []; [Math.ceil(k * 0.1) + 6, Math.ceil(k * 0.05) + 2, 1].forEach(d => { const r = Math.max(1, k - d); if (r < k && l.indexOf(r) < 0) l.push(r); }); return l.map(M.rival); };
  M.ladderReward = rank => ({ marken: Math.round(10 + (60 - rank) * 1.2), briefe: rank <= 10 ? 1 : 0 });
  M.ladderClaim = function (S) { const l = S.meta.ladder; if (l.claim) return null; l.claim = 1; return M.give(S, M.ladderReward(l.rank)); };

  // ---------- Markenladen ----------
  M.SHOP = [{ id: 'brief', name: 'Werbebrief', cost: 40, n: 3, r: { briefe: 1 } }, { id: 'buch', name: '300 Erfahrung', cost: 25, n: 3, r: { buch: 300 } }, { id: 'harz', name: '15 Lindenharz', cost: 30, n: 3, r: { harz: 15 } }, { id: 'siegel', name: '10 Heldensiegel', cost: 60, n: 2, r: { siegel: 10 } }, { id: 'kiste', name: 'Vorratskiste', cost: 20, n: 2, r: { res: { wood: 200, stone: 150, food: 200, iron: 40 } } }];
  M.buy = function (S, id) { const it = M.SHOP.find(x => x.id === id), m = M.state(S), n = m.shop.got[id] || 0; if (!it || n >= it.n || m.marken < it.cost) return null; m.marken -= it.cost; m.shop.got[id] = n + 1; return M.give(S, it.r); };

  // ---------- Bund (Computerverbündete) ----------
  M.BUENDE = [{ id: 'quell', name: 'Quellwacht', icon: '💧', text: 'Brunnenbauer und Heiler', col: '#6fc4e8' }, { id: 'esse', name: 'Glutbund', icon: '🔥', text: 'Schmiede und Köhler', col: '#ff8a5c' }, { id: 'hecke', name: 'Dornhecke', icon: '🌿', text: 'Jäger und Bauern', col: '#7fcf8a' }];
  M.bundJoin = function (S, id) { const m = M.state(S); if (!M.BUENDE.some(b => b.id === id)) return false; const old = m.bund; m.bund = { id, xp: old ? Math.floor(old.xp * 0.8) : 0, day: M.day(), help: 0, don: 0, w: M.week(), dmg: 0, tries: {}, got: 0, t0: M.now() }; return true; };
  M.bundLv = S => { const b = S.meta.bund; if (!b) return 0; let l = 1, x = b.xp; while (l < 10 && x >= 100 * l) { x -= 100 * l; l++; } return l; };
  M.bundXp = S => { let l = 1, x = S.meta.bund.xp; while (l < 10 && x >= 100 * l) { x -= 100 * l; l++; } return [Math.floor(x), 100 * l]; };
  M.bundMembers = function (S) { const r = PW.makeRng('bund' + S.meta.bund.id); return Array.from({ length: 11 }, (_, i) => ({ name: RN[Math.floor(r() * RN.length)] + ' ' + ['d. Ä.', 'aus Hain', 'v. Moor', 'am Tor', 'Flink'][i % 5], pw: Math.round(900 + r() * 4000 + (M.day() % 50) * 20) })); };
  M.HELP_MAX = 6;
  M.bundHelp = function (S) { const b = S.meta.bund; if (!b || b.help >= M.HELP_MAX) return 0; const l = S.city.b.filter(x => x.st !== 'ok' && x.rem > 0).sort((a, c) => c.rem - a.rem)[0]; if (!l) return 0; const c = Math.max(5, l.rem * 0.2); l.rem = Math.max(0.1, l.rem - c); b.help++; b.xp += 10; S.meta.marken += 2; PW.stat(S, 'helps'); return c; };
  M.DONATE = { coin: { res: { coin: 150 }, xp: 25, marken: 8 }, wood: { res: { wood: 250, stone: 150 }, xp: 25, marken: 8 }, med: { res: { med: 25 }, xp: 25, marken: 8 } };
  M.bundDonate = function (S, k) { const b = S.meta.bund, d = M.DONATE[k]; if (!b || !d || b.don >= 5 || !PW.canPay(S.res, d.res)) return false; PW.pay(S.res, d.res, S.spent); b.don++; b.xp += d.xp; S.meta.marken += d.marken; return true; };
  // Wochenunhold des Bundes: Computerverbündete tragen über die Woche stetig bei
  M.bundBoss = function (S) { const b = S.meta.bund, hp = 60000 * (1 + S.meta.path * 0.1), wk = PW.clamp((M.now() / 864e5 - (b.w * 7 - 3)) / 7, 0, 1), bots = hp * 0.72 * wk, left = Math.max(0, hp - bots - b.dmg); return { hp, left, bots, mine: b.dmg, tries: 2 - (b.tries['d' + M.day()] || 0), dead: left <= 0 }; };
  M.bundClaim = function (S) { const b = S.meta.bund; if (!b || b.got || !M.bundBoss(S).dead || b.dmg <= 0) return null; b.got = 1; b.xp += 60; return M.give(S, { briefe: 3, marken: 60, siegel: 12, harz: 20 }); };

  // ---------- Wochenereignis ----------
  M.EVENTS = [{ id: 'heil', name: 'Woche der Heiler', icon: '💚', desc: 'Heile Kranke und entlasse Patienten.', pts: { cured: 10, wardCured: 40, harvests: 20 } }, { id: 'bau', name: 'Richtfest', icon: '🔨', desc: 'Baue aus und forsche.', pts: { built: 60, researched: 80 } }, { id: 'licht', name: 'Lichterzug', icon: '🏮', desc: 'Siege mit deinem Heldentrupp.', pts: { pathWins: 30, heroUps: 15, tavern: 20 } }, { id: 'sturm', name: 'Nebelsturm', icon: '🌫️', desc: 'Wehre Wellen ab und schicke Expeditionen aus.', pts: { waves: 80, expeditions: 60, recruited: 3 } }];
  M.eventDef = () => M.EVENTS[M.week() % M.EVENTS.length]; M.eventEnds = () => ((M.week() + 1) * 7 - 3 - M.now() / 864e5) * 86400;
  M.EV_STEPS = [[100, { buch: 150 }], [250, { harz: 12 }], [450, { briefe: 1 }], [700, { marken: 30 }], [1000, { buch: 500 }], [1400, { siegel: 10 }], [1900, { briefe: 2, harz: 20 }], [2500, { briefe: 3, siegel: 20, marken: 50 }]];
  M.eventPts = S => { const e = S.meta.event, d = M.eventDef(); return Object.keys(d.pts).reduce((s, k) => s + delta(S, e.base, k) * d.pts[k], 0); };
  M.eventClaim = function (S, i) { const e = S.meta.event; if (!M.EV_STEPS[i] || e.got.indexOf(i) >= 0 || M.eventPts(S) < M.EV_STEPS[i][0]) return null; e.got.push(i); return M.give(S, M.EV_STEPS[i][1]); };

  // ---------- Anmeldekalender (zählt Besuchstage, verfällt nie) ----------
  M.LOGIN = [{ briefe: 2 }, { buch: 300 }, { harz: 15, res: { coin: 150 } }, { siegel: 8 }, { marken: 40 }, { buch: 600, harz: 15 }, { briefe: 5, siegel: 10 }];
  M.loginOpen = S => S.meta.login.day !== M.day(); M.loginClaim = function (S) { const l = S.meta.login; if (!M.loginOpen(S)) return null; l.day = M.day(); const r = M.LOGIN[l.n % 7]; l.n++; return M.give(S, r); };

  // ---------- Tageswerk ----------
  M.DAILY = [{ id: 'heil', name: 'Heile 5 Kranke', k: 'cured', n: 5, p: 20 }, { id: 'pfad', name: 'Gewinne 2 Heldenkämpfe', k: 'pathWins', n: 2, p: 20 }, { id: 'bau', name: 'Schließe einen Bauauftrag ab', k: 'built', n: 1, p: 20 }, { id: 'held', name: 'Verbessere einen Helden', k: 'heroUps', n: 1, p: 20 }, { id: 'visite', name: 'Entlasse einen Patienten', k: 'wardCured', n: 1, p: 20 }, { id: 'welle', name: 'Überstehe eine Welle', k: 'waves', n: 1, p: 20 }];
  M.CHESTS = [[20, { buch: 80 }], [40, { harz: 5, res: { coin: 80 } }], [60, { marken: 15 }], [80, { buch: 150, harz: 5 }], [100, { briefe: 1, marken: 15 }]];
  M.dailyProg = (S, d) => Math.min(d.n, delta(S, S.meta.daily.base, d.k)); M.dailyPts = S => Math.min(100, M.DAILY.reduce((s, d) => s + (M.dailyProg(S, d) >= d.n ? d.p : 0), 0));
  M.chestClaim = function (S, i) { const d = S.meta.daily; if (!M.CHESTS[i] || d.got.indexOf(i) >= 0 || M.dailyPts(S) < M.CHESTS[i][0]) return null; d.got.push(i); return M.give(S, M.CHESTS[i][1]); };

  // ---------- Wachbuch: geführte Kapitel ----------
  const L = (S, t) => PW.City.lv(S, t), own = S => PW.Heroes.list(S).length, top = S => Math.max(0, ...PW.Heroes.list(S).map(h => S.heroes[h].lv));
  M.BOOK = [
    { name: 'Erste Lichter', t: [['Baue eine Heilstube', S => [L(S, 'heilstube'), 1]], ['Untersuche und entlasse 1 Patienten', S => [S.stats.wardCured || 0, 1]], ['Erreiche Lindenhain 3 auf dem Aschepfad', S => [S.meta.path, 3]], ['Ratshaus Stufe 2', S => [L(S, 'hq'), 2]]], r: { briefe: 2, buch: 200 } },
    { name: 'Der Trupp', t: [['Ein Held auf Stufe 5', S => [top(S), 5]], ['Drei Helden in der Zuflucht', S => [own(S), 3]], ['Wachlaterne Stufe 2', S => [S.meta.lamp.lv, 2]], ['Lindenhain 6 frei', S => [S.meta.path, 6]]], r: { briefe: 3, harz: 15 } },
    { name: 'Mauern und Betten', t: [['Mauer Stufe 3', S => [L(S, 'mauer'), 3]], ['Heile 30 Kranke', S => [S.stats.cured || 0, 30]], ['Überstehe 3 Wellen', S => [S.stats.waves || 0, 3]], ['Kaserne bauen', S => [L(S, 'kaserne'), 1]]], r: { marken: 50, siegel: 8 } },
    { name: 'Hinaus ins Grau', t: [['Ganz Lindenhain frei', S => [S.meta.path, 12]], ['4 Expeditionen', S => [S.stats.expeditions || 0, 4]], ['Tritt einem Bund bei', S => [S.meta.bund ? 1 : 0, 1]], ['Lege ein Viertel frei', S => [S.land ? Object.values(S.land).filter(l => l.open).length : 1, 1]]], r: { briefe: 4, buch: 500 } },
    { name: 'Wissen gegen das Grau', t: [['Akademie bauen', S => [L(S, 'akademie'), 1]], ['5 Techniken erforschen', S => [S.stats.researched || 0, 5]], ['Glockenturm: Glocke 5', S => [S.meta.tower.f, 5]], ['Ein Held auf Stufe 15', S => [top(S), 15]]], r: { marken: 80, harz: 30 } },
    { name: 'Im Flüsterwald', t: [['Flüsterwald frei', S => [S.meta.path, 24]], ['Sechs Helden', S => [own(S), 6]], ['Ratshaus Stufe 5', S => [L(S, 'hq'), 5]], ['Wettstreit: Rang 40', S => [61 - S.meta.ladder.best, 21]]], r: { briefe: 6, siegel: 20 } },
    { name: 'Die lange Wacht', t: [['Heile 150 Kranke', S => [S.stats.cured || 0, 150]], ['Überstehe 12 Wellen', S => [S.stats.waves || 0, 12]], ['Wachlaterne Stufe 12', S => [S.meta.lamp.lv, 12]], ['Bund Stufe 5', S => [M.bundLv(S), 5]]], r: { briefe: 8, buch: 2000 } },
    { name: 'Die zweite Linde', t: [['Erloschene Esse frei', S => [S.meta.path, 96]], ['Glockenturm: Glocke 40', S => [S.meta.tower.f, 40]], ['Ein Held auf Stufe 40', S => [top(S), 40]], ['Zwölf Helden', S => [own(S), 12]]], r: { briefe: 15, siegel: 60, marken: 300 } }
  ];
  M.bookDone = S => { const c = M.BOOK[S.meta.book.ch]; return !!c && c.t.every(t => { const [a, b] = t[1](S); return a >= b; }); };
  M.bookClaim = function (S) { if (!M.bookDone(S)) return null; const c = M.BOOK[S.meta.book.ch]; S.meta.book.ch++; PW.log(S, '📖 Wachbuch: „' + c.name + '“ abgeschlossen', 'gut'); return M.give(S, c.r); };

  // ---------- Überwucherte Viertel (nur neue Spiele aus dem Menü) ----------
  M.LAND = { no: { name: 'Eichwinkel', x: 21, y: 3, w: 6, h: 7, hq: 2, cost: { wood: 200, food: 80 } }, so: { name: 'Seilerhof', x: 21, y: 19, w: 6, h: 8, hq: 3, cost: { wood: 320, stone: 160, food: 120 } }, sw: { name: 'Alter Friedgarten', x: 3, y: 21, w: 6, h: 6, hq: 4, cost: { wood: 450, stone: 300, coin: 200 } }, nw: { name: 'Gerberviertel', x: 3, y: 3, w: 6, h: 5, hq: 5, cost: { wood: 700, stone: 500, coin: 350 } } };
  M.landInit = function (S) { S.land = {}; Object.keys(M.LAND).forEach(k => { const l = M.LAND[k]; if (!S.city.b.some(b => b.w && b.x < l.x + l.w && b.x + b.w > l.x && b.y < l.y + l.h && b.y + b.h > l.y)) S.land[k] = { x: l.x, y: l.y, w: l.w, h: l.h, open: 0 }; }); };
  M.landAt = (S, x, y) => (S.land ? Object.keys(S.land).find(k => { const l = S.land[k]; return !l.open && x >= l.x && x < l.x + l.w && y >= l.y && y < l.y + l.h; }) || null : null);
  M.landWhy = function (S, k) { const d = M.LAND[k], l = S.land && S.land[k]; if (!d || !l || l.open) return 'Bereits frei'; if (PW.City.hqLv(S) < d.hq) return 'Ratshaus Stufe ' + d.hq + ' nötig'; if (!PW.canPay(S.res, d.cost)) return 'Zu wenig Rohstoffe'; return null; };
  M.landOpen = function (S, k) { if (M.landWhy(S, k)) return null; const d = M.LAND[k]; PW.pay(S.res, d.cost, S.spent); S.land[k].open = 1; PW.log(S, '🌿 ' + d.name + ' ist freigelegt. Neuer Baugrund!', 'gut'); return S.meta ? M.give(S, { briefe: 1, buch: 150, harz: 8 }) : []; };

  // Hinweispunkte für die Oberfläche
  M.dots = function (S) {
    const m = S.meta; if (!m) return {}; const r = S.res, any = PW.Heroes.list(S).some(id => m.form.indexOf(id) >= 0 && S.heroes[id].lv < PW.Heroes.cap(S.heroes[id]) && m.buch >= M.bookNeed(S.heroes[id]));
    return { pfad: m.path > 0 && M.idleSecs(S) > 3600 * 4, taverne: m.briefe > 0 || M.canFree(S), held: any, turm: false, unhold: m.path >= 6 && m.boss.tries < 3, liga: m.path >= 9 && (m.ladder.tries < 5 || !m.ladder.claim), bund: !!m.bund && (m.bund.help < M.HELP_MAX && S.city.b.some(b => b.st !== 'ok' && b.rem > 0)), laterne: !M.lampWhy(S), event: M.EV_STEPS.some((e, i) => m.event.got.indexOf(i) < 0 && M.eventPts(S) >= e[0]), login: M.loginOpen(S), tag: M.CHESTS.some((c, i) => m.daily.got.indexOf(i) < 0 && M.dailyPts(S) >= c[0]), buch: M.bookDone(S) };
  };
  M.UNLOCK = { pfad: 0, taverne: 0, laterne: 1, turm: 4, unhold: 6, liga: 9, bund: 3 };

  if (typeof module !== 'undefined' && module.exports) module.exports = PW;
})(typeof window !== 'undefined' ? window : globalThis);
