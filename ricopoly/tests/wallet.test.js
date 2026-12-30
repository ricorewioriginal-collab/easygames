// Zahlungsarten Bargeld, EC-Karte und Kombi:  node --test ricopoly/tests/
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const R = require('../js/rules.js'), { runGame } = require('./sim.js'), N = require('../js/net.js');
const game = cfg => R.newGame({ seed: 42, cfg, players: [{ name: 'Ana', human: true }, { name: 'Ben', human: true }] });
const ok = (s, a, dice) => { const r = R.apply(s, a, dice ? { dice } : undefined); assert.ok(r.ok, a.type + ': ' + r.err); return r.state; };
const no = (s, a, err) => { const r = R.apply(s, a); assert.equal(r.ok, false); assert.equal(r.err, err); assert.equal(r.state, s); };

test('Start: halb bar, halb auf dem Konto', () => { const s = game(); assert.equal(s.players[0].money, 1500); assert.equal(s.players[0].acc, 750); assert.equal(R.cashOf(s.players[0]), 750); });

test('Kaufen: bar mit 5 % Rabatt, EC ohne Rabatt, Kombi gibt einen Stern', () => {
  const s = ok(game(), { type: 'roll', p: 0 }, [2, 4]);   // Feld 6, Preis 100
  let c = ok(s, { type: 'buy', p: 0, pay: { m: 'cash' } });
  assert.equal(c.players[0].money, 1405); assert.equal(c.players[0].acc, 750);
  c = ok(s, { type: 'buy', p: 0, pay: { m: 'card' } });
  assert.equal(c.players[0].acc, 650); assert.equal(R.cashOf(c.players[0]), 750); assert.equal(c.players[0].spent, 100);
  c = ok(s, { type: 'buy', p: 0, pay: { m: 'mix', cash: 40 } });
  assert.equal(R.cashOf(c.players[0]), 710); assert.equal(c.players[0].acc, 690); assert.equal(c.players[0].stars, 1);
  c = ok(s, { type: 'buy', p: 0, pay: { m: 'mix', cash: 10 } }); assert.equal(c.players[0].stars, 0, 'unter 25 % je Teil gibt es keinen Stern');
  no(s, { type: 'buy', p: 0, pay: { m: 'mix', cash: -5 } }, 'badSplit');
  no(s, { type: 'buy', p: 0, pay: { m: 'mix', cash: 101 } }, 'badSplit');
});

test('Zu wenig Bargeld oder Konto wird abgelehnt, Kombi geht immer', () => {
  let s = ok(game(), { type: 'roll', p: 0 }, [2, 4]); s.players[0].money = 110; s.players[0].acc = 60;
  no(s, { type: 'buy', p: 0, pay: { m: 'cash' } }, 'noCash'); no(s, { type: 'buy', p: 0, pay: { m: 'card' } }, 'noAcc');
  s = ok(s, { type: 'buy', p: 0, pay: { m: 'mix', cash: R.mixDefault(s.players[0], 100) } }); assert.equal(s.players[0].money, 10);
});

test('Miete: Spieler wählt die Zahlungsart, das Geld kommt in derselben Form an', () => {
  let s = game(); [6, 8, 9].forEach(i => { s.own[i].o = 1; }); s.own[6].h = 3; s.bank.houses -= 3;   // Miete 270
  s = ok(s, { type: 'roll', p: 0 }, [2, 4]);
  assert.equal(s.phase, 'debt'); assert.equal(R.actor(s), 0); assert.deepEqual(R.legal(s, 0), ['payDebt']); no(s, { type: 'bankrupt', p: 0 }, 'mustLiquidate');
  const t = ok(s, { type: 'payDebt', p: 0, pay: { m: 'mix', cash: 100 } });
  assert.equal(R.cashOf(t.players[1]), 850); assert.equal(t.players[1].acc, 750 + 170); assert.equal(t.phase, 'end'); assert.equal(t.players[0].stars, 1);
  no(s, { type: 'payDebt', p: 0, joker: true, pay: { m: 'cash' } }, 'noJoker');
  s.players[0].jok = 1;
  const j = ok(s, { type: 'payDebt', p: 0, joker: true, pay: { m: 'cash' } });
  assert.equal(j.players[0].money, 1500 - 135); assert.equal(j.players[1].money, 1500 + 270, 'Vermieter bekommt die volle Miete'); assert.equal(j.players[0].jok, 0);
});

test('Drei Kombi-Sterne ergeben einen Joker, 500 RC Kartenumsatz 25 RC Bonus', () => {
  let s = ok(game(), { type: 'roll', p: 0 }, [2, 4]); s.players[0].stars = 2;
  assert.equal(ok(s, { type: 'buy', p: 0, pay: { m: 'mix', cash: 50 } }).players[0].jok, 1);
  s.players[0].spent = 450;
  const c = ok(s, { type: 'buy', p: 0, pay: { m: 'card' } }); assert.equal(c.players[0].spent, 50); assert.equal(c.players[0].acc, 750 - 100 + 25);
});

test('Neues Ziel erreicht: Gehalt und Zinsen landen auf dem Konto', () => {
  let s = game(); s.players[0].pos = 35; s = ok(s, { type: 'roll', p: 0 }, [2, 3]);
  assert.equal(s.players[0].pos, 0); assert.equal(s.players[0].acc, 750 + 200 + 22); assert.equal(R.cashOf(s.players[0]), 750);
});

test('Geldautomat: einmal je Zug, Abheben mit Gebühr, nicht beim Schuldenzahlen', () => {
  const s = game(), a = ok(s, { type: 'atm', p: 0, amount: 200 });
  assert.equal(a.players[0].acc, 540); assert.equal(R.cashOf(a.players[0]), 950); no(a, { type: 'atm', p: 0, amount: -50 }, 'atmUsed');
  assert.equal(ok(s, { type: 'atm', p: 0, amount: -750 }).players[0].acc, 1500);
  no(s, { type: 'atm', p: 0, amount: 745 }, 'noAcc'); no(s, { type: 'atm', p: 0, amount: -751 }, 'noCash'); no(s, { type: 'atm', p: 1, amount: 10 }, 'notNow');
});

test('Netzwerk: Zahlungsart wird bereinigt', () => {
  assert.deepEqual(N.cleanAction({ type: 'buy', pay: { m: 'mix', cash: '55.9', x: 1 } }, 1).pay, { m: 'mix', cash: 55 });
  assert.equal(N.cleanAction({ type: 'buy', pay: { m: 'hack' } }, 1).pay, undefined);
});

test('120 Bot-Partien mit Zahlungsregel: Konto und Bargeld nie negativ, immer ein Ergebnis', () => {
  let stars = 0, atEnd = 0;
  for (let i = 0; i < 120; i++) {
    const { s } = runGame({ seed: 900 + i, world: 'ricorewi', mode: i % 2 ? 'quick' : 'classic', cfg: i % 2 ? {} : { maxRounds: 120 }, players: Array.from({ length: 2 + i % 5 }, (_, k) => ({ name: 'B' + k, bot: ['easy', 'medium', 'hard'][(i + k) % 3] })) },
      (st, act, r) => { st.players.forEach(p => assert.ok(p.acc >= 0 && p.acc <= p.money && Number.isInteger(p.money) && Number.isInteger(p.acc), JSON.stringify(act))); r.events.forEach(e => { if (e.e === 'perk') stars++; }); });
    assert.equal(R.validate(s), '');
    if (s.phase === 'over') atEnd++;
  }
  assert.equal(atEnd, 120); assert.ok(stars > 100);   // jede Partie endet, die Bots nutzen die Boni
});

test('Alte Spielstände ohne Zahlungsregel laufen unverändert weiter', () => {
  const s = JSON.parse(JSON.stringify(game({ wallet: false }))); s.players.forEach(p => { delete p.acc; delete p.stars; delete p.jok; delete p.spent; }); delete s.cfg.wallet;
  assert.equal(R.validate(s), '');
  const n = ok(ok(s, { type: 'roll', p: 0 }, [2, 4]), { type: 'buy', p: 0, pay: { m: 'cash' } });   // voller Preis, kein Rabatt
  assert.equal(n.players[0].money, 1400); assert.ok(!n.players[0].acc);
});
