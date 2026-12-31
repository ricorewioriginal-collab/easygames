/* Groove Arena – Songs von RicoReWi Musik & Media (Love United, Giftkind, Straßenkind, XXXPLICIT) als Dateien aus music/.
 * Angaben aus songs-data.js (tools/make-groove-songs.py). Die Musik ist echt eingespielt und schwankt leicht im Tempo: Die Zeit des Players
 * läuft deshalb in einem gleichmäßigen Raster (dev = Abweichung), so sitzen Choreografie und Musik über den ganzen Song zusammen.
 * Hängt sich in GATracks ein: MAKER (diese Songs), ALL, POOL (für Party, Workout, Mix: ohne 🅴), player() und faster() für beide Arten. */
(function () {
  'use strict';
  const TR = window.GATracks, base = { player: TR.player, faster: TR.faster, byId: TR.byId };
  function make(d, k) { k = k || 1; const bpm = d.bpm * k, spb = 60 / bpm, t = p => d.beat0 / k + p * 8 * spb, sections = d.sec.map(([type, a, b]) => ({ type, t0: a ? t(a) : 0, t1: t(b) })), dur = d.dur / k;
    return { id: d.id, title: d.title, artist: d.artist, style: d.style, bpm: Math.round(bpm), exact: bpm, spb, beat0: d.beat0 / k, len: dur, dur, level: d.level, world: d.world || (d.pride ? 'pride' : ''), pride: !!d.pride, explicit: !!d.explicit, dance: d.dance, sections, hook: sections.find(s => s.type === 'chorus'), dev: d.dev, rate: k, kit: 'datei', file: 'music/' + d.id + '.m4a', cover: 'assets3d/ui/track-' + d.id + '.webp', data: d }; }
  // Abweichung der Aufnahme vom Raster an der Stelle t (Sekunden, Originaltempo)
  function dev(D, t) { let i = 0; while (i + 1 < D.length && D[i + 1][0] <= t) i++; const a = D[i], b = D[i + 1]; if (!b || t <= a[0]) return a[1]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
  let blob = {};   // Song ganz laden: so klappt das Spulen auch in der App und offline (dort gibt es keine Teilabrufe)
  let au = null;   // ein Element für alle Songs: einmal per Tastendruck freigegeben, darf es auch in Party und Mix weiterspielen
  function player(tr, cb) {
    if (!tr.file) return base.player(tr, cb); const k = tr.rate; if (!au) { au = new Audio(); au.preload = 'auto'; } const el = au, P = { ready: false, own: true, state: -1, t0: 0, at: 0, err: null, el }; let dead = false, vol = 1, gate = false;
    const raw = () => { const a = el.currentTime; return (a - dev(tr.dev, a)) / k; }, toFile = s => { const g = Math.max(0, s) * k; return Math.max(0, g + dev(tr.dev, g)); }, run = () => P.state === 1 && !el.paused && el.readyState > 2, say = s => { if (!dead && cb) cb(s, P); };
    const on = { canplay: () => { if (!P.ready) { P.ready = true; say('ready'); } }, playing: () => { gate = false; P.t0 = raw(); P.at = performance.now(); say('state'); }, waiting: () => { P.t0 = P.time(); P.at = performance.now(); }, ended: () => { P.state = 0; P.t0 = tr.dur; say('state'); }, error: () => { P.err = 'datei'; say('error'); } };
    for (const n in on) el.addEventListener(n, on[n]); el.pause(); el.muted = false;
    const src = u => { if (dead) return; el.src = u; el.defaultPlaybackRate = el.playbackRate = k; el.load(); if (P.state === 1) { P.state = 2; P.play(); } };
    if (blob.f === tr.file) src(blob.u); else fetch(tr.file).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { if (dead) return; if (blob.u) URL.revokeObjectURL(blob.u); blob = { f: tr.file, u: URL.createObjectURL(new Blob([b], { type: 'audio/mp4' })) }; src(blob.u); }).catch(() => src(tr.file));
    P.silent = () => P.state === 1 && gate;
    P.time = () => { if (P.state !== 1) return P.t0; if (!run()) return P.t0; const now = performance.now(), p = P.t0 + (now - P.at) / 1000; if (now - P.at > 250) { const d = raw() - p; P.t0 = Math.abs(d) < .25 ? p + d * .25 : raw(); P.at = now; return P.t0; } return p; };
    P.play = () => { if (P.state === 1 && !el.paused) return; if (P.state === 0) P.seek(0); P.state = 1; P.at = performance.now(); const r = el.play(); if (r && r.catch) r.catch(e => { if (!dead && e.name === 'NotAllowedError') { gate = true; addEventListener('pointerdown', () => { if (!dead && P.state === 1) el.play().catch(() => { }); }, { once: true }); } }); say('state'); };
    P.pause = () => { if (P.state !== 1) return; P.t0 = P.time(); P.state = 2; el.pause(); say('state'); };
    P.seek = s => { P.t0 = Math.max(0, s); P.at = performance.now(); const go = () => { if (!dead) try { el.currentTime = toFile(P.t0); } catch (e) { } }; if (el.readyState > 0) go(); else { const s0 = P.t0; el.addEventListener('loadedmetadata', () => { if (!dead && P.t0 >= s0 - .01) go(); }, { once: true }); } }; P.yt = { __set: P.seek };
    P.vol = v => { vol = v / 100; el.volume = vol; el.muted = vol === 0; }; P.destroy = () => { if (dead) return; dead = true; P.state = 2; for (const n in on) el.removeEventListener(n, on[n]); el.pause(); };   // iPhone kennt keine Lautstärke, aber stumm
    P.playing = () => P.state === 1 && !el.paused; P.ended = () => P.state === 0; P.duration = () => tr.dur; P.info = () => ({ author: tr.artist, title: tr.title }); return P;
  }
  const MAKER = window.GASongs.map(d => make(d)), ALL = TR.LIST.concat(MAKER);
  Object.assign(TR, { MAKER, ALL, POOL: ALL.filter(t => !t.explicit), byId: id => ALL.find(t => t.id === id), player, faster: (tr, k) => tr.file ? make(tr.data, k) : base.faster(tr, k), dev });
})();
