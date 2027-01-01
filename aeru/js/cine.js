/* AERU – Szenen im Spiel: Kamerafahrten mit Kinobalken, Untertitel/Dialoge, Figuren auftreten lassen, Effekte. Überspringen: Start/Esc.
   Szenen sind kleine async-Funktionen: await c.shot(...), await c.say(...), c.wait(...). */
import * as T from 'three';
import { Creature, preloadMon } from './mon.js';
const { sin, cos, PI, atan2 } = Math, $ = s => document.querySelector(s), V = (x, y, z) => new T.Vector3(x, y, z);
export class Cine {
  constructor(G) { this.G = G; }
  async play(fn) { const G = this.G; G.cine = this; this.skipped = false; this.extra = []; document.documentElement.classList.add('kino'); G.ui.promptOn(null); G.H.frozen = true;
    try { await fn(this, G); } catch (e) { if (e !== SKIP) console.error(e); }
    for (const o of this.extra) { o.removeFromParent?.(); o.dispose?.(); } this.extra = []; G.C.override = null; G.C.snap(G.H); G.H.frozen = false; G.cine = null; document.documentElement.classList.remove('kino'); G.ui.dlg && G.ui.next(); G.inp.settle(); }
  update(dt) { this.G.C.cine(dt); for (const c of this.extra) if (c.update) c.update(dt); }
  skip(a) { if (this.G.ui.dlg && a !== 'pause') { this.G.ui.next(); return; } if (a === 'pause') { this.skipped = true; if (this.G.ui.dlg) { this.G.ui.dlg.lines.length = 1; this.G.ui.next(); } this.wake?.(); } }
  chk() { if (this.skipped) throw SKIP; }
  wait(s) { this.chk(); return new Promise(r => { const t = setTimeout(r, s * 1000); this.wake = () => { clearTimeout(t); r(); }; }).then(() => this.chk()); }
  shot(from, look, dur = 3, o = {}) { this.chk(); this.G.C.override = { from: from.clone(), to: o.to?.clone(), look: look.clone(), lookTo: o.lookTo?.clone(), dur, t: 0, fov: o.fov || 45 }; return o.hold === false ? Promise.resolve() : this.wait(o.wait ?? dur); }
  say(lines) { this.chk(); return new Promise(r => { this.G.mode = 'dlg'; this.G.ui.say(lines, () => { this.G.mode = 'play'; r(); }); this.wake = () => r(); }).then(() => this.chk()); }
  async actor(m, p, ry = 0, o = {}) { await preloadMon([m]); const c = new Creature(m, o); c.g.position.copy(p); c.g.rotation.y = ry; this.G.lv.add(c.g); this.extra.push({ update: dt => c.update(dt), removeFromParent: () => c.dispose() }); return c; }
  // Drache wird aus dem Kristall befreit
  async free(d) { const G = this.G; return this.play(async c => { const p = d.p, ry = d.c.g.rotation.y, f = V(sin(ry), 0, cos(ry)); G.sfx('kristall');
      c.shot(p.clone().addScaledVector(f, 5.2).add(V(cos(ry) * 2.2, 2.4, -sin(ry) * 2.2)), p.clone().add(V(0, 1.5, 0)), 2.6, { to: p.clone().addScaledVector(f, 4.4).add(V(-cos(ry) * 1.8, 1.9, sin(ry) * 1.8)), hold: false });
      const sh = d.shell, me = d.mensch, gc = me ? '#ffd890' : '#bfe8ff'; if (me) G.sfx('k_erweck'); let k = 0; c.extra.push({ update: dt => { k += dt; if (k < 0.7) { sh.position.x = sin(k * 70) * 0.03; } else if (sh.visible) { sh.visible = false; G.fx.ring(p.x, p.y + 1, p.z, 4, gc, { d: 0.6 }); if (me || G.L.halb) d.c.mat.userData.u.uTint.value.set('#ffffff'); for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, e = Math.random() * 1.2, s = 3 + Math.random() * 5; G.fx.p(0, p.x, p.y + 0.5 + Math.random() * 2, p.z, cos(a) * s * cos(e), sin(e) * s + 2, sin(a) * s * cos(e), 0.8 + Math.random() * 0.6, 0.18, Math.random() < 0.5 ? gc : '#ffffff', 1, 9); } G.fx.flash(p.x, p.y + 1, p.z, '#bfe8ff', 70); G.sfx(me ? 'stern' : 'drache'); d.c.play(me ? 'cast' : 'roar'); } } });
      await c.wait(1.1); await c.say([[d.name, d.line, '#ffd060']]); G.toast((G.L.halb ? d.name + ' ist fertig gemalt' : me ? d.name + ' erinnert sich wieder' : 'Drache befreit') + ' – Spielstand gesichert. Hier geht es nach einem Sturz weiter.'); }); }
}
const SKIP = new Error('skip');
// Vorspann: Sonnhof, Morbel, das Große Grau
export async function INTRO(c, G) {
  const W = G.W, n = W.nodes; G.snd.music('titel');
  const tp = V(17, W.ground(17, -10, 1e9) + 0.2, -10), mo = await c.actor('morbel', tp, -0.6, { scale: 0.85 });
  await c.shot(V(-40, 30, 90), V(0, 6, 0), 5, { to: V(-14, 18, 46) , wait: 2.2 });
  await c.say([['Erzähler', 'Die Sonnwiesen. Hier wohnen die Drachen, seit es Farben gibt. Jeden Abend glitzern die Edelsteine im Gras – und keiner hat je gezählt, wie viele.', '#ffe8b0']]);
  await c.shot(V(4, tp.y + 2.4, -2), tp.clone().add(V(0, 1.6, 0)), 2.5, { to: V(9, tp.y + 1.8, -4) });
  mo.play('cast'); G.sfx('zauber');
  await c.say([['Morbel der Graumacher', 'Bunt! Alles bunt! Und laut! Ich kann keine Nacht mehr schlafen, so laut glitzert es hier!', '#c8b8e8'], ['Morbel der Graumacher', 'Ab heute ist alles GRAU. Grau ist ruhig. Grau ist ehrlich. Grau ist … herrlich!', '#c8b8e8']]);
  mo.play('roar'); G.sfx('blitz'); G.shake(0.7); G.fx.ring(tp.x, tp.y, tp.z, 60, '#b8b0c8', { d: 1.6, w: 0.5 }); G.fx.flash(tp.x, tp.y + 2, tp.z, '#d8d0ff', 140); document.documentElement.classList.add('grau'); await c.wait(1.2);
  const d = G.E.dragons[0]; if (d) { await c.shot(d.p.clone().add(V(4, 2.4, 6)), d.p.clone().add(V(0, 1.4, 0)), 2.5, { to: d.p.clone().add(V(2.5, 2, 5)) }); await c.say([['Erzähler', 'Ein grauer Blitz – und jeder Drache in den Sonnwiesen erstarrte zu Kristall. Morbels Krümeldiebe schnappten sich die Dracheneier und rannten kichernd davon.', '#ffe8b0']]); }
  G.sfx('kichern'); document.documentElement.classList.remove('grau');
  const h = G.H.pos; await c.shot(h.clone().add(V(3.5, 1.4, -3)), h.clone().add(V(0, 0.6, 0)), 3, { to: h.clone().add(V(2.4, 1.1, -2.2)) });
  await c.say([['Erzähler', 'Nur einer war zu klein, um getroffen zu werden. Er hatte gerade unter einem Heukorb geschlafen.', '#ffe8b0'], ['Funkel', 'Aeru! Aeru, wach auf! Alle sind aus Glas! Dein Opa, die Tante, sogar der Müller!', '#ffd84a'], ['Aeru', 'Hm? Was … ALLE?', '#5ad8f0'], ['Funkel', 'Wenn du sie berührst, platzt der Kristall bestimmt. Und Morbel hat die Edelsteine verstreut – die sammeln wir gleich mit ein!', '#ffd84a'], ['Nadim Al-Najm', 'Und ich komme mit. Ich bin Nadim, der Weltenzeichner. Jede Wiese hier, jeder Turm war zuerst ein Strich in meinem Buch. Morbel radiert gerade mein Lebenswerk aus!', '#ffd870'], ['Aeru', 'Du hast uns … gezeichnet? Auch meine Hörner?', '#5ad8f0'], ['Nadim Al-Najm', 'Deine Hörner haben drei Anläufe gebraucht. Ich habe meinen Sternenstift, du hast dein Feuer. Zusammen holen wir die Farben zurück.', '#ffd870'], ['Aeru', 'Dann los. Morbel kann sein Grau behalten.', '#5ad8f0']]);
  mo.play('cast'); G.fx.spark(tp.x, tp.y + 1.5, tp.z, '#c8b8e8', 30, 6); mo.g.visible = false;
}
// Abspann nach dem letzten Kampf
export async function ENDE(c, G) {
  const h = G.H.pos; G.snd.music('abspann');
  await c.shot(h.clone().add(V(6, 3, 6)), h.clone().add(V(0, 1, 0)), 4, { to: h.clone().add(V(9, 6, -2)) });
  await c.say([['Morbel der Graumacher', 'Na schön, na SCHÖN! Dann eben bunt. Aber leise bunt!', '#c8b8e8'], ['Funkel', 'Er hat „schön“ gesagt. Zweimal!', '#ffd84a'], ['Erzähler', 'Und so kehrten die Farben zurück – in die Sonnwiesen, den Bernsteinhain und bis hinauf in die Wolkenzinnen. Morbel muss seitdem jeden Sommer die Burg anmalen. In allen Farben.', '#ffe8b0'], ['Aeru', 'Woher hattest du eigentlich die Laterne, die Farben frisst?', '#5ad8f0'], ['Morbel der Graumacher', 'Von einem Händler. Er wollte kein Gold, nur meinen alten Namen. Den hatte ich da schon fast vergessen. Und unten, bei den Menschen, hat auch keiner mehr von mir erzählt.', '#c8b8e8'], ['Nadim Al-Najm', 'Bei den Menschen? Da komme ich her! Wenn sie aufhören, von euch zu erzählen, dann … Aeru, wir müssen nach Hause. Zu mir nach Hause.', '#ffd870'], ['Funkel', 'Kapitänin Wimbel hat schon die Leinen los!', '#ffd84a']]);
}
