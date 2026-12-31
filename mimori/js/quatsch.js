// Plapperpfoten – Quatsch im normalen Spiel: die Effekte aus dem TikTok-LIVE-Modus zum Selbermachen, Plappis zu Besuch und die Rache des Mimoris.
import { V } from './world.js';
import { T, rnd, pick, clamp } from './engine.js';
import { mode } from './apps.js';
import { $, h, esc, toast } from './ui.js';
let G, W, S, M, L; const P = () => W.pet, wait = ms => new Promise(r => setTimeout(r, ms));
// Quatschkiste: Aktion (js/live.js), Beschriftung, wie frech das ist
const LIST = [['torte', 'Tortenwurf', 24], ['riese', 'Riesig', 10], ['mini', 'Winzig', 12], ['schweben', 'Schwerelos', 10], ['kopf', 'Riesenkopf', 14], ['galaxie', 'Galaxie-Fell', 4], ['klone', 'Drei Klone', 8], ['disco', 'Disco', 4], ['helium', 'Helium', 10], ['kissen', 'Schneebälle', 16], ['dusche', 'Kalte Dusche', 24], ['chili', 'Chili', 22], ['blitz', 'Stromschlag', 24], ['poke', 'Umschubsen', 24], ['wecker', 'Erschrecken', 20], ['licht', 'Lichtspuk', 14], ['pups', 'Pupsen', 6], ['ruelps', 'Rülpsen', 6], ['herzen', 'Herzregen', -20], ['sterne', 'Sternenregen', -6], ['mega', 'Mega-Show', -12]];
let cheek = 0, lastDo = 0, revenge = false;
const head = () => `Quatschkiste<small>${revenge ? 'Oh oh. Jetzt bist du dran!' : cheek > 65 ? 'Vorsicht, gleich rächt sich ' + esc(G.pet.name) + '!' : 'Was stellen wir an?'}</small><span class="frech" role="meter" aria-label="Frechheit" aria-valuenow="${Math.round(cheek)}"><i style="width:${clamp(cheek, 0, 100)}%"></i></span>`;
const chip = (id, e, l) => `<button class="chip" data-m="${id}"><i>${e}</i><span>${l}</span></button>`;
const paint = () => { const e = $('mode').querySelector('.hd'); if (e && G.mode?.quatsch) e.innerHTML = head(); }, label = () => L.crew.length ? 'Plappis kitzeln' : 'Plappis rufen';
function open() {
  if (!G.awake() || G.busy || W.mini) return; if (L.on) return G.open('tiktok'); L.home = true; W.scene.add(root());
  mode(`<div class="hd"></div><div class="rw chipz kiste">${chip('x', '✖️', 'Fertig')}${chip('plappis', '🫧', label())}${LIST.map(([id, l]) => chip(id, G.live.BY[id].icon, l)).join('')}</div>`, { quatsch: true, click: tapChip, end: () => { document.body.classList.remove('draussen'); if (!visit && !L.on) L.home = false; } }); document.body.classList.add('draussen'); paint();
}
const root = () => L.root = L.root || new T.Group();
function tapChip(id) {
  if (id === 'x') return G.mode.end(); if (id === 'plappis') { if (L.crew.length) L.crew.forEach((p, i) => setTimeout(() => tickled(p), i * 160)); else { visit = null; start(3); } setTimeout(refresh, 900); return; }
  const t = performance.now(); if (revenge || G.busy || !G.live.idle() || t - lastDo < 700) { S.play('klick', { vol: .3, rate: .7 }); return; } if (!G.awake()) return G.mode.end(); lastDo = t; S.play('pop');
  L.q.push({ a: G.live.BY[id], x: null, done: () => { G.joy(2); G.count('pranks'); cheek = Math.max(0, cheek + LIST.find(x => x[0] === id)[2]); paint(); if (cheek >= 100) payback(); } });
}
const refresh = () => { const b = $('mode').querySelector('[data-m=plappis] span'); if (b && G.mode?.quatsch) b.textContent = label(); };
// Sterne aus Regen und Mega-Show gibt es nur einmal am Tag, bei Plappis als kleines Mitbringsel
function pay(n) { const d = M.dayOf(Date.now()); if (L.now) return G.coins(6); if (G.opt.regen === d) return toast('🌟', 'Nur zum Staunen', 'Echte Sterne regnet es morgen wieder'); G.opt.regen = d; G.saveOpt(); G.coins(Math.min(n, 50)); toast('🌟', '+' + Math.min(n, 50) + ' Sterne', 'Einmal am Tag'); }
// ---------- Rache: Torte, Wasser oder Stinkewolke landen auf dem Bildschirm ----------
const SPLAT = { torte: ['#fff4de', '#e9c9a8', '#ffffff'], wasser: ['#9fdcff', '#4fa8e8', '#ffffff'], stink: ['#b7d95a', '#7fa82a', '#e4f5a0'] };
// Ein Klecks: runder Kern mit Zacken und Tropfnasen nach unten, als weiche Kurve
function blob(x, y, r, n, drip) { const a = Array.from({ length: n * 2 }, (_, i) => { const w = i / (n * 2) * Math.PI * 2, big = n > 5, k = r * (i % 2 ? (big ? rnd(.98, 1.28) : rnd(1, 1.1)) * (drip && Math.sin(w) > .35 ? rnd(1, 1.5) : 1) : big ? rnd(.72, .86) : rnd(.92, 1)); return [x + Math.cos(w) * k, y + Math.sin(w) * k]; }), m = (p, q) => `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; return `M${m(a[a.length - 1], a[0])}` + a.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m(p, a[(i + 1) % a.length])}`).join('') + 'Z'; }
function splat(kind) {
  $('klecks')?.remove(); const [a, b, c] = SPLAT[kind], w = 100 * Math.max(1, innerWidth / innerHeight), hh = 100 * Math.max(1, innerHeight / innerWidth), q = [[w / 2, hh * .42, kind === 'torte' ? 27 : 20, 9]]; for (let i = 0; i < (kind === 'torte' ? 7 : 13); i++) q.push([rnd(6, w - 6), rnd(8, hh * .8), rnd(4, kind === 'torte' ? 11 : 9), 5]);
  const one = ([x, y, r, n], i) => { const d = blob(x, y, r, n, kind !== 'stink'), deko = kind === 'torte' && !i ? `<path d="${blob(x - 8, y + 5, 7, 5)}" fill="#ff9cc0"/><path d="${blob(x + 10, y - 8, 5, 5)}" fill="#ffb3cf"/><circle cx="${x + 3}" cy="${y + 1}" r="4.6" fill="#e8203c"/><circle cx="${x + 1.6}" cy="${y - .6}" r="1.2" fill="#fff" opacity=".8"/>${Array.from({ length: 12 }, (_, k) => `<rect x="${x + rnd(-19, 19)}" y="${y + rnd(-15, 17)}" width="3.4" height="1.1" rx=".5" fill="${['#ff5f8f', '#5fc8ff', '#ffd45c', '#8fe39a'][k % 4]}" transform="rotate(${rnd(0, 180)} ${x} ${y})"/>`).join('')}` : ''; return `<g style="animation-delay:${i * .025}s,${rnd(.9, 1.7)}s"><path d="${d}" fill="${b}" transform="translate(.6 1.8)"/><path d="${d}" fill="${a}"/><ellipse cx="${x - r * .3}" cy="${y - r * .42}" rx="${r * .3}" ry="${r * .14}" fill="${c}" opacity=".85" transform="rotate(-24 ${x - r * .3} ${y - r * .42})"/>${deko}</g>`; };
  const e = h(`<div id="klecks" class="${kind}" aria-hidden="true"><svg viewBox="0 0 ${w} ${hh}" preserveAspectRatio="none">${q.reverse().map((x, i) => one(x, q.length - 1 - i)).join('')}</svg></div>`); document.body.append(e); setTimeout(() => e.remove(), 4600);
}
async function payback() {
  if (revenge) return; revenge = true; paint(); const kind = pick(Object.keys(SPLAT)), p = P(), cam = () => W.eng.camera.position.clone().lerp(p.point('mouth'), .14);
  try {
    await wait(900); if (W.mini || G.busy || G.pet.sleeping || L.on) return; await G.run('rache', async () => {
      p.play('grump', 1.6); W.fx.emit('anger', p.point('top'), { n: 3, c: '#ff4a4a', s: .36 }); G.say('genervt', { quiet: 1 }); G.bubble('Na warte!'); await wait(1500); if (W.moving) return;
      if (kind === 'stink') { G.fart(2); await wait(500); } else { p.play('wave', .7); S.play('wusch'); await wait(260); await W.fly(kind === 'torte' ? 'f_kuchen' : 'wolke', p.point('handR'), cam, { d: .5, s: kind === 'torte' ? 1 : .4, h: .35 }); }
      splat(kind); S.play(kind === 'wasser' ? 'platsch' : 'klatsch', { gap: 0 }); W.shake = .12; navigator.vibrate?.(60); p.play('laugh', 2.4); G.say('haha', { quiet: 1 }); G.bubble({ torte: 'Volltreffer! Jetzt sind wir quitt.', wasser: 'Nass gemacht! Jetzt sind wir quitt.', stink: 'Riechst du das? Jetzt sind wir quitt.' }[kind], 3200); L.crew.forEach(c => { c.act = 'huepf'; c.at = 0; }); await wait(2200);
    }); if (!G.pet.stats.splat) G.mind.note('🎂', 'Ich habe mich gerächt. Mein Mensch hatte Torte im Gesicht. Oder so ähnlich.'); G.count('splat'); G.joy(6);
  } finally { cheek = 0; revenge = false; paint(); }
}
// ---------- Plappis zu Besuch: Name, Farbe, Lieblingsblödsinn ----------
const CREW = [['Flausch', 1, ['streicheln', 'herzen']], ['Knödel', 5, ['snack', 'torte']], ['Zappel', 3, ['tanz', 'disco']], ['Mampf', 0, ['snack']], ['Kicher', 6, ['kitzeln', 'nase']], ['Purzel', 2, ['ball', 'schweben']], ['Motte', 4, ['licht', 'mini']], ['Stinki', 9, ['pups', 'ruelps']], ['Frosti', 8, ['kissen']], ['Rabauke', 7, ['torte', 'ball', 'kissen']]];
let visit = null, next = 200, feier = 0; const who = ([n, c, fav]) => ({ k: '#' + n, fav, f: { n, c, h: 0, d: 0, v: 1 }, s: {} });
function start(n, fest) {
  if (L.on) return; L.home = true; W.scene.add(root()); const L2 = [...CREW].sort(() => Math.random() - .5).slice(0, W.eng.aspect < 1 ? Math.min(n, 3) : n).map(who); visit = { x: L2, t: 0, end: fest ? 15 : 62, next: fest ? 99 : 6, fest, got: {} };
  L2.forEach((x, i) => setTimeout(() => { if (visit?.x === L2 && !W.mini) { const p = G.live.join(x, true); if (fest) setTimeout(() => { p.act = 'tanz'; p.at = -6; }, 1300); } }, 300 + i * 450));
  toast('🫧', fest ? 'Die Plappis feiern mit!' : 'Plappis zu Besuch!', fest ? 'Stufe ' + feier : L2.map(x => x.f.n).join(', ') + '. Tippe sie an!'); if (!fest) { P().play('wave', 1.4); setTimeout(() => G.say('gast', { gap: 4000 }), 900); if (!G.pet.stats.visits) G.mind.note('🫧', 'Die Plappis waren zum ersten Mal da. Sie sind klein und sehr frech.'); G.count('visits'); }
}
// Verabschieden: hüpfen und verschwinden; sofort = ohne Umstände (LIVE beginnt, Einstellung aus)
function bye() { const v = visit; visit = null; [...L.crew].forEach((p, i) => { p.act = 'huepf'; p.at = 0; setTimeout(() => { if (L.crew.includes(p) && L.home) G.live.leave(p); }, 1100 + i * 200); }); setTimeout(() => { if (!visit && !L.on && !L.crew.length && !G.mode?.quatsch) { L.home = false; L.root.removeFromParent(); } refresh(); }, 2200); return v; }
function end() { if (!L?.home) return; if (G.mode?.quatsch) G.mode.end(); visit = null; L.q = []; [...L.crew].forEach(G.live.leave); L.home = false; L.root?.removeFromParent(); }
function tickled(p) { if (!L.crew.includes(p)) return; p.act = Math.random() < .5 ? 'roll' : 'huepf'; p.at = 0; p.m.rotation.set(0, 0, 0); S.play('quietsch', { gap: 0, rate: rnd(1.7, 2.2), vol: .4 }); reward(p); }
function reward(p) { if (L.on || !visit || visit.got[p.k]) return; visit.got[p.k] = 1; W.fx.stars(p.g.position.clone().add(V(0, .6, 0)), 8); G.coins(2); G.count('plappis'); }
function tap(n) { const p = G.live.tap(n); if (!p) return false; reward(p); return true; }
// Neue Stufe: die Plappis feiern mit, alle fünf Stufen mit Mega-Show
const party = lv => { feier = lv; if (G.opt.plappis === false && lv % 5) feier = 0; };
const calm = () => G.ready && !L.on && !W.mini && !W.moving && !G.busy && !G.mode && !G.mic && !G.tool && !G.pet.sleeping && G.pet.hatched && $('phone').hidden && $('sheet').hidden && $('egg').hidden;
function tick(dt) {
  if (!G.ready || L.on) return; if (cheek > 0 && !revenge) { const o = cheek; cheek = Math.max(0, cheek - dt * 1.2); if (G.mode?.quatsch && Math.floor(o / 4) !== Math.floor(cheek / 4)) paint(); }
  if (visit) {
    if (G.pet.sleeping) { L.q = []; bye(); return; } if (W.mini || G.mode && !G.mode.quatsch || !$('sheet').hidden) return; const v = visit; v.t += dt; if (v.t > v.end && G.live.idle() && !G.busy) { bye(); return; }
    if ((v.next -= dt) < 0 && G.live.idle() && !G.busy && !revenge && L.crew.length) { const last = v.end - v.t < 14, x = pick(v.x); v.next = last ? 99 : rnd(9, 14); L.q.push({ a: G.live.BY[last ? 'geschenk' : pick(x.fav)], x }); } return;
  }
  if (L.crew.length || !calm()) return; if (feier) { const big = !(feier % 5); if (G.opt.plappis !== false) start(4, true); else { L.home = true; W.scene.add(root()); visit = { x: [], t: 0, end: 9, next: 99, got: {} }; } if (big) L.q.push({ a: { ...G.live.BY.mega, f: async () => { G.effect('riese', 8); show(); } }, x: null }); else show(); feier = 0; return; }
  if (G.opt.plappis !== false && (next -= dt) < 0) { next = rnd(280, 460); start(pick([2, 3, 3, 4])); }
}
function show() { W.eng.grade.flash = .7; S.play('jubel', { vol: .6 }); G.dance(undefined, 6); for (let i = 0; i < 4; i++) setTimeout(() => { if (!W.mini) W.fx.confetti(V(rnd(-1.8, 1.8), 3, rnd(0, 1)), 50); }, i * 500); }
export function init(g) { G = g; ({ W, M } = g); S = g.snd; L = g.live.L; G.quatsch = { open, end, tick, tap, party, pay, splat, payback, start: (n = 3) => start(n), get visit() { return visit; }, get cheek() { return cheek; }, set cheek(v) { cheek = v; } }; }
