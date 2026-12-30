'use strict';
/* Flattersturm × TikTok LIVE (../stream-tiktok.js, Anleitung ../TIKTOK-SPIELE.md). Rico fliegt nur, solange aus dem LIVE etwas kommt:
     auto   = Autoflug: Kommentare, Geschenke, Likes und Follows füllen Flugzeit, Rico steuert selbst. Ist sie leer, landet er und schläft.
     schlag = Flügelschlag: Jede Interaktion ist genau ein Flügelschlag, drei Leben, danach startet der nächste Flug von selbst.
     jagd   = Chat-Jagd: Autoflug mit fremden Vögeln (mit Zuschauernamen), jede Interaktion schießt.
   Ohne TikTok ändert sich am übrigen Spiel nichts. Der Probelauf erfindet Zuschauer und ist im Spiel als Probelauf gekennzeichnet. */
(() => {
  const FS = window.FS, G = FS && FS.spiel, $ = id => document.getElementById(id); if (!G) return;
  const { el, uhr } = FS, KEY = 'easygames.rico-flap.live', nm = s => String(s || 'Jemand').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g, '').trim().slice(0, 18) || 'Jemand', norm = s => String(s || '').toLowerCase().trim();
  const set = FS.liveSet = { art: 'auto', gift: true, chat_: true, like: true, follow: true, wort: '', chat: 'mittel', probe: false };
  try { const s = JSON.parse(localStorage.getItem(KEY)) || {}; for (const k in set) if (typeof s[k] === typeof set[k]) set[k] = s[k]; } catch (e) { /* Standard */ }
  if (!['auto', 'schlag', 'jagd'].includes(set.art)) set.art = 'auto'; if (!G.CHAT[set.chat]) set.chat = 'mittel'; set.probe = false;
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) { /* egal */ } };

  // ---------- Verbindung: Windows-App im selben Fenster, Browser/OBS im umgebenden stream.html ----------
  const bruecke = () => { try { if (window.EG_TIKTOK) return window.EG_TIKTOK; } catch (e) { /* nein */ } try { if (parent !== window && parent.EG_TIKTOK) return parent.EG_TIKTOK; } catch (e) { /* fremde Seite */ } return null; };
  const online = () => { try { return !!bruecke().online(); } catch (e) { return false; } };
  const live = () => { const r = G.run; return r && r.mode === 'live' && (G.state === 'play' || G.state === 'ready') ? r : null; };

  // ---------- Zuschauer ----------
  let fans = new Map(), letzte = [], fansNeu = true;
  const wer = (user, pf) => { const name = nm(user), key = norm(pf && pf.handle || name); let f = fans.get(key); if (!f) { if (fans.size > 2000) fans.delete(fans.keys().next().value); f = { key, name, pic: '', pkt: 0, t: 0 }; fans.set(key, f); } if (pf && /^https:\/\//.test(pf.pic || '')) f.pic = pf.pic; return f; };
  const gutschrift = (f, p) => { f.pkt += p; letzte = [f.name, ...letzte.filter(n => n !== f.name)].slice(0, 12); fansNeu = true; };
  FS.liveName = () => letzte.length ? letzte[Math.random() * letzte.length | 0] : null;
  function einblenden(f, text, plus) { const d = el('div', 'gabe'), t = el('span'); t.append(el('b', '', f.name), el('small', '', text)); d.append(FS.avatar(f), t); if (plus) d.append(el('strong', '', plus)); $('gaben').append(d); while ($('gaben').children.length > 2) $('gaben').firstChild.remove(); setTimeout(() => d.remove(), 4600); }

  // ---------- Aktionen: im Einstellungsfenster jedem Geschenk zuweisbar ----------
  let mal = 1, malBis = 0;   // TikTok meldet ×50, stream-tiktok.js ruft höchstens fünfmal auf: den Rest hier ausgleichen
  const flug = sek => (f) => { const n = sek * (Date.now() < malBis ? mal : 1); if (!G.impuls(n, f)) return false; gutschrift(f, n); FS.sfx.geschenk(); return ['schenkt Rico Flugzeit', G.run.art === 'schlag' ? 'Aufwind' : '+' + (n < 60 ? Math.round(n) + ' s' : uhr(n))]; };
  const AKT = [
    { id: 'flieg', icon: '🪽', label: 'Ein Flügelschlag, +3 s', still: 1, f: f => { if (!G.impuls(3, f, true)) return false; gutschrift(f, 3); return true; } },
    { id: 'likes', icon: '❤️', label: 'Likes: +5 s', still: 1, f: f => set.like && G.impuls(5, null) },
    { id: 'flug10', icon: '🌹', label: 'Flugzeit +10 s', f: flug(10) }, { id: 'flug30', icon: '🫰', label: 'Flugzeit +30 s', f: flug(30) }, { id: 'flug60', icon: '🧴', label: 'Flugzeit +1 Minute', f: flug(60) },
    { id: 'flug180', icon: '🧢', label: 'Flugzeit +3 Minuten', f: flug(180) }, { id: 'flug600', icon: '💸', label: 'Flugzeit +10 Minuten', f: flug(600) }, { id: 'flug3600', icon: '🦁', label: 'Flugzeit eine Stunde', f: flug(3600) },
    { id: 'schild', icon: '🛡️', label: 'Schutzblase für Rico', cd: 3, alle: 1, f: () => G.kraftGeben('schild') && ['legt eine Schutzblase um Rico'] },
    { id: 'regen', icon: '🎵', label: 'Notenregen', cd: 4, alle: 1, f: () => { for (let i = 0; i < 46; i++) setTimeout(() => FS.welt.partikel({ x: FS.rand(-5, 12), y: FS.rand(11, 14), z: FS.rand(-3, 3), vy: -3, g: 3, l: 2.6, s: .7, c: ['#ffc53d', '#25f4ee', '#fe2c55'][i % 3], k: 1.5, form: FS.FORM.note, dr: 2, mit: .3 }), i * 40); return ['lässt Noten regnen']; } },
    { id: 'welt', icon: '🌍', label: 'Nächste Welt', cd: 6, alle: 1, f: () => { const r = G.run; if (!['live', 'endlos'].includes(r.mode)) return false; const w = (FS.welt.id + 1) % 5; r.cfg.world = w; if (r.mode === 'live') r.passed = Math.ceil((r.passed + 1) / 15) * 15; FS.welt.setWelt(r.mode === 'live' ? Math.floor(r.passed / 15) % 5 : w, true); return ['schickt Rico in die nächste Welt']; } },
    { id: 'power', icon: '🎁', label: 'Power-up (Vogeljagd, Chat-Jagd)', cd: 2, alle: 1, f: () => { const r = G.run; if (r.mode !== 'jagd' && r.art !== 'jagd') return false; const k = ['drei', 'schnell', 'laser', 'bombe'][Math.random() * 4 | 0]; G.kraftGeben(k); return ['schenkt Rico ' + FS.POWERUPS[k].name]; } },
    { id: 'schwarm', icon: '🐦‍⬛', label: 'Schwarm fremder Vögel (Vogeljagd, Chat-Jagd)', cd: 8, alle: 1, f: f => { const r = G.run; if (r.mode !== 'jagd' && r.art !== 'jagd') return false; for (let i = 0; i < 4; i++) G.gegnerNeu(['kraehe', 'taucher'][i % 2], f.name, FS.welt.view.camX + FS.welt.view.w / 2 + 1.5 + i * 1.1, 2.5 + i * 1.8); return ['schickt dir einen Schwarm']; } },
    { id: 'schubs', icon: '💨', label: 'Windstoß: Rico flattert ungewollt (Klassik, Reise, Jagd)', cd: 5, alle: 1, f: () => { if (G.run.mode === 'live' || G.state !== 'play') return false; G.flap(); return ['pustet Rico nach oben']; } }
  ];
  const zuletzt = {};
  function aktion(a, user, pf) { const r = G.run; if (!r || !(G.state === 'play' || G.state === 'ready') || !a.alle && r.mode !== 'live') return false; if (a.cd && Date.now() - (zuletzt[a.id] || 0) < a.cd * 1000) return false; const f = wer(user, pf), x = a.f(f); if (!x) return false; zuletzt[a.id] = Date.now(); if (!a.still && Array.isArray(x)) einblenden(f, x[0], x[1]); return true; }

  // ---------- Feste Geschenke ----------
  const GABEN = [['Rose', '🌹', 'game:flug10', '+10 Sekunden'], ['TikTok', '🎵', 'game:flug10', '+10 Sekunden'], ['GG', '🎮', 'game:flug10', '+10 Sekunden'], ['Finger Heart', '🫰', 'game:flug30', '+30 Sekunden'], ['Rosa', '🌸', 'game:flug30+game:regen', '+30 Sekunden, Notenregen'], ['Perfume', '🧴', 'game:flug60', '+1 Minute'], ['Doughnut', '🍩', 'game:flug60+game:schild', '+1 Minute, Schutzblase'], ['Cap', '🧢', 'game:flug180+game:power', '+3 Minuten, Power-up'], ['Paper Crane', '🕊️', 'game:flug180+game:schwarm', '+3 Minuten, Vogelschwarm'], ['Confetti', '🎊', 'game:flug180+game:regen', '+3 Minuten, Notenregen'], ['Money Gun', '💸', 'game:flug600+game:regen', '+10 Minuten, Notenregen'], ['Galaxy', '🌌', 'game:flug600+game:welt', '+10 Minuten, neue Welt'], ['Lion', '🦁', 'game:flug3600+game:welt', 'Eine Stunde, neue Welt']];
  const belegt = n => { let l = GABEN.map(g => ({ gift: g[0] })); try { const c = bruecke().config(), e = c.games && c.games['rico-flap'] || {}; if (Array.isArray(e.gifts)) l = l.concat(e.gifts); } catch (e) { /* Standard */ } return l.some(g => norm(g.gift) === norm(n)); };

  // ---------- Rohe Ereignisse aus dem LIVE ----------
  function ereignis(ev, pf) {
    if (!live()) return false; const f = () => wer(ev.user, pf);
    if (ev.type === 'chat') { if (!set.chat_) return true; const w = norm(set.wort), t = norm(ev.text).replace(/^[!/#]/, ''); if (!t || w && !t.split(/\s+/).includes(w)) return true; const q = f(); if (Date.now() - q.t < 2000) return true; q.t = Date.now(); if (G.impuls(3, q, true)) gutschrift(q, 3); return true; }
    if (ev.type === 'gift') {
      if (!set.gift) return true; const n = Math.max(1, ev.count | 0); mal = Math.max(1, n / 5); malBis = Date.now() + 400;
      if (!belegt(ev.gift)) { const s = Math.min(3600, Math.max(10, (+ev.diamonds || 1) * 1.2) * n), q = f(); if (G.impuls(s, q)) { gutschrift(q, s); FS.sfx.geschenk(); einblenden(q, 'schenkt ' + nm(ev.gift || 'etwas'), G.run.art === 'schlag' ? 'Aufwind' : '+' + (s < 60 ? Math.round(s) + ' s' : uhr(s))); } }
      return false;
    }
    if (set.follow && /^(follow|share|sub)$/.test(ev.type)) { const s = { follow: 15, share: 10, sub: 120 }[ev.type], q = f(); if (G.impuls(s, q)) { gutschrift(q, s); einblenden(q, { follow: 'folgt dir jetzt', share: 'teilt dein LIVE', sub: 'ist jetzt Abo-Mitglied' }[ev.type], G.run.art === 'schlag' ? 'Aufwind' : '+' + (s < 60 ? s + ' s' : uhr(s))); } }
    return false;
  }
  window.EasyGamesStream = {
    actions: AKT.map(a => ({ id: a.id, icon: a.icon, label: a.label, run: (u, pf) => aktion(a, u, pf) })), onEvent: ereignis,
    get defaults() { return { cooldown: 2, feed: false, legend: 'off', top: false, commands: [['flieg', 'game:flieg']], gifts: GABEN.map(g => ({ gift: g[0], icon: g[1], action: g[2], label: g[3] })), likes: { every: 25, action: 'game:likes', label: '+5 s Flugzeit' } }; }
  };

  // ---------- Probelauf: erfundene Zuschauer, nur auf Knopfdruck ----------
  const TESTER = ['Mina', 'Jonas_92', 'Katzenfee', 'DerToni', 'Leyla', 'Paule', 'NachtFunk', 'Suse', 'Kiwi', 'BassBert']; let pT = 0;
  function probe() { if (!set.probe || !live() || document.hidden) return; const u = 'Test ' + TESTER[Math.random() * TESTER.length | 0], q = Math.random(); if (q < .8) ereignis({ type: 'chat', user: u, text: set.wort || 'flieg' }, null); else if (q < .97) { const g = GABEN[Math.random() < .8 ? Math.random() * 4 | 0 : 4 + Math.random() * 6 | 0]; if (!set.gift) return; g[2].split('+').forEach(x => aktion(AKT.find(a => 'game:' + a.id === x), u, null)); } else ereignis({ type: 'follow', user: u }, null); }
  function probeTakt() { clearTimeout(pT); if (!set.probe) return; probe(); pT = setTimeout(probeTakt, (set.art === 'schlag' ? 750 : 1900) * FS.rand(.6, 1.4)); }

  // ---------- Anzeige während des Fluges ----------
  FS.liveStart = r => { fans = new Map(); letzte = []; fansNeu = true; aufT = 0; $('hFans').hidden = true; $('hEnergie').querySelector('.tank').hidden = r.art === 'schlag'; clearTimeout(pT); if (set.probe) pT = setTimeout(probeTakt, 1200); };
  FS.liveEnde = () => { clearTimeout(pT); };
  FS.liveWerte = () => { const l = [...fans.values()].sort((a, b) => b.pkt - a.pkt); return [['Zuschauer', l.filter(f => f.pkt).length]].concat(l[0] && l[0].pkt ? [['Bester Helfer', l[0].name]] : []); };
  let aufT = 0, aufI = 0, uT = 0;
  function aufrufe(r) { const k = G.CHAT[set.chat].sek, l = [], wort = set.wort ? 'Schreib „' + set.wort + '“' : 'Schreib irgendwas'; if (r.art === 'schlag') { if (set.chat_) l.push(wort + ': ein Flügelschlag'); if (set.gift) l.push('Jedes Geschenk gibt Aufwind'); if (set.like) l.push('25 Likes: ein Flügelschlag'); } else { if (set.chat_) l.push(wort + ': +' + Math.max(1, Math.round(3 * k)) + ' s Flugzeit'); if (set.gift) l.push('Rose: +10 s · Finger Heart: +30 s'); if (set.like) l.push('25 Likes: +5 s'); if (set.follow) l.push('Folgen: +15 s'); } return l.length ? l : ['Alle Quellen sind ausgeschaltet']; }
  FS.liveBild = r => {
    const jetzt = performance.now(); if (jetzt - uT < 200) return; uT = jetzt; const e = r.energie, tank = $('hEnergie').querySelector('.tank'), t = $('hAufruf');
    if (r.art !== 'schlag') { tank.firstElementChild.style.width = Math.min(100, e / 1.2) + '%'; tank.lastElementChild.textContent = r.rast ? 'Rico schläft' : e <= 0 ? 'Letzte Kraft …' : 'Flugzeit ' + uhr(e); tank.classList.toggle('leer', !r.rast && e < 8); }
    const l = aufrufe(r); if (jetzt - aufT > 3500 || r.rast !== FS.liveBild.rast) { aufT = jetzt; aufI++; FS.liveBild.rast = r.rast; const x = l[aufI % l.length]; t.classList.toggle('probe', set.probe); t.textContent = (set.probe ? 'Probelauf: ' : '') + (!set.probe && !online() && aufI % 3 === 0 ? 'Nicht mit TikTok verbunden. ' : '') + (r.rast ? 'Weck Rico auf! ' : G.state === 'ready' ? 'Rico wartet auf euch! ' : '') + x; }
    if (fansNeu) { fansNeu = false; const top = [...fans.values()].filter(f => f.pkt).sort((a, b) => b.pkt - a.pkt).slice(0, 3); $('hFans').hidden = !top.length; $('hFans').replaceChildren(...top.map(f => { const li = el('li'); li.append(FS.avatar(f), f.name, el('em', '', r.art === 'schlag' ? Math.round(f.pkt / 3) + '×' : uhr(f.pkt))); return li; })); }
  };

  // ---------- Einrichtung im Menü ----------
  const wahl = (box, liste, akt, f) => { $(box).replaceChildren(...liste.map(x => { const b = el('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', x[0] === akt()); b.append(el('b', '', x[1]), x[2]); b.onclick = () => { FS.sfx.klick(); f(x[0]); sichern(); [...$(box).children].forEach((c, i) => c.setAttribute('aria-checked', liste[i][0] === akt())); }; return b; })); };
  function stand() { const d = $('lStand'), an = online(); d.className = an ? 'an' : ''; if (an) d.innerHTML = '<b>Mit TikTok verbunden.</b> Dein Chat kann sofort mitfliegen.'; else { const app = !!window.EG_TIKTOK_EMBED || location.hostname === 'appassets.local'; d.innerHTML = '<b>Noch nicht mit TikTok verbunden.</b> ' + (app ? 'Öffne in der App „TikTok LIVE“ und tippe auf Verbinden.' : 'In der easygames-App für Windows: „TikTok LIVE“ öffnen und verbinden. Im Browser am PC: <a href="../stream.html?game=rico-flap&amp;tiktok=1" target="_top">Stream-Ansicht öffnen</a>, dazu muss die TikTok-Brücke auf dem PC laufen. Ohne Verbindung hilft der Probelauf.'); } }
  FS.liveSeite = () => {
    stand(); wahl('lArt', [['auto', 'Autoflug', 'Interaktionen geben Flugzeit, Rico steuert selbst. Ohne Nachschub landet er.'], ['schlag', 'Flügelschlag', 'Jede Interaktion ist ein Flügelschlag. Drei Leben, dann neuer Versuch.'], ['jagd', 'Chat-Jagd', 'Rico fliegt selbst, dein Chat schießt auf fremde Vögel.']], () => set.art, v => { set.art = v; });
    wahl('lChat', [['klein', 'Klein', 'Bis etwa 20 Zuschauer'], ['mittel', 'Mittel', 'Etwa 20 bis 200'], ['gross', 'Groß', 'Mehr als 200']], () => set.chat, v => { set.chat = v; });
    $('lQuelle').replaceChildren(...[['gift', 'Geschenke'], ['chat_', 'Kommentare'], ['like', 'Likes'], ['follow', 'Folgen, Teilen, Abos']].map(x => { const b = el('button', '', x[1]); b.type = 'button'; b.setAttribute('aria-pressed', set[x[0]]); b.onclick = () => { FS.sfx.klick(); set[x[0]] = !set[x[0]]; b.setAttribute('aria-pressed', set[x[0]]); sichern(); }; return b; }));
    $('lWort').value = set.wort; $('lProbe').checked = set.probe;
    if (!$('lGaben').children.length) { $('lGaben').replaceChildren(...GABEN.map(g => { const d = el('div'), t = el('p'); t.style.margin = 0; t.append(el('b', '', g[0]), g[3]); d.append(el('span', '', g[1]), t); d.dataset.g = g[0]; return d; }));
      fetch('../tiktok-gifts.json').then(r => r.json()).then(j => { for (const d of $('lGaben').children) { const x = j.gifts.find(q => q.name === d.dataset.g); if (!x || !/^https:\/\//.test(x.img)) continue; const i = new Image(); i.alt = ''; i.referrerPolicy = 'no-referrer'; i.onload = () => d.firstChild.replaceWith(i); i.src = x.img; } }).catch(() => { /* offline: Zeichen bleiben */ }); }
  };
  setInterval(() => { if (!$('live').hidden) stand(); }, 1500);
  $('lWort').addEventListener('input', e => { set.wort = norm(e.target.value).replace(/\s+.*/, ''); sichern(); });
  $('lProbe').addEventListener('change', e => { set.probe = e.target.checked; });
  $('lStart').addEventListener('click', () => { FS.ton.start(); FS.sfx.klick(); G.start('live', { art: set.art }); });
  FS.live = { ereignis, aktion: (id, u, pf) => aktion(AKT.find(a => a.id === id), u, pf), set, online };
})();
