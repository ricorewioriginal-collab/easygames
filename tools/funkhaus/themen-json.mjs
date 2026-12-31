// themen.js als JSON für Blender: node themen-json.mjs <ausgabe.json>
import fs from 'fs'; const s = fs.readFileSync(new URL('../../FunkhausReality/themen.js', import.meta.url), 'utf8'), t = await import('data:text/javascript;base64,' + Buffer.from(s).toString('base64')); fs.writeFileSync(process.argv[2], JSON.stringify(t));
