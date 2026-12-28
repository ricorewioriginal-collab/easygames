/* RicoReWi World – zusammen spielen ohne Internet: Geräte im selben WLAN oder Hotspot verbinden sich direkt (WebRTC, ohne Vermittlungsserver).
 *  Gerät 1 zeigt einen QR-Code, Gerät 2 scannt ihn und zeigt einen zurück. Ohne Kamera am ersten Gerät reicht ein kurzer Code zum Abtippen.
 *  Ein Gerät ist Gastgeber und verteilt; RW.Lan.sync() antwortet js/online.js genau wie der Server (world_sync), darum funktionieren Chat,
 *  Emotes, Autos, Mitfahren und Crew-Coups unverändert. Alles, was von anderen Geräten kommt, wird vor der Nutzung geprüft und gekürzt. */
(function (root) {
  'use strict';
  const RW = root.RW, $ = id => document.getElementById(id), MAX = 7, ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  let C, G, S, O, L = null, tok = 0; const hexId = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => b.toString(16).padStart(2, '0')).join('');
  // ---------------------------------------------------------------- Prüfen, was andere Geräte schicken
  const num = (v, m) => typeof v === 'number' && isFinite(v) ? Math.max(-m, Math.min(m, v)) : 0, txt = (v, n) => String(v == null ? '' : v).replace(/[<>\u0000-\u001f]/g, '').slice(0, n);
  function rein(v, t) { if (t > 7) return null; if (typeof v === 'number') return isFinite(v) ? v : 0; if (typeof v === 'boolean' || v == null) return v; if (typeof v === 'string') return v.replace(/[<>"'`&\u0000-\u001f]/g, '').slice(0, 160); if (Array.isArray(v)) return v.slice(0, 3000).map(x => rein(x, t + 1)); if (typeof v === 'object') { const o = {}; for (const k of Object.keys(v).slice(0, 400)) if (/^[\w:.,-]{1,40}$/.test(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') o[k] = rein(v[k], t + 1); return o; } return null; }
  // ---------------------------------------------------------------- Verbindungsdaten klein verpacken
  const b64 = a => btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), unb = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), hex = a => [...a].map(x => x.toString(16).padStart(2, '0').toUpperCase()).join(':'), feld = (s, k) => ((new RegExp('a=' + k + ':(.*)').exec(s) || [])[1] || '').trim();
  const b32 = a => { let o = '', v = 0, n = 0; for (const x of a) { v = v << 8 | x; n += 8; while (n >= 5) { o += ABC[v >> n - 5 & 31]; n -= 5; } v &= (1 << n) - 1; } return o; }, un32 = s => { const o = []; let v = 0, n = 0; for (const c of s) { const i = ABC.indexOf(c); if (i < 0) return null; v = v << 5 | i; n += 5; if (n >= 8) { o.push(v >> n - 8 & 255); n -= 8; v &= (1 << n) - 1; } } return o; };
  const sdp = o => ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'a=msid-semantic: WMS', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0', 'a=ice-ufrag:' + o.u, 'a=ice-pwd:' + o.p, 'a=fingerprint:' + o.f, 'a=setup:' + o.s, 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144', ...o.c.map(kand)].join('\r\n') + '\r\n';
  const kand = (c, i) => 'a=candidate:' + (i + 1) + ' 1 udp ' + (2113937151 - i * 256) + ' ' + c[0] + ' ' + c[1] + ' typ host';
  const adr = s => { const l = [...s.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gi)].map(m => [m[1], m[2]]); return l.filter(c => /^[\d.]+$|\.local$/i.test(c[0])).slice(0, 4); };
  const pack = (k, s, x) => [k].concat(x || [], feld(s, 'ice-ufrag'), feld(s, 'ice-pwd'), b64(feld(s, 'fingerprint').split(' ')[1].split(':').map(h => parseInt(h, 16))), adr(s).map(c => c.join('~')).join('_')).join('!');
  const aus = p => { const [u, pw, f, c] = p, F = unb(f); if (!/^[\w+/]{4,64}$/.test(u) || !/^[\w+/]{22,200}$/.test(pw) || F.length !== 32) throw 0; return { u, p: pw, f: 'sha-256 ' + hex(F), c: (c || '').split('_').map(x => x.split('~')).filter(x => /^[\w.-]{3,60}$/.test(x[0]) && /^\d{1,5}$/.test(x[1])) }; };
  const fertig = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && r()); setTimeout(r, 2200); });
  const gast = o => ({ u: 'g' + o.u, p: [...o.p].reverse().join('') });
  // ---------------------------------------------------------------- Leitungen
  function neu(host) { L = { host, id: hexId(), P: {}, K: [], off: 0, off0: null, s: 0, letzt: '', lt: 0, meT: 0, lv: 0, fr: {} }; O.lanAn(L); wach(); }
  let wl = null; function wach() { if (L && navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then(w => { if (wl) wl.release().catch(() => { }); wl = w; if (!L) { w.release(); wl = null; } }).catch(() => { }); }   // Bildschirm bleibt an, sonst schläft die Verbindung ein
  function kanal(pc, k) { // zwei Kanäle: „r“ kommt sicher an, „u“ ist schnell und darf Pakete verlieren
    k.pc = pc; const an = (dc, n) => { k[n] = dc; dc.onmessage = e => { if (typeof e.data === 'string' && e.data.length < 2e5) try { empf(k, JSON.parse(e.data)); } catch (x) { /* unlesbar */ } }; dc.onopen = () => { if (k.r && k.u && k.r.readyState === 'open' && k.u.readyState === 'open' && !k.an) { k.an = 1; k.t = Date.now(); if (k.offen) k.offen(); } }; dc.onclose = () => weg(k); };
    pc.addEventListener('connectionstatechange', () => { if (k.an && /failed|closed/.test(pc.connectionState)) weg(k); }); return an;
  }
  const send = (k, n, m) => { const d = k[n]; if (d && d.readyState === 'open' && d.bufferedAmount < 1e6) try { d.send(JSON.stringify(m)); } catch (e) { /* weg */ } };
  const alle = (n, m, ausser) => { if (L) for (const k of L.K) if (k !== ausser) send(k, n, m); };
  function weg(k) { if (k.zu) return; k.zu = 1; try { k.pc.close(); } catch (e) { } if (!L || !L.K.includes(k)) return; L.K = L.K.filter(q => q !== k); if (L.host) { const p = L.P[k.id]; delete L.P[k.id]; alle('r', { t: 'weg', id: k.id }); if (p) C.toast('👋 ' + p.n + ' ist nicht mehr verbunden.', 3000); zeichne(); } else ende('📶 Die Verbindung zum ersten Gerät ist weg. Unter „Zusammen spielen“ verbindet ihr euch neu.'); }
  function ende(msg) { if (!L) return; const l = L; L = null; for (const k of l.K) { k.zu = 1; try { k.pc.close(); } catch (e) { } } O.lanAus(); if (wl) { wl.release().catch(() => { }); wl = null; } if (msg) C.toast(msg, 5200); zeichne(); }
  const frei = n => { n = txt(n, 16).trim() || 'Gast'; const da = new Set([S.name || 'Gastgeber'].concat(Object.values(L.P).map(p => p.n))); let r = n, i = 2; while (da.has(r)) r = n.slice(0, 13) + ' ' + i++; return r; };
  const person = (id, n) => L.P[id] || (L.P[id] = { id, n: txt(n, 18), a: '', p: [0, 0, 0, 0], an: 'idle', h: '', l: null, lv: 0, t: 0, ls: 0, e: [] });
  function nimm(p, m) { // eine Meldung einer Person übernehmen
    if (m.t === 'p') { if (!(m.ts > p.t)) return false; p.t = m.ts; p.a = txt(m.a, 60); p.p = [num(m.x, 5000), num(m.y, 500), num(m.z, 5000), num(m.r, 1e4)]; p.an = txt(m.an, 24); p.h = txt(m.h, 24); }
    else if (m.t === 'look') { if (JSON.stringify(m.l || {}).length > 12000) return false; p.l = rein(m.l, 0); p.lv = m.lv | 0; }
    else if (m.t === 'ev') { p.e.push([m.s | 0, txt(m.k, 12), typeof m.v === 'number' ? m.v : txt(m.v, 200)]); if (p.e.length > 6) p.e.shift(); }
    else return false; p.ls = Date.now(); return true;
  }
  function empf(k, m) {
    if (!L || !m || typeof m !== 'object') return; k.t = Date.now();
    if (m.t === 'ping') return send(k, 'u', { t: 'pong', a: m.a, b: Date.now() }); if (m.t === 'pong') { const jetzt = Date.now(), rtt = jetzt - m.a, o = m.b - (m.a + rtt / 2); if (!L.host && rtt < 600) { if (L.off0 == null || rtt < L.off0) { L.off0 = rtt; L.off = o; } else L.off0 += 2; } return; }
    if (m.t === 'rq' || m.t === 'ra') return raum(k, m);
    if (L.host) {
      if (m.t === 'hi') { if (k.id) return; if (L.K.length > MAX) { send(k, 'r', { t: 'voll' }); return; } k.id = hexId(); const p = person(k.id, frei(m.n)); send(k, 'r', { t: 'wel', id: k.id, me: L.id, mn: S.name || 'Gastgeber', n: p.n, l: S.look, lv: L.lv, L: Object.values(L.P).filter(q => q !== p).map(q => ({ id: q.id, n: q.n, l: q.l, lv: q.lv })) }); alle('r', { t: 'neu', id: k.id, n: p.n }, k); C.toast('🎉 ' + p.n + ' spielt jetzt mit!', 3600); C.sfx(880); zeichne(); return; }
      const p = L.P[k.id]; if (p && nimm(p, m)) alle(m.t === 'p' ? 'u' : 'r', Object.assign({}, m, m.t === 'p' ? { ts: p.t } : null, { id: p.id }), k);
    } else {
      if (m.t === 'wel' && /^[a-f0-9]{10}$/.test(m.id)) { L.id = m.id; L.n = txt(m.n, 18); L.hostId = m.me; const h = person(m.me, m.mn); h.l = rein(m.l, 0); h.lv = m.lv | 0; h.ls = Date.now(); for (const q of (m.L || []).slice(0, MAX)) if (/^[a-f0-9]{10}$/.test(q.id)) { const p = person(q.id, q.n); p.l = rein(q.l, 0); p.lv = q.lv | 0; } O.lookDirty = true; C.toast('🎉 Verbunden mit ' + h.n + ' – ohne Internet!', 4200); C.sfx(880); if (G.panel === 'pLokal') C.openPanel(null); return; }
      if (m.t === 'voll') return ende('Es sind schon ' + (MAX + 1) + ' Geräte verbunden.'); if (m.t === 'ende') return ende('👋 Das erste Gerät hat die Runde beendet.'); if (m.t === 'neu' && /^[a-f0-9]{10}$/.test(m.id)) { person(m.id, m.n); C.toast('🎉 ' + txt(m.n, 18) + ' spielt jetzt mit!', 3000); return; } if (m.t === 'weg') { const p = L.P[m.id]; delete L.P[m.id]; if (p) C.toast('👋 ' + p.n + ' ist nicht mehr dabei.', 2600); return; }
      const p = L.P[m.id]; if (p) nimm(p, m);
    }
  }
  // Zuhause besuchen: Einrichtung direkt vom anderen Gerät holen
  function raum(k, m) {
    if (m.t === 'rq') { if (m.to === L.id) { const r = S.room || {}, ok = S.lot && r.open !== 'closed'; const d = { t: 'ra', to: L.host ? k.id : m.von, q: m.q, d: ok ? { status: 'ok', lot: { walls: S.lot.walls, floors: S.lot.floors, objs: S.lot.objs }, owner: S.name || 'Spieler', title: r.title || '', fav: S.fav || '' } : { status: 'zu' } }; return send(k, 'r', d); } if (L.host) { const z = L.K.find(q => q.id === m.to); if (z) send(z, 'r', { t: 'rq', to: m.to, von: k.id, q: m.q }); } return; }
    if (m.to === L.id) { const f = L.fr[m.q]; if (f) { delete L.fr[m.q]; const d = rein(m.d, 0); f(d && d.status === 'ok' && d.lot ? Object.assign(d, { likes: 0, liked: true, gb: [] }) : { status: 'error', message: 'Dieser Raum ist gerade privat.' }); } } else if (L.host) { const z = L.K.find(q => q.id === m.to); if (z) send(z, 'r', m); }
  }
  const holRaum = id => new Promise(ok => { const q = hexId(), k = L.host ? L.K.find(x => x.id === id) : L.K[0]; if (!k) return ok({ status: 'error', message: 'Nicht mehr verbunden.' }); L.fr[q] = ok; send(k, 'r', { t: 'rq', to: id, von: L.id, q }); setTimeout(() => { if (L && L.fr[q]) delete L.fr[q]; ok({ status: 'error', message: 'Keine Antwort vom anderen Gerät.' }); }, 6000); });
  /** Ersatz für den Server: eigene Meldung verteilen, alle anderen im selben Bereich zurückgeben */
  function sync(b) {
    const now = Date.now(), ts = now + L.off; if (b.look) { L.lv++; alle('r', { t: 'look', l: b.look, lv: L.lv, id: L.id }); } if (b.ev) alle('r', { t: 'ev', s: ++L.s, k: b.ev.k, v: b.ev.v, id: L.id });
    const p = { t: 'p', a: b.area, x: b.x, y: b.y, z: b.z, r: b.r, an: b.an, h: b.h }, j = JSON.stringify(p); if (j !== L.letzt || now - L.lt > 700) { L.letzt = j; L.lt = now; p.ts = ts; p.id = L.id; alle('u', p); }
    if (now - L.meT > 1500) { if (now - L.meT > 6000) for (const k of L.K) k.t = now;   /* selbst pausiert (Bildschirm aus): anderen Zeit geben */ L.meT = now; alle('u', { t: 'ping', a: now }); for (const k of L.K.slice()) if (k.an && now - k.t > 14000) weg(k); if (!L) return { status: 'error' }; }
    const l = Object.values(L.P); return { status: 'ok', id: L.id, name: L.n || S.name || 'Gastgeber', inst: 0, area: b.area, now: ts, online: l.length + 1, players: l.filter(q => q.a === b.area && now - q.ls < 8000).map(q => ({ id: q.id, n: q.n, p: q.p, a: q.an, h: q.h, t: q.t, lv: q.lv, l: !O.remotes[q.id] || O.remotes[q.id].lv !== q.lv ? q.l || undefined : undefined, e: q.e })) };
  }
  // ---------------------------------------------------------------- Aufbau: Gastgeber und Gast
  let pend = null, cam = null, ui = 'start', code = '', geh = '', msg = '';
  async function angebot() { // neuer QR-Code für das nächste Gerät
    const t = ++tok; if (pend) try { pend.pc.close(); } catch (e) { } pend = null; const pc = new RTCPeerConnection(), k = {}, an = kanal(pc, k); an(pc.createDataChannel('r'), 'r'); an(pc.createDataChannel('u', { ordered: false, maxRetransmits: 0 }), 'u');
    k.offen = () => { if (!L) neu(true); L.K.push(k); if (pend && pend.pc === pc) { pend = null; msg = '✅ Verbunden!'; if (G.panel === 'pLokal' && ui === 'host') angebot(); } };
    await pc.setLocalDescription(await pc.createOffer()); await fertig(pc); if (t !== tok) { pc.close(); return; } const s = pc.localDescription.sdp; pend = { pc, u: feld(s, 'ice-ufrag'), p: feld(s, 'ice-pwd') };
    const u = location.href.split('#')[0].split('?')[0] + '#lan=' + pack('1', s); code = root.EasyGamesLink ? EasyGamesLink.share(u) : u; zeichne();
  }
  async function antwort(t) { // Gastgeber: Rückantwort (QR-Inhalt oder abgetippter Code)
    if (!pend || pend.da) return false; let d; try {
      if (/^2!/.test(t)) { const p = t.split('!'); if (p[1] !== pend.u) { msg = 'Dieser Code gehört zu einem alten QR-Code. Bitte beim anderen Gerät neu scannen.'; zeichne(); return false; } d = Object.assign(aus(p.slice(2)), { s: 'active' }); }
      else { const c = t.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'), a = c.length === 32 && un32(c); if (!a) { msg = 'Der Code hat 8 Gruppen mit je 4 Zeichen. Schau noch einmal genau hin.'; zeichne(); return false; } d = Object.assign(gast(pend), { f: 'sha-1 ' + hex(a), c: [], s: 'active' }); }
      pend.da = 1; msg = '⏳ Verbinde …'; zeichne(); const pc = pend.pc; await pc.setRemoteDescription({ type: 'answer', sdp: sdp(d) }); setTimeout(() => { if (pend && pend.pc === pc) { msg = 'Das hat nicht geklappt. Sind beide Geräte im selben WLAN oder Hotspot? Hier ist ein neuer Code.'; angebot(); } }, 16000); return true;
    } catch (e) { if (pend) pend.da = 0; msg = 'Der Code passt nicht. Bitte noch einmal.'; zeichne(); return false; }
  }
  async function mitmachen(t) { // Gast: gescannter QR-Code des ersten Geräts
    const m = /#lan=1!([^\s]+)$/.exec(t); if (!m) return false; let o; try { o = aus(decodeURIComponent(m[1]).split('!')); } catch (e) { return false; }
    const tk = ++tok; ui = 'gast2'; msg = '⏳ Einen Moment …'; code = geh = ''; zeichne(); if (!root.qrcode) await lade(VQ).catch(() => { }); if (pend) try { pend.pc.close(); } catch (e) { } const pc = new RTCPeerConnection(), k = {}, an = kanal(pc, k); pend = { pc }; pc.ondatachannel = e => { an(e.channel, e.channel.label === 'u' ? 'u' : 'r'); if (e.channel.readyState === 'open') e.channel.onopen(); };
    k.offen = () => { pend = null; if (L) ende(); neu(false); L.K.push(k); send(k, 'r', { t: 'hi', n: S.name || '' }); };
    await pc.setRemoteDescription({ type: 'offer', sdp: sdp(Object.assign({ s: 'actpass' }, o)) }); const a = await pc.createAnswer(), g = gast(o); let kurz = true;
    try { await pc.setLocalDescription({ type: 'answer', sdp: a.sdp.replace(/a=ice-ufrag:.*/, 'a=ice-ufrag:' + g.u).replace(/a=ice-pwd:.*/, 'a=ice-pwd:' + g.p) }); } catch (e) { kurz = false; await pc.setLocalDescription(a); }
    await fertig(pc); if (tk !== tok) { pc.close(); return true; } const s = pc.localDescription.sdp; code = pack('2', s, [o.u]); if (feld(s, 'ice-ufrag') !== g.u) kurz = false;
    if (kurz) try { const fp = feld(s, 'fingerprint').split(' ')[1]; let der = null; (await pc.getStats()).forEach(q => { if (q.type === 'certificate' && q.fingerprint === fp) der = q.base64Certificate; }); if (der) geh = b32(new Uint8Array(await crypto.subtle.digest('SHA-1', Uint8Array.from(atob(der), c => c.charCodeAt(0))))); } catch (e) { /* dann nur per QR */ }
    msg = ''; zeichne(); const nach = setInterval(() => { if (k.an || !pend || pend.pc !== pc) return clearInterval(nach); o.c.forEach((c, i) => pc.addIceCandidate({ candidate: kand(c, i + Math.random() * 1e4 | 0).slice(2), sdpMid: '0', sdpMLineIndex: 0 }).catch(() => { })); }, 4000); return true;   // Anklopfen, bis das erste Gerät geantwortet hat
  }
  // ---------------------------------------------------------------- Kamera
  const lade = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); }), VQ = '../vendor/qrcode-generator-1.4.4.js', VS = '../vendor/jsqr-1.4.0.js';
  let vorne = false; async function kamera() {
    const mein = ui; if (cam) return true; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
    try { const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: vorne ? 'user' : 'environment' }, width: { ideal: 960 } } }); if (cam || ui !== mein) { st.getTracks().forEach(t => t.stop()); return !!cam; } const v = document.createElement('video'); v.playsInline = v.muted = true; v.srcObject = st; await v.play().catch(() => { }); cam = { st, v, c: document.createElement('canvas'), t: 0 }; if (!root.jsQR) await lade(VS); return true; } catch (e) { return false; }
  }
  function kameraAus() { if (!cam) return; cam.st.getTracks().forEach(t => t.stop()); cam = null; }
  let sucht = false; function suche() {
    if (!cam || sucht || !root.jsQR || !cam.v.videoWidth) return; if (!(ui === 'host' && pend && !pend.da || ui === 'gast')) return; const w = Math.min(720, cam.v.videoWidth), h = Math.round(w * cam.v.videoHeight / cam.v.videoWidth), c = cam.c; c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cam.v, 0, 0, w, h); const q = root.jsQR(g.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' }); if (!q || !q.data) return;
    sucht = true; const f = ui === 'gast' ? mitmachen(q.data) : /^2!/.test(q.data) ? antwort(q.data) : Promise.resolve(false); f.catch(() => false).then(ok => { if (ok) C.sfx(990); setTimeout(() => { sucht = false; }, ok ? 300 : 900); });
  }
  // ---------------------------------------------------------------- Fenster
  const qr = t => { if (!root.qrcode || !t) return '<div class="lkQr leer">⏳</div>'; const q = root.qrcode(0, 'L'); q.addData(t); q.make(); return '<div class="lkQr">' + q.createSvgTag({ cellSize: 4, margin: 3, scalable: true }) + '</div>'; };
  function zeichne() {
    const b = $('lkBody'); if (!b || G.panel !== 'pLokal') return; const e = C.esc, tip = '<p class="hint">Alle Geräte brauchen dasselbe WLAN. Kein WLAN da? Dann macht ein Handy einen Hotspot an und die anderen verbinden sich damit. Mobile Daten sind nicht nötig.</p>', an = '<div class="lkCam" id="lkCam"></div>'; let h = '';
    if (ui === 'start') h = (RW.Zwei ? RW.Zwei.karte() : '') + `<h3>📶 Geräte direkt verbinden</h3>${L ? `<p class="msg ok">Verbunden: ${e([S.name || 'Du'].concat(Object.values(L.P).map(p => p.n)).join(', '))}</p><div class="actions">${L.host ? '<button type="button" class="primary" data-l="host">＋ Weiteres Gerät</button>' : ''}<button type="button" data-l="ende">Verbindung beenden</button></div>` : `<p>Jeder spielt auf seinem eigenen Gerät, bis zu ${MAX + 1} zusammen. Ganz ohne Internet.</p><div class="actions"><button type="button" class="primary" data-l="host">Runde starten</button><button type="button" class="primary" data-l="gast">Mitmachen</button></div>${tip}`}`;
    else if (ui === 'host') h = `<div class="lk2"><div><h3>1. Diesen Code scannen lassen</h3><p>Das andere Gerät öffnet RicoReWi World, tippt auf „Zusammen spielen“ und dann „Mitmachen“.</p>${qr(code)}</div><div><h3>2. Code vom anderen Gerät scannen</h3>${cam ? '<p>Halte den Code des anderen Geräts vor diese Kamera.</p>' + an : '<p>Keine Kamera? Kein Problem, tippe den kurzen Code ab.</p>'}<label class="field"><span>Oder Code eintippen</span><input id="lkIn" maxlength="48" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD EFGH …" /></label><button type="button" id="lkOk" data-l="ok">Verbinden</button></div></div>`;
    else if (ui === 'gast') h = `<h3>Code vom ersten Gerät scannen</h3>${cam ? '<p>Halte die Kamera auf den QR-Code.</p>' + an : '<p class="msg">Ich komme nicht an die Kamera. Erlaube sie für das Spiel, oder scanne den QR-Code mit der normalen Kamera-App.</p>'}`;
    else if (ui === 'gast2') h = `<h3>Fast geschafft: Diesen Code zurückzeigen</h3><p>Halte ihn vor die Kamera des ersten Geräts.</p>${qr(code)}${geh ? `<p>Hat es keine Kamera? Dann dort diesen Code eintippen:</p><p class="lkCode">${geh.match(/.{4}/g).join(' ')}</p>` : ''}`;
    const alt = $('lkIn') ? $('lkIn').value : '', fok = document.activeElement && document.activeElement.id === 'lkIn'; b.innerHTML = h + (msg ? `<p class="msg" role="status">${e(msg)}</p>` : '') + (ui !== 'start' ? `<div class="actions"><button type="button" data-l="start">‹ Zurück</button>${cam ? '<button type="button" data-l="dreh">🔄 Andere Kamera</button>' : ''}</div>` : ''); if ($('lkIn')) { $('lkIn').value = alt; if (fok) $('lkIn').focus(); } if ($('lkCam') && cam) $('lkCam').appendChild(cam.v), cam.v.play().catch(() => { });
  }
  async function klick(k) {
    msg = ''; if (k === 'start') { ui = 'start'; tok++; kameraAus(); if (pend) { try { pend.pc.close(); } catch (e) { } pend = null; } return zeichne(); } if (k === 'ende') { if (L && L.host) alle('r', { t: 'ende' }); const l = L; setTimeout(() => { if (L === l) ende('Verbindung beendet.'); }, 150); return; } if (k === 'ok') return antwort($('lkIn').value.trim());
    if (k === 'dreh') { vorne = !vorne; kameraAus(); await kamera(); return zeichne(); }
    if (!root.RTCPeerConnection) { msg = 'Dieser Browser kann keine Geräte verbinden. Nimm Chrome, Edge oder Safari.'; return zeichne(); }
    ui = k; code = ''; zeichne(); try { if (!root.qrcode) await lade(VQ); } catch (e) { msg = 'Einmal mit Internet öffnen, dann klappt es danach auch ohne.'; ui = 'start'; return zeichne(); } if (k === 'host' && root.innerWidth > root.innerHeight && !C.touch) vorne = true; let da = false; const kp = kamera().then(ok => { if (ui !== k) { kameraAus(); return; } if (da) { zeichne(); if (ok && k === 'host' && pend && !pend.da) return angebot(); } }); await Promise.race([kp, new Promise(r => setTimeout(r, 3500))]); da = true; if (ui !== k) return; zeichne(); if (k === 'host') await angebot();   // die Frage nach der Kamera hält nichts auf
  }
  const link = () => { const h = location.hash; if (!/^#lan=1!/.test(h)) return false; try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { } auf(); lade(VQ).then(() => mitmachen(h)); return true; };
  function auf() { ui = 'start'; msg = ''; C.openPanel('pLokal'); zeichne(); }
  let war = false, st = 0; function tick(dt) { const da = G.panel === 'pLokal'; if (war && !da) { kameraAus(); tok++; if (pend) { try { pend.pc.close(); } catch (e) { } pend = null; } ui = 'start'; } war = da; if (da && (st -= dt) <= 0) { st = .16; suche(); } }
  RW.Lan = { init(ctx) { C = ctx; G = C.G; S = C.S; O = RW.Online; $('lkBody').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) klick(b.dataset.l); else if (e.target.closest('[data-z]')) RW.Zwei.klick(e.target.closest('[data-z]').dataset.z); }); $('lkBody').addEventListener('keydown', e => { if (e.target.id === 'lkIn') { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); klick('ok'); } } }); document.addEventListener('visibilitychange', wach); setTimeout(() => { if (navigator.onLine !== false) for (const u of [VQ, VS]) fetch(u).catch(() => { }); }, 15000); }, tick, auf, link, sync, holRaum, zeichne, ende, get an() { return !!L; }, liste: () => L ? Object.values(L.P).map(p => ({ id: p.id, n: p.n, a: p.a })) : [], _: { antwort, mitmachen, klick, get code() { return code; }, get geh() { return geh; }, get L() { return L; }, get msg() { return msg; } } };
})(typeof window !== 'undefined' ? window : globalThis);
