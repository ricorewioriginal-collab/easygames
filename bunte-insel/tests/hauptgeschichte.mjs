/* Hauptgeschichte: Inselreise (9 Kapitel) + eine Inselgeschichte je Welt in fester Reihenfolge = ein roter Faden.
   Story-Modus: jede geschaffte Welt öffnet die nächste; der Chip oben zeigt immer das nächste Kapitel; Rosi verbindet die Welten.
   Spielt die ganze Kette im Hochformat durch (Akte werden über ihre echten Ziele abgehakt, wo möglich). Aufruf: node bunte-insel/tests/hauptgeschichte.mjs */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
await p.goto(BASE + '/bunte-insel/index.html'); await p.waitForFunction(() => window.__bi, null, { timeout: 90000 }); await p.click('#bStart'); await p.waitForTimeout(800);
const sl = ms => p.waitForTimeout(ms);
const chip = () => p.evaluate(() => ({ t: document.getElementById('qcTitle').textContent, x: document.getElementById('qcText').textContent, hid: document.getElementById('questChip').hidden }));
await p.evaluate(() => { __bi.smode.setMode('story', true); __bi.P.x = 0; __bi.P.z = 20; });
await p.waitForFunction(() => /Kapitel/.test(document.getElementById('qcTitle').textContent), null, { timeout: 30000 }).catch(() => {});
let c = await chip(); ok(/Kapitel 1\/27/.test(c.t), 'Start: Kapitel 1/27 oben (' + c.t + ')');
const order = await p.evaluate(() => __bi.istory.order()), nIs = await p.evaluate(() => BI.INSELSTORY.length); ok(order[0] === 'CITY' && order.length === nIs, 'feste Reihenfolge der Welten: ' + order.join(' → '));
/* Hof-Aufgabe verdrängt die Geschichte nicht mehr (früher stand oben nur „Felder mähen“) */
await p.evaluate(() => { const f = __bi.save.farm || (__bi.save.farm = {}); f.q = { i: 0, p: 0, on: true, rounds: 0, fed: {} }; }); await sl(1500);
c = await chip(); ok(/Kapitel 1\/27/.test(c.t), 'Hof-Aufgabe angenommen: oben bleibt die Hauptgeschichte (' + c.t + ')');
/* Inselreise schaffen → Stadtinsel öffnet sich über den Weg der Geschichte */
await p.evaluate(() => { __bi.story.finish(); }); await p.waitForFunction(() => !__bi.smode.islands().find(i => i.key === 'CITY').lock.on, null, { timeout: 30000 }).catch(() => {});
const city = await p.evaluate(() => { const I = __bi.smode.islands().find(i => i.key === 'CITY'); return { open: __bi.smode.open(I), lockOn: I.lock.on }; });
ok(city.open && !city.lockOn, 'nach der Inselreise ist die Stadtinsel offen (Weg der Geschichte)');
c = await chip(); ok(/Kapitel 10\/27/.test(c.t) && /Großstadt/.test(c.t), 'Chip: Kapitel 10/27 Großstadt (' + c.t + ' – ' + c.x + ')');
/* jede Welt der Reihe nach: vorher gesperrt (Schild nennt die Welt davor), nach der Geschichte der Welt davor offen, Rosi schickt einen weiter */
const chain = await p.evaluate(async () => {
  const b = __bi, out = [], O = b.istory.order(), wait = ms => new Promise(r => setTimeout(r, ms));
  b.save.stk = (b.save.stk || []).filter(id => !b.smode.islands().some(I => I.req.includes(id))); /* Sticker-Weg ausschalten: nur die Geschichte zählt */
  for (let i = 0; i < O.length; i++) {
    const k = O[i], I = b.smode.islands().find(q => q.key === k), d = BI.INSELSTORY.find(q => q.key === k);
    const before = I ? b.smode.open(I) : true;
    const mg = b.istory.mainGoal(BI.STORY.length, BI.STORY.length + BI.INSELSTORY.length), nxt = b.istory.next();
    b.save.inselstory[k] = d.acts.length; /* Welt geschafft */
    const nextKey = O[i + 1], NI = nextKey && b.smode.islands().find(q => q.key === nextKey), txt = NI && __bi.smode.reqText(NI);
    out.push({ k, open: before, goal: mg && mg.key, title: mg && mg.title, next: nxt && nxt.key, nextOpen: NI ? b.smode.open(NI) : true, txt });
  }
  return out;
});
for (const s of chain) { ok(s.open, s.k + ': offen, wenn man dran ist'); ok(s.goal === s.k && s.next === s.k, s.k + ': Chip und Rosi zeigen genau diese Welt (' + s.title + ')'); ok(s.nextOpen, s.k + ' geschafft → nächste Welt offen'); }
/* Gegenprobe: vor der Geschichte der Welt davor bleibt die nächste zu und das Schild sagt warum */
const gate = await p.evaluate(() => { const b = __bi, O = b.istory.order(), k = O[3], d = BI.INSELSTORY.find(q => q.key === O[2]); b.save.inselstory[O[2]] = 0; const I = b.smode.islands().find(q => q.key === k); const r = { open: b.smode.open(I), txt: b.smode.reqText(I), want: d.title }; b.save.inselstory[O[2]] = d.acts.length; return r; });
ok(!gate.open && gate.txt.includes(gate.want), 'Welt bleibt zu, Schild nennt die Geschichte davor: ' + gate.txt.slice(0, 120));
/* Rosi verbindet: Brücken-Text nennt das Weltenlicht der Welt davor */
await p.evaluate(() => { const b = __bi, O = b.istory.order(); for (const k of O.slice(2)) b.save.inselstory[k] = 0; b.istory.bridge(); });
const br = await p.waitForFunction(() => /strahlt hinüber/.test(document.body.innerText) && document.body.innerText, null, { timeout: 20000 }).then(h => h.jsonValue()).catch(() => '');
ok(/Weltenlicht/.test(br) && /strahlt hinüber/.test(br), 'Rosi erzählt, wie das Weltenlicht zur nächsten Welt führt');
/* Freie Welt: alles offen, keine Kapitel oben, kein Rosi-Weiterleiten */
const fr = await p.evaluate(async () => { const b = __bi; b.smode.setMode('free', true); b.P.x = 0; b.P.z = 20; await new Promise(r => setTimeout(r, 1500)); return { allOpen: b.smode.islands().every(I => b.smode.open(I) && !I.lock.on), t: document.getElementById('qcTitle').textContent, hid: document.getElementById('questChip').hidden, hint: b.story.hintLine() }; });
ok(fr.allOpen, 'Freie Welt: alle Welten offen');
ok((fr.hid || !/Kapitel/.test(fr.t)) && !fr.hint, 'Freie Welt: keine Hauptgeschichte oben, keine Story-Tipps (' + (fr.hid ? 'Chip aus' : fr.t) + ')');
ok(!errs.length, 'keine JS-Fehler ' + errs.slice(0, 3).join(' | '));
await browser.close(); console.log(fails ? fails + ' FEHLER' : 'Alles gut ✅'); process.exit(fails ? 1 : 0);
