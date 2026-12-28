// ZEITSPRUNG × TikTok LIVE – der Chat spielt mit.
// Kommentare kommen über ../stream-tiktok.js (Windows-App: direkt im Spielfenster, Browser/OBS: stream.html?game=zeitsprung&tiktok=1)
// an window.EasyGamesStream.onEvent. Die Ausgaben bleiben unverändert: Dieser Modus liegt als Schicht darüber, hält die Antwort des
// Studios bis zum Ablauf der Zeit zurück, wertet jede Chat-Antwort einzeln und liest die Lösung erst nach der Auflösung aus dem DOM.
//   duell = Studio gegen Chat (alle antworten gleichzeitig) · chat = der Chat spielt allein, die Mehrheit antwortet
// Punkte gibt es nur für Antworten. Geschenke lösen Show-Effekte für alle aus und kaufen keine Ranglisten-Punkte.
const LETTERS = 'ABCD', GOAL = 8, GRACE = 4000, BEST = 'eg-zst-live-best';   // BEST ohne „zs-“: Zuschauernamen nicht ins Cloud-Konto
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const norm = s => String(s ?? '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const cleanName = s => String(s || 'Jemand').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, 22) || 'Jemand';

// Chat-Text → Index der Antwort (oder -1). options = Antworttexte, slots = Zahl der Lücken im Zeitstrahl
export function parseAnswer(text, options, slots = 0) {
  const t = norm(text); if (!t) return -1;
  if (slots) { const m = /^(?:(?:antwort|platz|position|lucke|ich nehme|nehme|ich sage) )?(\d{1,2})$/.exec(t); return m && +m[1] >= 1 && +m[1] <= slots ? +m[1] - 1 : -1; }
  const opts = options.map(norm), exact = opts.indexOf(t); if (exact >= 0) return exact;
  const m = /^(?:(?:antwort|ich nehme|nehme|ich sage|ich tippe|tippe|es ist|definitiv|sicher) )*(?:([abcd])\1*|([1-4]))$/.exec(t);
  if (m) { const i = m[1] ? 'abcd'.indexOf(m[1]) : +m[2] - 1; return i < options.length ? i : -1; }
  const hits = opts.map((o, i) => o.length >= 4 && (' ' + t + ' ').includes(' ' + o + ' ') ? i : -1).filter(i => i >= 0);
  return hits.length === 1 ? hits[0] : -1;
}
// Punkte für eine richtige Antwort: 100 + bis zu 100 fürs Tempo + Serien-Bonus, mal Runden-Faktor
export function scoreAnswer(part, streak, mult) { return Math.round((100 + 100 * (1 - Math.min(1, Math.max(0, part))) + (streak >= 5 ? 100 : streak >= 3 ? 50 : 0)) * mult); }

export function createLive(h) {
  const { app, voice, sfx, toast, store } = h;
  const cfg = Object.assign({ time: 30, auto: 12, test: false }, store.get('live', {}));
  let mode = 'aus', on = false, viewers = new Map(), team = { studio: 0, chat: 0 }, backup = null, paused = false, ended = false, bypass = false, sims = [], doc = null, snap = {};
  let nextMult = 1, last = {}, finaleT = 0, interT = 0, wasOnline = null, tipI = 0;
  let R = blank();
  function blank() { return { key: '', phase: 'idle', votes: new Map(), options: [], slots: 0, t0: 0, end: 0, dur: 1, mult: 1, lock: -1, lockAt: 0, peek: false, shield: false, frozen: 0, nextAt: 0, ok: [], top: [], right: 0, tick: 0 }; }

  // ---------- Verbindung ----------
  function bridge() { try { if (window.EG_TIKTOK) return window.EG_TIKTOK; } catch (_) {} try { if (parent !== window && parent.EG_TIKTOK) return parent.EG_TIKTOK; } catch (_) {} return null; }
  const online = () => { try { return !!bridge()?.online?.(); } catch (_) { return false; } };
  const isSetup = () => { try { return !!window.EG_TIKTOK_EMBED?.setup || new URLSearchParams(parent.location.search).get('setup') === '1'; } catch (_) { return false; } };

  // ---------- Bestenliste über alle Streams (nur auf diesem Gerät) ----------
  function best() { try { return JSON.parse(localStorage.getItem(BEST)) || {}; } catch (_) { return {}; } }
  function saveBest(b) { try { localStorage.setItem(BEST, JSON.stringify(Object.fromEntries(Object.entries(b).sort((x, y) => y[1].p - x[1].p).slice(0, 300)))); } catch (_) {} }

  const ranking = () => [...viewers.values()].filter(v => v.pts > 0).sort((a, b) => b.pts - a.pts || b.ok - a.ok);
  function viewer(user, pf, test) {
    const key = (test ? 'test:' : '') + String(pf?.handle || user).toLowerCase();
    let v = viewers.get(key);
    if (!v) { if (viewers.size >= 5000) return null; v = { key, test: !!test, pts: 0, streak: 0, ok: 0, n: 0 }; viewers.set(key, v); }
    v.name = cleanName(user); if (/^https:\/\//.test(pf?.pic || '')) v.pic = pf.pic;
    return v;
  }
  function avatar(v) {
    const a = el('span', 'lv-av'), ini = () => { a.replaceChildren(document.createTextNode([...v.name][0].toUpperCase())); };
    if (v.pic) { const i = el('img'); i.alt = ''; i.referrerPolicy = 'no-referrer'; i.onerror = ini; i.src = v.pic; a.append(i); } else ini();
    return a;
  }

  // ---------- Runde ----------
  const shown = e => !!e && !e.classList.contains('hidden');
  const targets = () => !doc ? [] : [...doc.querySelectorAll(shown(doc.getElementById('timelineWrap')) ? '#timeline .slot' : '#quizOptions button')];
  const label = i => R.slots ? String(i + 1) : LETTERS[i];
  const now = () => Date.now();
  const playing = () => on && app.view === 'show' && !ended;

  function sync(d, s) {
    doc = d; snap = s; if (!on || !s.inGame || ended) return;
    if (s.solved) { if (R.key && ['open', 'grace', 'studio'].includes(R.phase)) reveal(); return; }
    const list = targets(), slots = shown(d.getElementById('timelineWrap')) ? list.length : 0;
    const key = [s.round, d.getElementById('mysteryTitle')?.textContent, d.getElementById('questionTitle')?.textContent, slots || list.map(b => b.lastChild?.textContent).join('|')].join('¦');
    if (!list.length || key === R.key) return;
    openRound(key, list, slots);
  }
  function openRound(key, list, slots) {
    sims.forEach(clearTimeout); sims = [];
    if (['open', 'grace'].includes(R.phase)) nextMult = Math.max(nextMult, R.mult);   // „Anderes Ereignis“: Bonus bleibt
    const media = shown(doc.getElementById('playMusic')) ? 15 : 0;   // Song- und Clip-Runden brauchen Zeit zum Hören
    R = Object.assign(blank(), { key, phase: 'open', slots, options: slots ? list.map((_, i) => String(i + 1)) : list.map(b => b.lastChild?.textContent || ''), t0: now(), dur: (cfg.time + media) * 1000, mult: nextMult });
    R.end = R.t0 + R.dur; nextMult = 1;
    if (R.mult > 1) stamp(R.mult + '× PUNKTE');
    doc.documentElement.dataset.lvKind = slots || /ZEITSTRAHL|TRAILER|MUSIK/.test(snap.mode) && !/KENNST DU|KENNT DIESEN/.test(doc.getElementById('mysteryTitle')?.textContent) ? 'event' : 'quiz'; scrollUp();
    if (cfg.test) simulate();
    draw();
  }
  const scrollUp = () => { try { doc.defaultView.scrollTo(0, 0); } catch (_) {} };
  function onChat(ev, pf, test) {
    if (!on || !['show', 'interlude'].includes(app.view)) return false;
    const word = norm(ev.text);
    try { if (word && word === norm(bridge()?.config?.().bombWord)) return false; } catch (_) {}   // Rettungswort der Bombe
    if (/^(punkte|score|rang|platz)$/.test(word)) { rankCard(ev.user, pf, test); return true; }
    if (!playing() || paused || !['open', 'grace'].includes(R.phase)) return true;
    if (now() - R.t0 < 1200) return true;   // TikTok kommt verzögert an: das war noch die alte Frage
    const i = parseAnswer(ev.text, R.options, R.slots); if (i < 0) return true;
    const v = viewer(ev.user || 'Jemand', pf, test); if (!v || R.votes.has(v.key)) return true;   // die erste Antwort zählt
    R.votes.set(v.key, { v, i, t: now() }); pop(v); draw();
    return true;
  }
  function tally() { const c = R.options.map(() => 0), first = R.options.map(() => Infinity); for (const x of R.votes.values()) { c[x.i]++; first[x.i] = Math.min(first[x.i], x.t); } return { c, lead: R.votes.size ? c.reduce((b, n, i) => n > c[b] || n === c[b] && first[i] < first[b] ? i : b, 0) : -1 }; }

  // Antwort in der Ausgabe anklicken – ab hier läuft alles wie im normalen Spiel
  function submit(i) { const t = targets()[i]; if (!t) return; bypass = true; try { t.click(); } finally { bypass = false; } }
  function resolve() {
    if (!playing() || !['open', 'grace', 'studio'].includes(R.phase)) return;
    if (mode === 'chat') {
      const { lead } = tally();
      if (lead < 0) { R.phase = 'open'; R.t0 = now(); R.end = R.t0 + R.dur; toast('Noch keine Antwort aus dem Chat – die Uhr läuft noch einmal.'); return draw(); }
      return submit(lead);
    }
    if (R.lock >= 0) return submit(R.lock);
    if (R.phase !== 'studio') { R.phase = 'studio'; sfx.sting(); toast('Der Chat ist fertig – Studio, eure Antwort!'); draw(); }
  }
  function lockIn(target) {
    const i = targets().indexOf(target); if (i < 0) return;
    if (now() < R.frozen) return toast('❄️ Eingefroren! Gleich geht es weiter.');
    if (R.lock === i) { if (now() - R.lockAt > 1200) resolve(); return; }
    R.lock = i; R.lockAt = now(); markLock(); draw();
    toast(`🔒 ${label(i)} eingeloggt. Noch einmal drücken löst sofort auf.`);
  }
  function markLock() { targets().forEach((b, i) => b.classList.toggle('zs-locked', i === R.lock)); }

  function reveal() {
    sims.forEach(clearTimeout); sims = [];
    const list = targets(), tl = doc.getElementById('timeline');
    const ok = R.slots ? String(tl.dataset.ok ?? '').split(',').filter(x => x !== '').map(Number) : list.map((b, i) => b.classList.contains('correct') ? i : -1).filter(i => i >= 0);
    scrollUp(); R.ok = ok; R.phase = 'reveal'; R.nextAt = cfg.auto ? now() + cfg.auto * 1000 : 0;
    const b = best(), rights = [];
    for (const x of R.votes.values()) {
      const v = x.v, good = ok.includes(x.i); v.n++;
      if (good) { v.ok++; v.streak++; x.pts = scoreAnswer((x.t - R.t0) / R.dur, v.streak, R.mult); rights.push(x); }
      else { if (!R.shield) v.streak = 0; x.pts = 10; }
      v.pts += x.pts;
      if (!v.test) { const e = b[v.key] ||= { p: 0, w: 0 }; e.n = v.name; e.p += x.pts; }
    }
    if ([...R.votes.values()].some(x => !x.v.test)) saveBest(b);
    R.right = rights.length; R.top = rights.sort((x, y) => x.t - y.t).slice(0, 3);
    const { lead } = tally(), chatGood = lead >= 0 && ok.includes(lead);
    if (mode === 'duell') { if (snap.good) team.studio++; if (chatGood) team.chat++; if (chatGood && !snap.good) { app.studio?.burst(); sfx.applause(); } }
    if (R.top[0]) voice.say(`Am schnellsten im Chat war ${R.top[0].v.name}!`);
    draw();
    if (!app.marathon && (snap.finished || mode === 'duell' && Math.max(team.studio, team.chat) >= GOAL)) { R.nextAt = 0; finaleT = setTimeout(finale, 5000); }
  }

  let lastTick = now();
  setInterval(() => {
    const t = now(), dt = t - lastTick; lastTick = t;
    const c = online(); if (c !== wasOnline) { wasOnline = c; status(); if (on) draw(); }
    if (!on) return;
    if (paused || h.busy() || app.view !== 'show') { R.t0 += dt; R.end += dt; R.votes.forEach(x => { x.t += dt; }); if (R.nextAt) R.nextAt += dt; return; }
    if (R.phase === 'open') {
      const s = Math.ceil((R.end - t) / 1000); if (s !== R.tick) { R.tick = s; if (s <= 5 && s > 0) sfx.move(); }
      if (t >= R.end) { R.phase = 'grace'; draw(); }
    } else if (R.phase === 'grace' && t >= R.end + GRACE) resolve();
    else if (R.phase === 'reveal' && R.nextAt && t >= R.nextAt && !(voice.speaking() && t < R.nextAt + 8000)) { R.nextAt = 0; const n = doc?.getElementById('next'); if (shown(n)) n.click(); }
    clock();
  }, 200);

  // ---------- Anzeige ----------
  const panel = $('livePanel');
  let drawQ = 0; function draw() { if (!drawQ) drawQ = setTimeout(() => { drawQ = 0; render(); }, 60); }   // bei vielen Kommentaren höchstens ~16 Bilder/s
  function clock() {
    const p = R.phase, s = Math.max(0, Math.ceil((R.end - now()) / 1000));
    $('lvClock').textContent = p === 'open' ? s : p === 'grace' ? '⏳' : p === 'studio' ? '🎙' : p === 'reveal' ? (R.nextAt ? Math.max(0, Math.ceil((R.nextAt - now()) / 1000)) : '✓') : '–';
    panel.style.setProperty('--p', p === 'open' ? Math.max(0, Math.min(1, (R.end - now()) / R.dur)) : p === 'reveal' && R.nextAt ? Math.max(0, (R.nextAt - now()) / (cfg.auto * 1000)) : 0);
    panel.classList.toggle('hurry', p === 'open' && s <= 5);
  }
  function render() {
    panel.hidden = !on || app.view !== 'show'; body(); if (panel.hidden) return;
    const n = R.votes.size, p = R.phase;
    panel.dataset.phase = p;
    $('lvConn').className = online() ? 'on' : cfg.test ? 'test' : ''; $('lvConn').textContent = online() ? 'LIVE' : cfg.test ? 'TEST' : 'NICHT VERBUNDEN';
    $('lvHead').textContent = p === 'reveal' ? (n ? `${R.right} von ${n} richtig` : 'Keine Chat-Antwort') : p === 'studio' ? 'Studio, eure Antwort!' : p === 'grace' ? 'Letzte Antworten …' : R.slots ? `Schreib 1 bis ${R.slots}` : 'Schreib A, B, C oder D';
    $('lvSub').textContent = p === 'reveal' ? (R.ok.length ? `Lösung: ${R.ok.map(label).join(' oder ')}` : '') : `${n} ${n === 1 ? 'Antwort' : 'Antworten'}${mode === 'duell' ? R.lock >= 0 ? ' · Studio eingeloggt 🔒' : ' · Studio überlegt' : ''}`;
    const badges = [R.mult > 1 && `${R.mult}× Punkte`, R.shield && '🛡 Serien-Schutz', now() < R.frozen && '❄️ Studio eingefroren', paused && '⏸ Pause'].filter(Boolean);
    $('lvBadges').textContent = badges.join(' · '); $('lvBadges').hidden = !badges.length;
    $('lvDuel').hidden = mode !== 'duell';
    $('lvStudio').textContent = team.studio; $('lvChat').textContent = team.chat;
    // Balken bleiben geheim bis zur Auflösung (oder bis ein Geschenk die Chat-Stimmung zeigt)
    const bars = $('lvBars'); bars.classList.toggle('many', R.options.length > 4); const show = p === 'reveal' || R.peek; bars.hidden = !show;
    if (show) { const { c } = tally(); bars.replaceChildren(...c.map((x, i) => { const pc = n ? Math.round(x / n * 100) : 0, b = el('div', p === 'reveal' && R.ok.includes(i) ? 'ok' : ''); b.style.setProperty('--w', pc + '%'); b.append(el('b', '', label(i)), el('span', '', pc + ' %')); return b; })); }
    const top = $('lvTop'), rows = p === 'reveal' && R.top.length ? R.top.map((x, i) => [['⚡', '2.', '3.'][i], x.v, '+' + x.pts]) : ranking().slice(0, 3).map((v, i) => [['🥇', '🥈', '🥉'][i], v, v.pts + (v.streak >= 3 ? ' 🔥' + v.streak : '')]);
    $('lvTopTitle').textContent = p === 'reveal' && R.top.length ? 'SCHNELLSTE RICHTIGE' : 'BESTE IM CHAT'; $('lvTopBox').hidden = !rows.length;
    top.replaceChildren(...rows.map(([m, v, pts]) => { const li = el('li'); li.append(el('i', '', m), avatar(v), el('span', '', v.name), el('b', '', pts)); return li; }));
    $('lvResolve').hidden = !['open', 'grace'].includes(p); $('lvPause').textContent = paused ? '▶ Weiter' : '⏸ Pause';
    tip(); clock();
    if (doc) doc.documentElement.style.setProperty('--lv-h', panel.offsetHeight + 'px');   // Hochformat: Platz für das Pult über der Frage
  }
  function body() { document.body.classList.toggle('live-on', on && app.view === 'show'); if (doc) doc.documentElement.classList.toggle('zs-live', on); }
  function pop(v) { const box = $('lvPops'); if (box.children.length >= 9) box.firstChild.remove(); box.append(avatar(v)); }
  function tip() {
    const b = bridge(); let list; try { list = b?.config?.().games?.zeitsprung?.gifts; } catch (_) {}
    const gifts = (list || LIVE_DEFAULTS.gifts).filter(g => /game:/.test(g.action || '')).map(g => `${g.icon || '🎁'} ${g.gift}: ${g.label}`);
    const tips = ['Die erste Antwort zählt, schnell sein bringt Bonus', 'Schreib „Punkte“ für deinen Rang', ...gifts]; $('lvTip').textContent = tips[tipI % tips.length];
  }
  setInterval(() => { tipI++; if (on && !panel.hidden) tip(); }, 5000);
  function stamp(text) { const s = el('div', 'lv-stamp', text); $('liveFx').append(s); setTimeout(() => s.remove(), 1900); }
  function card(v, text) { const box = $('liveCards'), c = el('div', 'lv-card'), t = el('span'); t.append(el('b', '', v.name), document.createTextNode(' ' + text)); c.append(avatar(v), t); box.append(c); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => c.remove(), 4800); }
  function rankCard(user, pf, test) {
    const k = 'rang:' + (pf?.handle || user); if (now() - (last[k] || 0) < 10000) return; last[k] = now();
    const v = viewer(user, pf, test); if (!v) return; const i = ranking().indexOf(v); card(v, i < 0 ? 'hat noch keine Punkte – antworte mit!' : `ist auf Platz ${i + 1} mit ${v.pts} Punkten`);
  }

  // ---------- Finale ----------
  function finale() {
    clearTimeout(finaleT); if (!on || ended) return; ended = true; R.phase = 'idle'; sims.forEach(clearTimeout);
    const r = ranking(), champ = r[0], t = team;
    $('lfTitle').textContent = mode === 'chat' ? 'DER CHAT HAT ES GESCHAFFT!' : t.chat > t.studio ? 'DER CHAT GEWINNT!' : t.chat < t.studio ? 'DAS STUDIO GEWINNT!' : 'UNENTSCHIEDEN!';
    $('lfScore').textContent = mode === 'duell' ? `Studio ${t.studio} : ${t.chat} Chat` : '';
    $('lfPodium').replaceChildren(...[1, 0, 2].filter(i => r[i]).map(i => { const d = el('div', 'p' + (i + 1)); d.append(el('i', '', ['👑', '🥈', '🥉'][i]), avatar(r[i]), el('b', '', r[i].name), el('span', '', `${r[i].pts} Punkte · ${r[i].ok}/${r[i].n} richtig`)); return d; }));
    $('lfRest').replaceChildren(...r.slice(3, 10).map((v, i) => { const li = el('li'); li.append(el('i', '', (i + 4) + '.'), el('span', '', v.name), el('b', '', v.pts)); return li; }));
    $('lfNone').hidden = !!champ;
    if (champ && !champ.test) { const b = best(), e = b[champ.key]; if (e) { e.w++; saveBest(b); } }
    $('lfGo').hidden = !!app.marathon || !!snap.finished; $('lfClose').hidden = !app.marathon;
    $('liveFinal').hidden = false; app.studio?.burst(); sfx.fanfare(); draw();
    if (champ) voice.say(`Chat-Champion des Abends ist ${champ.name} mit ${champ.pts} Punkten!`);
    h.focus();
  }

  // ---------- Geschenke, Likes und Follows ----------
  const live = () => playing() && ['open', 'grace'].includes(R.phase);
  function boost(m) { if (live() && R.mult < m) R.mult = m; else if (nextMult < m) nextMult = m; else return false; stamp(m + '× PUNKTE'); return true; }
  const ACTS = [
    ['applaus', '👏', 'Applaus & Konfetti', 4, () => { app.studio?.burst(); sfx.applause(); return 'bringt das Studio zum Jubeln!'; }],
    ['zeit', '⏱️', '+10 Sekunden', 8, () => { if (!live()) return false; if (R.phase === 'grace') { R.phase = 'open'; R.end = now(); } R.end += 10000; R.dur += 10000; stamp('+10 SEKUNDEN'); return 'schenkt allen 10 Sekunden!'; }],
    ['schild', '🛡️', 'Serien-Schutz für alle', 10, () => { if (!live() || R.shield) return false; R.shield = true; return 'schützt in dieser Runde alle Serien!'; }],
    ['stimmung', '📊', 'Chat-Stimmung zeigen', 10, () => { if (!live() || R.peek) return false; R.peek = true; return 'deckt die Chat-Stimmung auf!'; }],
    ['eis', '❄️', 'Studio einfrieren (8 s)', 20, () => { if (!live() || mode !== 'duell') return false; R.frozen = now() + 8000; setTimeout(draw, 8100); stamp('❄️ EINGEFROREN'); return 'friert das Studio 8 Sekunden ein!'; }],
    ['doppelt', '✌️', 'Doppelte Punkte', 10, () => boost(2) && 'verdoppelt die Punkte für alle!'],
    ['blitz', '⚡', 'Blitzrunde: halbe Zeit, doppelte Punkte', 20, () => { if (!live() || R.phase !== 'open' || R.end - now() < 6000) return false; R.end = now() + (R.end - now()) / 2; R.mult = Math.max(2, R.mult); stamp('⚡ BLITZRUNDE'); return 'startet eine Blitzrunde!'; }],
    ['dreifach', '🌌', 'Dreifache Punkte', 15, () => boost(3) && 'verdreifacht die Punkte für alle!'],
    ['gruss', '💖', 'Begrüßung im Studio', 2, () => 'ist im Studio. Schön, dass du da bist!']
  ];
  const LIVE_DEFAULTS = {
    legend: 'off', top: false, feed: false, mode: 'chaos', cooldown: 0,
    gifts: [['Rose', '🌹', 'applaus', 'Applaus'], ['Finger Heart', '🫰', 'zeit', '+10 Sekunden'], ['Perfume', '🧴', 'schild', 'Serien-Schutz'], ['Doughnut', '🍩', 'stimmung', 'Chat-Stimmung'], ['Paper Crane', '🕊️', 'eis', 'Studio einfrieren'],
      ['Hand Heart', '🫶', 'doppelt', 'Doppelte Punkte'], ['Money Gun', '💸', 'blitz', 'Blitzrunde'], ['Galaxy', '🌌', 'dreifach', 'Dreifache Punkte']].map(([gift, icon, a, label]) => ({ gift, icon, action: 'game:' + a, label })),
    likes: { every: 500, action: 'game:doppelt', label: 'Doppelte Punkte' },
    follow: 'game:gruss', share: 'game:gruss', sub: 'game:gruss+game:applaus', join: ''
  };
  window.EasyGamesStream = {
    actions: ACTS.map(([id, icon, label, cd, f]) => ({ id, icon, label, run(user, pf) {
      if (!on || app.view !== 'show' || ended || now() - (last[id] || 0) < cd * 1000) return false;
      const text = f(); if (!text) return false;
      last[id] = now(); card({ name: cleanName(user), pic: /^https:\/\//.test(pf?.pic || '') ? pf.pic : '' }, text); draw(); return true;
    } })),
    // Die LIVE-Belegung gilt nur, solange der LIVE-Modus läuft (und in den TikTok-Einstellungen); sonst bleibt alles wie gewohnt.
    get defaults() { return on || isSetup() ? LIVE_DEFAULTS : {}; },
    onEvent: (ev, pf) => ev?.type === 'chat' && onChat(ev, pf, false)
  };

  // ---------- Test-Zuschauer ----------
  const NAMES = ['Mia', 'Leon', 'Sternchen', 'DJ Toni', 'Kiki', 'Bärbel', 'Max_90', 'Luna', 'Oma Inge', 'Jonas', 'Pixel', 'Nele', 'Sam', 'Rocky', 'Fee', 'Cem', 'Alina', 'Paul', 'Zoe', 'Mo'];
  function simulate() { const fav = Math.floor(Math.random() * R.options.length); NAMES.forEach(name => { if (Math.random() < .12) return; sims.push(setTimeout(() => onChat({ user: name, text: label(Math.random() < .4 ? fav : Math.floor(Math.random() * R.options.length)) }, null, true), 1500 + Math.random() * Math.min(R.dur * .8, 22000))); }); }

  // ---------- Einstellungen ----------
  const dlg = $('liveSettings');
  function status() {
    const c = online(), s = $('lsStatus'); s.className = 'ls-status' + (c ? ' on' : '');
    s.textContent = c ? '● TikTok ist verbunden. Der Chat kann mitspielen.' : bridge() ? '○ Die Brücke antwortet nicht. Starte sie in der Windows-App unter „🎁 TikTok LIVE“ mit „Verbinden“.' : '○ Nicht verbunden. Öffne ZEITSPRUNG in der Windows-App: erst „🎁 TikTok LIVE“ und „Verbinden“, dann das Spiel starten.';
  }
  function openSettings() {
    status(); $('lsMode').value = mode === 'aus' ? 'duell' : mode; $('lsTime').value = cfg.time; $('lsAuto').value = cfg.auto; $('lsTest').checked = cfg.test;
    const top = Object.values(best()).sort((a, b) => b.p - a.p).slice(0, 10);
    $('lsBest').replaceChildren(...top.map((e, i) => { const li = el('li'); li.append(el('i', '', (i + 1) + '.'), el('span', '', (e.w ? '👑'.repeat(Math.min(3, e.w)) + ' ' : '') + e.n), el('b', '', e.p)); return li; }));
    $('lsBestBox').hidden = !top.length; $('lsReset').textContent = 'Liste leeren'; $('lsReset').dataset.sure = '';
    $('lsGo').hidden = on; dlg.hidden = false; h.focus();
  }
  function closeSettings() { dlg.hidden = true; h.focus(); }
  function setMode(m) { mode = ['duell', 'chat'].includes(m) ? m : 'aus'; $('optLive').value = mode; document.body.dataset.live = mode; }
  const keep = () => store.set('live', cfg);
  $('lsMode').onchange = e => { if (!on) setMode(e.target.value); };
  $('lsTime').onchange = e => { cfg.time = +e.target.value; keep(); }; $('lsAuto').onchange = e => { cfg.auto = +e.target.value; keep(); };
  $('lsTest').onchange = e => { cfg.test = e.target.checked; keep(); if (cfg.test && live()) simulate(); draw(); };
  $('lsClose').onclick = closeSettings; dlg.onclick = e => { if (e.target === dlg) closeSettings(); };
  $('lsGo').onclick = () => { setMode($('lsMode').value); dlg.hidden = true; h.prepare(); };
  $('lsReset').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Wirklich leeren?'; return; } try { localStorage.removeItem(BEST); } catch (_) {} openSettings(); };
  $('optLive').onchange = e => setMode(e.target.value);
  $('lvResolve').onclick = resolve; $('lvPause').onclick = () => { paused = !paused; draw(); }; $('lvSettings').onclick = openSettings;
  $('lfAgain').onclick = () => { $('liveFinal').hidden = true; h.restart(); };
  $('lfMenu').onclick = () => { $('liveFinal').hidden = true; h.menu(); };
  $('lfClose').onclick = () => { $('liveFinal').hidden = true; h.focus(); };
  $('lfGo').onclick = () => { $('liveFinal').hidden = true; ended = false; team = { studio: 0, chat: 0 }; R.phase = 'reveal'; R.nextAt = now() + 800; draw(); h.focus(); };

  function begin() {
    end(); if (mode === 'aus') return;
    on = true; viewers = new Map(); team = { studio: 0, chat: 0 }; R = blank(); nextMult = 1; last = {}; $('lvPops').replaceChildren();
    if (mode === 'chat') { backup = app.players; app.players = [{ name: 'Chat', figure: app.players[0]?.figure || 'mage' }]; }
    if (!online() && !cfg.test) toast('TikTok ist noch nicht verbunden. Zum Ausprobieren unter 🎵 Test-Zuschauer einschalten.');
    try { bridge()?.refresh?.(); } catch (_) {}
  }
  function end() {
    clearTimeout(finaleT); clearTimeout(interT); sims.forEach(clearTimeout); sims = [];
    const was = on; on = false; ended = false; paused = false; R = blank(); $('liveFinal').hidden = true;
    if (backup) { app.players = backup; backup = null; }
    panel.hidden = true; body(); if (was) try { bridge()?.refresh?.(); } catch (_) {}
  }
  function attach(d) {
    doc = d; const css = d.createElement('link'); css.rel = 'stylesheet'; css.href = '../zeitsprung/tiktok-embed.css'; d.head.append(css);
    if (on) d.documentElement.classList.add('zs-live');
    d.addEventListener('click', e => {
      if (!playing() || bypass || !['open', 'grace', 'studio'].includes(R.phase)) return;
      const t = e.target.closest?.('#quizOptions button, #timeline .slot'); if (!t) return;
      if (mode === 'duell' && R.phase === 'studio') return;   // Chat ist fertig: direkt auflösen
      e.preventDefault(); e.stopImmediatePropagation();
      if (mode === 'chat') toast('Hier antwortet der Chat. „Auflösen“ beendet die Runde vorzeitig.'); else lockIn(t);
    }, true);
  }
  setMode('aus');
  return { begin, end, attach, sync, finale, openSettings, closeSettings, view() { if (app.view !== 'interlude') clearTimeout(interT); draw(); }, on: () => on, chatOnly: () => on && mode === 'chat',
    interlude(go) { clearTimeout(interT); if (on && cfg.auto) interT = setTimeout(() => { if (on && app.view === 'interlude' && !h.busy()) go(); }, 12000); } };
}
