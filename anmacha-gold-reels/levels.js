'use strict';
/* Casino – Stufen und Erfahrung (reine Logik, auch in Node testbar).
   Erfahrung (XP) gibt es für jeden Einsatz (1 XP je 0,10 Spielgeld) und Extra-XP für Features und große Gewinne.
   Jede neue Stufe bringt Spielgeld, jede 5. Stufe das Dreifache; der Tagesbonus wächst mit der Stufe. */
(function (G) {
  const MAX = 100;
  const TIERS = [[1, 'Bronze', '#cd7f32'], [5, 'Silber', '#c0c8d8'], [10, 'Gold', '#ffd24a'], [20, 'Platin', '#8ee6ff'], [35, 'Diamant', '#b48cff'], [50, 'Royal', '#ff5aa0']];
  const need = l => Math.round(120 * Math.pow(l, 1.6));                       // XP von Stufe l bis l+1
  const reward = l => (500 + l * 200) * (l % 5 === 0 ? 3 : 1);               // Spielgeld (Cent) beim Erreichen von Stufe l
  const tier = l => { let t = TIERS[0]; for (const x of TIERS) if (l >= x[0]) t = x; return { name: t[1], col: t[2], from: t[0] }; };
  const daily = l => Math.min(10000, 2500 + (l - 1) * 100);
  const xpForBet = cents => Math.max(1, Math.round(cents / 10));
  // XP hinzufügen: state = { lvl, xp } wird verändert; Rückgabe = Liste der neu erreichten Stufen
  function add(state, n) {
    if (!(state.lvl >= 1)) state.lvl = 1; if (!(state.xp >= 0)) state.xp = 0;
    const ups = []; if (!(n > 0) || state.lvl >= MAX) return ups;
    state.xp += Math.round(n);
    while (state.lvl < MAX && state.xp >= need(state.lvl)) { state.xp -= need(state.lvl); state.lvl++; ups.push(state.lvl); }
    if (state.lvl >= MAX) state.xp = 0;
    return ups;
  }
  G.CasinoLevels = { MAX, TIERS, need, reward, tier, daily, xpForBet, add };
  if (typeof module !== 'undefined') module.exports = G.CasinoLevels;
})(typeof globalThis !== 'undefined' ? globalThis : this);
