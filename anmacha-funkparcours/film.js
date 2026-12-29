/* Titanparcours – Filmszenen im Studio: Eröffnung, Läufer-Vorstellung, Zieleinlauf, Sturz in Zeitlupe, Moderation am Pult, Siegerehrung.
   Jede Szene ist eine Liste von Einstellungen { d: Sekunden, cam(k) → {p,l,fov}, on? }; Tippen, Enter, Leertaste oder Pad-A überspringt. */
import { makeAthlete } from './athlet.js';
import { T, PAL, Batch, drop, LedWall, FONT } from './kit.js';
import { TXT } from './assets/vo/vo.js';
import { charInfo, STATS } from './chars.js';
const esc = s => String(s == null ? '' : s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), eio = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, eo = k => 1 - Math.pow(1 - k, 3);
const move = (p0, p1, l0, l1, f0 = 40, f1 = f0, e = eio) => k => ({ p: mix(p0, p1, e(k)), l: mix(l0, l1, e(k)), fov: f0 + (f1 - f0) * e(k) });
export function makeFilm(arena, root, { fast = () => 1 } = {}) {
  const el = document.createElement('div'); el.id = 'film'; el.hidden = true; el.innerHTML = '<i class="bar t"></i><i class="bar b"></i><div class="ft"></div><div class="fs"></div><button class="fk" tabindex="-1">Überspringen ▸</button>'; root.appendChild(el); const ft = el.querySelector('.ft'), fs = el.querySelector('.fs');
  let cur = null; const skip = () => { if (cur && cur.t > 0.35) cur.skip = true; };
  el.addEventListener('pointerdown', e => { e.preventDefault(); skip(); }); addEventListener('keydown', e => { if (cur && !e.repeat && /^(Space|Enter|NumpadEnter|Escape|KeyE)$/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); skip(); } }, true);
  const pads = () => { for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.buttons[0] && g.buttons[0].pressed) return true; return false; };
  /** shots nacheinander zeigen → Promise(true = übersprungen) */
  function play(shots, { bars = true, cls = '', on: A = arena } = {}) {
    if (window.__fpNoFilm) return Promise.resolve(false); stop(); return new Promise(res => {
      let i = -1, t = 0, ph = pads(); const me = cur = { t: 0, skip: false }; el.hidden = false; el.className = (bars ? 'bars ' : '') + cls; ft.innerHTML = fs.innerHTML = '';
      const end = sk => { if (cur !== me) return; const s = shots[i]; if (s && s.off) s.off(); cur = null; A.film = null; A.timeScale = 1; arena.post.fade = 0; el.hidden = true; res(sk); };
      me.end = end; const next = () => { if (i >= 0 && shots[i].off) shots[i].off(); i++; t = 0; if (i >= shots.length) return end(false); if (shots[i].on) shots[i].on(); };
      A.film = dt => { dt *= fast(); if (cur !== me) return null; if (i < 0) next(); const p = pads(); if (p && !ph) skip(); ph = p; me.t += dt; t += dt; let s = shots[i]; if (me.skip || !s) { end(true); return null; } if (t >= s.d) { next(); s = shots[i]; if (!s || cur !== me) return null; } const k = Math.min(1, t / s.d); if (s.tick) s.tick(k, dt, t); A.timeScale = s.slow || 1; arena.post.fade = s.fin && t < 0.25 ? 1 - t / 0.25 : s.fout && t > s.d - 0.25 ? 1 - (s.d - t) / 0.25 : 0; return s.cam(k, t); };
    });
  }
  function stop() { if (cur) cur.end(true); }
  const title = (a, b, c) => { ft.innerHTML = `<div class="big3"><small>${esc(a)}</small><b>${esc(b)}</b>${c ? `<span>${esc(c)}</span>` : ''}</div>`; };
  const lower = (who, k, col, no) => { const c = charInfo(k); ft.innerHTML = `<div class="low" style="--pc:${col}"><em>${no}</em><div><b>${esc(who)}</b><small>${esc(c.role)}${c.from ? ' · ' + esc(c.from) : ''}</small><q>${esc(c.motto)}</q></div><div class="lst">${STATS.map((n, i) => `<span>${n}<i style="--v:${c.st[i] / 5}"></i></span>`).join('')}</div></div>`; };
  // ---------------------------------------------------------------- Kulissen: Moderationspult und Siegerpodest (weit vor dem Start)
  let desk = null, pod = null;
  async function buildDesk() {
    if (desk) return desk; const g = new T.Group(), b = new Batch(arena.M), X = 0; b.box(9, 0.3, 6, [X, -0.15, 0], 0x1a1e2a, 'plate'); b.box(9.02, 0.05, 6.02, [X, 0.0, 0], 0x11141d, 'chrome'); for (let i = 0; i < 9; i++) { const a = -1.05 + i * 0.2625; b.box(0.62, 1.0, 0.16, [Math.sin(a) * 2.3, 0.5, 2.7 - Math.cos(a) * 1.0 + 0.1], i % 2 ? 0x1c2233 : 0x232b40, 'vinyl', 0.05, [0, -a * 0.5, 0]); b.box(0.6, 0.05, 0.05, [Math.sin(a) * 2.32, 0.18, 2.82 - Math.cos(a) * 1.0 + 0.1], i % 2 ? PAL.pad : PAL.cyan, 'glow', 0, [0, -a * 0.5, 0]); b.box(0.7, 0.07, 0.75, [Math.sin(a) * 2.2, 1.03, 2.45 - Math.cos(a) * 1.0 + 0.1], 0x0b0d14, 'chrome', 0.03, [0, -a * 0.5, 0]); }
    for (const x of [-0.95, 0.95]) { b.box(0.44, 0.02, 0.3, [x, 1.08, 1.55], 0xf4f7ff, 'vinyl'); b.cyl(0.012, 0.012, 0.3, [x + 0.3, 1.2, 1.6], 0x222734, 'steel', [0.5, 0, 0], 8); b.sph(0.035, [x + 0.3, 1.34, 1.52], 0x15171d, 'mat'); b.cyl(0.04, 0.035, 0.1, [x - 0.36, 1.11, 1.6], PAL.pad, 'vinyl'); } for (const x of [-4.2, 4.2]) b.truss([x, 0, -1.6], [x, 4.6, -1.6], 0.45, 0.6, 0x2a3040); b.truss([-4.2, 4.6, -1.6], [4.2, 4.6, -1.6], 0.45, 0.6, 0x2a3040); b.build(g);
    const w = new LedWall(9.4, 4.1, 9.4); w.mesh.position.set(0, 2.5, -2.1); g.add(w.mesh); w.text([['TITAN', '#ffffff', 0.62], ['STUDIO', '#ffc93a', 0.3]]); g.position.set(-70, 0.4, 0); arena.s.add(g);
    const [A, B] = await Promise.all([makeAthlete({ full: 'rico', head: 'rico' }), makeAthlete({ head: 'yukoo', top: '#e8eaf2', bottom: '#20242e', trim: '#ff6a1a', name: 'Yukoo', no: '2' })]); A.root.position.set(-0.95, 0.02, 0.75); A.root.rotation.y = 0.22; B.root.position.set(0.95, 0.02, 0.75); B.root.rotation.y = -0.22; g.add(A.root, B.root); return (desk = { g, w, A, B });
  }
  async function buildPod(n) {
    if (pod) { pod.a.forEach(a => a.dispose()); drop(pod.g); pod = null; } const g = new T.Group(), b = new Batch(arena.M); b.cyl(4.4, 4.6, 0.3, [0, -0.15, 0], 0x1c2130, 'plate', null, 48); b.tor(4.5, 0.03, [0, 0.0, 0], PAL.pad, 'glow', [Math.PI / 2, 0, 0]); [[0, 1.0, PAL.gold], [-1.35, 0.66, 0xcfd8e6], [1.35, 0.4, 0xd08a4e]].forEach(([x, h, c], i) => { b.box(1.28, h, 1.3, [x, h / 2, 0], 0x232a3c, 'vinyl', 0.05); b.box(1.32, 0.07, 1.34, [x, h, 0], c, 'chrome', 0.03); b.box(1.2, 0.04, 0.04, [x, 0.12, 0.66], c, 'glow'); void i; }); b.build(g);
    for (const [x, h, t] of [[0, 1, '1'], [-1.35, 0.66, '2'], [1.35, 0.4, '3']]) { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); q.font = `italic 800 120px ${FONT}`; q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, 62, 70); const m = new T.Mesh(new T.PlaneGeometry(Math.min(0.5, h * 0.8), Math.min(0.5, h * 0.8)), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, toneMapped: false })); m.userData.mat = true; m.position.set(x, h * 0.5, 0.67); g.add(m); }
    g.position.set(-45, 0.4, 0); arena.s.add(g); return (pod = { g, a: [] });
  }
  return {
    play, stop, title, move, get on() { return !!cur; },
    /** Eröffnung der Show: Kranfahrt über Publikum, Flug über das Wasser, Blick auf Steilwand und Buzzer */
    opening(course, sfx) { const L = course.length, H = course.o[course.o.length - 1].y || 5; return play([
      { d: 3.0, fin: 1, on() { title('Live aus dem Titanstudio', 'TITANPARCOURS', course.name); arena.cheer(1); arena.fire(4, true); sfx.jubel(0.8); arena.led.text([['HERZLICH WILLKOMMEN', '#ffffff', 0.34]]); }, cam: move([10, 9.5, 14], [22, 6.2, 10], [18, 5, -14], [24, 3, -4], 46, 40) },
      { d: 3.1, on() { ft.innerHTML = ''; sfx.wusch(0.5); }, cam: move([4, 0.9, 5.6], [L * 0.45, 1.3, 4.6], [12, 1.6, 0], [L * 0.45 + 9, 1.8, 0], 58, 50, k => k) },
      { d: 2.8, fout: 1, on() { title('Ziel', 'DER BUZZER', 'Drei Versuche an der Steilwand'); arena.fire(L, true); }, cam: move([L - 12, 1.4, 8.5], [L + 3.5, H + 2.6, 6.5], [L - 4, 3.2, 0], [L, H + 1.1, -0.5], 48, 36) }]); },
    /** Läufer vor dem Start: Kamera umkreist die Figur, Steckbrief */
    intro(name, k, col, no, y) { return play([{ d: 3.4, on() { arena.idle = 'wave'; arena.posing = 0.35; lower(name, k, col, no); arena.led.text([[name.toUpperCase(), '#ffffff', 0.42]]); arena.cheer(0.8); }, off() { arena.idle = null; arena.posing = 0; }, tick(kk) { if (kk > 0.55) arena.idle = null; }, cam(kk) { const a = 0.75 - eio(kk) * 0.8, r = 3.3 - kk * 0.9; return { p: [2 + Math.sin(a) * r, y + 1.35 - kk * 0.12, Math.cos(a) * r], l: [1.72 - kk * 0.0, y + 1.12, 0], fov: 37 }; } }], { bars: true }); },
    /** Buzzer gedrückt: Zeitlupe, dann Umkreisen */
    finish(x, y, txt, best) { return play([{ d: 1.5, slow: 0.35, on() { ft.innerHTML = ''; }, cam: move([x - 1.2, y + 1.7, 3.3], [x - 0.4, y + 1.45, 2.7], [x + 0.35, y + 1.05, -0.3], [x + 0.4, y + 1.1, -0.3], 38, 32) }, { d: 2.6, on() { title(best ? 'Neue Bestzeit' : 'Im Ziel', txt); }, cam(k) { const a = -0.7 + eio(k) * 1.5, r = 3.9; return { p: [x + Math.sin(a) * r, y + 1.0 + k * 0.9, Math.cos(a) * r], l: [x, y + 1.05, 0], fov: 40 }; } }]); },
    /** Sturz: niedrige Kamera am Wasser */
    fall(x) { return play([{ d: 1.9, slow: 0.55, on() { ft.innerHTML = ''; }, cam: move([x + 2.2, 0.75, 4.6], [x + 1.5, 1.3, 3.8], [x, 0.7, 0], [x, 0.0, 0], 46, 40) }], { bars: false }); },
    /** Moderation am Pult mit RicoReWi und Yukoo. say(key, opt) → [Dauer, Index] wie bei der Ansage */
    async host({ final, say }) {
      if (window.__fpNoFilm || window.__fpNoHost) return; const d = await buildDesk(), X = d.g.position.x, Y = d.g.position.y; d.g.visible = true; const line = (who, key) => { const [sec, idx] = say(key, { priority: true }) || [0, 0]; const t = TXT[key] && (Array.isArray(TXT[key]) ? TXT[key][idx || 0] : TXT[key]) || ''; fs.innerHTML = t ? `<b>${who}</b>${esc(t)}` : ''; return Math.max(2.6, (sec || 0) + 0.5); };
      const upd = (kk, dt) => { d.w.u.t.value = arena.time; d.A.update(dt); d.B.update(dt); }; const a = { d: 3, fin: 1, on() { d.A.play('talk'); d.B.play('idle'); a.d = line('RicoReWi', final ? 'host_final' : 'host_fin'); ft.innerHTML = '<div class="duo"><b>RicoReWi<small>Moderator</small></b><b>Yukoo<small>Kommentar</small></b></div>'; }, tick: upd, cam: move([X - 0.3, Y + 1.9, 6.6], [X - 0.75, Y + 1.65, 4.4], [X, Y + 1.25, 0], [X - 0.55, Y + 1.36, 0.6], 40, 34) }, b = { d: 3, fout: 1, on() { d.A.play('idle'); d.B.play('talk'); b.d = line('Yukoo', final ? 'yuk_final' : 'yuk_fin'); ft.innerHTML = ''; }, tick: upd, cam: move([X + 0.5, Y + 1.7, 4.3], [X + 0.9, Y + 1.62, 3.9], [X + 0.75, Y + 1.38, 0.6], [X + 0.85, Y + 1.4, 0.6], 34, 32) };
      await play([a, b], { cls: 'hostf' }); d.g.visible = false;
    },
    /** Siegerehrung. list: [{ look, name }] in Reihenfolge der Plätze */
    async podium(list, sfx) {
      if (window.__fpNoFilm) return; const p = await buildPod(), g = p.g, at = [[0, 1.0], [-1.35, 0.66], [1.35, 0.4]]; p.a = (await Promise.all(list.slice(0, 3).map((o, i) => o.look ? makeAthlete(Object.assign({}, o.look, { name: o.name })).then(a => { a.root.position.set(at[i][0], at[i][1] + 0.03, 0); a.root.rotation.y = -at[i][0] * 0.15; a.play(['dance', 'cheer', 'clap'][i]); a.act[a.cur.k].time = i * 1.3; g.add(a.root); return a; }) : null))).filter(Boolean); const X = g.position.x, Y = g.position.y; arena.led.text([['SIEGER: ' + list[0].name.toUpperCase(), '#ffc93a', 0.34]]);
      const upd = (k, dt) => { p.a.forEach(a => a.update(dt)); if (Math.random() < dt * 1.4) arena.confetti(X + (Math.random() - 0.5) * 4, 2); }; await play([{ d: 2.6, fin: 1, on() { title('Champion', list[0].name); sfx.jubel(0.9); arena.confetti(X, 2.5); }, tick: upd, cam: move([X - 1.6, Y + 1.7, 5.4], [X + 0.5, Y + 2.2, 4.2], [X, Y + 1.6, 0], [X, Y + 1.95, 0], 40, 34) }, { d: 4.2, on() { ft.innerHTML = ''; }, tick: upd, cam(k) { const a = -0.6 + k * 1.2; return { p: [X + Math.sin(a) * 6.4, Y + 1.5 + k * 1.2, Math.cos(a) * 6.4], l: [X, Y + 1.35, 0], fov: 42 }; } }]);
    },
    clear() { if (pod) { pod.a.forEach(a => a.dispose()); drop(pod.g); pod = null; } }
  };
}
