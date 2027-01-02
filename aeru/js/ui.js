/* AERU – Oberfläche: Anzeige (Edelsteine, Drachen, Eier, Funkel), Hinweise, Dialoge, Titelkarten, Menüs (Titel, Pause, Einstellungen, Reiseführer).
   Menüs werden mit denselben Aktionen bedient wie das Spiel: hoch/runter/links/rechts, OK, Zurück – Tastatur, Controller, Fernbedienung, Touch, Maus. */
import { cfg, saveCfg } from './save.js';
const $ = s => document.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
export const ICON = { gem: '<svg viewBox="0 0 24 24"><path d="M6 3h12l4 6-10 12L2 9z" fill="currentColor"/><path d="M2 9h20M8 3l4 18 4-18M6 3l2 6 4-6 4 6 2-6" stroke="rgba(0,0,0,.25)" stroke-width="1" fill="none"/></svg>', drache: '<svg viewBox="0 0 24 24"><path d="M4 18c2-6 6-9 11-9 2 0 4-2 4-5 2 2 3 5 1 8 2 1 3 3 2 6-3-2-6-2-9 0-3 2-6 1-9 0z" fill="currentColor"/><circle cx="17" cy="9" r="1" fill="#0004"/></svg>', ei: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="13" rx="7" ry="9" fill="currentColor"/><circle cx="9" cy="11" r="1.6" fill="#0003"/><circle cx="14" cy="16" r="2" fill="#0003"/><circle cx="14" cy="8" r="1.2" fill="#0003"/></svg>' };
// Porträts der Sprecher: Name im Gespräch → Bild
const PT = [[/^Nadim/, 'nadim'], [/^Aeru/, 'aeru'], [/^Mira\b/, 'mira'], [/^Borka\b/, 'borka'], [/^Sirrah/, 'sirrah'], [/^Levin/, 'levin'], [/^Roxa/, 'roxa'], [/^Malik/, 'malik'], [/^Yumi/, 'yumi'], [/^Dario/, 'dario'], [/^Fenja/, 'fenja'], [/^Elarion|^Das Fest$/, 'elarion'], [/^Balduin/, 'balduin'], [/^Amara/, 'amara'], [/^Rakan|^Ein Schatten mit rotem/, 'rakan'], [/^Finn(,|$)/, 'finn'], [/^Flammenherz/, 'ur_glut'], [/^Frostklaue/, 'ur_eis'], [/^Waldgeist/, 'ur_wald'], [/^Schattenwyrm/, 'ur_nacht']];
export const portraet = n => PT.find(q => q[0].test(n || ''))?.[1];
export class UI {
  constructor(G) { this.G = G; this.hudT = 0; this.toasts = []; this.menu = null; this.dlg = null; this.$ = $;
    this.hud = $('#hud'); this.gemB = $('#hGem b'); this.gemS = $('#hGem small'); this.drB = $('#hDr b'); this.drS = $('#hDr small'); this.egB = $('#hEi b'); this.egS = $('#hEi small'); this.fk = $('#hFunkel'); this.toastE = $('#toast'); this.cardE = $('#card'); this.dlgE = $('#dlg'); this.menuE = $('#menu'); this.prompt = $('#prompt'); this.timer = $('#flight'); this.bossE = $('#bossbar');
    $('#bPause').onclick = () => G.pause(); $('#bAtlas').onclick = () => G.karte.oeffnen(); $('#bFig').onclick = () => G.wechsel(); this.dlgE.onclick = () => this.next();
  }
  // ---------- Anzeige
  stats(o, show) { this.gemB.textContent = o.g; this.gemS.textContent = '/' + o.gt; this.drB.textContent = o.d; this.drS.textContent = '/' + o.dt; this.egB.textContent = o.e; this.egS.textContent = '/' + o.et; $('#hEi').hidden = !o.et; $('#hDr').hidden = !o.dt; if (show) this.peek(show); }
  peek(what) { this.hud.classList.add('zeigen'); this.hudT = 4; if (what) { const e = { gem: '#hGem', drache: '#hDr', ei: '#hEi' }[what]; if (e) { const q = $(e); q.classList.remove('pop'); void q.offsetWidth; q.classList.add('pop'); } } }
  health(n) { this.fk.dataset.n = n; this.fk.title = ['Funkel ist fort – noch ein Treffer und Aeru ist erschöpft', 'Funkel leuchtet grün – zwei Treffer', 'Funkel leuchtet blau – drei Treffer', 'Funkel leuchtet golden – volle Kraft'][n] || ''; }
  tick(dt, paused) { if (this.hudT > 0 && !paused) { this.hudT -= dt; if (this.hudT <= 0) this.hud.classList.remove('zeigen'); } if (paused) this.hud.classList.add('zeigen'); }
  kraft(h) { const e = $('#kraft'), v = h.flying || (h.on && h.kraft >= h.kraftMax); e.classList.toggle('an', !v && h.st !== 'ground' || (!v && h.kraft < h.kraftMax)); const n = Math.round(h.kraftMax); if (e.childElementCount !== n) e.innerHTML = '<i></i>'.repeat(n); [...e.children].forEach((c, i) => c.style.setProperty('--v', Math.min(1, Math.max(0, h.kraft - i)).toFixed(2))); }
  toast(t, ms = 3400) { const e = this.toastE; e.textContent = t; e.classList.add('an'); clearTimeout(this.tt); this.tt = setTimeout(() => e.classList.remove('an'), ms); }
  // Karte mit Bild darüber (Truhe, Edelstein …)
  bild(n) { const i = new Image(); i.src = `assets/ui/${n}.webp`; i.alt = ''; i.className = 'kb'; this.cardE.prepend(i); }
  card(title, sub, ms = 3200) { const e = this.cardE; e.innerHTML = `<small>${sub || ''}</small><strong>${title}</strong>`; e.classList.remove('an'); void e.offsetWidth; e.classList.add('an'); clearTimeout(this.ct); this.ct = setTimeout(() => e.classList.remove('an'), ms); }
  promptOn(html) { if (!html) { this.prompt.hidden = true; return; } this.prompt.innerHTML = html; this.prompt.hidden = false; }
  // ---------- Dialog (Name, Text, weiter mit Sprung/OK/Tippen)
  say(lines, done) { this.dlg = { lines: lines.slice(), done }; this.dlgE.hidden = false; document.documentElement.classList.add('im-dialog'); this.show(); }
  show() { const d = this.dlg, [who, txt, col] = d.lines[0]; const bild = portraet(who); this.dlgE.classList.toggle('mitbild', !!bild); this.dlgE.innerHTML = `${bild ? `<img class="pt" src="assets/ui/${bild}.webp" alt="">` : ''}<div class="who" style="--c:${col || '#ffd060'}">${who}</div><p></p><i class="weiter">▶</i>`; const p = this.dlgE.querySelector('p'); d.full = txt; d.n = 0; d.typing = true; clearInterval(this.ti); const sp = 1; this.ti = setInterval(() => { d.n += 2 * sp; p.textContent = txt.slice(0, d.n); if (d.n >= txt.length) { clearInterval(this.ti); d.typing = false; } }, 16); this.G.speak?.(txt, who); }
  next() { const d = this.dlg; if (!d) return; if (d.typing) { clearInterval(this.ti); d.typing = false; this.dlgE.querySelector('p').textContent = d.full; return; } d.lines.shift(); this.G.sfx('klick'); if (d.lines.length) this.show(); else { this.dlg = null; this.dlgE.hidden = true; document.documentElement.classList.remove('im-dialog'); this.G.hush?.(); d.done?.(); } }
  // ---------- Menüs
  open(o) { // o = { title, sub, items: [{ t, s, go, val, set, dis }], back, cls }
    this.menu = o; o.i = o.i ?? Math.max(0, o.items.findIndex(x => !x.dis)); const M = this.menuE; M.className = 'menu ' + (o.cls || ''); M.hidden = false; M.innerHTML = ''; const box = el('div', 'mbox'); if (o.logo) box.appendChild(el('div', 'logo', o.logo)); if (o.title) box.appendChild(el('h2', '', o.title)); if (o.sub) box.appendChild(el('p', 'sub', o.sub)); if (o.html) box.appendChild(el('div', 'mhtml', o.html));
    const list = el('div', 'mlist'); o.items.forEach((it, i) => { const b = el('button', 'mi' + (it.dis ? ' dis' : '') + (it.cls ? ' ' + it.cls : ''), `<span>${it.t}</span>${it.val != null ? `<b>${typeof it.val === 'function' ? it.val() : it.val}</b>` : ''}${it.s ? `<small>${it.s}</small>` : ''}`); b.type = 'button'; b.onpointerenter = e => { if (e.pointerType === 'mouse') this.sel(i); }; b.onclick = () => { this.sel(i); this.ok(); }; list.appendChild(b); it.e = b; }); box.appendChild(list); if (o.foot) box.appendChild(el('p', 'foot', o.foot)); M.appendChild(box); this.G.kons?.rahmen(M, box); this.sel(o.i, true); document.documentElement.classList.add('im-menu');
  }
  close() { this.G.kons?.zu(); this.menu = null; this.menuE.hidden = true; this.menuE.innerHTML = ''; document.documentElement.classList.remove('im-menu'); }
  sel(i, quiet) { const o = this.menu; if (!o) return; const n = o.items.length; let k = i; if (o.items[k]?.dis) return; o.i = (k + n) % n; o.items.forEach((it, j) => it.e.classList.toggle('an', j === o.i)); if (!quiet) this.G.sfx('wahl'); o.onsel?.(o.i); o.items[o.i].e.scrollIntoView?.({ block: 'nearest' }); }
  move(d) { const o = this.menu, n = o.items.length; let k = o.i; for (let q = 0; q < n; q++) { k = (k + d + n) % n; if (!o.items[k].dis) break; } this.sel(k); }
  ok() { const it = this.menu?.items[this.menu.i]; if (!it || it.dis) return; this.G.sfx('klick'); if (it.set) { it.set(1); this.refresh(); } else it.go?.(); }
  side(d) { const it = this.menu?.items[this.menu.i]; if (it?.set) { it.set(d); this.refresh(); this.G.sfx('wahl'); } }
  refresh() { const o = this.menu; if (!o) return; o.items.forEach(it => { if (it.val != null) it.e.querySelector('b').innerHTML = typeof it.val === 'function' ? it.val() : it.val; }); }
  // Eingabe in Menüs/Dialogen; true = verbraucht
  key(a) { if (this.dlg) { if (a === 'ok' || a === 'fire' || a === 'back') { this.next(); return true; } return true; } const o = this.menu; if (!o) return false; const K = this.G.kons; if (K?.an) { if (a === 'wechsel' || a === 'tab' || (a === 'left' && !o.items[o.i]?.set)) { K.schritt(-1); return true; } if (a === 'rolle' || a === 'reden' && this.G.inp.keys.KeyE || a === 'atlas' || (a === 'right' && !o.items[o.i]?.set)) { K.schritt(1); return true; } } if (a === 'up') this.move(-1); else if (a === 'down') this.move(1); else if (a === 'left') this.side(-1); else if (a === 'right') this.side(1); else if (a === 'ok') this.ok(); else if (a === 'back' || a === 'pause') { if (o.back) { this.G.sfx('klick'); o.back(); } } return true; }
  settings(back) { const G = this.G, pct = v => Math.round(v * 100) + ' %', sl = (k, st = 0.1) => d => { cfg[k] = Math.round(Math.min(1, Math.max(0, cfg[k] + st * d)) * 10) / 10; saveCfg(); G.snd.vol(); }, tg = k => () => { cfg[k] = !cfg[k]; saveCfg(); G.cfgChanged?.(k); }, QN = { auto: 'Automatisch', low: 'Sparsam', mid: 'Ausgewogen', high: 'Hoch', ultra: 'Ultra' }, qs = Object.keys(QN);
    this.open({ title: 'Einstellungen', cls: 'einst', back, items: [
      { t: 'Musik', val: () => pct(cfg.music), set: sl('music') }, { t: 'Effekte', val: () => pct(cfg.sfx), set: sl('sfx') },
      { t: 'Grafik', val: () => QN[cfg.q] + (cfg.q === 'auto' ? ` (${QN[G.qName()]})` : ''), set: d => { cfg.q = qs[(qs.indexOf(cfg.q) + (d > 0 ? 1 : qs.length - 1)) % qs.length]; saveCfg(); G.qNeu(); } },
      { t: 'Kamera-Tempo', val: () => pct(cfg.camS), set: d => { cfg.camS = Math.round(Math.min(2, Math.max(0.3, cfg.camS + d * 0.1)) * 10) / 10; saveCfg(); } },
      { t: 'Kamera umkehren (hoch/runter)', val: () => cfg.inv ? 'An' : 'Aus', set: tg('inv') }, { t: 'Kamerawackeln', val: () => cfg.shake ? 'An' : 'Aus', set: tg('shake') }, { t: 'Vibration', val: () => cfg.rumble ? 'An' : 'Aus', set: tg('rumble') }, { t: 'Sprachausgabe', val: () => cfg.voice ? 'An' : 'Aus', set: tg('voice') }, { t: 'Maus fängt Zeiger (PC)', val: () => cfg.mouse ? 'An' : 'Aus', set: tg('mouse') },
      { t: 'Steuerung ansehen', go: () => this.controls(() => this.settings(back)) }, { t: 'Zurück', go: back }] });
  }
  controls(back) { const html = `<table class="ctl"><tr><th></th><th>Tastatur/Maus</th><th>Controller</th><th>Touch</th></tr>
    <tr><td>Laufen</td><td>WASD / Pfeile</td><td>linker Stick</td><td>linke Hälfte ziehen</td></tr>
    <tr><td>Springen · halten = höher</td><td>Leertaste</td><td>A / ✕</td><td>Sprung</td></tr>
    <tr><td>Gleiten (in der Luft)</td><td>Leertaste</td><td>A / ✕</td><td>Sprung</td></tr>
    <tr><td>Schweben (ohne Flugkraft)</td><td>Leertaste</td><td>A / ✕</td><td>Sprung</td></tr>
    <tr><td>Feueratem · Nadim: Sternenstift</td><td>J, F oder Linksklick</td><td>B / ◯</td><td>🔥 · ✨</td></tr>
    <tr><td>Ansturm (halten) · Nadim: Sprint</td><td>Umschalt, K oder Rechtsklick</td><td>X / ▢</td><td>Ansturm</td></tr>
    <tr><td>Flügelschlag (im Gleiten, kostet Flugkraft)</td><td>Leertaste</td><td>A / ✕</td><td>Sprung</td></tr>
    <tr><td>Drachenflug (im Gleiten halten, kostet Flugkraft)</td><td>Leertaste</td><td>A / ✕</td><td>Steigen</td></tr>
    <tr><td>Fassrolle (im Flug)</td><td>X</td><td>RB / R1</td><td>Rolle</td></tr>
    <tr><td>Sturzflug (im Gleiten halten)</td><td>Umschalt / K</td><td>X / ▢</td><td>Ansturm</td></tr>
    <tr><td>Ausweichrolle</td><td>X</td><td>RB / R1</td><td>⟲</td></tr>
    <tr><td>Kopfstoß (in der Luft)</td><td>Umschalt / K</td><td>X / ▢</td><td>Ansturm</td></tr>
    <tr><td>Kommandomenü (Verwandlung, Zauber, Items, Tasche)</td><td>T</td><td>rechter Stick drücken</td><td>☰</td></tr>
    <tr><td>Gewählter Zauber</td><td>G</td><td>linker Stick drücken</td><td>❄️</td></tr>
    <tr><td>Ansprechen, Laden, Starten</td><td>E oder Enter</td><td>Y / △</td><td>💬 antippen</td></tr>
    <tr><td>Kamera</td><td>Maus, Q / E</td><td>rechter Stick, LT / RT</td><td>rechte Hälfte wischen</td></tr>
    <tr><td>Aeru / Nadim wechseln</td><td>C</td><td>LB / L1</td><td>✏️ 🐲</td></tr>
    <tr><td>Funkel zeigt Edelsteine</td><td>R</td><td>Y / △</td><td>✦</td></tr>
    <tr><td>Klettern</td><td>gegen Ranken laufen</td><td>gegen Ranken laufen</td><td>gegen Ranken laufen</td></tr>
    <tr><td>Karte und Quests · Pause</td><td>Tab · Esc</td><td>Select · Start</td><td>🗺 · ⏸</td></tr></table>`; this.open({ title: 'Steuerung', html, cls: 'breit', back, items: [{ t: 'Zurück', go: back }] }); }
}
