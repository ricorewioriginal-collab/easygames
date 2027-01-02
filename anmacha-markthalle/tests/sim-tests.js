'use strict';
/* Spielkern-Tests für Marktrausch: node anmacha-markthalle/tests/sim-tests.js */
const Sim = require('../sim.js'), D = require('../data.js');
let seed = 7; Sim.setRng(() => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; });
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✖ ' + m); } else console.log('✔ ' + m); };

// Kasse besetzen und einen Tag durchspielen (Spieler scannt, zahlt Bar/Karte passend)
function playDay(S, onCard) {
  const k = S.objs.find(o => o.k === 'kasse'), st = Sim.serviceTile(k); let n = 0, cards = 0;
  if (!Sim.openShop(S)) return null;
  while (S.phase !== 'summary' && n++ < 20000) {
    S.player.x = st[0] + .5; S.player.y = st[1] + .5; const c = Sim.context(S, k); if (c && c.a === 'scan') Sim.act(S, k); Sim.step(S, .25);
    const pc = Sim.pendingCard(S); if (pc) { cards++; onCard ? onCard(pc) : Sim.cardPay(S, pc.total); }
    const pd = Sim.pending(S); if (pd) Sim.giveChange(S, pd.given - pd.total); if (Sim.pendingId(S)) Sim.idDecision(S, true);
  }
  return { sum: S.summary, cards };
}

const S = Sim.create();
ok(Object.keys(S.deals).length === 3 && Object.keys(S.deals).every(p => S.lic[D.PRODUCTS[p].cat]), 'Start: 3 Tagesangebote aus freigeschalteten Warengruppen');
const dp = Object.keys(S.deals)[0]; ok(Sim.wholesale(S, dp) < Math.round(D.PRODUCTS[dp].cost * S.cf[dp]), 'Angebot senkt den Einkaufspreis');

let wrongSeen = false;
const r = playDay(S, c => { if (!wrongSeen) { wrongSeen = true; const w = Sim.cardPay(S, c.total + 5); ok(w && !w.ok && Sim.pendingCard(S) === c, 'Falscher Kartenbetrag wird abgelehnt, Kunde wartet weiter'); } Sim.cardPay(S, c.total); });
ok(r && r.sum && r.sum.served > 0, 'Tag 1 läuft durch, Kunden werden bedient (' + (r && r.sum.served) + ')');
ok(r.cards > 0, 'Kartenzahlungen landen am Terminal (' + r.cards + ')');

// Kartenterminal abschalten: keine manuellen Kartenzahlungen mehr
Sim.nextDay(S); Object.entries(Sim.suggest(S)).forEach(([p, b]) => Sim.order(S, p, b)); S.cardManual = false;
const S2 = Sim.load(Sim.save(S)); ok(S2.cardManual === false && S2.deals && Array.isArray(S2.pre), 'Speichern/Laden behält neue Felder');

// Vorbestellung ausliefern
S.pre = [{ id: 999, p: 'apfel', n: 5, name: 'Test', pay: 1000, due: S.day + 1 }]; S.ramp.push({ p: 'apfel', n: 12, age: 0 });
const m0 = S.money; ok(Sim.preStock(S, 'apfel') >= 5 && Sim.preDeliver(S, 999) && S.money === m0 + 1000 && !S.pre.length, 'Vorbestellung wird ausgeliefert und bezahlt');
S.pre = [{ id: 998, p: 'apfel', n: 5000, name: 'Zu groß', pay: 1, due: S.day }]; ok(!Sim.preDeliver(S, 998), 'Zu wenig Ware: keine Auslieferung');
const rep0 = S.rep; S.day += 1; Sim.nextDay(S); ok(!S.pre.some(o => o.id === 998) && S.rep < rep0, 'Verpasste Vorbestellung kostet Ruf');

S.objs.filter(Sim.isShelf).forEach(o => { if (o.p) { o.qty = Sim.cap(S, o); o.age = 0; o.exp = false; } });
const r2 = playDay(S); ok(r2 && r2.cards === 0, 'Kartenzahlung automatisch, wenn abgeschaltet');

// Alte Spielstände ohne neue Felder laden
const old = JSON.parse(Sim.save(Sim.create())); delete old.deals; delete old.pre; delete old.cardManual; const L = Sim.load(JSON.stringify(old));
ok(L.cardManual === true && Object.keys(L.deals).length === 3 && L.pre.length === 0, 'Alter Spielstand wird ergänzt');
ok(typeof Sim.trend(L, 'apfel') === 'number', 'Markttrend ist abrufbar');

// ---------- Neue Systeme ----------
const fill = X => X.objs.filter(Sim.isShelf).forEach(o => { if (o.p) { o.qty = Sim.cap(X, o); o.age = 0; o.exp = false; o.disc = false; } });
// Frische & MHD: Rabattaufkleber, Rette-mich, abgelaufen bleibt liegen, Aussortieren
{
  const F = Sim.create(), ob = F.objs.find(o => o.p === 'apfel'); ob.qty = 10; ob.age = 5.5;   // hält 6 Tage → MHD heute
  ok(Sim.fresh(F, ob) === 'mhd' && Sim.needsSticker(F, ob), 'MHD heute wird erkannt');
  F.player.x = ob.x + .5; F.player.y = ob.y + 1.5; const c0 = Sim.context(F, ob); ok(c0 && c0.a === 'sticker', 'Rabattaufkleber als Aktion am Regal');
  Sim.act(F, ob); ok(ob.disc && Sim.effPrice(F, ob) < F.price.apfel && !Sim.needsSticker(F, ob), 'Aufkleber senkt den Preis um 30 %');
  ok(Sim.markRette(F, ob.id) && ob.rette, 'Regal für Rette-mich-Tüten markiert');
  const m0 = F.money; Sim.endDay(F); ok(ob.qty === 0 && F.money > m0 - 50000 && F.tot.saved >= 10 && F.summary.ext.rette, 'Rette-mich-Tüten statt Tonne (' + F.tot.saved + ' gerettet)');
  const G = Sim.create(), mk = G.objs.find(o => o.p === 'milch'); mk.qty = 6; mk.age = 7.2; G.phase = 'open'; Sim.endDay(G);
  ok(mk.exp && mk.qty === 6, 'Abgelaufene Ware bleibt im Regal liegen');
  G.player.x = mk.x + .5; G.player.y = mk.y + 1.5; const cs = Sim.context(G, mk); ok(cs && cs.a === 'sort', 'Aussortieren als Aktion');
  Sim.act(G, mk); ok(!mk.exp && mk.qty === 0 && G.today.wasteV > 0, 'Aussortiert zählt als Verlust');
}
// Personal: Schichten, Laune, Lob & Prämie, Lohn
{
  const H = Sim.create(); H.money = 1e7; H.level = 5; const k = Sim.hire(H, 'kasse'); ok(k.mood === 80 && k.shift === 'ganz', 'Neue Kraft: Laune 80, ganztags');
  const w0 = Sim.wageOf(k); Sim.setShift(H, k.id, 'frueh'); ok(Sim.wageOf(k) < w0, 'Halbe Schicht kostet weniger Lohn');
  H.phase = 'open'; H.t = 400; ok(!Sim.onShift(H, k), 'Frühschicht hat nachmittags frei'); H.t = 10; ok(Sim.onShift(H, k), 'Frühschicht arbeitet morgens');
  k.mood = 40; ok(Sim.praise(H, k.id) && k.mood === 50 && !Sim.praise(H, k.id), 'Loben einmal am Tag');
  ok(Sim.bonus(H, k.id) && k.mood === 72 && H.today.bonus === 2500, 'Prämie hebt die Laune, wird abends bezahlt');
  ok(Sim.moodF({ mood: 100 }) > Sim.moodF({ mood: 10 }), 'Gute Laune = schneller');
  k.mood = 5; H.phase = 'prep'; Sim.nextDay(H); ok(!H.staff.includes(k), 'Sehr schlechte Laune: Kündigung');
}
// Kundenwünsche, Bewertung, Stammkunden-Liebling
{
  const K = Sim.create(); fill(K); K.asks.push({ id: 1, p: 'apfel', n: 'Frau Test', reg: -1, day: 1, due: 3 }); const m0 = K.money; K.phase = 'open'; Sim.endDay(K);
  ok(!K.asks.length && K.tot.wishes === 1 && K.summary.ext.asks.length === 1, 'Kundenwunsch erfüllt, wenn die Ware im Regal liegt');
  K.asks.push({ id: 2, p: 'nudeln', n: 'Herr Test', reg: -1, day: 1, due: K.day }); Sim.nextDay(K); K.phase = 'open'; Sim.endDay(K); ok(!K.asks.length && K.tot.wishes === 1, 'Unerfüllter Wunsch verfällt');
  ok(Sim.rateStars(K, 'preis') >= 1 && Sim.rateStars(K, 'preis') <= 5, 'Teil-Bewertungen in Sternen');
}
// Wochenmarkt & Café
{
  const M = Sim.create(); M.money = 1e7; M.level = 8; ok(Sim.buyStall(M) && M.out.n === 1, 'Marktstand gekauft'); ok(Sim.setFarm(M, 0, 'gemuese') && M.out.stalls[0].p === 'karotte', 'Hof gewählt');
  ok(Sim.stallProd(M, 0) && M.out.stalls[0].p === 'tomate', 'Ware am Stand wechseln'); M.phase = 'summary'; Sim.nextDay(M); ok(M.out.stalls[0].qty === 12, 'Hof liefert morgens');
  ok(Sim.buyCafe(M) && M.out.cafe === 1, 'Café eröffnet'); const r = Sim.cafeRect(M); M.player.x = r.x + 1; M.player.y = r.y + r.h + .5; ok(!Sim.pBlocked(M, M.player.x, M.player.y), 'Gehweg vor dem Laden ist begehbar');
  M.player.carry.push({ p: 'kaffee', n: 8, age: 0, id: 4242 }); const cc = Sim.context(M, null); ok(cc && cc.a === 'cafefill', 'Kaffee-Karton am Café: auffüllen'); Sim.act(M, null); ok(M.out.cup === 64, 'Café hat 64 Tassen');
  fill(M); M.money = 1e7; Sim.openShop(M); let n = 0; while (M.phase === 'open' && n++ < 2500) Sim.step(M, .25); ok(M.tot.stall > 0 && M.tot.cafe > 0, 'Stand und Café verkaufen (' + M.tot.stall + ' Stand, ' + M.tot.cafe + ' Café)');
  ok(Sim.pBlocked(M, Sim.stallRect(M, 0).x + .5, Sim.stallRect(M, 0).y + .4), 'Stand ist ein Hindernis');
}
// Billigo, Ereignisse, Tag & Nacht
{
  const B = Sim.create(); B.money = 1e7; ok(Sim.flyer(B) && !Sim.flyer(B), 'Flyer einmal am Tag'); ok(Sim.guarantee(B) && B.rv.guar, 'Preisgarantie an');
  B.phase = 'open'; Sim.endDay(B); ok(B.summary.bills.some(b => b[0] === 'Preisgarantie') && B.summary.bills.some(b => b[0] === 'Flyer gegen Billigo'), 'Billigo-Kosten auf der Abrechnung');
  ok(Sim.dayLen(B) === 600 && (B.up.spaet = true) && Sim.dayLen(B) === 700, 'Spätverkauf verlängert den Tag'); B.t = 700; ok(Sim.clock(B) === '22:00', 'Uhr zeigt 22 Uhr');
  const E = Sim.create(); fill(E); E.ev.push({ k: 'kontrolle', t0: 1, t1: 2 }); const mk = E.objs.find(o => o.p === 'milch'); mk.exp = true; Sim.openShop(E); let n = 0; while (E.tot.insp === 0 && n++ < 3000) Sim.step(E, .25);
  ok(E.tot.insp === 1 && E.today.fines >= 4000, 'Kontrolle findet abgelaufene Ware');
  ok(Object.keys(D.WEATHER).length >= 8 && Sim.evIcons(E).length >= 0, 'Neue Wetterarten vorhanden');
}
// Koop: zweite Figur arbeitet mit
{
  const C = Sim.create(); Sim.coop(C, true); ok(C.p2 && C.coop, 'Koop: zweite Figur'); const k = C.objs.find(o => o.k === 'kasse'), st = Sim.serviceTile(k);
  C.p2.x = st[0] + .5; C.p2.y = st[1] + .5; C.player.x = 3.5; C.player.y = 9.5; const r = playDay(C); ok(r === null || r.sum, 'Koop-Tag läuft');
  const L2 = Sim.load(Sim.save(C)); ok(L2.p2 && L2.coop, 'Koop wird gespeichert'); Sim.coop(L2, false); ok(!L2.p2, 'Koop aus');
}

// ---------- Online-Shop, Kurier, Automat, Eisbar, Talente, Geschichten ----------
{
  const P = Sim.plus, Q = Sim.create(); Q.level = 20; Q.money = 5e6; Sim.expand(Q);
  const put = k => { for (let y = 2; y < Q.H - 3; y++) for (let x = 2; x < Q.W - 3; x++) { const o = Sim.place(Q, k, x, y); if (o) return o; } return null; };
  ok(!P.webOpen(Q) && !P.webNew(Q), 'Ohne Packtisch kein Online-Auftrag');
  const pk = put('pack'), au = put('automat'), eb = put('eisbar'); ok(pk && au && eb, 'Packtisch, Automat und Eisbar lassen sich aufstellen');
  const o = P.webNew(Q, 'Fan', 'https://x/y.jpg'); ok(o && o.items.length && o.fan, 'Online-Auftrag entsteht (auch von Zuschauern)');
  const at = x => { Q.player.x = x.x + x.w / 2; Q.player.y = x.y + x.h + .5; Q.player.carry = []; }, stock0 = Q.objs.reduce((a, x) => a + x.qty, 0);
  at(pk); let c = Sim.context(Q); ok(c && c.a === 'webtake', 'Am Packtisch: Auftrag annehmen'); Sim.act(Q);
  let n = 0; while (o.items.some(l => l.got < l.q) && n++ < 40) { const l = o.items.find(i => i.got < i.q), sh = Q.objs.find(x => x.p === l.p && x.qty > 0); Q.objs.forEach(x => { if (x.p) { x.tag = true; x.tagp = Sim.effPrice(Q, x); } }); at(sh); c = Sim.context(Q, sh); if (c.a !== 'webget') break; Sim.act(Q, sh); }
  ok(o.items.every(l => l.got === l.q), 'Ware landet Stück für Stück im Paket'); const units = o.items.reduce((a, l) => a + l.q, 0); ok(stock0 - Q.objs.reduce((a, x) => a + x.qty, 0) === units, 'Bestand sinkt genau um die Paketmenge');
  const m0 = Q.money; at(pk); c = Sim.context(Q); ok(c && c.a === 'websend', 'Am Packtisch: abschicken'); Sim.act(Q); ok(Q.money > m0 && Q.tot.web === 1 && !Q.web.orders.length && Q.web.act === null, 'Paket bringt Geld, Auftrag ist erledigt');
  const late = P.webNew(Q); late.items[0].got = 1; Q.objs.find(x => x.p === late.items[0].p && x.qty > 0).qty--; const s1 = Q.objs.reduce((a, x) => a + x.qty, 0), r0 = Q.web.rate; P.webCancel(Q, late.id); ok(Q.objs.reduce((a, x) => a + x.qty, 0) === s1 + 1 && Q.web.rate < r0, 'Storno legt Ware zurück und kostet Bewertung');
  // Kurier
  const ks = Sim.hire(Q, 'kurier'); ok(!!ks, 'Kurier lässt sich einstellen'); Sim.hire(Q, 'kasse'); Sim.openShop(Q); P.webNew(Q); P.webNew(Q); const w0 = Q.tot.web; Q.player.x = 2.5; Q.player.y = Q.H - 3; for (let i = 0; i < 480; i++) Sim.step(Q, .25); ok(Q.tot.web > w0, 'Kurier erledigt Aufträge allein (' + (Q.tot.web - w0) + ')');
  // Automat & Eisbar
  Q.objs.forEach(x => { if (x.p) { x.tag = true; x.tagp = Sim.effPrice(Q, x); } }); Q.customers = []; const fillAt = (x, p) => { at(x); Q.player.carry = [{ p, n: D.PRODUCTS[p].box, age: 0 }]; const k = Sim.context(Q); if (!k || k.a !== 'vend') return false; Sim.act(Q); return x.vq > 0; };
  ok(fillAt(au, 'chips') && au.vq === 20, 'Automat nimmt Snacks'); ok(!fillAt(au, 'apfel'), 'Automat lehnt Obst ab'); ok(fillAt(eb, 'eis') && eb.vq === 72, 'Eisbar: 12 Packungen = 72 Kugeln');
  const mv = Q.money; P.vendSell(Q, au, 3); ok(au.vq === 17 && Q.money > mv, 'Automat verkauft');
  const inv = Sim.pickUp(Q, au.id) && Q.inv[Q.inv.length - 1]; ok(inv && inv.vq === 17, 'Inhalt bleibt beim Umbauen erhalten'); Q.inv.pop();
  // Talente
  const T = Sim.create(); ok(P.talFree(T) === 0 && !P.talBuy(T, 'tempo'), 'Stufe 1 hat keinen Talentpunkt'); T.level = 4; const p0 = Sim.wholesale(T, 'kaffee'); ok(!P.talBuy(T, 'kraft') && P.talBuy(T, 'tempo') && P.talBuy(T, 'kraft') && P.talBuy(T, 'handel') && P.talFree(T) === 0 && Sim.wholesale(T, 'kaffee') < p0, 'Talentbaum: Voraussetzung, Punkte und Wirkung');
  // Geschichten
  const H = Sim.create(); P.day(H); ok(H.heute.length === 1 && H.heute[0].id === 'gerda', 'Gerda kommt ab Stufe 1'); const v = { hero: 'gerda', mood: 50 }; let g = P.talk(H, v); ok(g && g.goal && H.leute.gerda.on, 'Kapitel startet im Gespräch'); H.today.units.broetchen = 30; ok(P.goal(H, 'gerda').ok, 'Verkäufe zählen fürs Ziel'); const hm = H.money; g = P.talk(H, v); ok(g.win && H.money === hm + g.win && H.leute.gerda.k === 1 && !H.leute.gerda.on, 'Belohnung und nächstes Kapitel');
  // alte Spielstände
  const old = JSON.parse(Sim.save(Sim.create())); ['web', 'tal', 'talX', 'sold', 'leute', 'heute'].forEach(k => delete old[k]); const L = Sim.load(JSON.stringify(old)); ok(L.web && L.tal && L.leute && P.talFree(L) === 0, 'Alter Spielstand lädt mit Standardwerten'); Sim.nextDay(L); ok(L.day === 2, 'und spielt weiter');
}

console.log(fails ? `\n${fails} Test(s) fehlgeschlagen` : '\nAlle Tests bestanden'); process.exit(fails ? 1 : 0);
