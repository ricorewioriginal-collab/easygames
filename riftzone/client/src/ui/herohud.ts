// HUD für Crossover-Helden: Fähigkeit mit Abklingring und Riftecho-Ritual.
import { HEROES, SWAP_TIME } from '../../../shared/src/heroes';
import type { SelfState } from '../../../shared/src/protocol';
import { Mode } from '../../../shared/src/types';
import { h, hex } from '../core/dom';
import { keyLabel, settings } from '../core/settings';

export class HeroHud {
  readonly root: HTMLElement;
  private readonly abil: HTMLElement;
  private readonly ring: HTMLElement;
  private readonly name: HTMLElement;
  private readonly sub: HTMLElement;
  private readonly swap: HTMLElement;
  private readonly bar: HTMLElement;
  private lastHero = -1;

  constructor() {
    this.ring = h('div', { class: 'aring' });
    this.name = h('b');
    this.sub = h('span', { class: 'key' });
    this.abil = h('div', { class: 'abil' }, this.ring, h('div', { class: 'tx' }, this.name, this.sub));
    this.bar = h('i');
    this.swap = h('div', { class: 'swapbar panel', style: 'display:none' }, h('span', null, '🌀 Riftecho …'), this.bar);
    this.root = h('div', null, this.abil, this.swap);
  }

  update(s: SelfState | null, touch: boolean, padConnected: boolean): void {
    const show = !!s && s.alive && s.body.mode !== Mode.Dead && s.body.mode !== Mode.Bus;
    this.abil.style.display = show && !touch ? '' : 'none';
    if (!s) {
      this.swap.style.display = 'none';
      return;
    }
    const hd = HEROES[s.hero] ?? HEROES[0]!;
    if (hd.id !== this.lastHero) {
      this.lastHero = hd.id;
      this.ring.textContent = hd.icon;
      this.abil.style.setProperty('--hc', hex(hd.color));
    }
    const p = s.abilCd > 0 ? 1 - s.abilCd / hd.cd : 1;
    this.ring.style.setProperty('--p', p.toFixed(3));
    this.abil.classList.toggle('ready', s.abilCd <= 0);
    this.name.textContent = `${hd.name} · ${hd.abilityName}`;
    const key = padConnected ? 'LB + RB' : keyLabel(settings.data.keys.ability);
    this.sub.textContent = s.abilT > 0 ? `aktiv ${s.abilT.toFixed(1)} s` : s.abilCd > 0 ? `${Math.ceil(s.abilCd)} s` : `bereit · ${key}`;
    if (s.swapT > 0) {
      this.swap.style.display = '';
      this.bar.style.transform = `scaleX(${(1 - s.swapT / SWAP_TIME).toFixed(3)})`;
    } else this.swap.style.display = 'none';
  }
}
