/* Senderrad fürs Autoradio: alle eigenen Sender (laut.fm), eigener Stream und „Radio aus“ als Kreis aus Sender-Logos.
   Ein Bedienkonzept für Handy, PC, TV und Controller: tippen/klicken, Stick oder Pfeile in eine Richtung, Q/R bzw. LB/RB
   schrittweise (Q/R), A/Enter/Tipp auf die Mitte schaltet ein, B/Esc schließt. In der Mitte steht, was auf dem Sender gerade läuft. */
import type { Game } from './Game';
import { STATIONS, stationOf, radio, type Station } from '../engine/Radio';
import { sfx } from '../engine/Audio';
import { hints } from '../ui/ui';
import { radioMenu } from './radioui';

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
/** kurzer Name im Logo (zwei Zeilen) */
const short = (s: Station) => s.id === 'off' ? 'Aus' : s.name.replace(/ (24|FM|Radio)$/i, '');
/** Winkel des Platzes i (0 = oben, im Uhrzeigersinn) */
const angOf = (i: number, n: number) => (i / n) * Math.PI * 2;
/** Platz zum Winkel (Stick, Finger) */
export function slotAt(a: number, n: number) { const t = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); return Math.round(t / (Math.PI * 2) * n) % n; }

/** „Jetzt läuft“ je Sender (laut.fm), 20 s zwischengespeichert */
const songs = new Map<string, { t: number; s: string }>();
function songOf(st: Station): Promise<string> {
  if (!st.slug) return Promise.resolve('');
  const c = songs.get(st.slug); if (c && performance.now() - c.t < 20000) return Promise.resolve(c.s);
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 5000);
  return fetch('https://api.laut.fm/station/' + st.slug + '/current_song', { cache: 'no-store', signal: ac.signal })
    .then((r) => (r.ok ? r.json() : null)).then((j) => {
      clearTimeout(to); const s = j ? [String(j.title || ''), String(j.artist?.name || '')].filter(Boolean).join(' · ') : '';
      songs.set(st.slug!, { t: performance.now(), s }); return s;
    }).catch(() => { clearTimeout(to); return ''; });
}

let open: (() => void) | null = null;
/** Senderrad öffnen; pick(i) schaltet den Sender i ein (CityScene.radio) */
export function radioWheel(g: Game, pick: (i: number) => void) {
  if (open) { open(); return; }
  const s = g.save.data, n = STATIONS.length;
  let sel = Math.max(0, STATIONS.indexOf(stationOf(s.flags.radio))), last = -1, stickT = 0, gone = false;
  const cur = STATIONS[sel].id;
  const root = document.createElement('div');
  root.id = 'rwheel';
  root.innerHTML = `<div class="rw-dim"></div><div class="rw-disc"><div class="rw-arc"></div>
    ${STATIONS.map((st, i) => { const a = angOf(i, n); return `<button class="rw-st${st.id === cur ? ' now' : ''}" data-i="${i}" style="--c:${st.color};--x:${Math.sin(a).toFixed(3)};--y:${(-Math.cos(a)).toFixed(3)}" aria-label="${esc(st.name)}"><i>${st.icon}</i><span>${esc(short(st))}</span></button>`; }).join('')}
    <button class="rw-mid" aria-label="Sender einschalten"><em></em><b></b><small class="sub"></small><small class="song"></small><span class="go"></span></button></div>
    <div class="rw-bar"><button class="rw-url">✏️ Eigener Stream</button><button class="rw-x">Schließen</button></div>`;
  document.body.appendChild(root);
  const disc = root.querySelector<HTMLElement>('.rw-disc')!, mid = root.querySelector<HTMLElement>('.rw-mid')!;
  const btns = [...root.querySelectorAll<HTMLButtonElement>('.rw-st')];
  g.menuOpen = true; g.touch.show(false); radio.duck(true);
  hints([['lr', 'Sender'], ['a', 'Einschalten'], ['b', 'Schließen']]);

  const show = (i: number, snd = true) => {
    if (i === last) return; last = sel = i;
    const st = STATIONS[i], live = !!st.slug;
    btns.forEach((b, k) => b.classList.toggle('sel', k === i));
    disc.style.setProperty('--c', st.color); disc.style.setProperty('--a', (angOf(i, n) * 180 / Math.PI).toFixed(1) + 'deg');
    mid.querySelector('em')!.textContent = st.id === 'off' ? '' : st.id === 'eigen' ? 'EIGENER STREAM' : '● LIVE';
    mid.querySelector('b')!.textContent = st.name;
    mid.querySelector('.sub')!.textContent = st.id === 'eigen' ? String(s.flags.radioUrl || 'noch keine Adresse') : st.sub;
    const so = mid.querySelector<HTMLElement>('.song')!; so.textContent = live ? '♪ …' : '';
    mid.querySelector('.go')!.textContent = st.id === cur && radio.live ? 'läuft gerade' : st.id === 'off' ? 'Radio ausschalten' : 'Tippen zum Einschalten';
    if (live) { const k = i; songOf(st).then((t) => { if (sel === k && !gone) so.textContent = t ? '♪ ' + t : ''; }); }
    if (snd) sfx('move');
  };
  const close = () => {
    if (gone) return; gone = true; open = null;
    stop(); root.classList.add('off'); setTimeout(() => root.remove(), 220);
    radio.duck(false);
    // erst nach diesem Bild freigeben: sonst öffnet dieselbe Esc/B-Taste gleich das Pausenmenü
    setTimeout(() => { if (!(g as unknown as { menu: unknown }).menu) { g.menuOpen = false; g.touch.show(true); } }, 80);
  };
  const choose = (i: number) => {
    const st = STATIONS[i];
    if (st.id === 'eigen' && !s.flags.radioUrl) { close(); radioMenu(g, pick); return; }
    sfx('ok'); close(); pick(i);
  };
  open = close;

  // Finger/Maus: über ein Logo fahren wählt, Tippen schaltet ein; Ziehen über den Kreis wählt nach Winkel
  btns.forEach((b, i) => {
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(i); });
    b.addEventListener('click', (e) => { e.stopPropagation(); if (sel === i || matchMedia('(pointer: fine)').matches) choose(i); else show(i); });
  });
  disc.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !e.buttons) return;
    const r = disc.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) > r.width * .2) show(slotAt(Math.atan2(dx, -dy), n));
  });
  mid.addEventListener('click', (e) => { e.stopPropagation(); choose(sel); });
  root.querySelector<HTMLElement>('.rw-dim')!.onclick = close;
  root.querySelector<HTMLElement>('.rw-x')!.onclick = close;
  root.querySelector<HTMLElement>('.rw-url')!.onclick = () => { close(); radioMenu(g, pick); };

  // Tastatur, Controller, TV-Fernbedienung
  const stop = g.engine.onFrame((dt) => {
    if (gone) return;
    const inp = g.engine.input, m = inp.move, len = Math.hypot(m.x, m.y);
    stickT -= dt;
    if (inp.pressed('back') || inp.pressed('menu')) { close(); return; }
    if (inp.pressed('confirm')) { choose(sel); return; }
    if (inp.pressed('tabR') || inp.pressed('right') && len < .5) show((sel + 1) % n);
    else if (inp.pressed('tabL') || inp.pressed('left') && len < .5) show((sel + n - 1) % n);
    else if (len > .55 && stickT <= 0 && inp.mode === 'pad') { show(slotAt(Math.atan2(m.x, m.y), n)); stickT = .05; }
    else if (len > .55 && stickT <= 0) { show((sel + (m.x > 0 || m.y < 0 ? 1 : n - 1)) % n); stickT = .18; }
  });
  requestAnimationFrame(() => root.classList.add('on'));
  show(sel, false);
}
