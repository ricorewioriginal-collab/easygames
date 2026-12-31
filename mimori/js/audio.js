// Plapperpfoten – Ton: Geräusche, Musik, Stimmen, Nachplappern. Alles eigene Dateien, nichts aus dem Netz.
import { clamp } from './engine.js';
const url = p => new URL('../assets/' + p, import.meta.url).href, NAMES = ['fluffi', 'nubbi', 'foxi', 'drachi'];
async function bank(path) { const r = await fetch(url(path)); if (!r.ok) throw new Error('Ton fehlt: ' + path); const b = await r.arrayBuffer(), L = new DataView(b).getUint32(0, true); return { idx: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, L))), base: 4 + L, b, c: {} }; }
export class Sound {
  constructor() { this.on = true; this.musicOn = true; this.vol = { music: .5, fx: .9, voice: 1 }; this.voices = {}; this.level = 0; this.speaking = null; this.q = []; this.rate = 1; this.last = {}; this.want = null; this.duck = 1; }
  // Browser erlauben Ton erst nach der ersten Berührung
  unlock() {
    if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.ctx = new C(); this.master = c.createDynamicsCompressor(); this.master.threshold.value = -10; this.master.ratio.value = 5; this.main = c.createGain(); this.master.connect(this.main); this.main.connect(c.destination); this.main.gain.value = this.on ? 1 : 0;
      this.gM = c.createGain(); this.gF = c.createGain(); this.gV = c.createGain(); this.an = c.createAnalyser(); this.an.fftSize = 512; this.buf = new Uint8Array(512); this.gM.connect(this.master); this.gF.connect(this.master); this.gV.connect(this.an); this.an.connect(this.master); this.setVol(); this.fx = this.fx || bank('audio/sfx.bin'); this.fx.catch(() => { this.fx = null; }); if (this.want) { const w = this.want; this.want = null; this.music(w); } }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => { });
  }
  setVol() { if (!this.ctx) return; const t = this.ctx.currentTime; this.gM.gain.setTargetAtTime(this.musicOn ? this.vol.music * .55 * this.duck : 0, t, .15); this.gF.gain.value = this.vol.fx; this.gV.gain.value = this.vol.voice * 1.25; }
  mute(on) { this.on = !on; if (this.ctx) this.main.gain.value = this.on ? 1 : 0; }
  async slice(bk, o, n) { const k = o + '_' + n; return bk.c[k] = bk.c[k] || this.ctx.decodeAudioData(bk.b.slice(bk.base + o, bk.base + o + n)).catch(() => null); }
  async play(name, o = {}) {
    if (!this.ctx || !this.fx || this.ctx.state !== 'running') return; const t = performance.now(); if (t - (this.last[name] || 0) < (o.gap ?? 35)) return; this.last[name] = t;
    try { const f = await this.fx, e = f.idx[name]; if (!e) return; const b = await this.slice(f, e[0], e[1]); if (!b) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = (o.rate || 1) * (o.vary === 0 ? 1 : 1 + (Math.random() - .5) * (o.vary ?? .08)); g.gain.value = o.vol ?? 1; s.connect(g); g.connect(this.gF); s.start(this.ctx.currentTime + (o.delay || 0)); return s; } catch (_) { }
  }
  async music(name) {
    if (this.track === name) return; this.want = name; if (!this.ctx) return; this.track = name; const old = this.src, c = this.ctx;
    if (old) { old.g.gain.setTargetAtTime(0, c.currentTime, .25); setTimeout(() => { try { old.stop(); } catch (_) { } }, 1300); this.src = null; } if (!name) return;
    try { const r = await fetch(url('audio/' + name + '.mp3')), b = await c.decodeAudioData(await r.arrayBuffer()); if (this.track !== name) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, .5); s.connect(g); g.connect(this.gM); s.start(); s.g = g; this.src = s; s.t0 = c.currentTime; } catch (_) { if (this.track === name) this.track = null; }
  }
  get musicTime() { return this.src && this.ctx ? this.ctx.currentTime - this.src.t0 : 0; }
  voice(sp) { return this.voices[sp] = this.voices[sp] || bank(`voice/${NAMES[sp]}.bin`).catch(e => { delete this.voices[sp]; throw e; }); }
  // Zweiter Sprachsatz (Spaziergang, Gedächtnis, Tricks): zwei Stimmlagen für vier Tiere, wird erst bei Bedarf geladen
  async more(sp) { const [n, r] = [['hoch', 1.05], ['tief', .95], ['hoch', .95], ['tief', 1.04]][sp]; this.voices[n] = this.voices[n] || bank(`voice/${n}.bin`).catch(e => { delete this.voices[n]; throw e; }); return [await this.voices[n], r]; }
  // Satz sprechen; liefert den Text sofort (Sprechblase) und spielt den Ton, sobald er bereit ist
  async say(sp, key, o = {}) {
    let bk; try { bk = await this.voice(sp); } catch (_) { return null; } let L = bk.idx[key], rr = 1; if (!L) { try { [bk, rr] = await this.more(sp); } catch (_) { return null; } L = bk.idx[key]; if (!L) return null; } let i = Math.floor(Math.random() * L.length); if (L.length > 1 && this.last['v' + sp + key] === i) i = (i + 1) % L.length; this.last['v' + sp + key] = i; const e = L[i];
    if (!o.silent && this.ctx && this.ctx.state === 'running' && this.on) { const b = await this.slice(bk, e[0], e[1]); if (b) this.speak(b, this.rate * rr * (o.rate || 1), o.done); } return e[2];
  }
  // leiser Nachhall aus dem Wald
  async echo(vol, rate) { try { const [bk] = await this.more(0), e = bk.idx.echo[0], b = this.ctx && this.on && await this.slice(bk, e[0], e[1]); if (!b) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(this.gF); s.start(); } catch (_) { } }
  speak(b, rate = 1, done) {
    this.hush(); const s = this.ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; s.connect(this.gV); s.onended = () => { if (this.speaking === s) { this.speaking = null; this.duck = 1; this.setVol(); } done && done(); }; s.start(); this.speaking = s; this.duck = .45; this.setVol(); return b.duration / rate;
  }
  hush() { const s = this.speaking; if (s) { this.speaking = null; s.onended = null; try { s.stop(); } catch (_) { } this.duck = 1; this.setVol(); } }
  tick() { let l = 0; if (this.speaking) { this.an.getByteTimeDomainData(this.buf); let q = 0; for (let i = 0; i < 512; i += 2) { const d = (this.buf[i] - 128) / 128; q += d * d; } l = clamp(Math.sqrt(q / 256) * 4.2); } this.level += (l - this.level) * .5; return this.level; }
  // ---------- Nachplappern: hört zu, erkennt Sprechpausen, gibt das Gesagte zurück. Aufnahmen bleiben im Gerät und werden sofort verworfen. ----------
  // Android startet das Mikrofon direkt nach der Freigabe oder mit Wunsch-Einstellungen nicht immer: dann einmal schlicht nachfassen. Gesperrt heißt gesperrt, da nicht erneut fragen.
  async openMic() {
    const get = a => navigator.mediaDevices.getUserMedia({ audio: a });
    try { return await get({ echoCancellation: true, noiseSuppression: true, autoGainControl: true }); }
    catch (e) { if (e.name === 'NotAllowedError' || e.name === 'SecurityError') throw e; await new Promise(r => setTimeout(r, 400)); return get(true); }
  }
  async listen(cb) {
    this.unlock(); if (this.mic) return true; if (this.asking) return false; if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('nomic');
    let st; this.asking = true; try { st = await this.openMic(); this.hear(st, cb); return true; } catch (e) { this.unlisten(); st?.getTracks().forEach(t => t.stop()); throw e; } finally { this.asking = false; }
  }
  hear(st, cb) {
    if (!document.hidden) this.unlock(); const c = this.ctx, src = c.createMediaStreamSource(st), an = c.createAnalyser(); an.fftSize = 1024; src.connect(an); const d = new Uint8Array(1024), m = this.mic = { st, src, state: 'wait', floor: .02 };
    let rec, chunks, t0; const start = () => { chunks = []; rec = new MediaRecorder(st); rec.ondataavailable = e => e.data.size && chunks.push(e.data); rec.start(); t0 = performance.now(); m.rec = rec; m.on = 0; m.state = 'wait'; }; start();
    m.timer = setInterval(async () => {
      if (this.mic !== m || m.state === 'busy') return; if (this.speaking) return; an.getByteTimeDomainData(d); let q = 0; for (let i = 0; i < 1024; i += 2) { const x = (d[i] - 128) / 128; q += x * x; } const l = Math.sqrt(q / 512), now = performance.now(); m.level = l; cb.level && cb.level(clamp(l * 6));
      if (m.state === 'wait') { m.floor = m.floor * .97 + l * .03; if (l > Math.max(.035, m.floor * 2.4)) { if (++m.on > 1) { m.state = 'talk'; m.from = now - t0 - 320; m.quiet = now; cb.hear && cb.hear(); } } else { m.on = 0; if (now - t0 > 9000) { const o = rec; o.ondataavailable = null; o.stop(); start(); } } }
      else if (m.state === 'talk') {
        if (l > Math.max(.028, m.floor * 1.7)) m.quiet = now; if (now - m.quiet > 650 || now - t0 - m.from > 12000) {
          m.state = 'busy'; const from = Math.max(0, m.from), len = Math.max(300, (now - t0) - from - 350); const end = new Promise(r => rec.onstop = r); rec.stop(); await end;
          try { const b = await c.decodeAudioData(await new Blob(chunks, { type: rec.mimeType }).arrayBuffer()), a = Math.floor(from / 1000 * b.sampleRate), n = Math.min(b.length - a, Math.floor(len / 1000 * b.sampleRate)); if (n > b.sampleRate * .15) { const o = c.createBuffer(1, n, b.sampleRate), x = b.getChannelData(0).subarray(a, a + n), y = o.getChannelData(0); let pk = .05; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(x[i])); for (let i = 0; i < n; i++) y[i] = x[i] / pk * .8 * Math.min(1, i / 400, (n - i) / 400); await cb.phrase(o); } } catch (_) { }
          if (this.mic === m) setTimeout(() => this.mic === m && start(), 120);
        }
      }
    }, 40);
  }
  unlisten() { const m = this.mic; if (!m) return; this.mic = null; clearInterval(m.timer); try { m.rec && m.rec.state !== 'inactive' && m.rec.stop(); } catch (_) { } m.st.getTracks().forEach(t => t.stop()); m.src.disconnect(); }
}
