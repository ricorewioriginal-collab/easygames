// Einstieg: Insel laden (vorberechnete Höhenkarte oder Berechnung), Renderer prüfen, Startbildschirm zeigen.
import './ui/styles.css';
import './ui/hud.css';
import './ui/lobby.css';
import { mapById } from '../../shared/src/mapdef';
import { App } from './app';
import { Renderer3D } from './render/renderer';
import { h } from './core/dom';
import { activateMap, fetchHeights } from './core/maps';
import { load } from './core/storage';

const bootFill = document.getElementById('bootFill') as HTMLElement | null;
const bootMsg = document.getElementById('bootMsg') as HTMLElement | null;
const step = (pct: number, msg: string): Promise<void> => {
  if (bootFill) bootFill.style.width = `${pct}%`;
  if (bootMsg) bootMsg.textContent = msg;
  return new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
};

function fatal(msg: string): void {
  const boot = document.getElementById('boot');
  if (boot) boot.style.display = 'none';
  const ui = document.getElementById('ui')!;
  ui.replaceChildren(
    h(
      'div',
      { class: 'screen solid loading' },
      h('div', { class: 'logo' }, 'RIFT', h('span', null, 'ZONE')),
      h('h2', null, 'Start nicht möglich'),
      h('p', { class: 'muted', style: 'max-width:520px' }, msg),
      h('button', { class: 'btn', onclick: () => location.reload() }, 'Neu laden'),
    ),
  );
}

async function boot(): Promise<void> {
  await step(8, 'Lade Insel …');
  // Zuletzt gewählte Insel zuerst (die anderen lädt die Lobby bei Bedarf nach)
  const first = mapById(load<{ map?: string }>('mode', {}).map).id;
  await fetchHeights(first);
  await step(30, 'Forme Gelände …');
  await step(55, 'Färbe Landschaft …');
  activateMap(first);
  await step(80, 'Starte Grafik …');
  let renderer: Renderer3D;
  try {
    renderer = new Renderer3D(document.getElementById('game')!);
  } catch (e) {
    fatal(`${(e as Error).message} Bitte einen aktuellen Browser (Chrome, Firefox, Safari, Edge) verwenden oder die Hardwarebeschleunigung einschalten.`);
    return;
  }
  await step(100, 'Bereit');
  const app = new App(renderer);
  (window as unknown as { riftzone: App }).riftzone = app;
  const bootEl = document.getElementById('boot');
  if (bootEl) {
    bootEl.style.opacity = '0';
    setTimeout(() => bootEl.remove(), 500);
  }
  app.showTitle();
}

window.addEventListener('error', (e) => console.error('Fehler:', e.message));
window.addEventListener('unhandledrejection', (e) => console.error('Fehler:', e.reason));
boot().catch((e) => fatal(String((e as Error)?.message ?? e)));
