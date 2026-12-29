/* Nur für Tests: PeerJS-Schnittstelle über BroadcastChannel (alle Seiten im selben Browser-Kontext), ersetzt ../cloud/fire-peer.js. */
(() => {
  const ch = new BroadcastChannel('mock-peer'), rnd = () => Math.random().toString(36).slice(2), H = o => { const m = {}; o.on = (e, f) => { (m[e] = m[e] || []).push(f); return o; }; o.off = () => o; o.fire = (e, v) => (m[e] || []).forEach(f => f(v)); return o; };
  class Peer {
    constructor(id) { if (typeof id !== 'string') id = undefined; H(this); this.id = id || rnd(); this.c = {}; this.open = false; const f = e => this.on1(e.data); ch.addEventListener('message', f); this.x = () => ch.removeEventListener('message', f); setTimeout(() => { this.open = true; this.fire('open', this.id); }, 60); }
    mk(cid, to) { const c = H({ open: false, peer: to, cid, metadata: {} }); c.send = d => ch.postMessage({ to, k: 'data', cid, d: JSON.stringify(d) }); c.close = () => { if (!c.open) return; c.open = false; ch.postMessage({ to, k: 'close', cid }); c.fire('close'); }; this.c[cid] = c; return c; }
    connect(to) { const c = this.mk(rnd(), to); ch.postMessage({ to, k: 'conn', cid: c.cid, from: this.id }); setTimeout(() => { if (!c.open) this.fire('error', { type: 'peer-unavailable' }); }, 3000); return c; }
    on1(m) { if (m.to !== this.id) return; if (m.k === 'conn') { const c = this.mk(m.cid, m.from); c.open = true; this.fire('connection', c); ch.postMessage({ to: m.from, k: 'ok', cid: m.cid }); setTimeout(() => c.fire('open'), 5); return; } const c = this.c[m.cid]; if (!c) return; if (m.k === 'ok') { c.open = true; c.fire('open'); } else if (m.k === 'data') { c.fire('data', JSON.parse(m.d)); } else if (m.k === 'close') { c.open = false; c.fire('close'); } }
    reconnect() {} disconnect() {} destroy() { Object.values(this.c).forEach(c => c.close()); this.x(); this.fire('close'); }
  }
  window.Peer = Peer; window.EasyGamesLink = { share: u => u.replace(/^.*?\/anmacha-funkparcours\//, 'https://ricorewioriginal-collab.github.io/easygames/anmacha-funkparcours/') };
})();
