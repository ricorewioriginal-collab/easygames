/* RicoReWi World – Leben wie in RicoLife: 7 Bedürfnisse, Stimmungen und Emotion, 12 Fähigkeiten, Objekt-Aktionen
 * (Schlafen, Kochen, Duschen, Fernsehen, Musik machen …), Berufe mit Schichten (RicoReWi Radio, Café), Zufallsereignisse
 * mit Entscheidungen und soziale Handlungen mit den Bewohnern. Daten: data/life.json (übernommen aus RicoLife 3D).
 * Alles läuft in Echtzeit, aber gemächlich; in den Einstellungen lassen sich die Bedürfnisse verlangsamen oder abschalten. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const NEEDS = [['hunger', 'Hunger', '🍔'], ['energy', 'Energie', '⚡'], ['hygiene', 'Hygiene', '🚿'], ['bladder', 'Blase', '🚽'], ['social', 'Soziales', '💬'], ['fun', 'Spaß', '🎉'], ['comfort', 'Komfort', '🛋️']];
  // Abnahme je Sekunde (RicoLife je Spielminute × 0,25): Hunger leer nach ~1,5 h, Blase nach ~50 min
  const BASE = { hunger: 0.075, energy: 0.055, hygiene: 0.05, bladder: 0.14, social: 0.045, fun: 0.065, comfort: 0.05 };
  const EMO_ICON = { fine: '🙂', happy: '😊', sad: '😢', love: '🥰', tense: '😣', focused: '🧐', inspired: '💡', angry: '😠', embarrassed: '😳', tired: '🥱', playful: '😜', confident: '😎' };
  const EMO_NAME = { fine: 'Ausgeglichen', happy: 'Glücklich', sad: 'Traurig', love: 'Verliebt', tense: 'Angespannt', focused: 'Konzentriert', inspired: 'Inspiriert', angry: 'Wütend', embarrassed: 'Verlegen', tired: 'Müde', playful: 'Verspielt', confident: 'Selbstbewusst' };
  // Arbeitsorte der Berufe in RicoReWi World
  const WORK = { gastro: { area: 'city', x: 15, z: -22, r: 9, place: 'Café am Platz (Stadt)' }, medien: { area: 'club:ricorewi', place: 'RicoReWi-Radio-Club' } };
  const ANIM_MAP = { dance: 'dance', punch: 'punch', pushups: 'push', yoga: 'ninja', swim: 'swim', play: 'arms', swing: 'arms', guitar: 'arms' };

  let C, L = null, dataP = null, evBusy = false;
  const st = () => C.S.life;
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const now = () => Date.now();

  function load() {
    if (!dataP) dataP = fetch('data/life.json').then(r => r.json()).then(d => {
      L = d; L.obj = new Map(d.objects.map(o => [o.id, o])); L.int = new Map(d.ints.map(i => [i.id, i])); L.mood = new Map(d.moodlets.map(m => [m.id, m]));
      return d;
    });
    return dataP;
  }
  function defaults() {
    const s = C.S;
    s.life = Object.assign({ needs: {}, moods: [], xp: {}, job: null, rel: {}, evAt: now() + 6 * 60000, speed: 1, evSeen: {} }, s.life || {});
    for (const [n] of NEEDS) if (typeof s.life.needs[n] !== 'number') s.life.needs[n] = 80;
  }

  // ---------------------------------------------------------------- Werte
  const lvOf = xp => { let l = 0; const T = L ? L.skillXp : [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000]; while (l < 10 && xp >= T[l + 1]) l++; return l; };
  const skillLv = id => lvOf(st().xp[id] || 0);
  function addXp(id, n, quiet) {
    if (!id || !n || !L || !L.skills[id]) return;
    const emo = emotion(); if (emo === 'focused' || emo === 'inspired') n *= 1.25;
    const before = skillLv(id); st().xp[id] = (st().xp[id] || 0) + n; const after = skillLv(id);
    if (after > before) {
      const sk = L.skills[id], un = sk.unlocks && sk.unlocks[after];
      C.toast(sk.icon + ' ' + sk.name + ' Stufe ' + after + '!' + (un ? ' Neu: ' + un : ''), 4200); addMood('skillup'); C.spark(after * 2); C.sfx(880);
    } else if (!quiet) C.save();
  }
  function addNeeds(o, f) {
    const n = st().needs; for (const k in o) if (k in n) n[k] = clamp(n[k] + o[k] * (f == null ? 1 : f), 0, 100);
  }
  function addMood(id, hours) {
    const m = L && L.mood.get(id); if (!m) return;
    const s = st(); s.moods = s.moods.filter(x => x.id !== id);
    s.moods.push({ id, until: now() + Math.max(0.15, (hours || m.hours || 2) * 0.25) * 3600000 });   // eine Spielstunde ≈ 15 Minuten
    if (m.power >= 2 && !C.G.panel) C.toast(EMO_ICON[m.emo] + ' ' + m.text, 2200);
    hudDraw();
  }
  function emotion() {
    if (!L) return 'fine';
    const s = st(), w = {};
    for (const x of s.moods) { const m = L.mood.get(x.id); if (m) w[m.emo] = (w[m.emo] || 0) + m.power; }
    let best = 'fine', bv = 1.5; for (const k in w) if (w[k] > bv) { bv = w[k]; best = k; }
    return best;
  }
  const NEED_MOOD = { hunger: [['starving', 8], ['hungry', 25], ['fullbelly', 101, 92]], energy: [['exhausted', 8], ['sleepy', 22]], hygiene: [['stinky', 18]], bladder: [['bladder', 15]], social: [['lonely', 15]], fun: [['bored', 15]], comfort: [['uncomfortable', 12]] };

  // ---------------------------------------------------------------- Takt
  let acc = 0, hudT = 0;
  function tick(dt) {
    if (!L || !C.S.life) return;
    const s = st(), G = C.G;
    acc += dt; hudT -= dt;
    if (acc >= 1) {
      const k = 0.25 * (s.speed == null ? 1 : s.speed), a = G.act;
      for (const n in BASE) {
        if (!k) break;
        if (a && a.int && a.int.rate && a.int.rate[n] > 0) continue;   // was gerade aufgefüllt wird, sinkt nicht
        if (n === 'comfort' && G.player && G.player.seated) continue;
        s.needs[n] = clamp(s.needs[n] - BASE[n] * k * acc, 0, 100);
      }
      // Bedürfnis-Stimmungen
      if (k) for (const n in NEED_MOOD) for (const [id, lim, min] of NEED_MOOD[n]) {
        const v = s.needs[n], has = s.moods.some(x => x.id === id);
        const want = min ? v >= min : v < lim;
        if (want && !has) addMood(id, 0.6); else if (!want && has && !min) s.moods = s.moods.filter(x => x.id !== id);
      }
      s.moods = s.moods.filter(x => x.until > now());
      // Umgebung: draußen bei Sonne, schön eingerichtetes Zuhause
      if (G.area && G.area.decor != null && G.area.id === 'home' && !s.moods.some(x => x.id === 'niceroom' || x.id === 'beautifulroom') && G.area.decor >= 25) addMood(G.area.decor >= 60 ? 'beautifulroom' : 'niceroom', 1);
      acc = 0;
      if (s.evAt < now() && !G.panel && !G.act && !G.build && !G.drive && G.started) randomEvent();
    }
    if (G.act) runAct(dt);
    if (hudT <= 0) { hudT = 1; hudDraw(); }
  }

  // ---------------------------------------------------------------- Anzeige
  function hudDraw() {
    const c = $('lifeChip'); if (!c || !L) return;
    if (st().speed === 0) { c.hidden = true; return; }
    c.hidden = false;
    const e = emotion(), n = st().needs;
    c.innerHTML = '<i>' + EMO_ICON[e] + '</i>' + NEEDS.map(([k, , ic]) => `<s title="${ic}" style="--v:${Math.round(n[k])}%;--c:${n[k] < 20 ? '#ff5a5a' : n[k] < 45 ? '#ffd45a' : '#2fd3a0'}"></s>`).join('');
    c.setAttribute('aria-label', 'Leben: ' + EMO_NAME[e]);
  }
  function openLife(tab) {
    if (!L) return;
    const s = st(), e = emotion(), esc = C.esc;
    const moods = s.moods.map(x => L.mood.get(x.id)).filter(Boolean);
    const needs = NEEDS.map(([k, name, ic]) => `<div class="need"><span>${ic} ${name}</span><b style="--v:${Math.round(s.needs[k])}%;--c:${s.needs[k] < 20 ? '#ff5a5a' : s.needs[k] < 45 ? '#ffd45a' : '#2fd3a0'}"></b></div>`).join('');
    const skills = Object.keys(L.skills).map(id => { const sk = L.skills[id], xp = s.xp[id] || 0, lv = lvOf(xp), a = L.skillXp[lv], b = L.skillXp[Math.min(10, lv + 1)]; return `<div class="need"><span>${sk.icon} ${esc(sk.name)} · ${lv}</span><b style="--v:${lv >= 10 ? 100 : Math.round((xp - a) / (b - a) * 100)}%;--c:#a46cff"></b></div>`; }).join('');
    const job = s.job ? (() => { const cd = L.careers.find(c => c.id === s.job.id), lv = cd.levels[s.job.lv]; return `<p><b>${cd.icon} ${esc(lv.title)}</b> (${esc(cd.name)}) · Leistung ${Math.round(s.job.perf)}% · ${lv.pay} ✨ je Schicht<br><small>Arbeitsort: ${esc(WORK[cd.id].place)} – dort „Schicht beginnen“. Höchstens 2 Schichten am Tag.</small></p>`; })() : '<p class="hint">Noch kein Job. Wähle einen Beruf und arbeite im Café oder bei RicoReWi Radio.</p>';
    const friends = Object.entries(s.rel).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([n, f]) => `<li>${f >= 60 ? '💛' : f >= 30 ? '🙂' : f < 0 ? '😒' : '👋'} ${esc(n)} <small>${f >= 60 ? 'gute Freundschaft' : f >= 30 ? 'befreundet' : f < 0 ? 'angespannt' : 'bekannt'} (${Math.round(f)})</small></li>`).join('');
    $('lifeBody').innerHTML = `
      <div class="emo">${EMO_ICON[e]} <b>${EMO_NAME[e]}</b> ${moods.length ? '<small>' + moods.map(m => esc(m.text)).join(' · ') + '</small>' : ''}</div>
      <h3>Bedürfnisse</h3>${needs}
      <h3>Fähigkeiten</h3>${skills}
      <h3>Beruf</h3>${job}<div class="tabs" id="lifeJobs">${L.careers.map(c => `<button type="button" data-job="${c.id}"${s.job && s.job.id === c.id ? ' class="on"' : ''}>${c.icon} ${esc(c.name)}</button>`).join('')}${s.job ? '<button type="button" data-job="">Kündigen</button>' : ''}</div>
      <h3>Bekannte</h3>${friends ? '<ul class="rel">' + friends + '</ul>' : '<p class="hint">Sprich Bewohner an und nutze „💬 Mehr …“, um Freundschaften zu knüpfen.</p>'}
      <h3>Tempo der Bedürfnisse</h3><div class="tabs" id="lifeSpeed">${[[0, 'Aus'], [0.5, 'Gemütlich'], [1, 'Normal']].map(([v, n]) => `<button type="button" data-sp="${v}"${(s.speed == null ? 1 : s.speed) === v ? ' class="on"' : ''}>${n}</button>`).join('')}</div>`;
    C.openPanel('pLife');
    void tab;
  }
  function onLifeClick(e) {
    const j = e.target.closest('[data-job]'), sp = e.target.closest('[data-sp]');
    if (sp) { st().speed = +sp.dataset.sp; C.save(); hudDraw(); return openLife(); }
    if (!j) return;
    const id = j.dataset.job, s = st();
    if (!id) { s.job = null; C.toast('Job gekündigt'); C.save(); return openLife(); }
    if (s.job && s.job.id === id) return;
    const cd = L.careers.find(c => c.id === id);
    s.job = { id, lv: 0, perf: 0, day: '', n: 0 }; C.save();
    C.toast(cd.icon + ' Neuer Job: ' + cd.levels[0].title + ' – Arbeitsort: ' + WORK[id].place, 4200); addMood('proud', 1);
    openLife();
  }

  // ---------------------------------------------------------------- Auswahlfenster (Aktionen, Ereignisse, Schicht, Soziales)
  const G2 = () => C.G;
  function choice(title, text, items, opts) {
    $('chClose').textContent = C.G.vomHandy || C.G.panel === 'pPhone' ? '‹ Zurück zum Handy' : 'Schließen';
    $('chTitle').textContent = title; $('chText').textContent = text || ''; $('chText').hidden = !text;
    $('chList').innerHTML = items.map((it, i) => `<button type="button" data-ch="${i}"${it.dis ? ' disabled' : ''}${it.primary ? ' class="primary"' : ''}>${it.icon ? '<i>' + it.icon + '</i> ' : ''}${C.esc(it.label)}${it.sub ? '<small>' + C.esc(it.sub) + '</small>' : ''}</button>`).join('');
    $('chList').onclick = e => { const b = e.target.closest('[data-ch]'); if (!b) return; const it = items[+b.dataset.ch]; if (!it || it.dis || RW.Talk.answer(it)) return; const h = G2().vomHandy, z = h && /^\W*(Zurück|Schließen|Abbrechen|Später|Lieber nicht|Doch (lieber )?nicht|Nichts|Weitergehen|Fertig)/i.test(it.label); it.run(); if (z && !G2().panel) RW.Handy.open(); };
    $('chClose').hidden = !!(opts && opts.noClose);
    RW.Talk.choices(title, text, items, opts); C.openPanel('pChoice');
  }

  // ---------------------------------------------------------------- Objekt-Aktionen
  function intsFor(def) {
    if (!L || !def.func) return [];
    return L.ints.filter(i => i.func && i.func.some(f => def.func.includes(f)));
  }
  /** nächstes benutzbares Objekt im Bereich */
  function near(p, bd) {
    const G = C.G, a = G.area; let best = null;
    if (!L || !a) return null;
    if (G.act) return { d: 0, best: { kind: 'lifeStop', label: '⏹ ' + G.act.label + ' beenden' } };
    if (G.up || G.glide) return null;
    if (a.objs) for (const o of a.objs) {
      const def = L.obj.get(o.i); if (!def || !def.func || !intsFor(def).length) continue;
      const d = Math.hypot(o.cx - p.x, o.cz - p.z) - Math.max(o.fw, o.fd) / 2;
      if (d < 1.1 && d < bd) { bd = d; best = { kind: 'lifeObj', o, def, label: '✋ ' + def.name }; }
    }
    return best ? { d: bd, best } : null;
  }
  function canWork() { const s = C.S.life, a = C.G.area, p = C.G.player; if (!s || !s.job || !a || !p || C.G.act) return false; const w = WORK[s.job.id]; return a.id === w.area && (!w.x || Math.hypot(p.pos.x - w.x, p.pos.z - w.z) < w.r); }
  function act(it) {
    if (it.kind === 'lifeStop') return stop(true);
    if (it.kind === 'lifeShift') return shift();
    if (it.kind === 'lifeObj') return objMenu(it.o, it.def);
  }
  function objMenu(o, def) {
    const items = intsFor(def).map(i => {
      const sk = i.skill && L.skills[i.skill];
      return { icon: i.icon, label: i.label, sub: sk ? sk.icon + ' ' + sk.name + ' · Stufe ' + skillLv(i.skill) : i.rate ? Object.keys(i.rate).filter(k => i.rate[k] > 0).map(k => NEEDS.find(n => n[0] === k)[2]).join(' ') : '', run: () => i.id === 'cook' ? cookMenu(o, def) : i.id === 'editLook' ? (C.openPanel(null), C.openAvatar()) : start(o, def, i) };
    });
    choice(def.name, def.desc, items);
  }
  function cookMenu(o, def) {
    const lv = skillLv('cooking');
    choice('🍳 Was kochst du?', 'Zutaten kosten ein paar Funken. Mit mehr Kochkunst gelingen bessere Gerichte.', L.recipes.map(r => {
      const cost = Math.max(1, Math.round(r.cost / 3));
      return { icon: r.icon, label: r.name + ' · ' + cost + ' ✨', sub: r.skill > lv ? 'ab Kochen Stufe ' + r.skill : 'Sättigt ' + r.hunger, dis: r.skill > lv, run: () => { if (C.S.sparks < cost) return C.toast('Dir fehlen Funken für die Zutaten'); C.S.sparks -= cost; C.hud(); start(o, def, Object.assign({}, L.int.get('cook'), { dur: r.minutes, label: r.name + ' kochen' }), { recipe: r }); } };
    }));
  }
  const LIE_IDS = new Set(['sleep', 'nap', 'bath']), SIT_IDS = new Set(['sit', 'relax', 'sitBench', 'watchTV', 'read', 'phoneSelf', 'nap', 'playGames', 'browse', 'program', 'writeBook', 'chess', 'playPiano']);
  const SEEK_SEAT = { watchTV: 4.5, read: 4, playGames: 1.6, browse: 1.6, program: 1.6, writeBook: 1.6 };
  const isSeat = d => d.func && d.func.some(f => f === 'seat' || f === 'sofa' || f === 'bench') && d.slots && d.slots.some(x => x.kind === 'sit');
  function world(o, s) { const c = Math.cos(o.ry), sn = Math.sin(o.ry); return { x: o.cx + s.x * c + s.z * sn, z: o.cz - s.x * sn + s.z * c, ry: o.ry + (s.rot || 0) * Math.PI / 180, y: (o.y || 0) + (s.y || 0), kind: s.kind }; }
  /** Platz für eine Aktion: Liegen (Bett), Sitzen (Sitzplatz, auch ein Sessel vor dem Fernseher), sonst davor stehen */
  function slotFor(o, def, i) {
    const ss = def.slots || [], has = k => ss.find(x => x.kind === k);
    if (LIE_IDS.has(i.id) && has('sleep')) return world(o, has('sleep'));
    if (i.id === 'bath') return world(o, { x: 0, z: 0.05, rot: 0, kind: 'sleep', y: 0.32 });
    if (i.id === 'toilet') return world(o, { x: 0, z: 0.12, rot: 0, kind: 'sit', y: 0.44 });
    if (SIT_IDS.has(i.id) && has('sit')) return world(o, has('sit'));
    if (SEEK_SEAT[i.id] && C.G.area && C.G.area.objs) {
      let best = null, bd = SEEK_SEAT[i.id];
      for (const x of C.G.area.objs) { if (x === o || !isSeat(x.def)) continue; const d = Math.hypot(x.cx - o.cx, x.cz - o.cz); if (d < bd) { bd = d; best = x; } }
      if (best) { const w = world(best, best.def.slots.find(x => x.kind === 'sit')); if (i.id === 'watchTV' || i.id === 'read') return w; w.ry = Math.atan2(o.cx - w.x, o.cz - w.z); return w; }
    }
    const u = has('use') || has('stand') || { x: 0, z: (fpD(def)) / 2 + 0.45, rot: 180, kind: 'use' };
    return Object.assign(world(o, u), { kind: 'use', y: 0 });
  }
  const fpD = d => d.mount === 'wall' ? 0.2 : d.d || 1;
  function start(o, def, i, extra) {
    const G = C.G, p = G.player; C.openPanel(null);
    if (G.act) stop();
    const durReal = clamp(i.dur / 6, 4, 14), sl = o ? slotFor(o, def, i) : null;
    G.act = { int: i, o, def, t: 0, T: durReal, label: i.label, sl, extra: extra || {}, from: { x: p.pos.x, z: p.pos.z, y: p.y } };
    if (sl) { p.pos.set(sl.x, 0, sl.z); p.ry = sl.ry; }
    p.seated = !!(sl && sl.kind !== 'use');
    const an = ANIM_MAP[i.anim] || 'idle'; p.fig.play(an, { fade: 0.2 });
    p.pose = sl && sl.kind === 'sleep' ? 'lie' : sl && sl.kind === 'sit' ? 'sit' : null; p.poseY = sl ? sl.y : 0;
    p.poseVar = p.pose === 'lie' ? (i.id === 'sleep' || i.id === 'nap' ? null : 'chill') : ['watchTV', 'listenMusic', 'relax', 'daydream', 'chill'].includes(i.id) ? 'chill' : null;
    C.bubble(p, i.icon + ' ' + i.label, durReal);
    if (p.pose === 'lie' && i.id !== 'bath') document.documentElement.classList.add('sleeping');
    C.renderCmd();
  }
  /** Auf einen festen Platz setzen (z. B. Kinosessel) – Aufstehen wie gewohnt durch Laufen oder Zurück */
  function seat(x, z, ry, y, label, icon, extra) {
    const G = C.G, p = G.player; C.openPanel(null); if (G.act) stop();
    G.act = { int: { id: 'seat', label, icon: icon || '🪑', dur: 1e9 }, o: null, def: null, t: 0, T: 1e9, label, sl: { x, z, ry, y, kind: 'sit' }, extra: extra || {}, from: { x: p.pos.x, z: p.pos.z, y: p.y } };
    p.pos.set(x, 0, z); p.ry = ry; p.seated = true; p.pose = 'sit'; p.poseY = y; p.fig.play('idle', { fade: 0.2 }); C.renderCmd();
  }
  function runAct(dt) {
    const G = C.G, a = G.act, i = a.int, k = dt / a.T;
    a.t += dt;
    if (i.rate) addNeeds(i.rate, i.dur * k);
    if (i.skill && i.xp) addXp(i.skill, i.xp * i.dur * k, true);
    if (a.t >= a.T) finish();
  }
  function finish() {
    const G = C.G, a = G.act, i = a.int; stop();
    const done = { shower: 'refreshed', bath: 'refreshed', sleep: 'wellrested', workout: 'workout', punch: 'workout', yoga: 'calm', meditate: 'calm', watchTV: 'tvfun', playGames: 'gamewin', listenMusic: 'musicjoy', dance: 'partyfun', playPiano: 'musicjoy', playGuitar: 'musicjoy', read: 'readgood', stargaze: 'stargazing', chess: 'chesswin', paint: 'deepfocus', garden: 'harvest', warmUp: 'calm', watchFish: 'calm' }[i.id];
    if (done && Math.random() < 0.6) addMood(done);
    if (i.id === 'cook') {
      const r = a.extra.recipe, lv = skillLv('cooking'), burnt = Math.random() < Math.max(0, 0.22 - lv * 0.05);
      if (burnt) { addMood('burntfood'); C.bubble(G.player, '💨 Angebrannt …', 3); addNeeds({ hunger: r.hunger * 0.4 }); }
      else { addNeeds({ hunger: r.hunger }); addMood(r.moodlet || (lv >= 5 ? 'bestmeal' : 'fullbelly')); C.bubble(G.player, r.icon + ' Lecker!', 3); }
      C.quest('cook', 1);
    }
    if (i.id === 'snack') C.bubble(G.player, '🥪 Mmh!', 2);
    if (i.id === 'fillBowl' && RW.PetLife) RW.PetLife.bowl();
    if (i.id === 'sleep') C.toast('☀️ Ausgeschlafen!');
    C.spark(1); C.save();
  }
  function stop(byUser) {
    const G = C.G, p = G.player, a = G.act; if (!a) return;
    G.act = null; p.seated = false; p.pose = null; p.poseY = 0; p.poseVar = null;
    document.documentElement.classList.remove('sleeping');
    if (a.sl && a.sl.kind !== 'use') { const ox = a.from.x, oz = a.from.z; p.pos.set(ox, 0, oz); }
    p.y = a.from && a.from.y > .3 ? a.from.y : 0; p.fig.play('idle', { fade: 0.2 });
    if (byUser && a.shift) { C.toast('Schicht abgebrochen – kein Lohn'); }
    C.renderCmd();
  }
  /** Haltung (Sitzen/Liegen/Chillen, Snack in der Hand) nach der Animation anwenden – wird nach fig.update aufgerufen.
   *  Knochen werden in Körper-Richtungen ausgerichtet (unabhängig von den Achsen des Skeletts): vorn = +z, links = +x, oben = +y. */
  const bones = new WeakMap();
  let _v1, _v2, _v3, _q1, _q2, _q3, _q4;
  function aim(b, c, dir, k) {
    if (!b || !c) return;
    b.getWorldPosition(_v1); c.getWorldPosition(_v2); _v2.sub(_v1); if (_v2.lengthSq() < 1e-8) return; _v2.normalize();
    _q1.setFromUnitVectors(_v2, dir); if (k != null && k < 1) _q1.slerp(_q4.identity(), 1 - k);
    b.getWorldQuaternion(_q2); _q2.premultiply(_q1);
    b.parent.getWorldQuaternion(_q3); b.quaternion.copy(_q3.invert().multiply(_q2)); b.updateMatrixWorld(true);
  }
  function pose(p) {
    const T = root.THREE, r = p.fig.root, f = p.fig;
    if (!_v1) { _v1 = new T.Vector3(); _v2 = new T.Vector3(); _v3 = new T.Vector3(); _q1 = new T.Quaternion(); _q2 = new T.Quaternion(); _q3 = new T.Quaternion(); _q4 = new T.Quaternion(); }
    let b = bones.get(f);
    if (!b) { const RBN = { pelvis: 'Pelvis', spine_01: 'Spine', spine_02: 'Spine1', spine_03: 'Spine2', neck_01: 'Neck', Head: 'Head', thigh_l: 'L_Thigh', thigh_r: 'R_Thigh', calf_l: 'L_Calf', calf_r: 'R_Calf', foot_l: 'L_Foot', foot_r: 'R_Foot', ball_l: 'L_Toe0', ball_r: 'R_Toe0', upperarm_l: 'L_UpperArm', upperarm_r: 'R_UpperArm', lowerarm_l: 'L_Forearm', lowerarm_r: 'R_Forearm', hand_l: 'L_Hand', hand_r: 'R_Hand' };
      const g = n => r.getObjectByName(n) || (f.people && RBN[n] ? r.getObjectByName('Bip01_' + RBN[n]) : null); b = {}; for (const n of ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r', 'foot_l', 'foot_r', 'ball_l', 'ball_r', 'upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'hand_l', 'hand_r']) b[n] = g(n); bones.set(f, b); }
    const t = performance.now() / 1000, ph = (p.ph = p.ph || Math.random() * 6);
    if (!p.pose) { if (r.rotation.x) r.rotation.x = 0; if (p.hold) holdArm(p, b, t, 0.85); return; }
    r.rotation.order = 'YXZ'; r.updateMatrixWorld(true); r.getWorldQuaternion(_q4); const RQ = _q4.clone();
    const D = (x, y, z) => new T.Vector3(x, y, z).normalize().applyQuaternion(RQ);
    if (p.pose === 'sit') {
      r.rotation.x = 0; r.position.y = p.poseY; r.updateMatrixWorld(true); RQ.copy(r.getWorldQuaternion(_q4));
      const lean = p.poseVar === 'chill' ? -0.32 : -0.1, br = Math.sin(t * 1.6 + ph) * 0.012;
      aim(b.spine_01, b.spine_02, D(0, 1, lean + br)); aim(b.spine_03, b.neck_01, D(0, 1, lean * 0.4));
      aim(b.neck_01, b.Head, D(Math.sin(t * 0.23 + ph) * 0.12, 1, 0.08));
      aim(b.thigh_l, b.calf_l, D(0.1, -0.1, 1)); aim(b.thigh_r, b.calf_r, D(-0.1, -0.1, 1));
      aim(b.calf_l, b.foot_l, D(0.02, -1, 0.15)); aim(b.calf_r, b.foot_r, D(-0.02, -1, 0.15));
      aim(b.foot_l, b.ball_l, D(0, -0.25, 1)); aim(b.foot_r, b.ball_r, D(0, -0.25, 1));
      if (p.poseVar === 'chill') { aim(b.upperarm_l, b.lowerarm_l, D(0.75, -0.55, -0.25)); aim(b.lowerarm_l, b.hand_l, D(0.4, -0.5, 0.5)); }
      else { aim(b.upperarm_l, b.lowerarm_l, D(0.22, -0.85, 0.35)); aim(b.lowerarm_l, b.hand_l, D(-0.05, -0.3, 1)); }
      if (p.hold) holdArm(p, b, t, 1, D); else if (p.poseVar === 'chill') { aim(b.upperarm_r, b.lowerarm_r, D(-0.75, -0.55, -0.25)); aim(b.lowerarm_r, b.hand_r, D(-0.4, -0.5, 0.5)); }
      else { aim(b.upperarm_r, b.lowerarm_r, D(-0.22, -0.85, 0.35)); aim(b.lowerarm_r, b.hand_r, D(0.05, -0.3, 1)); }
      // Becken genau auf die Sitzfläche
      if (b.pelvis) { b.pelvis.getWorldPosition(_v3); r.position.y += p.poseY + 0.1 - _v3.y; }
    } else {
      r.rotation.x = -Math.PI / 2; r.position.y = p.poseY + 0.14; const fx = Math.sin(p.ry) * 0.85, fz = Math.cos(p.ry) * 0.85; r.position.x = p.pos.x + fx; r.position.z = p.pos.z + fz;
      r.updateMatrixWorld(true); RQ.copy(r.getWorldQuaternion(_q4));
      const br = Math.sin(t * 1.2 + ph) * 0.015;
      aim(b.spine_01, b.spine_02, D(0, 1, br)); aim(b.neck_01, b.Head, D(0, 1, 0.22));
      aim(b.thigh_l, b.calf_l, D(0.06, -1, 0.06)); aim(b.thigh_r, b.calf_r, D(-0.06, -1, 0.06)); aim(b.calf_l, b.foot_l, D(0.04, -1, -0.04)); aim(b.calf_r, b.foot_r, D(-0.04, -1, -0.04));
      aim(b.foot_l, b.ball_l, D(0.1, -0.2, 1)); aim(b.foot_r, b.ball_r, D(-0.1, -0.2, 1));
      if (p.poseVar === 'chill') {   // Hände hinter dem Kopf
        aim(b.upperarm_l, b.lowerarm_l, D(0.8, 0.55, -0.15)); aim(b.lowerarm_l, b.hand_l, D(-0.75, 0.5, -0.3));
        aim(b.upperarm_r, b.lowerarm_r, D(-0.8, 0.55, -0.15)); aim(b.lowerarm_r, b.hand_r, D(0.75, 0.5, -0.3));
      } else {
        aim(b.upperarm_l, b.lowerarm_l, D(0.18, -1, 0.05)); aim(b.lowerarm_l, b.hand_l, D(0.05, -1, 0.35));
        aim(b.upperarm_r, b.lowerarm_r, D(-0.18, -1, 0.05)); aim(b.lowerarm_r, b.hand_r, D(-0.05, -1, 0.35));
      }
    }
  }
  /** rechter Arm hält einen Snack; beim Essen (p.eatT) geht die Hand zum Mund */
  function holdArm(p, b, t, k, D) {
    const T = root.THREE;
    if (!D) { p.fig.root.updateMatrixWorld(true); const RQ = p.fig.root.getWorldQuaternion(new T.Quaternion()); D = (x, y, z) => new T.Vector3(x, y, z).normalize().applyQuaternion(RQ); }
    const e = p.eatT > 0 ? Math.sin(Math.min(1, p.eatT / 0.9) * Math.PI) : 0;
    aim(b.upperarm_r, b.lowerarm_r, D(-0.25, -0.9 + e * 0.4, 0.3 + e * 0.3), k);
    aim(b.lowerarm_r, b.hand_r, D(-0.05 - e * 0.3, 0.15 + e * 0.95, 1 - e * 0.55), k);
  }

  // ---------------------------------------------------------------- Beruf: Schicht mit Arbeitsereignissen
  function shift() {
    const s = st(), G = C.G, d = C.today();
    if (s.job.day !== d) { s.job.day = d; s.job.n = 0; }
    if (s.job.n >= 2) return C.toast('Für heute genug gearbeitet – morgen geht es weiter 💤');
    const cd = L.careers.find(c => c.id === s.job.id), lv = cd.levels[s.job.lv];
    const evs = cd.shiftEvents.slice().sort(() => Math.random() - 0.5).slice(0, 2);
    const p = G.player; let perf = 0;
    G.act = { int: { id: 'work', icon: cd.icon, label: 'Schicht', dur: 1 }, t: 0, T: 1e9, label: 'Schicht als ' + lv.title, shift: true };
    p.fig.play('idle'); C.bubble(p, cd.icon + ' Arbeite als ' + lv.title, 4); C.renderCmd();
    const step = k => {
      if (!G.act || !G.act.shift) return;
      if (k >= evs.length) return end();
      const ev = evs[k];
      choice(cd.icon + ' ' + lv.title + ' – Schicht', ev.text.replace(/\{name\}/g, C.S.name || 'Du'), ev.choices.map(ch => ({ label: ch.label, sub: ch.skill ? L.skills[ch.skill].icon + ' ' + L.skills[ch.skill].name : '', run: () => {
        let pf = ch.perf; if (ch.skill) pf += skillLv(ch.skill) * 1.5; perf += pf; if (ch.skill) addXp(ch.skill, 40);
        choice(pf >= 0 ? '👍 Gut gemacht' : '😬 Hoppla', ch.result.replace(/\{name\}/g, C.S.name || 'Du'), [{ label: 'Weiter', primary: true, run: () => { C.openPanel(null); setTimeout(() => step(k + 1), 2500); } }], { noClose: true });
      } })), { noClose: true });
    };
    const end = () => {
      stop(); const pay = lv.pay; s.job.n++; s.job.perf = clamp(s.job.perf + 25 + perf, 0, 100);
      addNeeds({ energy: -20, fun: -10, hunger: -10 }); addMood(perf >= 10 ? 'goodday' : perf < 0 ? 'badday' : 'goodday');
      C.spark(pay, 'Lohn für die Schicht als ' + lv.title);
      for (const sk of cd.skills) addXp(sk, 25, true);
      const next = cd.levels[s.job.lv + 1];
      if (next && s.job.perf >= 100) {
        const miss = Object.entries(next.req || {}).filter(([k, v]) => skillLv(k) < v);
        if (!miss.length) { s.job.lv++; s.job.perf = 20; addMood('promoted'); C.sfx(990); setTimeout(() => C.toast('🎉 Befördert zur/zum ' + next.title + '! Neuer Lohn: ' + next.pay + ' ✨', 5000), 2800); }
        else setTimeout(() => C.toast('Für die Beförderung fehlt noch: ' + miss.map(([k, v]) => L.skills[k].name + ' ' + v).join(', '), 5000), 2800);
      }
      C.quest('work', 1); C.save();
    };
    setTimeout(() => step(0), 3000);
  }

  // ---------------------------------------------------------------- Zufallsereignisse
  function season() { const m = new Date().getMonth(); return m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; }
  function condOk(c) {
    if (!c) return true;
    const s = st(), h = new Date().getHours(), G = C.G;
    if (c.weather) return false;
    if (c.hourFrom != null && (c.hourFrom <= c.hourTo ? h < c.hourFrom || h >= c.hourTo : h < c.hourFrom && h >= c.hourTo)) return false;
    if (c.season && !c.season.includes(season())) return false;
    if (c.weekday && !c.weekday.includes((new Date().getDay() + 6) % 7)) return false;
    if (c.minMoney != null && C.S.sparks < c.minMoney / 10) return false;
    if (c.maxMoney != null && C.S.sparks > c.maxMoney / 10) return false;
    if (c.hasCareer && !s.job) return false;
    if (c.atHome && !(G.area && G.area.id === 'home')) return false;
    if (c.minSkill) for (const k in c.minSkill) if (skillLv(k) < c.minSkill[k]) return false;
    if (c.flag && !(s.flags || {})[c.flag]) return false;
    if (c.notFlag && (s.flags || {})[c.notFlag]) return false;
    return true;
  }
  function randomEvent() {
    const s = st(); s.evAt = now() + (7 + Math.random() * 6) * 60000;
    if (evBusy || s.speed === 0) return;
    const day = Math.floor(now() / 86400000);
    const list = L.events.filter(e => condOk(e.cond) && !(s.evSeen[e.id] > day - (e.cooldownDays || 3)));
    if (!list.length) return;
    let r = Math.random() * list.reduce((t, e) => t + e.weight, 0), ev = list[0];
    for (const e of list) { r -= e.weight; if (r <= 0) { ev = e; break; } }
    s.evSeen[ev.id] = day; C.save();
    const npc = C.D.NAMES[Math.floor(Math.random() * C.D.NAMES.length)], fill = t => String(t || '').replace(/\{name\}/g, C.S.name || 'Du').replace(/\{npc\}/g, npc);
    evBusy = true;
    choice(ev.icon + ' ' + ev.title, fill(ev.text), ev.choices.map(ch => ({ label: fill(ch.label), run: () => {
      let ok = true; if (ch.chance != null) ok = Math.random() < ch.chance + (ch.chanceSkill ? skillLv(ch.chanceSkill) * 0.05 : 0);
      const ef = ok ? ch.effect : ch.failEffect || {}; apply(ef, npc);
      choice(ev.icon + ' ' + ev.title, fill(ok ? ch.result : ch.failResult || ch.result), [{ label: 'Okay', primary: true, run: () => { evBusy = false; C.openPanel(null); } }], { noClose: true });
    } })), { noClose: true });
  }
  function apply(ef, npc) {
    if (!ef) return;
    if (ef.money) { if (ef.money > 0) C.spark(ef.money, ''); else { C.S.sparks = Math.max(0, C.S.sparks + ef.money); C.hud(); } }
    if (ef.needs) addNeeds(ef.needs);
    if (ef.moodlet) addMood(ef.moodlet);
    if (ef.skill) for (const k in ef.skill) addXp(k, ef.skill[k], true);
    if (ef.rel && npc) rel(npc, ef.rel.f || 0);
    if (ef.flag) { const s = st(); s.flags = s.flags || {}; s.flags[ef.flag] = 1; }
    if (ef.unlockObject && RW.Build) RW.Build.give(ef.unlockObject);
    if (ef.careerPerf && st().job) st().job.perf = clamp(st().job.perf + ef.careerPerf, 0, 100);
    C.save(); hudDraw();
  }
  function rel(name, f) { const r = st().rel; r[name] = clamp((r[name] || 0) + f, -100, 100); }

  // ---------------------------------------------------------------- Soziales mit Bewohnern
  function talkBtn(n) {
    if (!L || !n || ['dj', 'dancer', 'mannequin'].includes(n.kind)) return null;
    return { label: '💬 Mehr …', run: () => socials(n) };
  }
  function socials(n) {
    const f = st().rel[n.name];
    const list = L.socials.filter(s => f == null ? s.id === 'introduce' : s.id !== 'introduce' && (s.cat !== 'deep' || f >= 20) && (!['hug', 'shareSecret', 'giveGift', 'comfort'].includes(s.id) || f >= 30) && (s.id !== 'apologize' || f < 0));
    choice('💬 ' + n.name, f == null ? 'Ihr kennt euch noch nicht.' : 'Freundschaft: ' + Math.round(f) + (f >= 60 ? ' 💛' : f >= 30 ? ' 🙂' : ''), list.map(s => ({ icon: s.icon, label: s.label, run: () => social(n, s) })));
  }
  function social(n, s) {
    C.openPanel(null); const G = C.G;
    if (s.id === 'giveGift' && C.S.sparks < 10) return C.toast('Für ein Geschenk brauchst du 10 Funken');
    if (s.id === 'giveGift') { C.S.sparks -= 10; C.hud(); }
    const f = st().rel[n.name] || 0, emo = emotion();
    const chance = clamp(s.base + skillLv('charisma') * 0.03 + f / 400 + (['happy', 'playful', 'confident'].includes(emo) ? 0.05 : ['angry', 'tense', 'sad'].includes(emo) ? -0.08 : 0), 0.05, 0.98);
    const ok = Math.random() < chance, r = ok ? s.ok : (s.no || {});
    rel(n.name, r.f || 0); addNeeds({ social: ok ? (r.social || 10) : 3, fun: r.fun || (s.cat === 'funny' && ok ? 8 : 0) });
    if (r.ma) addMood(r.ma);
    addXp('charisma', ok ? 18 : 8, true);
    C.bubble(G.player, s.icon + ' ' + s.label, 2.5);
    setTimeout(() => C.bubble(n, ok ? (r.bubble || ['😊', '😄', '👍', '🥰'][Math.floor(Math.random() * 4)]) : (r.bubble || '😕'), 2.5), 900);
    const now2 = st().rel[n.name];
    if (ok && f < 30 && now2 >= 30) { addMood('newfriend'); C.toast('💛 Du bist jetzt mit ' + n.name + ' befreundet!', 3500); }
    else if (r.text) C.toast((ok ? '' : '😕 ') + r.text, 2600);
    if (n.fig && n.fig.play) n.fig.play(ok ? 'yes' : 'idle', { once: true });
    C.quest('social', 1); C.save();
  }
  /** Wirkung von Orten der Welt (Café, Tanzen, Schwimmen …) */
  function effect(o, mood) { if (!L || !C.S.life) return; addNeeds(o); if (mood) addMood(mood); hudDraw(); }

  RW.Life = {
    init(ctx) { C = ctx; defaults(); return load().then(() => { hudDraw(); $('lifeChip').addEventListener('click', () => openLife()); $('lifeBody').addEventListener('click', onLifeClick); }); },
    canWork, shift: () => shift(), seat,
    emoIcon: () => EMO_ICON[emotion()],
    doInt(id) { const i = L && L.int.get(id); if (i) start(null, null, i); },
    load, tick, near, act, stop, pose, talkBtn, effect, open: openLife, addXp, addMood, addNeeds, skillLv, choice,
    get data() { return L; }, get busy() { return !!(C && C.G.act); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
