/* AERU – Symbole aus RiCARDOs Bogen (assets/ui/symbole.webp, 9 × 6 Felder). Ersetzen in Menüs und Anzeige die passenden Emojis; was hier fehlt, bleibt Emoji. */
const N = 'rubin saphir smaragd topas amethyst diamant muenze feuer eis blitz natur schluessel pokal krone stern herz trankrot trankblau trankgruen trankviolett uhr feder karte schild banner ei eieis eimoos einacht eibunt truhe sack gold regenbogen sonne mond pause liste rad r1 r2 r3 r4 r5 r6 r7 r8'.split(' ');
const E = { '🔥': 'feuer', '❄': 'eis', '⚡': 'blitz', '🍃': 'natur', '🏆': 'pokal', '👑': 'krone', '🌟': 'stern', '💖': 'herz', '⏳': 'uhr', '🪶': 'feder', '🗺': 'karte', '🛡': 'schild', '🐉': 'muenze', '⚙': 'rad', '🥚': 'ei', '🌈': 'regenbogen', '☀': 'sonne', '🌙': 'mond', '💎': 'amethyst', '🗝': 'schluessel', '🎒': 'sack', '🎁': 'truhe' }, T = { Herztrank: 'trankrot', Quelltrank: 'trankblau', Windtrank: 'trankgruen', Wandeltrank: 'trankviolett' };
export const sy = k => { const i = N.indexOf(k); return `<i class="sy" style="--x:${i % 9};--y:${i / 9 | 0}"></i>`; };
// einzelnes Emoji → Symbol (Tränke nach ihrem Namen im Text)
export const sym = (e, text = '') => { const k = e === '🧪' ? T[Object.keys(T).find(n => text.includes(n))] : E[e.replace(/\uFE0F/g, '')]; return k ? sy(k) : e; };
// Emoji am Textanfang
export const bild = t => String(t).replace(/^(\p{Extended_Pictographic}\uFE0F?)(?=\s)/u, m => sym(m, t));
export const REICHSBILD = { 1: 'r7', 2: 'r1', 3: 'r3', 4: 'r2', 5: 'r6', 6: 'r4', 7: 'regenbogen' };
export function knoepfe() { const s = (q, k) => { const e = document.querySelector(q); if (e) { e.innerHTML = sy(k); e.classList.add('mitsy'); } }; s('#bAtlas', 'karte'); s('#bPause', 'pause'); s('#touch .kommando', 'liste'); }
