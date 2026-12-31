/* Aetherion – Rettung: Bleibt das Bild beim Ortswechsel dunkel, erscheint eine Meldung mit Ausweg und Fehlertext statt eines Hängers. */
const $ = s => document.querySelector(s), offen = s => $(s)?.classList.contains('an'), MARKE = 'aetherion_weiter';
let fehler = '', dunkel = 0, box = null;
const merke = e => { const m = e?.message || String(e || ''); if (!m || m === 'aus') return; const z = /([\w-]+\.js):(\d+):(\d+)/.exec(e?.stack || ''); fehler = m.slice(0, 160) + (z ? ` (${z[1]}:${z[2]}:${z[3]})` : ''); };
export function rettung(G) {
  addEventListener('error', e => merke(e.error || e.message)); addEventListener('unhandledrejection', e => { merke(e.reason); if (e.reason?.message !== 'aus' && offen('#fade')) dunkel = Math.max(dunkel, G.wartezeit - 2); });
  G.wartezeit = 14; const zu = () => { box?.remove(); box = null; };
  setInterval(() => {
    // Gewollt dunkel: Erzählung, Kapitelkarte, Tafel, Abspann, Menü oder App im Hintergrund
    if (!offen('#fade') || document.hidden || G.mode === 'titel' || ['#talk', '#tafel', '#kapitel', '#abspann', '#fund'].some(offen) || G.nav?.open) { dunkel = 0; return zu(); }
    if (++dunkel < G.wartezeit || box) return; const X = G.X, wo = [X?.id, G.mode, X?.kind].filter(Boolean).join(' · ');
    box = document.createElement('div'); box.id = 'rettung'; box.innerHTML = '<div><b>Das dauert länger als sonst.</b><p>Dein Spiel ist automatisch gespeichert. Tippe auf „Weiterspielen“, dann lädt es neu und du machst dort weiter.</p><button type="button">Weiterspielen</button><small></small></div>'; box.querySelector('small').textContent = `Für die Fehlersuche: ${wo}${fehler ? ' · ' + fehler : ''}`; const b = box.querySelector('button');
    b.onclick = () => { try { sessionStorage.setItem(MARKE, '1'); } catch (e) { /* egal */ } location.reload(); }; document.body.append(box); b.focus();
  }, 1000);
}
export const weiterNachRettung = () => { try { const w = sessionStorage.getItem(MARKE); sessionStorage.removeItem(MARKE); return !!w; } catch (e) { return false; } };
export const mitFrist = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
