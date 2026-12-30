'use strict';
/* Plapperpfoten × TikTok LIVE: Schnittstelle zur TikTok-Steuerung (../stream-tiktok.js). Was die Zuschauer auslösen, steht in js/live.js;
   hier nur Liste, empfohlene Belegung und Weiterleitung. Ohne TikTok passiert nichts. */
(() => {
  const live = () => window.PLAPPER && window.PLAPPER.live;
  const A = [
    ['rein', '👋', 'Als Plappi einziehen'], ['snack', '🍓', 'Füttern (Überraschung)'], ['chili', '🌶️', 'Scharfe Chili'], ['torte', '🍰', 'Torte ins Gesicht'], ['kitzeln', '🪶', 'Kitzeln'],
    ['streicheln', '💗', 'Streicheln'], ['nase', '👃', 'Auf die Nase stupsen'], ['poke', '👆', 'Umschubsen'], ['tanz', '🕺', 'Alle tanzen'], ['pups', '💨', 'Pupsen'], ['ruelps', '😮', 'Rülpsen'], ['ball', '⚽', 'Ball reinwerfen'],
    ['dusche', '🚿', 'Kalte Dusche'], ['wecker', '⏰', 'Wecken oder erschrecken'], ['licht', '💡', 'Licht flackern'], ['geschenk', '🎁', 'Geschenk mit Sternen'], ['sterne', '🌟', 'Sternenregen (+100)'], ['herzen', '💞', 'Herzregen'],
    ['disco', '🪩', 'Disco'], ['riese', '🦖', 'Riesen-Mimori'], ['mini', '🐜', 'Mini-Mimori'], ['kopf', '🎈', 'Riesenkopf'], ['helium', '🎤', 'Heliumstimme'], ['schweben', '🛸', 'Schwerelos'], ['galaxie', '🌌', 'Galaxie-Fell'],
    ['klone', '👯', 'Drei Klone'], ['blitz', '⚡', 'Stromschlag'], ['reise', '🚪', 'In einen anderen Raum'], ['klo', '🚽', 'Ab aufs Klo'], ['kissen', '☁️', 'Schneeballschlacht'], ['mega', '👑', 'Mega-Show']
  ];
  const label = Object.fromEntries(A.map(a => [a[0], a[2]]));
  const gifts = [
    ['Rose', '🌹', 'snack'], ['TikTok', '🎵', 'tanz'], ['GG', '🎮', 'ball'], ['Heart Me', '💗', 'streicheln'], ['Ice Cream Cone', '🍦', 'kissen'], ['Coffee', '☕', 'wecker'], ['Chili', '🌶️', 'chili'], ['Cake Slice', '🍰', 'torte'],
    ['Finger Heart', '🫰', 'herzen'], ['Rosa', '🌸', 'geschenk'], ['Perfume', '🧴', 'pups'], ['Doughnut', '🍩', 'mini'], ['Hat and Mustache', '🎩', 'kopf'], ['Paper Crane', '🕊️', 'schweben'], ['Confetti', '🎊', 'disco'],
    ['Sunglasses', '🕶️', 'riese'], ['Boxing Gloves', '🥊', 'poke'], ['Corgi', '🐶', 'klone'], ['Money Gun', '💸', 'sterne'], ['Galaxy', '🌌', 'galaxie'], ['Lion', '🦁', 'mega'], ['TikTok Universe', '🌠', 'mega']
  ];
  const words = ['rein', 'snack', 'kitzeln', 'streicheln', 'nase', 'tanz', 'pups', 'ball', 'dusche', 'licht', 'reise'];
  window.EasyGamesStream = {
    actions: A.map(([id, icon, lab]) => ({ id, icon, label: lab, run: (user, pf) => !!live() && live().run(id, user, pf) })),
    onEvent: (ev, pf) => !!live() && live().event(ev, pf),
    // Eigene Karten, Tafel und Bestenliste zeigt das Spiel selbst; die Geschenke-Legende bleibt im Overlay, weil sie die echte Belegung kennt
    defaults: { cooldown: 3, top: false, commands: words.map(w => [w, 'game:' + w]), gifts: gifts.map(([gift, icon, a]) => ({ gift, icon, action: 'game:' + a, label: label[a] })) }
  };
})();
