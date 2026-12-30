// Fahrassistent: sagt immer genau den nächsten sinnvollen Schritt an (Abfertigung, Losfahren, Bremsen, Halten).
import type { Session } from '../modes/session';
import type { Target } from '../operations/lookahead';
import type { Action } from '../input/input';

export interface Guide { tone: 'go' | 'info' | 'warn' | 'stop'; icon: string; text: string; sub?: string; act?: [string, Action, string][] }
export const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
export function fmtDist(d: number) { return d >= 1000 ? `${(d / 1000).toFixed(1).replace('.', ',')} km` : d >= 100 ? `${Math.round(d / 10) * 10} m` : `${Math.max(0, Math.round(d))} m`; }

/** Bremsweg (m) von v auf vz mit etwas Vorlauf */
const need = (v: number, vz: number, a: number) => (v <= vz ? 0 : (v * v - vz * vz) / (2 * a) + v * 3);

export function guide(s: Session, simple: boolean, targets: Target[], stopD: number | null, lever: number): Guide | null {
  const w = s.world, t = s.player; if (!t || t.ai) return null;
  const c = t.ctl, plan = w.plans.get(t.id), v = Math.abs(t.v), still = v < 0.1, a = w.planDecel(t);
  const sig = targets.find((x) => x.kind === 'signal'), stopSig = sig?.sig?.aspect === 'stop';
  const doors = c.openL || c.openR || c.releaseL || c.releaseR || t.doorsOpen;
  if (c.emergency) return still ? { tone: 'warn', icon: 'emergency', text: 'Schnellbremsung lösen', act: [['Lösen', 'emergency', 'check']] } : { tone: 'stop', icon: 'emergency', text: 'Schnellbremsung läuft' };
  if (plan?.state === 'done' && plan.svc) return { tone: 'info', icon: 'star', text: 'Endstation erreicht' };
  if (still) {
    if (!simple) {
      if (t.traction === 'electric' && !c.panto) return { tone: 'info', icon: 'wrench', text: 'Zug aufrüsten: Stromabnehmer heben', act: [['Heben', 'panto', 'up']] };
      if (t.traction === 'electric' && !c.mainSwitch) return { tone: 'info', icon: 'wrench', text: 'Hauptschalter einschalten', act: [['Einschalten', 'mainSwitch', 'check']] };
      if (t.traction === 'diesel' && !c.engine) return { tone: 'info', icon: 'wrench', text: 'Motor starten', act: [['Starten', 'mainSwitch', 'check']] };
    }
    if (plan?.svc && plan.state === 'dwell') {
      const r = plan.dwellUntil - w.time;
      if (!simple && t.hasDoors && !doors && r > 8) return { tone: 'go', icon: 'doors', text: 'Türen freigeben', sub: `Abfahrt in ${mmss(r)}`, act: [['Freigeben', 'doorsToggle', 'doors']] };
      if (!simple && doors && r < 10) return { tone: 'go', icon: 'doorsClose', text: 'Türen schließen', sub: `Abfahrt in ${mmss(r)}`, act: [['Schließen', 'doorsClose', 'doorsClose']] };
      return { tone: 'info', icon: 'clock', text: `Fahrgäste steigen ein`, sub: `Abfahrt in ${mmss(r)}` };
    }
    if (doors && !(simple && lever > 0)) return { tone: 'go', icon: 'doorsClose', text: simple ? 'Abfahrauftrag! Hebel nach vorn' : 'Türen schließen', sub: simple ? 'Türen schließen automatisch' : 'Abfahrauftrag erteilt', act: simple ? [] : [['Schließen', 'doorsClose', 'doorsClose']] };
    if (doors) return { tone: 'info', icon: 'doorsClose', text: 'Türen schließen …' };
    if (stopSig && sig!.d < 700) return { tone: 'stop', icon: 'signal', text: 'Signal zeigt Halt', sub: 'warten, bis es auf Fahrt geht', act: sig!.ref && w.il.failedSignals.has(sig!.ref) ? [['Ersatzsignal anfordern', 'zs1', 'signal']] : [] };
    if (!simple && c.parking) return { tone: 'info', icon: 'wrench', text: 'Feststellbremse lösen', act: [['Lösen', 'parking', 'check']] };
    if (!simple && c.reverser === 0) return { tone: 'info', icon: 'rev', text: 'Richtungswender nach vorn', act: [['Vorwärts', 'reverser', 'up']] };
    if (lever <= 0.02) return { tone: 'go', icon: 'up', text: 'Freie Fahrt: Hebel nach vorn' };
    return null;
  }
  // Fahrt: das nächstliegende Bremsziel ansagen
  const lim = w.limitUnder(t);
  if (Math.abs(t.kmh) > lim + 4) return { tone: 'stop', icon: 'gauge', text: `Zu schnell! Erlaubt sind ${Math.round(lim)} km/h`, sub: 'Hebel zurückziehen' };
  if (stopSig && sig!.d < need(v, 0, a * 0.8) + 150) return { tone: 'stop', icon: 'signal', text: 'Halt zeigendes Signal: bremsen', sub: `noch ${fmtDist(sig!.d)}` };
  if (stopD !== null && plan?.svc) {
    const name = w.stations.get(plan.svc.stops[plan.stopIdx].st)?.name ?? '';
    const n = need(v, 0, a);
    if (stopD < n * 1.12 + 25) return { tone: 'warn', icon: 'down', text: `Bremsen für ${name}`, sub: stopD < -3 ? 'etwas zu weit' : `noch ${fmtDist(stopD)}` };
    if (stopD < n * 1.9 + 200) return { tone: 'info', icon: 'home', text: `Gleich Halt in ${name}`, sub: `in ${fmtDist(stopD)}` };
  }
  for (const x of targets) if (x.kind === 'limit' && x.v < v - 0.8 && x.d < need(v, x.v, a) * 1.25 + 60) return { tone: 'warn', icon: 'gauge', text: `Auf ${Math.round(x.v * 3.6)} km/h verringern`, sub: `in ${fmtDist(x.d)}` };
  if (c.reverser !== -1 && lever <= 0.02 && Math.abs(t.kmh) < Math.min(lim, 80) * 0.45 && (stopD === null || stopD > 900) && !stopSig) return { tone: 'go', icon: 'up', text: 'Beschleunigen: Hebel nach vorn' };
  return null;
}
