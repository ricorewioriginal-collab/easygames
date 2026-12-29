// Kleiner Ersatz für den Firebase-Emulator: nur was cloud/fire-peer.js braucht (anonyme Anmeldung, Lesen, Schreiben, Löschen, Abfrage im
// Speicher). Prüft die Besitz-Regeln der Raumkennungen, ersetzt aber nicht den Regel-Test tools/test-fire-peer.js.
import { createServer } from 'node:http';
export async function startEmu() {
  const docs = new Map();
  let n = 0;
  const srv = createServer((q, r) => {
    let b = '';
    q.on('data', (d) => (b += d));
    q.on('end', () => {
      const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
      const out = (c, j) => (r.writeHead(c, h), r.end(JSON.stringify(j ?? {})));
      if (q.method === 'OPTIONS') return out(200);
      const u = decodeURIComponent(q.url);
      if (u.includes('accounts:signUp')) return out(200, { idToken: `u${++n}`, refreshToken: `u${n}`, localId: `u${n}`, expiresIn: '3600' });
      if (u.includes('/v1/token')) { const t = new URLSearchParams(b).get('refresh_token'); return out(200, { id_token: t, refresh_token: t, user_id: t, expires_in: '3600' }); }
      const me = (q.headers.authorization ?? '').slice(7);
      const path = u.split('/documents')[1] ?? '';
      if (path === ':commit') {
        const w = JSON.parse(b).writes[0];
        const name = w.update.name.split('/documents/')[1];
        const cur = docs.get(name);
        if (w.currentDocument?.exists === false && cur) return out(409, { error: { status: 'ALREADY_EXISTS' } });
        if (w.currentDocument?.exists === true && !cur) return out(404, { error: { status: 'NOT_FOUND' } });
        if (/^p2p\/[^/]+$/.test(name) && cur && cur.h.stringValue !== me && Date.now() - Date.parse(cur.t.timestampValue) < 9e5) return out(403, { error: { status: 'PERMISSION_DENIED' } });
        docs.set(name, { ...(w.updateMask ? cur : {}), ...w.update.fields, t: { timestampValue: new Date().toISOString() } });
        return out(200);
      }
      if (path.endsWith(':runQuery')) {
        const s = JSON.parse(b).structuredQuery;
        const pre = `${path.slice(1, -9)}/${s.from[0].collectionId}/`;
        return out(200, [...docs].filter(([k, f]) => k.startsWith(pre) && f.a?.stringValue === '').map(([k, fields]) => ({ document: { name: k, fields } })));
      }
      const k = path.slice(1);
      if (q.method === 'DELETE') return docs.delete(k), out(200);
      return docs.has(k) ? out(200, { name: k, fields: docs.get(k) }) : out(404, { error: { status: 'NOT_FOUND' } });
    });
  }).listen(0, '127.0.0.1');
  await new Promise((r) => srv.once('listening', r));
  const url = `http://127.0.0.1:${srv.address().port}`;
  return { auth: url, fs: url, docs, close: () => srv.close() };
}
