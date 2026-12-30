/* EASYCLASH – Online: Raum mit 4-stelligem Code über cloud/fire-peer.js (PeerJS-Schnittstelle). Der Gastgeber rechnet den Kampf und schickt
 * Eingaben und Prüfstände; zugeschaltete Geräte rechnen denselben Kampf mit und gleichen sich an. Handys können auch nur Controller sein. */
import { BY } from './fighters.js';
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PRE = 'ecclash-', libs = {}, load = (s, ok) => libs[s] || (libs[s] = new Promise((res, rej) => { if (ok()) return res(); const e = document.createElement('script'); e.src = s; e.onload = res; e.onerror = () => { delete libs[s]; rej(new Error('lib')); }; document.head.appendChild(e); }));
export const norm = s => Array.from(String(s || '').toUpperCase()).filter(c => ALPHA.includes(c)).join('').slice(0, 4);
export const netErr = e => ({ nocode: 'Diesen Raum gibt es nicht mehr. Stimmt der Code?', timeout: 'Keine Verbindung. Bitte versuche es noch einmal.', code: 'Bitte gib den 4-stelligen Code ein.' }[e && e.message] || 'Online ist gerade nicht erreichbar. Prüfe dein Internet und versuche es noch einmal.');
export const loadQR = () => load('../vendor/qrcode-generator-1.4.4.js', () => !!window.qrcode);
export class Net {
  constructor(cb) { this.cb = cb; this.conns = new Map(); this.peer = null; this.code = ''; this.role = ''; }
  link() { const u = location.href.split('#')[0].split('?')[0] + '?join=' + this.code; return window.EasyGamesLink ? window.EasyGamesLink.share(u) : u; }
  reg(c, open) { c.on('open', () => { this.conns.set(c.peer, c); if (open) open(); }); c.on('data', d => { if (d && typeof d === 'object') this.cb.msg(c.peer, d); }); const gone = () => { if (this.conns.get(c.peer) !== c) return; this.conns.delete(c.peer); this.cb.leave(c.peer); }; c.on('close', gone); c.on('error', gone); }
  async host() {
    this.close(); await load('../vendor/peerjs-1.5.4.min.js', () => !!window.Peer); for (let k = 0; k < 6 && !this.peer; k++) { let code = ''; for (let i = 0; i < 4; i++) code += ALPHA[Math.random() * ALPHA.length | 0]; const ok = await new Promise(res => { const p = new window.Peer(PRE + code); let done = false; setTimeout(() => { if (!done) { done = true; try { p.destroy(); } catch (e) { /* egal */ } res('err'); } }, 14000); p.on('open', () => { if (done) return; done = true; this.peer = p; this.code = code; this.role = 'host'; res(true); }); p.on('error', e => { if (!done) { done = true; try { p.destroy(); } catch (x) { /* egal */ } res(e && e.type === 'unavailable-id' ? false : 'err'); } }); }); if (ok === 'err') throw new Error('broker'); }
    if (!this.peer) throw new Error('code'); this.peer.on('connection', c => this.reg(c)); this.peer.on('disconnected', () => { try { this.peer && this.peer.reconnect(); } catch (e) { /* egal */ } }); return this.code;
  }
  async join(code) { code = norm(code); if (code.length !== 4) throw new Error('code'); this.close(); await load('../vendor/peerjs-1.5.4.min.js', () => !!window.Peer); await new Promise((res, rej) => { const p = new window.Peer(); let done = false; const fail = m => { if (done) return; done = true; try { p.destroy(); } catch (x) { /* egal */ } rej(new Error(m)); }; setTimeout(() => fail('timeout'), 14000); p.on('error', e => fail(e && e.type === 'peer-unavailable' ? 'nocode' : 'broker')); p.on('open', () => { this.peer = p; this.role = 'guest'; this.code = code; this.reg(p.connect(PRE + code, { reliable: true }), () => { if (!done) { done = true; res(); } }); }); }); }
  to(id, d) { const c = this.conns.get(id); if (c && c.open) try { c.send(d); } catch (e) { /* Verbindung weg */ } }
  all(d) { for (const id of this.conns.keys()) this.to(id, d); }
  close() { for (const c of this.conns.values()) try { c.close(); } catch (e) { /* egal */ } this.conns.clear(); if (this.peer) try { this.peer.destroy(); } catch (e) { /* egal */ } this.peer = null; this.role = ''; this.code = ''; }
}
/* ---------- Kampfzustand verpacken: Objekte samt Querverweisen als flache Liste ---------- */
export function pack(W) {
  const ids = new Map(), out = []; const enc = v => { if (v === undefined || typeof v === 'function') return null; if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 1e5) / 1e5 : ['n', v > 0 ? 1 : v < 0 ? -1 : 0]; if (v === null || typeof v !== 'object') return v; if (v === W.stage) return ['s']; if (v.forms && v.stats && v.grp && BY[v.id]) return ['c', v.id]; if (ids.has(v)) return ['r', ids.get(v)]; const i = out.length; ids.set(v, i); out.push(0); if (Array.isArray(v)) out[i] = ['a', ...v.map(enc)]; else { const o = {}; for (const k in v) if (k !== 'ev' && v[k] !== undefined && typeof v[k] !== 'function') o[k] = enc(v[k]); out[i] = o; } return ['r', i]; }; enc(W);
  return JSON.stringify({ o: out, h: W.stage && W.stage.obs ? W.stage.obs.map(o => Math.round(o.hp)) : [] });
}
export function unpack(s, stage) {
  const { o, h } = JSON.parse(s), R = o.map(x => Array.isArray(x) ? [] : {}), dec = v => !Array.isArray(v) ? v : v[0] === 'r' ? R[v[1]] : v[0] === 'c' ? BY[v[1]] : v[0] === 's' ? stage : v[0] === 'n' ? (v[1] > 0 ? Infinity : v[1] < 0 ? -Infinity : NaN) : null; o.forEach((x, i) => { if (Array.isArray(x)) { for (let j = 1; j < x.length; j++) R[i].push(dec(x[j])); } else for (const k in x) if (k !== '__proto__') R[i][k] = dec(x[k]); }); if (stage && stage.obs) h.forEach((q, i) => { if (stage.obs[i]) stage.obs[i].hp = q; }); R[0].ev = []; return R[0];
}
const B = ['l', 'h', 'j', 'd', 'e', 's', 'u', 'k', 't', 'G', 'E', 'J', 'D', 'dn'];
export const encI = I => { let m = 0; B.forEach((b, i) => { if (I[b]) m |= 1 << i; }); return [m, Math.round((I.mx || 0) * 50), Math.round((I.mz || 0) * 50)]; };
export const decI = a => { const I = { mx: a[1] / 50, mz: a[2] / 50 }; B.forEach((b, i) => { if (a[0] >> i & 1) I[b] = true; }); return I; };
/* gleiche Rundung auf beiden Seiten, damit beide dasselbe rechnen */
export const quant = I => decI(encI(I));
export const off = (A, W) => A.phase !== W.phase || A.f.some((f, i) => { const g = W.f[i]; return f.st !== g.st || Math.abs(f.x - g.x) + Math.abs(f.y - g.y) + Math.abs(f.z - g.z) > .02 || Math.abs(f.hp - g.hp) > .5 || f.t !== g.t; });
