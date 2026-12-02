/* RicoReWi World – RicoReWi Music & Media als Radio-Alternative überall im Spiel: die eigenen Songs (Bibliothek aus dem
 * Control Center „RicoReWi Music & Media“, ausgeliefert über ricorewi.de/musik, im Spiel über die Weiche world_music*).
 * Releases mit Cover, alle Songs, Künstler; Abspielen mit Autoplay, Zurück/Weiter, Zufall; Songtext läuft mit (falls vorhanden).
 * Solange Musik läuft, schweigt das Radio – „Zurück zum Radio“ schaltet um. Sperrbildschirm-Steuerung über die Media Session. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  let C, L = null, loading = null, tab = 'rel', openRel = '';
  const P = { on: false, q: [], i: 0, shuffle: false, cur: null, lines: [], lyIdx: -1, err: 0 };
  const au = new Audio(); au.preload = 'auto'; au.setAttribute('playsinline', '');
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const api = () => RW.Online.api;
  const cover = c => c ? api() + '?action=world_music_cover&c=' + c : 'assets/logos/ricorewi.jpg';
  const mmss = s => { s = Math.max(0, Math.round(+s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  // Jugendschutz wie auf ricorewi.de: MIMBALO nie direkt neben XXXPLICIT (Zufall/Listen)
  const grp = t => { const s = (t.fa + ' ' + t.aa + ' ' + t.a).toLowerCase().replace(/[^a-z]/g, ''); return s.includes('mimbalo') ? 1 : s.includes('xxxplicit') ? 2 : 0; };
  function sep(q) { for (let i = 1; i < q.length; i++) { const a = grp(q[i - 1]), b = grp(q[i]); if (a && b && a !== b) { const j = q.findIndex((x, k) => k > i && !grp(x)); if (j > 0) q.splice(i, 0, q.splice(j, 1)[0]); } } return q; }
  function load() {
    if (L) return Promise.resolve(L); if (loading) return loading;
    return (loading = RW.Online.call('world_music', null, 15000).then(d => {
      loading = null; if (!d || d.status !== 'ok') throw new Error('lib');
      const rel = {}; for (const t of d.tracks) { const r = rel[t.k] || (rel[t.k] = { k: t.k, fa: t.fa, tracks: [], al: {}, aa: {}, date: '', c: '' }); r.tracks.push(t); r.al[t.al] = (r.al[t.al] || 0) + 1; r.aa[t.aa || t.a] = (r.aa[t.aa || t.a] || 0) + 1; if (t.date > r.date) r.date = t.date; if (!r.c && t.c) r.c = t.c; }
      const most = o => Object.keys(o).sort((a, b) => o[b] - o[a])[0] || '';
      const rels = Object.values(rel).map(r => { r.title = most(r.al) || '?'; r.artist = most(r.aa) || r.fa; r.year = r.date.slice(0, 4); r.tracks.sort((a, b) => (a.d - b.d) || (a.n - b.n)); return r; }).sort((a, b) => b.date.localeCompare(a.date));
      L = { tracks: d.tracks, rel, rels, byId: Object.fromEntries(d.tracks.map(t => [t.id, t])) }; return L;
    }).catch(e => { loading = null; throw e; }));
  }
  // ---------------------------------------------------------------- Abspielen
  async function playAt(i) {
    P.i = (i + P.q.length) % P.q.length; const t = P.q[P.i]; if (!t) return;
    P.on = true; P.cur = t; P.lines = []; P.lyIdx = -1; bar(); C.radioOff && C.radioOff();
    const j = await RW.Online.call('world_music_play&id=' + encodeURIComponent(t.id), null, 10000).catch(() => null);
    if (P.cur !== t) return;
    if (!j || j.status !== 'ok') { if (++P.err > 3) { C.toast('🎵 Die Musik ist gerade nicht erreichbar.'); stop(true); return; } return playAt(P.i + 1); }
    au.src = j.url; au.volume = C.S.vol == null ? 0.7 : C.S.vol; au.play().then(() => { P.err = 0; }).catch(() => { C.toast('🎵 Tippe auf ▶, um die Musik zu starten'); bar(); });
    session(t);
    if (t.ly) RW.Online.call('world_music_ly&id=' + encodeURIComponent(t.id), null, 8000).then(d => { if (P.cur === t && d && d.status === 'ok') P.lines = (d.lines || []).filter(l => l.t >= 0); }).catch(() => { });
    C.toast('🎵 ' + t.t + ' – ' + (t.a || t.aa), 2600);
    if (RW.Studio) RW.Studio.onTrack(t);
  }
  function playList(list, i, shuffle) { let q = list.slice(); if (shuffle) { for (let k = q.length - 1; k > 0; k--) { const x = (Math.random() * (k + 1)) | 0; [q[k], q[x]] = [q[x], q[k]]; } q = sep(q); i = 0; } P.q = q; P.shuffle = !!shuffle; P.err = 0; C.openPanel(null); playAt(i || 0); }
  function stop(radio) { au.pause(); au.removeAttribute('src'); try { au.load(); } catch (e) { } P.on = false; P.cur = null; P.lines = []; bar(); if (RW.Studio) RW.Studio.onTrack(null); if (radio && C.radioOn) C.radioOn(); }
  function toggle() { if (!P.cur) return; if (au.paused) au.play().catch(() => { }); else au.pause(); bar(); }
  au.addEventListener('ended', () => { if (P.on) playAt(P.i + 1); });
  au.addEventListener('error', () => { if (P.on && au.src) setTimeout(() => P.on && playAt(P.i + 1), 800); });
  au.addEventListener('play', () => bar()); au.addEventListener('pause', () => bar());
  function session(t) {
    const ms = navigator.mediaSession; if (!ms) return;
    try { ms.metadata = new root.MediaMetadata({ title: t.t, artist: t.a || t.aa, album: t.al, artwork: t.c ? [{ src: cover(t.c), sizes: '512x512', type: 'image/jpeg' }] : [] });
      ms.setActionHandler('play', () => au.play()); ms.setActionHandler('pause', () => au.pause()); ms.setActionHandler('nexttrack', () => playAt(P.i + 1)); ms.setActionHandler('previoustrack', () => playAt(P.i - 1)); } catch (e) { }
  }
  // ---------------------------------------------------------------- Leiste (unter dem Radio-Chip) mit Songtext
  function bar() {
    const b = $('musicBar'); if (!b) return;
    b.hidden = !P.on || !P.cur; const n0 = $('now'); if (n0) n0.classList.toggle('music', !b.hidden); if (b.hidden) return;
    const t = P.cur;
    b.innerHTML = `<img alt="" src="${esc(cover(t.c))}"><div class="mi"><b>${esc(t.t)}</b><small>${esc(t.a || t.aa)} · RicoReWi Music</small><em id="musicLy"></em></div><span class="mc"><button type="button" data-m="prev" aria-label="Zurück">⏮</button><button type="button" data-m="pp" aria-label="Abspielen/Pause">${au.paused ? '▶' : '⏸'}</button><button type="button" data-m="next" aria-label="Weiter">⏭</button><button type="button" data-m="list" aria-label="Bibliothek">☰</button><button type="button" data-m="radio" aria-label="Zurück zum Radio">📻</button></span>`;
    const n = $('now'); if (n) n.classList.toggle('music', true);
  }
  function lyTick() {
    if (!P.on || !P.lines.length) return; const c = au.currentTime + 0.2; let k = -1;
    for (let i = 0; i < P.lines.length; i++) { if (P.lines[i].t <= c) k = i; else break; }
    if (k !== P.lyIdx) { P.lyIdx = k; const el = $('musicLy'); if (el) el.textContent = k >= 0 ? (P.lines[k].x || '♪') : ''; }
  }
  setInterval(lyTick, 250);
  // ---------------------------------------------------------------- Bibliothek (Panel)
  function open(t) {
    tab = t || tab; C.openPanel('pMusic'); render();
    load().then(render).catch(() => { $('musBody2').innerHTML = '<p class="hint">Die Musik ist gerade nicht erreichbar – gleich noch einmal versuchen.</p>'; });
  }
  function render() {
    const T2 = [['rel', '💿 Releases'], ['songs', '🎵 Alle Songs'], ['art', '🎤 Künstler']];
    $('musTabs2').innerHTML = T2.map(([k, n]) => `<button type="button" data-tab="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('');
    if (!L) { $('musBody2').innerHTML = '<p class="hint">Wird geladen …</p>'; return; }
    let h = `<div class="mus-top"><button type="button" class="primary" data-all="1">🔀 Alles im Zufall</button><button type="button" data-all="new">🆕 Neueste zuerst</button>${P.on ? '<button type="button" data-radio="1">📻 Zurück zum Radio</button>' : ''}</div>`;
    if (openRel && L.rel[openRel]) { const r = L.rel[openRel];
      h += `<div class="mus-rel"><img alt="" src="${esc(cover(r.c))}"><div><b>${esc(r.title)}</b><small>${esc(r.artist)} · ${esc(r.year)} · ${r.tracks.length} Songs</small><button type="button" class="primary" data-playrel="${esc(r.k)}">▶ Abspielen</button> <button type="button" data-back="1">◀ Zurück</button></div></div>` + rows(r.tracks, 'rel:' + r.k);
    } else if (tab === 'rel') h += '<div class="mus-grid">' + L.rels.map(r => `<button type="button" class="mus-card" data-rel="${esc(r.k)}"><img alt="" loading="lazy" src="${esc(cover(r.c))}"><b>${esc(r.title)}</b><small>${esc(r.artist)}${r.year ? ' · ' + esc(r.year) : ''}</small></button>`).join('') + '</div>';
    else if (tab === 'songs') h += rows(L.rels.flatMap(r => r.tracks), 'all');
    else { const arts = {}; L.rels.forEach(r => { (arts[r.artist] = arts[r.artist] || []).push(r); });
      h += Object.keys(arts).sort().map(a => `<h3>🎤 ${esc(a)} <button type="button" class="mini" data-art="${esc(a)}">▶ alle</button></h3><div class="mus-grid">` + arts[a].map(r => `<button type="button" class="mus-card" data-rel="${esc(r.k)}"><img alt="" loading="lazy" src="${esc(cover(r.c))}"><b>${esc(r.title)}</b><small>${esc(r.year)}</small></button>`).join('') + '</div>').join(''); }
    h += '<p class="hint">Eigene Songs von RicoReWi Music &amp; Media – Autoplay mit Weiter/Zurück, das Radio pausiert solange. Auch im RicoReWi Music &amp; Media Studio in der Stadt.</p>';
    $('musBody2').innerHTML = h;
  }
  function rows(list, key) { return '<ol class="mus-tl">' + list.map((t, i) => `<li><button type="button" data-list="${key}" data-i="${i}" class="${P.cur && P.cur.id === t.id ? 'now' : ''}"><img alt="" loading="lazy" src="${esc(cover(t.c))}"><span><b>${esc(t.t)}${t.x ? ' <i class="mus-e">E</i>' : ''}</b><small>${esc(t.a || t.aa)} · ${esc(t.al)}</small></span><em>${t.dur ? mmss(t.dur) : ''}</em></button></li>`).join('') + '</ol>'; }
  const listOf = key => key === 'all' ? L.rels.flatMap(r => r.tracks) : key.startsWith('rel:') ? (L.rel[key.slice(4)] || { tracks: [] }).tracks : [];
  function bindUi() {
    $('musTabs2').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; openRel = ''; render(); } });
    $('musBody2').addEventListener('click', e => {
      const g = s => e.target.closest(s); let b;
      if ((b = g('[data-rel]'))) { openRel = b.dataset.rel; render(); $('musBody2').scrollTop = 0; return; }
      if (g('[data-back]')) { openRel = ''; render(); return; }
      if ((b = g('[data-playrel]'))) return playList(L.rel[b.dataset.playrel].tracks, 0);
      if ((b = g('[data-list]'))) return playList(listOf(b.dataset.list), +b.dataset.i);
      if ((b = g('[data-all]'))) return b.dataset.all === 'new' ? playList(L.rels.flatMap(r => r.tracks), 0) : playList(L.tracks, 0, true);
      if ((b = g('[data-art]'))) return playList(L.rels.filter(r => r.artist === b.dataset.art).flatMap(r => r.tracks), 0, true);
      if (g('[data-radio]')) { stop(true); render(); }
    });
    document.addEventListener('click', e => { const b = e.target.closest('#musicBar [data-m]'); if (!b) return; const k = b.dataset.m;
      if (k === 'prev') playAt(au.currentTime > 4 ? P.i : P.i - 1); else if (k === 'next') playAt(P.i + 1); else if (k === 'pp') toggle(); else if (k === 'list') open(); else if (k === 'radio') stop(true); });
  }
  RW.Music = {
    init(ctx) { C = ctx; bindUi(); }, open, load, playList, stop, toggle, cover,
    active: () => P.on, current: () => P.cur, audio: au, lines: () => P.lines, lyIdx: () => P.lyIdx,
    shuffleAll: () => load().then(l => playList(l.tracks, 0, true)).catch(() => C.toast('🎵 Die Musik ist gerade nicht erreichbar.')),
    setVol: v => { au.volume = v; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
