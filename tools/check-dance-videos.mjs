#!/usr/bin/env node
// Prüft die Tanzvideo-Tipps von Groove Arena (groove-arena/js/dances.js, VIDEOS): Gibt es das Video noch, und darf es eingebettet werden?
//   node tools/check-dance-videos.mjs        (braucht Zugriff auf www.youtube.com; Exit-Code 1 bei Ausfällen)
import { createRequire } from 'module';
import { execFile } from 'child_process';
const D = createRequire(import.meta.url)('../groove-arena/js/dances.js'), jobs = Object.entries(D.VIDEOS).flatMap(([d, l]) => l.map(([id, n]) => ({ d, id, n }))); let bad = 0;
const get = u => new Promise(r => execFile('curl', ['-sS', '-m', '20', '-w', '\n%{http_code}', u], (e, out) => { const i = String(out).lastIndexOf('\n'); r({ code: +String(out).slice(i + 1) || 0, body: String(out).slice(0, i) }); }));
await Promise.all(Array.from({ length: 8 }, async () => { for (let j; (j = jobs.shift());) { const r = await get('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + j.id)); let t = ''; try { const o = JSON.parse(r.body); t = o.title + ' | ' + o.author_name; } catch (e) { } if (r.code !== 200) bad++; console.log([r.code === 200 ? 'ok' : 'FEHLT ' + r.code, j.d, j.id, j.n, t].join('\t')); } }));
process.exit(bad ? 1 : 0);
