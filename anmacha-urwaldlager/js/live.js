/* Urwaldlager – Zuschauer live: TikTok-Chat stimmt ab (nur wenn die TikTok-Steuerung läuft, sonst entscheidet wie immer das simulierte Publikum).
   Ereignisse kommen aus ../stream-tiktok.js (Windows-App, Browser-Overlay, OBS) über window.EasyGamesStream.onEvent. */
(function () {
  'use strict';
  const UL = window.UL, UI = UL.UI, esc = UL.esc;
  const L = UL.Live = { cur: null, seen: 0, stats: { votes: 0, users: new Set() } };
  const mode = () => UL.query.get('live') === 'demo' ? 'demo' : UL.settings.live || 'auto';
  // Läuft die TikTok-Steuerung? Windows-App: im selben Fenster; Browser/OBS: im umgebenden stream.html
  const bridge = () => { try { if (window.EG_TIKTOK) return true; } catch (e) { } try { return window.parent !== window && !!window.parent.EG_TIKTOK; } catch (e) { return false; } };
  L.mode = mode;
  L.active = () => { const m = mode(); return !UL.bot && (m === 'demo' || (m === 'auto' && (bridge() || (L.seen && Date.now() - L.seen < 6e5)))); };

  setInterval(() => document.documentElement.classList.toggle('tt-on', bridge()), 1500);   // Platz für Legende und Ereignisse lassen

  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
  // Text → Nummer der Möglichkeit (Zahl oder Name)
  function match(o, text) {
    const t = norm(text).trim().replace(/^[!/#]/, ''); if (!t) return -1;
    const m = /^(\d{1,2})(?!\d)/.exec(t); if (m) { const i = +m[1] - 1; return i >= 0 && i < o.opts.length ? i : -1; }
    const w = t.split(/[^a-z0-9]+/).filter(x => x.length > 1);
    return o.opts.findIndex(x => (x.words || [x.label]).some(y => { const k = norm(y).split(/[^a-z0-9]+/).filter(Boolean); return k.length && k.every(q => w.includes(q)); }));
  }
  L.event = (ev, pf) => {
    L.seen = Date.now(); const o = L.cur, who = ev.user || 'Jemand';
    if (!o || UL.paused) return false;
    if (ev.type === 'chat') { const i = match(o, ev.text); if (i < 0) return false; vote(o, who, i, pf); return true; }
    if (ev.type === 'gift' && UL.settings.liveGift !== false && o.by.has(who)) { const v = o.by.get(who); v.x = Math.min(500, v.x + Math.max(1, (+ev.diamonds || 1) * (ev.count || 1))); o.dirty = true; }
    return false;   // Geschenke lösen zusätzlich ihre normale Aktion aus
  };
  function vote(o, who, i, pf) { const v = o.by.get(who) || { x: 0 }; v.i = i; v.pic = pf && /^https:\/\//.test(pf.pic || '') ? pf.pic : ''; o.by.set(who, v); o.last = { who, i, pic: v.pic }; o.dirty = true; L.stats.votes++; L.stats.users.add(who); }
  const tally = o => { const t = o.opts.map(() => 0); o.by.forEach(v => { t[v.i] += 1 + v.x; }); return t; };

  function draw(o) {
    const t = tally(o), sum = t.reduce((a, b) => a + b, 0), mx = Math.max(1, ...t);
    if (!o.built) {
      o.el.innerHTML = `<div class="lv-h"><i>● LIVE</i><b>${esc(o.title)}</b><span class="lv-t"></span></div><div class="lv-r ${o.opts.length > 6 ? 'two' : ''}">${o.opts.map((x, i) => `<div class="lv-o"><u></u><em>${i + 1}</em><b>${x.icon ? x.icon + ' ' : ''}${esc(x.label)}</b><span>0 %</span></div>`).join('')}</div><div class="lv-f"><span>💬 Schreib <b>1–${o.opts.length}</b>${o.names ? ' oder den Namen' : ''}${UL.settings.liveGift !== false ? ' · 🎁 zählt extra' : ''}</span><span class="lv-l"></span>${o.side ? '' : '<button>Jetzt auswerten</button>'}</div>`;
      const b = o.el.querySelector('button'); if (b) b.onclick = () => { o.t = 0; }; o.built = true;
    }
    o.el.querySelector('.lv-t').textContent = Math.max(0, Math.ceil(o.t)) + ' s'; o.el.querySelector('.lv-t').classList.toggle('hot', o.t < 6);
    o.el.querySelectorAll('.lv-o').forEach((r, i) => { r.querySelector('u').style.width = (t[i] / mx * 100) + '%'; r.querySelector('span').textContent = (sum ? Math.round(t[i] / sum * 100) : 0) + ' %'; r.classList.toggle('top', t[i] === mx && sum > 0); });
    const l = o.el.querySelector('.lv-l'); l.innerHTML = o.last ? `${o.last.pic ? `<img src="${esc(o.last.pic)}" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}${esc(String(o.last.who).slice(0, 16))} → ${o.last.i + 1}` : `${o.by.size} Stimmen`;
  }
  // Abstimmung: { title, opts:[{ id, label, icon, words }], sec, side (läuft neben dem Spiel her) } → { win, t:{id:Stimmen}, n } oder null (nicht live)
  L.vote = ({ title, opts, sec = 25, side = false, names = false }) => {
    if (!L.active() || !opts.length) return Promise.resolve(null);
    if (L.cur) L.cur.fin(null);
    return new Promise(res => {
      const el = document.createElement('div'); el.className = 'livevote' + (side ? ' side' : ''); document.getElementById('ui').appendChild(el);
      const o = L.cur = { title, opts, t: sec, el, by: new Map(), dirty: true, side, names, last: null, demo: 0.6 };
      o.fin = r => { if (L.cur === o) { L.cur = null; document.documentElement.classList.remove('voting'); } el.classList.add('out'); setTimeout(() => el.remove(), 350); res(r); };
      UL.Audio.sfx('phone'); draw(o); if (!side) document.documentElement.classList.add('voting');
    });
  };
  const DEMO = ['mia.live', 'JonasTV', 'Kati', 'dschungelfan88', 'Olli', 'Schnuffel', 'Tom_K', 'Nele', 'xX_Lara', 'Opa Horst'];
  L.tick = dt => {
    const o = L.cur; if (!o) return; const was = Math.ceil(o.t); o.t -= dt;
    if (mode() === 'demo') { o.demo -= dt; if (o.demo <= 0) { o.demo = UL.rand(0.15, 0.7); if (o.fav == null) o.fav = Math.floor(Math.random() * o.opts.length); vote(o, UL.pick(DEMO) + (Math.random() < 0.6 ? Math.floor(Math.random() * 40) : ''), Math.random() < 0.4 ? o.fav : Math.floor(Math.random() * o.opts.length), {}); } }
    if (o.dirty || Math.ceil(o.t) !== was) { o.dirty = false; draw(o); if (o.t < 5 && Math.ceil(o.t) !== was) UL.Audio.sfx('tick'); }
    if (o.t <= 0) {
      const t = tally(o), n = o.by.size; if (!n) { o.fin(null); if (!o.side) UI.toast('Keine Stimmen aus dem Chat – das Studio-Publikum entscheidet.', '📺', 2600); return; }
      const mx = Math.max(...t), best = t.map((v, i) => v === mx ? i : -1).filter(i => i >= 0), w = UL.pick(best), r = { win: o.opts[w].id, t: {}, n }; o.opts.forEach((x, i) => { r.t[x.id] = t[i]; });
      UL.Audio.sfx('gong'); o.fin(r);
    }
  };
  L.cancel = () => { if (L.cur) L.cur.fin(null); };
  const first = c => c.name.split(' ')[0];
  L.people = (list, icon) => list.map(c => ({ id: c.id, label: c.name + (c.id === 'me' ? ' ⭐' : ''), icon, words: [c.name, first(c)] }));
})();
