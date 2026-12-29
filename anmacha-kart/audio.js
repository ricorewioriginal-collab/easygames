/* Kart Rush: Ton. Eigene Musikstücke und Soundeffekte als Audiodateien (assets/musik, assets/sfx; Werkzeuge: tools/kart-rush/musik.py, toene.py).
   Der Browser spielt nur ab und mischt – es wird nichts im Browser erzeugt. */
const AUD = (() => {
  const V = '?v=20261228', SFXN = 'back beep beep2 boom boost box bump click coin drop fogs gelaende got hit horn horn2 jubel lap mini1 mini2 mini3 motor1 motor2 pad quietsch rocket rolle schweb select shield slip smash splat stall swap throw thunder tick trick wall wind'.split(' ');
  const LAENGE = { menue: 68.57143, sonne: 73.84615, nacht: 87.27273, spuk: 66.66667, abenteuer: 76.8, eis: 68.57143, feuer: 72.91139, kosmos: 82.28571, oma: 70.58824, winter: 64.86486, battle: 46.82927 };
  const WELTMUSIK = { wiese: 'sonne', strand: 'sonne', gruft: 'spuk', fantasia: 'kosmos', neon: 'nacht', vulkan: 'feuer', eis: 'eis', dschungel: 'abenteuer', kosmos: 'kosmos', wueste: 'feuer', regenbogen: 'kosmos', herzportal: 'nacht', kristallsturm: 'eis', monsterfreunde: 'sonne', ahnenruinen: 'abenteuer', drachenflug: 'abenteuer', splitterwelten: 'kosmos', farbeninsel: 'sonne', zotik: 'abenteuer', taschi: 'spuk', aeru: 'kosmos', bunte: 'sonne', leuchtfeuer: 'nacht', sonnenhof: 'oma', ricopoly: 'nacht', wolken: 'eis', huepf: 'sonne', omamarkt: 'oma', omapark: 'oma', omamall: 'nacht', omastrand: 'sonne', omaxmas: 'winter', omagrusel: 'spuk', futurecity: 'nacht', sunsetdrive: 'nacht', regenbogenviertel: 'sonne' };
  let ac = null, master, busM, busF, ducker, muted = false, radioOn = false, vM = 0.7, vF = 0.85, cur = null, wunsch = null, letzte = false, eng = null; const buf = new Map(), last = {};
  try { muted = localStorage.getItem('akMute') === '1'; const v = JSON.parse(localStorage.getItem('akVol') || 'null'); if (v) { vM = v[0]; vF = v[1]; } } catch (e) { /* Standard */ }
  function ctx() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); master = ac.createGain(); master.gain.value = muted ? 0 : 1; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 8; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.18; master.connect(lim); lim.connect(ac.destination);
      busM = ac.createGain(); busF = ac.createGain(); ducker = ac.createGain(); busM.gain.value = vM * 0.62; busF.gain.value = vF; busM.connect(ducker); ducker.connect(master); busF.connect(master);
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac;
  }
  const decode = b => new Promise((r, j) => { const p = ctx().decodeAudioData(b, r, j); if (p && p.then) p.then(r, j); });
  const hole = url => { if (!buf.has(url)) buf.set(url, fetch(url + V).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); }).then(decode).catch(e => { buf.delete(url); throw e; })); return buf.get(url); };
  const S = {}; let geladen = null;
  const load = () => geladen || (geladen = Promise.all(SFXN.map(n => hole('assets/sfx/' + n + '.mp3').then(b => { S[n] = b; }).catch(() => {}))));
  function spiel(n, v = 1, rate = 1, at = 0, sperre = 0) {
    if (muted || !S[n] || !ac) return null; const t = ac.currentTime; if (sperre && last[n] && t - last[n] < sperre) return null; last[n] = t; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = S[n]; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); g.connect(busF); s.start(t + at); return s;
  }
  const z = (a = 0.06) => 1 + (Math.random() - 0.5) * 2 * a;
  const SFX = {
    click: () => spiel('click', 0.5), select: () => spiel('select', 0.6), tick: () => spiel('tick', 0.4, z(0.03), 0, 0.03), back: () => spiel('back', 0.5), beep: hi => spiel(hi ? 'beep2' : 'beep', 0.6), horn: k => spiel(k ? 'horn2' : 'horn', 0.4, 1, 0, 0.4),
    coin: n => spiel('coin', 0.5, 1 + Math.min(10, n || 0) * 0.02, 0, 0.03), box: () => spiel('box', 0.7), rolle: () => spiel('rolle', 0.25, z(0.15)), got: () => spiel('got', 0.6), boost: () => spiel('boost', 0.85, z(0.03), 0, 0.15), mini: t => spiel('mini' + Math.max(1, Math.min(3, t || 1)), 0.85), hit: () => spiel('hit', 0.9, z()),
    boom: () => spiel('boom', 0.9, z(), 0, 0.08), wall: () => spiel('wall', 0.6, z(0.1), 0, 0.12), pad: () => spiel('pad', 0.8, z(0.03), 0, 0.1), rocket: () => spiel('rocket', 0.7, z()), shield: () => spiel('shield', 0.65), lap: () => spiel('lap', 0.75), drop: () => spiel('drop', 0.6, z()), throw: () => spiel('throw', 0.7, z()), slip: () => spiel('slip', 0.8), smash: () => spiel('smash', 0.7, z(0.1), 0, 0.08), splat: () => spiel('splat', 0.55, z(0.1), 0, 0.08),
    thunder: () => spiel('thunder', 1), fogs: () => spiel('fogs', 0.7), bump: () => spiel('bump', 0.6, z(0.12), 0, 0.1), trick: () => spiel('trick', 0.7), swap: () => spiel('swap', 0.7), stall: () => spiel('stall', 0.8), finish: () => { spiel('jubel', 0.8); }, applause: () => spiel('jubel', 0.6), win: () => spiel('jubel', 0.8), intro: () => spiel('jubel', 0.35)
  };
  // ---- Motor des ersten Fahrers: zwei Schleifen (tief/hoch) überblendet, dazu Wind, Reifen und Gelände
  const schleife = n => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = S[n]; s.loop = true; s.loopStart = 0.15; s.loopEnd = S[n].duration - 0.3; g.gain.value = 0; s.connect(g); g.connect(busF); s.start(); return { s, g }; };
  function engine(on, sp, boost, drift, o) {
    if (!ac || !S.motor1 || !S.motor2) return; const t = ac.currentTime; if (!on || muted) { if (eng) for (const k in eng) eng[k].g.gain.setTargetAtTime(0, t, 0.08); return; }
    if (!eng) { if (!S.quietsch || !S.wind || !S.gelaende || !S.schweb) return; eng = {}; for (const n of ['motor1', 'motor2', 'wind', 'quietsch', 'gelaende', 'schweb']) eng[n] = schleife(n); } o = o || {};
    const set = (n, v, r) => { eng[n].g.gain.setTargetAtTime(v, t, 0.07); eng[n].s.playbackRate.setTargetAtTime(r, t, 0.08); }, u = Math.max(0, Math.min(1.5, sp)), gang = u < 0.3 ? u / 0.3 : u < 0.62 ? (u - 0.3) / 0.32 * 0.85 + 0.12 : (u - 0.62) / 0.6 * 0.8 + 0.2, h = Math.min(1, u * 1.5), tief = o.tief || 1, sw = o.schwebt ? 1 : 0;   // Gangwechsel hörbar
    set('motor1', (1 - h) * 0.2 * (1 - sw), (0.8 + gang * 0.75) * tief); set('motor2', (0.045 + h * 0.13) * (1 - sw), (0.62 + gang * 0.5 + u * 0.24 + (boost ? 0.16 : 0)) * tief); set('schweb', sw * (0.12 + u * 0.12), 0.8 + u * 0.9); set('wind', Math.max(0, u - 0.35) * 0.22, 0.8 + u * 0.5); set('quietsch', drift && !o.rough && !o.luft ? 0.1 + drift * 0.02 : 0, 0.86 + drift * 0.07); set('gelaende', o.rough && u > 0.15 && !o.luft ? 0.3 * Math.min(1, u * 2) : 0, 0.7 + u * 0.6);
  }
  // ---- Musik: ein Stück läuft, Wechsel wird überblendet; Dateien haben Vor- und Nachlauf für nahtlose Schleifen
  function stopp(m, d = 0.6) { if (!m) return; const t = ac.currentTime; m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(m.g.gain.value, t); m.g.gain.linearRampToValueAtTime(0, t + d); try { m.s.stop(t + d + 0.05); } catch (e) { /* schon aus */ } }
  function starten(n) {
    wunsch = n; if (muted || radioOn && n !== 'menue') { if (cur) { stopp(cur); cur = null; } return; } if (cur && cur.n === n) return; const alt = cur; cur = null; if (alt) stopp(alt); if (!n) return;
    hole('assets/musik/' + n + '.mp3').then(b => { if (wunsch !== n || muted || cur) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = 0.15; s.loopEnd = 0.15 + LAENGE[n]; g.gain.value = 0; g.gain.linearRampToValueAtTime(1, ac.currentTime + 0.35); s.connect(g); g.connect(busM); s.start(0, 0.15); cur = { n, s, g }; if (letzte) s.playbackRate.value = 1.06; for (const k of [...buf.keys()]) if (k.includes('musik/') && !k.includes('/' + n + '.') && !k.includes('/j_') && !k.includes('menue')) buf.delete(k); }).catch(() => {});
  }
  function jingle(n, v = 0.9) { if (muted) return; hole('assets/musik/' + n + '.mp3').then(b => { if (muted) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = v; s.connect(g); g.connect(busM); s.start(); const t = ac.currentTime; ducker; void t; }).catch(() => {}); }
  let modus = null, stueck = null;
  function bed(mode, welt) { modus = mode === 'off' ? null : mode; try { ctx(); } catch (e) { return; } if (mode === 'race') { letzte = false; stueck = welt === 'battle' ? 'battle' : welt && (WELTMUSIK[welt.id] || WELTMUSIK[welt.theme]) || 'sonne'; } starten(modus === 'menu' ? 'menue' : modus === 'race' ? stueck : null); }
  // Letzte Runde: kurzer Tusch, dann läuft die Musik schneller weiter
  function letzteRunde() { if (letzte || modus !== 'race') return; letzte = true; if (cur) { const t = ac.currentTime, g = cur.g.gain; g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.12, t + 0.1); g.setValueAtTime(0.12, t + 1.5); g.linearRampToValueAtTime(1, t + 2.1); cur.s.playbackRate.setValueAtTime(1.06, t + 1.4); } jingle('j_letzte', 0.9); }
  const ergebnis = pos => { jingle(pos === 1 ? 'j_sieg' : pos <= 3 ? 'j_ziel' : 'j_hinten', 0.95); };
  function setMute(m) { muted = m; try { localStorage.setItem('akMute', m ? '1' : '0'); } catch (e) { /* egal */ } if (master) master.gain.setTargetAtTime(m ? 0 : 1, ac.currentTime, 0.03); if (m) { engine(false); if (cur) { stopp(cur, 0.1); cur = null; } } else if (modus) { ctx(); starten(modus === 'menu' ? 'menue' : stueck); } }
  function vol(k, v) { if (v != null) { if (k === 'music') vM = v; else vF = v; if (ac) { busM.gain.setTargetAtTime(vM * 0.62, ac.currentTime, 0.03); busF.gain.setTargetAtTime(vF, ac.currentTime, 0.03); } try { localStorage.setItem('akVol', JSON.stringify([vM, vF])); } catch (e) { /* egal */ } } return k === 'music' ? vM : vF; }
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
  return { sfx: SFX, bed, engine, load, setMute, vol, letzteRunde, ergebnis, jingle, say: (t, d) => d && d(), setTts() {}, get muted() { return muted; }, tts: false, hasTts: false, unlock: () => { try { ctx(); load(); } catch (e) { /* kein Ton */ } }, radio(on) { radioOn = !!on; if (modus === 'race') starten(stueck); }, get stand() { return { modus, laeuft: cur && cur.n, sfx: Object.keys(S).length, zustand: ac && ac.state }; } };
})();
