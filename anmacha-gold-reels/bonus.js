'use strict';
/* Casino – Belohnungen wie in Handy-Slot-Apps (nur Spielgeld): Zeitbonus alle 4 Stunden, tägliches Glücksrad mit
   Serien-Multiplikator (7 Tage), Sparschwein (füllt sich mit 2 % jedes Einsatzes). Reine Logik, Werte in Cent. */
(function (G) {
  const HOURS = 4, TIME_MS = HOURS * 3600e3;
  const STREAK = [1, 1.2, 1.4, 1.6, 1.8, 2, 3];              // Tag 1 … 7 (danach wieder von vorn)
  const SEGS = [{ x: 1, w: 22 }, { x: 2, w: 14 }, { x: 1.5, w: 18 }, { x: 5, w: 4 }, { x: 1, w: 22 }, { x: 3, w: 8 }, { x: 1.5, w: 18 }, { x: 10, w: 1.5 }, { x: 2, w: 14 }, { x: 1.2, w: 20 }];
  const rnd = () => { if (G.crypto && G.crypto.getRandomValues) { const a = new Uint32Array(1); G.crypto.getRandomValues(a); return a[0] / 4294967296; } return Math.random(); };
  const dayOf = t => new Date(t).toISOString().slice(0, 10);
  const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const round = c => Math.max(100, Math.round(c / 50) * 50);
  // Zeitbonus
  function timeLeft(st, now) { return Math.max(0, (st.tb || 0) + TIME_MS - now); }
  function timeAmount(daily) { return round(daily * 0.3); }
  function takeTime(st, daily, now) { if (timeLeft(st, now) > 0) return 0; st.tb = now; return timeAmount(daily); }
  // Tägliches Rad mit Serie
  function streakDay(st, now) { const d = dayOf(now); if (!st.sd) return 1; const k = dayDiff(st.sd, d); if (k <= 0) return st.sn || 1; return k === 1 ? (st.sn % 7) + 1 : 1; }
  function wheelReady(st, now) { return st.wd !== dayOf(now); }
  function spinWheel(st, daily, now) {
    if (!wheelReady(st, now)) return null;
    const n = streakDay(st, now), tot = SEGS.reduce((s, x) => s + x.w, 0); let r = rnd() * tot, idx = 0;
    for (; idx < SEGS.length - 1; idx++) { r -= SEGS[idx].w; if (r < 0) break; }
    const unit = round(daily * 0.5), win = Math.round(unit * SEGS[idx].x * STREAK[n - 1]);
    st.wd = dayOf(now); st.sd = st.wd; st.sn = n;
    return { idx, unit, win, day: n, mult: STREAK[n - 1], segs: SEGS.map(s => ({ x: s.x })) };
  }
  // Sparschwein
  function piggyCap(daily) { return daily * 8; }
  function piggyAdd(st, bet, daily) { const cap = piggyCap(daily); st.pig = Math.min(cap, (st.pig || 0) + Math.max(1, Math.round(bet * 0.02))); return st.pig; }
  function piggyBreak(st) { const v = Math.floor(st.pig || 0); if (v < 500) return 0; st.pig = 0; return v; }
  const api = { HOURS, TIME_MS, STREAK, SEGS, timeLeft, timeAmount, takeTime, streakDay, wheelReady, spinWheel, piggyCap, piggyAdd, piggyBreak };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  G.CasinoBonus = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
