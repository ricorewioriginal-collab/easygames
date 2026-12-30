'use strict';
/* Brainrot Parkour × TikTok LIVE (../stream-tiktok.js – Windows-App direkt im Spielfenster, Browser/OBS über
   stream.html?game=brainrot-parkour&tiktok=1). In der „Scala Paradiso“ zählt jede Aktion auf die Stufe genau, in den anderen Modi wird
   daraus eine Hilfe oder ein Streich (abschaltbar in den Einstellungen). Regeln: js/scala.js, Umsetzung: BRApp.tt in js/app.js,
   Einblendungen mit Profilbild: js/live.js. Ohne TikTok wird nur die Liste angelegt. */
(() => {
  const last = {}; let combo = null;
  // Ein Geschenk mit Anzahl (Rose ×50) kommt als ein Ereignis, die Steuerung ruft run() dafür höchstens fünfmal auf:
  // Die Anzahl vorher merken, beim ersten Aufruf ganz anwenden und die übrigen Aufrufe desselben Ereignisses überspringen.
  function onEvent(ev) { combo = ev && ev.type === 'gift' ? { n: Math.max(1, Math.min(9999, Math.round(+(ev.count || ev.repeat || ev.n) || 1))), done: {} } : null; return false; }
  function run(a, user, pf) {
    if (!window.BRApp) return false; const c = combo; if (c && c.done[a.id]) return true;
    if (!c && a.side < 0 && Date.now() - (last[a.id] || 0) < 1500) return false;   // Chat-Befehle: Bremser nicht im Dauerfeuer
    if (!BRApp.tt(a.id, user, c ? c.n : 1, pf)) return false; last[a.id] = Date.now(); if (c) { c.done[a.id] = 1; setTimeout(() => { if (combo === c) combo = null; }, 1500); } return true;
  }
  const g = (gift, icon, id) => ({ gift, icon, action: 'game:' + id, label: BRScala.BY[id].label.replace(/ \(.*/, '') });
  const gifts = [g('Rose', '🌹', 'hoch'), g('GG', '🎮', 'runter'), g('Heart Me', '❤️', 'herz'), g('Ice Cream Cone', '🍦', 'bombe'), g('Finger Heart', '🫰', 'ballon'), g('Rocket', '🚀', 'handschuh'), g('Rosa', '🌸', 'fluegel'), g('Gold Boxing Gloves', '🥊', 'polpetta'), g('Perfume', '🧴', 'schwindel'), g('Doughnut', '🍩', 'wolke'),
    g('Paper Crane', '🕊️', 'engel'), g('Little Crown', '👑', 'schild'), g('Cap', '🧢', 'kaefig'), g('Hat and Mustache', '🎩', 'tornado'), g('Hand Heart', '🫶', 'ufo'), g('Confetti', '🎊', 'falltuer'), g('Coffee', '☕', 'espresso'), g('Mishka Bear', '🧸', 'rutsche'), g('Corgi', '🐶', 'zurueck'), g('Money Gun', '💸', 'tor'), g('Boxing Gloves', '🥊', 'teufel'), g('Galaxy', '🌌', 'tor')];
  window.EasyGamesStream = {
    actions: BRScala.ACTS.map(a => ({ id: a.id, icon: a.icon, label: a.label, run: (user, pf) => run(a, user, pf) })), onEvent,
    defaults: { cooldown: 2, commands: [['hoch', 'game:hoch'], ['up', 'game:hoch'], ['runter', 'game:runter'], ['down', 'game:runter'], ['eis', 'game:eis']], gifts, likes: { every: 20, action: 'game:hoch', label: '+1 Stufe' }, follow: 'game:ballon', share: 'game:fluegel', feed: false, top: false },
  };
  document.querySelectorAll('#scGifts small').forEach(e => { e.textContent = gifts.filter(x => x.action === 'game:' + e.dataset.g).map(x => x.gift).join(', ') || (e.dataset.g === 'eis' ? 'Kommentar „eis“' : ''); });
})();
