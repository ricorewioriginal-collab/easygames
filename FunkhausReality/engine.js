/* Funkhaus Reality – Spielregeln (rein, ohne Oberfläche): Bewohner, Beziehungen, zwölf Show-Formate nach Länder-Ausgaben, Nominierung, Veto, Votum,
   Jury, Haushaltskasse, Supermarkt, Umschläge, Bonusse, Hausregeln. Der ganze Zustand G ist als JSON speicherbar, der Zufall hat einen Startwert → nachspielbar und testbar. */
export const TRAIT_LIST = ['ehrgeizig', 'herzlich', 'intrigant', 'lustig', 'ruhig', 'chaot', 'ehrlich', 'eitel'];
export const ACTIONS = ['talk', 'cook', 'alliance', 'tease', 'secret', 'rumor', 'show', 'relax'];
export const PAIR = { talk: 1, cook: 1, alliance: 1, tease: 1, secret: 1, rumor: 1, show: 0, relax: 0 };
/* thema: Haus, das dazu passt (themen.js) · nomN/punkte: Zahl der Namen und ihre Punkte · positiv: Publikum stimmt FÜR jemanden, wer am wenigsten hat, geht
   tausch: Haus-Chef rettet nach der Nominierung einen und setzt Ersatz · geheimnisse: jeder hütet eins · anjo/vip: Brasilien · luxusbudget/wildcard: Indien */
/* Formate. preis: was die Arena am ersten Tag bringt (immun | chef | bereich) · nom: wer nominiert (alle | chef | brasil)
   veto: Rettungs-Challenge · raus: wer entscheidet (publikum | haus) · jury: Finale durch die Ausgezogenen · auftrag: Geheimaufträge */
export const FORMATS = {
  mix: { n: 'Funkhaus-Mix', land: 'Alle Welten', icon: '🌍', thema: 'loft', d: 'Jede Woche gilt das Regelwerk eines anderen Landes, dazu Wendungen wie Geheimraum, rotes Telefon und offene Nominierung.' },
  klassik: { n: 'Klassik', land: 'Deutschland', icon: '🇩🇪', thema: 'hotel', d: 'Alle nominieren geheim im Sprechzimmer, das Publikum wirft raus. Wer die Arena gewinnt, ist immun.', preis: 'immun', nom: 'alle', veto: false, raus: 'publikum', bereiche: true },
  promi: { n: 'Zwei Bereiche', land: 'Deutschland · Promi-Stil', icon: '🇩🇪', thema: 'villa', d: 'Luxus gegen Armut als Teamkampf: Das Duell in der Arena entscheidet, welches Team komplett im Luxus lebt.', preis: 'bereich', nom: 'alle', veto: false, raus: 'publikum', bereiche: true },
  strategie: { n: 'Strategie', land: 'USA & Kanada', icon: '🇺🇸', thema: 'loft', d: 'Der Haus-Chef nominiert zwei, das Veto kann alles drehen, die Bewohner wählen selbst raus. Am Ende richtet die Jury.', preis: 'chef', nom: 'chef', veto: true, raus: 'haus', jury: true, bereiche: true },
  brasil: { n: 'Paredão', land: 'Brasilien', icon: '🇧🇷', thema: 'casa', d: 'Der Chef schickt einen auf den heißen Stuhl, das Haus den zweiten. Ein Engel verschenkt Schutz, das Monster wird bestraft, die Küche ist in VIP und Restetisch geteilt.', preis: 'chef', nom: 'brasil', veto: true, raus: 'publikum', telefon: true, anjo: true, vip: true, bereiche: true },
  uk: { n: 'Geheimauftrag', land: 'Großbritannien', icon: '🇬🇧', thema: 'schloss', d: 'Jeden Tag ein geheimer Auftrag der Regie. Wer auffliegt, zahlt. Nominiert wird geheim, das Publikum wirft raus.', preis: 'immun', nom: 'alle', veto: false, raus: 'publikum', auftrag: true, bereiche: true },
  australien: { n: 'Drei auf der Liste', land: 'Australien', icon: '🇦🇺', thema: 'planet', d: 'Wer die Arena gewinnt, nominiert allein und gleich drei. Kein Veto, kein Mitleid: Das Haus wählt raus, am Ende spricht die Jury.', preis: 'chef', nom: 'chef', nomN: 3, veto: false, raus: 'haus', jury: true, bereiche: true },
  italien: { n: 'Televoto', land: 'Italien', icon: '🇮🇹', thema: 'villa', d: 'Das Publikum stimmt für seine Lieblinge. Wer die wenigsten Stimmen zum Bleiben bekommt, muss gehen. Beliebtheit ist hier alles.', preis: 'immun', nom: 'alle', veto: false, raus: 'publikum', positiv: true, bereiche: true },
  spanien: { n: 'Drei, zwei, eins', land: 'Spanien', icon: '🇪🇸', thema: 'casa', d: 'Jeder vergibt drei, zwei und einen Punkt. Die drei mit den meisten Punkten stehen auf der Liste, das Publikum rettet zuerst einen davon.', preis: 'immun', nom: 'alle', nomN: 3, punkte: [3, 2, 1], liste: 3, veto: false, raus: 'publikum', bereiche: true },
  frankreich: { n: 'Geheimnisse', land: 'Frankreich', icon: '🇫🇷', thema: 'hotel', d: 'Jeder Bewohner hütet ein Geheimnis. Sammle Hinweise im Gespräch und drück im Sprechzimmer den Buzzer. Wer falsch rät, zahlt.', preis: 'immun', nom: 'alle', veto: false, raus: 'publikum', geheimnisse: true, bereiche: true },
  indien: { n: 'Kapitän', land: 'Indien', icon: '🇮🇳', thema: 'schloss', d: 'Der Kapitän ist sicher, die Wochenaufgabe entscheidet über das Luxusbudget, und einmal kehrt ein Ausgezogener als Wildcard zurück.', preis: 'chef', nom: 'alle', veto: false, raus: 'publikum', luxusbudget: true, wildcard: true, bereiche: true },
  afrika: { n: 'Retten und ersetzen', land: 'Afrika', icon: '🇿🇦', thema: 'planet', d: 'Alle nominieren. Danach darf der Haus-Chef einen von der Liste retten und muss selbst jemanden an seine Stelle setzen.', preis: 'chef', nom: 'alle', veto: false, raus: 'publikum', tausch: true, bereiche: true }
};
export const DAYS = 3, ZUSAMMEN = 4;
// Verträglichkeit der Eigenschaften (obere Dreiecksmatrix, Reihenfolge wie TRAIT_LIST)
const AFF = [[-2, 2, -1, 1, 0, -2, 2, -1], [0, 3, -1, 3, 3, 1, 3, 1], [0, 0, -3, -1, -1, -1, -4, -2], [0, 0, 0, 2, 1, 3, 1, 0], [0, 0, 0, 0, 2, -3, 2, -1], [0, 0, 0, 0, 0, -1, -1, -2], [0, 0, 0, 0, 0, 0, 2, -1], [0, 0, 0, 0, 0, 0, 0, -3]];
const aff = (a, b) => { const i = TRAIT_LIST.indexOf(a), j = TRAIT_LIST.indexOf(b); return i <= j ? AFF[i][j] : AFF[j][i]; };
export const compat = (A, B) => { let s = 0; for (const a of A) for (const b of B) s += aff(a, b); return s / 4; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));


export function rngFrom(G) { return () => { let s = G.rs = (G.rs + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hidden = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true });
/** cast: [{n, traits:[a,b]}], humans: Indexe der Menschen (Reihenfolge = Spielerplatz), format: Schlüssel aus FORMATS */
export function newGame({ cast, humans = [], seed = 1, format = 'klassik' }) {
  const n = cast.length, G = { v: 2, n, size: n, rs: seed >>> 0, seed, format, week: 1, day: 0, allies: [], out: [], jury: [], nominees: [], winner: -1, order: [], secrets: [], chef: -1, lastChef: -1, veto: -1, kasse: 60, twists: {}, geheim: -1, phase: 'tag', wf: null };
  hidden(G, 'rnd', rngFrom(G));
  G.res = cast.map((c, i) => ({ i, n: c.n, traits: c.traits, human: humans.indexOf(i), alive: true, pop: 50 + Math.round((G.rnd() - 0.5) * 16), mood: 55 + Math.round((G.rnd() - 0.5) * 20), sym: new Array(n).fill(0), immune: false, buzz: 0, leftWeek: 0, rank: 0, bau: false, hunger: 75, energie: 85, hygiene: 85, siege: 0, nominiert: 0, raus: 0 }));
  for (const a of G.res) for (const b of G.res) if (a !== b) a.sym[b.i] = Math.round(compat(a.traits, b.traits) * 4 + (G.rnd() - 0.5) * 16);
  ergaenze(G); if (FORMATS[format].geheimnisse) { const l = [...Array(16).keys()]; G.res.forEach(r => { r.gh = l.splice(Math.floor(G.rnd() * l.length), 1)[0]; }); }
  startWeek(G); return G;
}
/** Felder für Supermarkt, Bonusse und Hausregeln (fehlen in älteren Spielständen) */
function ergaenze(G) { for (const [k, v] of [['marktBonus', 0], ['proKopf', 2], ['bonus', []], ['zwang', -1], ['straf', []], ['umschlag', null], ['anjo', -1], ['monstro', -1], ['wild', -1]]) if (G[k] === undefined) G[k] = Array.isArray(v) ? v.slice() : v; G.res.forEach(r => { for (const [k, v] of [['verw', 0], ['einkauf', 0], ['luxus', ''], ['luxusWeg', false], ['schutz', false], ['xepa', false], ['gh', -1], ['ghWeg', false], ['disq', false]]) if (r[k] === undefined) r[k] = v; }); return G; }
export const save = G => JSON.stringify(G);
export function load(txt) { const G = typeof txt === 'string' ? JSON.parse(txt) : txt; if (!G || G.v !== 2 || !Array.isArray(G.res)) return null; hidden(G, 'rnd', rngFrom(G)); return ergaenze(G); }
export const alive = G => G.res.filter(r => r.alive);
export const inHouse = G => G.res.filter(r => r.alive && G.geheim !== r.i);
const has = (r, t) => r.traits.includes(t);
export const pick = (G, arr) => arr[Math.floor(G.rnd() * arr.length)];
const allyOf = (G, i) => G.allies.findIndex(g => g.includes(i));
export const isAlly = (G, a, b) => { const g = allyOf(G, a); return g >= 0 && G.allies[g].includes(b); };
export const addSym = (G, i, j, d) => { if (i === j || i < 0 || j < 0) return; const r = G.res[i]; r.sym[j] = clamp(r.sym[j] + d, -100, 100); };
export const addPop = (G, i, d) => { const r = G.res[i]; const k = d > 0 ? 1 - r.pop / 140 : 0.4 + r.pop / 140; const v = d * k; r.pop = clamp(r.pop + v, 4, 96); r.buzz += v; };
export const addMood = (G, i, d) => { const r = G.res[i]; r.mood = clamp(r.mood + d, 0, 100); };
export const need = (G, i, k, d) => { const r = G.res[i]; r[k] = clamp(r[k] + d, 0, 100); };

// ---------------------------------------------------------------- Woche
const MIXORDER = ['klassik', 'promi', 'strategie', 'uk', 'brasil', 'spanien', 'australien', 'italien', 'afrika', 'indien'];
// ---------------------------------------------------------------- Bereiche
/** Nach Auszügen wohnen in jedem Bereich mindestens zwei Bewohner */
export function ausgleich(G) {
  const w = []; if (!G.zaun) return w; for (const nach of [true, false]) for (;;) { const al = inHouse(G), da = al.filter(r => r.bau === nach), dort = al.filter(r => r.bau !== nach && r.i !== G.chef); if (da.length >= 2 || dort.length < 2) break; const r = dort.sort((a, b) => (nach ? a.pop - b.pop : b.pop - a.pop))[0]; r.bau = nach; w.push(r.i); } return w;
}
/** Wer wechselt heute den Bereich? art: 'belohnung' (Arena-Sieg), 'nominierung' (die Bewohner), 'voting' (das Publikum)
    o: { win, ziel, picks: {Wähler: Gewählter}, runter: [Reihenfolge], hoch: [Reihenfolge], n } – beide Seiten tauschen gleich viele */
export function wechselPlan(G, art, o = {}) {
  const al = inHouse(G), R = al.filter(r => !r.bau && r.i !== G.chef), A = al.filter(r => r.bau), P = { runter: [], hoch: [], z: {} }; if (!G.zaun || !R.length || !A.length) return P;
  const n = Math.min(R.length, A.length, o.n || (R.length > 1 && A.length > 1 && G.rnd() < 0.3 ? 2 : 1)), wahl = (W, K, gern) => { const z = {}; K.forEach(k => { z[k.i] = 0; }); for (const w of W) { const c = K.filter(k => k.i !== w.i); if (!c.length) continue; const p = (o.picks || {})[w.i], t = p != null && c.some(k => k.i === p) ? p : c.map(k => [k.i, (gern ? 1 : -1) * w.sym[k.i] + G.rnd() * 14]).sort((x, y) => y[1] - x[1])[0][0]; z[t]++; } Object.assign(P.z, z); return K.map(k => [k.i, z[k.i] + G.rnd() * 0.5]).sort((x, y) => y[1] - x[1]).map(x => x[0]); };
  if (art === 'nominierung') { P.runter = wahl(al.filter(r => !r.bau), R, false); P.hoch = wahl(A, A, true); }
  else if (art === 'voting') { P.runter = o.runter || R.map(r => [r.i, r.pop + G.rnd() * 24]).sort((x, y) => x[1] - y[1]).map(x => x[0]); P.hoch = o.hoch || A.map(r => [r.i, r.pop + G.rnd() * 24]).sort((x, y) => y[1] - x[1]).map(x => x[0]); }
  else { const w = G.res[o.win], vor = (l, i) => (i != null && l.includes(i) ? [i, ...l.filter(q => q !== i)] : l); P.runter = vor(R.filter(r => r !== w).sort((x, y) => w.sym[x.i] - w.sym[y.i]).map(r => r.i), o.ziel); P.hoch = w.bau ? vor(A.map(r => r.i), w.i) : vor(A.slice().sort((x, y) => w.sym[y.i] - w.sym[x.i]).map(r => r.i), o.ziel); P.runter.length = Math.min(1, P.runter.length); }
  const m = Math.min(n, P.runter.length, P.hoch.length); P.runter = P.runter.slice(0, m); P.hoch = P.hoch.slice(0, m); return P;
}
export function wechsel(G, P) { P.runter.forEach(i => { G.res[i].bau = true; addMood(G, i, -12); }); P.hoch.forEach(i => { G.res[i].bau = false; addMood(G, i, 14); }); return P; }
/** Regelwerk dieser Woche festlegen (beim Mix wechselt es) und Wochenwerte zurücksetzen */
export function startWeek(G) {
  const k = G.format === 'mix' ? MIXORDER[(G.week - 1 + (G.seed % MIXORDER.length)) % MIXORDER.length] : G.format; G.wf = k; G.day = 0; G.nominees = []; G.veto = -1; G.lastChef = G.chef; G.chef = -1; G.twist = ''; G.zwang = -1; G.anjo = G.monstro = G.wild = -1;
  { const f0 = FORMATS[k]; if (f0.wildcard && G.week >= 3 && !G.twists.wildcard) { const c = G.out.map(i => G.res[i]).filter(r => r.human < 0 && !r.disq).sort((a, b) => b.pop - a.pop)[0]; if (c && alive(G).length > 3) { G.twists.wildcard = 1; wiederkehr(G, c.i); G.wild = c.i; } } }
  alive(G).forEach(r => { r.immune = r.i === G.wild || !!r.schutz; r.schutz = false; r.buzz = 0; r.xepa = false; });
  const f = FORMATS[k], left = alive(G).length; G.final = left <= 3;
  /* Zwei getrennte Bereiche; kurz vor dem Finale ziehen alle im Luxus-Bereich zusammen */
  const alt = alive(G).filter(r => r.bau).map(r => r.i); G.zaun = !!f.bereiche && left > ZUSAMMEN; G.fusion = !G.zaun ? alt : []; if (!G.zaun) alive(G).forEach(r => { r.bau = false; });
  else if (!alt.length) { const al = alive(G).slice().sort(() => G.rnd() - 0.5); al.forEach((r, i) => { r.bau = i >= Math.ceil(al.length / 2); }); } else G.ausgleich = ausgleich(G);
  if (!G.final) {
    const opt = []; if (left >= 5 && !G.twists.geheim && f.raus === 'publikum' && (G.format === 'mix' || G.format === 'uk')) opt.push('geheim'); if (left >= 7 && !G.twists.doppel) opt.push('doppel'); if (f.nom === 'alle' && !G.twists.offen) opt.push('offen');
    if (f.telefon || (G.format === 'mix' && !G.twists.telefon)) opt.push('telefon');
    if (G.week > 1 && opt.length && (G.format === 'mix' || G.rnd() < 0.5 || f.telefon)) { G.twist = f.telefon ? 'telefon' : pick(G, opt); G.twists[G.twist] = 1; } else if (f.telefon) G.twist = 'telefon';
  }
  return f;
}
/** Ausgezogene kehren zurück (Wildcard) */
export function wiederkehr(G, i) { const r = G.res[i]; r.alive = true; r.leftWeek = 0; G.out = G.out.filter(x => x !== i); G.jury = G.jury.filter(x => x !== i); r.mood = 80; r.hunger = r.energie = r.hygiene = 85; r.pop = Math.max(r.pop, 45); }
export const rules = G => FORMATS[G.wf];
const together = (G, a, b) => !G.zaun || G.res[a].bau === G.res[b].bau;

// ---------------------------------------------------------------- KI-Entscheidungen
const WEIGHTS = { ehrgeizig: { show: 3, alliance: 3, talk: 1, rumor: 1 }, herzlich: { talk: 3, cook: 3, secret: 2, relax: 1 }, intrigant: { rumor: 3, alliance: 3, tease: 2, secret: 1 }, lustig: { show: 3, tease: 2, cook: 2, talk: 1 }, ruhig: { relax: 3, talk: 2, cook: 1, secret: 1 }, chaot: { tease: 3, rumor: 2, show: 2, relax: 1, talk: 1 }, ehrlich: { talk: 3, secret: 2, cook: 2, show: 1 }, eitel: { show: 4, relax: 2, alliance: 1, tease: 1 } };
/** Was KI-Bewohner i gerade tun will: { a: Aktion, t: Ziel oder -1 } – nur mit Leuten im selben Bereich */
export function aiAction(G, i) {
  const me = G.res[i], others = inHouse(G).filter(r => r.i !== i && together(G, i, r.i)), w = {}; ACTIONS.forEach(a => { w[a] = 0.6; }); me.traits.forEach(t => { for (const a in WEIGHTS[t]) w[a] += WEIGHTS[t][a]; });
  if (me.mood < 35) { w.relax += 2; w.tease += 1; } if (allyOf(G, i) < 0) w.alliance += 1.5; if (me.pop < 40) w.show += 2; if (others.length < 2) w.alliance = 0; if (!others.length) for (const a in w) if (PAIR[a]) w[a] = 0;
  let tot = 0; for (const a in w) tot += w[a]; let x = G.rnd() * tot, act = 'relax'; for (const a in w) { x -= w[a]; if (x <= 0) { act = a; break; } }
  let t = -1;
  if (PAIR[act]) { const neg = act === 'tease' || act === 'rumor'; let best = null, bs = -1e9; for (const o of others) { let sc = G.rnd() * 14; sc += neg ? -me.sym[o.i] * 0.6 + o.pop * 0.25 : me.sym[o.i] * 0.5; if (act === 'alliance' && isAlly(G, i, o.i)) sc -= 40; if (neg && isAlly(G, i, o.i)) sc -= 60; if (act === 'secret' && me.sym[o.i] < 5) sc -= 25; if (sc > bs) { bs = sc; best = o; } } t = best.i; }
  return { a: act, t };
}

// ---------------------------------------------------------------- Tagesaktion
function chance(G, a, t, base, extra = 0) { const A = G.res[a], T = G.res[t]; return clamp(base + compat(A.traits, T.traits) * 0.025 + T.sym[a] * 0.003 + (A.mood - 50) * 0.002 + extra, 0.1, 0.92); }
export function doAction(G, a, act, t, bonus = 0) {
  const A = G.res[a], T = t >= 0 ? G.res[t] : null, rnd = () => G.rnd() - (act === 'rumor' ? -bonus : bonus); const ev = { t: 'act', week: G.week, day: G.day, a, act, tgt: t, ok: true, hl: false };
  switch (act) {
    case 'talk': { const ok = rnd() < chance(G, a, t, 0.7, has(A, 'herzlich') || has(A, 'lustig') ? 0.08 : 0); ev.ok = ok; if (ok) { addSym(G, t, a, 6 + Math.floor(G.rnd() * 4) + (has(A, 'herzlich') ? 2 : 0)); addSym(G, a, t, 3); addMood(G, a, 2); addMood(G, t, 2); } else addSym(G, t, a, -4); break; }
    case 'cook': { const ok = rnd() < chance(G, a, t, 0.72, has(A, 'chaot') ? -0.15 : 0.05); ev.ok = ok; if (ok) { addSym(G, a, t, 5); addSym(G, t, a, 5); addMood(G, a, 6); addMood(G, t, 6); addPop(G, a, 1.5); } else { addMood(G, a, -5); addMood(G, t, -5); addSym(G, t, a, -2); } break; }
    case 'alliance': {
      const need = T.sym[a] >= 8 && !isAlly(G, a, t), ok = need && rnd() < chance(G, a, t, 0.55, has(A, 'ehrlich') ? 0.1 : 0) + 0.1; ev.ok = ok;
      if (ok) { const gA = allyOf(G, a), gT = allyOf(G, t); if (gT >= 0 && gA < 0 && G.allies[gT].length < 4) G.allies[gT].push(a); else if (gA >= 0 && gT < 0 && G.allies[gA].length < 4) G.allies[gA].push(t); else if (gA < 0 && gT < 0) G.allies.push([a, t]); else ev.ok = false; }
      if (ev.ok) { const g = G.allies[allyOf(G, a)]; for (const x of g) for (const y of g) if (x !== y) addSym(G, x, y, 6); ev.hl = true; } else addSym(G, t, a, -3);
      break; }
    case 'tease': { const ok = rnd() < chance(G, a, t, 0.65, has(A, 'lustig') || has(A, 'chaot') ? 0.1 : -0.05) ; ev.ok = ok; if (ok) { addSym(G, t, a, -10); addSym(G, a, t, -3); addMood(G, t, -6); addPop(G, a, has(A, 'lustig') || has(A, 'chaot') ? 1 : -2); ev.hl = true; } else { addSym(G, t, a, -4); addPop(G, a, -4); } break; }
    case 'secret': { const ok = T.sym[a] >= 5 && rnd() < chance(G, a, t, 0.75, has(A, 'ehrlich') ? 0.08 : 0); ev.ok = ok; if (ok) { addSym(G, t, a, 12); addSym(G, a, t, 12); if ((has(T, 'intrigant') || has(T, 'chaot')) && rnd() < 0.4) G.secrets.push({ from: a, by: t }); ev.hl = true; } else addSym(G, t, a, -2); break; }
    case 'rumor': { const fail = 0.32 + (has(A, 'ehrlich') ? 0.18 : 0) - (has(A, 'intrigant') ? 0.14 : 0), ok = rnd() >= fail; ev.ok = ok; ev.hl = true;
      if (ok) { addPop(G, t, -(5 + Math.floor(G.rnd() * 3))); const w = alive(G).filter(r => r.i !== a && r.i !== t); for (let k = 0; k < 3 && w.length; k++) { const o = w.splice(Math.floor(G.rnd() * w.length), 1)[0]; addSym(G, o.i, t, -5); } addSym(G, t, a, -3); }
      else { for (const o of alive(G)) if (o.i !== a) addSym(G, o.i, a, -8); addPop(G, a, -6); addSym(G, t, a, -12); }
      break; }
    case 'show': { const ok = rnd() < clamp(0.74 + (has(A, 'lustig') || has(A, 'eitel') ? 0.1 : 0) - (has(A, 'ruhig') ? 0.1 : 0) + (A.mood - 50) * 0.002, 0.2, 0.92); ev.ok = ok; if (ok) addPop(G, a, 4 + (has(A, 'lustig') || has(A, 'eitel') ? 1 : 0)); else addPop(G, a, -3); ev.hl = true; break; }
    case 'relax': { const ok = !(has(A, 'chaot') && rnd() < 0.3); ev.ok = ok; addMood(G, a, ok ? 10 : -3); break; }
  }
  return ev;
}


/** Aussicht einer Aktion von a bei t (0…1) für die Anzeige im Menü */
export const aussicht = (G, a, act, t) => (act === 'alliance' && G.res[t].sym[a] < 8 ? 0.05 : act === 'secret' && G.res[t].sym[a] < 5 ? 0.05 : act === 'rumor' ? 0.65 : chance(G, a, t, { talk: 0.7, alliance: 0.65, tease: 0.65, secret: 0.75 }[act] || 0.6, 0.06));
/** Ausgeplauderte Geheimnisse: gibt [{from, by}] zurück und verteilt den Schaden */
export function leaks(G) { const l = []; for (const sc of G.secrets.splice(0)) { if (!G.res[sc.by].alive || !G.res[sc.from].alive) continue; for (const o of alive(G)) if (o.i !== sc.from && o.i !== sc.by) addSym(G, o.i, sc.from, -5); addPop(G, sc.from, -3); l.push(sc); } return l; }
/** Tagesende: Bedürfnisse, Einkauf, Stimmung und Beliebtheit pendeln sich ein */
export function endDay(G) {
  const al = alive(G); const cost = al.length * 3; const satt = G.kasse >= cost; G.kasse = Math.max(0, G.kasse - cost);
  for (const r of al) {
    r.hunger = clamp(r.hunger - (satt ? 8 : 26) - (r.bau ? 10 : 0) - (r.xepa ? 8 : 0), 0, 100); r.energie = clamp(r.energie + (r.bau ? 22 : 45), 0, 100); r.hygiene = clamp(r.hygiene - 24, 0, 100);
    if (r.human < 0) { r.hunger = Math.max(r.hunger, satt ? 55 : 25); r.hygiene = Math.max(r.hygiene, 45); }
    r.mood += (55 - r.mood) * 0.12 - (r.hunger < 30 ? 6 : 0) - (r.bau ? 4 : 0); r.mood = clamp(r.mood, 0, 100);
    r.pop += (50 - r.pop) * 0.03 + (has(r, 'lustig') ? 0.3 : 0) + (has(r, 'herzlich') ? 0.3 : 0) + (has(r, 'ehrlich') ? 0.2 : 0) + (has(r, 'ehrgeizig') ? 0.25 : 0) + (has(r, 'ruhig') ? 0.1 : 0) - (has(r, 'intrigant') ? 0.1 : 0) - (has(r, 'eitel') ? 0.1 : 0) + (r.bau ? 0.8 : 0); r.pop = clamp(r.pop, 4, 96);
  }
  for (const r of al) if (r.luxus && !r.luxusWeg && LUX[r.luxus]) { const l = LUX[r.luxus]; for (const k in l) if (k === 'pop') addPop(G, r.i, l.pop); else if (k === 'mood') addMood(G, r.i, l.mood); else if (k === 'alle') al.forEach(o => addSym(G, o.i, r.i, l.alle)); else need(G, r.i, k, l[k]); }
  G.umschlag = null; G.day++; return { satt, cost };
}
/** Luxusgegenstand: was er seinem Besitzer jeden Abend bringt */
export const LUX = { gitarre: { alle: 1.5, mood: 4 }, kaffee: { energie: 14 }, koffer: { pop: 1.6 }, hanteln: { energie: 6, mood: 3 }, album: { mood: 9 }, messer: { hunger: 12, alle: 1 }, spiel: { alle: 2 }, tagebuch: { mood: 5, pop: 0.8 }, kissen: { energie: 12, mood: 3 }, duft: { hygiene: 16, pop: 0.6 } };
/** Form für die Arena: 0,6 … 1,15 – hungrig und müde läuft es schlechter */
export const fitness = r => clamp(0.6 + (r.hunger * 0.2 + r.energie * 0.25 + r.mood * 0.1) / 100, 0.6, 1.15);

// ---------------------------------------------------------------- Arena-Ergebnis
/** ranking: Bewohner von Platz 1 abwärts. art: 'preis' | 'veto' | 'final' */
export function arenaResult(G, ranking, art) {
  const f = rules(G), win = ranking[0]; G.res[win].siege++; addPop(G, win, 3); addMood(G, win, 14); ranking.slice(1).forEach(i => addMood(G, i, -2)); const out = { win, art, preis: art === 'preis' ? f.preis : art };
  if (art === 'preis') {
    if (f.preis === 'immun') G.res[win].immune = true;
    if (f.preis === 'chef') { G.chef = win; G.res[win].immune = true; }
    if (f.preis === 'bereich') { G.res[win].immune = true; const pts = [0, 0]; ranking.forEach((i, k) => { pts[G.res[i].bau ? 1 : 0] += (ranking.length - k) / ranking.filter(j => G.res[j].bau === G.res[i].bau).length; }); const bau = pts[1] > pts[0]; if (bau) alive(G).forEach(r => { r.bau = !r.bau; }); out.tausch = bau; alive(G).forEach(r => addMood(G, r.i, r.bau ? -8 : 8)); }
  }
  if (art === 'veto') G.veto = win;
  if (art === 'final') { G.chef = win; }
  return out;
}
/** Wochenaufgabe: Gemeinschaftswert 0…1 füllt die Haushaltskasse */
export function aufgabe(G, wert) { const lux = rules(G).luxusbudget ? (wert > 0.5 ? 1.5 : 0.5) : 1, geld = Math.round((20 + wert * 80) * lux); G.kasse += geld; G.marktBonus += Math.round(wert * 6 * lux); alive(G).forEach(r => addMood(G, r.i, (wert - 0.45) * 16)); return geld; }

// ---------------------------------------------------------------- Nominierung
export const nomCandidates = (G, i) => inHouse(G).filter(r => r.i !== i && !r.immune).map(r => r.i);
export function rate(G, i, j) { const me = G.res[i], o = G.res[j]; let s = -me.sym[j] * 0.9 + (G.rnd() - 0.5) * 22; if (isAlly(G, i, j)) s -= 60; if (has(me, 'intrigant')) s += o.pop * 0.25; if (has(me, 'ehrgeizig')) s += o.pop * 0.12 + o.siege * 6; if (has(me, 'herzlich')) s -= 6; if (has(me, 'ehrlich')) s -= me.sym[j] * 0.2; return s; }
export const aiNominate = (G, i, n = 2, from) => (from || nomCandidates(G, i)).map(j => ({ j, s: rate(G, i, j) })).sort((a, b) => b.s - a.s).slice(0, n).map(x => x.j);
/** Wer muss wie viele Namen nennen? → [{i, n}] in der Reihenfolge des Sprechzimmers */
export function nomPlan(G) { const f = rules(G), al = inHouse(G); if (f.nom === 'chef') return [{ i: G.chef, n: f.nomN || 2 }]; if (f.nom === 'brasil') return [{ i: G.chef, n: 1 }, ...al.filter(r => r.i !== G.chef).map(r => ({ i: r.i, n: 1 }))]; return al.map(r => ({ i: r.i, n: f.nomN || 2 })); }
/** picks: { [bewohner]: [erste, zweite] }; Fehlendes ergänzt die KI */
export function nominate(G, picks = {}) {
  const f = rules(G), pts = {}, votes = {}; let nom = [];
  for (const p of nomPlan(G)) { const c = nomCandidates(G, p.i), k = Math.min(p.n, c.length); let v = (picks[p.i] || []).filter((x, q, a) => c.includes(x) && a.indexOf(x) === q).slice(0, k); if (v.length < k) v = [...v, ...aiNominate(G, p.i, c.length).filter(x => !v.includes(x))].slice(0, k); votes[p.i] = v; if (p.i === G.chef && f.nom !== 'alle') nom.push(...v); else v.forEach((j, q) => { pts[j] = (pts[j] || 0) + (f.punkte ? f.punkte[q] || 1 : q === 0 ? 2 : 1); }); }
  const tie = {}; Object.keys(pts).forEach(j => { tie[j] = G.rnd(); }); const list = Object.keys(pts).map(Number).filter(j => !nom.includes(j)).sort((a, b) => pts[b] - pts[a] || tie[a] - tie[b]);
  if (f.nom === 'alle') { const L = f.liste || 2; nom = list.slice(0, L); if (list[L] !== undefined && pts[list[L]] === pts[list[L - 1]]) nom.push(list[L]); } else if (f.nom === 'brasil') nom.push(...list.slice(0, 1));
  if (G.telefon != null && G.telefon >= 0 && G.res[G.telefon].alive && !G.res[G.telefon].immune && !nom.includes(G.telefon)) nom.push(G.telefon); G.telefon = -1;
  if (G.zwang >= 0 && G.res[G.zwang].alive && !G.res[G.zwang].immune && !nom.includes(G.zwang)) nom.push(G.zwang); G.zwang = -1; for (const i of G.straf) if (G.res[i].alive && G.geheim !== i && !nom.includes(i)) nom.push(i); G.straf = [];
  const rest = inHouse(G).filter(r => !nom.includes(r.i) && !r.immune); while (nom.length < 2 && rest.length) nom.push(rest.splice(Math.floor(G.rnd() * rest.length), 1)[0].i);
  G.nominees = nom; nom.forEach(i => { G.res[i].nominiert++; addMood(G, i, -8); }); G.nomVotes = votes; G.nomPoints = pts;
  for (const a in votes) if (f.nom !== 'alle' && +a === G.chef) votes[a].forEach(j => addSym(G, j, +a, -14));   // der Chef nominiert offen: das nimmt man übel
  return { points: pts, nominees: nom, votes };
}
/** Offene Nominierung: jeder weiß, wer wen genannt hat */
export function openNom(G) { for (const a in G.nomVotes) G.nomVotes[a].forEach((j, k) => addSym(G, j, +a, k ? -7 : -12)); }

// ---------------------------------------------------------------- Veto
export const vetoField = G => { const al = inHouse(G).map(r => r.i), must = [...new Set([...G.nominees, G.chef].filter(i => i >= 0 && al.includes(i)))]; const rest = al.filter(i => !must.includes(i)); while (must.length < Math.min(6, al.length) && rest.length) must.push(rest.splice(Math.floor(G.rnd() * rest.length), 1)[0]); return must; };
export function aiVeto(G) { const v = G.veto; if (G.nominees.includes(v)) return v; const best = G.nominees.map(j => ({ j, s: G.res[v].sym[j] + (isAlly(G, v, j) ? 60 : 0) })).sort((a, b) => b.s - a.s)[0]; return best && best.s > 32 ? best.j : -1; }
export const ersatzKandidaten = G => { const c = inHouse(G).filter(r => !r.immune && !G.nominees.includes(r.i) && r.i !== G.veto).map(r => r.i); return c; };
/** save = gerettete Person oder -1, ersatz = Wahl des Chefs (oder null → KI). Gibt {save, neu} zurück */
export function useVeto(G, saved, ersatz) {
  if (saved < 0 || !G.nominees.includes(saved)) return { save: -1, neu: -1 }; const c = ersatzKandidaten(G).filter(i => i !== saved); if (!c.length) return { save: -1, neu: -1 };
  const who = G.chef >= 0 ? G.chef : G.veto, neu = c.includes(ersatz) ? ersatz : aiNominate(G, who, 1, c.filter(i => i !== who).length ? c.filter(i => i !== who) : c)[0];
  G.nominees = G.nominees.map(i => (i === saved ? neu : i)); G.res[saved].immune = true; G.res[neu].nominiert++; if (saved !== G.veto) addSym(G, saved, G.veto, 30); addSym(G, neu, who, -16); addMood(G, saved, 14); addMood(G, neu, -12); return { save: saved, neu };
}

// ---------------------------------------------------------------- Raus: Publikum, Haus, Jury
export const appeal = (G, i) => { const r = G.res[i]; return r.pop * 0.85 + (r.mood - 50) * 0.08; };
const pctOf = w => { const tot = w.reduce((a, b) => a + b, 0) || 1, p = w.map(x => Math.floor((x / tot) * 100)); let rest = 100 - p.reduce((a, b) => a + b, 0); w.map((x, k) => ({ k, r: (x / tot) * 100 - p[k] })).sort((a, b) => b.r - a.r).forEach(o => { if (rest > 0) { p[o.k]++; rest--; } }); return p; };
/** Publikum: echte Stimmen (TikTok) zählen allein, sobald genug da sind; sonst entscheidet die Beliebtheit. gut=true → Stimmen FÜR jemanden */
export function publicVote(G, ids, real = null, extra = -1, gut = false) {
  const echt = real && ids.reduce((s, i) => s + (real[i] || 0), 0); let w;
  if (echt >= 3) w = ids.map(i => (real[i] || 0) + 1e-6 * (gut ? appeal(G, i) : 100 - appeal(G, i)));
  else { w = ids.map(i => { const a = appeal(G, i) + (G.rnd() - 0.5) * 14; return Math.exp((gut ? a : 100 - a) / 14); }); const t = w.reduce((a, b) => a + b, 0); w = w.map((x, k) => x + (real && real[ids[k]] ? t * 0.08 * real[ids[k]] : 0) + (extra === ids[k] ? t * 0.08 : 0)); }
  const pct = pctOf(w); let k = 0; w.forEach((v, j) => { if (v > w[k]) k = j; }); if (pct[k] < Math.max(...pct)) { const m = pct.indexOf(Math.max(...pct)); const t = pct[k]; pct[k] = pct[m]; pct[m] = t; } return { ids, pct, top: ids[k], echt: echt >= 3 ? echt : 0 };
}
/** Votum des Publikums nach Regelwerk: positiv (Italien) = Stimmen zum Bleiben, die wenigsten gehen */
export function votum(G, ids, real = null, extra = -1) { if (!rules(G).positiv) return publicVote(G, ids, real, extra); const v = publicVote(G, ids, real, extra, true), m = Math.min(...v.pct), c = ids.filter((_, k) => v.pct[k] === m); return Object.assign(v, { top: c.sort((a, b) => G.res[a].pop - G.res[b].pop)[0], positiv: true }); }
/** Spanien: Das Publikum rettet vor dem Votum einen von dreien. Gibt die gerettete Person zurück oder -1 */
export function rette(G) { if (!rules(G).liste || G.nominees.length < 3) return -1; const v = publicVote(G, G.nominees, null, -1, true).top; G.nominees = G.nominees.filter(i => i !== v); G.res[v].immune = true; addMood(G, v, 12); return v; }
export const hausWaehler = G => inHouse(G).filter(r => !G.nominees.includes(r.i) && r.i !== G.chef).map(r => r.i);
export function houseVote(G, picks = {}) { const v = {}, cnt = {}; G.nominees.forEach(i => { cnt[i] = 0; }); for (const i of hausWaehler(G)) { const j = G.nominees.includes(picks[i]) ? picks[i] : aiNominate(G, i, 1, G.nominees)[0]; v[i] = j; cnt[j]++; } let top = G.nominees.slice().sort((a, b) => cnt[b] - cnt[a]); let tie = top.length > 1 && cnt[top[0]] === cnt[top[1]]; const cand = top.filter(i => cnt[i] === cnt[top[0]]); let raus = top[0]; if (tie) raus = G.chef >= 0 && cand.includes(picks[G.chef]) ? picks[G.chef] : G.chef >= 0 ? aiNominate(G, G.chef, 1, cand)[0] : cand[0]; return { votes: v, count: cnt, top: raus, tie }; }
export function evict(G, i) {
  const r = G.res[i]; r.alive = false; r.leftWeek = G.week; G.out.push(i); G.jury.push(i); r.immune = false; G.allies = G.allies.map(g => g.filter(x => x !== i)).filter(g => g.length > 1); G.nominees = G.nominees.filter(x => x !== i); if (G.geheim === i) G.geheim = -1;
  alive(G).forEach(o => { if (o.sym[i] > 25) addMood(G, o.i, -8); else if (o.sym[i] < -25) addMood(G, o.i, 4); });
}
export function nextWeek(G) { G.week++; startWeek(G); }
const setOrder = (G, order) => { G.winner = order[0]; G.order = order; order.forEach((i, k) => { G.res[i].rank = k + 1; }); G.out.slice().reverse().forEach((i, k) => { G.res[i].rank = order.length + 1 + k; }); G.phase = 'ende'; };
/** Finale durch das Publikum: Stimmen FÜR den Liebling */
export function finalPublic(G, real, extra) { const ids = alive(G).map(r => r.i), v = publicVote(G, ids, real, extra, true); const o = ids.map((i, k) => ({ i, p: v.pct[k] })).sort((a, b) => (b.i === v.top) - (a.i === v.top) || b.p - a.p); setOrder(G, o.map(x => x.i)); return { order: G.order, pct: o.map(x => x.p), echt: v.echt }; }
/** Finale durch die Jury: Finalchef nimmt eine Person mit, die Ausgezogenen wählen. picks: {juror: finalist} */
export function finalJury(G, mit, picks = {}) {
  const chef = G.chef, al = alive(G).map(r => r.i), rest = al.filter(i => i !== chef); if (!rest.includes(mit)) mit = rest.slice().sort((a, b) => (G.res[chef].sym[b] - G.res[b].pop * 0.5) - (G.res[chef].sym[a] - G.res[a].pop * 0.5))[0]; const dritt = rest.find(i => i !== mit); if (dritt !== undefined) { G.res[dritt].alive = false; G.res[dritt].leftWeek = G.week; G.jury.push(dritt); }
  const F = [chef, mit], cnt = { [chef]: 0, [mit]: 0 }, votes = {}; for (const j of G.jury) { const p = F.includes(picks[j]) ? picks[j] : F.slice().sort((a, b) => (G.res[j].sym[b] + G.res[b].siege * 8 + G.res[b].pop * 0.3) - (G.res[j].sym[a] + G.res[a].siege * 8 + G.res[a].pop * 0.3))[0]; votes[j] = p; cnt[p]++; }
  const win = cnt[chef] === cnt[mit] ? (G.res[chef].pop >= G.res[mit].pop ? chef : mit) : cnt[chef] > cnt[mit] ? chef : mit; setOrder(G, [win, win === chef ? mit : chef, ...(dritt !== undefined ? [dritt] : [])]); return { votes, count: cnt, order: G.order, mit, dritt };
}
/** Geheimraum: Auszug ist nur gespielt, die Person kommt am nächsten Abend immun zurück */
export function toSecret(G, i) { G.geheim = i; G.nominees = []; }
export function fromSecret(G) { const i = G.geheim; if (i < 0) return -1; G.geheim = -1; G.res[i].immune = true; addPop(G, i, 6); addMood(G, i, 20); G.res[i].bau = false; return i; }
// ---------------------------------------------------------------- Brasilien: Engel, Monster, VIP-Küche
export function anjo(G, i, schutz, monster) { G.anjo = i; if (schutz >= 0 && schutz !== i) { G.res[schutz].immune = true; addSym(G, schutz, i, 26); addMood(G, schutz, 12); } if (monster >= 0) { G.monstro = monster; addSym(G, monster, i, -18); addMood(G, monster, -14); need(G, monster, 'energie', -25); addPop(G, monster, 2); } }
export function kiAnjo(G, i) { const k = inHouse(G).filter(r => r.i !== i && r.i !== G.chef), s = k.slice().sort((a, b) => G.res[i].sym[b.i] - G.res[i].sym[a.i]); return { schutz: s.length > 3 ? s[0].i : -1, monster: s.length ? s[s.length - 1].i : -1 }; }
export function vip(G) { const c = G.chef; if (c < 0) return []; const l = inHouse(G).filter(r => r.i !== c).sort((a, b) => G.res[c].sym[b.i] - G.res[c].sym[a.i]), n = Math.floor(l.length / 2); l.forEach((r, k) => { r.xepa = k >= n; if (r.xepa) addSym(G, r.i, c, -4); else addSym(G, r.i, c, 4); }); return l.slice(0, n).map(r => r.i); }
/** Afrika: Haus-Chef rettet einen Nominierten und setzt Ersatz. wer < 0 → keiner */
export function chefTausch(G, wer, ersatz = null) { const v = G.veto; G.veto = G.chef; const r = useVeto(G, wer, ersatz); G.veto = v; return r; }
export function kiTausch(G) { const c = G.chef, b = G.nominees.map(j => ({ j, s: G.res[c].sym[j] + (isAlly(G, c, j) ? 60 : 0) })).sort((x, y) => y.s - x.s)[0]; return b && b.s > 5 ? b.j : -1; }
/** Frankreich: i rät das Geheimnis von j */
export function buzzer(G, i, j, idx) { const J = G.res[j], ok = !J.ghWeg && J.gh === idx; if (ok) { J.ghWeg = true; addPop(G, i, 7); addPop(G, j, 3); addMood(G, i, 12); addMood(G, j, -16); addSym(G, j, i, -12); } else { addPop(G, i, -2); addMood(G, i, -8); } return ok; }

// ---------------------------------------------------------------- Supermarkt: einer am Tag, Budget pro Bewohner
/** Waren: p Preis in Euro · v Vorrat (Haushaltskasse) · alle Wirkung auf alle · inv geht in die Tasche des Käufers */
export const WAREN = {
  toast: { p: 0.99, v: 5 }, hafer: { p: 0.69, v: 4, alle: { mood: -1 } }, nudeln: { p: 0.79, v: 5 }, sosse: { p: 1.19, v: 4 }, ketchup: { p: 1.49, v: 1, alle: { mood: 2 } }, chips: { p: 1.59, alle: { mood: 5 } },
  grill: { p: 4.49, v: 8, alle: { hunger: 10, mood: 3 } }, wurst: { p: 1.79, v: 4, alle: { hunger: 5 } }, kaese: { p: 1.89, v: 4, alle: { hunger: 3 } }, dosen: { p: 1.39, v: 6, alle: { mood: -1 } }, kaffee: { p: 3.99, alle: { energie: 16, mood: 3 } }, haushalt: { p: 2.79, alle: { hygiene: 22 } },
  schoko: { p: 1.19, inv: 'schoko', alle: { mood: 2 } }, creme: { p: 2.19, v: 2, alle: { mood: 4 } }, eier: { p: 1.99, v: 5, alle: { hunger: 4 } }, cola: { p: 1.29, alle: { energie: 5, mood: 2 } }, obst: { p: 1.99, v: 3, alle: { energie: 8, mood: 1 } }, kartoffeln: { p: 2.29, v: 11 }
};
/** Was die Runde aus dem Einkauf kocht: das erste passende Gericht zählt */
export const GERICHTE = [
  [['grill', 'kartoffeln'], 'Grillteller mit Kartoffeln', { hunger: 18, mood: 8 }], [['nudeln', 'sosse', 'kaese'], 'Nudeln mit Soße und Käse', { hunger: 18, mood: 7 }], [['nudeln', 'sosse'], 'Nudeln mit Tomatensoße', { hunger: 14, mood: 4 }], [['eier', 'kartoffeln'], 'Bauernfrühstück', { hunger: 16, mood: 5 }], [['nudeln', 'ketchup'], 'Nudeln mit Ketchup', { hunger: 11, mood: 3 }],
  [['toast', 'creme'], 'Süße Toasts für alle', { hunger: 8, mood: 7 }], [['toast', 'eier'], 'Rührei auf Toast', { hunger: 12, mood: 4 }], [['toast', 'wurst'], 'Belegte Toasts', { hunger: 10, mood: 2 }], [['toast', 'kaese'], 'Käsetoast', { hunger: 10, mood: 3 }], [['grill'], 'Grillfleisch pur', { hunger: 10, mood: 3 }], [['kartoffeln'], 'Pellkartoffeln', { hunger: 9, mood: 0 }],
  [['nudeln'], 'Nudeln ohne alles', { hunger: 7, mood: -5 }], [['dosen'], 'Kalte Ravioli', { hunger: 7, mood: -3 }], [['toast'], 'Trockener Toast', { hunger: 5, mood: -4 }], [['hafer'], 'Haferbrei', { hunger: 5, mood: -5 }]
];
export const gericht = korb => { const g = GERICHTE.find(q => q[0].every(w => korb.includes(w))); return g ? { n: g[1], alle: g[2] } : { n: 'Nichts zu essen', alle: { mood: -8 } }; };
export function auspacken(G, korb) { const g = gericht(korb); inHouse(G).forEach(r => { for (const k in g.alle) if (k === 'mood') addMood(G, r.i, g.alle.mood); else need(G, r.i, k, g.alle[k]); }); return g; }
/** Glücksrad: Euro pro Bewohner. Die Felder stehen in dieser Reihenfolge auf dem Rad */
export const RAD = [2, 1, 3, 1.5, 2, 1, 2.5, 1.5], euro = v => Math.round(v * 100) / 100;
export function drehen(G) { const k = Math.floor(G.rnd() * RAD.length) % RAD.length; G.proKopf = RAD[k]; return k; }
export const marktBudget = G => Math.max(3, euro(inHouse(G).length * (G.proKopf || 2) + G.marktBonus));
/** Wer heute einkauft: wer am seltensten dran war, bei Gleichstand der Zufall */
export function einkaeufer(G) { const l = inHouse(G), m = Math.min(...l.map(r => r.einkauf)), k = l.filter(r => r.einkauf === m); return pick(G, k).i; }
/** Umschlag, der heute im Regal liegt: Budget, Schutz, Zwang, Rausschmiss, Wechsel oder ein Bonus */
export function umschlagLegen(G) {
  G.umschlag = null; if (G.final || G.rnd() < 0.3) return null; const n = inHouse(G).length, o = ['budget', 'budget', 'schutz', 'zwang', 'party', 'getraenke', 'grill', 'spa']; if (G.day === 0 && n >= 7 && G.week >= 2 && !G.twists.rauswurf) o.push('raus', 'raus'); if (G.zaun) o.push('wechsel', 'wechsel');
  return (G.umschlag = { ware: pick(G, Object.keys(WAREN)), art: pick(G, o) });
}
export function kaufe(G, i, ware) { const w = WAREN[ware]; G.kasse += w.v || 0; if (w.alle) inHouse(G).forEach(r => { for (const k in w.alle) if (k === 'mood') addMood(G, r.i, w.alle.mood); else need(G, r.i, k, w.alle[k]); }); if (w.inv) { const r = G.res[i]; r.inv = r.inv || {}; r.inv[w.inv] = (r.inv[w.inv] || 0) + 1; } }
/** Umschlag einlösen. ziel: gewählte Person oder -1 */
export function umschlag(G, i, art, ziel = -1) {
  const r = G.res[i]; if (art === 'budget') G.marktBonus += 6; if (['party', 'getraenke', 'grill', 'spa'].includes(art)) G.bonus.push(art + (G.zaun ? ':' + (r.bau ? 1 : 0) : ''));
  if (art === 'schutz') { if (G.nominees.length) r.schutz = true; else r.immune = true; }
  if (art === 'zwang' && ziel >= 0) { if (G.nominees.length) { if (!G.res[ziel].immune && !G.nominees.includes(ziel)) { G.nominees.push(ziel); G.res[ziel].nominiert++; } } else G.zwang = ziel; addSym(G, ziel, i, -24); }
  if (art === 'raus') { G.twists.rauswurf = 1; if (ziel >= 0) { evict(G, ziel); addPop(G, i, -5); inHouse(G).forEach(o => addSym(G, o.i, i, -5)); } else { addPop(G, i, 7); addMood(G, i, 6); G.marktBonus = Math.max(-4, G.marktBonus - 4); } }
  if (art === 'wechsel' && ziel >= 0) { const a = r.bau; r.bau = G.res[ziel].bau; G.res[ziel].bau = a; addMood(G, i, r.bau ? -8 : 8); addMood(G, ziel, G.res[ziel].bau ? -12 : 12); addSym(G, ziel, i, G.res[ziel].bau ? -14 : 14); }
}
export const umschlagZiele = (G, i, art) => inHouse(G).filter(r => r.i !== i && (art === 'wechsel' ? r.bau !== G.res[i].bau : art === 'raus' ? r.human < 0 && !r.immune : !r.immune && !(art === 'zwang' && G.nominees.includes(r.i)))).map(r => r.i);
export const kiZiel = (G, i, art) => { const k = umschlagZiele(G, i, art); if (!k.length) return -1; if (art === 'wechsel') return G.res[i].bau ? aiNominate(G, i, 1, k)[0] : k.slice().sort((a, b) => G.res[i].sym[b] - G.res[i].sym[a])[0]; if (art === 'raus' && !(has(G.res[i], 'intrigant') || has(G.res[i], 'ehrgeizig'))) return -1; return aiNominate(G, i, 1, k)[0]; };
/** Einkauf eines Computer-Bewohners: gibt Einkaufsliste und Umschlag zurück */
export function kiEinkauf(G, i) {
  const r = G.res[i]; let b = marktBudget(G); const l = [], knapp = G.kasse < inHouse(G).length * 4; G.marktBonus = 0; r.einkauf++;
  const w = knapp ? ['nudeln', 'sosse', 'kartoffeln', 'toast', 'eier', 'nudeln', 'dosen', 'kaese', 'toast', 'obst'] : ['nudeln', 'sosse', ...[['grill', 'kartoffeln'], ['toast', 'creme'], ['eier', 'kartoffeln'], ['toast', 'kaese'], ['dosen', 'hafer']][Math.floor(G.rnd() * 5) % 5], ...[['kaffee', 'haushalt', 'schoko'], ['haushalt', 'chips', 'cola'], ['obst', 'ketchup', 'kaffee'], ['wurst', 'schoko', 'haushalt']][Math.floor(G.rnd() * 4) % 4], 'toast', 'obst'];
  for (const k of w) if (WAREN[k].p <= b && l.length < 9) { b = euro(b - WAREN[k].p); l.push(k); kaufe(G, i, k); } const u = G.umschlag && l.includes(G.umschlag.ware) ? G.umschlag.art : ''; return { liste: l, rest: b, umschlag: u };
}

// ---------------------------------------------------------------- Hausregeln
/** Verstoß melden: die Strafen steigern sich. Computer-Bewohner fliegen nie allein dadurch raus */
export function verstoss(G, i) {
  const r = G.res[i]; r.verw++; addPop(G, i, -1.5); addMood(G, i, -4); let s = 'verwarnung';
  if (r.verw === 2) { s = 'budget'; G.marktBonus -= 4; inHouse(G).forEach(o => addSym(G, o.i, i, -4)); }
  else if (r.verw === 3 && r.luxus && !r.luxusWeg) { s = 'luxus'; r.luxusWeg = true; addMood(G, i, -10); }
  else if (r.verw === 3 || r.verw === 4 || (r.verw > 4 && r.human < 0)) { s = G.straf.includes(i) || G.nominees.includes(i) || G.final ? 'verwarnung' : 'nominierung'; if (s === 'nominierung') { if (G.nominees.length) { G.nominees.push(i); r.nominiert++; } else G.straf.push(i); } if (r.human < 0) r.verw = 2; }
  else if (r.verw > 4) { s = 'raus'; r.disq = true; }
  return s;
}
/** Bonus genießen: Partyabend, Getränke, Grillabend, Spa oder zurück zum Luxusgegenstand */
export function bonusWirkung(G, x) { const [id, b] = x.split(':'), al = inHouse(G).filter(r => b == null || !G.zaun || r.bau === (b === '1')); if (id === 'party') al.forEach(r => { addMood(G, r.i, 14); need(G, r.i, 'energie', -8); }); if (id === 'getraenke') al.forEach(r => { addMood(G, r.i, 10); if (G.rnd() < 0.25) { const o = pick(G, al); if (o !== r) addSym(G, o.i, r.i, G.rnd() < 0.5 ? 8 : -8); } }); if (id === 'grill') al.forEach(r => { need(G, r.i, 'hunger', 40); addMood(G, r.i, 8); al.forEach(o => { if (o !== r) addSym(G, o.i, r.i, 1); }); }); if (id === 'spa') al.forEach(r => { need(G, r.i, 'hygiene', 40); need(G, r.i, 'energie', 20); addMood(G, r.i, 8); }); if (id === 'luxus') al.forEach(r => { r.luxusWeg = false; addMood(G, r.i, r.luxus ? 8 : 3); }); }

/** Vollständige KI-Staffel (Tests und Schnelldurchlauf) */
export function playSeason(G) {
  let guard = 0; while (G.phase !== 'ende' && guard++ < 60) playWeek(G); return G;
}
export function playWeek(G) {
  const f = rules(G), markt = () => { umschlagLegen(G); drehen(G); const i = einkaeufer(G), e = kiEinkauf(G, i); auspacken(G, e.liste); if (e.umschlag) { const z = ['zwang', 'raus', 'wechsel'].includes(e.umschlag) ? kiZiel(G, i, e.umschlag) : -1; umschlag(G, i, e.umschlag, z); } for (const b of G.bonus.splice(0)) bonusWirkung(G, b); if (G.rnd() < 0.12) verstoss(G, pick(G, inHouse(G)).i); }, sh = a => a.slice().sort(() => G.rnd() - 0.5), tag = () => { markt(); inHouse(G).forEach(r => { for (let k = 0; k < 3; k++) { const p = aiAction(G, r.i); doAction(G, r.i, p.a, PAIR[p.a] ? p.t : -1); } }); leaks(G); endDay(G); };
  const rang = ids => ids.map(i => ({ i, s: fitness(G.res[i]) * (0.6 + G.rnd()) })).sort((a, b) => b.s - a.s).map(x => x.i);
  if (G.final) { tag(); if (f.jury) { arenaResult(G, rang(alive(G).map(r => r.i)), 'final'); finalJury(G); } else finalPublic(G); return; }
  tag(); if (alive(G).length <= 3) return nextWeek(G); { const R = rang(inHouse(G).map(r => r.i)); arenaResult(G, R, 'preis'); if (f.vip) vip(G); if (f.preis !== 'bereich') wechsel(G, wechselPlan(G, 'belohnung', { win: R[0] })); if (f.anjo && R[1] != null) { const a = kiAnjo(G, R[1]); anjo(G, R[1], a.schutz, a.monster); } } if (G.geheim >= 0) fromSecret(G); nominate(G); if (f.tausch) chefTausch(G, kiTausch(G)); if (G.twist === 'offen') openNom(G); wechsel(G, wechselPlan(G, 'nominierung')); tag();
  if (f.veto) { arenaResult(G, rang(vetoField(G)), 'veto'); useVeto(G, aiVeto(G)); } else aufgabe(G, G.rnd()); tag();
  rette(G); const n = G.twist === 'doppel' && G.nominees.length > 1 && alive(G).length > 4 ? 2 : 1; for (let k = 0; k < n; k++) { if (!G.nominees.length) break; const x = f.raus === 'haus' && hausWaehler(G).length ? houseVote(G).top : votum(G, G.nominees).top; if (k === 0 && G.twist === 'geheim') { toSecret(G, x); break; } evict(G, x); if (alive(G).length <= 3) break; if (n > 1 && G.nominees.length < 2) G.nominees.push(...sh(inHouse(G).filter(r => !r.immune && !G.nominees.includes(r.i)).map(r => r.i)).slice(0, 1)); } if (alive(G).length > ZUSAMMEN) wechsel(G, wechselPlan(G, 'voting')); nextWeek(G);
}
// Anzeige
export const heart = v => (v >= 35 ? 4 : v >= 12 ? 3 : v > -12 ? 2 : v > -35 ? 1 : 0);   // 0 💔 … 4 😍
export const stars = p => Math.max(1, Math.min(5, Math.round(p / 20)));
