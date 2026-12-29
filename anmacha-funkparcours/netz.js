/* Titanparcours – Online-Raum: bis zu 8 Leute, jeder am eigenen Gerät (Browser, App, Handy, TV). Sternform: Der Gastgeber verteilt alle Nachrichten.
   Vermittlung über ../cloud/fire-peer.js (PeerJS-Schnittstelle). Nachrichten: {t, …}; vom Gastgeber weitergereicht mit from = Spielernummer.
   Raum: open() | join(code) → Ereignisse h.liste(), h.msg(m), h.weg(grund), h.fehler(text) */
import { CDN, peerCfg, loadScript } from './pair.js';
const code = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[(Math.random() * 32) | 0]).join(''), clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
export const RAUM = (new URLSearchParams(location.search).get('raum') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
const num = (a, n) => Array.isArray(a) && a.length <= n && a.every(v => typeof v === 'number' && isFinite(v)) ? a : null;
export function makeNet(h) {
  let peer = null, host = false, me = -1, room = '', up = null, tm = 0; const conns = new Map(); let list = []; let lastSeen = new Map();
  const tx = (c, m) => { try { if (c && c.open) c.send(m); } catch (e) {} };
  const cast = (m, but) => conns.forEach((p, c) => { if (p.id !== but) tx(c, m); });
  const share = () => { cast({ t: 'liste', l: list }); h.liste(); };
  async function mk(id) { if (!window.Peer) await loadScript(CDN.peer); return new Peer(id, peerCfg()); }
  function close() { clearInterval(tm); try { if (peer) peer.destroy(); } catch (e) {} peer = null; up = null; conns.clear(); list = []; host = false; me = -1; room = ''; lastSeen = new Map(); }
  const beat = () => { clearInterval(tm); tm = setInterval(() => { const n = Date.now(); if (host) { cast({ t: 'puls' }); conns.forEach((p, c) => { if (n - (lastSeen.get(c) || n) > 15000) drop(c); }); } else if (up) { tx(up, { t: 'puls' }); if (n - (lastSeen.get(up) || n) > 15000) { const r = room; close(); h.weg('Verbindung zum Raum ' + r + ' verloren.'); } } }, 3000); };
  function drop(c) { const p = conns.get(c); if (!p) return; conns.delete(c); try { c.close(); } catch (e) {} list = list.filter(q => q.id !== p.id); share(); cast({ t: 'raus', from: p.id }); h.msg({ t: 'raus', from: p.id }); }
  async function open(info) {
    close(); host = true; me = 0; room = code(); list = [Object.assign({ id: 0 }, info)]; try { peer = await mk('fpr-' + room); } catch (e) { close(); throw new Error('Online ist gerade nicht erreichbar.'); }
    await new Promise((ok, no) => { const to = setTimeout(() => no(new Error('Der Online-Dienst antwortet nicht.')), 12000); peer.on('open', () => { clearTimeout(to); ok(); }); peer.on('error', e => { clearTimeout(to); no(new Error('Online-Verbindung nicht möglich (' + (e.type || e) + ').')); }); }).catch(e => { close(); throw e; });
    peer.on('connection', c => { c.on('data', m => got(c, m)); c.on('close', () => drop(c)); c.on('error', () => drop(c)); }); beat(); h.liste(); return room;
  }
  function got(c, m) {
    if (!m || typeof m !== 'object') return; lastSeen.set(c, Date.now()); const p = conns.get(c);
    if (m.t === 'hallo') { if (p) return; if (list.length >= 8) return tx(c, { t: 'voll', x: 'Der Raum ist voll (8 Leute).' }); if (h.laeuft()) return tx(c, { t: 'voll', x: 'Dort läuft gerade ein Rennen. Versuch es gleich noch einmal.' }); let id = 1; while (list.some(q => q.id === id)) id++; const q = { id, n: clean(m.n, 14) || 'Gast', c: typeof m.c === 'number' ? m.c | 0 : clean(m.c, 40) }; conns.set(c, q); list = list.concat([q]); tx(c, { t: 'du', id, room }); share(); return; }
    if (!p || m.t === 'puls') return; const o = safe(m); if (!o) return; o.from = p.id; if (o.t === 's' || o.t === 'ev' || o.t === 'fin') cast(o, p.id); h.msg(o);
  }
  const safe = m => m.t === 's' ? (num(m.d, 16) ? { t: 's', d: m.d } : null) : m.t === 'da' ? { t: 'da' } : m.t === 'fin' ? { t: 'fin', r: { finished: !!(m.r && m.r.finished), time: +(m.r && m.r.time) || 0, dist: +(m.r && m.r.dist) || 0 } } : m.t === 'ev' ? (Array.isArray(m.e) && m.e.length <= 4 ? { t: 'ev', e: m.e.map(v => typeof v === 'number' ? v : clean(v, 6)) } : null) : null;
  async function join(r, info) {
    close(); room = r; try { peer = await mk(undefined); } catch (e) { close(); throw new Error('Online ist gerade nicht erreichbar.'); }
    await new Promise((ok, no) => { const to = setTimeout(() => no(new Error('Keine Antwort aus Raum ' + r + '. Stimmt der Code?')), 14000), bad = e => { clearTimeout(to); no(e); }; peer.on('error', e => bad(new Error(e.type === 'peer-unavailable' ? 'Raum ' + r + ' gibt es nicht (mehr).' : 'Verbindung nicht möglich (' + (e.type || e) + ').')));
      peer.on('open', () => { up = peer.connect('fpr-' + r, { reliable: true }); up.on('open', () => tx(up, { t: 'hallo', n: info.n, c: info.c })); up.on('data', m => { if (!m || typeof m !== 'object') return; lastSeen.set(up, Date.now()); if (m.t === 'du') { me = m.id; clearTimeout(to); ok(); } else if (m.t === 'voll') bad(new Error(m.x)); else if (m.t === 'liste') { list = (m.l || []).slice(0, 8).map(q => ({ id: q.id | 0, n: clean(q.n, 14), c: typeof q.c === 'number' ? q.c : clean(q.c, 40) })); h.liste(); } else if (m.t !== 'puls') h.msg(m); }); up.on('close', () => { if (up) { const a = me >= 0; close(); if (a) h.weg('Der Gastgeber hat den Raum geschlossen.'); } }); }); }).catch(e => { close(); throw e; }); beat();
  }
  return { open, join, close, get on() { return me >= 0 && !!peer; }, get host() { return host; }, get me() { return me; }, get room() { return room; }, get list() { return list; },
    send(m) { if (host) { m.from = 0; cast(m); } else tx(up, m); },
    url() { const u = location.href.split('#')[0].split('?')[0] + '?raum=' + room; return window.EasyGamesLink ? window.EasyGamesLink.share(u) : u; } };
}
