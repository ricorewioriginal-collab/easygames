/* RicoReWi World – Inhalte von ricorewi-radio.de direkt im Spiel, über dieselben Schnittstellen wie die Homepage:
   Chat = Hörer-Wand („Mach mit“, mm_wall*), Wünschen + Hörer-Voting (wish_*), Charts + Daumen-Voting (Control Center week_charts/chart_vote),
   Frage des Tages, Quiz, Song-Duell, Rangliste (mm_home, mm_q_vote, mm_quiz_answer, wish_duel_vote), Magazin (news_public).
   Anmeldung: dasselbe AnMaCha-Konto wie auf der Homepage (../cloud/anmacha-account.js). */
(function (root) {
  'use strict';
  const RW = root.RW, D = RW.Data;
  const API = RW.Online.api, CC = 'https://www.ricorewi-radio.de/control/', PORTAL = 'https://www.ricorewi-radio.de/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = RW.Site = {};
  const A = () => root.AnMaChaAccount || null;
  const token = () => { try { return (A() && A().token && A().token()) || ''; } catch (e) { return ''; } };
  const user = () => { try { return (A() && A().user && A().user()) || null; } catch (e) { return null; } };
  const login = () => { try { A() && A().login(); } catch (e) { } };
  const ago = t => { const s = Math.max(0, Date.now() / 1000 - t); return s < 60 ? 'gerade eben' : s < 3600 ? 'vor ' + Math.floor(s / 60) + ' Min.' : s < 86400 ? 'vor ' + Math.floor(s / 3600) + ' Std.' : 'vor ' + Math.floor(s / 86400) + ' T.'; };
  const PUBLIC = ['news_public', 'wish_info', 'wish_pool', 'wish_vote_state'];   // ohne Anmeldung abrufen (keine Vorab-Anfrage nötig)
  async function req(action, body, qs) {
    const h = {}; if (token() && !PUBLIC.includes(action)) h.Authorization = 'Bearer ' + token(); if (body) h['Content-Type'] = 'application/json';
    try { const r = await fetch(API + '?action=' + action + (qs || ''), { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined, cache: 'no-store', credentials: 'omit' }); const d = await r.json().catch(() => ({})); return { code: r.status, d }; }
    catch (e) { return { code: 0, d: { status: 'error', message: 'Keine Verbindung – bitte gleich noch einmal versuchen.' } }; }
  }
  S.req = req;
  const loginRow = why => user() ? `<p class="hint">Angemeldet als <b>${esc(user().name)}</b></p>` : `<div class="login"><span>${esc(why)}</span><button type="button" class="primary" data-login>🔑 Anmelden</button></div>`;
  document.addEventListener('click', e => { if (e.target.closest('[data-login]')) login(); });
  try { root.addEventListener('anmacha-account-changed', () => { if (S.refresh) S.refresh(); }); } catch (e) { }

  // ================================================================ Chat (Hörer-Wand)
  let chatScope = '', chatTimer = 0, chatPosts = [];
  S.openChat = function (scope) {
    chatScope = scope || '';
    const st = chatScope ? D.station(chatScope) : null;
    $('chatTitle').textContent = st ? '💬 Chat · ' + st.name : '💬 Chat · ganzes Netzwerk';
    $('chatLogin').innerHTML = loginRow('Schreiben geht mit deinem RicoReWi-Konto – wie auf der Hörer-Wand der Homepage.');
    $('chatForm').hidden = !user(); $('chatMsg').textContent = '';
    RW.Game.openPanel('pChat'); loadChat(); clearInterval(chatTimer); chatTimer = setInterval(() => { if ($('pChat').hidden) clearInterval(chatTimer); else loadChat(); }, 8000);
    S.refresh = () => { $('chatLogin').innerHTML = loginRow('Schreiben geht mit deinem RicoReWi-Konto.'); $('chatForm').hidden = !user(); };
  };
  async function loadChat() {
    const r = await req('mm_wall', null, '&limit=25' + (chatScope ? '&station=' + encodeURIComponent(chatScope) : ''));
    if (r.d.status !== 'ok') { $('chatList').innerHTML = `<p class="hint">${esc(r.d.message || 'Der Chat ist gerade nicht erreichbar.')}</p>`; return; }
    chatPosts = r.d.posts || [];
    $('chatList').innerHTML = chatPosts.length ? chatPosts.map(p => `<div class="post${p.kind === 'sys' ? ' sys' : ''}"><div class="ph"><b>${esc(p.name || 'Gast')}</b>${p.kind === 'gruss' && p.to ? ` <span>💌 an ${esc(p.to)}</span>` : ''}${p.kind === 'song' && p.track ? ` <span>🎧 ${esc(p.track)}</span>` : ''}<small>${ago(p.t)}</small></div><p>${esc(p.text)}</p>${(p.replies || []).slice(-2).map(x => `<p class="re">↳ <b>${esc(x.name)}</b> ${esc(x.text)}</p>`).join('')}${p.kind !== 'sys' && !p.own ? `<button type="button" class="mini" data-report="${p.id}" title="Beitrag melden">⚑ Melden</button>` : ''}</div>`).join('') : '<p class="hint">Noch nichts los – schreib den ersten Beitrag!</p>';
  }
  S.sendChat = async function () {
    const inp = $('chatIn'), text = inp.value.trim(); if (!text) return;
    if (!user()) { login(); return; }
    $('chatSend').disabled = true; $('chatMsg').textContent = '';
    const r = await req('mm_wall_post', { text, kind: 'talk', nick: (user() || {}).name || '', scope: chatScope, station: chatScope, limit: 25 }, chatScope ? '&station=' + encodeURIComponent(chatScope) : '');
    $('chatSend').disabled = false;
    if (r.d.status === 'ok') {
      inp.value = ''; if (r.d.id) RW.Online.event('chat', r.d.id); RW.Game.bubble(RW.Game.player, text, 6);
      loadChat();
    } else { $('chatMsg').textContent = r.d.message || 'Senden ging nicht.'; if (r.code === 401) login(); }
  };
  $('chatList').addEventListener('click', async e => {
    const b = e.target.closest('[data-report]'); if (!b) return; b.disabled = true;
    const r = await req('mm_wall_report', { id: +b.dataset.report }); b.textContent = r.d.status === 'ok' ? '✓ Gemeldet' : (r.d.message || 'Melden ging nicht');
  });

  // ================================================================ Wünschen + Hörer-Voting (Wunschstunde der Homepage)
  let wishSt = '', wishSeq = 0, wishTimer = 0, wishItems = [];
  function statusText(info) {
    if (info && info.live && info.live.on) return { on: false, text: 'Live-Sendung läuft – Wünsche gerade per Studiomail' };
    const any = !!(info && info.anytime);
    if (!info || !info.enabled || !info.next_start) return any ? { on: true, text: 'Wünsche jederzeit möglich' } : { on: false, text: 'Die Wunschstunde ist bei diesem Sender gerade aus.' };
    const s = new Date(info.next_start), e = new Date(info.next_end), hm = d => d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }), now = Date.now();
    if (now >= s.getTime() && now < e.getTime()) return { on: true, text: 'Wunschstunde läuft jetzt – bis ' + hm(e) + ' Uhr' };
    return { on: true, text: 'Wunschstunde: ' + s.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' }) + ', ' + hm(s) + '–' + hm(e) + ' Uhr' + (any ? ' · Wünsche auch jetzt möglich' : '') };
  }
  S.openWish = async function (slug) {
    wishSt = slug; const st = D.station(slug);
    $('wishTitle').textContent = '💖 Wünschen bei ' + st.name; $('wishStatus').textContent = 'Lädt …'; $('wishRes').innerHTML = ''; $('wishMsg').textContent = ''; $('wishQ').value = ''; $('wishVote').innerHTML = '';
    $('wishLogin').innerHTML = loginRow('Wünschen geht auch ohne Anmeldung; angemeldet steht dein Name dabei.');
    RW.Game.openPanel('pWish');
    S.refresh = () => { $('wishLogin').innerHTML = loginRow('Wünschen geht auch ohne Anmeldung.'); };
    const r = await req('wish_info', null, '&station=' + encodeURIComponent(slug)); const st2 = statusText(r.d);
    $('wishStatus').textContent = st2.text; $('wishSearch').hidden = !st2.on;
    loadVote(); clearInterval(wishTimer); wishTimer = setInterval(() => { if ($('pWish').hidden) clearInterval(wishTimer); else loadVote(); }, 10000);
  };
  const vKey = (rid) => 'rrWorld.vote:' + wishSt + ':' + rid;
  async function loadVote() {
    const r = await req('wish_vote_state', null, '&station=' + encodeURIComponent(wishSt)); const v = r.d.status === 'ok' ? r.d.vote : null, rd = v && v.round;
    if (!rd) { $('wishVote').innerHTML = v && v.last ? `<p class="hint">🏆 Zuletzt gewonnen: <b>${esc(v.last.title)}</b> · ${esc(v.last.artist)}</p>` : ''; return; }
    let mine = 0; try { mine = +localStorage.getItem(vKey(rd.id)) || 0; } catch (e) { }
    $('wishVote').innerHTML = `<h3>🗳️ Hörer-Voting – was läuft als Nächstes?</h3><p class="hint">${rd.total} ${rd.total === 1 ? 'Stimme' : 'Stimmen'}${mine ? ' · Danke für deine Stimme!' : ''}</p>` +
      rd.candidates.map(c => `<button type="button" class="opt${mine === c.id ? ' mine' : ''}" data-vote="${c.id}" data-round="${rd.id}"${mine ? ' disabled' : ''}><i style="width:${mine || rd.total ? c.pct : 0}%"></i><span><b>${esc(c.title)}</b> · ${esc(c.artist)}</span>${mine ? `<em>${c.pct} %</em>` : ''}</button>`).join('');
  }
  $('wishVote').addEventListener('click', async e => {
    const b = e.target.closest('[data-vote]'); if (!b) return; b.disabled = true;
    const r = await req('wish_vote', { station: wishSt, round_id: +b.dataset.round, track_id: +b.dataset.vote });
    if (r.d.status === 'ok') { try { localStorage.setItem(vKey(+b.dataset.round), b.dataset.vote); } catch (er) { } RW.Game.toast('🗳️ Stimme gezählt!'); RW.Game.quest('wish', 1); }
    else $('wishMsg').textContent = r.d.message || 'Die Stimme konnte nicht gezählt werden.';
    loadVote();
  });
  let wishT = 0;
  $('wishQ').addEventListener('input', e => { clearTimeout(wishT); wishT = setTimeout(() => searchWish(e.target.value), 450); });
  async function searchWish(q) {
    const my = ++wishSeq; q = q.trim(); if (q.length < 2) { $('wishRes').innerHTML = ''; return; }
    $('wishRes').innerHTML = '<p class="hint">Suche im Musikpool …</p>';
    const r = await req('wish_pool', null, '&station=' + encodeURIComponent(wishSt) + '&q=' + encodeURIComponent(q)); if (my !== wishSeq) return;
    if (r.d.status !== 'ok') { $('wishRes').innerHTML = `<p class="hint">${esc(r.d.message || 'Die Suche ist gerade nicht möglich.')}</p>`; return; }
    wishItems = r.d.items || [];
    $('wishRes').innerHTML = wishItems.length ? wishItems.map((x, i) => `<div class="row2"><span><b>${esc(x.title)}</b><small>${esc(x.artist)}</small></span><button type="button" class="primary" data-wish="${i}">💖 Wünschen</button></div>`).join('') : '<p class="hint">Nichts gefunden – der Titel ist nicht im Musikpool dieses Senders.</p>';
  }
  $('wishRes').addEventListener('click', async e => {
    const b = e.target.closest('[data-wish]'); if (!b) return; const x = wishItems[+b.dataset.wish]; if (!x) return; b.disabled = true;
    const u = user(); const r = await req('wish_add', { station: wishSt, track_id: x.id, artist: x.artist, title: x.title, nick: (u && u.name) || '' });
    if (r.d.status === 'ok') { b.textContent = '✓ Gewünscht'; $('wishMsg').textContent = '💖 Dein Wunsch ist angekommen: ' + x.title + ' – ' + x.artist; RW.Game.quest('wish', 1); RW.Game.spark(5, 'Wunsch abgeschickt'); }
    else { b.disabled = false; $('wishMsg').textContent = r.d.message || 'Der Wunsch konnte nicht gespeichert werden.'; if (r.code === 401) login(); }
  });

  // ================================================================ Charts (Hörer-Charts der Woche mit Daumen-Voting)
  let chartSt = '', chartRows = [];
  const voter = () => { try { let k = localStorage.getItem('rrw_chart_voter'); if (!k || !/^[a-z0-9]{16,40}$/.test(k)) { k = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('rrw_chart_voter', k); } return k; } catch (e) { return ''; } };
  const ccPost = (action, body) => fetch(CC + 'cron.php?action=' + action, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) }).then(r => r.ok ? r.json() : null).catch(() => null);
  S.chartsTop = async (station, n) => { try { const r = await fetch(CC + 'api.php?action=week_charts' + (station ? '&station=' + encodeURIComponent(station) : ''), { credentials: 'omit' }); const j = await r.json(); return (j.items || []).slice(0, n || 5); } catch (e) { return []; } };
  S.openCharts = async function (station) {
    chartSt = station || '';
    $('chartTabs').innerHTML = `<button type="button" data-cst=""${chartSt ? '' : ' class="on"'}>🌐 Netzwerk</button>` + (RW.Game.area && RW.Game.area.station ? `<button type="button" data-cst="${RW.Game.area.station}"${chartSt === RW.Game.area.station ? ' class="on"' : ''}>📻 ${esc(D.station(RW.Game.area.station).name)}</button>` : '');
    $('chartList').innerHTML = '<p class="hint">Charts werden geladen …</p>'; $('chartMsg').textContent = '';
    RW.Game.openPanel('pCharts');
    let j = null; try { const r = await fetch(CC + 'api.php?action=week_charts' + (chartSt ? '&station=' + encodeURIComponent(chartSt) : '') + '&t=' + Date.now(), { credentials: 'omit' }); j = await r.json(); } catch (e) { }
    if (!j || !j.items) { $('chartList').innerHTML = '<p class="hint">Die Charts sind gerade nicht erreichbar.</p>'; return; }
    chartRows = j.items;
    const mine = new Map(); const mv = await ccPost('chart_my_votes', { station: chartSt, voter_key: voter() }); ((mv && mv.votes) || []).forEach(v => mine.set((v.artist + '|' + v.title).toLowerCase(), v.direction));
    $('chartWeek').textContent = j.label || j.week || 'Hörer-Charts dieser Woche';
    $('chartList').innerHTML = chartRows.map((r, i) => { const d = mine.get((r.artist + '|' + r.title).toLowerCase()) || 0;
      return `<div class="crow${r.rank <= 3 ? ' top' : ''}"><span class="rk">${r.rank}</span><span class="t"><b>${esc(r.title)}</b><small>${esc(r.artist)} · ${r.points} Punkte</small></span><span class="vt"><button type="button" data-cv="1" data-i="${i}" class="${d === 1 ? 'on' : ''}" aria-label="Daumen hoch">👍 <small>${r.up || 0}</small></button><button type="button" data-cv="-1" data-i="${i}" class="${d === -1 ? 'on' : ''}" aria-label="Daumen runter">👎 <small>${r.down || 0}</small></button></span></div>`; }).join('');
  };
  $('chartTabs').addEventListener('click', e => { const b = e.target.closest('[data-cst]'); if (b) S.openCharts(b.dataset.cst); });
  $('chartList').addEventListener('click', async e => {
    const b = e.target.closest('[data-cv]'); if (!b) return; const r = chartRows[+b.dataset.i]; if (!r) return;
    b.parentNode.querySelectorAll('button').forEach(x => x.disabled = true);
    const j = await ccPost('chart_vote', { station: chartSt, artist: r.artist, title: r.title, direction: +b.dataset.cv, voter_key: voter() });
    b.parentNode.querySelectorAll('button').forEach(x => x.disabled = false);
    if (j && j.status === 'ok') { b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b && !x.classList.contains('on'))); RW.Game.toast(+b.dataset.cv > 0 ? '👍 Abgestimmt!' : '👎 Abgestimmt!'); RW.Game.quest('wish', 1); }
    else $('chartMsg').textContent = (j && j.message) || 'Gerade nicht möglich – bitte gleich noch einmal.';
  });

  // ================================================================ Mach mit: Frage des Tages, Quiz, Song-Duell, Rangliste
  let mm = null, duel = null, duelSt = '';
  S.openMitmach = async function () {
    $('mmLogin').innerHTML = loginRow('Mit Anmeldung zählen deine Punkte für die Wochen-Rangliste – wie auf der Homepage.');
    $('mmBody').innerHTML = '<p class="hint">Lädt …</p>'; RW.Game.openPanel('pMitmach');
    S.refresh = () => { $('mmLogin').innerHTML = loginRow('Mit Anmeldung zählen deine Punkte.'); loadMm(); };
    loadMm();
  };
  async function loadMm() {
    const ids = ['ricorewi', 'anmacha24', 'chartradio24'], wi = Promise.all(ids.map(id => req('wish_info', null, '&station=' + id)));
    const r = await req('mm_home'); mm = r.d.status === 'ok' ? r.d : null; paintMm();
    const ws = await wi; duel = null; ws.some((w, i) => { if (w.d && w.d.duel && w.d.duel.round) { duel = w.d.duel; duelSt = ids[i]; return true; } return false; });
    if (duel) paintMm();
  }
  function paintMm() {
    if (!mm) { $('mmBody').innerHTML = '<p class="hint">Mach mit ist gerade nicht erreichbar.</p>'; return; }
    const q = mm.question, z = mm.quiz, rk = mm.ranking; let h = '';
    if (q) { const v = q.mine !== null && q.mine !== undefined; h += `<div class="card"><h3>❓ Frage des Tages</h3><p><b>${esc(q.q)}</b></p>${q.options.map(o => `<button type="button" class="opt${v && q.mine === o.i ? ' mine' : ''}" data-q="${o.i}"${v ? ' disabled' : ''}><i style="width:${v ? o.pct : 0}%"></i><span>${esc(o.text)}</span>${v ? `<em>${o.pct} %</em>` : ''}</button>`).join('')}</div>`; }
    if (z) { const v = z.mine !== null && z.mine !== undefined; h += `<div class="card"><h3>💡 Quiz des Tages</h3><p><b>${esc(z.q)}</b></p>${z.options.map((t, i) => `<button type="button" class="opt${v && i === z.correct ? ' right' : ''}${v && i === z.mine && i !== z.correct ? ' wrong' : ''}" data-z="${i}"${v ? ' disabled' : ''}><span>${esc(t)}</span>${v && i === z.correct ? '<em>✓</em>' : ''}</button>`).join('')}${v ? `<p class="hint">${z.right ? 'Richtig! 🎉' : 'Knapp daneben – morgen gibt es ein neues Quiz.'}</p>` : ''}</div>`; }
    if (duel && duel.round) { const r = duel.round; let mine = 0; try { mine = +localStorage.getItem('rrWorld.duel:' + duelSt + ':' + r.id) || 0; } catch (e) { } const show = mine || r.status !== 'open';
      h += `<div class="card"><h3>⚡ Song-Duell des Tages · ${esc(D.station(duelSt).name)}</h3>${r.candidates.map((c, i) => `${i ? '<p class="vs">VS</p>' : ''}<button type="button" class="opt${mine === c.id ? ' mine' : ''}" data-duel="${c.id}" data-round="${r.id}"${show ? ' disabled' : ''}><i style="width:${show ? c.pct : 0}%"></i><span><b>${esc(c.title)}</b> · ${esc(c.artist)}</span>${show ? `<em>${c.pct} %</em>` : ''}</button>`).join('')}<p class="hint">${user() ? 'Der Gewinner läuft heute Abend.' : 'Abstimmen geht mit Anmeldung.'}</p></div>`; }
    if (rk && rk.top) h += `<div class="card"><h3>🏆 Wochen-Rangliste</h3><ol class="rank">${rk.top.slice(0, 10).map(x => `<li${x.me ? ' class="me"' : ''}><b>${esc(x.name)}</b><span>${x.points} P.</span></li>`).join('')}</ol>${rk.me ? `<p class="hint">Du: Platz ${rk.me.rank} mit ${rk.me.points} Punkten</p>` : ''}</div>`;
    $('mmBody').innerHTML = h || '<p class="hint">Heute gibt es hier nichts zu tun.</p>';
  }
  $('mmBody').addEventListener('click', async e => {
    const q = e.target.closest('[data-q]'), z = e.target.closest('[data-z]'), d = e.target.closest('[data-duel]');
    const nick = (user() || {}).name || '';
    if (q) { q.disabled = true; const r = await req('mm_q_vote', { option: +q.dataset.q, nick, scope: '' }); if (r.d.status !== 'ok') RW.Game.toast(r.d.message || 'Ging nicht.'); else RW.Game.spark(3, 'Frage des Tages'); loadMm(); }
    if (z) { z.disabled = true; const r = await req('mm_quiz_answer', { option: +z.dataset.z, nick, scope: '' }); if (r.d.status !== 'ok') RW.Game.toast(r.d.message || 'Ging nicht.'); else RW.Game.spark(3, 'Quiz des Tages'); loadMm(); }
    if (d) { if (!user()) { login(); return; } d.disabled = true; const r = await req('wish_duel_vote', { station: duelSt, round_id: +d.dataset.round, track_id: +d.dataset.duel }); if (r.d.status === 'ok') { try { localStorage.setItem('rrWorld.duel:' + duelSt + ':' + d.dataset.round, d.dataset.duel); } catch (er) { } RW.Game.toast('⚡ Stimme gezählt!'); } else RW.Game.toast(r.d.message || 'Ging nicht.'); loadMm(); }
  });

  // ================================================================ Sender-Infos von laut.fm (Clubs, Steckbrief, Sendeplan)
  const LF = 'https://api.laut.fm/station/', lfCache = {};
  const lfGet = async (path, ttl) => { const k = path, c = lfCache[k]; if (c && Date.now() - c.t < (ttl || 60000)) return c.d; try { const r = await fetch(LF + path, { credentials: 'omit' }); if (!r.ok) throw 0; const d = await r.json(); lfCache[k] = { t: Date.now(), d }; return d; } catch (e) { return c ? c.d : null; } };
  S.currentSong = async slug => { const d = await lfGet(slug + '/current_song', 30000); return d && d.title ? { title: d.title, artist: (d.artist && d.artist.name) || '' } : null; };
  S.listeners = async slug => { const d = await lfGet(slug + '/listeners', 45000); return typeof d === 'number' ? d : null; };
  // Echter Musikfakt: erster Satz aus dem deutschen Wikipedia-Artikel zum Künstler (nur wenn es wirklich um Musik geht)
  const wikiCache = {};
  S.wikiFact = async artist => {
    const name = String(artist || '').split(/\s+(feat\.?|ft\.?|&|x|und|vs\.?)\s+|,/i)[0].trim(); if (!name) return null;
    if (name in wikiCache) return wikiCache[name];
    let out = null;
    try {
      const r = await fetch('https://de.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(name.replace(/ /g, '_')), { credentials: 'omit' });
      if (r.ok) { const j = await r.json();
        const txt = String(j.extract || ''), music = /(Sänger|Sängerin|Band|Musiker|Musikerin|Rapper|Rapperin|DJ|Musikprodu|Komponist|Komponistin|Musikgruppe|Duo|Songwriter|Popgruppe|Rockband|Schlagersänger|Liedermacher)/;
        if (j.type !== 'disambiguation' && music.test(txt + ' ' + (j.description || ''))) { const sent = txt.match(/^.{20,260}?[.!?](\s|$)/); out = { text: (sent ? sent[0] : txt.slice(0, 240)).trim(), url: (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) || '' }; } }
    } catch (e) { }
    return (wikiCache[name] = out);
  };
  S.latestArticle = async () => { const r = await req('news_public', null, '&limit=3'); const a = (r.d.articles || [])[0]; return a ? { title: a.title } : null; };
  S.stationInfo = async slug => { const [station, last, listeners] = await Promise.all([lfGet(slug, 300000), lfGet(slug + '/last_songs', 45000), lfGet(slug + '/listeners', 45000)]); return { station, last: Array.isArray(last) ? last : [], listeners: typeof listeners === 'number' ? listeners : null }; };
  const link3 = x => typeof x === 'string' ? x : x && (x.url || x.link || x.href) || '';
  S.openStation = async function (slug) {
    const st = D.station(slug);
    $('stTitle').textContent = st.name; $('stBody').innerHTML = '<p class="hint">Lädt …</p>'; RW.Game.openPanel('pStation');
    const [info, sched] = await Promise.all([S.stationInfo(slug), lfGet(slug + '/schedule', 600000)]);
    const d = info.station || {}, tp = d.third_parties || {}, day = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date().getDay()], hr = new Date().getHours();
    const today = (Array.isArray(sched) ? sched : []).filter(x => x.day === day).sort((a1, b1) => a1.hour - b1.hour);
    const links = [['🎧 laut.fm', d.page_url || 'https://laut.fm/' + slug], ['🌐 Website', link3(tp.website)], ['📸 Instagram', link3(tp.instagram)], ['📻 ricorewi-radio.de', PORTAL + '#' + slug]].filter(l => l[1]);
    $('stBody').innerHTML = `<div class="sthead"><img src="assets/logos/${slug}.jpg" alt=""><div><b style="color:${st.color}">${esc(d.format || st.desc)}</b>${info.listeners != null ? `<small>🎧 ${info.listeners} hören gerade zu</small>` : ''}${d.location ? `<small>📍 ${esc(d.location)}</small>` : ''}${d.djs ? `<small>🎙️ ${esc(d.djs)}</small>` : ''}</div></div>`
      + (d.description ? `<p>${esc(d.description)}</p>` : '')
      + ((d.genres || []).length ? `<div class="chips">${d.genres.map(g => `<span>${esc(g)}</span>`).join('')}</div>` : '')
      + `<div class="actions left"><button type="button" class="primary" data-st="wish">💖 Wünschen</button><button type="button" data-st="charts">📊 Charts</button><button type="button" data-st="chat">💬 Chat</button><button type="button" data-st="go">🚪 Zum Club</button></div>`
      + (today.length ? `<h3>🗓️ Sendeplan heute</h3><div class="list sched">${today.map(x => `<div class="row2${hr >= x.hour && hr < (x.end_time || 24) ? ' now' : ''}"><span><b>${esc(x.name)}</b><small>${String(x.hour).padStart(2, '0')}:00–${String(x.end_time || 24).padStart(2, '0')}:00 Uhr</small></span>${hr >= x.hour && hr < (x.end_time || 24) ? '<em>läuft</em>' : ''}</div>`).join('')}</div>` : '')
      + ((d.top_artists || []).length ? `<h3>⭐ Top-Künstler</h3><div class="chips">${d.top_artists.slice(0, 10).map(n => `<span>${esc(n)}</span>`).join('')}</div>` : '')
      + (info.last.length ? `<h3>🎶 Zuletzt gespielt</h3><div class="list">${info.last.slice(0, 8).map(x => `<div class="row2"><span><b>${esc(x.title)}</b><small>${esc((x.artist && x.artist.name) || '')}</small></span><small>${x.started_at ? new Date(String(x.started_at).replace(' ', 'T').replace(/ ([+-]\d{4})$/, '$1')).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : ''}</small></div>`).join('')}</div>` : '')
      + `<h3>🔗 ${esc(st.name)} im Netz</h3><div class="links">${links.map(l => `<a href="${esc(l[1])}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}</div>`;
    $('stBody').onclick = e => { const b = e.target.closest('[data-st]'); if (!b) return; const k = b.dataset.st;
      if (k === 'wish') S.openWish(slug); else if (k === 'charts') S.openCharts(slug); else if (k === 'chat') S.openChat(slug); else { RW.Game.openPanel(null); RW.Game.goto('club:' + slug); } };
  };

  // ================================================================ RicoReWi & Social Media
  S.openSocial = function () {
    $('soBody').innerHTML = `<p>RicoReWi – <b>kreativ. echt. vielseitig.</b> Musik, Radio, Bücher, Games und Software: alles von RicoReWi im Netz.</p><h3>📱 Folge RicoReWi</h3><div class="sites">${D.SOCIAL.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener"><i>${x.icon}</i><span><b>${esc(x.name)} ${esc(x.who)}</b><small>${esc(x.note)}</small></span></a>`).join('')}</div><h3>🌐 Webseiten</h3><div class="sites">${D.SITES.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener"><i>${x.icon}</i><span><b>${esc(x.name)}</b><small>${esc(x.note)}</small></span></a>`).join('')}</div>`;
    RW.Game.openPanel('pSocial');
  };

  // ================================================================ Magazin (Kiosk)
  let mag = [];
  const abs = u => /^\/(?!\/)/.test(String(u || '')) ? PORTAL.replace(/\/$/, '') + u : String(u || '');   // Bilder des Portals liegen unter /cms/media/…
  const clean = html => { const doc = new DOMParser().parseFromString('<div>' + String(html || '') + '</div>', 'text/html'); doc.querySelectorAll('script,style,iframe,object,embed,form,link,meta').forEach(n => n.remove()); doc.querySelectorAll('*').forEach(n => { [...n.attributes].forEach(a => { if (/^on/i.test(a.name) || /^javascript:/i.test(a.value)) n.removeAttribute(a.name); }); if (n.tagName === 'A') { n.target = '_blank'; n.rel = 'noopener'; } if (n.tagName === 'IMG') { n.loading = 'lazy'; n.setAttribute('src', abs(n.getAttribute('src'))); } if (n.tagName === 'A') n.setAttribute('href', abs(n.getAttribute('href'))); }); return doc.body.firstChild.innerHTML; };
  S.openMagazin = async function () {
    $('magBody').innerHTML = '<p class="hint">Das neue Magazin wird geladen …</p>'; RW.Game.openPanel('pMag');
    const r = await req('news_public', null, '&limit=12'); mag = r.d.articles || [];
    if (!mag.length) { $('magBody').innerHTML = '<p class="hint">Das Magazin ist gerade nicht erreichbar.</p>'; return; }
    $('magBody').innerHTML = '<div class="mags">' + mag.map((a, i) => `<button type="button" class="mag" data-art="${i}">${a.image_url ? `<img src="${esc(abs(a.image_url))}" alt="" loading="lazy">` : '<span class="ph">📰</span>'}<b>${esc(a.title)}</b><small>${esc(a.category || '')}${a.published_at ? ' · ' + new Date(String(a.published_at).replace(' ', 'T')).toLocaleDateString('de-DE') : ''}</small></button>`).join('') + '</div>';
  };
  $('magBody').addEventListener('click', e => {
    const b = e.target.closest('[data-art]'); if (b) { const a = mag[+b.dataset.art]; if (!a) return;
      const url = a.is_external && a.external_url ? a.external_url : PORTAL + '#news/' + encodeURIComponent(a.slug);
      $('magBody').innerHTML = `<button type="button" class="mini" data-magback>◀ Alle Beiträge</button><article class="art">${a.image_url ? `<img src="${esc(abs(a.image_url))}" alt="">` : ''}<h3>${esc(a.title)}</h3>${a.excerpt ? `<p class="lead">${esc(a.excerpt)}</p>` : ''}${a.body_html ? clean(a.body_html) : ''}<p><a href="${esc(url)}" target="_blank" rel="noopener">Auf ricorewi-radio.de lesen ↗</a></p></article>`;
      $('magBody').scrollTop = 0; }
    if (e.target.closest('[data-magback]')) S.openMagazin();
  });
})(typeof window !== 'undefined' ? window : globalThis);
