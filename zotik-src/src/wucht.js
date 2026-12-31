/* Wucht & Kino: Treffer-Impuls (Blickfeld-Stoß, Strahlen-Blitz), Kinoleisten für Boss-Auftritte.
   Nur Kamera-FOV und ein CSS-Overlay – läuft auf Handy und PC gleich, kostet keine Nachbearbeitung. */
export function createWucht(camera) {
  const css = document.createElement('style');
  css.textContent = '#wxf{position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;mix-blend-mode:screen;'
    + 'background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,255,255,.55) 0 1.2deg,transparent 1.2deg 7deg);'
    + '-webkit-mask:radial-gradient(ellipse at center,transparent 38%,#000 85%);mask:radial-gradient(ellipse at center,transparent 38%,#000 85%)}'
    + '#wxf.on{animation:wxf .32s ease-out}@keyframes wxf{0%{opacity:.85;transform:scale(1.15)}100%{opacity:0;transform:scale(1)}}'
    + '.wxb{position:fixed;left:0;right:0;height:0;background:#000;z-index:6;pointer-events:none;transition:height .7s cubic-bezier(.2,.7,.2,1)}'
    + '#wxt{top:0}#wxu{bottom:0}body.kino .wxb{height:11vh}';
  document.head.appendChild(css);
  const fl = document.createElement('div'); fl.id = 'wxf';
  const bt = document.createElement('div'); bt.id = 'wxt'; bt.className = 'wxb';
  const bu = document.createElement('div'); bu.id = 'wxu'; bu.className = 'wxb';
  document.body.append(fl, bt, bu);
  let punch = 0, kT = 0;
  return {
    /* Stärke k: 0.4 Treffer, 1 Schlusshieb/Bruch, 1.4 Perfektes Ausweichen/Wandaufprall */
    hit(k, lines) {
      punch = Math.max(punch, k * 4);
      if (lines) { fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on') }
    },
    kino(sec) { document.body.classList.add('kino'); kT = sec },
    get fov() { return punch },
    update(dt) {
      if (punch > .01) punch *= Math.exp(-9 * dt); else punch = 0;
      if (kT > 0 && (kT -= dt) <= 0) document.body.classList.remove('kino');
    }
  };
}
