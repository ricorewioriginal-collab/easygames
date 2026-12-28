/* Funkhaus Reality – Online & Handys (PeerJS/WebRTC über ../cloud/fire-peer.js): Der Gastgeber rechnet, jedes verbundene Gerät zeigt das Haus
   selbst in 3D aus Sicht seines Bewohners. Gerät → Gastgeber: {t:'join',name,m,tr} {t:'i',x,z,a,b,h} {t:'ans',id,v}
   Gastgeber → Gerät: {t:'wel',slot} {t:'full'} {t:'w',v} Bild · {t:'h',h} Anzeige · {t:'c',c} Besetzung · {t:'ask',id,s} {t:'zu'} · {t:'ev',e} */
export const CDN = { peer: 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js', qr: 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js' };
const qp = new URLSearchParams(location.search); export const JOIN = (qp.get('join') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6), PH = qp.get('ph') || '';
const cfg = () => { if (!PH) return {}; const [h, p] = PH.split(':'); return { host: h, port: +p || 9000, path: '/', secure: false }; };
export const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Laden fehlgeschlagen')); document.head.appendChild(s); });
export const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
const num = (v, a = -1, b = 1) => (typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : 0), sauber = v => (typeof v === 'number' && isFinite(v) ? v : Array.isArray(v) ? v.slice(0, 4).map(x => (Number.isInteger(x) ? x : 0)) : null);
/** h: { platz(name, m, traits):slot|-1, eingabe(slot,i), antwort(slot,id,v), weg(slot), url(u), zeig(state) } */
export function gastgeber(h) {
  let peer = null, room = '', err = ''; const conns = new Map(); const send = (c, m) => { try { if (c.open) c.send(m); } catch (e) { /* Verbindung weg */ } }; const api = {
    get room() { return room; }, get n() { return conns.size; }, list: () => [...conns.values()], has: s => [...conns.values()].some(p => p.slot === s),
    to(slot, m) { conns.forEach((p, c) => { if (p.slot === slot) send(c, m); }); }, all(m) { conns.forEach((p, c) => send(c, m)); },
    bild(v) { conns.forEach((p, c) => { const d = c.dataChannel; if (d && d.bufferedAmount > 40000) return; send(c, v); }); },
    async open() { if (peer) return; err = 'Verbinde …'; h.zeig(); try { await Promise.all([window.Peer || loadScript(CDN.peer), window.qrcode || loadScript(CDN.qr)]); create(); } catch (e) { err = 'Koppeln nicht möglich. Bist du online?'; h.zeig(); } },
    info() { const u = room ? location.href.split('#')[0].split('?')[0] + '?join=' + room + (PH ? '&ph=' + encodeURIComponent(PH) : '') : ''; return { room, err, url: u && window.EasyGamesLink ? EasyGamesLink.share(u) : u }; }, close() { if (peer) { try { peer.destroy(); } catch (e) { /* schon zu */ } } peer = null; room = ''; conns.clear(); } };
  const weg = c => { const p = conns.get(c); if (p) { conns.delete(c); h.weg(p.slot); h.zeig(); } };
  function create() {
    const code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[(Math.random() * 32) | 0]).join(''); try { peer = new window.Peer('fhr-' + code, cfg()); } catch (e) { err = 'Koppeln nicht möglich'; h.zeig(); return; }
    peer.on('open', () => { room = code; err = ''; h.zeig(); }); peer.on('error', e => { if (e.type === 'unavailable-id') { try { peer.destroy(); } catch (x) { /* egal */ } create(); } else if (!room) { err = 'Keine Verbindung zum Koppel-Server (' + e.type + ')'; peer = null; h.zeig(); } });
    peer.on('connection', c => { c.on('data', m => daten(c, m)); c.on('close', () => weg(c)); c.on('error', () => weg(c)); });
  }
  function daten(c, m) { if (!m || typeof m !== 'object') return; if (m.t === 'join') { if (conns.has(c)) return; const name = clean(m.name, 12) || 'Gast', slot = h.platz(name, clean(m.m, 4), Array.isArray(m.tr) ? m.tr.slice(0, 2).map(x => clean(x, 10)) : []); if (slot < 0) return send(c, { t: 'full' }); conns.set(c, { name, slot }); send(c, { t: 'wel', slot }); h.neu(slot); h.zeig(); return; } const p = conns.get(c); if (!p) return; if (m.t === 'i') h.eingabe(p.slot, { x: num(m.x), z: num(m.z), rx: num(m.rx), a: !!m.a, b: !!m.b, ha: !!m.h }); if (m.t === 'ans') h.antwort(p.slot, m.id | 0, sauber(m.v)); }
  return api;
}
/** Verbundenes Gerät. h: { status(text, fehler), daten(m) } */
export function gast(h) {
  let peer = null, conn = null; return {
    send(m) { try { if (conn && conn.open) conn.send(m); } catch (e) { /* weg */ } },
    async join(o) { h.status('Verbinde …'); try { if (!window.Peer) await loadScript(CDN.peer); } catch (e) { return h.status('Keine Internetverbindung.', true); } try { if (peer) peer.destroy(); } catch (e) { /* egal */ } peer = new window.Peer(undefined, cfg()); peer.on('error', e => h.status(e.type === 'peer-unavailable' ? 'Raum ' + JOIN + ' nicht gefunden. Läuft das Spiel noch?' : 'Verbindungsfehler (' + e.type + ')', true)); peer.on('open', () => { conn = peer.connect('fhr-' + JOIN, { reliable: true }); const to = setTimeout(() => { if (!conn.open) h.status('Keine Antwort vom Spiel. Stimmt der Code?', true); }, 12000); conn.on('open', () => { clearTimeout(to); conn.send(Object.assign({ t: 'join' }, o)); }); conn.on('data', m => { if (m && typeof m === 'object') h.daten(m); }); conn.on('close', () => h.status('Verbindung getrennt. Tritt einfach wieder bei.', true)); }); addEventListener('pagehide', () => { try { peer.destroy(); } catch (e) { /* egal */ } }); }
  };
}
