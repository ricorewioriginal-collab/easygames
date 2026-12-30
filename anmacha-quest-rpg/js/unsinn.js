/* Aetherion – spielbarer Unsinn: Knopf im Labor, Ziege Gerlinde, Kiesel Konrad, Wettstarren, Echo, das Schild ohne Inhalt.
   Aufruf über LEUTE-Eintrag { spass: 'name' }; Modelle für Dinge über { modell: 'name' }. */
import * as T from 'three';
import * as L from './logic.js';
import { Arch, PI, dispose } from './kit.js';
import { ITEMS, GEAR } from './data.js';
import { btn, el } from './nav.js';
import { cfg, saveCfg } from './save.js';
export const ZIEGEN = 7;
const F = X => X.S.flags, sag = (X, wer, t) => X.ui.talk(wer, t), zahl = X => Object.keys(F(X)).filter(k => k.startsWith('zg_')).length;
function gib(X, i, n = 1) { L.addItem(X.S, i, n); X.snd('item'); X.ui.toast(`${ITEMS[i].n}${n > 1 ? ' ×' + n : ''} erhalten!`, 'stern', 'gold'); }
function ring(X, g) { L.addGear(X.S, g); X.G.audio.jingle?.('fund'); X.ui.toast(`${GEAR[g].n} erhalten!`, 'stern', 'gold'); }
const groesse = (X, k) => X.party.forEach(f => { f.mesh.userData.norm ??= f.mesh.scale.clone(); f.mesh.scale.copy(f.mesh.userData.norm).multiplyScalar(k); });
const bunt = (X, n = 60) => { const p = X.p; for (let i = 0; i < n; i++) X.fx.p(1, p.x + (Math.random() - 0.5) * 5, p.y + 3 + Math.random() * 2, p.z + (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 2, 1 + Math.random() * 2, (Math.random() - 0.5) * 2, 1.8, 0.22, ['#ff5a7a', '#ffd84a', '#5ad8ff', '#8aff7a', '#c88aff'][i % 5], 1, 3); };
/* ---------- Der Knopf: jedes Drücken eskaliert, beim zehnten Mal gibt er auf */
const KNOPF = [
  X => sag(X, 'Knopf', 'Klick.'),
  async X => { bunt(X); X.snd('geloest'); await sag(X, 'Knopf', 'Klick. Es regnet Konfetti. Silas nennt das „Notfallkonfetti“.'); },
  async X => { groesse(X, 0.42); X.snd('heal'); await sag(X, 'Knopf', 'Klick. Alles ist plötzlich sehr groß. Oder ihr seid sehr klein. Es hält, bis ihr den Raum verlasst.'); },
  async X => { groesse(X, 1.5); X.beben(0.5); await sag(X, 'Knopf', 'Klick. Zu viel. Eindeutig zu viel.'); },
  async X => { groesse(X, 1); for (let i = 0; i < 6; i++) { X.fx.ring(X.p.x, 0.4 + i * 0.3, X.p.z, 2 + i, ['#ff5a7a', '#ffd84a', '#5ad8ff'][i % 3], { d: 0.9 }); X.snd('ton' + i % 4); await new Promise(r => setTimeout(r, 150)); } await sag(X, 'Knopf', 'Klick. Jetzt ist das hier eine Tanzfläche. Bitte nicht setzen.'); },
  async X => { X.beben(1); X.snd('explosion-1'); await sag(X, 'Pim', 'WER WAR DAS?'); await sag(X, 'Knopf', '…'); },
  async X => { X.S.gold += 1; X.ui.toast('+1 Gold', 'gold'); await sag(X, 'Knopf', 'Klick. Ein einzelnes Goldstück fällt heraus. Es ist warm.'); },
  async X => { X.ui.toast('-1 Gold', 'gold'); X.S.gold = Math.max(0, X.S.gold - 1); await sag(X, 'Knopf', 'Klick. Er wollte es zurück.'); },
  X => sag(X, 'Knopf', 'Unter dem Knopf klappt ein winziges Schild auf: „Bitte. Ich habe Familie.“')
];
const S_ = {
  async knopf(X) {
    const f = F(X), n = f.knopf || 0; if (n > KNOPF.length) return sag(X, 'Knopf', 'Der Knopf ist jetzt an deinem Finger. Hier ist nur noch ein Loch mit dem Schild „Danke“.');
    if (!await X.ui.frage(n ? `Noch einmal drücken? (bisher ${n}-mal)` : 'Ein roter Knopf. Darunter steht: „NICHT DRÜCKEN. – S.“ Drücken?')) return; f.knopf = n + 1; X.snd('schalter');
    if (n < KNOPF.length) return KNOPF[n](X); bunt(X, 90); await sag(X, 'Knopf', 'Klick. Der Knopf löst sich, hüpft einmal und bleibt an deiner Hand kleben. Er wirkt erleichtert.'); X.ui.talkZu(); ring(X, 'x_knopf');
  },
  /* ---------- Gerlinde: sieben unmögliche Orte, eine Ziege */
  async ziege(X, n) {
    const f = F(X), k = 'zg_' + X.id; if (f[k]) return; f[k] = 1; const z = zahl(X); X.snd('schwung'); await sag(X, 'Gerlinde', n.x2.sagt);
    X.fx.dust(n.X, X.boden(n.X, n.Z), n.Z, 16, 1.4); n.f.hops = 1; await new Promise(r => setTimeout(r, 420)); X.npc.splice(X.npc.indexOf(n), 1); n.f.dispose(); await sag(X, '', `Die Ziege ist weg. Nur ein Zettel liegt da: „Gerlinde war hier. ${z} von ${ZIEGEN}.“`); X.ui.talkZu();
    if (z < ZIEGEN) return gib(X, ['trank2', 'honig', 'elixier', 'trank3', 'sfrucht', 'elixier'][z - 1], 1);
    cfg.dickfrei = true; cfg.dick = true; saveCfg(); ring(X, 'x_ziege'); await sag(X, '', 'Auf der Rückseite steht: „Du hast einen richtigen Dickkopf. Respekt.“ Ab jetzt gibt es unter Einstellungen den Dickkopf-Modus. Er ist schon an.'); X.ui.talkZu(); await X.partyNeu();
  },
  /* ---------- Konrad: ein Kiesel will auf den Berg */
  async kiesel(X, n) {
    const f = F(X); await sag(X, 'Konrad', 'Psst. Hier unten. Nein, tiefer. Ja, der Kiesel.'); await sag(X, 'Konrad', 'Ich bin vor neuntausend Jahren von einem Berg gerollt. Ich habe mich kurz umgedreht, und zack, Meer. Meine Familie macht sich bestimmt schon Sorgen.');
    if (!await X.ui.frage('Kiesel Konrad einstecken und irgendwann zum Kranichgrat bringen?')) return sag(X, 'Konrad', 'Kein Problem. Ich habe Zeit. Es ist quasi das Einzige, was ich habe.'); f.konrad = 1; X.npc.splice(X.npc.indexOf(n), 1); n.f.dispose(); X.ui.toast('Kiesel Konrad reist jetzt mit', 'stern', 'gold');
  },
  async kieselheim(X, n) {
    const f = F(X); if (f.konrad === 2) return sag(X, 'Konrad', 'Sie haben nicht gemerkt, dass ich weg war. Neuntausend Jahre! Ich liebe sie trotzdem.'); if (!f.konrad) return sag(X, '', 'Ein Häufchen Kiesel, liebevoll nach Größe sortiert. In der Mitte ist eine Lücke. Irgendwie sieht sie traurig aus.');
    await sag(X, 'Konrad', 'Da! DA! Das sind sie! Setz mich ab. Nein, weiter links. Noch ein Stück. Zu weit. Zurück.'); const i = await X.ui.wahl(['Einen Millimeter nach links', 'Einfach fallen lassen', 'Feierlich ablegen'], { zurueck: 2 }); await sag(X, 'Konrad', ['Perfekt. Du hast Hände wie ein Gletscher.', 'AUTSCH. Gut, so bin ich damals auch gegangen.', 'Du hast dich verbeugt. Vor einem Kiesel. Ich weine gleich, und ich habe keine Augen.'][i ?? 2]);
    f.konrad = 2; const p = new T.Mesh(new T.DodecahedronGeometry(0.15, 0), new T.MeshStandardMaterial({ color: '#c8d4e4', roughness: 0.6 })); p.userData.own = p.userData.ownMat = 1; p.position.set(n.X, X.boden(n.X, n.Z) + 0.12, n.Z); X.scene.add(p); X.zus.push(p); X.ui.talkZu(); X.fx.element('light', n.X, X.boden(n.X, n.Z) + 0.4, n.Z, 1.4); ring(X, 'x_kiesel');
  },
  /* ---------- Echo mit eigener Meinung */
  async echo(X) {
    const f = F(X), R = [['HALLO!', 'Hallo … hallo … ach, du schon wieder.'], ['IST DA JEMAND?', 'Nein … nein … nein.'], ['ICH BIN DER GRÖSSTE!', 'Hahaha … haha … Entschuldigung.']]; const i = await X.ui.wahl([...R.map(r => r[0]), 'Leise sein'], { t: 'Was rufst du ins Tal?', zurueck: 3 }); if (i == null || i > 2) { await sag(X, 'Echo', '…'); return sag(X, 'Echo', 'Du kannst ruhig etwas sagen. Es ist einsam hier.'); }
    X.snd('ton' + (i + 1)); X.beben(0.25); await sag(X, 'Aren', R[i][0]); await sag(X, 'Echo', R[i][1]); f['echo' + i] = 1; if (f.echo0 && f.echo1 && f.echo2 && !f.echo) { f.echo = 1; await sag(X, 'Echo', 'Weißt du was? Du bist der Erste, der dreimal gerufen hat. Hier. Das hat mal jemand fallen lassen. Ich hatte nie Hände, um es aufzuheben.'); X.ui.talkZu(); gib(X, 'sfrucht', 2); }
  },
  /* ---------- Hier ist nichts */
  async nichts(X) {
    const f = F(X), n = f.nichts = (f.nichts || 0) + 1, Z = ['Hier ist nichts.', 'Hier ist immer noch nichts.', 'Wirklich. Geh weiter. Schöne Aussicht da drüben.', 'Du liest das Schild jetzt zum vierten Mal. Das Schild wird langsam nervös.']; if (n <= Z.length) return sag(X, 'Schild', Z[n - 1]); if (n > 5) return sag(X, 'Schild', 'JETZT ist hier wirklich nichts mehr.');
    await sag(X, 'Schild', 'Na gut! NA GUT! Unter dem Schild liegen 7 777 Gold. Bist du jetzt zufrieden?'); X.ui.talkZu(); X.S.gold += 7777; X.snd('truhe'); X.ui.toast('+7 777 Gold', 'gold', 'gold'); bunt(X);
  },
  /* ---------- Wettstarren: zwölf Sekunden nichts anfassen */
  async starren(X) {
    const f = F(X); if (!await X.ui.frage(f.starren ? 'Revanche gegen Kuno? (Nichts drücken, nichts berühren!)' : 'Kuno starrt dich an. Zurückstarren? Wer zuerst etwas drückt oder berührt, verliert.')) return;
    const ok = await new Promise(done => { const e = el('div', 'starren', '<div class="kuno"><i></i><i></i><b></b></div><p>3 …</p>'); document.body.append(e); const t0 = performance.now() + 2600, D = 12000, Z = ['Kuno starrt.', 'Kuno starrt intensiver.', 'Da! Hinter dir! Ein Drache!', 'Juckt deine Nase?', 'Der Bildschirm ist ein bisschen schmutzig. Wisch doch mal.', 'Kuno zwinkert. Ach nein. Fische können das nicht.', 'Gleich … gleich …']; let aus = 0, G0 = null; const raus = r => { if (aus) return; aus = 1; for (const k of ['keydown', 'pointerdown', 'mousemove']) removeEventListener(k, weg, true); e.remove(); done(r); };
      const weg = ev => { if (ev.type === 'mousemove' && Math.hypot(ev.movementX || 0, ev.movementY || 0) < 4) return; ev.preventDefault?.(); ev.stopPropagation(); if (performance.now() > t0) raus(false); }; for (const k of ['keydown', 'pointerdown', 'mousemove']) addEventListener(k, weg, true);
      const lauf = () => { if (aus) return; const t = performance.now() - t0; if (t < 0) e.lastChild.textContent = `Nichts mehr anfassen … ${Math.ceil(-t / 900)}`; else { const pad = X.G.input.pads()[0], g = pad ? pad.buttons.some(b => b.pressed) || pad.axes.some(a => Math.abs(a) > 0.4) : false; if (G0 == null) G0 = g; if (g && !G0) return raus(false); if (!g) G0 = false; const z = Z[Math.min(Z.length - 1, t / D * Z.length | 0)]; if (e.lastChild.textContent !== z) e.lastChild.textContent = z; e.style.setProperty('--q', t / D); e.classList.toggle('irre', t > D * 0.6); if (t > D) return raus(true); } requestAnimationFrame(lauf); }; lauf(); });
    X.G.input.settle(); if (!ok) { X.snd('falsch'); return sag(X, 'Karpfen Kuno', 'Blubb. (Das heißt: Verloren.)'); } X.snd('geloest'); bunt(X); await sag(X, 'Karpfen Kuno', 'BLUBB! (Kuno hat geblinzelt. Er wusste selbst nicht, dass er das kann.)'); X.ui.talkZu(); if (!f.starren) { f.starren = 1; gib(X, 'elixier', 3); } else { X.S.gold += 200; X.ui.toast('+200 Gold', 'gold'); }
  }
};
export const spass = (X, n) => S_[n.x2.spass](X, n);
/* Konrad kommentiert die Reise */
const KONRAD = { lindmark: 'So viele behauene Steine! Alle so ordentlich. Ich fühle mich nackt.', l_schloss: 'Der Marmor da drüben hat mich angesehen.', rosenweiler: 'Schöne Blumen. Vergehen so schnell. Wie alles unter tausend Jahren.', hohenfrost: 'Kalt? Ich hatte mal eine Eiszeit. DAS war kalt.', aschgrund: 'Lava! Das ist quasi meine Oma.', muschelruh: 'Muscheln sind auch nur Kiesel mit Ehrgeiz.', jubelhafen: 'Ich habe auf Rot gesetzt. Mich.', wolkenheim: 'Ich bin ein Stein und ich FLIEGE. Erzähl das keinem.', q1: 'Der Berg! Er riecht noch genauso. Nach Berg.', v1: 'Bitte nicht reinfallen lassen. Ich will nicht wieder jung sein.', k1: 'Schon wieder unter Wasser. Großartig.' };
export function konrad(X) { if (!cfg.kamtipp && cfg.kam !== 'frei' && !X.regie && ['ort', 'raum', 'welt'].includes(X.kind) && X.S.flags.prolog) { cfg.kamtipp = 1; saveCfg(); setTimeout(() => X.G.hud.hinweis('Neu: freie 360°-Kamera. Einschalten unter Menü, Einstellungen, Kamera. Dann auf der rechten Bildhälfte wischen.', 7500), 5200); } const f = F(X), t = f.konrad === 1 && KONRAD[X.id]; if (!t || f['ko_' + X.id]) return; f['ko_' + X.id] = 1; const id = X.id; setTimeout(() => { if (X.id === id && !X.regie) X.G.hud.hinweis('Konrad aus deiner Tasche: „' + t + '“', 6500); }, 2600); }
/* ---------- Modelle */
const M = {
  ziege(a) { const w = '#f4efe4', d = '#5a4a3c'; a.ball('stoff', 0.36, 0, 0.72, 0, w, 0.85, 0.85, 1.35); a.ball('stoff', 0.24, 0, 0.92, 0.34, w, 0.8, 1, 0.9); a.ball('stoff', 0.2, 0, 1.12, 0.58, w, 0.8, 0.85, 1.25); a.ball('glatt', 0.09, 0, 1.06, 0.8, '#d8a8a0', 1.1, 0.8, 0.7); for (const s of [1, -1]) { for (const z of [0.3, -0.3]) { a.cyl('stoff', 0.075, 0.06, 0.5, s * 0.18, 0.28, z, w, 7); a.cyl('glatt', 0.07, 0.065, 0.1, s * 0.18, 0.05, z, d, 7); } a.tor('glatt', 0.17, 0.038, s * 0.1, 1.3, 0.42, '#b89a6a', 0, PI / 2 + s * 0.25, 12, PI * 1.05); a.ball('glatt', 0.045, s * 0.13, 1.18, 0.66, '#f0c840', 1, 1, 1, 1, 8); a.box('glatt', 0.012, 0.018, 0.06, s * 0.168, 1.18, 0.68, '#101010'); a.ball('stoff', 0.09, s * 0.24, 1.14, 0.46, w, 1.7, 0.5, 0.8); } a.cone('stoff', 0.07, 0.26, 0, 0.88, 0.76, '#e8e0d0', 7, PI); a.cone('stoff', 0.08, 0.2, 0, 0.98, -0.52, w, 7, -0.7); a.tor('leder' in a.m ? 'leder' : 'stoff', 0.2, 0.03, 0, 0.94, 0.4, '#c83a3a', PI / 2.6, 0, 14); a.ball('gold', 0.07, 0, 0.76, 0.56, '#ffd04a', 1, 1, 1, 1, 8); },
  knopf(a) { a.cyl('metall', 0.36, 0.3, 0.8, 0, 0.4, 0, '#5a6470', 10); a.cyl('gold', 0.34, 0.34, 0.08, 0, 0.84, 0, '#e8c040', 14); a.cyl('glut', 0.22, 0.2, 0.14, 0, 0.94, 0, '#ff2a2a', 16); a.box('glatt', 0.62, 0.24, 0.03, 0, 0.5, 0.36, '#fff4d8', -0.1); a.box('glatt', 0.48, 0.04, 0.01, 0, 0.54, 0.385, '#c02020', -0.1); a.box('glatt', 0.36, 0.03, 0.01, 0, 0.46, 0.392, '#c02020', -0.1); },
  kiesel(a) { a.ball('glatt', 0.15, 0, 0.1, 0, '#c8d4e4', 1.2, 0.8, 1); a.tor('glut', 0.32, 0.015, 0, 0.03, 0, '#ffe8a8', PI / 2, 0, 20); },
  haufen(a) { for (const [x, z, r] of [[-0.5, 0, 0.26], [-0.18, 0.1, 0.2], [0.42, 0.06, 0.13], [0.64, 0, 0.09]]) a.ball('glatt', r, x, r * 0.7, z, '#a8b4c4', 1.15, 0.8, 1); a.tor('glut', 0.85, 0.015, 0, 0.03, 0, '#ffe8a8', PI / 2, 0, 24); },
  schild(a) { a.box('wood', 0.12, 1.1, 0.12, 0, 0.55, 0, '#5a3a24'); a.box('wood', 1.0, 0.55, 0.08, 0, 1.2, 0.04, '#8a5e38', 0.08); a.box('glatt', 0.8, 0.36, 0.02, 0, 1.2, 0.095, '#f0e4c8', 0.08); },
  kuno(a) { a.cyl('stone', 0.75, 0.85, 0.55, 0, 0.28, 0, '#b8b0a4', 14); a.cyl('glatt', 0.68, 0.68, 0.04, 0, 0.56, 0, '#3a9ac0', 16); a.ball('glatt', 0.26, 0, 0.72, 0, '#ff8a3a', 0.8, 1, 1.4); for (const s of [1, -1]) { a.ball('glatt', 0.1, s * 0.16, 0.86, 0.22, '#ffffff', 1, 1, 1, 1, 10); a.ball('glatt', 0.05, s * 0.18, 0.87, 0.3, '#101018', 1, 1, 1, 1, 8); } a.tor('glatt', 0.07, 0.03, 0, 0.7, 0.36, '#d8602a'); },
  echo(a) { for (let i = 0; i < 3; i++) a.tor('glut', 0.25 + i * 0.22, 0.02, 0, 0.7 + i * 0.05, 0, '#a8e0ff', 0, 0.4, 22); a.cyl('stone', 0.4, 0.5, 0.2, 0, 0.1, 0, '#b0a898', 8); }
};
export function modell(X, k, x, y, seed) { const a = new Arch(); M[k](a); const g = a.build(), h = X.boden(x, y); g.position.set(x, h, y); g.rotation.y = k === 'ziege' ? (seed % 7 - 3) * 0.25 : 0; X.scene.add(g); let t = seed; const f = { h: 1.2, hops: 0, pos: g.position, update(dt) { t += dt; if (k !== 'ziege') return; if (f.hops) { g.position.y += dt * 9; g.rotation.x -= dt * 3; } else { g.position.y = h + Math.max(0, Math.sin(t * 1.7)) ** 12 * 0.25; g.rotation.z = Math.sin(t * 2.3) * 0.03; } }, dispose() { dispose(g); }, set ty(v) { if (k === 'ziege') g.rotation.y = v; } }; return f; }
