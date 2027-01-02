// Prüft die Tempo-Regelung mit nachgestellten Geräten: node anmacha-quest-rpg/tests/tempo.mjs
import { Tempo } from '../js/tempo.js';
let fehler = 0; const pruef = (n, ok, x) => { if (!ok) fehler++; console.log(`${ok ? 'ok  ' : 'FEHL'} ${n}${x === undefined ? '' : ' (' + x + ')'}`); };
// ms je Bild aus Spargrad und Auflösung; 60-Hz-Anzeige
const lauf = (t, sek, ms, hz = 60) => { let w = 0, grob = 0, sum = 0, n = 0; for (let s = 0; s < sek;) { const d = Math.max(1000 / hz, ms(t.skala, t.spar)) / 1000; s += d; sum += d; n++; if (t.skala < 1) grob += d; if (t.bild(d)) w++; } return { w, grob, f: n / sum }; };
{ const t = new Tempo(), r = lauf(t, 120, () => 12); pruef('schnelles Gerät bleibt bei voller Schärfe', t.skala === 1 && t.spar === 0 && r.w === 0); }
{ const t = new Tempo(); lauf(t, 60, (k, s) => 22 - s * 3.5); pruef('Sparen ohne Schärfeverlust reicht', t.skala === 1 && t.spar > 0, t.spar); }
{ const t = new Tempo(); lauf(t, 60, k => 5 + 19 * k * k); pruef('langsame Grafik: Auflösung sinkt, aber nie unter 70 %', t.skala < 1 && t.skala >= 0.7, t.skala); }
{ const t = new Tempo(), r = lauf(t, 120, () => 25); pruef('bremst nicht die Grafik, bleibt das Bild scharf', t.skala === 1 && r.grob < 12, r.grob.toFixed(1) + ' s grob'); }
{ const t = new Tempo(); lauf(t, 60, k => 5 + 19 * k * k); const a = t.skala; t.setze('kampf'); lauf(t, 20, () => 12); pruef('Kampf erbt die grobe Auflösung nicht', t.skala === 1); t.setze('feld'); pruef('Feld behält seine', t.skala === a); lauf(t, 60, () => 10); pruef('wird es leichter, kommt die Schärfe zurück', t.skala === 1, t.skala); }
{ const t = new Tempo(); lauf(t, 10, () => 12); for (let i = 0; i < 20; i++) { t.bild(0.3); lauf(t, 2, () => 12); t.bild(0.15); } pruef('Ladehänger senken nichts', t.skala === 1 && t.spar === 0); }
{ const t = new Tempo(); lauf(t, 60, k => 140 * k * k); pruef('auch sehr langsame Geräte werden entlastet', t.skala === 0.7, t.skala); }
{ const t = new Tempo(); lauf(t, 30, k => 5 + 14 * k * k); const r = lauf(t, 300, k => 5 + 14 * k * k); pruef('kein ständiges Hin und Her', r.w < 24, r.w + ' Wechsel in 5 min'); }
process.exit(fehler ? 1 : 0);
