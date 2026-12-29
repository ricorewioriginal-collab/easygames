// Aussichtspunkte und Gebietspass: in jedem der 16 Gebiete steht ein Fernrohr.
// Der erste Blick bringt Sternmünzen und einen Stempel, alle vier Stempel eine Belohnung.
// Gespeichert in save.found ('vista:<gebiet>', 'pass:<anzahl>') – alte Spielstände laufen weiter.
import { ITEMS } from '../data/items.js';
import { add } from './items.js';

export const VISTA_TEXT = [
  'Das Moostal liegt dir zu Füßen: das Mühlrad, der Fluss und dahinter Hügel bis zum Horizont.', 'Segel vor der Korallküste, und irgendwo dahinter noch unbekannte Inseln.',
  'Windräder, so weit das Auge reicht. Man hört das Funkenfeld beinahe summen.', 'Ein Meer aus Blüten. Zwischen den Kronen schimmern die Laternen der Pagoden.',
  'Dicht an dicht stehen die Bäume. Da – war das ein Leuchten zwischen den Riesenpilzen?', 'Unter dir tost die Brandung gegen die Felsnadeln der Sturmklippe.',
  'Der Glutkegel grollt. Glühende Adern ziehen sich durch das ganze Land.', 'Warme Fenster in der Ferne, darüber wehen grüne Himmelslichter.',
  'Der Nebel gibt nur kurz den Blick frei: Stege, Irrlichter und knorrige Weiden.', 'Gipfel hinter Gipfel, und der Spiegelsee glitzert wie poliert.',
  'Der Weltenbaum überragt alles. In seinen Ästen brennen kleine Lichter.', 'Weite Steppe, einzelne Schirmbäume und am Horizont Tafelberge.',
  'Die Kristalle brechen das Licht in hundert Farben.', 'Silbernes Wasser, ein Leuchtfeuer und der große Mond.',
  'Rote Türme aus Stein, geschichtet wie ein Kuchen. Die Luft flimmert.', 'Inseln, die am Himmel schweben. Von hier aus ist der Sternengipfel schon zu sehen.'
];
export const PASS_REWARDS = { 4: { item: 'levelbonbon', count: 2 }, 8: { item: 'sternball', count: 5 }, 12: { item: 'levelbonbon', count: 4 }, 16: { item: 'meisterball', count: 1 } };
export const seenVista = (s, r) => !!s.found['vista:' + r];
export const vistaCount = (s) => { let n = 0; for (let r = 0; r < 16; r++) if (seenVista(s, r)) n++; return n; };
// Stempel eintragen; liefert { first, coins, count, rewards: [{ at, name, count }] }
export function stamp(s, r) {
  if (r < 0 || r > 15 || seenVista(s, r)) return { first: false, coins: 0, count: vistaCount(s), rewards: [] };
  s.found['vista:' + r] = true;
  const coins = 100 + r * 25, count = vistaCount(s), rewards = [];
  s.coins += coins;
  for (const [at, w] of Object.entries(PASS_REWARDS)) if (count >= +at && !s.found['pass:' + at]) { s.found['pass:' + at] = true; add(s.bag, w.item, w.count); rewards.push({ at: +at, name: ITEMS[w.item].name, count: w.count }); }
  return { first: true, coins, count, rewards };
}
