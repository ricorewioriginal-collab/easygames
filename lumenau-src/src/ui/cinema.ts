// Regie: spielt Filmszenen (story/scenes.ts) in der echten Stadt ab – Kamera, Figuren, Dialog, Entscheidungen.
import * as THREE from 'three';
import type { Audio } from '../audio/audio';
import type { Act, Face } from '../rendering/characters';
import type { World } from '../rendering/world';
import { CAST } from '../story/cast';
import type { Scene, Step } from '../story/scenes';
import { h } from './dom';

export interface CinemaHost {
  world: World;
  audio: Audio;
  root: HTMLElement;
  portrait(who: string, face: Face): string;
  /** Frühere Entscheidungen; neue werden hier abgelegt. */
  choices: Record<string, string>;
  speak(who: string, text: string): void;
  hush(): void;
}

const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export class Cinema {
  private el!: HTMLElement;
  private skipped = false;
  private alive = false;
  private anchor = { x: 24, z: 24, rot: 0, front: 1.5 };
  private cam = { from: new THREE.Vector3(), to: new THREE.Vector3(), lf: new THREE.Vector3(), lt: new THREE.Vector3(), t: 1, dur: 1, drift: 0 };
  private actors = new Set<string>();
  private advance: (() => void) | null = null;

  constructor(private host: CinemaHost) {}
  get playing(): boolean {
    return this.alive;
  }

  private local(x: number, z: number): [number, number] {
    const { rot } = this.anchor, c = Math.cos(rot), s = Math.sin(rot);
    return [this.anchor.x + x * c + z * s, this.anchor.z - x * s + z * c];
  }
  private ground(x: number, z: number): number {
    const w = this.anchor;
    // Auf der Leuchtturm-Insel und dem Steg stehen die Figuren höher
    if (x < 4.4 && z > 17 && z < 24 && w.x < 0) return Math.hypot(x - w.x, z - w.z) < 1.75 ? 0.36 : 0.235;
    return 0.03;
  }

  async play(sc: Scene): Promise<void> {
    const { world, audio, root } = this.host;
    this.alive = true;
    this.skipped = false;
    root.classList.add('cinema');
    const dialog = h('div', { class: 'dlg hidden', role: 'dialog', 'aria-live': 'polite' });
    this.el = h('div', { id: 'cinema' }, h('i', { class: 'lb top' }), h('i', { class: 'lb bot' }), h('div', { class: 'fade' }), h('div', { class: 'title' }), h('div', { class: 'letter hidden' }), dialog,
      h('button', { class: 'skip', id: 'cine-skip', onclick: (e: Event) => { e.stopPropagation(); this.skip(); } }, 'Überspringen ⏭'));
    this.el.addEventListener('click', () => this.advance?.());
    root.append(this.el);
    this.anchor = world.anchor('hall');
    world.placeCamera();
    this.setCam([7, 5, 11, 0, 0.5, 0], 0);
    audio.setTheme('story');
    try {
      await this.run(sc.steps);
    } finally {
      this.finish();
    }
  }
  skip(): void {
    this.skipped = true;
    this.host.hush();
    this.advance?.();
  }
  private finish(): void {
    const { world, root } = this.host;
    for (const a of this.actors) world.removeTag('cine:' + a);
    this.actors.clear();
    world.cine = null;
    world.mood = null;
    world.storm = false;
    world.showAll();
    world.sync();
    this.el.remove();
    root.classList.remove('cinema');
    this.alive = false;
    this.advance = null;
  }
  private q<T extends HTMLElement>(s: string): T {
    return this.el.querySelector<T>(s)!;
  }

  private setCam(c: number[], t: number): void {
    const portrait = innerWidth < innerHeight;
    const [ax, az] = this.local(c[0]!, c[2]!), [bx, bz] = this.local(c[3]!, c[5]!);
    const pos = new THREE.Vector3(ax, c[1]!, az), look = new THREE.Vector3(bx, c[4]!, bz);
    // Hochformat: etwas zurück, und das Bild rückt über das Dialogfenster
    if (portrait) pos.add(pos.clone().sub(look).multiplyScalar(0.34));
    look.y -= pos.distanceTo(look) * (portrait ? 0.1 : 0.045);
    const k = this.cam;
    if (t <= 0 || !this.host.world.cine) {
      k.from.copy(pos); k.to.copy(pos); k.lf.copy(look); k.lt.copy(look); k.t = 1;
      this.host.world.cine = { pos: pos.clone(), look: look.clone(), fov: portrait ? 44 : 32 };
    } else {
      k.from.copy(this.host.world.cine.pos); k.lf.copy(this.host.world.cine.look); k.to.copy(pos); k.lt.copy(look); k.t = 0; k.dur = t;
    }
    k.drift = 0;
    this.host.world.cine!.fov = portrait ? 44 : 32;
  }
  /** Pro Bild vom Spiel aufgerufen. */
  frame(dt: number): void {
    const w = this.host.world, k = this.cam;
    if (!this.alive || !w.cine) return;
    if (k.t < 1) {
      k.t = Math.min(1, k.t + dt / k.dur);
      const e = ease(k.t);
      w.cine.pos.lerpVectors(k.from, k.to, e);
      w.cine.look.lerpVectors(k.lf, k.lt, e);
    } else {
      // Sanftes Atmen der Kamera, damit das Bild nie einfriert
      k.drift += dt;
      const d = Math.min(1, k.drift / 14);
      w.cine.pos.lerpVectors(k.to, k.lt, 0.07 * ease(d * 0.5) * 2);
      w.cine.pos.y += Math.sin(k.drift * 0.6) * 0.012;
    }
  }

  private wait(sec: number, tap = true): Promise<void> {
    if (this.skipped) return Promise.resolve();
    return new Promise((res) => {
      const done = (): void => { clearTimeout(t); this.advance = null; res(); };
      const t = setTimeout(done, sec * 1000);
      if (tap) this.advance = done;
      else this.advance = () => { if (this.skipped) done(); };
    });
  }

  private async run(steps: Step[]): Promise<void> {
    for (const s of steps) await this.step(s);
  }
  private async step(s: Step): Promise<void> {
    const { world, audio } = this.host;
    if (s.if) {
      const [k, v] = s.if.split('=') as [string, string];
      if (this.host.choices[k] !== v) return;
    }
    if (s.at) {
      this.anchor = world.anchor(s.at);
      if (!this.skipped) {
        if (s.at === 'light') world.hideInBox(this.anchor.x + 9, this.anchor.z - 3, this.anchor.x + 24, this.anchor.z + 24);
        else {
          const [ax, az] = this.local(-6, this.anchor.front + 0.2), [bx, bz] = this.local(6, this.anchor.front + 7.5);
          world.hideInBox(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
        }
      }
      for (const a of this.actors) if (!s.put?.[a]) world.removeTag('cine:' + a);
      this.actors.clear();
    }
    if (s.put && !this.skipped)
      for (const [who, [x, z, deg]] of Object.entries(s.put)) {
        const [wx, wz] = this.local(x, z);
        const ch = world.addTag('cine:' + who, CAST[who]!.look, wx, wz, undefined, 0.7);
        ch.root.position.y = this.ground(wx, wz);
        ch.root.rotation.y = ((deg ?? 0) * Math.PI) / 180 + this.anchor.rot;
        this.actors.add(who);
      }
    if (s.hide) for (const a of s.hide) { world.removeTag('cine:' + a); this.actors.delete(a); }
    if (s.fx) await this.fx(s.fx);
    if (s.cam && !this.skipped) this.setCam(s.cam, s.t ?? 0);
    if (s.walk && !this.skipped) {
      for (const [who, [x, z]] of Object.entries(s.walk)) {
        const [wx, wz] = this.local(x, z), ch = world.tag('cine:' + who);
        if (!ch) continue;
        const d = Math.hypot(wx - ch.root.position.x, wz - ch.root.position.z);
        ch.speed = Math.max(0.7, d / Math.max(1.2, (s.t ?? 2.4) * 0.92));
        ch.walkTo(wx, wz);
      }
      await this.wait((s.t ?? 2.4) + 0.1);
      for (const [who, [x, z]] of Object.entries(s.walk)) {
        const ch = world.tag('cine:' + who);
        if (!ch) continue;
        const [wx, wz] = this.local(x, z);
        ch.root.position.x = wx; ch.root.position.z = wz; ch.target = null;
        this.faceOthers(who);
      }
    }
    if (s.title && !this.skipped) {
      const t = this.q('.title');
      t.replaceChildren(h('b', {}, s.title), h('span', {}, s.sub ?? ''));
      t.classList.add('on');
      audio.play('quest');
      await this.wait(s.wait ?? 3);
      t.classList.remove('on');
      await this.wait(0.5);
      return;
    }
    if (s.letter && !this.skipped) {
      const l = this.q('.letter');
      l.replaceChildren(h('p', {}, s.letter), h('small', {}, 'Weiter'));
      l.classList.remove('hidden');
      audio.play('page');
      this.host.speak('ada', s.letter);
      await new Promise<void>((r) => (this.advance = r));
      this.advance = null;
      this.host.hush();
      l.classList.add('hidden');
    }
    if (s.say && s.text && !this.skipped) await this.say(s.say, s.text, s.mood ?? 'normal', s.act);
    if (s.choice) await this.choose(s.choice);
    if (s.wait && !s.title) await this.wait(s.wait);
  }
  private faceOthers(who: string): void {
    const w = this.host.world, me = w.tag('cine:' + who);
    if (!me) return;
    let best: THREE.Vector3 | null = null, bd = 1e9;
    for (const a of this.actors) {
      const o = w.tag('cine:' + a);
      if (!o || a === who) continue;
      const d = o.root.position.distanceTo(me.root.position);
      if (d < bd) { bd = d; best = o.root.position; }
    }
    if (best) {
      const a = Math.atan2(best.x - me.root.position.x, best.z - me.root.position.z);
      // Halb zur Kamera gedreht, damit man das Gesicht sieht
      const c = w.cine ? Math.atan2(w.cine.pos.x - me.root.position.x, w.cine.pos.z - me.root.position.z) : a;
      const d = Math.atan2(Math.sin(c - a), Math.cos(c - a));
      me.root.rotation.y = a + d * 0.45;
    }
  }

  private async say(who: string, text: string, mood: Face, act?: Act): Promise<void> {
    const { world, audio } = this.host;
    const c = CAST[who]!;
    const dlg = this.q('.dlg');
    const body = h('p', {});
    dlg.replaceChildren(h('img', { src: this.host.portrait(who, mood), alt: '', draggable: 'false' }), h('div', { class: 'tx' }, h('b', {}, c.name, h('small', {}, c.role)), body), h('i', { class: 'nx' }, '▾'));
    dlg.classList.remove('hidden', 'done');
    const ch = world.tag('cine:' + who);
    for (const a of this.actors) { const o = world.tag('cine:' + a); if (o) o.talking = false; }
    if (ch) {
      ch.setFace(mood);
      ch.talking = true;
      this.faceOthers(who);
      if (act) ch.play(act);
    }
    this.host.speak(who, text);
    await new Promise<void>((res) => {
      let i = 0;
      const finish = (): void => {
        clearInterval(iv);
        body.textContent = text;
        dlg.classList.add('done');
        if (ch) ch.talking = false;
        this.advance = () => { this.advance = null; res(); };
        if (this.skipped) this.advance();
      };
      const iv = setInterval(() => {
        i += 2;
        body.textContent = text.slice(0, i);
        if (i % 6 === 0 && /\w/.test(text[i - 1] ?? '')) audio.blip(c.pitch);
        if (i >= text.length) finish();
      }, 34);
      this.advance = finish;
    });
    this.host.hush();
    dlg.classList.add('hidden');
  }

  /** Entscheidungen werden auch beim Überspringen gefragt: sie gehören dem Spieler. */
  private async choose(c: NonNullable<Step['choice']>): Promise<void> {
    const box = h('div', { class: 'choices' });
    const pick = await new Promise<number>((res) => {
      c.options.forEach((o, i) => box.append(h('button', { 'data-choice': o.id, onclick: (e: Event) => { e.stopPropagation(); this.host.audio.play('click'); res(i); } }, o.label)));
      this.el.append(box);
      this.advance = null;
      box.querySelector('button')?.focus();
    });
    box.remove();
    const o = c.options[pick]!;
    this.host.choices[c.key] = o.id;
    if (!this.skipped) await this.run(o.then);
  }

  private async fx(f: NonNullable<Step['fx']>): Promise<void> {
    const { world, audio } = this.host;
    const fade = this.q('.fade');
    switch (f) {
      case 'day': case 'dusk': case 'night':
        world.mood = f;
        audio.setTheme(world.storm ? 'tense' : f === 'night' ? 'night' : 'story');
        break;
      case 'storm':
        world.storm = true;
        audio.setTheme('tense');
        if (!this.skipped) audio.play('thunder');
        break;
      case 'calm':
        world.storm = false;
        audio.setTheme('story');
        break;
      case 'black':
        fade.classList.add('on');
        await this.wait(this.cam.t >= 1 && fade.dataset.first ? 0.7 : 0.05, false);
        fade.dataset.first = '1';
        break;
      case 'clear':
        fade.classList.remove('on');
        break;
      case 'beam':
        world.env.beamOn = 1;
        audio.setTheme('finale');
        if (!this.skipped) { audio.play('combo'); audio.play('horn'); }
        break;
      case 'beamoff':
        world.env.beamOn = 0;
        break;
      case 'fireworks':
        if (!this.skipped) world.fireworks(9);
        audio.setTheme('finale');
        break;
      case 'shake':
        if (!this.skipped) { world.shake(1); audio.play('thunder'); }
        break;
      case 'flash':
        if (!this.skipped) { world.flash(1); if (world.storm) audio.play('thunder'); }
        break;
      case 'splinter':
        if (!this.skipped && world.cine) {
          const p = world.cine.look.clone().setY(world.cine.look.y + 0.55);
          world.burst(p, ['#ffd76a', '#fff3c4', '#ffb86a'], 70, 0.9, 11, 0.1, 2.4);
          audio.play('splinter');
        }
        break;
    }
  }
}
