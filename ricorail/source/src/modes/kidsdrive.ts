// Kindermodus in der echten 3D-Welt: ein großer Knopf (Los, Halt, Türen auf, Türen zu), dazu Hupe und Kamera.
// Tempo, Signale und das genaue Halten übernimmt die Fahrautomatik. Man kann nichts falsch machen, nur Sterne sammeln.
import type { Session } from './session';
import type { Action } from '../input/input';
import { h, btn } from '../ui/dom';
import { hint } from '../ui/inputhint';
import { icon } from '../ui/icons';

export interface KidsLine { id: string; name: string; sub: string; route: string; line: string; form?: string; from?: string; to?: string; season?: 'spring' | 'summer' | 'autumn' | 'winter'; weather?: 'clear' | 'snow'; hour?: number }
/** Fahrten für Kinder: echte Züge des Spiels auf kurzen Abschnitten mit drei bis vier Halten */
export const KIDS_LINES: KidsLine[] = [
  { id: 'steam', name: 'Dampflok', sub: 'Zur alten Burg', route: 'f1', line: 'f1-mb' },
  { id: 'fast', name: 'Schnellzug', sub: 'Von Köln am Rhein entlang', route: 'd3', line: 'd3-ic', form: 'aero8', to: 'D3_7' },
  { id: 'double', name: 'Doppelstockzug', sub: 'Von Köln nach Bonn', route: 'd3', line: 'd3-re', to: 'D3_4' },
  { id: 'sbahn', name: 'S-Bahn', sub: 'Durch München', route: 'd4', line: 'd4-s', to: 'D4N_3' },
  { id: 'rack', name: 'Bergbahn', sub: 'Hinauf in den Schnee', route: 'f2', line: 'f2-z', season: 'winter' },
  { id: 'coast', name: 'Küstenzug', sub: 'Am Meer entlang', route: 'f4', line: 'f4-rb', to: 'F4_3' },
  { id: 'tram', name: 'Straßenbahn', sub: 'Durch die bunte Stadt', route: 'f3', line: 'f3-str' },
  { id: 'neon', name: 'Zukunftszug', sub: 'Durch die Stadt bei Nacht', route: 'f3', line: 'f3-ring', to: 'F3_3', hour: 21 },
];

export interface KidsHost {
  s: Session;
  warp(n: number): void;
  horn(down: boolean): void;
  camera(): void;
  pause(): void;
  say(text: string): void;
  sound(k: 'door_open' | 'door_beep' | 'ui_ok' | 'ui_click'): void;
  side(): 'L' | 'R' | null;
  done(stars: number, max: number): void;
}

type Phase = 'open' | 'board' | 'close' | 'ready' | 'run';
const FACE: Record<Phase, { cls: string; ic: string; label: string }> = {
  open: { cls: 'door', ic: 'doors', label: 'Türen auf' }, board: { cls: 'wait', ic: 'user', label: 'Einsteigen' },
  close: { cls: 'door', ic: 'doors', label: 'Türen zu' }, ready: { cls: 'go', ic: 'play', label: 'Los!' }, run: { cls: 'stop', ic: 'hand', label: 'Halt!' },
};
const BOARD_S = 7;

export class KidsDrive {
  private el: HTMLElement;
  private big: HTMLButtonElement; private face = '';
  private msgEl: HTMLElement; private starEl: HTMLElement; private bar: HTMLElement; private stopEl: HTMLElement; private hornEl: HTMLElement;
  private phase: Phase = 'open'; private go = false; private t = 0; private clock = 0;
  private stars = 0; private max = 0; private idx = -1;
  private legFrom = 0; private asked = false; private braked = false; private early = 0;
  private hornAsk = 0; private hornUsed = false; private msg = ''; private wasRed = false; private over = false; private stick = 0;

  constructor(root: HTMLElement, private host: KidsHost) {
    this.big = btn('', () => this.primary(), 'kbig') as HTMLButtonElement;
    this.starEl = h('div', { class: 'kst', 'aria-live': 'polite' });
    this.msgEl = h('div', { class: 'kbub', role: 'status' });
    this.bar = h('i'); this.stopEl = h('b');
    const round = (ic: string, label: string, on: () => void, a: Action) => btn([icon(ic, 34) as unknown as HTMLElement, hint(a)], on, 'krnd', { 'aria-label': label, title: label });
    this.hornEl = btn([icon('horn', 40) as unknown as HTMLElement, h('span', null, 'Hupe'), hint('horn')], () => { /* Halten: siehe unten */ }, 'krnd lab', { 'aria-label': 'Hupe' });
    this.hornEl.addEventListener('pointerdown', () => this.horn(true));
    for (const e of ['pointerup', 'pointerleave', 'pointercancel']) this.hornEl.addEventListener(e, () => this.horn(false));
    this.el = h('div', { class: 'hud kr' },
      h('div', { class: 'krt' }, round('pause', 'Pause', () => host.pause(), 'pause'),
        h('div', { class: 'krs' }, h('div', { class: 'krn' }, icon('train', 26) as unknown as HTMLElement, this.stopEl), h('div', { class: 'krb' }, this.bar)), this.starEl),
      this.msgEl,
      h('div', { class: 'krl' }, this.hornEl, round('camera', 'Kamera wechseln', () => host.camera(), 'camera')),
      h('div', { class: 'krr' }, this.big));
    root.appendChild(this.el);
    this.addStar(0);
    this.setMsg('Hallo! Du fährst heute den Zug. Mach zuerst die Türen auf.');
  }

  camera() { this.host.camera(); }

  // ---- gemeinsame Schnittstelle mit der normalen Anzeige
  setVisible(v: boolean) { this.el.style.display = v ? '' : 'none'; }
  setConductor(_on: boolean) { /* gibt es im Kindermodus nicht */ }
  setReplay(_on: boolean) { /* gibt es im Kindermodus nicht */ }
  dispose() { this.el.remove(); }

  private setMsg(m: string, speak = true) { if (m === this.msg) return; this.msg = m; this.msgEl.textContent = m; this.msgEl.classList.toggle('on', !!m); if (m && speak) this.host.say(m); }
  private addStar(n: number) {
    this.stars += n;
    this.starEl.replaceChildren(icon('star', 30), h('b', null, String(this.stars))); this.starEl.setAttribute('aria-label', `${this.stars} Sterne`);
    if (n) { this.host.sound('ui_ok'); this.starEl.classList.remove('pop'); void this.starEl.offsetWidth; this.starEl.classList.add('pop'); }
  }
  private horn(down: boolean) {
    this.host.horn(down);
    if (!down || this.hornAsk <= 0) return;
    this.hornAsk = 0; this.hornEl.classList.remove('call'); this.addStar(1); this.setMsg('Tuuut! Super gehupt!');
  }
  /** Tasten und Controller: gleiche Bedeutung wie die Knöpfe */
  action(a: Action, down: boolean): boolean {
    if (a === 'horn') { this.horn(down); return true; }
    if (a === 'pause' || a === 'camera' || a === 'screenshot') return false;
    if (!down) return true;
    if (a === 'throttleUp') { if (this.phase === 'ready' || (this.phase === 'run' && !this.go)) this.primary(); }
    else if (a === 'throttleDown') { if (this.phase === 'run' && this.go) this.primary(); }
    else if (a === 'doors' || a === 'doorsToggle' || a === 'doorsClose') { if (this.phase === 'open' || this.phase === 'close') this.primary(); }
    else if (a === 'pzb' || a === 'emergency' || a === 'ticket') this.primary();
    return true;
  }

  private primary() {
    const s = this.host.s, t = s.player; if (!t || this.over) return;
    const c = t.ctl;
    if (this.phase === 'open') {
      const side = this.host.side() ?? 'R';
      c.releaseL = c.openL = side === 'L'; c.releaseR = c.openR = side === 'R';
      this.host.sound('door_open'); this.phase = 'board'; this.t = 0;
      this.setMsg('Türen auf! Alle steigen ein.');
    } else if (this.phase === 'close') {
      c.openL = c.openR = c.releaseL = c.releaseR = false; this.host.sound('door_beep'); this.addStar(1); this.max++;
      const plan = s.world.plans.get(t.id);
      if (plan?.svc && plan.stopIdx >= plan.svc.stops.length) { this.finish(); return; }
      this.phase = 'ready'; this.setMsg('Türen zu. Jetzt drück auf Los!');
    } else if (this.phase === 'ready') {
      const plan = s.world.plans.get(t.id); if (plan) plan.dwellUntil = s.world.time;
      this.host.sound('ui_click'); this.phase = 'run'; this.go = true; this.idx = plan?.stopIdx ?? 0; this.legFrom = t.odo; this.asked = this.braked = this.hornUsed = false; this.early = 0;
      this.setMsg('Los geht die Fahrt!');
    } else if (this.phase === 'run') {
      if (!this.go) { this.go = true; this.setMsg('Weiter geht’s!'); return; }
      const d = this.dist();
      this.host.sound('ui_click');
      if (this.asked) { if (!this.braked) { this.braked = true; this.addStar(1); this.setMsg('Super gebremst!'); } }
      else if (d !== null && d < 60) return;
      else { this.go = false; this.early = 0; this.setMsg('Der Zug hält an. Drück auf Los, dann geht es weiter.'); }
    }
  }
  private dist(): number | null {
    const w = this.host.s.world, t = this.host.s.player!, plan = w.plans.get(t.id);
    return plan?.state === 'run' && plan.svc && w.stopTarget(t, plan)?.side ? w.stopPoint(t, plan)?.d ?? null : null;
  }
  private finish() { this.over = true; this.host.warp(1); this.setMsg(''); this.host.done(this.stars, this.max); }

  /** jede Runde vor der Simulation; lever = Stick/Trigger des Controllers (−1..1) */
  drive(dt: number, warp: number, lever: number) {
    const s = this.host.s, w = s.world, t = s.player; if (!t) return;
    const c = t.ctl;
    if (Math.abs(lever) > 0.5) { if (!this.stick) this.action(lever > 0 ? 'throttleUp' : 'throttleDown', true); this.stick = 1; } else this.stick = 0;
    c.emergency = false; c.panto = c.mainSwitch = c.engine = true; c.parking = false;
    t.sifaAck(); if (w.pzb.need > 0) w.pzbAck();
    const plan = w.plans.get(t.id); if (!plan) return;
    if (this.phase !== 'run') {
      this.host.warp(1); this.t += dt;
      plan.dwellUntil = w.time + 30; // Abfahrt bestimmt das Kind, die Fahrstraße wird schon gestellt
      w.autopilot(t, dt, 60, true);
      if (this.phase === 'board' && this.t > BOARD_S) { this.phase = 'close'; this.setMsg('Alle sind drin. Mach die Türen zu.'); }
      return;
    }
    const d = this.dist();
    if (this.go || this.asked) w.autopilot(t, dt * warp, 120, true);
    else { c.throttle = 0; c.brake = 0.55; c.dyn = 0.55; }
    c.horn = false;
    // lange Abschnitte zügiger: Zeitraffer nur auf freier Strecke
    const v = Math.abs(t.v), free = this.go && d !== null && v > 11 && t.odo - this.legFrom > 350;
    this.host.warp(free && d! > 4200 ? 4 : free && d! > 500 + v * v * 1.1 + v * 6 ? 2 : 1);
    if (d !== null && this.go && !this.asked && v > 2 && d < Math.max(110, v * v / 1.15 + v * 3)) {
      this.asked = true; this.max++; this.hornAsk = 0; this.hornEl.classList.remove('call');
      this.setMsg(`Da kommt ${this.name(plan.stopIdx)}. Drück auf Halt!`);
    }
    // Hupen: am Bahnübergang, sonst einmal je Abschnitt
    if (this.go && !this.asked && !this.hornUsed && v > 7) {
      const cr = w.net.def.crossings.some((x) => x.track === t.head.t && (x.s - t.head.s) * t.head.d > 40 && (x.s - t.head.s) * t.head.d < 260);
      if (cr || (t.odo - this.legFrom > 700 && d !== null && d > 1400)) {
        this.hornUsed = true; this.hornAsk = 9; this.max++; this.hornEl.classList.add('call');
        this.setMsg(cr ? 'Ein Bahnübergang! Drück auf die Hupe!' : 'Grüß mal alle Leute. Drück auf die Hupe!');
      }
    }
    if (this.hornAsk > 0 && (this.hornAsk -= dt) <= 0) { this.hornEl.classList.remove('call'); this.setMsg(''); }
    // angekommen
    if ((plan.state === 'dwell' || plan.state === 'done') && plan.stopIdx > this.idx && v < 0.1) {
      const last = plan.svc && plan.stopIdx >= plan.svc.stops.length;
      this.phase = 'open'; this.go = false; this.hornEl.classList.remove('call');
      this.setMsg(`${last ? 'Endstation' : 'Wir sind da'}: ${this.name(plan.stopIdx - 1)}. Mach die Türen auf!`);
    }
  }
  private name(i: number) { const w = this.host.s.world, st = w.plans.get(this.host.s.player!.id)?.svc?.stops[i]; return st ? w.stations.get(st.st)?.name ?? 'der Bahnhof' : 'der Bahnhof'; }

  update(dt: number) {
    if (this.over) return;
    this.clock += dt; if (this.clock < 0.15) return; this.clock = 0;
    const s = this.host.s, t = s.player; if (!t) return;
    const plan = s.world.plans.get(t.id);
    const f = this.phase === 'run' && !this.go ? FACE.ready : FACE[this.phase];
    const call = this.phase !== 'board' && (this.phase !== 'run' || !this.go || (this.asked && !this.braked));
    const key = f.label + call;
    if (key !== this.face) { this.face = key; this.big.className = `kbig ${f.cls}${call ? ' call' : ''}`; this.big.replaceChildren(icon(f.ic, 64), h('span', null, f.label), hint(null, { kb: 'Enter', pad: 0 }) ?? ''); this.big.setAttribute('aria-label', f.label); }
    const i = plan ? (this.phase === 'run' ? plan.stopIdx : Math.max(0, plan.arrived.length ? plan.stopIdx - 1 : 0)) : 0, n = this.name(i);
    const label = this.phase === 'run' ? `Nächster Halt: ${n}` : n;
    if (this.stopEl.textContent !== label) this.stopEl.textContent = label;
    const d = this.dist(), gone = t.odo - this.legFrom;
    this.bar.style.width = `${this.phase === 'run' ? (d !== null ? Math.min(100, (100 * gone) / Math.max(1, gone + d)) : 0) : this.phase === 'board' ? (100 * this.t) / BOARD_S : 0}%`;
    // rotes Signal erklären
    const wait = this.phase === 'run' && this.go && Math.abs(t.v) < 0.1 && gone < 5 || (this.phase === 'run' && this.go && !this.asked && Math.abs(t.v) < 0.05);
    if (wait) this.early += 0.15; else this.early = 0;
    if (this.early > 4 && !this.wasRed) { this.wasRed = true; this.setMsg('Das Signal ist noch rot. Wir warten auf Grün.'); }
    if (this.wasRed && Math.abs(t.v) > 0.5) { this.wasRed = false; this.setMsg('Grün! Weiter geht’s.'); }
    if (this.phase === 'run' && this.go && !this.asked && gone > 250 && this.hornAsk <= 0 && !this.wasRed && /Los geht|Weiter|Grün|Tuuut/.test(this.msg)) this.setMsg('');
  }
}

export const KIDS_DRIVE_CSS = `
.kr{font-size:calc(18px*var(--fs));--kb:min(168px,38vmin)}
.krt{position:absolute;left:var(--pl);right:var(--pr);top:var(--pt);display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.krs{flex:0 1 460px;background:#fffdf5;color:#17304d;text-shadow:none;border-radius:20px;padding:10px 18px 12px;box-shadow:0 5px 0 #0b1a3340}
.krn{display:flex;align-items:center;gap:10px;font-weight:800;font-size:1.05em;line-height:1.15}.krn svg{flex:none;color:#1a6fc4}
.krb{height:12px;border-radius:99px;background:#d9e3ec;margin-top:8px;overflow:hidden}.krb i{display:block;height:100%;width:0;border-radius:99px;background:#1a6fc4;transition:width .3s linear}
.kst{display:flex;align-items:center;gap:6px;background:#ffc400;color:#3b2600;text-shadow:none;border-radius:20px;padding:9px 16px 9px 12px;font-size:1.5em;line-height:1.3;box-shadow:0 5px 0 #0b1a3340}.kst svg{fill:#fff;color:#fff}
.kst.pop{animation:krp .5s ease-out}@keyframes krp{40%{transform:scale(1.35)}}
.kbub{position:absolute;left:50%;top:calc(var(--pt) + 92px);transform:translateX(-50%);width:max-content;max-width:min(88vw,640px);background:#fffdf5;color:#17304d;text-shadow:none;border-radius:22px;padding:12px 22px;font-weight:800;font-size:1.25em;line-height:1.25;text-align:center;box-shadow:0 5px 0 #0b1a3340;opacity:0;transition:opacity .25s}.kbub.on{opacity:1}
.krnd{pointer-events:auto;position:relative;appearance:none;border:0;border-radius:22px;width:72px;height:72px;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;background:#fffdf5;color:#17304d;font:800 .85em system-ui,sans-serif;box-shadow:0 5px 0 #0b1a3355;cursor:pointer;touch-action:none}
.krnd.lab{width:104px;height:104px;background:#1a6fc4;color:#fff}.krnd .ih,.kbig .ih{position:absolute;right:4px;top:4px}
.krnd:active,.kbig:active{transform:translateY(4px);box-shadow:none}
.krl{position:absolute;left:var(--pl);bottom:var(--pb);display:flex;align-items:flex-end;gap:14px}.krr{position:absolute;right:var(--pr);bottom:var(--pb)}
.kbig{pointer-events:auto;position:relative;appearance:none;border:6px solid #fffdf5;border-radius:50%;width:var(--kb);height:var(--kb);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font:900 calc(var(--kb)*.135)/1.1 system-ui,sans-serif;box-shadow:0 8px 0 #0b1a3366;cursor:pointer;touch-action:manipulation}
.kbig svg{width:40%;height:40%}.kbig.go{background:#159a4b}.kbig.stop{background:#d42a31}.kbig.door{background:#1a6fc4}.kbig.wait{background:#64788c}
.kbig.call,.krnd.call{animation:krc 1s ease-in-out infinite}@keyframes krc{50%{box-shadow:0 0 0 14px #ffc400bb}}
.kbig:focus-visible,.krnd:focus-visible{outline:5px solid #ffc400;outline-offset:3px}
.krend{text-align:center}.krend .kss{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin:12px 0;color:#ffc400}.krend .kss svg{fill:currentColor}.krend .kss .off{color:#41566e;fill:none}
@media (max-height:480px){.kr{font-size:calc(15px*var(--fs))}.kbub{top:calc(var(--pt) + 74px)}.krnd{width:60px;height:60px}.krnd.lab{width:86px;height:86px}}
@media (orientation:portrait) and (max-width:760px){.kr{font-size:calc(15.5px*var(--fs))}.krs{flex:1 1 auto;padding:9px 12px 11px}.kbub{top:calc(var(--pt) + 104px)}.krt{gap:8px}.krnd{width:60px;height:60px}.krnd.lab{width:92px;height:92px}}
@media (prefers-reduced-motion:reduce){.kbig.call,.krnd.call,.kst.pop{animation:none;outline:6px solid #ffc400}}
`;
