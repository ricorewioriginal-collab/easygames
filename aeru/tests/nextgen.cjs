// Next-Gen-Ausbau: Kino-Prolog, Kapitelkarten, Rückblick beim Fortsetzen, Bossauftritt, Dialogkamera mit Kinobalken,
// Trophäen (Freischalten, Tagebuch), ruhiges HUD, Trefferstopp. Läuft mit echter Spiellogik in der Node-VM (harness).
const assert = require('node:assert/strict'), {load} = require('./harness.cjs'), {createDriver} = require('./story.cjs');
const body = h => h.context.document.body.classList;
// Prolog: Kinomodus, Einstellungen weiterschalten, danach geht es mit dem Spiel weiter.
{
  const h = load(); h.els.start.onclick(); h.finish(); const {api} = h; let done = 0;
  api.playCine(null, () => done++); assert.equal(h.snap().mode, 'cine'); assert(body(h).contains('cine'), 'Kinobalken an');
  assert.equal(api.cineState().n, 4, 'vier Einstellungen im Prolog'); assert.equal(h.els.cine.hidden, false);
  for (let i = 0; i < 30; i++) h.frame()(16 * i);  // Kamera fährt
  h.key('Space'); assert.equal(api.cineState().i, 1, 'Leertaste schaltet weiter');
  h.key('Escape'); assert.equal(h.snap().mode, 'play', 'Esc überspringt'); assert.equal(done, 1); assert(!body(h).contains('cine'));
  // Automatisches Weiterschalten nach Ablauf der Einstellung.
  api.playCine([{text: 'a', from: [0, 9, 9], to: [0, 9, 8], look: [0, 0, 0], dur: .2}], () => done++); let t = 0; for (let i = 0; i < 120 && h.snap().mode === 'cine'; i++) h.frame()(t += 16);
  assert.equal(h.snap().mode, 'play'); assert.equal(done, 2);
}
// Kapitelkarte zum Start, gemerkt im Spielstand; Rückblick beim Fortsetzen.
{
  const h = load(); h.els.start.onclick(); h.finish(); h.tick(30);
  assert.deepEqual([h.api.card().label, h.api.card().title], ['KAPITEL 1', 'Der Himmel verstummt']); assert(h.snap().save.flags['card:0']);
  const d = createDriver(h); for (let i = 0; i < 40 && !h.snap().save.cores[0]; i++) d.step(); h.tick(30);
  assert(h.snap().save.cores[0], 'Kapitel 1 abgeschlossen');
  const stored = h.stored['aeru-save-v1']; const g = load({storage: {'aeru-save-v1': stored}}); g.els.continue.onclick(); g.finish();
  assert.equal(g.api.card().label, 'BISHER GESCHAH', 'Rückblick beim Fortsetzen');
}
// Dialogkamera: Gespräch mit Mira rahmt die Figuren, Kinobalken an; danach wieder aus.
{
  const h = load(); h.els.start.onclick(); h.finish(); h.tick(5);
  const mira = h.snap().npcs.find(n => n.id === 'mira'); h.api.teleport(mira.x, mira.y, mira.z + 2.2); h.tick(3); h.api.talk();
  assert.equal(h.snap().mode, 'dialog'); for (let i = 0; i < 40; i++) h.frame()(16 * i);
  assert(body(h).contains('talking'), 'Kinobalken im Gespräch'); const c = h.snap().camera;
  assert(Math.hypot(c.x - mira.x, c.z - mira.z) < 9 && c.y < mira.y + 4, 'Kamera nah am Gespräch');
  h.api.finishDialog(); h.frame()(5000); assert(!body(h).contains('talking'), 'Balken weg nach dem Gespräch');
}
// Trophäen: erster Splitter schaltet frei, steht im Tagebuch; keine doppelte Vergabe.
{
  const h = load(); h.els.start.onclick(); h.finish(); h.tick(5);
  const gem = h.snap().layout.gems[0]; h.api.teleport(gem.x, gem.y - 1, gem.z); h.tick(90);
  assert(h.api.trophies().includes('funke'), 'Trophäe „Erster Funke“'); h.frame()(9000); assert.equal(h.els.trophy.hidden, false, 'Einblendung');
  const before = h.api.trophies().length; h.api.checkTrophies(); assert.equal(h.api.trophies().length, before);
  h.api.pause('journalTab'); assert(/Trophäen · \d+ \/ 16/.test(h.els.journalBody.innerHTML), 'Trophäenliste im Tagebuch');
}
// Bossauftritt: Karte mit Namen beim ersten Start des Kampfes.
{
  const h = load(); h.els.start.onclick(); h.finish();
  const d = createDriver(h); for (let i = 0; i < 400 && h.snap().objective?.quest !== 'c3_storm'; i++) d.step();
  assert.equal(h.snap().objective.quest, 'c3_storm'); d.at(0, 3, -18); for (let i = 0; i < 30 && !h.snap().boss?.active; i++) { h.tick(1); d.finish(); }
  assert.equal(h.api.card().label, 'BOSS'); assert.equal(h.api.card().title, 'VESPER');
}
console.log('PASS nextgen: Kino-Prolog (weiter/überspringen/automatisch), Kapitelkarte, Rückblick, Dialogkamera mit Kinobalken, Trophäen mit Einblendung und Tagebuch, Bossauftritt.');
