// HUD: Tacho, Geschwindigkeitsbegrenzung, Signal, nächster Halt, Fahrplan, Ziele, Meldungen, Warnungen,
// Minikarte und Touch-Bedienung (Fahr-/Bremshebel, Knöpfe). DOM wird nur bei Änderungen neu geschrieben.
import type { Game } from '../app/game';
import type { Session } from '../modes/session';
import type { Settings } from '../save/store';
import type { Action } from '../input/input';
import { lookahead } from '../operations/lookahead';
import { h, btn, clear, hhmm, toast } from './dom';
import { hint, inputMode, padName } from './inputhint';
import { icon } from './icons';
import { guide, fmtDist } from './guide';

type Mode = 'drive' | 'box' | 'world';

export class Hud {
  private el: HTMLElement;
  private g: Game;
  private s: Session;
  private set: Settings;
  private mode: Mode;
  private acc = 0;
  private parts: Record<string, HTMLElement> = {};
  private cache: Record<string, string> = {};
  private knob: HTMLElement | null = null;
  private leverEl: HTMLElement | null = null;
  private dragging = false;
  private ctxBtns: HTMLElement | null = null;
  private visible = true;
  private replayOn = false;
  private open = false;
  private legFrom = 0; private legKey = ''; private vShow = 0;
  /** Einfache Bedienung: nur Hebel, Horn und Schnellbremsung */
  private simple: boolean;
  /** Fahr-Bedienelemente und Schaffner-Bedienelemente (umschaltbar) */
  private driveEls: HTMLElement[] = [];
  private condEl: HTMLElement | null = null;
  private condOn = false;

  constructor(root: HTMLElement, game: Game, s: Session, settings: Settings, mode: Mode) {
    this.g = game; this.s = s; this.set = settings; this.mode = mode;
    const P = <T extends Element>(k: string, el: T): T => { this.parts[k] = el as unknown as HTMLElement; return el; };
    const drive = mode === 'drive' && !!s.player;
    const simple = this.simple = settings.controls === 'simple';
    const minimal = settings.hud === 'minimal';
    const T = (ic: string, label: string, a: Action | (() => void), hk: HTMLElement | null, cls = '') => btn([icon(ic) as unknown as HTMLElement, hk], () => (typeof a === 'string' ? this.act(a) : a()), `tbtn ${cls}`, { title: label, 'aria-label': label });

    // obere Leiste: Pause/Menü – Fahrplankarte – Ansicht
    const l = h('div', { class: 'tg' }, T('pause', 'Pause', () => this.g.setPaused(true), hint('pause')), drive ? T('menu', 'Befehlsmenü', () => this.g.toggleCommandMenu(), hint('menu')) : T('help', 'Hilfe', () => this.g.showHelp(), hint('help')));
    const r = h('div', { class: 'tg' },
      mode === 'world' && !s.player ? T('next', 'Nächstem Zug folgen', () => this.g.watchNext(), hint(null, { kb: 'R', pad: 5 })) : null,
      drive && game.canConduct() ? P('condBtn', T('ticket', 'Schaffner-Modus', 'conductor', hint('conductor'), 'opt')) : null,
      T('camera', 'Kamera wechseln', 'camera', hint('camera')), T('map', 'Karte', 'map', hint('map')),
      P('warpB', btn([icon('fast') as unknown as HTMLElement, P('warp', h('i', { class: 'wx' }, '')), hint('timewarp')], () => this.act('timewarp'), 'tbtn', { title: 'Zeitraffer', 'aria-label': 'Zeitraffer' })));
    const card = drive
      ? h('div', { class: 'route', role: 'button', tabindex: '0', title: 'Fahrplan und Ziele ein-/ausklappen', onclick: () => { this.open = !this.open; this.cache.more = ''; this.acc = 1; } },
        h('div', { class: 'rl' }, P('rk', h('span', { class: 'rk' }, '')), P('rn', h('b', { class: 'rn' }, '')), P('rd', h('span', { class: 'rd' }, ''))),
        h('div', { class: 'rbar' }, P('rbar', h('i'))),
        h('div', { class: 'rs' }, P('clock', h('span', null, '')), P('delay', h('span', null, '')), P('pts', h('span', { class: 'pts' }, ''))),
        P('more', h('div', { class: 'more' })))
      : h('div', { class: 'route' }, h('div', { class: 'rl' }, P('clock', h('b', { class: 'rn' }, '')), P('info', h('span', { class: 'rd' }, ''))), P('more', h('div', { class: 'more' })));
    const top = h('div', { class: 'top' }, l, card, r);

    const gd = P('guide', h('div', { class: 'guide', 'aria-live': 'polite' }));
    const tl = h('div', { class: 'tl' }, gd, P('msgs', h('div', { class: 'msgs' + (minimal ? ' min' : ''), 'aria-live': 'polite' })));
    const warn = P('warn', h('div', { class: 'warnbig', role: 'alert' }, ''));
    const repl = P('replay', h('div', { class: 'warnbig rep' }, 'Wiederholung · F8 beendet'));
    const praise = P('praise', h('div', { class: 'praise', 'aria-live': 'polite' }, ''));
    const kids: HTMLElement[] = [top, tl, warn, repl, praise];
    if (drive) {
      const left = settings.touchLayout === 'left';
      // Kombihebel: vorn/oben = Zugkraft, Mitte = 0, hinten/unten = Bremsen
      const knob = h('div', { class: 'knob' }, P('knobT', h('b', null, '0')));
      const lever = h('div', { class: 'lever', role: 'slider', 'aria-label': 'Fahr- und Bremshebel', 'aria-valuemin': '-100', 'aria-valuemax': '100', tabindex: '0' },
        h('div', { class: 'slot' }, P('fill', h('i'))), ...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => h('div', { class: `notch ${k > 0 ? 'f' : k < 0 ? 'b' : 'z'}`, style: `top:calc(30px + (100% - 60px) * ${(1 - (k / 4 + 1) / 2).toFixed(3)})` })),
        h('span', { class: 'lt' }, 'FAHREN'), h('span', { class: 'lb' }, 'BREMSEN'), knob,
        h('div', { class: 'lk u', 'aria-hidden': 'true' }, hint('throttleUp')), h('div', { class: 'lk d', 'aria-hidden': 'true' }, hint('throttleDown')));
      this.knob = knob; this.leverEl = lever;
      lever.addEventListener('pointerdown', this.lpd); lever.addEventListener('pointermove', this.lpm);
      lever.addEventListener('pointerup', this.lpu); lever.addEventListener('pointercancel', this.lpu);
      const B = (ic: string, a: Action, title: string, short: string, cls = '', hold = false) => {
        const b = h('button', { class: `tbtn lab ${cls}`, type: 'button', title, 'aria-label': title }, icon(ic) as unknown as HTMLElement, h('small', null, short), hint(a));
        if (hold) {
          b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.g.onAction(a, true); b.classList.add('on'); });
          const up = () => { if (b.classList.contains('on')) { this.g.onAction(a, false); b.classList.remove('on'); } };
          b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
        } else b.addEventListener('click', (e) => { e.stopPropagation(); this.act(a); });
        return b;
      };
      const horn = B('horn', 'horn', 'Signalhorn (halten)', 'Horn', '', true), stop = B('emergency', 'emergency', 'Schnellbremsung', 'Not-Halt', 'red'), afb = P('afb', B('gauge', 'afb', 'AFB: Tempo automatisch halten', 'AFB'));
      const btns = simple ? h('div', { class: 'tbtns' }, afb, horn, stop)
        : h('div', { class: 'tbtns real' }, P('dBtn', B('doors', 'doorsToggle', 'Türen freigeben oder schließen', 'Türen')), P('sBtn', B('hand', 'pzb', 'Wachsam und Sifa quittieren', 'Wachsam')), P('vBtn', B('rev', 'reverser', 'Richtungswender', 'Wender')), afb, horn, stop);
      if (!simple) this.parts.vBtn.addEventListener('contextmenu', (e) => { e.preventDefault(); this.act('reverserBack'); });
      const ctl = h('div', { class: `ctl ${left ? 'left' : ''}` }, btns, lever);
      const dash = h('div', { class: `dash ${left ? 'left' : ''}` }, this.gauge(P), h('div', { class: 'sigc' },
        P('sigb', h('div', { class: 'ks' }, P('zs', h('em', null, '')), h('span', { class: 'plate' }, h('u', { class: 'r' }), h('u', { class: 'g' }), h('u', { class: 'y' })))),
        P('sigt', h('small', null, '')),
        P('nl', h('div', { class: 'nl' }, P('nlim', h('span', { class: 'lim' }, '')), P('nlimd', h('small', null, ''))))),
      P('ctlinfo', h('div', { class: 'air' }, '')));
      kids.push(dash, ctl); this.driveEls.push(ctl);
      const W = (ic: string, d: number, title: string) => {
        const b = h('button', { class: 'tbtn', type: 'button', title, 'aria-label': title }, icon(ic) as unknown as HTMLElement);
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.g.setWalk(d); b.classList.add('on'); });
        const up = () => { if (b.classList.contains('on')) { this.g.setWalk(0); b.classList.remove('on'); } };
        b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
        return b;
      };
      const down = W('down', -1, 'Zurück gehen (S)'); down.style.cssText = 'grid-row:2;grid-column:1';
      this.condEl = h('div', { class: `cond ${left ? 'bl' : 'br'}`, style: 'display:none' },
        P('condt', h('div', { class: 'box small' }, '')),
        h('div', { class: 'cbtns' },
          W('up', 1, 'Vorwärts gehen (W)'), btn(icon('turn') as unknown as HTMLElement, () => this.g.turnAround(), 'tbtn', { title: 'Umdrehen', 'aria-label': 'Umdrehen' }), down,
          P('tick', btn('Fahrkarte prüfen', () => this.act('ticket'), 'btn primary', { title: 'Fahrkarte prüfen (Enter)' })),
          btn('Selbst fahren', () => this.act('conductor'), 'btn small', { title: 'Zurück an den Fahrhebel (F4)', style: 'grid-row:2;grid-column:2/4' })));
      kids.push(this.condEl);
      const m = inputMode();
      toast(m === 'pad' ? `${padName(7)} fahren, ${padName(6)} bremsen, ${padName(5)} alle Funktionen` : m === 'touch' ? 'Hebel nach oben schieben: fahren. Nach unten: bremsen.' : 'W oder Pfeil hoch: fahren. S oder Pfeil runter: bremsen. F1: Hilfe', 'info', 6000);
    }
    this.ctxBtns = h('div', { class: 'bc' });
    kids.push(this.ctxBtns);
    this.el = h('div', { class: `hud${simple ? ' simple' : ''}` }, ...kids);
    root.appendChild(this.el);
    this.update(1);
  }

  // ---------------------------------------------------- Tacho
  private vMax = 160;
  private gauge(P: <T extends Element>(k: string, el: T) => T) {
    const t = this.s.player!; const M = this.vMax = Math.max(80, Math.ceil((t.vmax + 10) / 20) * 20);
    const step = M > 200 ? 40 : 20, pt = (v: number, r: number) => { const a = ((-220 + 260 * (v / M)) * Math.PI) / 180; return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r]; };
    let tk = '';
    for (let v = 0; v <= M; v += step / 4) { const big = v % step === 0, [x1, y1] = pt(v, 84), [x2, y2] = pt(v, big ? 72 : 78); tk += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke-width="${big ? 3 : 1.5}" stroke="${big ? '#fff' : '#8fa5bd'}"/>`; if (big) { const [x, y] = pt(v, 58); tk += `<text x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}" font-size="13">${v}</text>`; } }
    const box = h('div', { class: 'gauge' });
    box.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="gg" cx=".5" cy=".35"><stop offset="0" stop-color="#1b2c42"/><stop offset="1" stop-color="#070d16"/></radialGradient></defs><circle cx="100" cy="100" r="98" fill="url(#gg)" stroke="#33475f" stroke-width="2.500"/><path class="over" fill="none" stroke="#e5484d" stroke-width="7"/><path class="run" fill="none" stroke="#35c98b" stroke-width="7"/><g text-anchor="middle" fill="#cfdceb" font-weight="600">${tk}</g><path class="tgt" fill="#ffd23c"/><g class="needle"><path d="M100 104L98.500 100 28 98.800 28 101.200z M100 96" fill="#ff8a1f" stroke="#ff8a1f" stroke-width="2"/></g><circle cx="100" cy="100" r="31" fill="#0b1420" stroke="#33475f" stroke-width="2"/></svg>`;
    const q = (c: string) => box.querySelector(c) as SVGElement;
    P('over', q('.over')); P('run', q('.run')); P('tgt', q('.tgt')); P('needle', q('.needle'));
    box.append(P('speed', h('div', { class: 'speed', 'aria-live': 'off' }, '0')), h('div', { class: 'kmh' }, 'km/h'), P('lim', h('div', { class: 'lim', title: 'Zulässige Geschwindigkeit' }, '')),
      h('div', { class: 'lampsr' }, P('lD', h('s', { title: 'Türen offen' }, 'T')), P('lS', h('s', { class: 'w', title: 'Sifa' }, 'SIFA')), P('lP', h('s', { class: 'y', title: 'PZB 1000 Hz' }, '1000')), P('lB', h('s', { class: 'r', title: 'Zwangsbremsung' }, 'ZB'))));
    return box;
  }
  private arc(v0: number, v1: number, r: number) {
    const M = this.vMax, f = (v: number) => ((-220 + 260 * (Math.max(0, Math.min(M, v)) / M)) * Math.PI) / 180, a = f(v0), b = f(v1);
    return b - a < 0.01 ? '' : `M${(100 + Math.cos(a) * r).toFixed(1)} ${(100 + Math.sin(a) * r).toFixed(1)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${(100 + Math.cos(b) * r).toFixed(1)} ${(100 + Math.sin(b) * r).toFixed(1)}`;
  }

  private act(a: Action) { this.g.onAction(a, true); this.g.onAction(a, false); }

  // ---------------------------------------------------- Hebel
  private leverFromY(e: PointerEvent) {
    const r = this.leverEl!.getBoundingClientRect();
    const f = 1 - (e.clientY - r.top - 30) / Math.max(1, r.height - 60); // 0 unten .. 1 oben
    // auf Raststufen einrasten (⅛-Schritte), mit kurzem Rütteln auf dem Handy
    const v = Math.round(Math.max(-1, Math.min(1, f * 2 - 1)) * 8) / 8;
    if (v !== this.g.getLever()) { try { navigator.vibrate?.(12); } catch { /* egal */ } }
    this.g.setLever(v);
  }
  private lpd = (e: PointerEvent) => { e.preventDefault(); e.stopPropagation(); this.dragging = true; this.leverEl!.setPointerCapture?.(e.pointerId); this.leverFromY(e); };
  private lpm = (e: PointerEvent) => { if (this.dragging) { e.stopPropagation(); this.leverFromY(e); } };
  private lpu = () => { this.dragging = false; };

  /** Schaffner-Modus: Hebel ausblenden, Geh- und Prüfknöpfe zeigen */
  setConductor(on: boolean) {
    this.condOn = on;
    for (const e of this.driveEls) e.style.display = on ? 'none' : '';
    this.el.classList.toggle('cnd', on);
    if (this.condEl) this.condEl.style.display = on ? '' : 'none';
    this.parts.condBtn?.classList.toggle('on', on);
    this.cache.condt = ''; this.acc = 1;
  }

  setVisible(v: boolean) { this.visible = v; this.el.style.display = v ? '' : 'none'; }
  setReplay(on: boolean) { this.replayOn = on; this.parts.replay?.classList.toggle('on', on); }

  /** Text nur setzen, wenn er sich geändert hat */
  private put(k: string, text: string) { const el = this.parts[k]; if (!el || this.cache[k] === text) return; this.cache[k] = text; el.textContent = text; }
  private html(k: string, key: string, build: () => (HTMLElement | string)[]) {
    const el = this.parts[k]; if (!el || this.cache[k] === key) return; this.cache[k] = key; clear(el); for (const c of build()) el.append(c);
  }

  private attr(k: string, name: string, v: string) { const el = this.parts[k]; if (!el || this.cache[k + name] === v) return; this.cache[k + name] = v; el.setAttribute(name, v); }
  private on(k: string, v: boolean, cls = 'on') { const el = this.parts[k], c = v ? '1' : ''; if (!el || this.cache[k + cls] === c) return; this.cache[k + cls] = c; el.classList.toggle(cls, v); }

  update(dt: number) {
    if (!this.visible) return;
    const s = this.s, w = s.world, t = s.player;
    // jedes Bild: Hebel und Nadel (flüssig)
    if (this.knob && this.leverEl && t) {
      const L = this.g.getLever(), H = this.leverEl.clientHeight || 220;
      const y = (1 - (L + 1) / 2) * (H - 60);
      this.knob.style.transform = `translateY(${y.toFixed(1)}px)`;
      const f = this.parts.fill; f.style.top = `${Math.min(y, (H - 60) / 2) + 30 - 14}px`; f.style.height = `${Math.abs(y - (H - 60) / 2)}px`; f.className = L < 0 ? 'b' : '';
      this.attr('knobT', 'data-v', ''); this.put('knobT', this.g.afbOn ? 'AFB' : L > 0.01 ? `${Math.round(L * 100)}` : L < -0.01 ? `${Math.round(-L * 100)}` : '0');
      this.leverEl.classList.toggle('br', L < -0.01); this.leverEl.classList.toggle('go', L > 0.01);
      this.leverEl.setAttribute('aria-valuenow', String(Math.round(L * 100)));
      const k = Math.abs(t.kmh); this.vShow += (k - this.vShow) * Math.min(1, dt * 8);
      this.parts.needle?.setAttribute('transform', `rotate(${(-40 + 260 * Math.min(1, this.vShow / this.vMax)).toFixed(2)} 100 100)`);
    }
    this.acc += dt;
    if (this.acc < 0.2) return;
    this.acc = 0;
    this.put('warp', this.g.warpFactor > 1 ? `×${this.g.warpFactor}` : ''); this.on('warpB', this.g.warpFactor > 1);
    this.put('clock', hhmm(w.time));
    const recent = s.messages.filter((m) => w.time - m.t < 7 * this.g.warpFactor).slice(-2);
    this.html('msgs', recent.map((m) => m.t + m.msg).join('|'), () => recent.map((m) => h('div', { class: m.sev }, m.msg)));
    const goals = () => s.goals.map((g) => h('div', { class: `goal ${g.done ? 'ok' : g.failed ? 'bad' : ''}` }, h('i', null, g.done ? '✓' : g.failed ? '✕' : ''), `${g.text}${g.value ? ` (${g.value})` : ''}`));
    const goalKey = s.goals.map((g) => `${g.done}${g.failed}${g.value ?? ''}`).join('|');
    if (!t || this.mode !== 'drive') {
      const n = w.trains.size;
      this.put('info', `${n} Züge${this.mode === 'box' ? ' · Stellwerk' : ''}`);
      this.html('more', goalKey, goals); this.on('more', s.goals.length > 0);
      this.ctxButtons([]);
      return;
    }
    const la = lookahead(w.net, w.il, t.head, 3000, { pass: t.meta.zs1 as string | undefined });
    const kmh = Math.abs(t.kmh), lim = w.limitUnder(t), c = t.ctl;
    this.put('speed', String(Math.round(kmh))); this.on('speed', kmh > lim + 3, 'bad');
    this.put('lim', String(Math.round(lim)));
    const nl = la.targets.find((x) => x.kind === 'limit' && x.v * 3.6 < lim - 1 && x.d > 1);
    const nv = nl ? nl.v * 3.6 : 0;
    this.on('nl', !!nl); this.put('nlim', nl ? String(Math.round(nv)) : ''); this.put('nlimd', nl ? fmtDist(nl.d) : '');
    this.attr('over', 'd', this.arc(lim, this.vMax, 91)); this.attr('run', 'd', this.arc(0, Math.min(kmh, lim), 91));
    if (nl) { const a = ((-220 + 260 * Math.min(1, nv / this.vMax)) * Math.PI) / 180, p = (r: number, o: number) => `${(100 + Math.cos(a + o) * r).toFixed(1)} ${(100 + Math.sin(a + o) * r).toFixed(1)}`; this.attr('tgt', 'd', `M${p(82, 0)}L${p(96, 0.07)}L${p(96, -0.07)}z`); } else this.attr('tgt', 'd', '');
    // Signal als Ks-Bild
    const sig = la.targets.find((x) => x.kind === 'signal');
    const st = sig?.sig, asp = st?.aspect ?? 'none', yel = asp === 'caution' || ((asp === 'go' || asp === 'slow') && !!st?.expectStop);
    this.attr('sigb', 'class', `ks ${!sig ? 'none' : asp === 'stop' ? 'r' : yel ? 'y' : 'g'}`);
    this.put('zs', sig && asp !== 'stop' && st?.speed && st.speed < 160 ? String(Math.floor(st.speed / 10)) : '');
    this.put('sigt', sig ? fmtDist(sig.d) : 'frei');
    this.attr('sigb', 'aria-label', !sig ? 'kein Signal voraus' : asp === 'stop' ? 'Signal: Halt' : yel ? 'Signal: Fahrt, Halt erwarten' : 'Signal: Fahrt');
    // Leuchtmelder
    this.on('lD', t.doorsOpen || c.releaseL || c.releaseR); this.on('lS', t.sifaWarn); this.on('lP', w.pzb.need > 0 || w.pzb.monitor > 0); this.on('lP', w.pzb.need > 0, 'bl'); this.on('lB', !!t.forcedBrake || c.emergency);
    this.on('afb', this.g.afbOn); if (this.parts.sBtn) this.on('sBtn', w.pzb.need > 0 || t.sifaWarn, 'call'); if (this.parts.dBtn) this.on('dBtn', c.releaseL || c.releaseR);
    if (this.parts.vBtn) this.put('ctlinfo', `${c.reverser === 1 ? 'V' : c.reverser === -1 ? 'R' : '0'} · HL ${t.brake.pipe.toFixed(1)} · C ${(t.brake.cyl * 3.8).toFixed(1)} bar${t.traction === 'steam' ? ` · Kessel ${t.boiler.toFixed(0)} bar · Wasser ${Math.round(t.glass * 100)} %` : ''}`);
    else this.put('ctlinfo', '');
    // Warnungen
    const z = w.pzb;
    const warn = t.forcedBrake ? (t.forcedBrake === '!PZB' ? 'PZB-Zwangsbremsung' : t.forcedBrake.includes('SPAD') ? 'Halt zeigendes Signal überfahren!' : t.forcedBrake.replace(/^!/, '')) : z.need > 0 ? 'PZB 1000 Hz: Wachsam!' : t.sifaWarn ? 'Sifa: bitte quittieren!' : '';
    this.put('warn', warn); this.on('warn', !!warn && !this.replayOn);
    // Fahrplankarte
    const plan = w.plans.get(t.id), svc = plan?.svc;
    const sp = svc && plan.state === 'run' && w.stopTarget(t, plan)?.side ? w.stopPoint(t, plan) : null;
    if (svc) {
      const cur = plan.stopIdx, here = plan.state === 'dwell' && cur > 0 ? cur - 1 : cur, delay = Math.round(plan.delay / 60);
      const nx = svc.stops[here];
      if (this.legKey !== `${cur}`) { this.legKey = `${cur}`; this.legFrom = t.odo; }
      this.put('rk', plan.state === 'dwell' ? 'Halt' : 'Nächster Halt'); this.put('rn', nx ? w.stations.get(nx.st)?.name ?? nx.st : 'Endstation');
      const d = sp ? sp.d : null; this.put('rd', d !== null ? fmtDist(Math.max(0, d)) : '');
      const done = d !== null ? Math.max(0, Math.min(1, (t.odo - this.legFrom) / Math.max(1, t.odo - this.legFrom + d))) : 0;
      this.parts.rbar.style.width = `${(done * 100).toFixed(1)}%`;
      this.put('delay', nx?.arr !== undefined && plan.state !== 'dwell' ? `an ${hhmm(nx.arr)}${delay > 0 ? ` (+${delay})` : ''}` : nx?.dep !== undefined ? `ab ${hhmm(nx.dep)}` : ''); this.on('delay', delay > 2, 'late');
      this.put('pts', s.stopCount ? `${s.stopPts} Pkt.` : '');
      this.on('more', this.open);
      if (this.open) this.html('more', `${cur}|${plan.state}|${goalKey}`, () => [
        ...svc.stops.map((r, i) => ({ r, i })).filter((x) => !x.r.pass && x.i >= here - 1).slice(0, 8).map(({ r, i }) => h('div', { class: `ts ${i < here ? 'done' : i === here ? 'cur' : ''}` }, h('span', null, (r.dep ?? r.arr) !== undefined ? hhmm((r.dep ?? r.arr)!) : ''), w.stations.get(r.st)?.name ?? r.st)), ...goals()]);
    } else {
      this.put('rk', plan?.dest ? 'Ziel' : ''); this.put('rn', plan?.dest ? `Gleis ${plan.dest}` : 'Freie Fahrt'); this.put('rd', `${Math.round(w.net.gradeAt(t.head) * 1000)} ‰`);
      this.on('more', this.open && s.goals.length > 0); this.html('more', goalKey, goals);
    }
    const pr = s.praise && w.time - s.praise.t < 5 * this.g.warpFactor ? s.praise : null;
    this.put('praise', pr ? pr.text : ''); this.on('praise', !!pr && !this.replayOn); this.on('praise', !!pr?.top, 'top');
    // Fahrassistent
    const G = this.condOn || this.replayOn ? null : guide(s, this.simple, la.targets, sp ? sp.d : null, this.g.afbOn ? 0.5 : this.g.getLever());
    this.html('guide', G ? `${G.tone}${G.text}${(G.act ?? []).length}` : '', () => (G ? [h('div', { class: `gi ${G.tone}` }, icon(G.icon, 26) as unknown as HTMLElement, h('div', null, h('b', null, G.text), P0(this, 'gsub', h('small', null, '')))), ...(G.act ?? []).map(([lb, a, ic]) => btn([icon(ic, 20) as unknown as HTMLElement, lb, hint(a)], () => this.act(a), 'btn primary ga'))] : []));
    this.put('gsub', G?.sub ?? '');
    if (this.condOn) {
      const ci = this.g.condInfo();
      if (ci) {
        const st = ci.stats;
        this.html('condt', `${ci.carNo}|${ci.cars}|${ci.left}|${st.checked}|${st.right}|${st.pts}`, () => [
          h('div', { style: 'font-weight:700' }, `Schaffner · Wagen ${ci.carNo} von ${ci.cars}${ci.first ? ' · 1. Klasse' : ''}`),
          h('div', null, `Geprüft ${st.checked} · richtig ${st.right} · ${st.pts} Punkte`),
          h('div', { class: 'muted' }, ci.left ? `${ci.left} Fahrgäste noch nicht kontrolliert · heute ${ci.today}` : 'Alle kontrolliert – neue Fahrgäste am nächsten Halt'),
        ]);
        const tk = this.parts.tick as HTMLButtonElement | undefined;
        if (tk) { tk.disabled = !ci.near; tk.classList.toggle('primary', ci.near); }
      }
      this.ctxButtons([]);
      return;
    }
    // Kontextknöpfe
    const ctx: [string, Action][] = [];
    const still = Math.abs(t.v) < 0.1;
    const p = s.opts.player;
    if (this.simple) {
      // Nur was man wirklich braucht: Rangieraufgaben und Wenden am Gleisende
      const shunt = p.kind === 'free' && !!(p.shunt || p.cut || p.dest?.industry || p.at.industry);
      if (still && shunt) { ctx.push(['Kuppeln', 'couple']); if (t.consist.length > 1) ctx.push(['Entkuppeln', 'uncouple']); }
      if (still && shunt && t.consist.some((v) => v.type.payload)) ctx.push(['Beladen', 'load'], ['Entladen', 'unload']);
      const end = la.targets.find((x) => x.kind === 'buffer' || x.kind === 'end');
      if (still && t.consist[t.consist.length - 1].type.cab && end && end.d < 150) ctx.push(['Zug wenden', 'cabChange']);
      this.ctxButtons(ctx);
      return;
    }
    if (still && p.kind === 'free') { ctx.push(['Kuppeln', 'couple']); if (t.consist.length > 1) ctx.push(['Entkuppeln', 'uncouple']); }
    if (still && t.consist.some((v) => v.type.payload)) ctx.push(['Beladen', 'load'], ['Entladen', 'unload']);
    if (still && p.kind === 'free' && t.consist[t.consist.length - 1].type.cab) ctx.push(['Führerstand wechseln', 'cabChange']);
    this.ctxButtons(ctx);
  }

  private ctxButtons(list: [string, Action][]) {
    const key = list.map((x) => x[1]).join(',');
    if (!this.ctxBtns || this.cache.ctx === key) return;
    this.cache.ctx = key; clear(this.ctxBtns);
    for (const [label, a] of list) this.ctxBtns.appendChild(btn([label, hint(a)], () => this.act(a), 'btn small'));
  }

  dispose() {
    this.el.remove();
  }
}

function P0(hud: Hud, k: string, el: HTMLElement) { (hud as unknown as { parts: Record<string, HTMLElement>; cache: Record<string, string> }).parts[k] = el; (hud as unknown as { cache: Record<string, string> }).cache[k] = ''; return el; }
