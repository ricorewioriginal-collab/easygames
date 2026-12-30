/* Wolkenpiraten – eigene Zusatzregeln (ohne DOM, in Node testbar):
 *  - Tagesrad: einmal am Tag nach dem Tagesbonus ein Zusatzpreis. Das Feld wird vor der Animation per crypto gezogen, Gewichte offen.
 *  - Treffsicher: Wer beim Sturmangriff im richtigen Moment zielt, bekommt +20 % Münzen (nur bei Treffern, nur einmal je Angriff). */
(function (SW) {
  'use strict';
  const E = () => SW.ECON;
  // Felder des Tagesrads: Gewicht w (Summe 100), Preis (coins = Vielfache der Inselbasis)
  SW.WHEEL = [
    { w: 20, prize: { spins: 5 } }, { w: 18, prize: { coins: 5 } }, { w: 14, prize: { relics: 3 } }, { w: 12, prize: { shield: 1 } },
    { w: 8, prize: { spins: 10 } }, { w: 12, prize: { coins: 12 } }, { w: 10, prize: { snacks: 1 } }, { w: 6, prize: { chest: 'holz' } }
  ];
  const G = SW.Game.prototype;
  G.wheelReady = function () { return !this.s.daily.wheel; };
  G.dailyWheel = function () {
    const s = this.s; if (s.daily.wheel) return null;
    if (s.lastDailyT && this.now() < s.lastDailyT) return null;
    const daily = s.daily.bonus ? null : this.claimDaily();
    const idx = SW.WHEEL.indexOf(this.rng.weighted(SW.WHEEL, x => x.w)), pz = SW.WHEEL[idx].prize, got = {};
    s.daily.wheel = true;
    if (pz.spins) { s.energy += pz.spins; got.spins = pz.spins; }
    if (pz.coins) got.coins = this.addCoins(this.base() * pz.coins, 'wheel');
    if (pz.relics) got.relics = this.addRelics(pz.relics);
    if (pz.shield) { if (s.shields < this.maxShields()) { s.shields += 1; got.shield = 1; } else got.coins = this.addCoins(this.base() * 3, 'wheel'); }
    if (pz.snacks) { s.snacks += pz.snacks; got.snacks = pz.snacks; }
    if (pz.chest) { s.chests[pz.chest] = (s.chests[pz.chest] || 0) + 1; got.chest = pz.chest; }
    this.log({ k: 'wheel', i: idx });
    return { idx, got, daily };
  };
  const attack0 = G.attack;
  G.attack = function (botId, b) { const r = attack0.apply(this, arguments); this._aim = r && r.ok && !r.blocked && r.res !== 'miss' ? { coins: r.coins } : null; return r; };
  G.aimBonus = function () { const a = this._aim; this._aim = null; if (!a || !a.coins) return 0; const n = E().clampInt(a.coins * 0.2); return this.addCoins(n, 'aim'); };
})(globalThis.SW = globalThis.SW || {});
