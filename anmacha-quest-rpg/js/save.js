/* Aetherion – Speichern (localStorage „anmachaQuest-…“, wird von cloud/anmacha-cloud.js mitgesichert) */
const PRE = 'anmachaQuest-aetherion-'; const rd = k => { try { return JSON.parse(localStorage.getItem(PRE + k) || 'null'); } catch (e) { return null; } }, wr = (k, v) => { try { localStorage.setItem(PRE + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
export const cfg = Object.assign({ music: 0.7, sfx: 0.8, stimme: 1, q: 'auto', text: 2, takt: 'normal', diff: 'normal', shake: 1, rumble: true, auto: false, tempo: 1, fps: false, folge: true, mini: true, kam: 'oben', kampfart: 'runde', glut: 'auto', himmel: true, film: true }, rd('cfg') || {}); export const saveCfg = () => wr('cfg', cfg);
export const SLOTS = [0, 1, 2, 3]; // 0 = automatisch
export const load = n => { const s = rd('slot' + n); return s && s.S && s.S.v === 1 ? s : null; }; export const store = (n, S, info) => wr('slot' + n, { t: Date.now(), info, S }); export const del = n => { try { localStorage.removeItem(PRE + 'slot' + n); } catch (e) { /* egal */ } };
export const any = () => SLOTS.map(load).filter(Boolean).sort((a, b) => b.t - a.t)[0] || null; export const meta = () => rd('meta') || {}; export const setMeta = m => wr('meta', { ...meta(), ...m });
// Spielstand der früheren Fassung vorhanden? → kleines Willkommensgeschenk
export const alt = () => { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('anmachaQuest') && !k.startsWith(PRE)) return true; } } catch (e) { /* egal */ } return false; };
