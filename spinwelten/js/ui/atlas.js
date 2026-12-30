/* Wolkenpiraten – Weltkarte: 30 Inseln in 6 Kapiteln als Pfad durch die Wolken, mit gemalten Vorschaubildern.
 * Vorschaubilder entstehen nach und nach (kein Ruckeln), die aktuelle Insel wird in die Mitte gerollt. */
(function (SW) {
  'use strict';
  const L = (de, en) => SW.L(de, en), tx = o => SW.tx(o);
  const h = (...a) => SW.UI.h(...a);
  const At = {};
  At.render = function () {
    const el = document.getElementById('atlas'), g = SW.App.g, cur = g.s.island - 1; el.innerHTML = '';
    const head = h('div', { cls: 'ahead' }, [h('h2', null, L('Weltkarte', 'World map')), h('small', null, L('Insel ', 'Island ') + (cur + 1) + ' / ' + SW.WORLDS.length + (g.s.ngp ? ' · NG+' + g.s.ngp : '')), SW.UI.btn('✕', () => SW.App.go(SW.App.prev || 'machine'), 'ghost small', { 'aria-label': L('Schließen', 'Close') })]);
    const list = h('div', { cls: 'apath' }), jobs = [];
    SW.CHAPTERS.forEach((ch, ci) => {
      list.appendChild(h('div', { cls: 'achap' }, [h('b', null, L('Kapitel ', 'Chapter ') + (ci + 1)), h('span', null, tx(ch.name))]));
      SW.WORLDS.filter(w => w.ch === ci).forEach(w => {
        const i = w.n - 1, done = i < cur || g.s.worldsDone.includes(w.n), here = i === cur, lock = i > cur;
        const img = h('img', { alt: '', width: 128, height: 128 });
        const node = h('button', { type: 'button', cls: 'anode' + (here ? ' here' : '') + (done ? ' done' : '') + (lock ? ' lock' : ''), style: '--o:' + ((i % 4 === 1 || i % 4 === 2) ? 1 : -1), 'aria-label': w.n + '. ' + tx(w.name) }, [
          h('span', { cls: 'th', style: 'background:linear-gradient(160deg,' + w.pal.sky + ',' + w.pal.horizon + ')' }, [img, lock ? h('i', { cls: 'lk' }, '🔒') : null, here ? h('i', { cls: 'pin' }, '📍') : null]),
          h('span', { cls: 'tx' }, [h('b', null, w.n + '. ' + (lock && i > cur + 1 ? '???' : tx(w.name))), h('small', null, here ? L('Du bist hier', 'You are here') : done ? L('Wiederhergestellt ✓', 'Restored ✓') : L('Im Nebel', 'In the mist'))])]);
        node.addEventListener('click', () => { SW.Audio.sfx('click'); SW.App.atlasTap(i); });
        list.appendChild(node);
        jobs.push(() => { img.src = SW.Scene.thumb(w, here ? g.s.stages : done ? [5, 5, 5, 5, 5] : [0, 0, 0, 0, 0], 128, lock).toDataURL(); });
      });
    });
    el.appendChild(head); el.appendChild(list);
    const me = list.querySelector('.here'); if (me) setTimeout(() => me.scrollIntoView({ block: 'center' }), 30);
    // Vorschaubilder nacheinander, nahe der aktuellen Insel zuerst
    const order = jobs.map((f, i) => [Math.abs(i - cur), f]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    let k = 0; const run = () => { if (!el.isConnected || el.classList.contains('hidden')) return; const t = performance.now(); while (k < order.length && performance.now() - t < 12) order[k++](); if (k < order.length) setTimeout(run, 16); };
    setTimeout(run, 60);
  };
  SW.Atlas = At;
})(globalThis.SW = globalThis.SW || {});
