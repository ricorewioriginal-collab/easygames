/* Titanparcours – Spielablauf: Einzelläufe nacheinander (Show mit 3 Parcours oder Training), Zeiten werden verglichen. */
import { Sim, COURSES, DT, PH, fmtTime, rank, pointsFor, standings, makeCourse } from './engine.js';
import { SFX, Audio_, Music } from './audio.js';
import { initPair, JOIN, loadScript } from './pair.js';
import { CHARS, charLook, validChar, charName, charGame, charGroups, charInfo, STATS } from './chars.js';
import { createUI, ICON } from './menu.js';
import { stick, hold } from './stick.js';
import { makeCommentator } from './commentary.js';
import { makeNet, RAUM } from './netz.js';
import { makeInputs } from './eingabe.js';
import { SPIELE } from './burg.js';
import { makeTips } from './tips.js';
import { griff } from './griff.js';
const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const THREE_URL = '../vendor/three-r128.min.js';   // lokal: lädt schnell und läuft auch offline
const COLORS = [0xff6fb0, 0x00b8d9, 0xffd24a, 0x8b5cf6], CSS = ['#ff6fb0', '#00b8d9', '#ffd24a', '#8b5cf6'], LOGO = [5, 1, 8, 12], MAXT = 150, ABORT = { abort: 1 };
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
window.addEventListener('error', e => { $('errTxt').textContent = String(e.message || e); $('err').hidden = false; });
window.addEventListener('unhandledrejection', e => { if (e.reason === ABORT) return; $('errTxt').textContent = String((e.reason && e.reason.message) || e.reason); $('err').hidden = false; });

if (JOIN) {
  document.body.classList.add('ctrl'); (await import('./controller.js')).startController();
} else {
  const touch = matchMedia('(pointer:coarse)').matches; if (touch) document.body.classList.add('touch');
  const ui = createUI({ SFX, Audio_, touch, onMenu: id => onMenu(id), panel: id => panel(id), onPause: () => pause(true), custom: { pick: k => pickNav(k) } }), frame = () => new Promise(r => requestAnimationFrame(() => r()));
  // ------------------------------------------------------------ Laden mit echtem Fortschritt: 3D-Bibliothek → Studio → Logos
  ui.boot.progress(6, 'Lade 3D-Grafik …');
  const fontsP = document.fonts ? Promise.all(['italic 800 40px "Titan Display"', '600 20px "Titan Cond"', '500 16px "Titan Text"'].map(f => document.fonts.load(f))).catch(() => {}) : Promise.resolve();
  try { await loadScript(THREE_URL); } catch (e) { $('errTxt').textContent = 'Die 3D-Bibliothek konnte nicht geladen werden (Internet?).'; $('err').hidden = false; throw e; }
  // Figuren: Lader + gemeinsame easygames-Figuren + Figuren-Liste aller Spiele (fehlt etwas, läuft das Spiel trotzdem)
  await Promise.all(['../vendor/three-r128-gltfloader.js', '../easyclash/js/roster.js'].map(u => loadScript(u).catch(e => console.warn(e))));
  ui.boot.progress(38, 'Baue das Studio …'); await Promise.race([fontsP, new Promise(r => setTimeout(r, 4000))]); await frame();
  const { Arena } = await import('./scene.js'), { makePickView, makeThumbs } = await import('./pickview.js'), { createModes, checkpoint } = await import('./modi.js'), { makeFilm } = await import('./film.js');
  let booting = true; const texDone = new Promise(res => { const M = window.THREE.DefaultLoadingManager; M.onProgress = (u, n, total) => { if (booting) ui.boot.progress(60 + 38 * n / total, `Lade Läufer und Logos (${n}/${total}) …`); }; M.onLoad = () => res(); setTimeout(res, 8000); });
  const arena = new Arena($('cv'), Array.from({ length: 16 }, (_, i) => `logos/${String(i + 1).padStart(2, '0')}.png`));
  addEventListener('resize', () => arena.resize());
  ui.boot.progress(60, 'Lade Senderlogos …');
  { const im = new Image(); im.onload = () => { $('brandImg').src = im.src; $('brandImg').hidden = false; $('brandText').hidden = true; document.querySelector('.cm-tag').hidden = true; }; im.onerror = () => {}; im.src = 'logo.png'; }

  const S = { mode: 'show', n: 2, names: store.get('fpNames', []).slice(0, 4), chars: store.get('fpChars', [0, 1, 3, 2]).slice(0, 4), tc: 0, bots: store.get('fpBots', 3), skill: store.get('fpSkill', 1), burg: 'tour' };
  for (let i = 0; i < 4; i++) { if (!S.names[i]) S.names[i] = 'Läufer ' + (i + 1); if (!validChar(S.chars[i])) S.chars[i] = i; }
  let G = null, token = 0, pending = null, curCourse = null, snd = store.get('fpSnd', true), keys = 0, touchM = 0, stickM = 0, paused = false; const phoneM = [0, 0, 0, 0], phoneV = [0, 0, 0, 0]; const phoneT = [0, 0, 0, 0]; let stkX = 0, stkY = 0, touchT = 0;   // …T = kurz angetippt: zählt mindestens einen Schritt, auch wenn der Finger vor dem nächsten Bild schon wieder weg ist
  let autoG = store.get('fpAuto', true); const useAuto = i => autoG && (touch || pair.has(i));   // am Handy greift der Läufer von selbst
  Audio_.setOn(snd);
  const FAST = () => window.__fpFast || 1, sleep = ms => new Promise(r => setTimeout(r, ms / FAST()));
  const bests = () => store.get('fpBest3', {});
  const show = id => { for (const s of ['menu', 'setup', 'game']) $(s).hidden = s !== id; if (id !== 'game') { Music.play('mus-menu'); Music.crowd(0); } if (id === 'menu') ui.menu.refresh(); };
  const setSnd = () => { const b = $('bSound'); b.querySelector('.ic').innerHTML = snd ? ICON.sound : ICON.mute; b.querySelector('.lb').textContent = snd ? 'Ton: an' : 'Ton: aus'; $('bSnd').textContent = snd ? '🔊' : '🔇'; $('aSnd').querySelector('.ai').textContent = snd ? '🔊' : '🔇'; $('bPSnd').textContent = snd ? '🔊 Ton: an' : '🔇 Ton: aus'; };
  const toggleSnd = () => { snd = !snd; Audio_.setOn(snd); store.set('fpSnd', snd); setSnd(); SFX.click(); };
  setSnd();

  // ------------------------------------------------------------ Karten (Dialoge) mit Warte-Funktion
  function ask(html, ids) { $('cardBox').innerHTML = html; $('card').hidden = false; const fb = $('cardBox').querySelector('button'); if (fb) fb.focus({ preventScroll: true }); return new Promise(res => { pending = { res, ids }; }); }
  function fire(id) { if (pending && pending.ids.includes(id)) { const p = pending; pending = null; $('card').hidden = true; p.res(id); } }
  $('cardBox').addEventListener('click', e => { const b = e.target.closest('button[id]'); if (b) { SFX.click(); fire(b.id); } });
  const commentator=makeCommentator();
  // Moderatoren-Szene nach geschaffter Steilwand: RicoReWi und Yukoo am Pult
  const film = makeFilm(arena, $('game'), { fast: FAST });
  const hostScene = (r, ci) => window.__fpNoHost ? Promise.resolve() : film.host({ final: ci === COURSES.length - 1, say: (k, o) => { const d = commentator.say(k, o); return [d, commentator.idx(k)]; } });
  // Live-Regie: verfolgt den Läufer und moderiert genau dort, wo er gerade ist (Hindernis, Griff, Treffer, Zeit, Bestzeit).
  let D=null;
  const nameKey=(n,pre)=>{const m=/^Läufer ([1-4])$/.exec(String(n||'').trim());return m?pre+m[1]:pre+'x';};
  function director(sim){
    if(!G||G.phase!=='run'||!sim||!G.course||!D)return;
    const c=G.course,secs=c.secs||[],t=sim.t;
    let section=-1;for(let i=0;i<secs.length;i++)if(sim.x>=secs[i].x-1.5)section=i;
    if(tipsOn){let ti=-1;for(let i=0;i<secs.length;i++)if(sim.x>=secs[i].x-6)ti=i;if(ti>D.tip){D.tip=ti;D.tipT=t+6;tips.show(secs[ti].n,view==='back',0);}else if(D.tipT&&t>D.tipT){D.tipT=0;tips.hide();}}   // Bedien-Hinweis schon beim Anlauf
    if(section>D.sec){
      const name=secs[section].n,prev=D.sec;D.sec=section;
      if(prev>=0&&!D.hitSince)commentator.say('clear',{chance:0.6});
      D.hitSince=false;
      commentator.say('sec_'+name,{priority:name==='Steilwand'});
      if(section>=2&&section%2===0){ // Tempo-Vergleich mit dem Geist (Bestzeit) bzw. Lob für hohes Tempo
        const g=G.ghost,k=g?Math.min(g.length-2,Math.floor(t/DT/3)*2):-1;
        if(g&&k>=0){const d=sim.x-g[k];if(d>2.5)commentator.say('ahead',{cooldown:20});else if(d<-4)commentator.say('behind',{cooldown:20});}
        else if(!g&&!D.fast&&t>5&&sim.x/t>4.0){D.fast=true;commentator.say('fast');}
      }
    }
    if(!D.half&&c.length&&sim.x>c.length*0.5){D.half=true;commentator.say('half',{ifIdle:true});}
    const holding=!!(sim.hang||sim.rope||sim.ladder);
    if(holding&&!D.hold)commentator.say('grab',{ifIdle:true,chance:0.5,cooldown:7});D.hold=holding;
    if(sim.slide&&!D.slide&&/Rutschtunnel|Pendelbalken/.test(secs[D.sec]?secs[D.sec].n:''))commentator.say('slide',{ifIdle:true,chance:0.6,cooldown:10});D.slide=sim.slide;
    if((sim.bounces||0)>D.bounce){D.bounce=sim.bounces;commentator.say('bounce',{ifIdle:true,cooldown:8});}
    if(sim.sprint&&!D.sprint){D.sprint=true;commentator.say('wall_sprint',{ifIdle:true,chance:0.9});}
    const wm=sim.wall?sim.wall.m:'';if(wm!==D.wm){if(wm==='hang')commentator.say('wall_grab',{priority:true});else if(wm==='pull')commentator.say('wall_pull',{ifIdle:true});D.wm=wm;}
    if(sim.wall&&!D.wall&&sim.wallTries===0&&!D.sprint)commentator.say('wall_run',{ifIdle:true,chance:0.8});D.wall=!!sim.wall;
    const still=sim.onGround&&!holding&&Math.abs(sim.vx)<0.3&&t>3;D.still=still?D.still+DT:0;
    if(D.still>3.5){D.still=-6;commentator.say('idle',{ifIdle:true,cooldown:12});}
    for(const [T,k] of [[MAXT-60,'t60'],[MAXT-30,'t30'],[MAXT-10,'t10']])if(t>=T&&!D[k]){D[k]=true;commentator.say(k,{priority:k==='t10'});}
  }
  function abort() { pause(false); modes.clean(); arena.idle = null; commentator.stop();D=null;token++; const p = pending; pending = null; $('card').hidden = true; $('big').hidden = true; G = null; padOn(false); arena.setGhost(null); if (p) p.res('abort'); push(); }
  const rows = (runs, pl, upto) => { const ord = rank(runs.map(r => r || { finished: false, dist: -1 })); return ord.filter(i => runs[i]).map((i, k) => { const r = runs[i]; return `<div class="tr ${r.finished ? '' : 'dnf'}" style="--pc:${CSS[i]}"><em>${k + 1}.</em><b>${esc(pl[i].name)}</b><span>${r.finished ? fmtTime(r.time) : r.why}</span>${upto != null ? `<em>+${r.pts || 0}</em>` : ''}</div>`; }).join(''); };

  // ------------------------------------------------------------ Eingabe
  const KEYMAP = { ArrowLeft: 1, KeyA: 1, ArrowRight: 2, KeyD: 2, Space: 4, ArrowUp: 4, KeyW: 4, ArrowDown: 8, KeyS: 8, ShiftLeft: 8, ShiftRight: 8, ControlLeft: 8, KeyC: 8, KeyE: 16, KeyF: 16, KeyX: 16, KeyK: 16, Numpad0: 16 };   // 1 links, 2 rechts, 4 Sprung, 8 Ducken/Rutschen, 16 Greifen
  const BACKMAP = { ArrowUp: 2, KeyW: 2, ArrowDown: 1, KeyS: 1 }, keyBit = c => (view === 'back' && BACKMAP[c]) || KEYMAP[c];   // von hinten: hoch = vorwärts, runter = zurück
  addEventListener('keydown', e => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; const b = keyBit(e.code); if (b) { keys |= b; if (G && G.phase !== 'ready') e.preventDefault(); } if ((e.code === 'Space' || e.code === 'Enter') && pending && pending.ids.includes('bReady')) { e.preventDefault(); fire('bReady'); } });
  addEventListener('keyup', e => { const b = keyBit(e.code) | KEYMAP[e.code]; if (b) keys &= ~b; });
  addEventListener('blur', () => { keys = 0; touchM = 0; });
  // Touch: Stick links (Bits 1/2, nach unten 8), rechts Springen (Bit 4) und Ducken (Bit 8), dazu Pause und Ton
  const stk = stick($('stick'), m => { stickM = m; }, (vx, vy) => { stkX = vx; stkY = vy; }), jumpUp = hold(document.querySelector('#pad [data-k="j"]'), () => { touchM |= 4; touchT |= 4; }, () => { touchM &= ~4; }), duckUp = hold(document.querySelector('#pad [data-k="d"]'), () => { touchM |= 8; touchT |= 8; }, () => { touchM &= ~8; }), grabBtn = document.querySelector('#pad [data-k="g"]'), grabUp = hold(grabBtn, () => { touchM |= 16; touchT |= 16; }, () => { touchM &= ~16; });
  const tips = makeTips($('tip'));
  // ------------------------------------------------------------ Kamera selbst steuern: Maus/Finger ziehen = drehen, Mausrad/zwei Finger = zoomen, Doppelklick/-tipp = zurück; Gamepad rechter Stick, R3 = zurück
  { const cv = $('cv'), pts = new Map(); let pinch = 0, lastTap = 0;
    const on = () => !!G && !paused && $('pause').hidden;
    cv.addEventListener('pointerdown', e => { if (!on()) return; if (touch && !$('pad').hidden && e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.5 && e.clientY > innerHeight * 0.45) { stk.begin(e, true); return; } pts.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
      const n = performance.now(); if (n - lastTap < 320) arena.resetCam(); lastTap = n; });
    cv.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p || !on()) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
      if (pts.size === 1) arena.camMove(-dx * 0.006, dy * 0.005); else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch > 0) arena.camMove(0, 0, pinch / Math.max(20, d)); pinch = d; } });
    ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, e => { pts.delete(e.pointerId); pinch = 0; }));
    cv.addEventListener('wheel', e => { if (!on()) return; e.preventDefault(); arena.camMove(0, 0, Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  }
  let r3 = false; const camPad = dt => { for (const gp of (navigator.getGamepads ? navigator.getGamepads() : [])) { if (!gp) continue; const ax = gp.axes[2] || 0, ay = gp.axes[3] || 0, b = !!(gp.buttons[11] && gp.buttons[11].pressed);
    if (Math.abs(ax) > 0.2 || Math.abs(ay) > 0.2) arena.camMove(-ax * dt * 2.4, ay * dt * 1.6); if (b && !r3) arena.resetCam(); r3 = b; } };
  const padOn = v => { if (!v) tips.hide(); const bu = !!(G && G.mode === 'burg'), st = bu && modes.active && modes.active.id === 'sturm'; $('game').classList.toggle('burg', bu); $('pad').querySelector('.duck span:last-child').textContent = bu ? 'Hechten' : 'Ducken'; $('pad').querySelector('.main span:last-child').textContent = st ? 'Spritzen' : 'Springen'; $('pad').hidden = !v; $('game').classList.toggle('pl', v); if (!v) { stk.reset(); jumpUp(); duckUp(); grabUp(); grabBtn.classList.remove('ready'); touchM = stickM = touchT = 0; phoneT.fill(0); } const au = touch && autoG && !bu; $('game').classList.toggle('auto', au); grabBtn.hidden = au; tips.auto = !!G && useAuto(G.cur); };
  let padM = 0; const readInput = () => { const m = keys | touchM | touchT | stickM | padM | (G ? phoneM[G.cur] | phoneT[G.cur] : 0); touchT = 0; if (G) phoneT[G.cur] = 0; return { l: m & 1, r: m & 2, j: m & 4, d: m & 8, g: m & 16 }; };

  // ------------------------------------------------------------ Pausemenü (Esc, ☰, Start am Gamepad): hält den Lauf an
  function pause(on) {
    if (on && (!G || paused || G.over)) return; if (!on && !paused) return;
    paused = on; $('pause').hidden = !on; keys = touchM = stickM = touchT = 0; phoneT.fill(0);
    if (on) { commentator.stop(); $('pzInfo').textContent = G.course.name + (G.mode === 'train' ? ' · Training' : G.par ? '' : ' · ' + G.players[G.cur].name); $('bRestart').hidden = G.mode !== 'train'; voiceUI(); autoUI(); SFX.click(); $('bResume').focus({ preventScroll: true }); }
  }
  document.querySelectorAll('.pz-it').forEach(b => b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') b.focus({ preventScroll: true }); }));
  $('bResume').onclick = () => { SFX.click(); pause(false); };
  $('bRestart').onclick = () => { SFX.click(); pause(false); start('train'); };
  $('bPSnd').onclick = () => toggleSnd();
  // Ansicht: seitlich (klassisch) oder von hinten (wie ein Kandidat auf der Strecke); gleiche Steuerung und Physik
  let view = store.get('fpView', 'side'); const viewUI = () => { $('bPView').textContent = view === 'back' ? '🎥 Ansicht: von hinten' : '🎥 Ansicht: seitlich'; $('sgView').querySelectorAll('button').forEach(b => b.classList.toggle('on', (+b.dataset.v === 1) === (view === 'back'))); };
  const setView = v => { view = v; arena.resetCam(); store.set('fpView', v); arena.setView(v); viewUI(); document.documentElement.classList.toggle('fp-back', v === 'back'); keys = 0; };
  $('bPView').onclick = () => { SFX.click(); setView(view === 'back' ? 'side' : 'back'); };
  $('bPCam').onclick = () => { SFX.click(); arena.resetCam(); };
  let tipsOn = store.get('fpTips', true); const tipsUI = () => { $('bPTips').textContent = tipsOn ? '💡 Hinweise: an' : '💡 Hinweise: aus'; }; tipsUI();
  $('bPTips').onclick = () => { SFX.click(); tipsOn = !tipsOn; store.set('fpTips', tipsOn); tipsUI(); if (!tipsOn) tips.hide(); };
  const autoUI = () => { $('bPAuto').textContent = autoG ? '✊ Greifen: von selbst' : '✊ Greifen: selbst drücken'; $('bPAuto').hidden = !touch && ![0, 1, 2, 3].some(i => pair.has(i)); };
  $('bPAuto').onclick = () => { SFX.click(); autoG = !autoG; store.set('fpAuto', autoG); autoUI(); if (G && !$('pad').hidden) { const au = touch && autoG && G.mode !== 'burg'; $('game').classList.toggle('auto', au); grabBtn.hidden = au; } tips.auto = !!G && useAuto(G.cur); push(); };
  $('bPVoice').onclick = () => { SFX.click(); commentator.setOn(!commentator.on); voiceUI(); };
  $('bQuit').onclick = () => { SFX.click(); abort(); show('menu'); ui.menu.show('show'); };

  // ------------------------------------------------------------ Handy-Kopplung
  const hasPhone = i => pair.has(i);
  const pair = initPair({
    names: () => S.names.slice(0, G ? G.players.length : S.n),
    freeSlot: () => { const n = G ? G.players.length : S.mode === 'train' ? 1 : S.n; for (let i = 0; i < n; i++) if (!pair.has(i)) return i; return -1; },
    onJoin: (slot, name) => { S.names[slot] = name; if (G && G.players[slot]) G.players[slot].name = name; store.set('fpNames', S.names); fillNames(); if (G) updateTop(); },
    onMessage: (slot, m) => { if (m.t === 'in') { phoneV[slot] = m.v | 0; phoneT[slot] |= (m.v | 0) & 28 & ~phoneM[slot]; phoneM[slot] = (m.v | 0) & 31; } else if (m.t === 'ready' && G && G.cur === slot) fire('bReady'); },
    onChange: () => { for (let i = 0; i < 4; i++) if (!pair.has(i)) phoneM[i] = phoneV[i] = 0; inputs.assign(); push(); },
    snapshot: () => snapshot()
  });
  const push = () => pair.push();
  function snapshot() {
    if (!G) return { view: 'menu' };
    if (G.par && !G.over) return { view: 'game', auto: autoG ? 1 : 0, par: 1, frei: G.frei ? 1 : 0, cur: G.cur, phase: G.phase === 'ready' ? 'done' : G.phase, cname: G.course.name, players: G.players.map((p, i) => ({ n: p.name, p: p.pts, c: i })), say: G.say || 'Gleich geht es los …' };
    if (G.over) return { view: 'end', players: G.players.map((p, i) => ({ n: p.name, p: p.pts, c: i })), order: standings(G.players), say: G.say };
    return { view: 'game', auto: autoG ? 1 : 0, cur: G.cur, phase: G.phase, cname: G.course.name, players: G.players.map((p, i) => ({ n: p.name, p: p.pts, c: i })), say: G.say || '' };
  }

  // ------------------------------------------------------------ gleichzeitige Spielarten (Rennen, Burg) und Online-Raum
  const inputs = makeInputs({ auto: i => useAuto(i), phone: i => { const v = phoneV[i] | phoneT[i]; phoneT[i] = 0; return v; }, hasPhone: i => pair.has(i), touch, touchState: () => { const m = touchM | touchT | stickM; touchT = 0; return { m, x: stkX, y: stkY }; } });
  let lob = null; const net = makeNet({ liste: () => lobby(true), msg: m => { if (m.t === 'start') startNet(m); else if (m.t === 'raus' || m.t !== 'raum') modes.message(m); }, weg: t => { const run = !!G; abort(); show('menu'); $('netz').hidden = true; if (run || t) toast(t); }, laeuft: () => !!G });
  const modes = createModes({ arena, ui, SFX, Music, film, big: (...a) => big(...a), redFlash: () => redFlash(), ask, fire, inp: inputs, net, S, store, touch, FAST, sleep, commentator, show, padOn: v => padOn(v), push: () => push(), pair, abort, start: (m, o) => start(m, o), lobby: () => { show('menu'); lobby(); }, loadScene, lookOf: (ci, css) => charLook(ci, css).ath || null,
    A: tok => async p => { const v = await p; if (tok !== token) throw ABORT; return v; }, setG: g => (G = g) });
  const toast = t => { if (!t) return; const d = document.createElement('div'); d.className = 'toast glass'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 4200); };
  const meInfo = () => ({ n: S.names[0], c: S.chars[0] });
  function lobby(upd) {   // Online-Raum: anlegen, beitreten, Leute sehen, Spiel wählen
    const el = $('netz'), box = $('netzBox'); if (upd && el.hidden) return; el.hidden = false; const msg = lob || ''; lob = null;
    if (!net.on) {
      box.innerHTML = `<h2>🌐 Online spielen</h2><p class="info">Bis zu 8 Leute, jeder am eigenen Gerät – Browser, App, Handy oder TV. Mitspieler treten per Link oder Code von überall bei, dann startet ihr gemeinsam ein Duell-Rennen oder die Chaos-Burg.</p>${msg ? `<div class="info bad">${esc(msg)}</div>` : ''}<div class="fld">Dein Name<input id="nzName" maxlength="14" value="${esc(S.names[0])}" autocomplete="off"><small>Deine Figur: ${esc(charName(S.chars[0]))} – ändern im Menü unter „Läufer“</small></div><button class="btn green" id="nzNeu">Raum eröffnen</button><div class="fld">Oder mit Code beitreten<div class="row"><input id="nzCode" maxlength="6" placeholder="CODE" autocomplete="off" autocapitalize="characters"><button class="btn blue" id="nzRein">Beitreten</button></div></div><button class="btn ghost" id="bNetzX">Zurück</button>`;
      const nm = () => { S.names[0] = ($('nzName').value || '').trim().slice(0, 14) || 'Läufer 1'; store.set('fpNames', S.names); }, busy = t => { box.innerHTML = `<h2>🌐 Online spielen</h2><div class="info">${esc(t)}</div><button class="btn ghost" id="bNetzX">Abbrechen</button>`; $('bNetzX').onclick = () => { net.close(); lobby(); }; };
      $('nzNeu').onclick = () => { SFX.click(); nm(); busy('Eröffne den Raum …'); net.open(meInfo()).then(() => lobby(), e => { lob = e.message; lobby(); }); }; const rein = c => { nm(); busy('Trete Raum ' + c + ' bei …'); net.join(c, meInfo()).then(() => { SFX.ding(); lobby(); }, e => { lob = e.message; lobby(); }); }; $('nzRein').onclick = () => { SFX.click(); const c = $('nzCode').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length >= 4) rein(c); }; $('bNetzX').onclick = () => { SFX.click(); el.hidden = true; ui.menu.refresh(); }; if (lobby.auto) { const c = lobby.auto; lobby.auto = ''; $('nzCode').value = c; $('nzRein').focus({ preventScroll: true }); }
      return;
    }
    const u = net.url(), sel = lobby.sel || (lobby.sel = 'race'); box.innerHTML = `<h2>🌐 Raum ${esc(net.room)}</h2><div class="nz"><div class="nzq" id="nzQr"></div><div class="nzl">${net.list.map(p => `<div class="tr" style="--pc:${['#ff6fb0', '#00b8d9', '#ffd24a', '#8b5cf6', '#ff6a1a', '#2ee58a', '#ff5252', '#9ad1ff'][p.id % 8]}"><b>${esc(p.n)}</b><span>${esc(charName(p.c))}${p.id === 0 ? ' · Gastgeber' : ''}</span></div>`).join('')}</div></div><div class="row">${net.host ? `<button class="btn green" id="nzLos">${net.list.length > 1 ? 'Alle starten ▶' : 'Allein starten ▶'}</button>` : ''}<button class="btn blue" id="nzLink">🔗 Link teilen</button></div>${net.host ? `<div class="fld">Was spielt ihr?<div class="seg wrap" id="nzSel"><button data-v="race">🏁 Duell-Rennen</button><button data-v="tour">🏰 Burg-Tour</button>${SPIELE.map(q => `<button data-v="${q.id}">${q.icon} ${esc(q.n)}</button>`).join('')}</div></div>` : '<div class="hint">Der Gastgeber wählt das Spiel und startet gleich.</div>'}<button class="btn ghost" id="bNetzX">Raum verlassen</button>`;
    (window.qrcode ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js')).then(() => { const q = window.qrcode(0, 'M'); q.addData(u); q.make(); if ($('nzQr')) $('nzQr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }).catch(() => { if ($('nzQr')) $('nzQr').hidden = true; });
    $('nzLink').onclick = async () => { SFX.click(); try { if (navigator.share && touch) await navigator.share({ title: 'Titanparcours', text: 'Spiel mit mir Titanparcours! Raum ' + net.room, url: u }); else { await navigator.clipboard.writeText(u); toast('Link kopiert'); } } catch (e) { if (e.name !== 'AbortError') prompt('Link zum Raum:', u); } };
    $('bNetzX').onclick = () => { SFX.click(); net.close(); lobby(); };
    if (net.host) { const mark = () => $('nzSel').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === lobby.sel)); mark(); $('nzSel').onclick = e => { const b = e.target.closest('button'); if (b) { SFX.click(); lobby.sel = b.dataset.v; mark(); } }; $('nzLos').onclick = () => { SFX.click(); const m = { t: 'start', w: lobby.sel }; net.send(m); startNet(m); }; }
  }
  function startNet(m) { $('netz').hidden = true; if (m.w === 'race') start('race', { online: true, n: 1, bots: 0, skill: 1, rounds: 3 }); else start('burg', { online: true, n: 1, bots: 0, skill: 0.6, spiel: m.w === 'tour' || SPIELE.some(q => q.id === m.w) ? m.w : 'tour' }); }
  // ------------------------------------------------------------ Menü / Einrichtung
  function fillNames() {
    const n = S.mode === 'train' ? 1 : S.n; $('names').innerHTML = Array.from({ length: n }, (_, i) => `<div class="nm" style="--pc:${CSS[i]}"><input data-i="${i}" maxlength="14" value="${esc(S.names[i])}" aria-label="Name Läufer ${i + 1}" autocomplete="off"><button class="chb" data-c="${i}" aria-label="Figur wählen"><span class="chb-ic">${ICON.chars}</span>${esc(charName(S.chars[i]))}<span class="chb-go">ändern ▸</span></button></div>`).join('');
    $('names').querySelectorAll('.chb').forEach(b => b.onclick = () => { SFX.click(); pickChar(+b.dataset.c, 'setup'); });
    $('names').querySelectorAll('input').forEach(inp => inp.oninput = () => { S.names[+inp.dataset.i] = inp.value.trim().slice(0, 14) || 'Läufer ' + (+inp.dataset.i + 1); store.set('fpNames', S.names); });
  }
  function setupView(mode) {
    S.mode = mode; const tr = mode === 'train', rc = mode === 'race', bu = mode === 'burg'; $('setTitle').textContent = tr ? 'Training' : rc ? 'Duell-Rennen' : bu ? 'Chaos-Burg' : 'Neue Show'; $('fldPl').hidden = tr; $('fldCourse').hidden = !tr; $('fldBots').hidden = !rc; $('fldSkill').hidden = !(rc || bu); $('fldBurg').hidden = !bu; $('fldView').hidden = bu;
    const mk = (id, v) => $(id).querySelectorAll('button').forEach(q => q.classList.toggle('on', q.dataset.v === String(v))); mk('sgBots', S.bots); mk('sgSkill', S.skill); { const B = store.get('fpBurg1', {}); $('sgBurg').innerHTML = `<button data-v="tour" class="hero">🏰 Burg-Tour<br><small>alle 8 Spiele, 3 Herzen</small></button>` + SPIELE.map(q => `<button data-v="${q.id}">${q.icon} ${esc(q.n)}${B[q.id] ? `<br><small>🏅 ${fmtTime(B[q.id])}</small>` : ''}</button>`).join(''); mk('sgBurg', S.burg); }
    $('setInfo').textContent = rc ? 'Alle laufen gleichzeitig, drei Rennen. Zu mehreren teilt sich der Bildschirm. Wer ins Wasser fällt, startet am letzten Podest neu.' : bu ? 'Freies 3D-Burgspiel im Stil verrückter Spielshows: Tour durch alle acht Prüfungen bis zum Sturm auf die Burg – oder jedes Spiel einzeln.' : tr ? 'Übe einen Parcours. Deine Bestzeit wird gespeichert und als Geist mitgeschickt.' : 'Vorrunde, Halbfinale, Finale – jede Show mit neu gemischten Hindernissen. Nur wer ins Ziel kommt, ist in der nächsten Runde. Sieger ist, wer am Ende die meisten Punkte hat.';
    const b = bests(); $('sgCourse').innerHTML = COURSES.map((c, i) => `<button data-v="${i}" class="${i === S.tc ? 'on' : ''}">${esc(c.name)}${b[i] ? `<br><small>${fmtTime(b[i].t)}</small>` : ''}</button>`).join('');
    $('sgPl').querySelectorAll('button').forEach(x => x.classList.toggle('on', +x.dataset.v === S.n)); fillNames(); show('setup'); loadScene(S.tc);
  }
  const seg = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; SFX.click(); $(id).querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); fn(+b.dataset.v); });
  $('sgBurg').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; SFX.click(); S.burg = b.dataset.v; $('sgBurg').querySelectorAll('button').forEach(q => q.classList.toggle('on', q === b)); });
  seg('sgBots', v => { S.bots = v; store.set('fpBots', v); }); seg('sgSkill', v => { S.skill = v; store.set('fpSkill', v); }); seg('sgPl', v => { S.n = v; fillNames(); push(); }); seg('sgView', v => setView(v ? 'back' : 'side')); seg('sgCourse', v => { S.tc = v; loadScene(v); });
  function loadScene(ci) { const c = typeof ci === 'number' ? COURSES[ci] : ci; if (curCourse !== c) { curCourse = c; arena.setCourse(c); } }
  function look(i) { return arena.setLook(COLORS[i], LOGO[i], S.chars[i], S.names[i]); }
  // ------------------------------------------------------------ Figurenwahl im Konsolen-Stil
  // 3D-Drehteller (eigene Bühne), Steckbrief mit Stil-Profil, Karussell aller Figuren (nach Spiel, Reiter springen), Läufer-Umschalter.
  // Pfeile ←/→ = Figur (wird sofort übernommen), ↑/↓ oder LB/RB bzw. Q/E = Spiel, Enter/A = Fertig, Esc/B = Fertig.
  const PK = { i: 0, view: null, thumbs: null, t: 0, from: 'setup' };
  const keyOf = v => /^\d+$/.test(v) ? +v : v;
  const cards = () => [...$('pickList').querySelectorAll('.pk')];
  function pickInfo(k) {
    const c = charInfo(k); $('pickWho').textContent = typeof c.k === 'number' ? 'Titanparcours-Original' : 'aus ' + c.game; $('pickName').textContent = c.n;
    $('pickRole').innerHTML = `<b>${esc(c.role)}</b>${c.from && c.from !== c.game ? ' · ' + esc(c.from) : ''}`; $('pickMotto').textContent = '„' + c.motto + '“';
    $('pickStats').innerHTML = STATS.map((n, j) => `<div class="pk-st"><span>${n}</span><i>${[1, 2, 3, 4, 5].map(v => `<b${v <= c.st[j] ? ' class="f"' : ''}></b>`).join('')}</i></div>`).join('');
    const inf = $('pickInfo'); inf.classList.remove('in'); void inf.offsetWidth; inf.classList.add('in');
  }
  function pickTab() {   // Reiter des Spiels markieren, in dem die gewählte Karte liegt
    const on = $('pickList').querySelector('.pk.on'), g = on ? on.dataset.g : '0';
    $('pickTabs').querySelectorAll('.pk-tab').forEach(t => { const a = t.dataset.g === g; t.classList.toggle('on', a); if (a) t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  }
  function pickSel(b, o = {}) {
    if (!b) return; const k = keyOf(b.dataset.k), i = PK.i; S.chars[i] = k; store.set('fpChars', S.chars);
    cards().forEach(x => x.classList.toggle('on', x === b)); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: o.jump ? 'auto' : 'smooth' });
    if (o.focus !== false) b.focus({ preventScroll: true }); pickInfo(k); pickTab(); if (!o.quiet) SFX.click();
    if (PK.thumbs) PK.thumbs.want(cards().filter(x => x.dataset.g === b.dataset.g).map(x => keyOf(x.dataset.k)));   // Porträts der aktuellen Gruppe zuerst
    clearTimeout(PK.t); PK.t = setTimeout(() => { if (PK.view) PK.view.show(k, COLORS[i], !o.quiet); look(i); }, o.now ? 0 : 140);   // beim schnellen Blättern erst bauen, wenn man stehen bleibt
    menuCharName();
  }
  function pickNav(k) {
    const cs = cards(), cur = cs.findIndex(x => x.classList.contains('on'));
    if (k === 'left' || k === 'right') { pickSel(cs[(cur + (k === 'left' ? -1 : 1) + cs.length) % cs.length]); return true; }
    if (k === 'up' || k === 'down' || k === 'lb' || k === 'rb') {
      const gs = [...$('pickTabs').querySelectorAll('.pk-tab')], g = cur >= 0 ? +cs[cur].dataset.g : 0, ng = (g + (k === 'up' || k === 'lb' ? -1 : 1) + gs.length) % gs.length;
      pickSel(cs.find(x => +x.dataset.g === ng)); return true;
    }
    if (k === 'ok') { $('bPickOk').click(); return true; }
    return false;
  }
  function pickPlayer(i) {
    PK.i = i; const n = PK.from !== 'menu' && S.mode === 'train' ? 1 : S.n;
    $('pickTitle').textContent = 'Figur für ' + S.names[i]; $('pickBox').style.setProperty('--pc', CSS[i]);
    $('pickPls').innerHTML = n > 1 ? Array.from({ length: n }, (_, j) => `<button class="pk-pl${j === i ? ' on' : ''}" data-p="${j}" style="--pc:${CSS[j]}"><i></i>${esc(S.names[j])}</button>`).join('') : '';
    const cur = S.chars[i], b = cards().find(x => keyOf(x.dataset.k) === cur) || cards()[0]; pickSel(b, { quiet: true, jump: true, now: true });
  }
  function pickChar(i, from) {
    PK.from = from || 'setup'; const gs = charGroups();
    $('pickTabs').innerHTML = gs.map((g, j) => `<button class="pk-tab" data-g="${j}" tabindex="-1">${esc(g.n)}<small>${g.list.length}</small></button>`).join('');
    $('pickList').innerHTML = gs.map((g, j) => `<h3 data-g="${j}">${esc(g.n)}</h3>` + g.list.map(c => `<button class="pk" data-k="${esc(c.k)}" data-g="${j}" style="--cc:${esc(c.c)}"><span class="pk-im"><i>${esc(c.n.slice(0, 1))}</i></span><span class="pk-n">${esc(c.n)}</span></button>`).join('')).join('');
    $('pick').hidden = false;
    if (!PK.view) PK.view = makePickView($('pickCv'), arena.kit);
    if (!PK.thumbs) PK.thumbs = makeThumbs(arena.kit, (k, url) => $('pickList').querySelectorAll(`.pk[data-k="${CSS_ESC(k)}"]`).forEach(b => { b.querySelector('.pk-im').style.backgroundImage = `url(${url})`; b.classList.add('img'); }));
    pickPlayer(i);
    // Porträts: zuerst die eigenen Läufer und die Gruppe der aktuellen Figur, dann der Rest
    if (PK.thumbs) { const on = $('pickList').querySelector('.pk.on'), g = on ? on.dataset.g : '0', all = cards(); PK.thumbs.want(all.filter(x => x.dataset.g === g || x.dataset.g === '0').map(x => keyOf(x.dataset.k)).concat(all.map(x => keyOf(x.dataset.k)))); }
  }
  const CSS_ESC = v => (window.CSS && window.CSS.escape ? window.CSS.escape(String(v)) : String(v));
  $('pickList').addEventListener('click', e => { const b = e.target.closest('.pk'); if (b) pickSel(b); });
  $('pickTabs').addEventListener('click', e => { const t = e.target.closest('.pk-tab'); if (t) pickSel(cards().find(x => x.dataset.g === t.dataset.g)); });
  $('pickPls').addEventListener('click', e => { const t = e.target.closest('.pk-pl'); if (t) { SFX.click(); pickPlayer(+t.dataset.p); } });
  $('bPickRand').onclick = () => { const cs = cards(); pickSel(cs[(Math.random() * cs.length) | 0]); };
  $('bPickOk').onclick = () => {
    SFX.click(); clearTimeout(PK.t); look(PK.i); $('pick').hidden = true; fillNames(); menuCharName();
    if (PK.view) { PK.view.dispose(); PK.view = null; } if (PK.thumbs) { PK.thumbs.dispose(); PK.thumbs = null; }   // WebGL der Vorschau freigeben (Handys)
    if (PK.from === 'menu') { show('menu'); ui.menu.show('chars'); } else { const b = $('names').querySelector(`.chb[data-c="${PK.i}"]`); if (b) b.focus({ preventScroll: true }); }
  };
  function menuCharName() { const el = $('cmCharName'); if (el) el.textContent = charName(S.chars[0]); }
  menuCharName();

  // ------------------------------------------------------------ Lauf
  const ghostAt = (g, t) => { if (!g || g.length < 4) return null; const f = t * 20, i = Math.min(Math.floor(f), g.length / 2 - 2); if (i < 0) return [g[0], g[1]]; const u = Math.min(1, f - i); return [g[2 * i] + (g[2 * i + 2] - g[2 * i]) * u, g[2 * i + 1] + (g[2 * i + 3] - g[2 * i + 1]) * u]; };
  const updateTop = () => { const p = G.players[G.cur]; $('rCourse').textContent = G.course.name + (G.mode === 'train' ? ' · Training' : ` · Lauf ${G.cur + 1}/${G.players.length}`); $('rName').textContent = p.name; $('rName').style.setProperty('--pc', CSS[G.cur]); };
  /** rotes Alarmlicht über dem ganzen Bild (Sturz ins Wasser) */
  const redFlash = () => { const r = $('redfx'); r.classList.remove('on'); void r.offsetWidth; r.classList.add('on'); };
  const big = (txt, cls, ms) => { const b = $('big'); b.className = cls || ''; b.textContent = txt; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; if (ms) setTimeout(() => { if (b.textContent === txt) b.hidden = true; }, ms / FAST()); };

  async function turn(tok, ci, pi, runs, leader, crs) {
    const A = async p => { const v = await p; if (tok !== token) throw ABORT; return v; };
    const course = crs || COURSES[ci]; commentator.stop(); D=null; G.course = course; G.cur = pi; G.phase = 'ready'; G.half = false; G.engel = null; G.say = ''; phoneM[pi] = 0; updateTop(); show('game'); padOn(false); $('clock').textContent = fmtTime(0);
    loadScene(course); look(pi); G.sim = null; let ghost = null; if (G.mode === 'train') { const b = bests()[ci]; ghost = b ? b.g : null; } else if (leader && leader.g) ghost = leader.g; G.ghost = ghost; arena.setGhost(ghost);
    push(); Music.play('mus-lauf'); Music.crowd(0.5); if (G.mode === 'show' && !G.opened) { G.opened = 1; await A(film.opening(course, SFX)); }
    const ph = hasPhone(pi);
    await A(ask(`<div class="card"><h2 style="color:${CSS[pi]}">${esc(G.players[pi].name)}</h2><div class="sub">${esc(course.name)}${G.mode === 'train' ? ' · Training' : ` · Lauf ${pi + 1} von ${G.players.length}`}</div>${runs.some(Boolean) ? `<div class="tbl">${rows(runs, G.players)}</div>` : ''}${ghost ? '<div class="hint">👻 Der Geist zeigt die Bestzeit.</div>' : ''}<div class="hint ${ph ? 'ph' : ''}">${ph ? '📱 Tippe am Handy auf „Bereit"' : 'Bereit? Leertaste oder Button'}</div><button class="btn green" id="bReady">Bereit!</button></div>`, ['bReady']));
    await A(look(pi)); const tIn = performance.now(), introP = G.mode === 'show' ? film.intro(G.players[pi].name, S.chars[pi], CSS[pi], pi + 1, course.o[0].y) : Promise.resolve();
    // Die Vorstellung vor dem visuellen Countdown sprechen, nicht die Zahlen verzögert nachholen.
    let talk=commentator.say(nameKey(G.players[pi].name,'name_'),{priority:true});
    if(pi===0)talk+=commentator.say('intro_'+ci)+0.12;
    const skipped = await A(introP); if (!skipped) await A(sleep(Math.max(300, Math.max(1950, talk * 1000 + 250) - (performance.now() - tIn) * FAST())));
    G.phase = 'count'; push(); keys = touchM = 0;
    for (const n of [3, 2, 1]) { big(String(n), '', 700); SFX.count(); await A(sleep(800)); }
    big('LOS!', '', 800); SFX.go(); commentator.say('go',{priority:true}); arena.fire(1); G.phase = 'run'; push();
    const sim = new Sim(course); G.sim = sim; D={sec:-1,tip:-1,half:false,hold:false,slide:false,bounce:0,wall:false,still:0,hitSince:false,sprint:false,wm:""}; padOn(true); const rec = [], hilfe = griff(); let acc = 0, n = 0, prevG = true, wt = 0, hits = 0, grabs = 0, reach = '';
    const res = await A(new Promise(done => {
      G.tick = dt => {
        acc += dt;
        while (acc >= DT && !sim.dead && !sim.finished) {
          acc -= DT; const o = window.__fpInput, c = o ? o(sim) : readInput(); sim.step(!o && useAuto(pi) ? hilfe(sim, c) : c); director(sim); if (n++ % 3 === 0) rec.push(Math.round(sim.x * 100) / 100, Math.round(sim.y * 100) / 100);
          if (prevG && !sim.onGround && sim.vy > 0) SFX.jump(); else if (!prevG && sim.onGround) { SFX.land(); ui.rumble(0.15, 0.35, 70); } prevG = sim.onGround;
          if (sim.hits !== hits) { hits = sim.hits; ui.rumble(0.8, 1, 220); SFX.hit(); arena.impact(sim.x, sim.y + 1.1); if (D) D.hitSince = true; commentator.say('hit', { cooldown: 4 }); }
          if (sim.grabs !== grabs) { grabs = sim.grabs; SFX.grab(); ui.rumble(0.3, 0.6, 90); arena.grab(sim.x, sim.y + PH); }
          if (sim.t >= MAXT && !sim.finished) sim.dead = 'time';
          if (sim.wallTries !== wt) { wt = sim.wallTries; ui.rumble(0.5, 0.6, 160); if (wt < 3) { big(`Versuch ${wt + 1} von 3 · mehr Anlauf!`, 'sm', 1300); commentator.say(Math.random() < 0.5 ? 'wall_slow' : wt === 1 ? 'wall_try2' : 'wall_try3', { priority: true }); } }
        }
        if (sim.dead === 'water' && G.engel) { const q = checkpoint(course, sim.x), f = new Sim(course); G.engel = null; G.half = true; f.t = sim.t; f.x = f.px = q.x; f.y = f.py = q.y; f.collect(); arena.splash(sim.x); SFX.splash(0.7); Object.assign(sim, f); hits = grabs = wt = 0; prevG = true; acc = 0; big('SCHUTZENGEL!', 'sm', 1400); SFX.punkt(0.7); }
        const rc = sim.reachable(); if (rc !== reach) { reach = rc; grabBtn.classList.toggle('ready', !!rc); }
        G.alpha = acc / DT; $('clock').textContent = fmtTime(sim.t);
        if (sim.dead || sim.finished) { G.tick = null; done({ finished: sim.finished, time: sim.t, dist: sim.dist, dead: sim.dead }); }
      };
    }));
    G.phase = 'done'; G.alpha = 1; padOn(false); phoneM[pi] = 0;
    if (res.finished) { const ob = bests()[ci]; commentator.say(!ob || res.time < ob.t ? 'fin_best' : 'fin', { priority: true }); res.why = ''; SFX.top(); ui.rumble(0.4, 0.8, 300); arena.confetti(sim.x, sim.y); SFX.clap(1.4); big('ZIEL! ' + fmtTime(res.time), 'sm', 1600); }
    else { const d = res.dead; commentator.say(d === 'time' ? 'time' : d === 'wall' ? 'wallfail' : 'water', { priority: true }); res.why = d === 'time' ? 'Zeit ab' : d === 'wall' ? `Wand · ${Math.round(res.dist)} m` : `Baden · ${Math.round(res.dist)} m`; if (d === 'water') { arena.splash(sim.x); arena.alarm(); SFX.splash(); SFX.fail(); redFlash(); ui.rumble(1, 1, 420); } else { SFX.buzz(); if (d === 'wall') SFX.sad(); } big(d === 'time' ? 'ZEIT ABGELAUFEN' : d === 'wall' ? 'WAND NICHT GESCHAFFT' : 'PLATSCH!', 'bad sm', 1500); }
    res.g = rec; G.say = res.finished ? fmtTime(res.time) : res.why; push();
    if (G.mode === 'show' && res.finished) { await A(sleep(250)); await A(film.finish(sim.x, sim.y, fmtTime(res.time), leader && res.time < leader.t || !leader && runs.some(Boolean))); } else if (res.dead === 'water') { await A(film.fall(sim.x)); await A(sleep(500)); } else await A(sleep(1700)); return res;
  }

  const bestUpdate = (ci, res, name) => { if (!res.finished || G.half) return false; const b = bests(); if (!b[ci] || res.time < b[ci].t) { b[ci] = { t: Math.round(res.time * 100) / 100, n: name, g: res.g }; store.set('fpBest3', b); return true; } return false; };

  async function coroutine(tok, mode) {
    const A = async p => { const v = await p; if (tok !== token) throw ABORT; return v; };
    const np = mode === 'train' ? 1 : S.n; G = { mode, players: Array.from({ length: np }, (_, i) => ({ name: S.names[i], pts: 0, secs: 0 })), cur: 0, phase: 'ready', course: COURSES[0], over: false }; show('game');
    if (mode === 'train') {
      for (;;) {
        const ci = S.tc, runs = [null], r = await turn(tok, ci, 0, runs, null); runs[0] = r; const nb = bestUpdate(ci, r, G.players[0].name), b = bests()[ci]; if (nb) await A(hostScene(r, ci));
        const pick = await A(ask(`<div class="card"><h2>${esc(COURSES[ci].name)}</h2>${r.finished ? `<div class="bigt">${fmtTime(r.time)}</div>` : `<div class="bigt bad">${esc(r.why)}</div>`}<div class="sub">${nb ? '🏅 Neue Bestzeit!' : b ? 'Bestzeit: ' + fmtTime(b.t) : 'Noch keine Bestzeit – ab ins Ziel!'}</div><div class="row"><button class="btn green" id="bAgain">▶ Nochmal</button><button class="btn ghost" id="bToMenu">Menü</button></div></div>`, ['bAgain', 'bToMenu']));
        if (pick === 'bToMenu') { abort(); show('menu'); return; }
      }
    }
    // Jede Show wird neu gemischt (alle Läufer einer Runde bekommen denselben Parcours). Weiter kommt nur, wer im Ziel ist.
    const seed0 = window.__fpSeed || (Math.random() * 1e9) >>> 0; var alive = G.players.map(() => true); G.seed = seed0;
    for (let ci = 0; ci < COURSES.length; ci++) {
      const course = makeCourse(ci, seed0 + ci * 7919, window.__fpOnly || null), runs = new Array(np).fill(null); let leader = null;
      for (let pi = 0; pi < np; pi++) { if (!alive[pi]) continue; const r = await turn(tok, ci, pi, runs, leader, course); runs[pi] = r; if (r.finished && (!leader || r.time < leader.t)) leader = { t: r.time, g: r.g }; if (r.finished) await A(hostScene(r, ci, pi)); }
      const idx = runs.map((r, i) => (r ? i : -1)).filter(i => i >= 0), ord = rank(idx.map(i => runs[i])).map(k => idx[k]);
      ord.forEach((i, k) => { runs[i].pts = runs[i].finished ? pointsFor(k, idx.length) : 0; G.players[i].pts += runs[i].pts; G.players[i].secs += runs[i].finished ? runs[i].time : MAXT + 30; });
      idx.forEach(i => { if (!runs[i].finished) alive[i] = false; });
      const left = alive.filter(Boolean).length, last = ci === COURSES.length - 1;
      G.phase = 'board'; commentator.say(left || last ? 'board' : 'out_all', { priority: true }); G.say = 'Wertung ' + course.name; push();
      if (!left && !last) {   // alle ausgeschieden: Show vorbei, Runde neu versuchen oder Menü
        G.over = true; G.say = 'Ausgeschieden'; push(); SFX.buzz();
        const pick = await A(ask(`<div class="card"><h2>${np > 1 ? 'Alle ausgeschieden' : 'Ausgeschieden!'}</h2><div class="sub">${esc(course.name)} nicht geschafft – nur wer ins Ziel kommt, ist in der nächsten Runde.</div><div class="tbl">${rows(runs, G.players, 1)}</div><div class="row"><button class="btn green" id="bAgain">▶ Neue Show</button><button class="btn ghost" id="bToMenu">Menü</button></div></div>`, ['bAgain', 'bToMenu']));
        if (pick === 'bAgain') start('show'); else { abort(); show('menu'); } return;
      }
      const outNow = idx.filter(i => !runs[i].finished).map(i => G.players[i].name);
      await A(ask(`<div class="card"><h2>Wertung · ${esc(course.name)}</h2><div class="tbl">${rows(runs, G.players, 1)}</div>${outNow.length ? `<div class="sub bad">Ausgeschieden: ${outNow.map(esc).join(', ')}</div>` : ''}${np > 1 ? `<div class="sub">Gesamt: ${standings(G.players).map(i => esc(G.players[i].name) + ' ' + G.players[i].pts).join(' · ')}</div>` : ''}<button class="btn green" id="bNext">${last ? 'Endstand ▶' : 'Weiter: ' + esc(COURSES[ci + 1].name) + ' ▶'}</button></div>`, ['bNext']));
    }
    const ord = standings(G.players), w = G.players[ord[0]]; const champ = alive[ord[0]]; commentator.say(np > 1 ? nameKey(w.name, 'win_') : champ ? 'win_solo' : 'out_final', { priority: true }); G.over = true; G.say = np > 1 ? w.name + ' gewinnt!' : champ ? 'Geschafft!' : 'Finale verpasst'; push(); SFX.fanfare(); Music.play('mus-sieg'); if (champ || np > 1) await A(film.podium(ord.slice(0, 3).map(i => ({ name: G.players[i].name, look: charLook(S.chars[i], CSS[i]).ath || null })), SFX)); film.clear(); Music.play('mus-menu'); arena.led.text([['TITANPARCOURS', '#ffffff', 0.36]]); arena.confetti(arena.cx, 2); look(ord[0]);
    const pick = await A(ask(`<div class="card"><h2>${np > 1 ? '🏆 ' + esc(w.name) + ' gewinnt!' : champ ? '🏆 Titan! Show geschafft!' : 'Finale knapp verpasst'}</h2><div class="tbl">${ord.map((i, k) => `<div class="tr" style="--pc:${CSS[i]}"><em>${k + 1}.</em><b>${esc(G.players[i].name)}</b><span>${G.players[i].pts} Pkt</span><em>${G.players[i].secs.toFixed(1)} s</em></div>`).join('')}</div><div class="prize"><img src="logos/16.png" alt="RicoReWi Radioportal" width="56" height="56"><div><b>Hauptgewinn: Ruhm &amp; Ehre</b><small>gestiftet vom RicoReWi Radioportal 😉</small></div></div><div class="row"><button class="btn green" id="bAgain">Nochmal</button><button class="btn ghost" id="bToMenu">Menü</button></div></div>`, ['bAgain', 'bToMenu']));
    if (pick === 'bAgain') start('show'); else { abort(); show('menu'); }
  }
  function start(mode, o) { abort(); const tok = token; const O = o || { n: S.n, bots: S.n + S.bots > 6 ? 6 - S.n : S.bots, skill: [0.35, 0.65, 0.95][S.skill] || 0.65, spiel: S.burg }; (mode === 'race' ? modes.race(tok, O) : mode === 'burg' ? modes.burg(tok, O) : coroutine(tok, mode)).catch(e => { if (e !== ABORT) throw e; }); }

  // ------------------------------------------------------------ Hauptschleife
  let last = performance.now();
  function loop(now) {
    const raw = Math.min(0.05, (now - last) / 1000), dt = raw * FAST(); last = now;
    padM = ui.gamepad(raw, !!G && !paused && !pending && (G.phase === 'run' || G.phase === 'count' || film.on));
    if (G && !paused) camPad(raw);
    arena.attract = !G && !$('menu').hidden && curCourse ? curCourse.length * (0.5 - 0.5 * Math.cos(arena.time * 0.045)) : null;
    if (modes.active) { modes.frame(paused && !net.on ? 0 : dt); requestAnimationFrame(loop); return; }
    if (G && G.tick && !paused) G.tick(dt);
    const sim = G && G.sim, run = sim && (G.phase === 'run' || G.phase === 'done' || G.phase === 'board');
    arena.frame(run ? sim : null, paused ? 0 : dt, run && G.ghost ? ghostAt(G.ghost, sim.t) : G && G.ghost ? ghostAt(G.ghost, 0) : null, 2, G && G.alpha != null ? G.alpha : 1);
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------ Verdrahtung
  // ------------------------------------------------------------ Hauptmenü: Aktionen und Info-Feld
  function onMenu(id) {
    if (id === 'netz') { Audio_.unlock(); lobby(); } else if (id === 'show' || id === 'train' || id === 'race' || id === 'burg') { Audio_.unlock(); setupView(id); $('bStart').focus({ preventScroll: true }); }
    else if (id === 'chars') { Audio_.unlock(); loadScene(S.tc); pickChar(0, 'menu'); }
    else if (id === 'pair') pair.open();
    else if (id === 'rules') { $('rules').hidden = false; $('rulesOk').focus({ preventScroll: true }); }
    else if (id === 'sound') { toggleSnd(); ui.menu.refresh(); }
    else if (id === 'home') location.href = '../';
  }
  const go = (id, l) => `<button class="btn green cm-go" data-go="${id}">${l} ▶</button>`;
  function panel(id) {
    const b = bests(), done = COURSES.filter((c, i) => b[i]).length;
    if (id === 'show') return `<h3>Show starten</h3><p>Die große Hindernis-Show: Vorrunde, Halbfinale und Finale – jedes Mal mit neu gemischten Hindernissen. Nur wer ins Ziel kommt, ist eine Runde weiter; am Ende gewinnt, wer die meisten Punkte hat.</p><div class="cm-stats"><div><b>1–4</b><small>Läufer</small></div><div><b>3</b><small>Parcours</small></div><div><b>${charGroups().reduce((a, g) => a + g.list.length, 0)}</b><small>Figuren</small></div></div>${go('show', 'Show einrichten')}`;
    if (id === 'race') return `<h3>Duell-Rennen</h3><p>Alle gleichzeitig auf der Strecke! Zu zweit bis viert mit geteiltem Bildschirm (Tastatur, Gamepads, Handys) oder gegen bis zu drei Computer-Gegner.</p><div class="cm-stats"><div><b>1–4</b><small>am Gerät</small></div><div><b>8</b><small>online</small></div><div><b>3</b><small>Rennen</small></div></div>${go('race', 'Rennen einrichten')}`;
    if (id === 'burg') return `<h3>Chaos-Burg</h3><p>Der freie Modus: Raus aus dem Studio, rein in den Burggraben. Acht verrückte Prüfungen mit freier 3D-Bewegung – von den Trittsteinen bis zum Sturm auf Graf Platsch.</p><div class="cm-stats"><div><b>8</b><small>Spiele</small></div><div><b>❤️❤️❤️</b><small>pro Tour</small></div><div><b>${Object.keys(store.get('fpBurg1', {})).length}/6</b><small>Bestzeiten</small></div></div>${go('burg', 'Zur Burg')}`;
    if (id === 'netz') return `<h3>🌐 Online spielen</h3><p>Bis zu 8 Leute, jeder am eigenen Gerät. Raum eröffnen, Link oder Code schicken – Mitspieler treten von überall bei. Für Duell-Rennen und Chaos-Burg.</p>${go('netz', 'Online-Raum')}`;
    if (id === 'train') return `<h3>Training</h3><p>Ein Parcours, so oft du willst. Deine Bestzeit wird gespeichert und läuft als Geist mit.</p><div class="cm-stats">${COURSES.map((c, i) => `<div><b>${b[i] ? fmtTime(b[i].t) : '–'}</b><small>${esc(c.name)}</small></div>`).join('')}</div><p class="h">${done ? `${done} von ${COURSES.length} Parcours geschafft.` : 'Noch keine Bestzeit – ab ins Ziel!'}</p>${go('train', 'Training wählen')}`;
    if (id === 'chars') { const c = charInfo(S.chars[0]); return `<h3>Läufer</h3><p>Wähle deine Figur: ${CHARS.length} Titanparcours-Läufer und Gaststars aus allen easygames – mit 3D-Vorschau zum Drehen.</p><div class="cm-stats"><div><b>${esc(c.n)}</b><small>${esc(c.role)}</small></div><div><b>${charGroups().reduce((a, g) => a + g.list.length, 0)}</b><small>Figuren</small></div><div><b>${charGroups().length}</b><small>Spiele</small></div></div>${go('chars', 'Figur wählen')}`; }
    if (id === 'pair') return `<h3>Handys als Pads</h3><p>QR-Code scannen oder Code eingeben, auch übers Internet: Jedes Handy wird das Steuer-Pad eines Läufers (bis zu 4) und meldet „Bereit".</p><p class="h">Ohne Handy spielt ihr abwechselnd an diesem Gerät.</p>${go('pair', 'Koppeln')}`;
    if (id === 'rules') return `<h3>So wird gespielt</h3><div class="cm-keys2">${touch ? '<span>🕹️ Stick</span><span>laufen</span><span>⤒ Springen</span><span>springen (länger halten = höher)</span><span>✊ Greifen</span><span>in der Luft festhalten</span>' : '<span><kbd>←</kbd><kbd>→</kbd> <kbd>A</kbd><kbd>D</kbd></span><span>laufen</span><span><kbd>Leertaste</kbd> <kbd>W</kbd></span><span>springen (länger halten = höher)</span><span><kbd>↓</kbd> <kbd>S</kbd> <kbd>Shift</kbd></span><span>ducken, mit Anlauf rutschen</span><span><kbd>E</kbd> <kbd>F</kbd> <kbd>X</kbd></span><span>greifen (Seil, Ringe, Stangen, Leisten)</span><span><kbd>Esc</kbd></span><span>Pause</span>'}<span>🎮 <kbd class="gp">L</kbd></span><span>laufen, nach unten ducken</span><span><kbd class="gp a">A</kbd> <kbd class="gp b">B</kbd> <kbd class="gp x">X</kbd></span><span>springen · ducken · greifen</span><span><kbd class="gp">☰</kbd></span><span>Start = Pause</span></div><p class="h">An Stangen, Seil, Ringen und Griffleisten musst du selbst zupacken: im Sprung in Griffweite die Greifen-Taste drücken. Verpasst = Wasser! Wer ins Wasser fällt, ist raus – dann zählt die Strecke.</p>${go('rules', 'Alle Regeln')}`;
    if (id === 'sound') return `<h3>Ton</h3><p>Musik und Effekte sind gerade <b>${snd ? 'an' : 'aus'}</b>.</p>${go('sound', snd ? 'Ton aus' : 'Ton an')}`;
    return `<h3>Alle Spiele</h3><p>Zurück zur Spielesammlung.</p>${go('home', 'Zur Sammlung')}`;
  }
  loadScene(0); arena.setView(view); viewUI(); document.documentElement.classList.toggle('fp-back', view === 'back'); show('menu');
  $('bPairSetup').onclick = () => { SFX.click(); pair.open(); };
  $('bSetBack').onclick = () => { SFX.click(); show('menu'); };
  $('bStart').onclick = () => { Audio_.unlock(); SFX.click(); start(S.mode); };
  $('bGMenu').onclick = () => pause(true);
  $('rulesOk').onclick = () => { $('rules').hidden = true; if (!$('menu').hidden) ui.menu.refresh(); };
  const voiceButton=document.createElement('button');voiceButton.type='button';voiceButton.id='fpVoice';voiceButton.className='ib';voiceButton.setAttribute('aria-label','Live-Kommentator umschalten');
  const top=$('bSnd').parentElement;top.insertBefore(voiceButton,$('bSnd'));
  function voiceUI(){$('bPVoice').textContent=commentator.on?'🎙️ Kommentator: an':'🔕 Kommentator: aus';$('bPVoice').disabled=!commentator.supported;voiceButton.textContent=commentator.on?'🎙️':'🔕';voiceButton.title=commentator.on?'Kommentator ausschalten':'Kommentator einschalten';voiceButton.setAttribute('aria-pressed',String(commentator.on));}
  voiceButton.onclick=()=>{commentator.setOn(!commentator.on);voiceUI();if(commentator.on)commentator.say('voice_on',{priority:true})};
  voiceButton.disabled=!commentator.supported;voiceUI();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)commentator.stop()});
  $('bSnd').onclick = toggleSnd; $('aSnd').onclick = toggleSnd; $('aMenu').onclick = () => pause(true);
  addEventListener('keydown', e => { if ((e.code === 'Escape' || e.code === 'KeyP') && !$('game').hidden && !pending && !paused) { e.preventDefault(); pause(true); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.phase === 'run' && !net.on) pause(true); });
  $('bPMus').onclick = () => { SFX.click(); Music.setOn(!Music.on); musUI(); }; const musUI = () => { $('bPMus').textContent = Music.on ? '🎵 Musik: an' : '🎵 Musik: aus'; }; musUI();
  // TikTok-Aktionen (tiktok.js) greifen nur über diese Schnittstelle ein
  const live = { get on() { return !!G && G.phase === 'run' && !paused; }, get burg() { const m = modes.active; return m && m.kind === 'burg' ? m : null; }, get sims() { const m = modes.active; return m ? (m.kind === 'race' ? m.sims() : []) : G && G.sim ? [G.sim] : []; }, get online() { return net.on; }, gast: modes.gaeste, big };
  window.__fp = { live, SFX, checkpoint, modes, net, film, inputs, Music, get paused() { return paused; }, lobby, get G() { return G; }, tips, input: () => readInput(), S, arena, COURSES, ui, vo: commentator, makeCourse, start, loadScene }; requestAnimationFrame(loop);
  await texDone; booting = false; ui.boot.ready(() => { show('menu'); ui.menu.show('show'); if (RAUM) { lobby.auto = RAUM; lobby(); } });
}
