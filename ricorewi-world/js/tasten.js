/* RicoReWi World – aufgeräumte Bedienung am Handy: unten rechts nur Angriff, Springen und (wenn etwas in der Nähe ist) Aktion,
 *  oben zwei Symbole: Handy und „Mehr“. Alles andere liegt in „Mehr“. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, $ = id => document.getElementById(id); let C, G, el;
  const L = () => { const p = G.player, tanzt = p && p.emote && p.emote.loop, act = RW.Action.on(); return [
    ['music', tanzt ? 'Tanz beenden' : 'Tanzen', () => tanzt ? RW.Disco.ende() : RW.Disco.toggle(), !!G.drive], ['eye', 'Durchblick', () => RW.Hack.ein(), G.area.id !== 'city'],
    ['bullseye', act ? 'Waffe' : 'Action-Modus', () => act ? RW.Action.rad() : RW.Action.gate(() => { })], ['map', 'Karte', () => taste('KeyM')], ['comment', 'Chat', () => $('btnChat').click()], ['radio', 'Radio', () => $('now').click()],
    ['users', 'Mitspieler', () => $('netChip').click()], ['list', 'Alle Befehle', () => RW.UI.cmd(9)], ['bars', 'Menü', () => C.openPanel('pMenu')]]; };
  const taste = code => document.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })), S = { map: 'M3 6l6-2.5 6 2.5 6-2.5v14.5l-6 2.5-6-2.5-6 2.5zM9 3.8v14.4M15 6v14.4', radio: 'M4 9h16v11H4zM6.5 9L18 4M8.5 14.5m-2.2 0a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0M14 13h3.5M14 16.5h3.5', users: 'M9 11m-3.4 0a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0M2.8 20c.6-3.4 3-5 6.2-5s5.6 1.6 6.2 5M16.5 8.200a2.9 2.9 0 0 1 0 5.600M18 15.500c1.8.700 2.9 2.2 3.2 4.5', list: 'M4 6h2M9 6h11M4 12h2M9 12h11M4 18h2M9 18h11' };
  const bild = k => S[k] ? '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + S[k] + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : RW.UI.ic(k);
  function auf() { if (!G.started || G.panel || G.busy) return; if (!el.hidden) return zu(); el.innerHTML = '<div>' + L().map((q, i) => '<button type="button" data-i="' + i + '"' + (q[3] ? ' disabled' : '') + '><i>' + bild(q[0]) + '</i><span>' + q[1] + '</span></button>').join('') + '</div>'; el.hidden = false; }
  const zu = () => { el.hidden = true; };
  RW.Tasten = { auf, zu, tick() { if (!el.hidden && (G.panel || G.busy)) zu(); }, init(ctx) {
    C = ctx; G = C.G; el = document.createElement('div'); el.id = 'mehr'; el.hidden = true; document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('button'); zu(); if (b) { C.sfx(620); L()[+b.dataset.i][2](); } });
    const m = document.createElement('button'); m.type = 'button'; m.id = 'btnMehr'; m.setAttribute('aria-label', 'Mehr'); m.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="5" cy="12" r="2.3"/><circle cx="12" cy="12" r="2.3"/><circle cx="19" cy="12" r="2.3"/></g></svg>'; m.addEventListener('click', auf); document.body.appendChild(m);
  } };
})(typeof window !== 'undefined' ? window : globalThis);
