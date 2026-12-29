// Jedes Ausrüstungsteil: hat eine Gestalt (OPTIK oder Stufe), verändert Werte oder schützt, und bringt eine gültige IP-Kunst mit.
import * as D from '../js/data.js'; import * as L from '../js/logic.js';
let f = 0; const S = L.newState(); for (const h of Object.keys(D.HEROES)) L.join(S, h, 40); const n = {};
for (const g of Object.values(D.GEAR)) { const id = Object.keys(D.HEROES).find(h => L.canEquip(h, g)); n[g.slot] = (n[g.slot] || 0) + 1; const no = m => { f++; console.log('FEHLER', g.id, m); }; if (!id) { no('niemand kann es tragen'); continue; } if (!D.IP[g.ip]) no('keine IP-Kunst'); if (!D.OPTIK[g.id] && !['kopf', 'arm'].includes(g.slot)) no('keine Gestalt'); if (JSON.stringify(L.stats(S, id, {})) === JSON.stringify(L.stats(S, id, { [g.slot]: g.id }))) no('ohne Wirkung'); if (g.imm && !D.STATUS[g.imm] || g.res && !D.ELEM[g.res]) no('unbekannter Schutz'); }
console.log(Object.keys(D.GEAR).length + ' Teile geprüft', JSON.stringify(n), f + ' Fehler'); process.exit(f ? 1 : 0);
