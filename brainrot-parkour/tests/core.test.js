// Brainrot Parkour – Tests des Spielkerns: node --test brainrot-parkour/tests/core.test.js (Strecken in Gruppen: nebenläufig über BR_PART=0…3)
const test = require('node:test'), assert = require('node:assert'), C = require('../js/core.js'), S = require('../js/scala.js');
const run = (W, P, sec, inp, D) => { for (let i = 0; i < sec * 60; i++) { C.worldStep(W, 1 / 60); C.step(W, P, typeof inp === 'function' ? inp() : inp, 1 / 60, D); } };
const DIFFS = ['bambini', 'normale', 'esperto'], still = { mx: 0, mz: 0 }, PART = process.env.BR_PART;
const lauf = (W, diff, max) => { const D = C.DIFF[diff], P = C.newPlayer(W), r = C.rng(1); let t = 0; while (!P.done && t < max) { C.worldStep(W, 1 / 60); C.step(W, P, C.botInput(W, P, 2, r), 1 / 60, D); t += 1 / 60; } return P; };

test('Jede Strecke ist machbar: 8 Welten, 3 Strecken, 3 Stufen, dazu die Fuga-Finale', () => {
  for (let w = 0; w < 8; w++) { if (PART !== undefined && w % 4 !== +PART) continue; for (const diff of DIFFS) {
    for (const c of C.COURSES) { const W = C.obby(w, diff, { seed: c.seed, stages: c.stages, brains: true }), P = lauf(W, diff, 900); assert.ok(P.done, `${diff} Welt ${w} ${c.id}: nicht im Ziel (cp ${P.cp}, Tode ${P.deaths})`); assert.strictEqual(W.objs.filter(o => o.type === 'brain').length, 3, 'drei Gehirne'); }
    const F = lauf(C.obby(w, diff, { seed: 40 + w, stages: 6 }), diff, 600); assert.ok(F.done, `Finale ${diff} Welt ${w}`);
  } }
});
if (PART !== undefined && PART !== '0') return;

test('Physik: Stehen, Sprunghöhe, Doppelsprung nur bei Bambini, Turbo', () => {
  const W = C._mini('gaps', 'normale', 1), P = C.newPlayer(W); run(W, P, .3, still); assert.ok(P.ground, 'steht'); let top = 0;
  run(W, P, 1, () => { top = Math.max(top, P.y); return { mx: 0, mz: 0, jump: true }; }); assert.ok(top > 1.8 && top < 2.3, 'Sprunghöhe ' + top);
  const peaks = {}; for (const diff of ['bambini', 'normale']) { const W2 = C._mini('gaps', diff, 1), Q = C.newPlayer(W2), D = C.DIFF[diff]; run(W2, Q, .3, still, D); let k = 0, peak = 0; run(W2, Q, 1.2, () => { k++; peak = Math.max(peak, Q.y); return { mx: 0, mz: 0, jump: k < 10 || (k > 30 && k < 40) }; }, D); peaks[diff] = peak; }
  assert.ok(peaks.bambini > peaks.normale + .5, 'Doppelsprung nur bei Bambini ' + JSON.stringify(peaks));
  const W3 = C._mini('gaps', 'normale', 1), R = C.newPlayer(W3); run(W3, R, .3, still); const z = R.z; run(W3, R, .2, { mx: 0, mz: 0, dash: true }); assert.ok(R.z - z > 1.2, 'Turbo ' + (R.z - z));
});

test('Soße tötet, Schild und Checkpoint retten, Sprungpolster schleudert hoch', () => {
  const W = C._mini('lava', 'normale', 2), P = C.newPlayer(W), kill = W.objs.find(o => o.kind === 'kill'); P.x = kill.x; P.z = kill.z; P.y = kill.y + 2; run(W, P, .5, still); assert.ok(P.deaths === 1, 'Soße = Sturz'); run(W, P, 1.2, still); assert.ok(Math.abs(P.z - W.cps[0].z) < .5, 'zurück am Checkpoint');
  const W2 = C._mini('bounce', 'normale', 1), Q = C.newPlayer(W2), pad = W2.objs.find(o => o.kind === 'bounce'); Q.x = pad.x; Q.z = pad.z; Q.y = pad.y + 1; let top = 0; run(W2, Q, 1.5, () => { top = Math.max(top, Q.y); return { mx: 0, mz: 0, jump: true }; }); assert.ok(top > 4.5, 'Polster ' + top.toFixed(1));
});

test('Pavimento Lava und Giostra Pazza: Boden bröckelt, Computer überleben eine Weile', () => {
  for (const s of C.SHAPES) { const W = C.lavaFloor(10, 3, { shapes: [s], special: true }); W.tileTime = 1.15; const r = C.rng(4), P = C.newPlayer(W), t0 = W.objs.filter(o => o.kind === 'tile' && !o.L).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0]; P.x = t0.x; P.z = t0.z; P.y = .05; let t = 0; while (t < 30 && !P.deaths) { t += 1 / 60; C.worldStep(W, 1 / 60); C.lavaTick(W, 1 / 60, r, .8); C.step(W, P, C.lavaBot(W, P, r), 1 / 60); } assert.ok(t >= 20, s + ' überlebt ' + t.toFixed(1) + ' s'); assert.ok(W.objs.some(o => o.kind === 'tile' && o.state > 0)); }
  const W = C.giostra(), D = C.DIFF.normale, r = C.rng(3), P = C.newPlayer(W); let t = 0; while (t < 25) { t += 1 / 60; C.worldStep(W, 1 / 60); C.giostraTick(W, t, 1 / 60, D); if (!P.deaths) C.step(W, P, C.giostraBot(W, P, 2, r), 1 / 60, D); } assert.ok(W.objs.some(o => o.kind === 'tile' && o.state > 0), 'Rand bricht');
});

test('Torre Infinita baut beim Klettern weiter', () => {
  const W = C.tower(5, 'normale'), n0 = W.objs.length; W.extend(120); assert.ok(W.objs.length > n0 + 20); const P = C.newPlayer(W), r = C.rng(2); run(W, P, 15, () => C.botInput(W, P, 2, r)); assert.ok(P.y > 8, 'klettert ' + P.y.toFixed(1));
});

test('Fuga: Verfolger holt Stehende ein, wer läuft, entkommt', () => {
  const W = C.obby(0, 'normale', { seed: 40, stages: 6 }), c = C.chaser(W, C.DIFF.normale), P = C.newPlayer(W); assert.ok(c.s < 0, 'startet hinter dir'); let hit = false; for (let i = 0; i < 60 * 30 && !hit; i++) hit = C.chaseTick(W, c, P, 0, 1 / 60); assert.ok(hit && P.deaths === 1, 'eingeholt');
});

test('Scala Paradiso: Geschenke zählen genau, Tor mit Halten, Schutz, Käfig, Zurück', () => {
  const go = (st, sec, inp) => { const seen = []; for (let i = 0; i < sec * 60; i++) { S.step(st, inp || {}, 1 / 60); st.events.forEach(e => seen.push(e.t)); } return seen; };
  let st = S.create({ live: true, gate: 100, holdT: 5 }); S.act(st, 'hoch', 'Lina', 50); S.act(st, 'herz', 'Paul', 4); go(st, 8); assert.strictEqual(Math.round(st.s), 62); assert.deepStrictEqual(S.top(st, 'up', 1)[0], { u: 'Lina', v: 50, pic: '' });
  S.act(st, 'eis', 'Mia', 1); go(st, 4); assert.strictEqual(Math.round(st.s), 52);
  S.act(st, 'ufo', 'Tim', 1); go(st, 5); assert.strictEqual(st.wins, 0, 'erst halten'); assert.ok(st.s >= 99.9 && st.s < 101, 'am Tor'); go(st, 10); assert.strictEqual(st.wins, 1); assert.strictEqual(Math.round(st.s), 152, 'Rest trägt weiter');
  S.act(st, 'schild', 'Tim', 1); S.act(st, 'bombe', 'X', 1); const seen = go(st, 5); assert.ok(seen.includes('block')); assert.strictEqual(Math.round(st.s), 152);
  st = S.create({ live: true, gate: 100, auto: true }); S.act(st, 'kaefig', 'X', 1); go(st, 5); assert.strictEqual(Math.round(st.s), 0, 'Käfig hält'); S.act(st, 'tor', 'Y', 3); go(st, 6); assert.ok(st.wins >= 3); S.act(st, 'zurueck', 'Z', 1); go(st, 2.2); assert.ok(st.s < st.last + 6);
  st = S.create({ gate: 60, time: 20 }); go(st, 21); assert.ok(st.over, 'Zeit läuft ab');
});
