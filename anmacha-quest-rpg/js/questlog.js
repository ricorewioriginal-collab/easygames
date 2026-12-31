/* Aetherion – Zielanzeige oben links: Hauptziel, nächster Schritt und wechselnde Zwischenmissionen */
import { ENEMIES } from './data.js'; import { SCHATZ, PUNKT, WC } from './weltdaten.js'; import { AUFTRAG } from './orte2.js'; import { ORT, INNEN } from './orte.js'; import { PRUEF, DUNG, RAUM } from './raeume.js'; import { ziel, phase } from './story.js'; import { tipps } from './insel.js'; import { SCHREIN, fortschritt, naechstes } from './fortschritt.js'; import * as D from './data.js'; import * as L from './logic.js';
const HOF = { l: 'bei Königin Adelind in Lindmark', f: 'in Hohenfrost', g: 'bei der Emira in Aschgrund' }, TIEFER = { nh_stein: 'unterton', nh_ende: 'kehrseite' }, EXTRA = { laterne: 'b_lampe', koralle: 'b_riff', wrack: 'b_kapitaen' };
const tot = (f, b) => !!f[b.startsWith('b_') ? b : 'b_' + b], zahl = (n, e, m) => n === 1 ? `noch ein${e}` : `noch ${n} ${m}`;
const endboss = d => Object.values(RAUM).filter(r => r.d === d && r.boss).map(r => r.boss).pop();
const truhen = (S, id) => Object.keys(RAUM[id].truhe || {}).filter(t => !S.flags[`t_${id}_${t}`]).length;
/* Hauptziel: Kennung und Text */
export const haupt = S => { if (S.tiefe) return ['tiefe', `Tiefe der Echos · Ebene ${S.tiefe.e}`]; const z = ziel(S.flags); return z ? [z[0], z[1]] : S.flags.ende ? ['frei', naechstes(S)] : ['', '']; };
/* Was ist genau hier als Nächstes zu tun? */
export function schritt(S, X) {
  if (S.tiefe || !X) return ''; const f = S.flags;
  if (X.kind === 'raum') { const id = X.id, R = RAUM[id], d = R.d; if (DUNG[d].schrein) return X.fertig ? '' : 'Löse das Rätsel des Schreins.'; if (R.boss && !X.bossTot()) return `Besiege den Boss: ${(ENEMIES[R.boss] || ENEMIES['b_' + R.boss])?.n || '?'}.`;
    const zu = Object.keys(R.zu || {}).filter(k => X.L?.door[k] && !X.L.door[k].open && !f[`d_${id}_${k}`]), art = a => zu.some(k => R.zu[k] === a), kiste = truhen(S, id) > 0;
    if ((art('K') || R.kiste === 'K' && kiste) && X.mon.length) return `Besiege alle Gegner hier: ${zahl(X.mon.length, 'er', 'übrig')}.`;
    if ((art('R') || R.kiste === 'R' && kiste) && !X.gelöst()) return 'Löse das Rätsel in diesem Raum.';
    if (art('S')) return S.keys?.[d] > 0 ? 'Du hast einen Schlüssel. Öffne die verschlossene Tür.' : 'Finde den Schlüssel für die verschlossene Tür.';
    if (art('G')) return S.big?.[d] ? 'Du hast den großen Schlüssel. Öffne das große Tor.' : 'Finde den großen Schlüssel für das Tor.';
    const b = endboss(d); return b && !tot(f, b) ? 'Such den Weg tiefer hinein.' : 'Hier ist der Boss besiegt. Du kannst weiterziehen.'; }
  const z = ziel(f), p = z && PUNKT[z[2]]; if (!p) return ''; const lv = DUNG[TIEFER[z[0]] || z[2]]?.lv, ich = Math.round(L.schnitt(S)); if (lv && ich < lv - 1) return `Empfohlen ab Stufe ${lv}, ihr seid Stufe ${ich}. Kämpft unterwegs noch etwas.`;
  const o = X.kind === 'ort' ? X.id : X.kind === 'innen' ? INNEN[X.id]?.ort : null; return o && o !== z[2] && ORT[o] ? `Verlass ${ORT[o].n} und reise nach: ${p.n}.` : ''; }
/* Zwischenmissionen: das Nahe zuerst, dann der Rest. ui liefert den Stand der Aufträge. */
export function neben(S, X, ui) {
  if (S.tiefe || !X || !S.flags.prolog) return []; const f = S.flags, nah = [], fern = [], ph = phase(f);
  if (X.kind === 'raum' && !DUNG[RAUM[X.id].d].schrein) { const d = RAUM[X.id].d, pr = PRUEF.find(k => RAUM[k].d === d); if (pr && !f['r_' + pr]) nah.push(X.id === pr ? 'Prüfkammer: Löse das Extra-Rätsel.' : 'In dieser Höhle wartet eine Prüfkammer.'); const n = Object.keys(RAUM).filter(k => RAUM[k].d === d && !RAUM[k].geheim).reduce((s, k) => s + truhen(S, k), 0); if (n) nah.push(`Truhen in dieser Höhle: ${zahl(n, 'e', 'offen')}.`); }
  const welt = X.kind === 'welt', x = X.p?.x / WC, y = X.p?.z / WC; if (welt) { const see = X.aufSee() ? X.getaucht ? 2 : 1 : 0, q = !(X.flug && !see) && SCHATZ.find((q, i) => !f['sz_' + i] && (q.see || 0) === see && Math.hypot(q.x - x, q.y - y) < 12); if (q) nah.push('Ganz in der Nähe funkelt ein Glanzschatz.'); }
  const da = AUFTRAG.filter(a => f['q_' + a.id] && f['q_' + a.id] < 3); for (const a of da) { const w = a.hof ? HOF[a.hof] : 'am Brett in Lindmark'; if (a.typ === 'duell' && f['q_' + a.id] !== 2) fern.push(`${a.n}: Tritt zum Duell an, ${w}.`); else if (ui.qFertig(a)) fern.push(`${a.n}: erledigt! Hol den Lohn ${w}.`); else if (a.typ === 'brief') { const o = ORT[a.ort] || ORT[INNEN[a.ort]?.ort]; fern.push(`${a.n}: Bring ihn nach ${o?.n || 'dort'}.`); } else fern.push(`${a.n}: ${ui.qStand(a)}`); }
  if (f.lind1) for (const h of [undefined, 'l', 'f', 'g']) { const n = AUFTRAG.filter(a => a.hof === h && ph >= a.ab && !f['q_' + a.id]).length; if (n) fern.push(`${n === 1 ? 'Ein neuer Auftrag' : n + ' neue Aufträge'} ${h ? HOF[h] : 'am Schwarzen Brett in Lindmark'}.`); }
  if (Object.values(S.geister || {}).some(g => g.lv >= (D.EVO[g.form || 1] || 999)) && S.items.sfrucht > 0) fern.push('Ein Kapselgeist kann sich entwickeln. Schau im Menü unter Geister nach.');
  const sch = Object.keys(SCHREIN).filter(g => !S.geister?.[g] && (!PUNKT[SCHREIN[g][0]].flag || f[PUNKT[SCHREIN[g][0]].flag])).map(g => { const p = PUNKT[SCHREIN[g][0]]; return { p, t: `Kapselgeist: ${p.n}, ${SCHREIN[g][1]}.`, d: welt ? Math.hypot(p.x - x, p.y - y) : 99 }; }).sort((a, b) => a.d - b.d)[0]; if (sch) (sch.d < 18 ? nah : fern).push(sch.t);
  for (const d in EXTRA) if (f[PUNKT[d].flag] && !tot(f, EXTRA[d])) fern.push(`Freiwillig: ${PUNKT[d].n}, ab Stufe ${DUNG[d].lv}.`);
  const it = tipps(S); (X.id === 'neuklang' ? nah : fern).push(...it.slice(0, 3)); if (f.ende) for (const q of fortschritt(S)) if (q.hat < q.max && !['story', 'geister', 'auftrag', 'erfolge', 'insel'].includes(q.id)) fern.push(`${q.n}: ${q.hat} von ${q.max}`);
  return [...nah, ...fern]; }
/* Anzeige: Zwischenmissionen wechseln alle 9 Sekunden, Fortschritt bei einem Auftrag erscheint sofort */
export class Questlog {
  constructor(e) { this.e = e; this.t = 0; this.i = 0; this.w = 9; this.alt = ''; this.key = null; this.L = []; }
  neu(G, dt = 0) { const S = G.S, X = G.X; if (!S || !X) return; const [k, t] = haupt(S), s = schritt(S, X), N = neben(S, X, G.ui), st = AUFTRAG.filter(a => S.flags['q_' + a.id] && S.flags['q_' + a.id] < 3).map(a => a.n + ': ' + G.ui.qStand(a));
    if (this.S === S) { const w = st.find(q => !this.st.includes(q) && this.st.some(o => o.split(': ')[0] === q.split(': ')[0])), j = w ? N.findIndex(q => q.startsWith(w.split(': ')[0])) : -1; if (j >= 0) { this.i = j; this.w = 9; } } else { this.S = S; this.key = null; this.i = 0; this.w = 9; } this.st = st;
    if ((this.w -= dt) <= 0) { this.w = 9; this.i++; } if (this.i >= N.length) this.i = 0; if (X.id !== this.ort) { this.ort = X.id; this.i = 0; this.w = 9; } const n = N[this.i] || '', html = t || n ? `${t ? `<b>${t}</b>` : ''}${s ? `<span>${s}</span>` : ''}${n ? `<small>${n}</small>` : ''}` : '';
    if (html === this.alt) return; this.alt = html; this.e.innerHTML = html; if (this.key !== null && k !== this.key) { this.e.classList.remove('neu'); void this.e.offsetWidth; this.e.classList.add('neu'); } this.key = k; const lv = document.getElementById('lvls'); if (lv) lv.style.top = html ? `${this.e.offsetTop + this.e.offsetHeight + 8}px` : ''; }
  lauf(G, dt) { if ((this.t += dt) < 0.5) return; this.neu(G, this.t); this.t = 0; }
}
