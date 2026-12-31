/*!
 * device.js – Geräteerkennung für easygames (keine Abhängigkeiten)
 *
 *   <script src="https://DEINE-SEITE/device.js"></script>
 *   const d = EasyGamesDevice.get();   // { type: 'tv'|'phone'|'tablet'|'desktop', role, os, input, … }
 *   EasyGamesDevice.is('tv');
 *   const off = EasyGamesDevice.on(d => …);   // bei Drehen, Größenänderung, Gamepad
 *   EasyGamesDevice.set('tv');                // manuell überschreiben (null = automatisch)
 *
 * TV-Link für Mehrspieler: EasyGamesDevice.tvUrl('spiel-ordner/', tvParam) – nutzt eine öffentliche Adresse, auch wenn die Seite
 * in einer App/auf localhost läuft (mit window.EASYGAMES_PUBLIC_BASE = 'https://deine-seite/' anpassbar).
 *
 * Zum Testen/Erzwingen: ?device=tv|phone|tablet|desktop an die URL hängen.
 * Setzt außerdem Klassen am <html>: eg-tv / eg-phone / eg-tablet / eg-desktop, eg-portrait / eg-landscape,
 * eg-gamepad, eg-app und das Attribut data-eg-device.
 *
 * Am TV zusätzlich (nur dort, siehe „TV-Modus“ unten): weniger Grafiklast für schwache TV-Chips und die Fernbedienung als Controller.
 * Dafür als erstes Skript im <head> laden (ohne defer). ?tv=0 schaltet alles ab, ?device=tv erzwingt es am PC zum Testen.
 */
(function (root) {
  'use strict';
  if (root.EasyGamesDevice) return;   // schon im <head> geladen
  var nav = root.navigator || {}, UA = nav.userAgent || '', doc = root.document;
  var TV_RE = /SmartTV|Smart-TV|Tizen|Web0S|WebOS|NetCast|HbbTV|\bAFT[A-Z0-9]+\b|MiTV|MIBOX|Chromecast|SHIELD Android|BrowseHere|TV Bro|\bTV\b|Android TV|GoogleTV|AppleTV|BRAVIA|CrKey|Viera|Roku|VIDAA|PhilipsTV|Hisense|Fire TV|FireTV/i;
  var TYPES = ['tv', 'phone', 'tablet', 'desktop'];
  var forced = null, listeners = [], last = '', cur = null;

  function mq(q) { try { return !!root.matchMedia && root.matchMedia(q).matches; } catch (e) { return false; } }
  function param(n) { try { return new URLSearchParams(root.location.search).get(n); } catch (e) { return null; } }

  // Chrome und Firefox auf Android-/Google-TV nennen den Fernseher nicht (nur „Android 10; K“ oder in der Desktop-Ansicht „X11; Linux“):
  // Android ganz ohne Touch oder ein großer Bildschirm ganz ohne Zeigegerät ist ein TV.
  function tvLike() {
    if (TV_RE.test(UA)) return true;
    if (nav.maxTouchPoints !== 0) return false;
    return /Android/i.test(UA) || (mq('(any-pointer:none)') && Math.max(root.innerWidth || 0, (root.screen && root.screen.width) || 0) >= 900);
  }

  function override() {
    var d = param('device'); if (d && TYPES.indexOf(d) >= 0) return d;
    var t = param('tv'); if (t === '1') return 'tv';          // Kurzform wie bei der Übersicht
    return forced;
  }
  function osOf() {
    if (/Tizen/i.test(UA)) return 'tizen';
    if (/Web0S|WebOS|NetCast/i.test(UA)) return 'webos';
    if (/Android/i.test(UA)) return tvLike() ? 'androidtv' : 'android';
    if (/iPhone|iPod/i.test(UA)) return 'ios';
    if (/iPad/i.test(UA) || (/Macintosh/i.test(UA) && (nav.maxTouchPoints || 0) > 1)) return 'ipados';
    if (/CrOS/i.test(UA)) return 'chromeos';
    if (/Windows/i.test(UA)) return 'windows';
    if (/Mac OS X|Macintosh/i.test(UA)) return 'macos';
    if (/Linux/i.test(UA)) return 'linux';
    return 'other';
  }
  function pads() { try { var a = nav.getGamepads ? nav.getGamepads() : []; var n = 0; for (var i = 0; i < a.length; i++) if (a[i]) n++; return n; } catch (e) { return 0; } }

  function detect() {
    var touch = (nav.maxTouchPoints || 0) > 0 || 'ontouchstart' in root;
    var coarse = mq('(pointer:coarse)'), fine = mq('(pointer:fine)'), hover = mq('(hover:hover)');
    var sw = (root.screen && root.screen.width) || root.innerWidth || 0, sh = (root.screen && root.screen.height) || root.innerHeight || 0;
    var iw = root.innerWidth || sw, ih = root.innerHeight || sh;
    var shortSide = Math.min(sw || iw, sh || ih), os = osOf();
    var type = override();
    var how = type ? 'override' : 'auto', noTv = param('tv') === '0';   // ?tv=0 schaltet die TV-Erkennung ab
    if (!type) {
      if (!noTv && tvLike()) type = 'tv';
      else if (touch && (coarse || !fine)) type = shortSide && shortSide < 600 ? 'phone' : 'tablet';
      else if (!noTv && !touch && !hover && !fine && Math.max(sw, iw) >= 1200) type = 'tv';   // Browser ohne Maus/Touch am großen Bildschirm
      else type = 'desktop';
    }
    var wv = /; wv\)|\bwv\b/i.test(UA) || (/(iPhone|iPod|iPad)/i.test(UA) && !/Safari/i.test(UA));
    var standalone = !!nav.standalone || mq('(display-mode: standalone)');
    var gp = pads();
    var input = [];
    if (touch) input.push('touch');
    if (type === 'tv') input.push('remote'); else if (fine || hover) input.push('mouse');
    if (type === 'desktop') input.push('keyboard');
    if (gp) input.push('gamepad');
    var join = (param('join') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    // Vorschlag für Mehrspieler: großer Bildschirm = Gastgeber, Handy = Controller, sonst beides
    var role = type === 'tv' ? 'host' : type === 'phone' ? 'controller' : 'both';
    return {
      type: type, how: how, role: role, os: os, input: input,
      touch: touch, coarse: coarse, hover: hover, gamepad: gp > 0,
      width: iw, height: ih, screen: { width: sw, height: sh }, dpr: root.devicePixelRatio || 1,
      orientation: iw >= ih ? 'landscape' : 'portrait',
      app: wv || standalone, webview: wv, standalone: standalone,
      fullscreen: !!(doc && (doc.fullscreenEnabled || doc.webkitFullscreenEnabled)),
      join: join, joined: !!join
    };
  }

  function apply(d) {
    var el = doc && doc.documentElement; if (!el) return;
    var keep = []; for (var i = 0; i < el.classList.length; i++) if (!/^eg-(tv|phone|tablet|desktop|portrait|landscape|gamepad|app)$/.test(el.classList[i])) keep.push(el.classList[i]);   // nur eigene Klassen ersetzen (eg-pad gehört gamepad.js)
    keep.push('eg-' + d.type, 'eg-' + d.orientation); if (d.gamepad) keep.push('eg-gamepad'); if (d.app) keep.push('eg-app');
    el.className = keep.join(' '); el.setAttribute('data-eg-device', d.type);
  }
  function refresh() {
    var d = detect(), key = JSON.stringify(d);
    if (key === last) return;
    last = key; cur = d; apply(d);
    for (var i = 0; i < listeners.length; i++) { try { listeners[i](d); } catch (e) { if (root.console) console.error(e); } }
  }

  // Öffentliche Adresse für TV-Links: Ein TV (oder ein anderes Handy) kann keine Adressen einer App oder von localhost öffnen.
  var PUBLIC_DEFAULT = 'https://ricorewioriginal-collab.github.io/easygames/';
  // Basisadresse der Spiele für Links, die auf anderen Geräten geöffnet werden (Mehrspieler-Regel, siehe CLAUDE.md):
  // 1) window.EASYGAMES_PUBLIC_BASE (oder EasyGamesConfig.publicBase), 2) sonst immer die easygames-Homepage –
  // nie die lokale App-Adresse oder ein Spiegel, damit Einladungen auf jeder Plattform gleich funktionieren.
  function publicBase() {
    var cfg = root.EASYGAMES_PUBLIC_BASE || (root.EasyGamesConfig && root.EasyGamesConfig.publicBase);
    return cfg ? (/\/$/.test(cfg) ? cfg : cfg + '/') : PUBLIC_DEFAULT;
  }
  // Der richtige Link für TV-Gaming: direkte Spielseite (+ Parameter wie ?tv, falls das Spiel einen kennt)
  function tvUrl(path, tvParam) {
    var u = new URL(path, publicBase()).href;
    return tvParam ? u + '?' + (typeof tvParam === 'string' ? tvParam.replace(/^\?/, '') : 'tv') : u;
  }

  var W = root;
  // Eingebettet mit ?eg_share=<Adresse> (z. B. https://www.ricorewi-radio.de/#games/<id>): Teilen-Links für DIESES Spiel zeigen auf die
  // einbindende Seite. Gilt nur im iframe und nur, wenn die Adresse zur einbindenden Seite passt; Einladungs- und TV-Links (mit ?… oder #…)
  // bleiben auf der easygames-Homepage. Gleicher Baustein in device.js und cloud/fire-peer.js.
  if (!W.EasyGamesEmbedShare) W.EasyGamesEmbedShare = (function () {
    var dir = function (p) { var m = /\/([^\/]+)\/(?:index\.html)?$/.exec(p || ''); return m ? m[1] : ''; };
    var own = dir(W.location && W.location.pathname), K = 'eg-embed-share:' + own, v = null, m = null;
    try {
      m = /[?&]eg_share=([^&#]*)/.exec(W.location.search);
      v = m ? decodeURIComponent(m[1]) : W.sessionStorage.getItem(K);
      if (v) {
        var u = new URL(v), ref = W.document.referrer ? new URL(W.document.referrer).origin : '';
        v = W.parent !== W && /^https?:$/.test(u.protocol) && (!ref || ref === u.origin || ref === W.location.origin || (u.origin === W.location.origin && /\/share\/[\w-]+\.html$/.test(u.pathname))) ? u.href : null;
      }
    } catch (e) { v = null; }
    if (v && m) try { W.sessionStorage.setItem(K, v); } catch (e) { }
    function link(u) {
      if (!v || !own) return u;
      try { var x = new URL(u, W.location.href), q = new URLSearchParams(x.search); q.delete('eg_build'); q.delete('eg_share'); return dir(x.pathname) === own && !q.toString() && !x.hash ? v : u; } catch (e) { return u; }
    }
    return { url: function () { return v; }, link: link };
  })();
  // Teilen-Link für ein Spiel: öffentliche Adresse, eingebettet die Adresse der einbindenden Seite (siehe oben)
  function gameLink(path) { var u = new URL(path, publicBase()).href; return W.EasyGamesEmbedShare ? W.EasyGamesEmbedShare.link(u) : u; }

  var API = root.EasyGamesDevice = {
    version: 1,
    get: function () { if (!cur) refresh(); return cur; },
    is: function (t) { return API.get().type === t; },
    on: function (cb) { listeners.push(cb); return function () { var i = listeners.indexOf(cb); if (i >= 0) listeners.splice(i, 1); }; },
    set: function (t) { forced = TYPES.indexOf(t) >= 0 ? t : null; last = ''; refresh(); },
    joinCode: function () { return API.get().join; },
    publicBase: publicBase,
    tvUrl: tvUrl,
    gameLink: gameLink
  };
  refresh();
  if (root.addEventListener) {
    root.addEventListener('resize', refresh); root.addEventListener('orientationchange', refresh);
    root.addEventListener('gamepadconnected', refresh); root.addEventListener('gamepaddisconnected', refresh);
  }

  // ---------- TV-Modus ----------
  if (!doc || !root.addEventListener || cur.type !== 'tv') return;
  var me = doc.currentScript;

  // 1) Weniger Grafiklast: TV-Chips sind deutlich schwächer als Handys, zeichnen aber Full HD oder 4K.
  function fake(o, k, get) { try { Object.defineProperty(o, k, { configurable: true, get: get }); } catch (e) { } }
  var dprD = Object.getOwnPropertyDescriptor(root, 'devicePixelRatio'), dpr0 = root.devicePixelRatio || 1;
  // Spiele zeichnen höchstens rund 1280 Pixel breit (HD); der Fernseher rechnet hoch
  fake(root, 'devicePixelRatio', function () {
    var d = dpr0; try { if (dprD && dprD.get) d = dprD.get.call(root) || 1; } catch (e) { }
    return Math.min(d, Math.max(0.5, 1280 / Math.max(640, root.innerWidth || 1280)));
  });
  // Automatische Qualitätsstufen der Spiele wählen damit „niedrig“ (von Hand gewählte Stufen gelten weiter)
  fake(nav, 'hardwareConcurrency', function () { return 2; });
  fake(nav, 'deviceMemory', function () { return 2; });
  if (!/Tizen|Web0S|SmartTV/i.test(UA)) fake(nav, 'userAgent', function () { return UA + ' SmartTV'; });
  // Kantenglättung kostet am TV am meisten und ist aus Sofa-Entfernung kaum zu sehen
  var CP = root.HTMLCanvasElement && root.HTMLCanvasElement.prototype, gc = CP && CP.getContext;
  if (gc) CP.getContext = function (t, o) {
    if (/webgl/.test(t)) { var n = {}, k; for (k in o || {}) n[k] = o[k]; n.antialias = false; return gc.call(this, t, n); }
    return gc.apply(this, arguments);
  };
  try {
    var st = doc.createElement('style');
    st.textContent = 'html.eg-tv *,html.eg-tv *::before,html.eg-tv *::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';
    (doc.head || doc.documentElement).appendChild(st);
  } catch (e) { }

  // 2) Fernbedienung = Controller (gamepad.js): Pfeile = Steuerkreuz bzw. Stick, OK = A, Zurück = B, Farbtasten rot/grün/gelb/blau = X/Y/LB/RB,
  //    Play/Menü = Start, Programm +/- = RB/LB. So geht am TV alles, was das Spiel mit dem Controller kann – auch Menüs, Fenster und Textfelder.
  var DIR = { ArrowUp: 12, ArrowDown: 13, ArrowLeft: 14, ArrowRight: 15, Up: 12, Down: 13, Left: 14, Right: 15 };
  var KEY = { Enter: 0, Select: 0, Accept: 0, GoBack: 1, BrowserBack: 1, XF86Back: 1, Escape: 1, ColorF0Red: 2, ColorF1Green: 3, ColorF2Yellow: 4, ColorF3Blue: 5,
    MediaPlayPause: 9, MediaPlay: 9, MediaPause: 9, ContextMenu: 9, ChannelUp: 5, ChannelDown: 4, MediaRewind: 6, MediaFastForward: 7 };
  var CODE = { 38: 12, 40: 13, 37: 14, 39: 15, 13: 0, 10009: 1, 461: 1, 4: 1, 27: 1, 403: 2, 404: 3, 405: 4, 406: 5, 10252: 9, 415: 9, 19: 9, 427: 5, 428: 4, 412: 6, 417: 7 };
  function btnOf(e) {
    if (e.key in DIR) return DIR[e.key];
    if (e.key in KEY) return KEY[e.key];
    return (!e.key || e.key === 'Unidentified') && e.keyCode in CODE || e.keyCode > 400 && e.keyCode in CODE ? CODE[e.keyCode] : -1;
  }
  var down = {}, woke = false;
  function ready() { var P = root.EasyGamesPad; return !!(P && P.remote && !P.options.plain && root.EasyGamesPadNormal && P.enabled()); }
  function set(h, v) { if (h.axis >= 0) root.EasyGamesPadNormal.axis(h.axis, v ? h.sign : 0); else root.EasyGamesPadNormal.press(h.i, v ? 1 : 0); }
  function frames(n, cb) { if (!n) cb(); else root.requestAnimationFrame(function () { frames(n - 1, cb); }); }
  function press(i) {
    var h = down[i]; if (h && !h.up) return;   // Tastenwiederholung: gamepad.js bzw. das Spiel wiederholen selbst
    if (h) { h.next = true; return; }          // sehr schnell getippt: nach dem Loslassen noch einmal
    h = down[i] = { i: i, axis: -1, up: false, min: false, next: false };
    var first = root.EasyGamesPad.remote();    // meldet den Controller beim ersten Druck an
    if (i > 11 && root.EasyGamesPad.remoteStick()) { h.axis = i < 14 ? 1 : 0; h.sign = i % 2 ? 1 : -1; }
    frames(first ? 3 : 0, function () { set(h, 1); frames(3, function () { h.min = true; if (h.up) letGo(h); }); });   // mindestens drei Bilder lang, sonst übersieht das Spiel kurze Drücke
  }
  function letGo(h) { set(h, 0); frames(2, function () { var again = h.next; delete down[h.i]; if (again) { press(h.i); release(h.i); } }); }
  function release(i) { var h = down[i]; if (!h || h.up) return; h.up = true; if (h.min) letGo(h); }
  function eat(e) { e.preventDefault(); e.stopImmediatePropagation(); }

  // Zurück: Android-Browser melden keine Taste, sondern gehen im Verlauf zurück. Ein eigener Verlaufseintrag macht daraus „B“;
  // noch einmal Zurück (ohne andere Taste dazwischen) verlässt das Spiel.
  var dirOf = function (u) { return String(u || '').split(/[?#]/)[0].replace(/[^\/]*$/, ''); };
  var inGame = !!(me && me.src && dirOf(me.src) !== dirOf(root.location.href)), armed = false, armedAt = '', backs = [], tip = null, tipT = 0;
  function arm() { if (!inGame || armed) return; try { root.history.pushState({ egTv: 1 }, ''); armed = true; armedAt = root.location.href; } catch (e) { } }
  function toast(t) {
    if (!tip) { tip = doc.createElement('div'); tip.style.cssText = 'position:fixed;left:50%;top:5vh;transform:translateX(-50%);z-index:2147483647;pointer-events:none;padding:10px 18px;border-radius:12px;background:rgba(8,10,20,.92);color:#fff;font:600 18px/1.4 system-ui,sans-serif'; doc.body.appendChild(tip); }
    tip.textContent = t; tip.style.display = 'block'; clearTimeout(tipT); tipT = root.setTimeout(function () { tip.style.display = 'none'; }, 2500);
  }
  function leave() {
    if (root.parent !== root) { try { root.parent.postMessage({ type: 'easygames:close' }, '*'); } catch (e) { } }
    else root.location.href = dirOf(me.src);
  }
  root.addEventListener('popstate', function (e) {
    if (e.state && e.state.egTv) { armed = true; return; }
    if (!armed) return;
    armed = false; if (root.location.href !== armedAt) return;   // Spiel blättert selbst (z. B. über #…)
    e.stopImmediatePropagation();
    if (ready()) { press(1); release(1); toast('Noch einmal Zurück: Spiel verlassen'); }
  }, true);

  root.addEventListener('keydown', function (e) {
    if (!e.isTrusted || e.ctrlKey || e.altKey || e.metaKey) return;
    var i = btnOf(e); if (i < 0 || !ready()) return;
    if (i === 1 && !inGame) return;   // Konto-, Ranglisten- und Hilfeseiten: normales Zurück
    eat(e); if (e.repeat) return;
    if (!woke) { woke = true; try { root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Unidentified', bubbles: true })); } catch (x) { } }   // Spiele schalten ihren Ton bei der ersten Taste frei
    if (i === 1) {
      root.__egBack = true;   // Übersicht schließt das Spiel nicht schon beim ersten Zurück
      var t = Date.now(); backs = backs.filter(function (x) { return t - x < 1600; }); backs.push(t);
      if (backs.length > 2) { backs = []; leave(); return; }
      if (backs.length === 2) toast('Noch einmal Zurück: Spiel verlassen');
    } else arm();
    press(i);
  }, true);
  root.addEventListener('keyup', function (e) {
    var i = e.isTrusted ? btnOf(e) : -1; if (i < 0 || !down[i]) return;
    eat(e); release(i);
  }, true);
  root.addEventListener('blur', function () { for (var i in down) release(+i); });
})(typeof window !== 'undefined' ? window : this);
