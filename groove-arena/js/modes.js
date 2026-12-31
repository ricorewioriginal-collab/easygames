/* Groove Arena – Regeln der Partyrunden, Fitness-Rechnung, Level und Abzeichen (ohne Oberfläche, in Node testbar).
 * RULES: Sonderregeln einer Runde; apply() verändert die Choreografie überall gleich (Bildschirm und Handys rechnen dasselbe). */
(function (root) {
  'use strict';
  const RULES = {
    klassisch: { i: '💃', n: 'Klassisch', d: 'Mach die Moves nach. Ganz ohne Haken.' },
    gold: { i: '✨', n: 'Goldrausch', d: 'Jeder dritte Move ist ein Gold-Move und bringt Extrapunkte.' },
    stopp: { i: '🧊', n: 'Stopptanz', d: 'Geht die Musik aus und das Bild wird blau, bleibst du sofort stehen. Wer wackelt, verliert Punkte.' },
    blind: { i: '🙈', n: 'Ohne Bilder', d: 'Die Bilder der nächsten Moves fehlen. Schau genau auf die Vortänzerin.' },
    dunkel: { i: '🌑', n: 'Licht aus', d: 'Das Licht geht immer wieder aus. Dann helfen dir nur noch die Bilder unten.' },
    achterbahn: { i: '🎢', n: 'Achterbahn', d: 'Die Kamera fährt wild hin und her. Lass dich nicht ablenken.' },
    turbo: { i: '⚡', n: 'Turbo', d: 'Der Song läuft 15 Prozent schneller.' },
  };
  const rng = seed => { let s = (seed >>> 0) % 2147483646 + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  // Stopp-Fenster in Sekunden: alle 1–2 Phrasen vier Schläge lang
  function stops(ch) { const r = rng(ch.seed ^ 77), o = []; let p = 1 + (r() * 2 | 0); while (p < ch.nPh - 1) { const b = p * 8 + (r() < .5 ? 2 : 4); o.push([ch.beat0 + b * ch.spb, ch.beat0 + (b + 4) * ch.spb]); p += 1 + (r() * 2 | 0); } return o; }
  // Choreografie + Treffer je Regel und Ausschnitt → { hits, stops }
  function apply(C, ch, rule, clip) {
    if (rule === 'gold' && !ch.ruled) { let k = 0; ch.list = ch.list.map(it => it.sec === 'intro' || !it.mv.hits.length ? it : Object.assign({}, it, { gold: it.gold || ++k % 3 === 0 })); ch.golds = ch.list.filter(x => x.gold).length; ch.ruled = 1; }
    let hits = C.hits(ch), st = []; if (clip) hits = hits.filter(h => h.t > clip[0] + .8 && h.t < clip[1] - .2);
    if (rule === 'stopp') { st = stops(ch).filter(w => !clip || w[0] > clip[0] + 3 && w[1] < clip[1] - 1); hits = hits.filter(h => !st.some(w => h.t > w[0] - .15 && h.t < w[1] + .6)); st.forEach(w => hits.push({ t: w[1] - .3, i: -1, gold: false, stop: w })); hits.sort((a, b) => a.t - b.t); }
    return { hits, stops: st };
  }
  const maxOf = hits => hits.reduce((s, h) => s + 100 + (h.gold ? 150 : 0), 0);
  const inStop = (st, t) => st.find(w => t >= w[0] && t < w[1]) || null;
  // Ruhe im Stopp-Fenster: Handy = mittlere Bewegung (m/s²), Kamera = größte Haltungsänderung
  const stillPhone = series => { if (!series.length) return 0; const m = series.reduce((s, x) => s + x, 0) / series.length; return Math.max(0, Math.min(1, 1.15 - m / 3.5)); }, stillCam = d => Math.max(0, Math.min(1, 1.2 - d / .55));

  // Partyrunden: abwechselnde Songs und Regeln, jede Runde ein Ausschnitt mit Refrain (rund 40 s)
  function partyRounds(tracks, n, rand) {
    rand = rand || Math.random; const sh = a => a.map(x => [rand(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), ts = sh(tracks), rs = ['klassisch'].concat(sh(Object.keys(RULES).filter(k => k !== 'klassisch' && k !== 'gold'))); const o = [];
    for (let i = 0; i < n; i++) o.push({ track: ts[i % ts.length].id, rule: i === n - 1 && n > 1 ? 'gold' : rs[i % rs.length], clip: true }); return o;
  }
  const clipOf = tr => { const c = tr.hook || tr.sections[2]; return [c.t0 - 8 * tr.spb, c.t1 + 8 * tr.spb]; };   // eine Phrase Anlauf, der ganze Refrain, eine Phrase danach
  // Workout: ruhig beginnen, in der Mitte steigern, am Ende ruhiger – insgesamt etwa min Minuten
  function workout(tracks, min, rand) {
    rand = rand || Math.random; const by = l => tracks.filter(t => t.level === l), o = []; let left = min * 60, last = ''; const total = left;
    while (left > 25) { const p = 1 - left / total, lv = p < .15 || left < 130 ? 1 : p > .35 && p < .8 ? 3 : 2, pool = (by(lv).length ? by(lv) : tracks).filter(t => t.id !== last), t = pool[rand() * pool.length | 0]; o.push({ track: t.id, rule: 'klassisch' }); last = t.id; left -= t.dur + 5; } return o;
  }
  // geschätzter Verbrauch: MET 4–8 je nach getroffenen Moves (ohne Wertung 5)
  const kcal = (secs, weight, q) => (q == null ? 5 : 4 + 4 * Math.max(0, Math.min(1, q))) * 3.5 * (weight || 70) / 200 * secs / 60;

  const need = l => 200 + (l - 1) * 90;   // Punkte bis zum nächsten Level
  function level(xp) { let l = 1, x = Math.max(0, xp | 0); while (x >= need(l) && l < 99) { x -= need(l); l++; } return { l, x, n: need(l), title: TITLES.filter(t => l >= t[0]).pop()[1] }; }
  const TITLES = [[1, 'Zimmertänzer'], [4, 'Mitwipper'], [8, 'Taktgefühl'], [13, 'Tanzflächen-Star'], [19, 'Choreo-Profi'], [26, 'Groove-Meister'], [35, 'Arena-Legende'], [50, 'Unaufhaltsam']];
  const xpOf = (score, stars, secs) => Math.round(score / 40 + stars * 15 + secs / 3);
  const BADGES = [
    ['erster', '👟', 'Erster Schritt', 'Tanz deinen ersten Song', s => s.songs >= 1], ['zehn', '🎶', 'Aufgewärmt', '10 Songs getanzt', s => s.songs >= 10], ['fuenfzig', '🏟️', 'Dauerkarte', '50 Songs getanzt', s => s.songs >= 50],
    ['stern5', '🌟', 'Superstar', 'Fünf Sterne in einem Song', s => s.five >= 1], ['stern5x10', '👑', 'Sternenregen', 'Zehnmal fünf Sterne', s => s.five >= 10], ['gold25', '✨', 'Goldfieber', '25 Gold-Moves getroffen', s => s.golds >= 25], ['combo25', '🔥', 'Im Flow', '25 Moves in Folge super oder besser', s => s.combo >= 25],
    ['party', '🎉', 'Partylöwe', 'Eine Partyrunde bis zum Ende', s => s.party >= 1], ['stopp', '🧊', 'Eiszapfen', 'Zehnmal beim Stopptanz stillgestanden', s => s.stops >= 10], ['fit10', '💪', 'Durchgezogen', 'Ein Workout ab 10 Minuten geschafft', s => s.fit10 >= 1], ['fit60', '🏅', 'Ausdauer', 'Insgesamt 60 Minuten getanzt', s => s.secs >= 3600],
    ['originale', '🎧', 'Kenner', 'Alle 12 Groove Originale getanzt', s => (s.own || []).length >= 12], ['gast', '📱', 'Gastgeber', 'Mit Handys am großen Bildschirm getanzt', s => s.hosted >= 1],
  ].map(([id, i, n, d, ok]) => ({ id, i, n, d, ok }));
  root.GAModes = { RULES, apply, stops, inStop, maxOf, stillPhone, stillCam, partyRounds, clipOf, workout, kcal, level, xpOf, BADGES };
  if (typeof module !== 'undefined') module.exports = root.GAModes;
})(typeof window !== 'undefined' ? window : globalThis);
