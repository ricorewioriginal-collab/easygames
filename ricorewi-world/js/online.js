/* RicoReWi World – gemeinsame Live-Welt (nur online): Verbindung zum RicoReWi-Server (www.ricorewi-radio.de/cms/api.php, world_*).
   Jeder Spieler meldet etwa zweimal pro Sekunde Ort und Bewegung und bekommt alle anderen im selben Bereich zurück; Figuren werden
   weich nachgeführt (Puffer ~0,65 s). Emotes laufen über die Bewegung, Sätze und Chat (Hörer-Wand) als Sprechblasen. */
(function (root) {
  'use strict';
  const RW = root.RW, E = RW.Engine, T = root.THREE;
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const qApi = /[?&]api=([^&#]+)/.exec(location.search);
  const API = root.RRW_WORLD_API || (local && qApi ? decodeURIComponent(qApi[1]) : 'https://www.ricorewi-radio.de/cms/api.php');
  const DELAY = 650, TTL_MS = 9000;
  const O = RW.Online = { api: API, state: 'idle', online: 0, id: '', name: '', inst: 0, area: '', remotes: {}, muted: new Set(), off: null, lastOk: 0, queue: [], lookDirty: true, need: new Set() };

  // geheime Sitzung je Gerät (nicht mit dem Spielstand synchronisiert, damit zwei Geräte nicht dieselbe Figur steuern)
  O.sid = (() => { const K = 'rrw_world_sid'; try { let s = localStorage.getItem(K); if (!/^[a-z0-9]{24}$/.test(s || '')) { s = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem(K, s); } return s; } catch (e) { return Array.from({ length: 24 }, () => 'abcdef0123456789'[Math.random() * 16 | 0]).join(''); } })();

  async function call(action, body, ms) {
    const ctl = root.AbortController ? new AbortController() : null, to = setTimeout(() => ctl && ctl.abort(), ms || 5000);
    try {
      const r = await fetch(API + '?action=' + action, body ? { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body), cache: 'no-store', signal: ctl && ctl.signal, credentials: 'omit' } : { cache: 'no-store', signal: ctl && ctl.signal, credentials: 'omit' });
      const j = await r.json().catch(() => ({})); j._code = r.status; return j;
    } finally { clearTimeout(to); }
  }
  O.call = call;
  // Räume, Profile, Post (Treffpunkt)
  const req = async (a, b, ms) => { try { const j = await call(a, Object.assign({ sid: O.sid }, b || {}), ms || 7000); return j; } catch (e) { return { status: 'error', message: 'Keine Verbindung – bitte gleich noch einmal.' }; } };
  O.rooms = () => req('world_rooms');
  O.room = id => O.lan ? RW.Lan.holRaum(id) : req('world_room', { id });
  O.roomSave = b => req('world_room_save', b, 9000);
  O.like = id => req('world_room_like', { id });
  O.profile = id => req('world_profile', { id });
  O.profileSave = b => req('world_profile_save', b);
  O.send = (to, k, v, name) => req('world_send', { to, k, v, name });

  /** Erreichbarkeit + Zahl der Spieler (Titelbild). */
  O.ping = async () => { try { const j = await call('world_who', null, 6000); if (j.status === 'ok') { O.online = j.online | 0; return { ok: true, online: O.online }; } return { ok: false, closed: !!j.closed, message: j.message }; } catch (e) { return { ok: false }; } };
  O.who = async () => { if (O.lan) return { status: 'ok', online: RW.Lan.liste().length + 1, players: RW.Lan.liste() }; try { const j = await call('world_who', null, 6000); return j.status === 'ok' ? j : null; } catch (e) { return null; } };

  // ---------------------------------------------------------------- Melden und Empfangen
  let ctx = null, timer = 0, busy = false, prev = null, gen = 0;
  O.start = function (c) { ctx = c; O.state = 'connecting'; O.lastOk = performance.now(); loop(); };
  O.stop = function () { clearTimeout(timer); ctx = null; O.state = 'idle'; };
  O.setArea = function (id) { if (O.area && O.area !== id) prev = [O.area, O.inst]; O.area = id; for (const k in O.remotes) drop(k); kick(); };
  O.event = function (k, v) { O.queue.push({ k, v }); if (O.queue.length > 4) O.queue.shift(); kick(); };
  O.lookChanged = function () { O.lookDirty = true; kick(); };
  function kick() { if (!ctx || busy) return; clearTimeout(timer); timer = setTimeout(loop, 30); }

  async function loop() {
    clearTimeout(timer); if (!ctx) return;
    busy = true;
    const p = ctx.player(), body = { sid: O.sid, name: ctx.name(), area: O.area || 'city', inst: O.inst, x: p.x, y: p.y, z: p.z, r: p.r, an: p.an, h: p.h || '', tk: ctx.ticket ? ctx.ticket() : '' };
    if (O.lookDirty) body.look = ctx.look();
    if (prev) body.prev = prev;
    if (O.queue.length) body.ev = O.queue[0];
    if (O.need.size) body.need = [...O.need].slice(0, 30);
    if (ctx.newsT) body.nt = ctx.newsT();
    const sent = Date.now(), g = gen;
    try {
      const j = O.lan ? RW.Lan.sync(body) : await call('world_sync', body, 5000); if (g !== gen) return;   // inzwischen Server ↔ Direktverbindung gewechselt
      if (j.status === 'ok') {
        if (body.look) O.lookDirty = false; if (body.ev) O.queue.shift(); if (body.prev === prev) prev = null;
        const rtt = Date.now() - sent, off = j.now - (sent + rtt / 2);
        O.off = O.off == null || O.lan ? off : O.off + (off - O.off) * 0.1;
        O.id = j.id; O.name = j.name; O.inst = j.inst; if (j.nameTaken && ctx.onNameTaken) ctx.onNameTaken(j.name); if (typeof j.online === 'number') O.online = j.online;
        if (j.area === O.area) apply(j.players || []);
        if (j.box && j.box.length && ctx.onBox) ctx.onBox(j.box);
        if (j.news && j.news.length && ctx.onNews) ctx.onNews(j.news);
        O.lastOk = performance.now(); setState('ok');
      } else if (j.closedRoom) { if (ctx.onRoomClosed) ctx.onRoomClosed(j.message); }
      else if (j.closed) setState('closed', j.message);
      else if (j.full) setState('full', j.message);
      else if (j._code >= 400 && j._code < 500) O.lookDirty = true;
    } catch (e) { /* Netz weg – siehe unten */ }
    if (g !== gen) return;
    busy = false;
    if (performance.now() - O.lastOk > 7000 && O.state === 'ok') setState('lost');
    if (ctx) timer = setTimeout(loop, document.hidden ? 2500 : O.lan ? 90 : O.state === 'ok' ? 450 : 1500);
  }
  function setState(s, msg) { if (O.state === s) return; O.state = s; if (ctx && ctx.onState) ctx.onState(s, msg); }

  function apply(list) {
    const seen = new Set();
    for (const d of list) {
      seen.add(d.id);
      let r = O.remotes[d.id];
      if (!r) { r = O.remotes[d.id] = { id: d.id, snaps: [], lv: -1, seq: null, fig: null, making: false, anim: 'idle', pos: new T.Vector3(d.p[0], d.p[1], d.p[2]), ry: d.p[3] }; }
      r.name = d.n;
      if (d.l) { r.look = d.l; r.lv = d.lv; r.needFig = true; O.need.delete(d.id); } else if (d.lv !== r.lv) O.need.add(d.id);
      const last = r.snaps[r.snaps.length - 1];
      if (!last || d.t > last.t) { r.snaps.push({ t: d.t, x: d.p[0], y: d.p[1], z: d.p[2], r: d.p[3] }); if (r.snaps.length > 8) r.snaps.shift(); }
      r.hold = d.h || '';
      { const e = v => { const c = Math.round(v * 100) % 10; return (c + 10) % 10; }, k = ['drive', 'sit', 'drink'].includes(d.a) ? e(d.p[0]) + e(d.p[2]) * 10 : 0; if (k !== r.code) { r.code = k; if (d.a === r.anim && ctx && ctx.onAnim) ctx.onAnim(r, d.a); } }
      if (d.a === 'dance3' && RW.Tanz) { const e = v => { const c = Math.round(v * 100) % 10; return (c + 10) % 10; }, n = RW.Tanz.byCode(e(d.p[0]) + e(d.p[2]) * 10); if (n) d.a = n; }
      if (d.a !== r.anim) { r.anim = d.a; if (r.fig) { r.fig.play(d.a === 'down' || d.a === 'sit' ? 'idle' : d.a, { fade: 0.2, once: ['jumpStart', 'land', 'yes', 'roll'].includes(d.a) }); if (ctx && ctx.onAnim) ctx.onAnim(r, d.a); } }
      // Ereignisse (Sätze, Chat-Beiträge); beim ersten Sehen nichts nachspielen
      const evs = d.e || []; const top = evs.reduce((m, e) => Math.max(m, e[0]), 0);
      if (r.seq == null) r.seq = top;
      else for (const e of evs) if (e[0] > r.seq) { r.seq = e[0]; if (!O.muted.has(r.id) && ctx) ctx.onEvent(r, e[1], e[2]); }
      r.t = performance.now();
    }
    for (const k in O.remotes) if (!seen.has(k)) drop(k);
  }
  function drop(id) { const r = O.remotes[id]; if (!r) return; if (r.fig) r.fig.dispose(); if (r.pet) r.pet.fig.dispose(); if (r.label) r.label.remove(); if (ctx && ctx.onDrop) ctx.onDrop(r); delete O.remotes[id]; O.need.delete(id); }

  /** Je Bild: Figuren laden, Position aus dem Puffer, Namen. */
  O.update = function (dt, area, place) {
    const now = Date.now() + (O.off || 0) - (O.lan ? 190 : DELAY);
    for (const id in O.remotes) {
      const r = O.remotes[id];
      if (performance.now() - r.t > TTL_MS) { drop(id); continue; }
      if (r.needFig && !r.making && r.look) {
        r.making = true; r.needFig = false;
        if (r.look.people && r.look.form == null) r.look.form = 2;
        E.kit.make(r.sportM ? Object.assign({}, r.look, { sport: r.sportM }) : r.look).then(f => { if (O.remotes[id] !== r) { f.dispose(); return; } if (r.fig) r.fig.dispose(); r.fig = f; r.making = false; f.play(r.anim || 'idle', { fade: 0 }); f.root.position.copy(r.pos); r.car = null; if (r.radO) { r.radO.f = f; } if (ctx && ctx.onAnim) ctx.onAnim(r, r.anim); }).catch(() => { r.making = false; });
      }
      // Position zwischen zwei Meldungen einblenden
      const s = r.snaps; if (s.length) {
        let a = s[0], b = s[s.length - 1];
        for (let i = 0; i < s.length - 1; i++) if (s[i].t <= now && s[i + 1].t >= now) { a = s[i]; b = s[i + 1]; break; }
        if (now >= b.t) a = b; else if (now <= s[0].t) b = a = s[0];
        const k = b.t > a.t ? Math.min(1, Math.max(0, (now - a.t) / (b.t - a.t))) : 1;
        r.pos.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k);
        let dr = b.r - a.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); r.ry = a.r + dr * k;
      }
      if (!r.fig) continue;
      const hide = O.muted.has(id);
      if (r.fig.root.parent !== area.group) area.group.add(r.fig.root);
      r.fig.root.visible = !hide; r.fig.root.position.copy(r.pos); r.fig.root.rotation.y = r.ry; r.fig.update(dt);
      if (RW.PetLife) RW.PetLife.remote(r, dt);
      if (RW.Life) { r.pose = r.anim === 'sit' ? 'sit' : r.anim === 'down' ? 'lie' : null; r.poseY = r.pos.y; RW.Life.pose(r); }   // sitzen/liegen auf Möbeln
      if (RW.Snacks) RW.Snacks.follow(r);
      if (!r.label) { r.label = document.createElement('div'); r.label.className = 'tag'; document.getElementById('labels').appendChild(r.label); }
      const tg = ctx && ctx.tag ? ctx.tag(r) : ''; if (r.label.dataset.t !== r.name + tg) { r.label.dataset.t = r.name + tg; r.label.innerHTML = ''; r.label.append(r.name); if (tg) { const c = document.createElement('small'); c.textContent = tg; r.label.append(c); } } r.label.hidden = hide; if (!hide) place(r.label, r.fig.root, 2.1);
    }
  };
  O.extra = [];   // zweite Person am selben Gerät (js/zwei.js)
  O.list = () => O.extra.length ? Object.values(O.remotes).concat(O.extra) : Object.values(O.remotes);
  // Direktverbindung ohne Internet (js/lan.js) statt Server: gleiche Antworten, eigene Kennung
  function wechsel(l) { gen++; O.lan = l; for (const k in O.remotes) drop(k); O.off = null; O.queue = []; O.need.clear(); O.lookDirty = true; O.inst = 0; prev = null; if (l) O.id = l.id; O.lastOk = performance.now(); if (ctx && ctx.onLan) ctx.onLan(); busy = false; kick(); }
  O.lanAn = l => wechsel(l); O.lanAus = () => wechsel(null);
  O.leave = function () {
    if (!O.area || O.lan) return;
    const b = JSON.stringify({ sid: O.sid, area: O.area, inst: O.inst });
    try { if (navigator.sendBeacon) navigator.sendBeacon(API + '?action=world_leave', new Blob([b], { type: 'text/plain' })); else fetch(API + '?action=world_leave', { method: 'POST', body: b, keepalive: true, headers: { 'Content-Type': 'text/plain' } }); } catch (e) { }
  };
})(typeof window !== 'undefined' ? window : globalThis);
