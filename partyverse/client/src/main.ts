import './ui/style.css';
import { normCode, isCode } from './net/p2pLink';

async function boot(): Promise<void> {
  const host = document.getElementById('app')!, q = new URLSearchParams(location.search);
  host.textContent = 'PARTYVERSE lädt …';
  try {
    const { App } = await import('./app/app');
    const room = normCode(q.get('room') ?? q.get('join') ?? ''), tv = q.has('tv') && q.get('tv') !== '0' && !room;
    const app = new App(host, tv);
    (window as unknown as { __pv: unknown }).__pv = app;
    if (room) { try { history.replaceState(null, '', location.pathname); } catch { /* egal */ } }
    await app.boot(isCode(room) ? room : '');
  } catch (e) {
    console.error(e);
    host.textContent = 'PARTYVERSE konnte nicht gestartet werden. Dein Browser unterstützt die 3D-Grafik (WebGL) möglicherweise nicht. Bitte aktualisiere ihn oder versuche einen anderen.';
  }
}
void boot();
