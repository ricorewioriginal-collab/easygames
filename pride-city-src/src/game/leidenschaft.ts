/* Leidenschaft im Bett (nur mit „Inhalte ab 18“): Nach dem Ausziehen läuft die Liebesszene nicht mehr nach ein paar
   Sekunden in die Abblende, sondern wird ein längerer Ablauf mit drei wechselnden Stellungen (je nach Absprache, VIBES),
   steigendem Tempo, Körperkontakt (Hände auf Rücken, Brust und Hüfte, Küsse, Halskuss), Kamerawechseln wie im Kino,
   Stimmen und Bett im Takt, Höhepunkt und Kuscheln danach. Die Decke liegt immer über der Hüfte: keine Genitalien im Bild.
   Ohne „Inhalte ab 18“ wird das nie aufgerufen (liebe.ts bleibt dann bei Decke und Abblende). */
import { Quaternion, Vector3, PointLight, Color3, type FreeCamera, type Mesh, type Light } from '../engine/bjs';
import { Actor, type Look } from './Actor';
import { aim, ik2, W, embrace, unpose, civilFor, type Vibe, type CineHost } from './liebe';
import { sfx, moan, breath, creak, skin, now } from '../engine/Audio';

export type Stellung = 'nah' | 'oben' | 'loeffel' | 'reiten';
/** me = du bist oben bzw. hinten */
interface Step { p: Stellung; me: boolean }
/** Ablauf je Absprache: drei Stellungen, die letzte trägt bis zum Höhepunkt */
export const ABLAUF: Record<Vibe, Step[]> = {
  zart: [{ p: 'nah', me: false }, { p: 'loeffel', me: true }, { p: 'oben', me: false }],
  wild: [{ p: 'oben', me: true }, { p: 'reiten', me: false }, { p: 'loeffel', me: false }],
  loeffel: [{ p: 'loeffel', me: true }, { p: 'nah', me: false }, { p: 'reiten', me: true }],
  oben: [{ p: 'reiten', me: false }, { p: 'oben', me: false }, { p: 'nah', me: false }],
};
const STAGE = 6.4, CLIMAX = 3.8, GLOW = 3.6;
/** Länge des Ablaufs im Bett (Sekunden) */
export const HOT_S = 3 * STAGE + CLIMAX + GLOW;

export function stepLabel(s: Step, name: string) {
  switch (s.p) {
    case 'nah': return '💞 Eng umschlungen';
    case 'oben': return s.me ? '🔥 Du oben' : `🔥 ${name} oben`;
    case 'loeffel': return s.me ? '🥄 Löffelchen, du hinten' : `🥄 Löffelchen, ${name} hinten`;
    case 'reiten': return s.me ? '👑 Du reitest' : `👑 ${name} reitet dich`;
  }
}

type Cam = 'side' | 'face' | 'top' | 'low' | 'end';
const SHOTS: Record<Stellung, [Cam, Cam]> = { nah: ['side', 'face'], oben: ['side', 'top'], loeffel: ['side', 'face'], reiten: ['low', 'side'] };
/** Bett in der Wohnung (gemessen: x −4,38…−2,73, z −3,38…−1,50): Mitte x, Füße z kurz vor dem Fußende; andere Orte über HotCtx.at.
    CAM_FEET = Bezug der Kamera-Einstellungen unten. */
export const BED_X = -3.55, BED_FEET = -1.56;
const CAM_FEET = -1.12;
const V = (x: number, y: number, z: number) => new Vector3(x, y, z);
const ease = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const AX = new Vector3(1, 0, 0), AZ = new Vector3(0, 0, 1);
/** liegend: Körperachse zum Kopfteil (−z); roll 0 = Gesicht nach oben, π = nach unten; tilt hebt den Kopf an */
const lieQ = (roll: number, tilt: number) => Quaternion.RotationAxis(AZ, roll).multiply(Quaternion.RotationAxis(AX, -Math.PI / 2 + tilt));
const B = (a: Actor, n: string) => a.bones.get('Bip01 ' + n);

export interface HotCtx {
  me: Actor; you: () => Actor; cam: FreeCamera; rim: PointLight; far: number; vibe: Vibe; voices: [number, number]; name: string;
  /** Decke flach (nebeneinander) und hoch (übereinander); ohne Decke bleibt Unterwäsche an */ sheet?: Mesh; sheetHi?: Mesh;
  /** Untertitel-Zeile für die Stellung */ cap: HTMLElement | null; shake: boolean;
  /** anderer Liegeplatz (z. B. Liege im Darkroom): Mitte x, Füße z, Höhe gegenüber der Matratze (0,6 m) */ at?: { x: number; feet: number; dy: number };
  /** Gruppe: nur ein Paar führt die Kamera (camX = Bildmitte, Blick vom Fußende über beide Paare), das andere spielt nur mit */ noCam?: boolean; camX?: number;
}

export function passion(c: HotCtx) {
  const steps = ABLAUF[c.vibe], base = c.vibe === 'wild' ? 1.5 : c.vibe === 'zart' ? .85 : 1.15;
  const S = 3 * STAGE, CX = c.at?.x ?? BED_X, FEET = c.at?.feet ?? BED_FEET, DY = c.at?.dy ?? 0, DZ = FEET - CAM_FEET;
  let stage = -1, ph = 0, beat = 0, amp = 0, r = 0, r2 = 0, kiss = 0, inten = 0, climax = 0, glow = 0, cur: Step = steps[0], peaked = false, sighed = 0;
  const home = new Map<Actor, Vector3>();
  const cut = document.createElement('div'); cut.className = 'cineBlack hotCut';
  const flash = document.createElement('div'); flash.className = 'hotFlash';
  const roles = () => { const you = c.you(); return cur.me ? [c.me, you] : [you, c.me]; };   // [oben/hinten, unten/vorn]
  const lay = (a: Actor, x: number, y: number, roll: number, tilt = .14) => { a.root.position.set(x, y, FEET); a.root.rotationQuaternion = lieQ(roll, tilt); home.set(a, a.root.position.clone()); };
  function layout(s: Step) {
    cur = s;
    const [top, bot] = roles(), you = c.you();
    top.play('idle', 0, .5); bot.play('idle', 0, .5);
    if (s.p === 'nah') { lay(c.me, CX - .25, .7 + DY, -.55); lay(you, CX + .25, .7 + DY, .55); }
    else if (s.p === 'loeffel') { lay(top, CX - .2, .7 + DY, -.6); lay(bot, CX + .17, .7 + DY, -.6); }
    else if (s.p === 'oben') { lay(bot, CX, .7 + DY, 0); lay(top, CX, .96 + DY, Math.PI, -.16); top.root.position.z = home.get(top)!.z = FEET - .02; }
    else {
      lay(bot, CX, .7 + DY, 0, .26);
      top.root.rotationQuaternion = null; top.root.rotation.set(0, Math.PI, 0); top.root.position.set(CX, 0, FEET - .95); home.set(top, top.root.position.clone());
    }
    const hi = s.p === 'oben' || s.p === 'reiten';
    c.sheet?.setEnabled(!hi); c.sheetHi?.setEnabled(hi);
    if (c.sheetHi) c.sheetHi.position.y = s.p === 'oben' ? 1.17 : .86;
    // Decke über Becken und Oberschenkeln (Becken liegt rund 0,95 m vor den Füßen), Brust bleibt frei
    for (const m of [c.sheet, c.sheetHi]) if (m) { m.position.z = FEET - .52; m.position.x = CX; }
  }
  function caption(t: string) { if (!c.cap) return; c.cap.textContent = t; c.cap.classList.remove('on'); void c.cap.offsetWidth; c.cap.classList.add('on'); }
  function onBeat() {
    const t = now() + .02, [vMe, vYou] = c.voices, g = .02 + .05 * inten, [top] = roles(), topV = top === c.me ? vMe : vYou, botV = top === c.me ? vYou : vMe;
    creak(t + .02, g * (cur.p === 'nah' ? .6 : 1));
    if (cur.p !== 'nah') skin(t, .03 + .07 * inten);
    if (beat % 4 === 0) sfx('sheets');
    const who = beat % 2 ? botV : topV, f = who * (1 + inten * .22 + Math.random() * .05);
    if (inten < .22) { if (beat % 2 === 0) breath(t, .55, .05 + .03 * inten); }
    else if (inten < .55) { if (beat % 2 === 0) moan(t, f, .55, .05 + .07 * inten, beat % 4 ? 'm' : 'a'); else breath(t, .4, .06); }
    else moan(t, f, .42 + .2 * (1 - inten), .07 + .1 * inten, beat % 3 ? 'a' : 'o');
    beat++;
  }
  function camera(t: number) {
    const f = c.far, inClimax = t >= S && t < S + CLIMAX, inGlow = t >= S + CLIMAX;
    let kind: Cam, u: number;
    if (inGlow) { kind = 'top'; u = (t - S - CLIMAX) / GLOW; }
    else if (inClimax) { kind = 'face'; u = (t - S) / CLIMAX; }
    else { const k = t % STAGE, half = k < STAGE / 2; kind = SHOTS[cur.p][half ? 0 : 1]; u = (half ? k : k - STAGE / 2) / (STAGE / 2); }
    if (c.camX !== undefined && kind !== 'top') kind = 'end';
    u = ease(u);
    let from: Vector3, to: Vector3, look: Vector3;
    switch (kind) {
      case 'side': from = V(CX + 1.75 * f, 1.5, -1.45); to = V(CX + 1.55 * f, 1.4, -1.7); look = V(CX, .88, -1.95); break;
      case 'face': from = V(CX + .9 * f, 1.22, -2.0); to = V(CX + .72 * f, 1.16, -2.2); look = V(CX, cur.p === 'reiten' && !inClimax ? 1.25 : .98, -2.4); break;
      case 'top': from = V(CX + .45 * f, 2.45, -1.35); to = V(CX + .35 * f, 2.3, -1.6); look = V(CX, .8, -1.95); break;
      case 'end': from = V(CX + .25, 1.95, .55 + .9 * f); to = V(CX + .15, 1.75, .25 + .7 * f); look = V(CX, .85, -1.95); break;
      default: from = V(CX + 1.25 * f, .98, -1.0); to = V(CX + 1.1 * f, 1.02, -1.25); look = V(CX, 1.2, -1.95);
    }
    const off = V(0, DY, DZ); from.addInPlace(off); to.addInPlace(off); look.addInPlace(off);
    if (c.camX !== undefined) { const sh = V(c.camX - CX, 0, 0); from.addInPlace(sh); to.addInPlace(sh); look.addInPlace(sh); }
    Vector3.LerpToRef(from, to, u, c.cam.position);
    // Kamera atmet mit: mehr Bewegung, je heißer es wird (wild und Sextape aus der Hand)
    const sway = (c.shake ? .02 : .006) + .012 * inten * amp;
    c.cam.position.x += Math.sin(t * 5.3) * sway; c.cam.position.y += Math.sin(t * 7.1) * sway * .7 + r2 * .006 * inten;
    c.cam.setTarget(look);
  }
  return {
    get kiss() { return kiss; },
    step(t: number, dt: number) {
      const i = t < S ? Math.floor(t / STAGE) : t < S + CLIMAX ? 2 : 3;
      if (i !== stage) {
        stage = i;
        if (i > 0 && !c.noCam) { cut.remove(); void cut.offsetWidth; document.body.appendChild(cut); setTimeout(() => cut.remove(), 750); }
        if (i < 3) { layout(steps[i]); if (!c.noCam) caption(stepLabel(steps[i], c.name)); } else { layout({ p: 'nah', me: false }); if (!c.noCam) caption('💜 Danach'); }
      }
      climax = t >= S && t < S + CLIMAX ? (t - S) / CLIMAX : 0;
      glow = t >= S + CLIMAX ? (t - S - CLIMAX) / GLOW : 0;
      inten = Math.min(1, t / (S + CLIMAX * .8));
      const k = t < S ? t % STAGE : 9;
      // Bewegung blendet nach jedem Schnitt weich ein, ist beim Höhepunkt am größten und steht danach still
      const target = stage === 3 ? 0 : climax > .8 ? 0 : (.55 + .35 * inten + .25 * climax) * ease(k / .9);
      amp += (target - amp) * Math.min(1, dt * (climax > .8 ? 7 : 3));
      const tempo = base * (1 + .2 * Math.min(stage, 2) + .7 * climax);
      const before = ph; ph += dt * tempo * Math.PI * 2;
      if (amp > .15 && Math.floor(ph / (Math.PI * 2)) > Math.floor(before / (Math.PI * 2))) onBeat();
      r = Math.sin(ph) * amp; r2 = (1 - Math.cos(ph)) * .5 * amp;
      // Höhepunkt: beide gleichzeitig, lang und laut, Herzschlag – dann schweres Atmen, Kichern, Kuss
      if (!peaked && climax > .78) {
        peaked = true; const [vMe, vYou] = c.voices, t0 = now() + .02;
        moan(t0, vMe * 1.3, 1.35, .22, 'a'); moan(t0 + .15, vYou * 1.25, 1.25, .2, 'o'); sfx('heart');
        if (!c.noCam) { flash.remove(); void flash.offsetWidth; document.body.appendChild(flash); setTimeout(() => flash.remove(), 1600); }
      }
      if (stage === 3) {
        const t0 = now() + .02;
        if (sighed === 0) { sighed = 1; breath(t0, 1.1, .1, 1000); breath(t0 + .5, 1.2, .09, 1300); }
        if (sighed === 1 && glow > .35) { sighed = 2; sfx('giggle'); }
        if (sighed === 2 && glow > .6) { sighed = 3; sfx('kiss'); }
      }
      // Wurzel-Bewegung im Takt (die Knochen-Posen kommen danach in pose())
      const [top, bot] = roles(), ht = home.get(top), hb = home.get(bot);
      if (ht && hb) {
        top.root.position.copyFrom(ht); bot.root.position.copyFrom(hb);
        if (cur.p === 'nah') { top.root.position.x += .012 * r; bot.root.position.x -= .012 * r; }
        else if (cur.p === 'loeffel') { top.root.position.x += .03 * r; top.root.position.y += .006 * r2; bot.root.position.x += .01 * r; }
        else if (cur.p === 'oben') { top.root.position.z -= .045 * r; top.root.position.y += .014 * r2; bot.root.position.z -= .012 * r; }
      }
      kiss = stage === 3 ? Math.min(1, glow * 2.5) * (1 - ease((glow - .85) / .15)) : cur.p === 'reiten' ? 0 : climax > 0 ? Math.max(0, 1 - climax * 1.6) : .35 + .55 * (.5 + .5 * Math.sin(t * .9));
      c.rim.intensity = 3.2 + 2.2 * inten * (.5 + .5 * Math.sin(ph)) * (stage === 3 ? .3 : 1);
      if (!c.noCam) camera(t);
    },
    /** Knochen-Posen (nach der Animation, jedes Bild; unpose() ist schon gelaufen) */
    pose() {
      const [top, bot] = roles();
      if (cur.p === 'reiten') { ride(top, bot); return; }
      if (cur.p === 'oben') {
        // oben stützt sich neben den Schultern ab, unten hält den Rücken
        for (const side of ['L', 'R']) {
          const s = W(B(top, `${side} UpperArm`)), sg = s.x >= CX ? 1 : -1;
          reach(top, side, V(CX + .34 * sg, .64 + DY, s.z + .03), V(sg, .6, .4));
        }
        backHold(bot, top);
      } else if (cur.p === 'loeffel') {
        // hinten: Arm von hinten um die Brust, Halskuss
        const sp = W(B(bot, 'Spine2')), mine = W(B(top, 'Spine2')), across = sp.subtract(mine).normalize();
        reach(top, upperArm(top, bot), sp.add(across.scale(.1)).add(V(0, .05, -.05)), V(0, 1, .5));
      } else backHold(c.me, c.you());
      const face = cur.p === 'loeffel' ? 0 : kiss, nk = cur.p === 'loeffel' ? kiss : 0;
      if (face > 0 || nk > 0) { embrace(top, bot, 0, face, 'none', .5, nk); if (face > 0) embrace(bot, top, 0, face * .85, 'none'); }
      // Höhepunkt: Kopf in den Nacken
      if (climax > .6 && climax < .98) { const w = Math.sin((climax - .6) / .38 * Math.PI) * .35; for (const a of [top, bot]) { const hd = B(a, 'Head'); aim(B(a, 'Neck'), hd, W(hd).add(up(a).scale(.3)), w); } }
    },
    done() { cut.remove(); flash.remove(); c.sheetHi?.setEnabled(false); },
  };

  /** Richtung „aus dem Gesicht heraus“ (für den Kopf in den Nacken): vom Hals zum Kopf weiter */
  function up(a: Actor) { const n = W(B(a, 'Neck')), hd = W(B(a, 'Head')); return hd.subtract(n).normalize(); }
  function upperArm(a: Actor, o: Actor) {
    // der Arm, der oben liegt (näher an der Decke), greift um die andere Person
    const l = W(B(a, 'L UpperArm')), rr = W(B(a, 'R UpperArm')); void o; return l.y >= rr.y ? 'L' : 'R';
  }
  function reach(a: Actor, side: string, target: Vector3, pole: Vector3, w = 1) {
    const sh = B(a, `${side} UpperArm`), el = B(a, `${side} Forearm`), ha = B(a, `${side} Hand`);
    if (sh && el && ha) ik2(sh, el, ha, target, pole, w);
  }
  /** Hände auf dem Rücken bzw. den Schulterblättern der anderen Person */
  function backHold(a: Actor, o: Actor) {
    const s1 = W(B(o, 'Spine1')), s2 = W(B(o, 'Spine2')), me = W(B(a, 'Spine2')), toO = s2.subtract(me); toO.y = 0;
    const dir = toO.lengthSquared() > 1e-4 ? toO.normalize() : V(0, 1, 0);
    for (const side of ['L', 'R']) {
      const sh = W(B(a, `${side} UpperArm`)), lat = sh.x >= W(B(a, 'Spine2')).x ? 1 : -1, hi = side === 'L';
      const spot = Vector3.Lerp(s1, s2, hi ? .8 : .2).add(dir.scale(.11)).add(V(.08 * lat, cur.p === 'oben' ? .1 : 0, 0));
      reach(a, side, spot, V(lat, -.3, .2), .9);
    }
  }
  /** Reiten: oben kniet aufrecht über der Hüfte, Knie neben dem Becken, Hände auf der Brust; unten hält die Hüften */
  function ride(top: Actor, bot: Actor) {
    const bp = W(B(bot, 'Pelvis')), pel = B(top, 'Pelvis');
    const want = V(CX, bp.y + .2 + .055 * r2, bp.z - .04 - .03 * r);
    const now0 = W(pel); top.root.position.addInPlace(want.subtract(now0));
    for (const side of ['L', 'R']) {
      const th = B(top, `${side} Thigh`), ca = B(top, `${side} Calf`), ft = B(top, `${side} Foot`); if (!th || !ca || !ft) continue;
      const sx = W(th).x >= CX ? 1 : -1;
      aim(th, ca, V(CX + .27 * sx, .66 + DY, bp.z - .28), 1);
      aim(ca, ft, V(CX + .3 * sx, .64 + DY, bp.z + .2), 1);
    }
    // Oberkörper: im Takt vor und zurück, beim Höhepunkt nach hinten
    const lean = climax > .5 ? .1 : -.06 - .05 * r;
    aim(B(top, 'Spine'), B(top, 'Neck'), W(pel).add(V(0, .6, lean)), .8);
    const chest = W(B(bot, 'Spine2'));
    for (const side of ['L', 'R']) { const sx = W(B(top, `${side} UpperArm`)).x >= CX ? 1 : -1; reach(top, side, chest.add(V(.11 * sx, .1, .02)), V(sx, -.2, .5)); }
    const hip = W(pel);
    for (const side of ['L', 'R']) { const sx = W(B(bot, `${side} UpperArm`)).x >= CX ? 1 : -1; reach(bot, side, hip.add(V(.17 * sx, -.02, .02)), V(sx, -.5, .3), .9); }
  }
}

/* Darkroom (nur „Inhalte ab 18“): statt Schwarzbild eine Szene auf der Liege hinten links im roten Nebel. Beide bleiben in
   Unterwäsche (im Darkroom gibt es keine Decke), kurzer Kuss im Stehen, dann der gleiche Ablauf wie im Bett. */
const LIEGE = { x: -4.6, feet: -1.42, dy: -.1 };
export async function darkroomScene(h: CineHost, look: Look, name: string, vibe: Vibe, voices: [number, number], done: () => void) {
  const sc = h.scene, me = h.player, pr = h.portrait(), myLook = { ...me.look };
  const you = await Actor.create(sc, { ...(civilFor(look, name) || look), outfit: 'underwear', style: undefined });
  me.setLook({ outfit: 'underwear', style: undefined });
  const cast = [me, you].flatMap((a) => a.root.getChildMeshes()), sel = cast.map((m) => m.alwaysSelectAsActiveMesh);
  cast.forEach((m) => { m.alwaysSelectAsActiveMesh = true; });
  const place = (a: Actor, x: number, z: number, yaw: number) => { a.root.rotationQuaternion = null; a.root.position.set(x, 0, z); a.root.rotation.set(0, yaw, 0); };
  place(me, -3.95, -.6, Math.PI / 2 + Math.PI); place(you, -3.95, -.94, 0);
  me.play('idle', .3); you.play('idle', .3);
  const saved = sc.lights.map((l: Light) => [l, l.intensity] as const);
  for (const [l] of saved) l.intensity *= .35;
  const red = new PointLight('dr_rot', new Vector3(-3.6, 2.4, -2.2), sc); red.diffuse = new Color3(1, .08, .18); red.intensity = 5; red.range = 6;
  const rim = new PointLight('dr_rim', new Vector3(-2.6, 1.6, -.4), sc); rim.diffuse = new Color3(.6, .2, 1); rim.intensity = 3; rim.range = 5;
  const bars = document.createElement('div'); bars.className = 'cine';
  bars.innerHTML = `<i></i><i></i><p>🖤 ${name.replace(/</g, '')} und du im Darkroom</p><em class="hotcap"></em><button type="button">Überspringen ›</button>`;
  document.body.appendChild(bars);
  const INTRO = 4.2, far = pr ? 1.45 : 1;
  const ctl = passion({ me, you: () => you, cam: h.camera, rim, far, vibe, voices, name, cap: bars.querySelector('.hotcap'), shake: true, at: LIEGE });
  let T = 0, ended = false;
  const obs = sc.onAfterAnimationsObservable.add(() => {
    unpose();
    if (T >= INTRO) { ctl.pose(); return; }
    const k = Math.min(1, T / 1.2); embrace(me, you, k, k, 'waist', .5 + .5 * Math.sin(T * 1.4), T > 2.6 ? 1 : 0); embrace(you, me, k, k * .9, 'neck');
  });
  const finish = () => {
    if (ended) return; ended = true;
    ctl.done(); sc.onAfterAnimationsObservable.remove(obs); unpose();
    h.cine = null; bars.remove(); red.dispose(); rim.dispose();
    for (const [l, i] of saved) l.intensity = i;
    cast.forEach((m, i) => { if (!m.isDisposed()) m.alwaysSelectAsActiveMesh = sel[i]; });
    place(me, -3.4, -.2, 0); me.setLook({ outfit: myLook.outfit || 'clothed', style: myLook.style }); me.play('idle');
    you.dispose(); done();
  };
  (bars.querySelector('button') as HTMLButtonElement).onclick = finish;
  sfx('kiss');
  h.cine = (dt: number) => {
    if (ended) return;
    T += dt; me.update(dt); you.update(dt);
    red.intensity = 4.5 + Math.sin(T * 2.1) * .8;
    if (T < INTRO) {
      const u = ease(T / INTRO);
      h.camera.position.set(-3.95 + (1.25 - .25 * u) * far, 1.6, -.77 + .3 * Math.sin(u * .8)); h.camera.setTarget(new Vector3(-3.95, 1.5, -.77));
      if (T > 1.6 && T - dt <= 1.6) sfx('kiss');
      if (T > 2.6 && T - dt <= 2.6) breath(now() + .02, .7, .06);
      return;
    }
    ctl.step(T - INTRO, dt);
    if (T >= INTRO + HOT_S) finish();
  };
  return finish;
}
