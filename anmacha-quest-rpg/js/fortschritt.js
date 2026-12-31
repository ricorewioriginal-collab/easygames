/* Aetherion – Fortschritt: Was fehlt noch für 100 %? Jede Zeile: Name, erreicht, Ziel, Hinweis wo. */
import { ENEMIES, BEUTE } from './data.js'; import { SCHATZ, PUNKT } from './weltdaten.js'; import { AUFTRAG, ARENA } from './orte2.js'; import { PRUEF, DUNG, RAUM } from './raeume.js'; import { ZIEL, ziel } from './story.js'; import { ACH } from './erfolge.js'; import { punkte, MAX, tipps } from './insel.js';
const URALT = ['a7', 'g11', 'r10', 'l9', 'f11', 'v11', 'k9', 'w7', 't11'];
const UN = { a7: 'Gezeitengrotte', g11: 'Echogruft', r10: 'Rosenhain', l9: 'Versunkene Bibliothek', f11: 'Frostzinne', v11: 'Glutschlund', k9: 'Thalvara', w7: 'Himmelswrack', t11: 'Turm der Stille' };
// Schreine: Geist → [Ort, Wegbeschreibung]
export const SCHREIN = { stein: ['s_stein', 'südöstlich von Hafenau, am Weg zur Küste'], moos: ['s_moos', 'südwestlich von Rosenweiler'], glut: ['s_glut', 'südlich von Aschgrund'], welle: ['s_welle', 'Insel im Südmeer, nur mit dem Boot'], sturm: ['s_sturm', 'nordöstlich von Hohenfrost'], licht: ['s_licht', 'Insel ganz im Nordwesten, nur mit dem Boot'], schatten: ['s_schatten', 'Südostinsel bei Jubelhafen, nur mit dem Boot'] };
const n = (a, max) => Math.max(0, Math.min(max, a | 0));
export function fortschritt(S) {
  const f = S.flags, Z = [];
  const zl = ZIEL.filter(z => f[z[0]]).length, z = ziel(f);
  Z.push({ id: 'story', n: 'Hauptgeschichte', hat: zl, max: ZIEL.length, wo: z ? 'Nächstes Ziel: ' + z[1] : 'Alles erzählt. Danke fürs Zuhören!' });
  Z.push({ id: 'erinn', n: 'Erinnerungssplitter', hat: n(S.erinn, 10), max: 10, wo: 'Versteckte Truhen in Höhlen und Häusern. Der Höhlenplan im Menü zeigt, wo noch Truhen zu sind.' });
  const fehl = Object.keys(SCHREIN).filter(g => !S.geister[g]);
  Z.push({ id: 'geister', n: 'Kapselgeister', hat: 7 - fehl.length, max: 7, wo: fehl.length ? 'Noch offen: ' + fehl.map(g => `${PUNKT[SCHREIN[g][0]].n} (${SCHREIN[g][1]})`).join(' · ') : 'Alle sieben Schreine gelöst.' });
  const ur = URALT.filter(k => !f[`t_${k}_1`]);
  Z.push({ id: 'uralt', n: 'Uralte Waffen', hat: 9 - ur.length, max: 9, wo: ur.length ? 'Morscher Boden in: ' + ur.map(k => UN[k]).join(', ') : 'Alle neun gefunden.' });
  const pr = PRUEF.filter(k => !f['r_' + k]);
  Z.push({ id: 'pruef', n: 'Prüfkammern', hat: 9 - pr.length, max: 9, wo: pr.length ? 'Rätsel offen in: ' + pr.map(k => DUNG[RAUM[k].d].n).join(', ') : 'Alle neun Rätsel gelöst.' });
  Z.push({ id: 'schatz', n: 'Glanzschätze', hat: SCHATZ.filter((_, i) => f['sz_' + i]).length, max: SCHATZ.length, wo: 'Es funkelt in der Landschaft, vier liegen auf offener See und vier am Meeresgrund (abtauchen). In der Nähe zeigt die Minikarte sie in Gold.' });
  Z.push({ id: 'eier', n: 'Dracheneier', hat: f.wunsch ? 8 : n(S.items.drachenei, 8), max: 8, wo: f.wunsch ? 'Der Wunsch ist erfüllt.' : 'Bei Bossen, in Truhen und bei Leuten am Meer. Alle acht bringst du zur Drachenhüterin in Muschelruh.' });
  const B = Object.keys(BEUTE), bf = B.filter(b => !f['be_' + b]);
  Z.push({ id: 'beute', n: 'Boss-Beute', hat: B.length - bf.length, max: B.length, wo: bf.length ? 'Noch nicht besiegt: ' + bf.slice(0, 6).map(b => ENEMIES[b]?.n || b).join(', ') + (bf.length > 6 ? ' …' : '') : 'Jeder Boss hat seine Beute abgegeben.' });
  const A = AUFTRAG.filter(a => f['q_' + a.id] === 3).length;
  Z.push({ id: 'auftrag', n: 'Aufträge', hat: A, max: AUFTRAG.length, wo: 'Schwarzes Brett in Lindmark, die drei Herrscherinnen und Leute in allen Städten.' });
  const E = Object.values(ENEMIES).filter(e => !e.boss), ek = E.filter(e => S.kills[e.id]).length;
  Z.push({ id: 'bestien', n: 'Bestiarium', hat: ek, max: E.length, wo: 'Jede Gegnerart einmal besiegen. Das Journal zeigt, wer noch fehlt.' });
  Z.push({ id: 'tiefe', n: 'Tiefe der Echos', hat: S.best.grund ? 99 : n(S.best.tiefe, 99), max: 99, wo: 'Eingang in Lindmark bei Torhüterin Ode. Auf Ebene 99 wartet der Äonendrake.' });
  Z.push({ id: 'insel', n: 'Insel Neuklang', hat: punkte(S), max: MAX, wo: S.flags.insel_fest ? 'Alle Häuser stehen, alle sind da, das Fest ist gefeiert.' : tipps(S)[0] || 'Später auf deiner Reise: Sobald du ein Boot hast, wartet im Nordosten eine leere Insel.' });
  Z.push({ id: 'arena', n: 'Arena', hat: n(S.best.arena, ARENA.length), max: ARENA.length, wo: 'Kampfmeisterin Runa am Schlossplatz von Lindmark.' });
  Z.push({ id: 'erfolge', n: 'Erfolge', hat: ACH.filter(a => { try { return !!a[4](S); } catch (e) { return false; } }).length, max: ACH.length, wo: 'Alle Erfolge stehen auch in der Spielanleitung.' });
  return Z;
}
export const prozent = S => { const Z = fortschritt(S); return Math.floor(Z.reduce((s, z) => s + Math.min(1, z.hat / z.max), 0) / Z.length * 100); };
// Ein kurzer Tipp für das HUD, wenn die Geschichte durch ist
export const naechstes = S => { const Z = fortschritt(S).filter(z => z.hat < z.max && z.id !== 'erfolge' && z.id !== 'story'); return Z.length ? `${prozent(S)} % · ${Z[0].n}: ${Z[0].hat} von ${Z[0].max}` : '100 %! Mehr gibt es nicht. Oder doch: ein Neues Lied.'; };
