'use strict';
/* Oma-Welt (aus „Oma-Rennen“ übernommen): Oma-Namen für die Items und Oma-Sprüche. game.js nutzt OMA.item()/OMA.say() für Fahrer mit ac:'oma'.
   Die Kulissen der sechs Oma-Strecken stehen wie alle anderen in gfx/welten.js. */
window.OMA = (() => {
  const ITEM = { boost: 'Rheuma-Rakete', boost3: 'Rheuma-Raketen-Trio', banana: 'Gebiss', banana3: 'Gebiss-Trio', rock: 'Handtasche', rock3: 'Handtaschen-Trio', mine: 'Wollknäuel', rocket: 'Pralinen-Lenkrakete', shield: 'Regenschirm', flash: 'Hörgeräte-Pfiff', fog: 'Puderwolke' };
  const SAYS = {
    hit: ['Unverschämtheit!', 'Na warte, Freundchen!', 'Meine Hüfte!', 'Das sag ich deiner Mutter!', 'Rüpel!', 'Mein Gebiss!'],
    use: ['Da hast du!', 'Nimm das, Jungspund!', 'Huch, wie ungeschickt von mir!', 'Ups!'],
    boost: ['Huiii!', 'Vollgas, Erwin!', 'Jetzt geht die Post ab!'],
    win: ['Das hab ich schon 1962 gekonnt!', 'Und jetzt Kaffee und Kuchen!', 'Gewonnen – und kein bisschen außer Atem!'],
    lose: ['Nächstes Mal nehm ich die Abkürzung.', 'Mein Rollator war nicht aufgepumpt!', 'Pff, Anfängerglück.']
  };
  const is = c => !!c && c.ac === 'oma';
  return { ITEM, SAYS, is, item: (c, it, fb) => (is(c) && ITEM[it]) || fb, say: (c, kind) => is(c) && SAYS[kind] ? SAYS[kind][Math.floor(Math.random() * SAYS[kind].length)] : '' };
})();
