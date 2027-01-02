'use strict';
/* Casino – tägliche Aufgaben und Erfolge. Reine Logik (auch in Node testbar); Anzeige in app.js.
   Zustand liegt im Spielstand: st = { day, list:[{id,n,done,got}], games:[], bonus }, ach = { id: true }, stats = {...}. */
(function (G) {
  // Aufgaben-Vorrat: need = Ziel, cents-Werte in Cent; reward in Cent, xp Erfahrung
  const POOL = [
    { id: 'spin50', t: 'Drehe 50-mal an beliebigen Automaten', need: 50, key: 'spins', reward: 1500, xp: 60 },
    { id: 'spin120', t: 'Drehe 120-mal an beliebigen Automaten', need: 120, key: 'spins', reward: 3000, xp: 120 },
    { id: 'bet30', t: 'Setze insgesamt 30 €', need: 3000, key: 'bet', cents: true, reward: 2000, xp: 80 },
    { id: 'win20', t: 'Gewinne insgesamt 20 €', need: 2000, key: 'won', cents: true, reward: 2000, xp: 80 },
    { id: 'hits25', t: 'Lande 25 Gewinne', need: 25, key: 'hits', reward: 1500, xp: 60 },
    { id: 'big10', t: 'Gewinne einmal das 10-Fache deines Einsatzes', need: 1, key: 'x10', reward: 2500, xp: 100 },
    { id: 'free1', t: 'Löse eine Freispielrunde aus', need: 1, key: 'free', reward: 3000, xp: 120 },
    { id: 'feat2', t: 'Starte 2 Features (Freispiele, Bonus, Hold & Win)', need: 2, key: 'feat', reward: 3500, xp: 140 },
    { id: 'games3', t: 'Spiele 3 verschiedene Automaten', need: 3, key: 'games', reward: 2000, xp: 80 },
    { id: 'table1', t: 'Spiele ein Tischspiel', need: 1, key: 'table', reward: 1000, xp: 40 }
  ];
  const ACH = [
    { id: 'first', t: 'Erster Gewinn', d: 'Gewinne zum ersten Mal', key: 'hits', need: 1, reward: 500 },
    { id: 's100', t: 'Stammgast', d: '100 Drehungen', key: 'spins', need: 100, reward: 1000 },
    { id: 's1000', t: 'Walzen-Profi', d: '1.000 Drehungen', key: 'spins', need: 1000, reward: 5000 },
    { id: 's10000', t: 'Legende der Halle', d: '10.000 Drehungen', key: 'spins', need: 10000, reward: 25000 },
    { id: 'free10', t: 'Freispiel-Jäger', d: '10 Freispielrunden', key: 'free', need: 10, reward: 5000 },
    { id: 'big', t: 'Big Win', d: 'Gewinne das 15-Fache', key: 'x15', need: 1, reward: 2000 },
    { id: 'mega', t: 'Mega Win', d: 'Gewinne das 40-Fache', key: 'x40', need: 1, reward: 5000 },
    { id: 'epic', t: 'Epic Win', d: 'Gewinne das 100-Fache', key: 'x100', need: 1, reward: 15000 },
    { id: 'hw', t: 'Münzregen', d: 'Starte Hold & Win oder das Nugget-Feature', key: 'holdwin', need: 1, reward: 3000 },
    { id: 'myst', t: 'Glückspilz', d: 'Knacke den Mystery-Jackpot', key: 'mystery', need: 1, reward: 10000 },
    { id: 'all', t: 'Weltenbummler', d: 'Spiele alle 20 Automaten', key: 'allGames', need: 20, reward: 20000 },
    { id: 'won1k', t: 'Goldgräber', d: 'Gewinne insgesamt 1.000 €', key: 'won', need: 100000, cents: true, reward: 20000 },
    { id: 'lv10', t: 'Goldrang', d: 'Erreiche Stufe 10', key: 'lvl', need: 10, reward: 5000 },
    { id: 'lv25', t: 'Platinrang', d: 'Erreiche Stufe 25', key: 'lvl', need: 25, reward: 15000 },
    { id: 'lv50', t: 'Royal', d: 'Erreiche Stufe 50', key: 'lvl', need: 50, reward: 50000 }
  ];
  const ALL_BONUS = 5000;   // alle drei Tagesaufgaben erledigt
  const today = d => (d || new Date()).toISOString().slice(0, 10);
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  // drei Aufgaben je Tag, fest aus dem Datum (für alle gleich, ohne Zufall im Spiel)
  function pick(day) {
    let h = hash(day); const ids = POOL.map(p => p.id), out = [];
    while (out.length < 3) { h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; const id = ids[h % ids.length]; const k = POOL.find(p => p.id === id).key; if (!out.some(o => POOL.find(p => p.id === o).key === k)) out.push(id); }
    return out;
  }
  function daily(st, now) {
    const d = today(now);
    if (!st.m || st.m.day !== d) st.m = { day: d, list: pick(d).map(id => ({ id, n: 0, done: false, got: false })), games: [], bonus: false };
    return st.m;
  }
  // Ereignis verbuchen; liefert neu erledigte Aufgaben und Erfolge
  function track(st, ev, now) {
    const m = daily(st, now), s = st.stats || (st.stats = {}), ach = st.ach || (st.ach = {}), fresh = { missions: [], ach: [] };
    const inc = {};
    if (ev.spin) { inc.spins = 1; inc.bet = ev.bet || 0; }
    if (ev.win > 0) { inc.hits = 1; inc.won = ev.win; }
    if (ev.x >= 10) inc.x10 = 1; if (ev.x >= 15) inc.x15 = 1; if (ev.x >= 40) inc.x40 = 1; if (ev.x >= 100) inc.x100 = 1;
    if (ev.free) { inc.free = 1; inc.feat = 1; } if (ev.bonus) inc.feat = (inc.feat || 0) + 1; if (ev.holdwin) { inc.holdwin = 1; inc.feat = (inc.feat || 0) + 1; }
    if (ev.mystery) inc.mystery = 1; if (ev.table) inc.table = 1;
    if (ev.game) {
      if (!m.games.includes(ev.game)) { m.games.push(ev.game); inc.games = 1; }
      const seen = s.seen || (s.seen = []); if (!seen.includes(ev.game)) seen.push(ev.game); s.allGames = seen.length;
    }
    for (const k in inc) s[k] = (s[k] || 0) + inc[k];
    if (ev.lvl) s.lvl = Math.max(s.lvl || 0, ev.lvl);
    for (const it of m.list) { if (it.done) continue; const p = POOL.find(x => x.id === it.id); if (!p || !inc[p.key]) continue; it.n = Math.min(p.need, it.n + inc[p.key]); if (it.n >= p.need) { it.done = true; fresh.missions.push(p); } }
    for (const a of ACH) if (!ach[a.id] && (s[a.key] || 0) >= a.need) { ach[a.id] = 'open'; fresh.ach.push(a); }
    return fresh;
  }
  // Belohnung abholen: liefert { cents, xp } oder null
  function claim(st, id) {
    const m = daily(st);
    if (id === 'all') { if (m.bonus || !m.list.every(i => i.got)) return null; m.bonus = true; return { cents: ALL_BONUS, xp: 200 }; }
    const it = m.list.find(i => i.id === id);
    if (it) { if (!it.done || it.got) return null; it.got = true; const p = POOL.find(x => x.id === id); return { cents: p.reward, xp: p.xp }; }
    const a = ACH.find(x => x.id === id); if (!a || !st.ach || st.ach[a.id] !== 'open') return null; st.ach[a.id] = true; return { cents: a.reward, xp: 0 };
  }
  function open(st) { const m = daily(st); let n = m.list.filter(i => i.done && !i.got).length; if (!m.bonus && m.list.every(i => i.got)) n++; for (const k in st.ach || {}) if (st.ach[k] === 'open') n++; return n; }
  const api = { POOL, ACH, ALL_BONUS, pick, daily, track, claim, open, today };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  G.CasinoMissions = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
