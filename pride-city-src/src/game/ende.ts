/* Offizielles Spielende: Nach Akt V (und im Story-Modus nach „Gitter und Glitzer“) ruft Jules an, abends feiert die ganze
   Stadt auf der Pride Plaza das „Fest der Lichter“. Animierte Abschluss-Szene in der Stadt (Kranfahrt, Kreisfahrt um alle
   Freund*innen, Nahaufnahme, Feuerwerk, Titel), danach ein Abspann mit deiner Geschichte, danach frei weiterspielen.
   Die Szene läuft über CityScene.cine (wie Fotomodus und Bus), die Figuren werden nur geliehen und danach zurückgestellt.
   Flags: endeCall (Einladung), spielEnde (Tag des Endes). Story-Menü → „Spielende ansehen“ spielt sie erneut ab. */
import { Vector3, type FreeCamera } from '../engine/bjs';
import type { SaveData } from '../engine/Save';
import type { Actor, Anim } from './Actor';
import type { Line } from '../ui/ui';
import type { Goal, StoryCtx } from './story';
import { act, ACTS, ROMAN } from './faden';
import { partners } from './bond';
import { oriEnd, oriLabel, tarekLove } from './orient';
import { music, sfx } from '../engine/Audio';

/** Platz der Szene: vor dem Brunnen der Pride Plaza (Mitte -15/15), Blick weg vom Brunnen */
export const PLAZA = { x: -16.8, z: 22.5 };
/** Geschichte fertig erzählt: Akt V vorbei, im Story-Modus auch Tarek frei */
export const storyOver = (s: SaveData) => act(s) === 6 && (s.flags.mode !== 'story' || !!s.flags.tarekEnd);
const call = (who: string, color: string, text: string[]): Line[] => text.map((t) => ({ who: `📞 ${who}`, color, text: t }));

export function endeGoal(s: SaveData): Goal | null {
  if (!s.flags.endeCall || s.flags.spielEnde) return null;
  return { title: '✨ Das Fest der Lichter', sub: 'Ab 20 Uhr auf der Pride Plaza. Die ganze Stadt feiert dich, das große Finale.', poi: 'plaza' };
}
let calm = 0;
/** Einladung zum Finale (aus storyTick), einen Moment nach dem letzten Akt. true = angerufen */
export function endeTick(c: StoryCtx): boolean {
  const s = c.s, f = s.flags;
  if (f.endeCall || f.spielEnde || f.mode === 'frei' || !storyOver(s) || c.gigOn?.()) { calm = 0; return false; }
  if (++calm < 24) return false;
  calm = 0; f.endeCall = s.day;
  c.phone(call('Jules', '#9c59d1', [
    `${s.name}! Hast du kurz? Die Inseln, die Hochstadt, der Hafen, die Crew: Alle haben angerufen. Alle wollen dasselbe.`,
    'Heute Abend, ab 20 Uhr, auf der Pride Plaza: das Fest der Lichter. Für Rainbow City. Und ehrlich gesagt vor allem für dich. Komm hin, ja?',
  ]), () => c.toast('✨ Das große Finale wartet auf der Pride Plaza'));
  return true;
}
/** An der Plaza – true, wenn das Finale es übernommen hat */
export function endePoi(c: StoryCtx, id: string, play: () => void): boolean {
  const s = c.s;
  if (id !== 'plaza' || !s.flags.endeCall || s.flags.spielEnde) return false;
  const h = c.hour();
  const J = { who: 'Jules', pron: 'they/them', color: '#9c59d1' };
  if (h < 20 && h > 4) { c.say([{ ...J, text: 'Die Lichter hängen schon, aber los geht es um 20 Uhr. Wartest du mit mir?', choices: [{ label: 'Bis 20 Uhr warten', fn: () => c.skipToHour(20) }, { label: 'Später', fn: () => {} }] }]); return true; }
  c.say([{ ...J, text: 'Da bist du! Alle sind da. Bereit für den schönsten Abend, den diese Stadt je hatte?', choices: [{ label: '✨ Bereit (Finale starten)', fn: play }, { label: 'Gleich, ich hole noch etwas', fn: () => {} }] }]);
  return true;
}

/* ---------- Die Szene ---------- */
export interface EndCast { a: Actor; name: string; id: string; color: string }
export interface EndHost {
  camera: FreeCamera; player: Actor;
  setCine(fn: ((dt: number) => void) | null): void;
  /** Figuren für die Szene ausleihen (stehen bleiben), restore stellt sie zurück */
  cast(ids: string[]): { list: EndCast[]; restore: () => void };
  fireworks(x: number, z: number, sec: number): void;
  stopFireworks(): void;
  ui(on: boolean): void;
  input(): { skip: boolean };
}
const CAST = ['jules', 'mo', 'nova', 'hilde', 'rex', 'bruno', 'lena', 'tariq', 'sam', 'kim', 'tom', 'tarek', 'leon'];
const DANCES: Anim[] = ['dance1', 'dance2', 'dance3', 'cheer', 'clap'];
let cssDone = false;
function css() {
  if (cssDone) return; cssDone = true;
  const st = document.createElement('style');
  st.textContent = `.pcEnd{position:fixed;inset:0;z-index:40;pointer-events:none;font-family:inherit}
.pcEnd .bar{position:absolute;left:0;right:0;height:11vh;background:#000;transition:height 1.2s ease}.pcEnd .bar.t{top:0}.pcEnd .bar.b{bottom:0}
.pcEnd .sub{position:absolute;left:50%;bottom:13vh;transform:translateX(-50%);width:min(92vw,820px);text-align:center;color:#fff;font-size:clamp(15px,2.4vw,22px);line-height:1.4;text-shadow:0 2px 8px #000;opacity:0;transition:opacity .5s}
.pcEnd .sub.on{opacity:1}.pcEnd .sub b{display:block;font-size:.78em;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}
.pcEnd .ttl{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;opacity:0;transition:opacity 1.6s;text-shadow:0 4px 24px #000a}
.pcEnd .ttl.on{opacity:1}.pcEnd .ttl h1{margin:0;font-size:clamp(46px,10vw,120px);font-weight:900;letter-spacing:-.02em;background:linear-gradient(90deg,#e40303,#ff8c00,#ffed00,#008026,#004dff,#750787);-webkit-background-clip:text;background-clip:text;color:transparent}
.pcEnd .ttl p{margin:.4em 0 0;font-size:clamp(14px,2.4vw,24px);letter-spacing:.3em;text-transform:uppercase}
.pcEnd .roll{position:absolute;left:0;right:0;top:11vh;bottom:11vh;overflow:hidden;background:linear-gradient(#0008,#000c 30%,#000c 70%,#0008);opacity:0;transition:opacity 1.2s}
.pcEnd .roll.on{opacity:1}.pcEnd .roll .in{position:absolute;left:50%;top:100%;transform:translateX(-50%);width:min(90vw,640px);text-align:center;color:#fff;will-change:transform}
.pcEnd .roll h2{margin:2.2em 0 .5em;font-size:clamp(14px,2vw,18px);letter-spacing:.25em;text-transform:uppercase;color:#ff9ad5}.pcEnd .roll p{margin:.25em 0;font-size:clamp(14px,2.1vw,19px);line-height:1.45}
.pcEnd .roll .big{font-size:clamp(34px,6vw,64px);font-weight:900;margin:0}.pcEnd .roll small{opacity:.7}
.pcEnd .skip{position:absolute;right:16px;top:calc(11vh + 12px);pointer-events:auto;background:#0009;color:#fff;border:1px solid #fff5;border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer}`;
  document.head.appendChild(st);
}
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const ease = (k: number) => k * k * (3 - 2 * k);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Was die Figuren sagen, abhängig von deiner Geschichte */
function script(s: SaveData) {
  const f = s.flags, p = partners(s)[0];
  const love: [string, string, string] = f.tarekEnd ? (tarekLove(s)
    ? ['Tarek', '#ff9f1c', f.relModel === 'mono' ? 'Weißt du, was das Beste an heute ist? Dass ich danach mit dir nach Hause gehe. Nur wir zwei.' : 'Flirte ruhig mit der ganzen Plaza. Nach Hause komme ich trotzdem mit dir. Abgemacht ist abgemacht.']
    : ['Tarek', '#ff9f1c', 'Bester Freund, Mitbewohner, Fluchtwagenfahrer im Ruhestand. Ich bin stolz auf dich.'])
    : p ? [p.name, p.color, 'Komm her. Ein Feuerwerk ist nur halb so schön, wenn man es allein anschaut.']
    : ['Nova', '#ff2fd2', 'Und wer heute noch Single ist: Die Tanzfläche ist voll von hübschen Menschen. Nur so als Tipp.'];
  return [
    { t: 3.5, who: '', color: '#fff', text: 'Am Abend nach der Lichterkette. Rainbow City feiert.' },
    { t: 9, who: 'Jules', color: '#9c59d1', text: `Schau dich um, ${s.name}. Du kamst mit einem Koffer. Heute steht die ganze Stadt hier.` },
    { t: 14, who: 'Mo', color: '#ff7a3d', text: 'Regenbogenhaus gerettet, Kaleidoskop gerettet, fünf Inseln, zwei Bösewichte hinter Gittern. Nicht schlecht für eine Neue.' },
    { t: 19.5, who: 'Hilde', color: '#a3a3a3', text: 'Ich war auf jeder Pride seit 1979. So eine Stadt habe ich mir immer gewünscht.' },
    { t: 25, who: love[0], color: love[1], text: love[2] },
    { t: 31, who: s.name, color: '#ff4fa3', text: oriEnd(s) },
  ];
}
function credits(s: SaveData) {
  const f = s.flags, p = partners(s);
  const story = [
    `${esc(s.name)} · ${oriLabel(s)}`,
    `Tag ${s.day} · ${s.money} € · Ruf ${s.rep}`,
    f.drag ? `Drag-Name: ${esc(String(f.drag))}` : '',
    f.tarekEnd ? (tarekLove(s) ? `Mit Tarek: ${f.relModel === 'mono' ? 'nur ihr zwei' : 'offen und ehrlich'}` : 'Mit Tarek: beste Freunde') : '',
    p.length ? `Zusammen mit: ${p.map((x) => esc(x.name)).join(', ')}` : '',
    f.wg ? 'Wahlfamilie in der WG' : '', f.petName ? `Haustier: ${esc(String(f.petName))}` : '',
  ].filter(Boolean);
  const cast: Array<[string, string]> = [['Mo', 'die beste Freundin mit dem Café'], ['Jules', 'das Herz des Regenbogenhauses'], ['Nova', 'DJ und Diva'], ['Rex', 'vom Rivalen zum Freund'], ['Hilde', 'seit 1979 auf jeder Pride'], ['Mama Vega', 'Haus Vega'], ['Rocco Sterling', 'Sterling Nights'], ['Tom Wierzbicki', 'Die Lichterkette'], ['Kommissarin Sander', 'Polizeiwache Mitte'], ...(f.tarekCall ? [['Tarek Saadi', 'Gitter und Glitzer'] as [string, string]] : []), ['Bruno, Lena, Tariq, Sam, Kim', 'und die ganze Wahlfamilie']];
  return `<p class="big">Pride City</p><p><small>Ein Leben in allen Farben</small></p>
    <h2>Deine Geschichte</h2>${story.map((x) => `<p>${x}</p>`).join('')}
    <h2>Die Akte</h2>${ACTS.map((a) => `<p>Akt ${ROMAN[a.n - 1]} · ${esc(a.title)}</p>`).join('')}${f.tarekCall ? '<p>Gitter und Glitzer</p>' : ''}
    <h2>Mit</h2>${cast.map(([n, r]) => `<p><b>${esc(n)}</b> <small>· ${esc(r)}</small></p>`).join('')}
    <h2>Menschen, Autos und Welt</h2><p>Figuren und Fahrzeuge von Sketchfab (CC BY 4.0)</p><p>Körper aus MakeHuman (CC0)</p><p>3D-Engine Babylon.js</p>
    <h2>Musik und Klänge</h2><p>Freie Aufnahmen (CC0 und CC BY), RicoReWi Radio</p><p><small>Alle Namensnennungen: Titelmenü → Mitwirkende</small></p>
    <h2>Echte Geschichte</h2><p>Stonewall · CSD Berlin · Ballroom · § 175 · Ehe für alle · Selbstbestimmung</p><p><small>Allen, die dafür gekämpft haben.</small></p>
    <h2>Ein Spiel von</h2><p>RicoReWi für easygames</p>
    <h2>&nbsp;</h2><p class="big">Danke fürs Spielen</p><p>Alle Figuren sind erwachsen und frei erfunden. Zustimmung zählt.</p><p><small>Die Stadt läuft weiter.</small></p>`;
}

/** Spielt die Abschluss-Szene mit Abspann; done() danach (Karte, Weiterspielen) */
export function playEnding(h: EndHost, s: SaveData, done: () => void) {
  css();
  const P = new Vector3(PLAZA.x, 0, PLAZA.z), me = h.player;
  const old = { pos: me.root.position.clone(), rot: me.root.rotation.y };
  me.root.position.set(P.x, me.root.position.y, P.z); me.root.rotation.y = 0;
  const { list, restore } = h.cast(CAST);
  // Halbkreis um dich (vorn bleibt frei für die Kamera), alle schauen zu dir
  list.forEach((c, i) => {
    const a = Math.PI * .4 + (i / Math.max(1, list.length - 1)) * Math.PI * 1.2, r = 3 + (i % 2) * 1.1;
    c.a.root.position.set(P.x + Math.sin(a) * r, c.a.root.position.y, P.z + Math.cos(a) * r);
    c.a.root.rotation.y = Math.atan2(P.x - c.a.root.position.x, P.z - c.a.root.position.z);
    c.a.play('idle');
  });
  h.ui(false); music('club'); sfx('win');
  const box = document.createElement('div'); box.className = 'pcEnd';
  box.innerHTML = '<div class="bar t" style="height:0"></div><div class="bar b" style="height:0"></div><div class="sub"></div><div class="ttl"><h1>Pride City</h1><p>Ende</p></div><div class="roll"><div class="in"></div></div><button class="skip">⏭ Überspringen</button>';
  document.body.appendChild(box);
  requestAnimationFrame(() => box.querySelectorAll<HTMLElement>('.bar').forEach((b) => (b.style.height = '')));
  const sub = box.querySelector<HTMLElement>('.sub')!, ttl = box.querySelector<HTMLElement>('.ttl')!, roll = box.querySelector<HTMLElement>('.roll')!, rin = roll.querySelector<HTMLElement>('.in')!;
  rin.innerHTML = credits(s);
  const lines = script(s);
  let T = 0, li = -1, phase: 'scene' | 'roll' | 'out' = 'scene', rollT = 0, ended = false;
  const ROLL_AT = 40, cam = h.camera, aim = new Vector3();
  const finish = () => {
    if (ended) return; ended = true;
    h.setCine(null); h.stopFireworks(); box.remove(); restore();
    me.root.position.copyFrom(old.pos); me.root.rotation.y = old.rot; me.play('idle');
    h.ui(true); music('city'); done();
  };
  const toRoll = () => { if (phase !== 'scene') return; phase = 'roll'; T = Math.max(T, ROLL_AT); sub.classList.remove('on'); ttl.classList.remove('on'); roll.classList.add('on'); };
  box.querySelector<HTMLButtonElement>('.skip')!.onclick = () => (phase === 'scene' ? toRoll() : finish());
  const cue = (at: number, last: number, fn: () => void) => { if (last < at && T >= at) fn(); };
  h.setCine((dt) => {
    if (ended) return;
    const last = T; T += dt; box.dataset.t = T.toFixed(1);
    if (h.input().skip) { if (phase === 'scene') toRoll(); else finish(); return; }
    // Ablauf
    cue(1.5, last, () => h.fireworks(P.x, P.z - 28, 75));
    cue(6, last, () => list.forEach((c, i) => c.a.play(DANCES[i % DANCES.length], .5, .9 + (i % 3) * .08)));
    cue(8, last, () => me.play('dance2', .5));
    cue(24, last, () => { me.play('cheer', .4); sfx('glass'); });
    cue(30, last, () => me.play('wave', .4));
    cue(33, last, () => { list.forEach((c) => c.a.play('cheer', .4)); me.play('dance3', .5); });
    cue(35, last, () => { sub.classList.remove('on'); ttl.classList.add('on'); sfx('win'); });
    cue(ROLL_AT, last, toRoll);
    // Untertitel
    const n = lines.reduce((k, l, i) => (T >= l.t ? i : k), -1);
    if (n !== li && phase === 'scene' && T < 35) {
      li = n; const l = lines[n];
      if (l) { sub.classList.remove('on'); setTimeout(() => { if (ended) return; sub.innerHTML = `${l.who ? `<b style="color:${l.color}">${esc(l.who)}</b>` : ''}${esc(l.text)}`; sub.classList.add('on'); }, 260); }
    }
    // Kamera: Kranfahrt → Kreisfahrt → Nahaufnahme → Blick in den Himmel → langsamer Flug im Abspann
    const head = me.root.position.y + 1.55;
    if (T < 8) {
      const k = ease(T / 8);
      cam.position.set(P.x + lerp(34, 9, k), lerp(32, 4.5, k), P.z + lerp(-30, -9, k));
      aim.set(P.x, lerp(6, 1.4, k), P.z);
    } else if (T < 22) {
      const a = -1.3 + (T - 8) * .19, r = lerp(6.5, 5.5, (T - 8) / 14);
      cam.position.set(P.x + Math.sin(a) * r, 3, P.z + Math.cos(a) * r); aim.set(P.x, 1.2, P.z);
    } else if (T < 32) {
      const k = ease((T - 22) / 10), yaw = me.root.rotation.y;   // vor dir, langsam näher
      const d = lerp(4.2, 1.9, k);
      cam.position.set(P.x + Math.sin(yaw) * d - Math.cos(yaw) * .7, head + lerp(.4, .05, k), P.z + Math.cos(yaw) * d + Math.sin(yaw) * .7);
      aim.set(P.x, head - .05, P.z);
    } else if (phase === 'scene') {
      const k = ease(Math.min(1, (T - 32) / 6));
      cam.position.set(P.x + lerp(.5, 2, k), lerp(head, 12, k), P.z + lerp(1.9, 6, k)); aim.set(P.x, lerp(head, 22, k), P.z - lerp(0, 20, k));
    } else {
      const a = (T - ROLL_AT) * .05;
      cam.position.set(P.x + Math.sin(a) * 8, 14, P.z + Math.cos(a) * 8); aim.set(P.x, 16, P.z - 30);
    }
    cam.setTarget(aim);
    // Abspann rollt von unten nach oben
    if (phase === 'roll') {
      rollT += dt;
      const H = rin.offsetHeight + roll.offsetHeight, y = rollT * Math.max(40, H / 55);
      rin.style.transform = `translate(-50%, ${-y}px)`;
      if (y > H) { phase = 'out'; finish(); }
    }
  });
}
