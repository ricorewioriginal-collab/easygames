// Gibt die Chronik (Hauptgeschichte) als JSON aus, für das Lösungsbuch: node tools/aeru/chronik.mjs
import { mkdtempSync, copyFileSync, writeFileSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, dirname } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const von = join(dirname(fileURLToPath(import.meta.url)), '../../aeru/js'), d = mkdtempSync(join(tmpdir(), 'chronik-'));
try { writeFileSync(join(d, 'package.json'), '{"type":"module"}'); for (const k of ['', 2, 3, 4]) { const f = `chronik${k || 1}.js`; copyFileSync(join(von, f), join(d, f)); }
  const { AKTE } = await import(pathToFileURL(join(d, 'chronik1.js'))), { ZWISCHEN } = await import(pathToFileURL(join(d, 'chronik4.js'))); for (const [r, n, A] of ZWISCHEN) AKTE[r].splice(n, 0, A);
  console.log(JSON.stringify(Object.fromEntries(Object.entries(AKTE).map(([r, L]) => [r, L.map(A => ({ t: A.t, kurz: A.kurz, s: A.s.map(s => ({ o: s.o, z: s.z, t: s.t || 'rede', n: s.n, zahl: s.zahl || (s.kn || s.sp || s.weg || s.termine || s.leute || s.von || []).length, antw: s.t === 'frage' ? s.fragen.map(f => f[1][f[2]]) : undefined, leute: s.t === 'kette' ? s.leute.map(l => l[2]) : undefined, termine: s.t === 'termin' ? s.termine.map(q => `${q[2]} (Sekunde ${q[1]})`) : undefined })) }))]))));
} finally { rmSync(d, { recursive: true }); }
