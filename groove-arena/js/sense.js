/* Groove Arena – Sensoren: Kamera mit Körper-Erkennung (MediaPipe Pose „lite“, lokal aus ../vendor/mediapipe-pose/ – es wird kein Bild
 * hochgeladen), Handy-Bewegung (Beschleunigungssensor) und Mikrofon-Takt (Onsets aus dem Spektrum für GACore.tempo). */
(function () {
  'use strict';
  const MP = '../vendor/mediapipe-pose/';
  /* ---------- Kamera + Körper-Erkennung ---------- */
  const Cam = { on: false, lm: null, at: 0, fps: 0, video: null, stream: null, err: '', busy: false, aspect: 4 / 3, frames: 0, hist: [], sent: 0, label: '', id: '' };
  let pose = null, loadP = null;
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('script')); document.head.appendChild(s); }); }
  async function initPose() { if (pose) return pose; if (loadP) return loadP; loadP = (async () => { if (!window.Pose) await loadScript(MP + 'pose.js'); pose = new window.Pose({ locateFile: f => MP + f }); pose.setOptions({ modelComplexity: 0, smoothLandmarks: true, enableSegmentation: false, minDetectionConfidence: .5, minTrackingConfidence: .5, selfieMode: false });
    pose.onResults(r => { Cam.busy = false; Cam.frames++; const now = performance.now(); if (Cam.at) Cam.fps = Cam.fps * .9 + 100 / Math.max(10, now - Cam.at); Cam.at = now; Cam.lm = r.poseLandmarks || null;
      // Aufnahmezeit merken: die Wertung vergleicht jedes Bild mit dem Moment, in dem es aufgenommen wurde (Erkennung braucht je nach Gerät 50–500 ms)
      Cam.hist.push({ t: Cam.sent / 1000, lm: Cam.lm }); if (Cam.hist.length > 90) Cam.hist.splice(0, 30); if (Cam.onPose) Cam.onPose(Cam.lm); }); await pose.initialize(); return pose; })(); return loadP; }
  // Kameras am Gerät (USB-Webcam, PlayStation Eye / EyeToy mit Treiber, Handy vorn/hinten); Namen gibt es erst nach der Freigabe
  const PS_CAM = /eyetoy|ps ?3 ?eye|ps ?eye|ov519|ov534|playstation|sony/i;
  Cam.devices = async function () { try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput').map((d, i) => ({ id: d.deviceId, name: d.label || 'Kamera ' + (i + 1), ps: PS_CAM.test(d.label) })); } catch (e) { return []; } };
  Cam.start = async function (videoEl, deviceId) {
    Cam.err = ''; Cam.video = videoEl; if (Cam.stream) Cam.stream.getTracks().forEach(t => t.stop());
    const want = deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user' };
    try { Cam.stream = await navigator.mediaDevices.getUserMedia({ video: Object.assign(want, { width: { ideal: 640 }, height: { ideal: 480 } }), audio: false }); }
    catch (e) { if (deviceId && e && e.name !== 'NotAllowedError') return Cam.start(videoEl, ''); Cam.lastErr = e; Cam.err = e && e.name === 'NotAllowedError' ? 'Kamera nicht erlaubt' : 'Keine Kamera gefunden'; throw e; }
    { const tr = Cam.stream.getVideoTracks()[0], st = tr && tr.getSettings ? tr.getSettings() : {}; Cam.label = tr ? tr.label : ''; Cam.id = st.deviceId || deviceId || ''; Cam.ps = PS_CAM.test(Cam.label); }
    Cam.hist = [];
    videoEl.srcObject = Cam.stream; videoEl.muted = true; videoEl.playsInline = true; await videoEl.play().catch(() => { });
    await initPose(); Cam.on = true; const tick = async () => { if (!Cam.on) return; if (!Cam.busy && videoEl.readyState >= 2) { Cam.busy = true; Cam.sent = performance.now(); Cam.aspect = (videoEl.videoWidth || 4) / (videoEl.videoHeight || 3); try { await pose.send({ image: videoEl }); } catch (e) { Cam.busy = false; } } setTimeout(tick, 33); }; tick();
  };
  Cam.stop = function () { Cam.on = false; Cam.lm = null; Cam.hist = []; if (Cam.stream) Cam.stream.getTracks().forEach(t => t.stop()); Cam.stream = null; if (Cam.video) Cam.video.srcObject = null; };
  Cam.preload = () => initPose().catch(() => null);
  // Bewegungsstärke (für die Rhythmus-Bewertung)
  let prevLm = null; Cam.energy = function () { const lm = Cam.lm; if (!lm) { prevLm = null; return 0; } let e = 0; if (prevLm) for (const i of [13, 14, 15, 16, 25, 26, 27, 28, 0]) e += Math.hypot(lm[i].x - prevLm[i].x, lm[i].y - prevLm[i].y); prevLm = lm.map(p => ({ x: p.x, y: p.y })); return e; };

  /* ---------- Handy-Bewegung ---------- */
  // Motion.src: 'self' = Sensor dieses Geräts, 'phone' = gekoppeltes Handy (Proben kommen übers Netz), 'hid' = Wii-Remote / Move / Controller
  const Motion = { on: false, buf: [], last: 0, perm: 'unknown', got: 0, src: '' };
  let grav = null;
  function onMotion(e) { const a = e.acceleration && e.acceleration.x !== null ? e.acceleration : null, g = e.accelerationIncludingGravity; let m;
    if (a) m = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    else if (g && g.x !== null) { // ohne Linear-Beschleunigung: Erdanziehung je Achse langsam mitlaufen lassen und abziehen (Hochpass) – Drehen zählt dann nicht als Bewegung
      const v = [g.x || 0, g.y || 0, g.z || 0]; if (!grav) grav = v.slice(); for (let i = 0; i < 3; i++) grav[i] += (v[i] - grav[i]) * .08; m = Math.hypot(v[0] - grav[0], v[1] - grav[1], v[2] - grav[2]); }
    else return;
    Motion.got++; Motion.push(performance.now() / 1000, m, 'self'); }
  Motion.push = function (t, m, src) { if (m == null || !isFinite(m)) return; const B = Motion.buf; let k = B.length; while (k > 0 && B[k - 1].t > t) k--; if (k === B.length) B.push({ t, m }); else B.splice(k, 0, { t, m }); Motion.last = Math.max(Motion.last, t); Motion.on = true; if (src) Motion.src = src; if (Motion.buf.length > 900) Motion.buf.splice(0, 300); };
  // Stärke der letzten ~0,3 s (für die Anzeige „Bewegung kommt an“)
  Motion.level = function () { const t = performance.now() / 1000; let s = 0, c = 0; for (let i = Motion.buf.length - 1; i >= 0 && Motion.buf[i].t > t - .3; i--) { s += Motion.buf[i].m; c++; } return c ? s / c : 0; };
  Motion.start = async function () { if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') { try { Motion.perm = await DeviceMotionEvent.requestPermission(); } catch (e) { Motion.perm = 'denied'; } if (Motion.perm !== 'granted') throw new Error('perm'); } addEventListener('devicemotion', onMotion); Motion.on = true; };
  Motion.stop = function () { removeEventListener('devicemotion', onMotion); Motion.on = false; Motion.buf = []; grav = null; };
  // Verlauf zwischen zwei Zeitpunkten (performance-Zeit, s) auf festes Raster (Hz) gebracht
  Motion.series = function (t0, t1, hz) { const o = [], b = Motion.buf; let j = 0; for (let t = t0; t <= t1 + 1e-9; t += 1 / hz) { while (j + 1 < b.length && b[j + 1].t <= t) j++; let m = 0, c = 0; for (let k = Math.max(0, j - 2); k < Math.min(b.length, j + 3); k++) if (Math.abs(b[k].t - t) < 1 / hz) { m += b[k].m; c++; } o.push(c ? m / c : 0); } return o; };
  Motion.alive = () => Motion.on && performance.now() / 1000 - Motion.last < 1.5;

  /* ---------- Takt-Erkennung: Mikrofon oder direkt aus dem Radio-Stream (Audio-Element mit CORS-Freigabe) ---------- */
  const Mic = { on: false, samples: [], err: '', level: 0, src: '' };
  let ac = null, an = null, src = null, stream = null, prev = null, raf = 0, getT = null;
  function run(node, timeFn, kind) {
    getT = timeFn; Mic.samples = []; prev = null; src = node; Mic.src = kind; an = an || ac.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0; node.connect(an); Mic.on = true; cancelAnimationFrame(raf);
    const bins = new Float32Array(an.frequencyBinCount), loop = () => { if (!Mic.on) return; an.getFloatFrequencyData(bins); let flux = 0, lvl = 0; const lim = Math.min(bins.length, 200);
      for (let i = 1; i < lim; i++) { const v = Math.pow(10, bins[i] / 20); lvl += v; if (prev) { const d = v - prev[i]; if (d > 0) flux += d * (i < 12 ? 2.2 : 1); } }
      prev = prev || new Float32Array(bins.length); for (let i = 1; i < lim; i++) prev[i] = Math.pow(10, bins[i] / 20);
      Mic.level = Mic.level * .9 + lvl * .1; const t = getT(); if (t > 0) Mic.samples.push({ t, v: flux }); if (Mic.samples.length > 60 * 20) Mic.samples.splice(0, 60 * 4); raf = requestAnimationFrame(loop); }; loop();
  }
  async function actx() { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') await ac.resume().catch(() => { }); return ac; }
  Mic.start = async function (timeFn) {
    Mic.stop(); try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false }); } catch (e) { Mic.err = 'Mikrofon nicht erlaubt'; throw e; }
    await actx(); run(ac.createMediaStreamSource(stream), timeFn, 'mic');
  };
  // Radio: der Stream läuft durch den Analysator und weiter in die Lautsprecher (Quelle je Element nur einmal anlegbar)
  Mic.startEl = async function (el, timeFn) { Mic.stop(); await actx(); if (!el.__gaSrc) { el.__gaSrc = ac.createMediaElementSource(el); el.__gaSrc.connect(ac.destination); } run(el.__gaSrc, timeFn, 'radio'); };
  Mic.stop = function () { Mic.on = false; cancelAnimationFrame(raf); try { src && an && src.disconnect(an); } catch (e) { } src = null; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
  Mic.estimate = hint => GACore.tempo(Mic.samples.filter(s => s.t > (Mic.samples.length ? Mic.samples[Mic.samples.length - 1].t - 14 : 0)), hint ? hint * .97 : 0, hint ? hint * 1.03 : 0);   // hint: Tempo aus der Hörprobe → nur noch die Phase suchen
  window.GASense = { Cam, Motion, Mic };
})();
