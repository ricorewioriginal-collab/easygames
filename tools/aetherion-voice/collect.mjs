// AETHERION – sammelt alle festen Sätze aus Szenen, Lagerfeuer, Bewohnern, Briefen, Tafeln und Spaß-Ereignissen
// mit ihrem Sprecher. Ausgabe: anmacha-quest-rpg/assets/vo/lines.json  (danach: python3 tools/aetherion-voice/gen-edge.py)
// Schlüssel = FNV-1a über den Text (UTF-16, Basis 36), identisch zu key() in js/stimme.js.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'anmacha-quest-rpg'), J = f => path.join(ROOT, 'js', f), src = f => fs.readFileSync(J(f), 'utf8');
const { SZENE, RAST, parse } = await import(J('story.js')), { LEUTE, AUFTRAG } = await import(J('orte2.js')), { CAST } = await import(J('cast.js')), { RAUM } = await import(J('raeume.js'));
const EXTRA = Function('return ' + /const EXTRA = (\{[^}]*\})/.exec(src('explore.js'))[1])();
const out = new Map(); let leer = 0;
// art: Stimmengruppe (held:<id>, erz, mann, frau, alt_m, alt_f, kind_m, kind_f, boss, tier)
const add = (text, wer, art) => { if (typeof text !== 'string' || !text.trim() || /\$\{/.test(text) || /^[.…\s]+$/.test(text)) { leer++; return; } if (!out.has(text)) out.set(text, { t: text, n: wer || '', a: art || 'erz' }); };
const W = /(frau|in|mutter|oma|tante|königin|lady|dame|magd|schwester|witwe|nonne)$/i, WN = /\b(Frau|Mutter|Oma|Tante|Königin|Lady|Dame|Wirtin|Gehilfin|Hüterin|Torhüterin|Emira|Schwester|Witwe|Gerlinde|Nele|Pim|Tilda|Oda|Sefa|Isra|Mira|Lyra|Enna|Zahra|Adelind|Seraphine|Ida|Greta|Mila|Lotte|Hanna|Rosa|Wilma|Marta)\b/;
const artVon = (art, name) => { const n = name || ''; if (art === 'altfrau') return 'alt_f'; if (art === 'altmann' || art === 'gelehrt' || art === 'kanzler') return 'alt_m'; if (art === 'maedchen') return 'kind_f'; if (art === 'kind') return /\b(Junge|Bub|Knabe)\b/.test(n) || !WN.test(n) && !W.test(n.split(' ').pop()) ? 'kind_m' : 'kind_f'; if (['frau', 'dame', 'magd', 'koenigin', 'emira'].includes(art)) return 'frau'; if (art === 'x') return 'tier'; if (WN.test(n) || W.test(n.split(' ')[0])) return 'frau'; return 'mann'; };
const EXART = { altfrau: 'alt_f', frau: 'frau', altmann: 'alt_m', maedchen: 'kind_f', mann: 'mann' };
const sprecher = w => { if (!w) return ['', 'erz']; const k = w.replace(/^!/, ''); if (CAST[k] && !/^[@+]/.test(k)) return [CAST[k].name, 'held:' + k]; if (CAST[k]) return [CAST[k].name, /^\+|kryos|archivar|stille/.test(k) ? 'boss' : CAST[k].look?.body === 'w' ? 'frau' : 'mann']; const e = EXTRA[k.replace(/^@/, '')]; if (e) return [e[2], EXART[e[0]] || 'mann']; return [k.replace(/^[@+]/, ''), 'mann']; };
// 1) Szenen und Lagerfeuer
for (const [id, t] of Object.entries(SZENE)) for (const z of parse(t)) { if (z.t != null) { const [n, a] = sprecher(z.wer); add(z.t, n, a); } else if (z.b === 'tafel') add(z.a, '', 'erz'); }
for (const r of RAST) for (const z of parse(r[2])) if (z.t != null) { const [n, a] = sprecher(z.wer); add(z.t, n, a); }
// 2) Bewohner, Geschenke, Briefantworten
const npc = {};
for (const [ort, L] of Object.entries(LEUTE)) for (const [id, , , art, , name, txt, x2 = {}] of L) { const a = artVon(art, name); npc[ort + '/' + id] = [name, a]; for (const t of Object.values(txt || {})) add(t, name, a); if (x2.gibt) add(x2.gibt[2], name, a); if (x2.sagt) add(x2.sagt, name, 'tier'); }
for (const q of AUFTRAG) if (q.ant) { const [n, a] = npc[q.ort + '/' + q.an] || ['', 'mann']; add(q.ant, n, a); }
const INS = await import(J('insel.js')); for (const t of INS.FLUTWORT) add(t, 'Baumeister Ottokar', 'mann');
for (const w of Object.values(INS.LEUTCHEN)) for (const t of [w.bitte, w.ja]) add(t, w.n, artVon(Object.values(LEUTE).flat().find(l => l[5] === w.n)?.[3], w.n));
// 3) Tafeln in Rätselräumen und Bücher
for (const r of Object.values(RAUM)) { if (r.tipp) add(r.tipp, 'Tafel', 'erz'); if (r.buch?.[2]) add(r.buch[2], '', 'erz'); }
const ex = src('explore.js');
for (const m of ex.matchAll(/T\.push\('((?:[^'\\]|\\.)*)'\)/g)) add(m[1], 'Tafel', 'erz');
for (const z of ['Das Pult verrät sie.', 'Hör genau hin.']) add('Klangsteine: Schlage die Steine mit Aktion in der richtigen Reihenfolge an. ' + z, 'Tafel', 'erz');
// 4) feste Sätze in talk()/sag()/ein1() quer durch den Code
const drache = Object.entries(npc).find(([k]) => LEUTE[k.split('/')[0]].some(e => e[0] === k.split('/')[1] && e[7]?.drache))?.[1] || ['', 'frau'];
for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'))) {
  const s = src(f);
  for (const m of s.matchAll(/(?:\.talk|\bsagt?)\(\s*(?:X,\s*)?(?:'([^']*)'|(n\.name)|[\w.]+)\s*,\s*(?:'((?:[^'\\]|\\.)*)'|`([^`$]*)`)/g)) { const name = m[2] ? drache[0] : m[1]; if (m[1] === undefined && !m[2]) continue; const t = (m[3] ?? m[4]).replace(/\\'/g, "'").replace(/\\n/g, '\n'); add(t, name, m[2] ? drache[1] : name === '' ? 'erz' : name === 'Knopf' ? 'tier' : name === 'Tafel' ? 'erz' : artVon('', name)); }
  for (const m of s.matchAll(/\bein1\('((?:[^'\\]|\\.)*)'\)/g)) add(m[1], '', 'erz');
}
const lines = [...out.values()], dir = path.join(ROOT, 'assets', 'vo'); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'lines.json'), JSON.stringify({ lines }, null, 0));
const st = {}; for (const l of lines) st[l.a] = (st[l.a] || 0) + 1;
console.log(lines.length, 'Sätze,', lines.reduce((s, l) => s + l.t.length, 0), 'Zeichen, übersprungen', leer); console.log(st);
