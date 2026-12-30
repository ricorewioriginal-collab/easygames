/** Eingabe für Minispiele: Tastatur, Controller und Touch – ein Bedienkonzept: Stick + A + B */
import type { Pad } from '@shared/mini';
import { h } from '../ui/dom';

const keys = new Set<string>();
addEventListener('keydown', (e) => keys.add(e.code));
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
const k = (...c: string[]): boolean => c.some((x) => keys.has(x));
const kb1 = (): Pad => ({ x: +k('KeyD') - +k('KeyA'), y: +k('KeyS') - +k('KeyW'), a: k('Space'), b: k('ShiftLeft', 'KeyE') });
const kb2 = (): Pad => ({ x: +k('ArrowRight') - +k('ArrowLeft'), y: +k('ArrowDown') - +k('ArrowUp'), a: k('Enter', 'NumpadEnter'), b: k('ShiftRight', 'Numpad0', 'Minus') });
export const pads = (): Gamepad[] => { try { return [...(navigator.getGamepads?.() ?? [])].filter((p): p is Gamepad => !!p && p.connected); } catch { return []; } };
function pad(p: Gamepad | undefined): Pad {
  if (!p) return { x: 0, y: 0, a: false, b: false };
  const b = (i: number): boolean => !!p.buttons[i]?.pressed, d = (v = 0): number => (Math.abs(v) < 0.22 ? 0 : v);
  return { x: d(p.axes[0]) || +b(15) - +b(14), y: d(p.axes[1]) || +b(13) - +b(12), a: b(0) || b(3), b: b(1) || b(2) };
}
const or = (...l: Pad[]): Pad => l.reduce((o, p) => ({ x: o.x || p.x, y: o.y || p.y, a: o.a || p.a, b: o.b || p.b }), { x: 0, y: 0, a: false, b: false });
export const isTouch = (): boolean => matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && innerWidth < 1100;

/** Bildschirm-Steuerung: Stick links, A/B rechts */
export class TouchPad {
  readonly root: HTMLElement;
  readonly p: Pad = { x: 0, y: 0, a: false, b: false };
  constructor(how: { stick?: string; a?: string; b?: string }, half = -1, color = '#fff') {
    const knob = h('i'), stick = h('div', { class: 'tstick' }, knob), zone = h('div', { class: 'tzone' }, stick);
    this.root = h('div', { class: 'touch' + (half < 0 ? '' : ' half h' + half), style: `--pc:${color}` }, how.stick ? zone : null);
    let id = -1, cx = 0, cy = 0;
    const mv = (e: PointerEvent): void => {
      if (e.pointerId !== id) return;
      const R = 46; let x = (e.clientX - cx) / R, y = (e.clientY - cy) / R;
      const l = Math.hypot(x, y);
      if (l > 1) { x /= l; y /= l; }
      knob.style.transform = `translate(${x * 34}px,${y * 34}px)`;
      this.p.x = Math.abs(x) < 0.16 ? 0 : x;
      this.p.y = Math.abs(y) < 0.16 ? 0 : y;
    };
    const up = (e: PointerEvent): void => { if (e.pointerId !== id) return; id = -1; this.p.x = this.p.y = 0; knob.style.transform = ''; stick.style.transform = ''; };
    zone.addEventListener('pointerdown', (e) => {
      if (id >= 0) return;
      e.preventDefault();
      id = e.pointerId;
      zone.setPointerCapture(id);
      stick.style.transform = '';
      const r = stick.getBoundingClientRect(), z = zone.getBoundingClientRect();
      cx = Math.max(z.left + 50, Math.min(z.right - 50, e.clientX));
      cy = Math.max(z.top + 50, Math.min(z.bottom - 50, e.clientY));
      stick.style.transform = `translate(${cx - r.x - r.width / 2}px,${cy - r.y - r.height / 2}px)`;
      mv(e);
    });
    zone.addEventListener('pointermove', mv);
    zone.addEventListener('pointerup', up);
    zone.addEventListener('pointercancel', up);
    for (const b of ['a', 'b'] as const) {
      const t = how[b];
      if (!t) continue;
      const q = h('button', { class: 'tb ' + b, type: 'button', 'data-pad-skip': true }, h('b', null, b.toUpperCase()), h('small', null, t.split(/ [(–]|,/)[0]!));
      const set = (on: boolean) => (e: Event): void => { e.preventDefault(); this.p[b] = on; q.classList.toggle('on', on); };
      q.addEventListener('pointerdown', (e) => { q.setPointerCapture(e.pointerId); set(true)(e); });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) q.addEventListener(n, set(false));
      this.root.append(q);
    }
  }
}
export interface Device { name: string; keys: string; read(): Pad; touch?: number }
/** Verteilt die Geräte auf n Spieler an diesem Bildschirm */
export function devices(n: number): Device[] {
  const P = pads().length;
  if (n <= 1) return [{ name: P ? 'Controller' : isTouch() ? 'Touch' : 'Tastatur', keys: P ? 'pad' : isTouch() ? 'touch' : 'kb', read: () => or(kb1(), kb2(), ...pads().map(pad)), touch: -1 }];
  const out: Device[] = [], free = Math.max(0, n - P);
  for (let i = 0; i < n; i++) {
    if (i >= free) out.push({ name: 'Controller ' + (i - free + 1), keys: 'pad', read: () => pad(pads()[i - free]) });
    else if (free === 1) out.push({ name: isTouch() ? 'Touch' : 'Tastatur', keys: isTouch() ? 'touch' : 'kb', read: () => or(kb1(), kb2()), touch: -1 });
    else if (i < 2) out.push({ name: isTouch() ? (i ? 'Touch rechts' : 'Touch links') : i ? 'Pfeiltasten' : 'WASD', keys: isTouch() ? 'touch' : i ? 'kb2' : 'kb1', read: i ? kb2 : kb1, touch: i });
    else out.push({ name: 'kein Gerät', keys: '', read: () => ({ x: 0, y: 0, a: false, b: false }) });
  }
  return out;
}
/** So viele Menschen können an diesem Gerät mitspielen */
export const maxLocal = (): number => Math.min(4, pads().length + 2);
export const KEYCAP: Record<string, { stick: string; a: string; b: string }> = {
  kb: { stick: 'WASD / Pfeile', a: 'Leertaste / Enter', b: 'Umschalt / E' },
  kb1: { stick: 'WASD', a: 'Leertaste', b: 'Umschalt links' },
  kb2: { stick: 'Pfeile', a: 'Enter', b: 'Umschalt rechts' },
  pad: { stick: 'Stick', a: 'A', b: 'B' },
  touch: { stick: 'Stick links', a: 'A', b: 'B' },
};
export { or };
