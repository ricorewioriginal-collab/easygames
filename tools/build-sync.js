#!/usr/bin/env node
// Erzeugt die Sync-Dateien für die easygames-App: sync/manifest.json (Dateiliste mit Prüfsummen) und sync/catalog.json (Spielekatalog).
// Die App lädt nur Dateien, deren Prüfsumme sich geändert hat – ohne neues APK.
//
//   node tools/build-sync.js                  schreibt sync/manifest.json + sync/catalog.json (nur bei Änderungen)
//   node tools/build-sync.js --check          Exit 1, wenn die Dateien nicht aktuell sind (für CI)
//   node tools/build-sync.js --stage <ordner> kopiert alle Inhalte + sync/manifest.json dorthin (Start-Inhalt für das APK)
//   node tools/build-sync.js --stats          zeigt Größen je Spiel
//   node tools/build-sync.js --strict         unbekannte Bibliotheken von CDNs gelten als Fehler
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2), has = f => args.includes(f), val = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };

const LINKS = { radio: 'https://www.ricorewi-radio.de', githubPage: 'https://ricorewioriginal-collab.github.io/easygames/' };
const SHELL = ['index.html', 'einbinden.html', 'games.js', 'modes.js', 'guides.js', 'device.js', 'gamekit.js', 'easygames.js'];
const SHELL_OPTIONAL = ['categories.js', 'tiktok-live.js', 'guidebook.js', 'anleitung.html', 'stream.html', 'ranglisten.html', 'erfolge.html', 'konto.html', 'chat.html', 'heute.html', 'radio-erfolge.html', 'radio-profil.html', 'konto-loeschen.html', 'impressum.html', 'datenschutz.html', 'profil.html', 'bug.html', 'cloud/anmacha-board.js', 'cloud/anmacha-account.js', 'cloud/anmacha-ach.js', 'cloud/radio-erfolge.js', 'cloud/radio-profil.js', 'cloud/anmacha-gameach.js', 'cloud/anmacha-chatfilter.js', 'cloud/anmacha-chat.js', 'cloud/anmacha-engage.js', 'cloud/anmacha-bug.js', 'logo.png', 'logo.jpg', 'logo.jpeg', 'logo.svg', 'logo.webp', 'favicon.ico', 'manifest.webmanifest', 'branding/easygames-wordmark.svg', 'branding/easygames-icon-192.png', 'branding/easygames-icon-512.png', 'branding/easygames-icon-512-maskable.png', 'branding/easygames-apple-touch-icon.png', 'cloud/anmacha-cloud.js', 'cloud/fire-peer.js', 'show-voice.js', 'gamepad.js', 'egstat.js', 'telegram.js'];
// Nicht ins Offline-Paket: Quellcode, Doku, Tests, Build-Hilfen
const SKIP_DIRS = new Set(['node_modules', '.git', '.github', '.vscode', 'docs', 'doc', 'test', 'tests', '__tests__', 'tools', 'coverage', 'source', 'push-server', 'promo', 'share', 'windows', 'anmacha-podcast-tycoon-src']);   // windows/: Quellen der Windows-App (kein Spielinhalt)
const SKIP_FILE = /(^|\/)(README[^/]*|[^/]*\.md|package(-lock)?\.json|tsconfig[^/]*\.json|eslint\.config\.[^/]*|\.[^/]*|THIRD_PARTY[^/]*|LICENSE[^/]*)$|\.(map|ts|tsx|sh|py|psd|blend|log)$/i;
const ONLINE_ONLY = /^(stream\.laut\.fm|api\.laut\.fm|i\.ytimg\.com|www\.youtube\.com|www\.youtube-nocookie\.com|www\.googleapis\.com|firestore\.googleapis\.com|0\.peerjs\.com|www\.ricorewi-radio\.de|ricorewioriginal-collab\.github\.io|www\.w3\.org|github\.com|localhost|127\.0\.0\.1)$/;
const CDN_HOSTS = /^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|ajax\.googleapis\.com|code\.jquery\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|stackpath\.bootstrapcdn\.com)$/;

const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
function loadJs(file, expr) {
  const w = {}; w.window = w;
  vm.runInNewContext(fs.readFileSync(path.join(root, file), 'utf8') + `\n;this.__R = ${expr};`, w);
  return w.__R;
}
const GAMES = loadJs('games.js', 'typeof GAMES !== "undefined" ? GAMES : window.EASYGAMES_GAMES');
const MODES = loadJs('modes.js', 'window.EASYGAMES_MODES') || {};
const GUIDES = loadJs('guides.js', 'window.EASYGAMES_GUIDES') || {};
const isUrl = p => /^[a-z]+:\/\//i.test(p);

// Von Git ignorierte Dateien (z. B. lokal gebaute riftzone/client/public/heightmap.bin) liegen nicht auf GitHub – stünden sie in der
// Dateiliste, meldeten die Apps „HTTP 404“. Ordner mit Schrägstrich am Ende (git --directory), Dateien ohne.
const IGNORED = (() => {
  try {
    const out = execFileSync('git', ['ls-files', '--others', '--ignored', '--exclude-standard', '--directory'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    return out.split('\n').filter(Boolean);
  } catch (e) { return []; }   // kein Git (z. B. entpacktes Archiv): alles wie bisher
})();
const IGN_FILES = new Set(IGNORED.filter(p => !p.endsWith('/'))), IGN_DIRS = IGNORED.filter(p => p.endsWith('/'));
const ignored = r => IGN_FILES.has(r) || IGN_DIRS.some(d => (r + '/').startsWith(d));

function walk(dir, rel, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? rel + '/' + e.name : e.name;
    // archiv/ direkt im Spielordner: Online-Archiv (Klavierlicht lädt es von der Homepage); tiefere Kopien (Show Me Your Voice) lädt das Spiel lokal
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name) && !(e.name === 'archiv' && r.split('/').length === 2) && !ignored(r)) walk(path.join(dir, e.name), r, out); }
    else if (e.isFile() && !SKIP_FILE.test(r) && !ignored(r)) out.push(r);
  }
}

const warns = [], errors = [];
const files = new Map(), owner = new Map();   // Pfad → { s, h }, Pfad → Spiel-ID
const add = (p, who) => {
  if (files.has(p)) return;
  const b = fs.readFileSync(path.join(root, p));
  files.set(p, { p, s: b.length, h: sha256(b) }); owner.set(p, who);
};
SHELL.forEach(f => { if (!fs.existsSync(path.join(root, f))) errors.push('Pflichtdatei fehlt: ' + f); else add(f, '_shell'); });
// Gemeinsame easygames-Figuren (figuren/figuren.js + Modelle), von mehreren Spielen genutzt
if (fs.existsSync(path.join(root, 'figuren'))) fs.readdirSync(path.join(root, 'figuren')).sort().forEach(f => { if (/\.(js|glb)$/.test(f)) add('figuren/' + f, '_shell'); });
SHELL_OPTIONAL.forEach(f => { if (fs.existsSync(path.join(root, f))) add(f, '_shell'); });
// Spielanleitungen (Handbuch, Ratgeber, Lösungsbuch) – werden erst beim Öffnen geladen
if (fs.existsSync(path.join(root, 'guides'))) fs.readdirSync(path.join(root, 'guides')).sort().forEach(f => { if (/\.json$/.test(f)) add('guides/' + f, '_shell'); });
// Vorschaubilder der Spieleliste (tools/make-thumbs.py)
if (fs.existsSync(path.join(root, 'shots/tiktok'))) fs.readdirSync(path.join(root, 'shots/tiktok')).sort().forEach(f => { if (/\.webp$/.test(f)) add('shots/tiktok/' + f, '_shell'); });   // Bilder der Ansicht „TikTok LIVE“
if (fs.existsSync(path.join(root, 'thumbs'))) fs.readdirSync(path.join(root, 'thumbs')).sort().forEach(f => { if (/\.(webp|js)$/.test(f)) add('thumbs/' + f, '_shell'); });

// Spiele
const sizes = {}, counts = {};
for (const g of GAMES) {
  if (!g.path || isUrl(g.path)) { warns.push(`${g.id}: externes Spiel (${g.path}) – wird nicht offline gespeichert`); continue; }
  const dir = g.path.replace(/\/$/, ''), list = [];
  if (!fs.existsSync(path.join(root, dir))) { errors.push(`${g.id}: Ordner ${dir} fehlt`); continue; }
  walk(path.join(root, dir), dir, list);
  list.sort().forEach(p => add(p, g.id));
  if (g.img && !isUrl(g.img)) add(g.img, g.id);
}
for (const [p, who] of owner) { if (who === '_shell') continue; sizes[who] = (sizes[who] || 0) + files.get(p).s; counts[who] = (counts[who] || 0) + 1; }

// Externe Bibliotheken → vendor/
const vendorMap = JSON.parse(fs.readFileSync(path.join(root, 'vendor', 'map.json'), 'utf8'));
const vendorFiles = new Set(Object.values(vendorMap));
vendorFiles.add('vendor/fonts/fredoka.css');
vendorFiles.add('vendor/licenses/jsqr-MIT.txt');
for (const f of vendorFiles) { if (!fs.existsSync(path.join(root, f))) errors.push(`vendor: ${f} fehlt (node tools/fetch-vendor.js)`); else add(f, '_vendor'); }
// Google-Fonts-Stylesheets (Fredoka) → lokales CSS
const TEXT = /\.(html?|js|mjs|css|json)$/i, URL_RE = /https?:\/\/[A-Za-z0-9._-]+(?::\d+)?(?:\/[^\s"'`)<>\\]*)?/g;
const seen = new Map(), LOCAL_VENDOR_RE = /(?:\.\.\/)+vendor\/[A-Za-z0-9._\/-]+\.(?:js|css|woff2|json)/g;
for (const [p, who] of owner) {
  if (who === '_vendor' || !TEXT.test(p) || files.get(p).s > 3 * 1024 * 1024) continue;
  const text = fs.readFileSync(path.join(root, p), 'utf8');
  // Lokal eingebundene Bibliotheken (../vendor/…) müssen in der App mitkommen, sonst startet das Spiel dort nicht
  for (const ref of text.match(LOCAL_VENDOR_RE) || []) {
    const f = path.posix.normalize(path.posix.join(path.posix.dirname(p), ref));
    if (f.startsWith('vendor/') && !vendorFiles.has(f)) errors.push(`${p}: ${f} wird eingebunden, fehlt aber in vendor/map.json (App lädt die Datei sonst nicht)`);
  }
  for (const m of text.match(URL_RE) || []) {
    const url = m.replace(/[.,;]+$/, ''), host = new URL(url).hostname;
    if (!CDN_HOSTS.test(host) || new URL(url).pathname.length <= 1 && !new URL(url).search) continue;   // reine Host-Angaben (preconnect) sind keine Ressourcen
    if (!seen.has(url)) seen.set(url, new Set()); seen.get(url).add(p);
  }
}
for (const [url, where] of seen) {
  if (vendorMap[url]) continue;
  if (/^https:\/\/fonts\.googleapis\.com\/css2?\?/.test(url)) {
    if (/family=Fredoka(?:[:&]|$)/.test(url) && !/family=(?!Fredoka)/.test(url.replace(/^[^?]*\?/, ''))) { vendorMap[url] = 'vendor/fonts/fredoka.css'; continue; }
    warns.push(`Schrift nicht lokal verfügbar: ${url} (in ${[...where][0]}) – Spiel nutzt Ersatzschrift`); continue;
  }
  if (/^https:\/\/fonts\.gstatic\.com/.test(url) || url === 'https://fonts.googleapis.com' || /^https:\/\/fonts\.googleapis\.com\/?$/.test(url)) continue;   // preconnect o. ä.
  const msg = `Bibliothek nicht für Offline vorhanden: ${url} (in ${[...where].slice(0, 2).join(', ')}) → in vendor/map.json eintragen`;
  (has('--strict') ? errors : warns).push(msg);
}
const sortedVendor = Object.fromEntries(Object.entries(vendorMap).sort(([a], [b]) => a.localeCompare(b)));

// Cloud-Skript je Spiel (data-game/data-prefix): die zentrale Ranglisten-Seite ordnet Spiele damit ihren Ranglisten zu – neue Spiele erscheinen automatisch
function cloudOf(g) {
  if (isUrl(g.path)) return null;
  const dir = path.join(root, g.path.replace(/\/+$/, ''));
  for (const rel of ['index.html', 'app/index.html', 'client/index.html']) {
    const f = path.join(dir, rel);
    if (!fs.existsSync(f)) continue;
    const tag = /<script[^>]*anmacha-cloud\.js[^>]*>/.exec(fs.readFileSync(f, 'utf8'));
    if (!tag) continue;
    const game = /data-game="([^"]+)"/.exec(tag[0]), prefix = /data-prefix="([^"]*)"/.exec(tag[0]);
    if (game) return { game: game[1], prefix: prefix ? prefix[1] : '' };
  }
  return null;
}

// Trailer je Spiel: promo/<id>-trailer-16x9.mp4 (+ -9x16.mp4, gleichnamige .jpg als Vorschaubild) – liegt die Datei dort, zeigen
// Startseite, Spiele-Hub (ricorewi.de, ricorewi-radio.de) und Apps den Trailer automatisch. promo/ bleibt außerhalb der App-Dateiliste (Stream von der Homepage).
// Weitere Trailer desselben Spiels: promo/<id>-trailer2-16x9.mp4, -trailer3-… – alle bleiben erhalten (Katalog-Feld trailers, trailer = erster).
function trailerOf(id, n) {
  const tag = n > 1 ? 'trailer' + n : 'trailer';
  const f = k => fs.existsSync(path.join(root, 'promo', `${id}-${tag}-${k}`)) ? `promo/${id}-${tag}-${k}` : null;
  const v16 = f('16x9.mp4'), v9 = f('9x16.mp4');
  if (!v16 && !v9) return null;
  return { v16: v16 || v9, v9: v9 || v16, p16: f('16x9.jpg'), p9: f('9x16.jpg') };
}
function trailersOf(id) { const out = []; for (let n = 1; n < 10; n++) { const t = trailerOf(id, n); if (!t) break; out.push(t); } return out.length > 1 ? out : undefined; }

// Katalog (Spiele mit Anleitung, Modi, Größe)
const catalog = {
  schema: 1, links: LINKS,
  games: GAMES.map(g => {
    const m = Object.assign({}, MODES[g.id], g.modes), mp = !!(m.pad || m.online || m.multi);
    return {
      id: g.id, title: g.title, desc: g.desc, icon: g.icon || null, img: g.img || null, bg: g.bg || null, glow: g.glow || null, path: g.path,
      modes: m, multiplayer: mp, guide: GUIDES[g.id] || null,
      size: sizes[g.id] || 0, files: counts[g.id] || 0, offline: !isUrl(g.path), cloud: cloudOf(g), trailer: trailerOf(g.id), trailers: trailersOf(g.id)
    };
  })
};
const catalogText = JSON.stringify(catalog, null, 1) + '\n';
fs.mkdirSync(path.join(root, 'sync'), { recursive: true });
const catalogPath = 'sync/catalog.json';
files.set(catalogPath, { p: catalogPath, s: Buffer.byteLength(catalogText), h: sha256(Buffer.from(catalogText)) }); owner.set(catalogPath, '_shell');

const list = [...files.values()].sort((a, b) => a.p < b.p ? -1 : 1);
const version = sha256(Buffer.from(list.map(f => f.p + '\0' + f.h).join('\n') + '\n' + JSON.stringify(sortedVendor))).slice(0, 12);
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
let generated = null;
try { generated = execFileSync('git', ['log', '-1', '--format=%cI'], { cwd: root, encoding: 'utf8' }).trim(); } catch (e) {}
const manifest = { schema: 1, version, generated: generated || new Date().toISOString(), commit: null, pinned: false, entry: 'index.html', catalog: catalogPath, files: list, vendor: sortedVendor };

const manPath = path.join(root, 'sync', 'manifest.json');
// Kleine Versionsdatei: die Startseite prüft damit regelmäßig auf neue Spiele, ohne das ganze Manifest zu laden
const verPath = path.join(root, 'sync', 'version.json'), verText = JSON.stringify({ version }) + '\n';
let oldVersion = null, oldPinned = false; try { const o = JSON.parse(fs.readFileSync(manPath, 'utf8')); oldVersion = o.version; oldPinned = o.pinned === true; } catch (e) {}
const total = list.reduce((a, f) => a + f.s, 0);

if (has('--stats')) {
  Object.entries(sizes).sort((a, b) => b[1] - a[1]).forEach(([id, s]) => console.log(String(Math.round(s / 1024)).padStart(8) + ' KB  ' + id + ' (' + counts[id] + ' Dateien)'));
}
warns.forEach(w => console.log('Warnung: ' + w));
errors.forEach(e => console.error('FEHLER:  ' + e));

if (has('--check')) {
  if (errors.length) process.exit(1);
  if (!fs.existsSync(path.join(root, catalogPath)) || fs.readFileSync(path.join(root, catalogPath), 'utf8') !== catalogText) {
    console.error('sync/catalog.json ist veraltet. Bitte "node tools/build-sync.js" ausführen.'); process.exit(1);
  }
  if (!fs.existsSync(verPath) || fs.readFileSync(verPath, 'utf8') !== verText) { console.error('sync/version.json ist veraltet. Bitte "node tools/build-sync.js" ausführen.'); process.exit(1); }
  if (oldVersion !== version) { console.error(`sync/manifest.json ist veraltet (${oldVersion} ≠ ${version}). Bitte "node tools/build-sync.js" ausführen.`); process.exit(1); }
  console.log('sync/manifest.json ist aktuell (' + version + ')'); process.exit(0);
}
if (errors.length) process.exit(1);
fs.writeFileSync(path.join(root, catalogPath), catalogText);
// Die App lädt alle Dateien von `commit`. Er darf nur drinstehen, wenn dort JEDE Datei der Liste genau so liegt (auch der gerade
// geschriebene Katalog) – sonst „Prüfsumme stimmt nicht“ bei jedem Update. Sonst null: Die App lädt dann von main.
// `pinned` = Commit geprüft; ältere Manifeste ohne dieses Feld werden einmal neu geschrieben.
try {
  const open = [git('diff', '--name-only', '--relative', '-z', 'HEAD'), git('ls-files', '--others', '-z')].join('\0').split('\0');
  if (!open.some(p => files.has(p))) { manifest.commit = git('rev-parse', 'HEAD').trim(); manifest.pinned = true; }
} catch (e) {}
if (oldVersion !== version || (manifest.pinned && !oldPinned)) fs.writeFileSync(manPath, JSON.stringify(manifest, null, 1) + '\n');
if (!fs.existsSync(verPath) || fs.readFileSync(verPath, 'utf8') !== verText) fs.writeFileSync(verPath, verText);   // sonst unverändert lassen (kein Commit-Rauschen)
console.log(`${list.length} Dateien, ${(total / 1048576).toFixed(1)} MB, Version ${version}${oldVersion === version ? ' (unverändert)' : ' (neu)'}`);

const stage = val('--stage');
if (stage) {
  const out = path.resolve(root, stage); fs.rmSync(out, { recursive: true, force: true });
  // Androids Asset-Packer überspringt Namen mit "_"/".". Hash-Namen erhalten
  // auch Vite-Hilfsmodule unverändert und packen gleiche Inhalte nur einmal.
  fs.mkdirSync(path.join(out, 'content'), { recursive: true });
  for (const f of list) { const d = path.join(out, 'content', f.h); if (!fs.existsSync(d)) fs.copyFileSync(path.join(root, f.p), d); }
  fs.mkdirSync(path.join(out, 'sync'), { recursive: true });
  fs.copyFileSync(manPath, path.join(out, 'sync', 'manifest.json'));
  console.log('Start-Inhalt nach ' + stage + ' kopiert');
}
