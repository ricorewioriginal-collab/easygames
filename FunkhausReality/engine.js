/* Funkhaus Reality – Spielregeln (rein, ohne Oberfläche): Bewohner, Beziehungen, sechs Show-Formate, Nominierung, Veto, Votum,
   Jury, Haushaltskasse. Der ganze Zustand G ist als JSON speicherbar, der Zufall hat einen Startwert → nachspielbar und testbar. */
export const TRAIT_LIST = ['ehrgeizig', 'herzlich', 'intrigant', 'lustig', 'ruhig', 'chaot', 'ehrlich', 'eitel'];
export const ACTIONS = ['talk', 'cook', 'alliance', 'tease', 'secret', 'rumor', 'show', 'relax'];
export const PAIR = { talk: 1, cook: 1, alliance: 1, tease: 1, secret: 1, rumor: 1, show: 0, relax: 0 };
/* Formate. preis: was die Arena am ersten Tag bringt (immun | chef | bereich) · nom: wer nominiert (alle | chef | brasil)
   veto: Rettungs-Challenge · raus: wer entscheidet (publikum | haus) · jury: Finale durch die Ausgezogenen · auftrag: Geheimaufträge */
export const FORMATS = {
  mix: { n: 'Funkhaus-Mix', land: 'Alle Welten', icon: '🌍', d: 'Jede Woche ein anderes Regelwerk, dazu Wendungen wie Geheimraum, rotes Telefon und offene Nominierung.' },
  klassik: { n: 'Klassik', land: 'Deutschland', icon: '🇩🇪', d: 'Alle nominieren geheim im Sprechzimmer, das Publikum wirft raus. Wer die Arena gewinnt, ist immun.', preis: 'immun', nom: 'alle', veto: false, raus: 'publikum' },
  promi: { n: 'Zwei Bereiche', land: 'Deutschland · Promi-Stil', icon: '🔥', d: 'Luxus-Loft gegen Baustelle: Das Duell entscheidet, wer wo lebt. Der Zaun bleibt zu.', preis: 'bereich', nom: 'alle', veto: false, raus: 'publikum', bereiche: true },
  strategie: { n: 'Strategie', land: 'USA & Kanada', icon: '🇺🇸', d: 'Der Haus-Chef nominiert zwei, das Veto kann alles drehen, die Bewohner wählen selbst raus. Am Ende richtet die Jury.', preis: 'chef', nom: 'chef', veto: true, raus: 'haus', jury: true },
  brasil: { n: 'Brasil', land: 'Brasilien', icon: '🇧🇷', d: 'Der Haus-Chef schickt einen auf den heißen Stuhl, das Haus den zweiten, das rote Telefon mischt mit. Das Publikum entscheidet.', preis: 'chef', nom: 'brasil', veto: true, raus: 'publikum', telefon: true },
  uk: { n: 'Geheimauftrag', land: 'Großbritannien', icon: '🇬🇧', d: 'Jeden Tag ein geheimer Auftrag der Regie. Wer auffliegt, zahlt. Nominiert wird geheim, das Publikum wirft raus.', preis: 'immun', nom: 'alle', veto: false, raus: 'publikum', auftrag: true }
};
export const DAYS = 3;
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
  startWeek(G); return G;
}
export const save = G => JSON.stringify(G);
export function load(txt) { const G = typeof txt === 'string' ? JSON.parse(txt) : txt; if (!G || G.v !== 2 || !Array.isArray(G.res)) return null; hidden(G, 'rnd', rngFrom(G)); return G; }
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
const MIXORDER = ['klassik', 'promi', 'strategie', 'uk', 'brasil'];
/** Regelwerk dieser Woche festlegen (beim Mix wechselt es) und Wochenwerte zurücksetzen */
export function startWeek(G) {
  const k = G.format === 'mix' ? MIXORDER[(G.week - 1 + (G.seed % 5)) % 5] : G.format; G.wf = k; G.day = 0; G.nominees = []; G.veto = -1; G.lastChef = G.chef; G.chef = -1; G.twist = '';
  alive(G).forEach(r => { r.immune = false; r.buzz = 0; });
  const f = FORMATS[k], left = alive(G).length; G.final = left <= 3;
  if (!f.bereiche || G.final) alive(G).forEach(r => { r.bau = false; }); G.zaun = !!f.bereiche && !G.final;
  if (G.zaun) { const al = alive(G).slice().sort(() => G.rnd() - 0.5); al.forEach((r, i) => { r.bau = i >= Math.ceil(al.length / 2); }); }
  if (!G.final) {
    const opt = []; if (left >= 5 && !G.twists.geheim && f.raus === 'publikum' && (G.format === 'mix' || G.format === 'uk')) opt.push('geheim'); if (left >= 7 && !G.twists.doppel) opt.push('doppel'); if (f.nom === 'alle' && !G.twists.offen) opt.push('offen');
    if (f.telefon || (G.format === 'mix' && !G.twists.telefon)) opt.push('telefon');
    if (G.week > 1 && opt.length && (G.format === 'mix' || G.rnd() < 0.5 || f.telefon)) { G.twist = f.telefon ? 'telefon' : pick(G, opt); G.twists[G.twist] = 1; } else if (f.telefon) G.twist = 'telefon';
  }
  return f;
}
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
    case 'talk': { const ok = rnd() < chance(G, a, t, 0.7, has(A, 'herzlich') || has(A, 'lustig') ? 0.08 : 0); ev.ok = ok; if (ok) { addSym(G, t, a, 6 + Math.floor(rnd() * 4) + (has(A, 'herzlich') ? 2 : 0)); addSym(G, a, t, 3); addMood(G, a, 2); addMood(G, t, 2); } else addSym(G, t, a, -4); break; }
    case 'cook': { const ok = rnd() < chance(G, a, t, 0.72, has(A, 'chaot') ? -0.15 : 0.05); ev.ok = ok; if (ok) { addSym(G, a, t, 5); addSym(G, t, a, 5); addMood(G, a, 6); addMood(G, t, 6); addPop(G, a, 1.5); } else { addMood(G, a, -5); addMood(G, t, -5); addSym(G, t, a, -2); } break; }
    case 'alliance': {
      const need = T.sym[a] >= 8 && !isAlly(G, a, t), ok = need && rnd() < chance(G, a, t, 0.55, has(A, 'ehrlich') ? 0.1 : 0) + 0.1; ev.ok = ok;
      if (ok) { const gA = allyOf(G, a), gT = allyOf(G, t); if (gT >= 0 && gA < 0 && G.allies[gT].length < 4) G.allies[gT].push(a); else if (gA >= 0 && gT < 0 && G.allies[gA].length < 4) G.allies[gA].push(t); else if (gA < 0 && gT < 0) G.allies.push([a, t]); else ev.ok = false; }
      if (ev.ok) { const g = G.allies[allyOf(G, a)]; for (const x of g) for (const y of g) if (x !== y) addSym(G, x, y, 6); ev.hl = true; } else addSym(G, t, a, -3);
      break; }
    case 'tease': { const ok = rnd() < chance(G, a, t, 0.65, has(A, 'lustig') || has(A, 'chaot') ? 0.1 : -0.05) ; ev.ok = ok; if (ok) { addSym(G, t, a, -10); addSym(G, a, t, -3); addMood(G, t, -6); addPop(G, a, has(A, 'lustig') || has(A, 'chaot') ? 1 : -2); ev.hl = true; } else { addSym(G, t, a, -4); addPop(G, a, -4); } break; }
    case 'secret': { const ok = T.sym[a] >= 5 && rnd() < chance(G, a, t, 0.75, has(A, 'ehrlich') ? 0.08 : 0); ev.ok = ok; if (ok) { addSym(G, t, a, 12); addSym(G, a, t, 12); if ((has(T, 'intrigant') || has(T, 'chaot')) && rnd() < 0.4) G.secrets.push({ from: a, by: t }); ev.hl = true; } else addSym(G, t, a, -2); break; }
    case 'rumor': { const fail = 0.32 + (has(A, 'ehrlich') ? 0.18 : 0) - (has(A, 'intrigant') ? 0.14 : 0), ok = rnd() >= fail; ev.ok = ok; ev.hl = true;
      if (ok) { addPop(G, t, -(5 + Math.floor(rnd() * 3))); const w = alive(G).filter(r => r.i !== a && r.i !== t); for (let k = 0; k < 3 && w.length; k++) { const o = w.splice(Math.floor(rnd() * w.length), 1)[0]; addSym(G, o.i, t, -5); } addSym(G, t, a, -3); }
      else { for (const o of alive(G)) if (o.i !== a) addSym(G, o.i, a, -8); addPop(G, a, -6); addSym(G, t, a, -12); }
      break; }
    case 'show': { const ok = rnd() < clamp(0.74 + (has(A, 'lustig') || has(A, 'eitel') ? 0.1 : 0) - (has(A, 'ruhig') ? 0.1 : 0) + (A.mood - 50) * 0.002, 0.2, 0.92); ev.ok = ok; if (ok) addPop(G, a, 4 + (has(A, 'lustig') || has(A, 'eitel') ? 1 : 0)); else addPop(G, a, -3); ev.hl = true; break; }
    case 'relax': { const ok = !(has(A, 'chaot') && rnd() < 0.3); ev.ok = ok; addMood(G, a, ok ? 10 : -3); break; }
  }
  return ev;
}


/** Ausgeplauderte Geheimnisse: gibt [{from, by}] zurück und verteilt den Schaden */
export function leaks(G) { const l = []; for (const sc of G.secrets.splice(0)) { if (!G.res[sc.by].alive || !G.res[sc.from].alive) continue; for (const o of alive(G)) if (o.i !== sc.from && o.i !== sc.by) addSym(G, o.i, sc.from, -5); addPop(G, sc.from, -3); l.push(sc); } return l; }
/** Tagesende: Bedürfnisse, Einkauf, Stimmung und Beliebtheit pendeln sich ein */
export function endDay(G) {
  const al = alive(G); const cost = al.length * 3; const satt = G.kasse >= cost; G.kasse = Math.max(0, G.kasse - cost);
  for (const r of al) {
    r.hunger = clamp(r.hunger - (satt ? 8 : 26) - (r.bau ? 10 : 0), 0, 100); r.energie = clamp(r.energie + (r.bau ? 22 : 45), 0, 100); r.hygiene = clamp(r.hygiene - 24, 0, 100);
    if (r.human < 0) { r.hunger = Math.max(r.hunger, satt ? 55 : 25); r.hygiene = Math.max(r.hygiene, 45); }
    r.mood += (55 - r.mood) * 0.12 - (r.hunger < 30 ? 6 : 0) - (r.bau ? 4 : 0); r.mood = clamp(r.mood, 0, 100);
    r.pop += (50 - r.pop) * 0.03 + (has(r, 'lustig') ? 0.3 : 0) + (has(r, 'herzlich') ? 0.3 : 0) + (has(r, 'ehrlich') ? 0.2 : 0) + (has(r, 'ehrgeizig') ? 0.25 : 0) + (has(r, 'ruhig') ? 0.1 : 0) - (has(r, 'intrigant') ? 0.1 : 0) - (has(r, 'eitel') ? 0.1 : 0) + (r.bau ? 0.8 : 0); r.pop = clamp(r.pop, 4, 96);
  }
  G.day++; return { satt, cost };
}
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
export function aufgabe(G, wert) { const geld = Math.round(20 + wert * 80); G.kasse += geld; alive(G).forEach(r => addMood(G, r.i, (wert - 0.45) * 16)); return geld; }

// ---------------------------------------------------------------- Nominierung
export const nomCandidates = (G, i) => inHouse(G).filter(r => r.i !== i && !r.immune).map(r => r.i);
export function rate(G, i, j) { const me = G.res[i], o = G.res[j]; let s = -me.sym[j] * 0.9 + (G.rnd() - 0.5) * 22; if (isAlly(G, i, j)) s -= 60; if (has(me, 'intrigant')) s += o.pop * 0.25; if (has(me, 'ehrgeizig')) s += o.pop * 0.12 + o.siege * 6; if (has(me, 'herzlich')) s -= 6; if (has(me, 'ehrlich')) s -= me.sym[j] * 0.2; return s; }
export const aiNominate = (G, i, n = 2, from) => (from || nomCandidates(G, i)).map(j => ({ j, s: rate(G, i, j) })).sort((a, b) => b.s - a.s).slice(0, n).map(x => x.j);
/** Wer muss wie viele Namen nennen? → [{i, n}] in der Reihenfolge des Sprechzimmers */
export function nomPlan(G) { const f = rules(G), al = inHouse(G); if (f.nom === 'chef') return [{ i: G.chef, n: 2 }]; if (f.nom === 'brasil') return [{ i: G.chef, n: 1 }, ...al.filter(r => r.i !== G.chef).map(r => ({ i: r.i, n: 1 }))]; return al.map(r => ({ i: r.i, n: 2 })); }
/** picks: { [bewohner]: [erste, zweite] }; Fehlendes ergänzt die KI */
export function nominate(G, picks = {}) {
  const f = rules(G), pts = {}, votes = {}; let nom = [];
  for (const p of nomPlan(G)) { const c = nomCandidates(G, p.i), k = Math.min(p.n, c.length); let v = (picks[p.i] || []).filter((x, q, a) => c.includes(x) && a.indexOf(x) === q).slice(0, k); if (v.length < k) v = [...v, ...aiNominate(G, p.i, c.length).filter(x => !v.includes(x))].slice(0, k); votes[p.i] = v; if (p.i === G.chef && f.nom !== 'alle') nom.push(...v); else v.forEach((j, q) => { pts[j] = (pts[j] || 0) + (q === 0 ? 2 : 1); }); }
  const tie = {}; Object.keys(pts).forEach(j => { tie[j] = G.rnd(); }); const list = Object.keys(pts).map(Number).filter(j => !nom.includes(j)).sort((a, b) => pts[b] - pts[a] || tie[a] - tie[b]);
  if (f.nom === 'alle') { nom = list.slice(0, 2); if (list[2] !== undefined && pts[list[2]] === pts[list[1]]) nom.push(list[2]); } else if (f.nom === 'brasil') nom.push(...list.slice(0, 1));
  if (G.telefon != null && G.telefon >= 0 && G.res[G.telefon].alive && !G.res[G.telefon].immune && !nom.includes(G.telefon)) nom.push(G.telefon); G.telefon = -1;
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
/** Vollständige KI-Staffel (Tests und Schnelldurchlauf) */
export function playSeason(G) {
  let guard = 0; while (G.phase !== 'ende' && guard++ < 60) playWeek(G); return G;
}
export function playWeek(G) {
  const f = rules(G), sh = a => a.slice().sort(() => G.rnd() - 0.5), tag = () => { inHouse(G).forEach(r => { for (let k = 0; k < 3; k++) { const p = aiAction(G, r.i); doAction(G, r.i, p.a, PAIR[p.a] ? p.t : -1); } }); leaks(G); endDay(G); };
  const rang = ids => ids.map(i => ({ i, s: fitness(G.res[i]) * (0.6 + G.rnd()) })).sort((a, b) => b.s - a.s).map(x => x.i);
  if (G.final) { tag(); if (f.jury) { arenaResult(G, rang(alive(G).map(r => r.i)), 'final'); finalJury(G); } else finalPublic(G); return; }
  arenaResult(G, rang(inHouse(G).map(r => r.i)), 'preis'); tag(); if (G.geheim >= 0) fromSecret(G); nominate(G); if (G.twist === 'offen') openNom(G); tag();
  if (f.veto) { arenaResult(G, rang(vetoField(G)), 'veto'); useVeto(G, aiVeto(G)); } else aufgabe(G, G.rnd()); tag();
  const n = G.twist === 'doppel' && G.nominees.length > 1 && alive(G).length > 4 ? 2 : 1; for (let k = 0; k < n; k++) { if (!G.nominees.length) break; const x = f.raus === 'haus' && hausWaehler(G).length ? houseVote(G).top : publicVote(G, G.nominees).top; if (k === 0 && G.twist === 'geheim') { toSecret(G, x); break; } evict(G, x); if (alive(G).length <= 3) break; if (n > 1 && G.nominees.length < 2) G.nominees.push(...sh(inHouse(G).filter(r => !r.immune && !G.nominees.includes(r.i)).map(r => r.i)).slice(0, 1)); } nextWeek(G);
}
// Anzeige
export const heart = v => (v >= 35 ? 4 : v >= 12 ? 3 : v > -12 ? 2 : v > -35 ? 1 : 0);   // 0 💔 … 4 😍
export const stars = p => Math.max(1, Math.min(5, Math.round(p / 20)));
