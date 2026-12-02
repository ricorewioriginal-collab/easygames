/* RicoReWi World – echte Bildschirme in der Welt: eine Webseite oder ein YouTube-Video (youtube-nocookie) liegt als
 * iframe hinter der WebGL-Szene und wird per CSS-3D genau auf eine Fläche im Raum gelegt; die Fläche ist ein „Loch“
 * im Bild. Man läuft weiter herum, Figuren davor verdecken das Bild richtig. Mehrere Bildschirme je Bereich möglich.
 * Genutzt von Kino, Karaoke-Bar und Radio-Clubs (Visual Radio). */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  let C, T, E, view = null, camEl = null;
  const screens = [];
  const YT = 'https://www.youtube-nocookie.com';
  function setup() {
    if (view) return;
    view = document.createElement('div'); view.className = 'css3dView'; view.setAttribute('aria-hidden', 'true');
    view.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;visibility:hidden';
    camEl = document.createElement('div'); camEl.style.cssText = 'position:absolute;inset:0;transform-style:preserve-3d;pointer-events:none';
    view.appendChild(camEl); const sc = document.getElementById('scene'); sc.parentNode.insertBefore(view, sc);
    addEventListener('message', onMsg);
  }
  const eps = v => Math.abs(v) < 1e-10 ? 0 : v;
  const camCss = e => 'matrix3d(' + [e[0], -e[1], e[2], e[3], e[4], -e[5], e[6], e[7], e[8], -e[9], e[10], e[11], e[12], -e[13], e[14], e[15]].map(eps).join(',') + ')';
  const objCss = e => 'matrix3d(' + [e[0], e[1], e[2], e[3], -e[4], -e[5], -e[6], -e[7], e[8], e[9], e[10], e[11], e[12], e[13], e[14], e[15]].map(eps).join(',') + ')';
  /** Bildschirm anlegen: o = { x, y, z, w, h, ry, poster: Textur, px: Breite in Pixeln (Standard 1280) } */
  function create(area, o) {
    setup();
    const px = o.px || 1280, ph = Math.round(px * o.h / o.w), g = area.group;
    const s = { area, o, px, ph, on: false, frame: null, kind: '', title: '', paused: false, err: false, volT: 0, vol: o.vol != null ? o.vol : 1 };
    s.poster = new T.Mesh(new T.PlaneGeometry(o.w, o.h), new T.MeshBasicMaterial({ map: o.poster || null, color: o.poster ? 0xffffff : 0x050508, toneMapped: false }));
    s.hole = new T.Mesh(new T.PlaneGeometry(o.w, o.h), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0, blending: T.NoBlending, depthWrite: true }));
    s.obj = new T.Object3D();
    for (const m of [s.poster, s.hole, s.obj]) { m.position.set(o.x, o.y, o.z); m.rotation.y = o.ry || 0; g.add(m); }
    s.hole.position.add(new T.Vector3(Math.sin(o.ry || 0), 0, Math.cos(o.ry || 0)).multiplyScalar(0.01)); s.obj.position.copy(s.hole.position);
    s.obj.scale.setScalar(o.w / px); s.hole.renderOrder = 10; s.hole.visible = false;
    s.el = document.createElement('div'); s.el.style.cssText = `position:absolute;width:${px}px;height:${ph}px;background:#000;pointer-events:none;backface-visibility:hidden;visibility:hidden`;
    camEl.appendChild(s.el);
    screens.push(s);
    return s;
  }
  function load(s, src, kind, title) {
    unload(s);
    const f = s.frame = document.createElement('iframe');
    f.src = src; f.title = title || 'Bildschirm'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.style.cssText = 'width:100%;height:100%;border:0;display:block;pointer-events:none;background:#000';
    if (kind === 'yt') f.addEventListener('load', () => { try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'rrw', channel: 'widget' }), YT); } catch (e) { } s.volT = 1; });
    s.el.appendChild(f); s.on = true; s.kind = kind; s.title = title || ''; s.paused = false; s.err = false;
    s.hole.visible = true; s.poster.visible = false;
  }
  function unload(s) { if (s.frame) { s.frame.remove(); s.frame = null; } s.on = false; s.hole.visible = false; s.poster.visible = true; s.el.style.visibility = 'hidden'; }
  const ytSrc = (id, list) => { const o = /^https?:/.test(location.origin) ? '&origin=' + encodeURIComponent(location.origin) : ''; return list ? YT + '/embed/videoseries?list=' + list + '&autoplay=1&enablejsapi=1&rel=0&playsinline=1' + o : YT + '/embed/' + id + '?autoplay=1&enablejsapi=1&rel=0&playsinline=1' + o; };
  function send(s, func, args) { try { s.frame && s.frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: args || [] }), YT); } catch (e) { } }
  function onMsg(e) {
    if (e.origin !== YT) return;
    const s = screens.find(x => x.frame && e.source === x.frame.contentWindow); if (!s) return;
    let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; }
    if (!d) return;
    if (d.event === 'onError') { s.err = true; s.onErr && s.onErr(); }
    if (d.event === 'infoDelivery' && d.info) {
      if (d.info.playerState != null) { s.paused = d.info.playerState === 2; if (d.info.playerState === 0 && s.onEnd) s.onEnd(); s.onState && s.onState(); }
      if (d.info.duration) s.dur = d.info.duration; if (d.info.currentTime != null) { s.time = d.info.currentTime; s.timeAt = performance.now(); }
      if (d.info.videoData && d.info.videoData.title) { s.title = d.info.videoData.title; s.vid = d.info.videoData.video_id || s.vid; s.onState && s.onState(); }
    }
  }
  let tv = null;
  function post() {
    if (!view) return;
    const a = C.G.area, cam = E.camera; let any = false;
    tv = tv || new T.Vector3();
    const w = innerWidth, h = innerHeight, fov = cam.projectionMatrix.elements[5] * h / 2;
    for (const s of screens) {
      let vis = s.on && s.area === a;
      if (vis) { tv.copy(s.obj.position).applyMatrix4(cam.matrixWorldInverse); vis = tv.z < -0.3; }
      s.el.style.visibility = vis ? 'visible' : 'hidden';
      if (!vis) continue; any = true;
      s.el.style.transform = 'translate(-50%,-50%)' + objCss(s.obj.matrixWorld.elements);
    }
    view.style.visibility = any ? 'visible' : 'hidden';
    if (any) { view.style.perspective = fov + 'px'; camEl.style.transform = 'translateZ(' + fov + 'px)' + camCss(cam.matrixWorldInverse.elements) + 'translate(' + w / 2 + 'px,' + h / 2 + 'px)'; }
  }
  /** Lautstärke nach Abstand (nur YouTube) */
  function tick(dt) {
    const p = C.G.player; if (!p) return;
    for (const s of screens) {
      if (!s.on || s.kind !== 'yt' || s.area !== C.G.area) continue;
      s.volT -= dt; if (s.volT > 0) continue; s.volT = 0.5;
      const d = Math.hypot(p.pos.x - s.o.x, p.pos.z - s.o.z), base = (C.S.vol == null ? 0.7 : C.S.vol) * s.vol;
      send(s, 'setVolume', [Math.round(Math.max(6, Math.min(100, 112 - d * 2.6)) * base)]);
    }
  }
  /** beim Bereichswechsel: Videos in anderen Bereichen anhalten (iframe entfernen), Seiten (Visual Radio) bleiben nicht offen */
  function onEnter(a) { for (const s of screens) if (s.on && s.area !== a) unload(s); }
  RW.Screen3D = { init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; }, create, load, unload, ytSrc, send, post, tick, onEnter };
})(typeof window !== 'undefined' ? window : globalThis);
