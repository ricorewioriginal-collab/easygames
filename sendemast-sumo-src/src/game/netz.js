// Online: PeerJS-Schnittstelle ueber ../cloud/fire-peer.js. Der grosse Bildschirm ist Gastgeber, Handys spielen mit.
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PRE = 'smsumo-', libs = {};
const laden = (src, ok) => libs[src] || (libs[src] = new Promise((res, rej) => { if (ok()) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete libs[src]; rej(Error('lib')); }; document.head.append(s); }));
export const norm = s => [...String(s || '').toUpperCase()].filter(c => ALPHA.includes(c)).join('').slice(0, 4);
export const fehlerText = e => ({ nocode: 'Diesen Raum gibt es nicht (mehr). Stimmt der Code auf dem großen Bildschirm?', timeout: 'Keine Verbindung. Bitte noch einmal versuchen.', code: 'Bitte den vierstelligen Code eingeben.' }[e?.message] || 'Online ist gerade nicht erreichbar. Prüfe das Internet und versuche es noch einmal.');
export class Netz {
  constructor(cb) { this.cb = cb; this.v = new Map(); this.rolle = ''; this.code = ''; }
  peer() { return laden('../vendor/peerjs-1.5.4.min.js', () => !!window.Peer); }
  async qr() { await laden('../vendor/qrcode-generator-1.4.4.js', () => !!window.qrcode); const q = window.qrcode(0, 'M'); q.addData(this.link()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
  link() { const u = location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '') + '?join=' + this.code; return window.EasyGamesLink ? window.EasyGamesLink.share(u) : u; }
  reg(c, auf) { c.on('open', () => { this.v.set(c.peer, c); auf?.(); }); c.on('data', d => { if (d && typeof d === 'object') this.cb.daten(c.peer, d); }); const weg = () => { if (this.v.get(c.peer) !== c) return; this.v.delete(c.peer); this.cb.weg(c.peer); }; c.on('close', weg); c.on('error', weg); }
  async gastgeber() {
    this.zu(); await this.peer(); for (let k = 0; k < 6 && !this.p; k++) { const code = Array.from({ length: 4 }, () => ALPHA[Math.random() * ALPHA.length | 0]).join(''), ok = await new Promise(res => { const p = new window.Peer(PRE + code); let d = false; p.on('open', () => { if (d) return; d = true; this.p = p; this.code = code; this.rolle = 'host'; res(true); }); p.on('error', e => { if (!d) { d = true; try { p.destroy(); } catch { } res(e?.type === 'unavailable-id' ? false : 'err'); } }); }); if (ok === 'err') throw Error('broker'); }
    if (!this.p) throw Error('code'); this.p.on('connection', c => this.reg(c)); this.p.on('disconnected', () => { try { this.p.reconnect(); } catch { } }); return this.code;
  }
  async beitreten(code) { code = norm(code); if (code.length !== 4) throw Error('code'); this.zu(); await this.peer(); await new Promise((res, rej) => { const p = new window.Peer(); let d = false; const f = m => { if (d) return; d = true; try { p.destroy(); } catch { } rej(Error(m)); }; setTimeout(() => f('timeout'), 14000); p.on('error', e => f(e?.type === 'peer-unavailable' ? 'nocode' : 'broker')); p.on('open', () => { this.p = p; this.rolle = 'gast'; this.code = code; this.reg(p.connect(PRE + code, { reliable: true }), () => { if (d) return; d = true; res(); }); }); }); }
  an(id, d) { const c = this.v.get(id); if (c?.open) try { c.send(d); } catch { } }
  alle(d) { for (const c of this.v.values()) if (c.open) try { c.send(d); } catch { } }
  zu() { for (const c of this.v.values()) try { c.close(); } catch { } this.v.clear(); if (this.p) try { this.p.destroy(); } catch { } this.p = null; this.rolle = ''; this.code = ''; }
}
