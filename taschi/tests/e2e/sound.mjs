// Klangprobe: rechnet jedes Musikstück und jeden Effekt offline aus, misst Lautheit und
// Spitzen (kein Übersteuern, keine Stille) und schreibt auf Wunsch WAV-Dateien.
// Run: node tests/e2e/sound.mjs [ordner] [namen,…]
import fs from 'node:fs';
import { launch } from './helpers.mjs';
const [dir, only] = process.argv.slice(2);
const t = await launch({ width: 400, height: 300 });
const { page, errors, close } = t; let bad = 0;
try {
  await page.goto(t.base + 'tools/viewer.html');
  const run = (kind, name, opts) => page.evaluate(async ([kind, name, opts]) => {
    const { Audio, TRACKS } = await import('/taschi/src/core/audio.js');
    const SR = 44100, beat = kind === 'music' ? 60 / TRACKS[name].bpm : 0, bars = kind === 'music' ? (TRACKS[name].short ? 4 : 20) : 0, len = kind === 'music' ? bars * 4 * beat + 2 : 3.4;
    const off = new OfflineAudioContext(2, Math.ceil(len * SR), SR), real = window.AudioContext, st = window.setTimeout;
    window.AudioContext = function () { return off; };
    const vals = { musicVolume: 0.6, sfxVolume: 0.8, ambienceVolume: 0.5, muted: false }, a = new Audio({ get: k => vals[k], on() {} });
    try { a.unlock(); } finally { window.AudioContext = real; } clearInterval(a.timer);
    a.musicBus.gain.value = 0.6 * 0.8; a.sfxBus.gain.value = 0.72; a.master.gain.value = 1;
    if (kind === 'music') { a.play(name); a.track.gain.gain.cancelScheduledValues(0); a.track.gain.gain.value = 1; for (let b = 0; b < bars; b++) a.scheduleBar(a.track, b, 0.1 + b * beat * 4, beat); } else a.sfx(name, opts || {});
    const buf = await off.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1); void st;
    let pk = 0, sum = 0, nan = 0; for (let i = 0; i < L.length; i++) { const m = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (m !== m) nan++; if (m > pk) pk = m; sum += L[i] * L[i] + R[i] * R[i]; }
    const pcm = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { pcm[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; pcm[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
    let bin = ''; const u8 = new Uint8Array(pcm.buffer); for (let i = 0; i < u8.length; i += 32768) bin += String.fromCharCode(...u8.subarray(i, i + 32768));
    return { pk: +pk.toFixed(3), db: +(10 * Math.log10(sum / L.length / 2 + 1e-12)).toFixed(1), nan, b64: btoa(bin) };
  }, [kind, name, opts]);
  const save = (n, r) => { if (!dir) return; const d = Buffer.from(r.b64, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(dir + '/' + n.replace(':', '-') + '.wav', Buffer.concat([h, d])); };
  const names = await page.evaluate(async () => Object.keys((await import('/taschi/src/core/audio.js')).TRACKS));
  const types = ['feuer', 'wasser', 'pflanze', 'elektro', 'eis', 'geist', 'gestein', 'erde', 'flug', 'normal'], fxs = ['flame', 'water', 'leaf', 'spark', 'ice', 'shadow', 'beam', 'rock', 'quake', 'wind', 'hit'];
  const sfx = [...['move', 'confirm', 'back', 'error', 'text', 'door', 'item', 'chest', 'heal', 'levelup', 'catch', 'shake', 'throw', 'ballOpen', 'faint', 'run', 'puzzle', 'solve', 'push', 'thunder', 'evolve', 'encounter', 'splash', 'rustle'].map(n => [n, n]), ...['grass', 'stone', 'wood', 'snow', 'sand', 'dirt'].map(s => ['step-' + s, 'step', { surface: s }]), ...fxs.map(f => ['attack-' + f, 'attack', { fx: f, big: true }]), ...types.map(x => ['hit-' + x, 'hit', { type: x, eff: 2 }]), ['charge', 'charge', { type: 'feuer' }]];
  const jobs = [...names.map(n => ['music', n, n]), ...sfx.map(([k, n, o]) => ['sfx', k, n, o])].filter(j => !only || only.split(',').includes(j[1]));
  for (const [kind, label, name, o] of jobs) { const r = await run(kind, name, o); save(label, r); const ok = !r.nan && r.pk < 1.0 && r.pk > 0.004; if (!ok) bad++; console.log((ok ? '   ' : '!! ') + kind.padEnd(6) + label.padEnd(18) + ' Spitze ' + r.pk + '  Lautheit ' + r.db + ' dB' + (r.nan ? ' NaN' : '')); }
  if (errors.length) { bad++; console.log(errors); }
} catch (e) { bad++; console.log('FEHLER', e.message.slice(0, 800), errors); } finally { await close(); }
console.log(bad ? 'Klangprobe: ' + bad + ' Auffälligkeiten' : 'Klangprobe ok'); process.exit(bad ? 1 : 0);
