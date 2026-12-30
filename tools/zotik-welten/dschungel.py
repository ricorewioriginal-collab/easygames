"""Bausatz für den Dschungel von Seeonee: überwachsene Tempelstadt aus Ockerstein, Bambus, Feuerschalen, rote Blüten, Goldschatz.
   python3 tools/zotik-welten/dschungel.py [ziel.glb]   Materialien: siehe weltkit.js, Tabelle dschungel."""
from formen import *
def shikhara(t, x, y, z, r, h, n=9, m='ocker'):
    """Gewölbter Tempelturm in Lagen mit Schirmkrone"""
    for k in range(n):
        u = k / n; q = r * (1 - u ** 2.1 * .72); w = r * (1 - ((k + 1) / n) ** 2.1 * .72); d = h / n; t.dreh([(q * 1.1, d * k), (q * 1.12, d * (k + .4)), (q * .94, d * (k + .5)), (w * .98, d * (k + 1))], m if k % 2 else 'ocker2', 12, T3(x, y, z), False)
        for a in range(4): t.kasten(0, -q * 1.06, z + d * k, q * .5, q * .3, d * .8, 'ocker2' if k % 2 else m, .03, T3(x, y, 0) @ RZ(a * pi / 2))
    t.dreh([(r * .3, h), (r * .46, h + .12 * r), (r * .46, h + .28 * r), (r * .2, h + .4 * r), (r * .16, h + .5 * r), (r * .05, h + .95 * r), (.001, h + 1.05 * r)], 'gold', 12, T3(x, y, z), False)
def tatze(t, M, r, m='rot'): t.dreh([(r * .5, 0), (.001, .03)], m, 10, M @ T3(0, 0, 0)); [t.dreh([(r * .2, 0), (.001, .03)], m, 8, M @ T3(cos(a) * r * .82, sin(a) * r * .82, 0)) for a in (.55, 1.25, 1.9, 2.6)]

# ---------- Tempelruine der Kalten Höhlen (Grundfläche 12 x 12, Stufen je 2 m) ----------
t = Teil('tempel')
for k in range(4):
    w = 12 - 3 * k; t.kasten(0, 0, k * 2 - (.6 if not k else 0), w, w, 2 + (.6 if not k else 0) - .3, 'ocker', .1); t.kasten(0, 0, k * 2 + 1.7, w + .3, w + .3, .3, 'moosstein', .08)
    for a in range(4):
        N = RZ(a * pi / 2); [t.kasten(x, -w / 2 - .04, k * 2 + .35, w * .1, .2, 1.0, 'ocker2', .03, N) for x in [(i - 1.5) * w * .24 for i in range(4)] if a or abs(x) > 1.2]
for i in range(16): t.kasten(0, -6.3 + i * .29, i * .5 - .5, 2.0, .9, .52, 'ocker2', .03)
for s in (-1, 1): [t.kasten(s * 1.25, -5.9 + 1.5 * i, 2 * i - .3, .45, 1.7, 2.6, 'ocker', .08) for i in range(3)]; t.kugel(s * 1.25, -6.3, 2.5, .34, .34, .34, 'gold', 9, 6)
shikhara(t, 0, 0, 8, 1.35, 5.6)
for x, y, h in ((-4.6, -4.6, 3.0), (4.6, -4.6, 2.2), (-4.6, 4.6, 3.2), (4.6, 4.6, 3.2)): shikhara(t, x, y, 2, .8, h, 6)
for k, (x, y, z) in enumerate(((5.9, -3, 2), (6.0, 2, 2), (-6.0, 1, 2), (-5.9, -2.4, 2), (3, -5.9, 2), (-3.2, -5.9, 2), (4.4, -2, 4), (-4.5, 1.6, 4), (2.9, 1, 6), (-2.9, -1, 6))): d = Vector((x, y, 0)).normalized(); ranke(t, bogen((x - d.x * .6, y - d.y * .6, z + .1), (x + d.x * .3, y + d.y * .3, z + .1), (x + d.x * .2, y + d.y * .2, z - .8), (x + d.x * .25 + rr.uniform(-.4, .4), y + d.y * .25, z - 1.8), 6), .05, 'ranke', 9, 'blatt', .45); k % 2 or bluete(t, T3(x + d.x * .2, y + d.y * .2, z - .4) @ RZ(rr.random()) @ RX, .3, 'rot', 6, 'gold')
laub(t, -3.6, -3.4, 4.4, 1.3, 1.1, .7, 'laub', 34, .5, True, 'laub2'); laub(t, 4.3, 3.6, 4.4, 1.4, 1.3, .8, 'laub', 34, .5, True, 'laub2'); t.fertig(.55, 2.5)

# ---------- Säule, verfallen, mit Blattkapitell und Ranken (Höhe 5) ----------
t = Teil('saeule'); t.kasten(0, 0, -.4, 2.0, 2.0, .8, 'moosstein', .08); t.dreh([(.85, .4), (.85, .6), (.68, .8), (.7, 2.4), (.8, 2.5), (.8, 2.75), (.68, 2.85), (.64, 4.2), (.9, 4.55), (.95, 4.8)], 'ocker', 10, None, False); t.kasten(0, 0, 4.7, 1.9, 1.9, .32, 'ocker2', .06)
[t.kasten(0, -.72, 1.2 + .0 * k, .3, .16, .9, 'ocker2', .02, RZ(k * pi / 3)) for k in range(6)]; ranke(t, [(cos(a) * (.86 + .02 * i), sin(a) * (.86 + .02 * i), .2 + i * .42) for i in range(12) for a in [i * .7]], .05, 'ranke', 16, 'blatt', .4); laub(t, .2, 0, 5.15, .95, .9, .42, 'laub', 44, .3, True, 'laub2'); bluete(t, T3(-.5, -.75, 4.9) @ KX(.9), .32, 'rot', 6, 'gold'); t.fertig(.6, 1)

# ---------- Tor: zwei Elefantenpfeiler tragen einen Steinbalken, Luftwurzeln und rote Blüten (Durchgang 6 m) ----------
t = Teil('tor')
for s in (-1, 1):
    t.kasten(s * 4, 0, -.4, 2.3, 2.3, .9, 'moosstein', .1); t.kasten(s * 4, 0, .5, 1.7, 1.7, 5.2, 'ocker', .12); t.kasten(s * 4, 0, 5.6, 2.2, 2.2, .4, 'ocker2', .08); [t.kasten(s * 4, 0, z, 1.86, 1.86, .18, 'ocker2', .04) for z in (1.3, 4.9)]
    t.kugel(s * 4, -1.0, 3.6, .72, .55, .78, 'ocker2', 12, 8); t.rohr(bogen((s * 4, -1.35, 3.4), (s * 4, -2.0, 2.6), (s * 4, -1.5, 1.6), (s * 4, -2.1, 1.5), 9), [.27, .25, .23, .21, .19, .17, .15, .13, .11, .1], 'ocker2', 8)
    for q in (-1, 1): t.add([(s * 4 + q * .55, -1.0, 4.2), (s * 4 + q * 1.35, -.95, 4.1), (s * 4 + q * 1.45, -.95, 3.3), (s * 4 + q * 1.0, -1.0, 2.8), (s * 4 + q * .6, -1.05, 3.2), (s * 4 + q * .95, -1.2, 3.6)], [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 0, 5)], 'ocker', False); t.rohr(bogen((s * 4 + q * .32, -1.3, 3.1), (s * 4 + q * .42, -1.7, 2.7), (s * 4 + q * .4, -2.1, 2.7), (s * 4 + q * .36, -2.3, 3.0), 6), [.1, .09, .08, .06, .04, .02, .01], 'gold', 6); t.kugel(s * 4 + q * .32, -1.44, 3.85, .07, .05, .07, 'dunkel', 6, 4)
    t.kasten(s * 4, -1.42, 4.05, .5, .1, .42, 'gold', .03); [dornast(t, bogen((s * 4 + cos(a) * .9, sin(a) * .9, 6.4), (s * 4 + cos(a) * 1.2, sin(a) * 1.2, 4), (s * 4 + cos(a) * .95, sin(a) * .95, 2), (s * 4 + cos(a) * 1.7, sin(a) * 1.7, -.2), 8), .16, .1, 6, 0, I4, 'rinde') for a in (.4, 1.6, 2.7, 3.4 if s < 0 else -.3)]
    laub(t, s * 4.2, .2, 7.7, 1.9, 1.5, .9, 'laub', 110, .4, True, 'laub2')
t.kasten(0, 0, 6.0, 11.4, 1.8, .9, 'ocker', .12); t.kasten(0, 0, 6.9, 10.4, 1.5, .35, 'moosstein', .08); [t.kasten(x, -.92, 6.15, .7, .14, .6, 'ocker2', .03) for x in (-2.6, -1.6, 1.6, 2.6)]; t.dreh([(.001, .22), (.5, .2), (.72, .06), (.8, 0)], 'gold', 16, T3(0, -.9, 6.45) @ RX, False); tatze(t, T3(0, -1.13, 6.36) @ RX, .42); shikhara(t, 0, 0, 7.2, .75, 2.0, 5)
for x, l in ((-2.7, 1.5), (-2.1, .9), (-1.3, 1.9), (1.1, 1.1), (1.9, 2.0), (2.6, 1.2)): ranke(t, bogen((x, -.7, 7.2), (x, -1.1, 7.0), (x, -1.0, 6.2), (x + .1, -.9, 6.0 - l), 6), .04, 'ranke', 8, 'blatt', .38); bluete(t, T3(x + .1, -.95, 6.0 - l) @ KX(2.6), .3, 'rot', 6, 'gold')
t.fertig(.65, 1.5)

# ---------- Portal: Steinring mit Schlangenrelief, Wasserfläche ----------
t = Teil('portal'); t.dreh([(1.35, -.15), (1.3, .15), (1.0, .22)], 'moosstein', 12, None, False); steinbogen(t, .95, 1.3, .2, 1.65, 'ocker', 16, 0, 2 * pi, .02, None, 'ocker2'); t.add([(cos(a) * .96, 0, 1.65 + sin(a) * .96) for a, _, _ in kreis(24)], [tuple(range(24))], 'teich', False)
t.rohr([(cos(a) * (1.33 + .05 * sin(a * 6)), -.22 - .04 * cos(a * 6), 1.65 + sin(a) * (1.33 + .05 * sin(a * 6))) for a in [-1.2 + k * .2 for k in range(27)]], [.03 + .05 * min(1, k / 6) for k in range(27)], 'gold', 6); t.kugel(cos(4.1) * 1.36, -.36, 1.65 + sin(4.1) * 1.36, .12, .16, .1, 'gold', 8, 5); [bluete(t, T3(x, -.3, z) @ RX, .24, 'rot', 6, 'gold') for x, z in ((-1.05, .5), (-1.3, 1.1), (1.0, 2.7))]; laub(t, .9, .05, 2.75, .5, .3, .3, 'laub', 18, .3, True, 'laub2'); t.fertig(.75, .8)

# ---------- Erzählertafel: Stein mit Goldtatze, auf Wurzeln ----------
t = Teil('tafel'); N = T3(0, 0, .0) @ KX(-.12); flaeche(t, [(-.62, 0), (-.7, .9), (-.5, 1.5), (.1, 1.7), (.6, 1.4), (.7, .7), (.6, 0)], .3, 'ocker', N); flaeche(t, [(-.48, .35), (-.52, .9), (-.38, 1.32), (.08, 1.48), (.46, 1.26), (.52, .7), (.46, .35)], .36, 'ocker2', N); tatze(t, N @ T3(0, -.19, 1.0) @ RX, .24, 'gold'); [t.kasten(0, -.19, z, .6 - .1 * k, .03, .04, 'dunkel', .002, N) for k, z in enumerate((.68, .57, .46))]
[dornast(t, bogen(PO(a, .3, .4), PO(a, .6, .3), PO(a, .8, .1), PO(a, 1.0, -.15), 4), .09, .04, 5, 0, I4, 'rinde') for a in (.3, 2.8, 4.2, 5.2)]; [wedel(t, T3(s * .6, .1, 0) @ RZ(a), .9, .2, 'laub2', 4) for s, a in ((-1, 2.6), (-1, 3.8), (1, .4), (1, -.8))]; t.fertig(.7, .6)

# ---------- Laterne: Bambusdreibein mit hängender Feuerschale (Lampe x .7, z 2.05) ----------
t = Teil('laterne'); BA = lambda p, q, r: (t.rohr([p, q], r, 'bambus', 7), [t.rohr([tuple(Vector(p).lerp(Vector(q), u - .008)), tuple(Vector(p).lerp(Vector(q), u + .008))], r * 1.22, 'bambus2', 7) for u in (.18, .38, .58, .78)])
BA((-.5, .35, -.1), (.12, 0, 3.0), .06); BA((-.5, -.35, -.1), (.1, 0, 3.0), .06); BA((.1, 0, -.1), (-.05, 0, 3.15), .07); BA((-.4, 0, 2.7), (.95, 0, 3.0), .05); t.rohr([(-.02, -.1, 2.8), (.1, .1, 2.86), (-.06, .08, 2.8), (.1, -.1, 2.88)], .035, 'seil', 5)
[t.rohr([(.72, 0, 2.95), (.72 + x * .26, y * .26, 2.02)], .014, 'seil', 4) for _, x, y in kreis(3)]; t.dreh([(.001, 1.72), (.2, 1.76), (.33, 2.0), (.35, 2.06), (.28, 2.04)], 'ton', 12, T3(.72, 0, 0)); [t.dreh([(.001, 1.98), (r, 2.1), (r * .6, 2.1 + h * .5), (.001, 2.1 + h)], 'lampe', 7, T3(.72 + x, y, 0)) for x, y, r, h in ((0, 0, .17, .5), (.1, .05, .1, .3), (-.1, -.04, .1, .34))]; wedel(t, T3(-.05, 0, 3.1) @ RZ(2.5), .7, .16, 'laub2', 4); t.fertig(.85, 1)

# ---------- Banyan: Stamm aus Wurzelsträngen, Luftwurzeln bei Radius 4,2, breite Krone ----------
t = Teil('banyan')
for k in range(9): a = k * .7; dornast(t, [PO(a + i * .16, .95 - .05 * i + (.9 if not i else 0), i * .95 - (.3 if not i else 0)) for i in range(7)], .5, .3, 7, 0, I4, 'rinde')
for k in range(8):
    a = k * .8; e = (cos(a) * 4.2, sin(a) * 4.2); dornast(t, bogen((0, 0, 4.8), (e[0] * .3, e[1] * .3, 6.6), (e[0] * .7, e[1] * .7, 6.4), (e[0] * 1.15, e[1] * 1.15, 6.9), 7), .34, .1, 6, 0, I4, 'rinde'); dornast(t, bogen((e[0], e[1], 6.7), (e[0] * 1.03, e[1], 4.6), (e[0] * .98, e[1] * 1.02, 2.4), (e[0], e[1], -.2), 6), .1, .14, 5, 0, I4, 'rinde')
    laub(t, e[0] * 1.15, e[1] * 1.15, 7.7, 2.3, 2.3, 1.05, 'laub', 70, .6, True, 'laub2'); ranke(t, bogen((e[0] * 1.3, e[1] * 1.3, 7), (e[0] * 1.33, e[1] * 1.3, 6), (e[0] * 1.3, e[1] * 1.33, 5), (e[0] * 1.32, e[1] * 1.32, 4 + k % 3 * .5), 5), .035, 'ranke', 5, 'blatt', .36)
laub(t, 0, 0, 8.7, 3.4, 3.4, 1.5, 'laub', 110, .7, True, 'laub2'); t.fertig(.6, 2)

# ---------- Lehmhütte mit Strohdach (Radius 2,2) ----------
t = Teil('huette'); t.dreh([(2.5, -.3), (2.45, .18), (2.2, .22)], 'stampf', 16, None, False); t.dreh([(2.2, .1), (2.16, 1.2), (2.05, 2.2)], 'lehm', 16); [t.dreh([(2.215, z), (2.24, z + .08), (2.2, z + .16)], 'rot', 16, None, False) for z in (.55, 1.75)]
for a, x, y in kreis(12, 2.2, .26): t.dreh([(.11, .95), (.001, 1.0)], 'weiss', 4, T3(x * .995, y * .995, 1.15) @ RZ(a) @ KY(pi / 2) @ T3(0, 0, -.95), False)
for k, (r0, r1, z0, z1) in enumerate(((3.0, 1.95, 1.75, 2.75), (2.15, 1.1, 2.65, 3.5), (1.3, .06, 3.4, 4.35))):
    n = 26; v = []; [v.extend([(cos(a) * (r0 + (.12 if i % 2 else 0)), sin(a) * (r0 + (.12 if i % 2 else 0)), z0 - (.14 if i % 2 else 0)), (cos(a) * r1, sin(a) * r1, z1)]) for i, (a, _, _) in enumerate(kreis(n))]; t.add(v, [(2 * i, 2 * ((i + 1) % n), 2 * ((i + 1) % n) + 1, 2 * i + 1) for i in range(n)], 'stroh', False)
t.dreh([(.16, 4.2), (.2, 4.4), (.06, 4.75), (.001, 4.8)], 'ton', 8); t.kasten(0, -2.12, .1, 1.15, .22, 1.75, 'holz', .04); t.kasten(0, -2.2, .1, .85, .16, 1.55, 'dunkel', .02); t.add([(-.42, -2.34, 1.62), (.02, -2.36, 1.62), (-.1, -2.38, .9), (-.42, -2.34, .2)], [(0, 1, 2, 3)], 'stoff', False)
[t.dreh([(.001, 0), (.2, .02), (.3, .25), (.2, .46), (.13, .52), (.17, .6)], m, 9, T3(x, y, .1)) for x, y, m in ((1.3, -2.45, 'ton'), (1.75, -2.15, 'rot'), (-1.6, -2.3, 'ton'))]; t.fertig(.7, 1)

# ---------- Weiße Kobra (Höhe 4) mit Goldschatz ----------
t = Teil('kobra'); t.kasten(0, 0, -.2, 2.6, 2.6, .6, 'ocker2', .08); t.rohr([(cos(a) * r, sin(a) * r, z) for k in range(26) for a, r, z in [(k * .5, 1.0 - k * .018, .6 + k * .03)]] + bogen((.5, .2, 1.4), (.1, .5, 2.0), (0, .3, 2.6), (0, .05, 3.3), 6), [.12 + .16 * min(1, k / 8) for k in range(26)] + [.27, .25, .24, .23, .22, .22, .2], 'elfenbein', 9)
flaeche(t, [(-.2, 2.3), (-.72, 2.9), (-.82, 3.4), (-.5, 3.95), (0, 4.1), (.5, 3.95), (.82, 3.4), (.72, 2.9), (.2, 2.3)], .2, 'elfenbein', T3(0, .02, 0)); flaeche(t, [(-.14, 2.4), (-.4, 3.0), (-.45, 3.4), (0, 3.75), (.45, 3.4), (.4, 3.0), (.14, 2.4)], .1, 'gold', T3(0, -.1, 0)); t.kugel(0, -.32, 3.85, .26, .42, .2, 'elfenbein', 10, 6); [t.kugel(s * .17, -.55, 3.92, .055, .05, .06, 'rubin', 6, 4) for s in (-1, 1)]; krone(t, T3(0, -.2, 4.02), .24); t.fertig(.7, 1)
t = Teil('schatz'); t.kugel(0, 0, -.1, 1.25, 1.1, .72, 'gold', 14, 6)
for k in range(46): a = k * 2.4; r = 1.45 * ((k + .5) / 46) ** .5; t.dreh([(.12, 0), (.12, .035), (.001, .04)], 'gold', 7, T3(cos(a) * r, sin(a) * r * .9, max(.02, .66 * (1 - (r / 1.3) ** 2))) @ KX(rr.uniform(-.7, .7)) @ KY(rr.uniform(-.7, .7)))
[t.kristall(x, y, z, .11, .26, m, 5, q) for x, y, z, m, q in ((.5, -.6, .4, 'rubin', .5), (-.6, -.4, .4, 'teich', -.4), (.1, -.8, .3, 'smaragd', .9), (-.2, .5, .5, 'rubin', .2))]; t.dreh([(.001, 0), (.14, .03), (.05, .16), (.06, .3), (.24, .46), (.28, .72), (.22, .7)], 'gold', 10, T3(-.5, .1, .5) @ KY(-.4)); krone(t, T3(.45, .1, .5) @ KX(.4), .24); t.fertig(.75, .5)

# ---------- Wabe, Zerbrich-Krug, Sprung-Seerose ----------
t = Teil('wabe'); [t.dreh([(.001, -.7 + .0), (.3, -.62), (.5, -.2), (.46, .3), (.2, .62), (.001, .66)], 'honig', 9, T3(0, 0, 0), False)]; [t.dreh([(.1, 0), (.06, -.05), (.001, -.05)], 'dunkel', 6, T3(cos(a) * .47, sin(a) * .47, z) @ RZ(a) @ KY(pi / 2), False) for q, z in enumerate((-.3, 0, .28)) for a in [(k + q * .5) * .9 for k in range(7)]]; t.rohr([(.1, -.3, -.55), (.12, -.34, -1.0)], [.05, .015], 'honig', 5); t.fertig(.8, .5)
t = Teil('zerbrich'); t.dreh([(.001, 0), (.26, .02), (.42, .3), (.36, .58), (.2, .7), (.27, .82), (.22, .8)], 'ton', 14); t.dreh([(.41, .27), (.43, .32), (.41, .38)], 'rot', 14); t.dreh([(.37, .54), (.36, .6)], 'weiss', 14); [t.kugel(cos(a) * .1, sin(a) * .1, .84, .11, .1, .11, m, 7, 5) for a, m in ((0, 'mango'), (2.1, 'rot'), (4.2, 'mango'))]; blatt(t, T3(0, 0, .92) @ KY(-.4), .3); t.fertig(.75, .4)
t = Teil('sprung'); t.add([(0, 0, .1)] + [(cos(a) * r, sin(a) * r, z) for r, z in ((1.2, .06), (1.42, .22)) for a in [.12 + k * 6.04 / 26 for k in range(27)]], [(0, 1 + k, 2 + k) for k in range(26)] + [(1 + k, 28 + k, 29 + k, 2 + k) for k in range(26)], 'laub2', True); [t.rohr([(0, 0, .11), (cos(a) * 1.2, sin(a) * 1.2, .08)], [.03, .012], 'ranke', 4) for a in [.12 + k * .67 for k in range(10)]]; bluete(t, T3(0, 0, .1), .85, 'lotos', 8, 'gold', .55, 3); t.fertig(.9, .3)

# ---------- Bambusgruppe; Turm der Kalten Höhlen (Radius 5,4, Eingang vorn bei y -6) ----------
t = Teil('bambus')
for k in range(5):
    a = k * 1.35; r = .16 + .1 * k; h = 4.0 + .5 * ((k * 3) % 4); x, y = cos(a) * r, sin(a) * r; dx, dy = cos(a) * (.25 + .1 * k), sin(a) * (.25 + .1 * k); f = lambda u: (x + dx * u * u * 1.6, y + dy * u * u * 1.6, h * u - .15); t.rohr([f(u / 4) for u in range(5)], [.075, .07, .06, .045, .02], 'bambus', 5)
    for u in (.16, .32, .48, .64): q = f(u); t.rohr([q, (q[0], q[1], q[2] + .05)], .085 - .03 * u, 'bambus2', 5)
    for j in range(7): u = .45 + .08 * j; q = f(u); b = a + j * 2.4; blatt(t, T3(*q) @ RZ(b) @ KY(.35 + .1 * (j % 3)), .8, 'laub2' if j % 2 else 'blatt')
t.fertig(.7, 1.5)
t = Teil('turm'); t.dreh([(5.6, -.8), (5.5, .5), (5.0, .8)], 'moosstein', 12, None, False)
for k, (r, z, h) in enumerate(((4.8, .6, 5.6), (3.9, 6.6, 4.2), (3.0, 11.2, 3.2))):
    t.dreh([(r, z), (r * .96, z + h), (r * 1.14, z + h + .35), (r * 1.16, z + h + .7), (r * .9, z + h + .75)], 'ocker', 12, None, False); [t.dreh([(r * 1.0, z + q), (r * 1.05, z + q + .08), (r * 1.05, z + q + .3), (r, z + q + .38)], 'ocker2', 12, None, False) for q in (.5, h - .7)]
    for i, (a, x, y) in enumerate(kreis(12, r * .97, pi / 12)):
        N = RZ(a + pi / 2) @ T3(0, -r * .955, 0)
        if k == 0 and cos(a + pi / 2) > .9: continue
        if i % 2: t.kasten(0, -.02, z + 1.2, r * .26, .2, h * .42, 'dunkel', .01, N); t.kasten(0, -.08, z + 1.05, r * .36, .4, .18, 'ocker2', .03, N); t.kasten(0, -.08, z + 1.2 + h * .42, r * .36, .36, .22, 'ocker2', .03, N)
        else: t.kasten(0, -.02, z + .9, r * .12, .3, h * .66, 'moosstein', .04, N)
    if k < 2: [shikhara(t, x, y, z + h + .7, .5, 1.7, 4) for a, x, y in kreis(6, r * .98, pi / 6)]
shikhara(t, 0, 0, 14.9, 2.4, 6.2, 8)
for s in (-1, 1): t.kasten(s * 1.75, -5.5, -.6, .9, 1.7, 4.4, 'ocker2', .08); t.kugel(s * 1.75, -6.4, 3.0, .36, .3, .4, 'gold', 9, 6)
t.kasten(0, -5.5, 3.5, 4.8, 1.8, .7, 'ocker', .08); t.kasten(0, -5.4, 4.2, 3.4, 1.3, .5, 'moosstein', .06); tatze(t, T3(0, -6.42, 3.72) @ RX, .34, 'gold'); laub(t, .6, -5.4, 4.9, 1.7, .8, .5, 'laub', 50, .34, True, 'laub2')
for k in range(9): a = .5 + k * .62; dornast(t, bogen(PO(a - pi / 2, 4.9, 6.4), PO(a - pi / 2 + .1, 5.3, 4.5), PO(a - pi / 2 - .1, 5.0, 2), PO(a - pi / 2, 6.1, -.4), 7), .2, .12, 5, 0, I4, 'rinde')
for k, (a, r, z) in enumerate(((.6, 4.4, 7), (2.4, 4.4, 7), (3.7, 4.5, 6.9), (1.5, 3.5, 11.7), (4.6, 3.5, 11.6), (5.6, 4.4, 7))): p = PO(a - pi / 2, r, z); laub(t, *p, 1.2, 1.2, .5, 'laub', 44, .34, True, 'laub2'); ranke(t, bogen(p, PO(a - pi / 2, r + .8, z), PO(a - pi / 2, r + .7, z - 1.5), PO(a - pi / 2 + .05, r + .65, z - 3.2), 6), .05, 'ranke', 10, 'blatt', .42)
t.fertig(.6, 3)

# ---------- Horizont: Tafelberge mit Wasserfällen, davor die große Tempelstadt (Breite 360 m) ----------
t = Teil('landmark')
for k, (x, w, h, y) in enumerate(((-160, 34, 62, 24), (-112, 26, 88, 34), (-66, 20, 60, 20), (62, 22, 70, 24), (108, 32, 98, 36), (158, 30, 66, 22))):
    n = 11; v = []; R = ((1.25, -8), (1.02, h * .35), (.9, h * .8), (.84, h)); [v.append((x + cos(a) * w * q * (1 + .1 * sin(i * 2.7 + k)), y + sin(a) * w * .5 * q, z)) for q, z in R for i, (a, _, _) in enumerate(kreis(n))]; t.add(v, [(r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i) for r in range(3) for i in range(n)], 'ferne', False); t.dreh([(w * .9, h - 2), (w * .7, h + 4), (.01, h + 7)], 'fernlaub', 9, T3(x, y, 0) @ Matrix.Diagonal((1, .55, 1, 1)), False)
    if k in (1, 3, 4): t.kasten(x + w * .2, y - w * .52, 2, w * .16, 1, h - 2, 'fernfall', .01); t.kasten(x + w * .42, y - w * .47, 4, w * .07, 1, h * .8, 'fernfall', .01)
for x, r, h in ((0, 9, 52), (-17, 6, 34), (17, 6, 34), (-31, 4.6, 24), (31, 4.6, 24)):
    for q in range(7): u = q / 7; w0 = r * (1 - u ** 2 * .75); t.dreh([(w0 * 1.12, h * u), (w0 * 1.1, h * (u + .06)), (w0 * .92, h * (u + .07)), (r * (1 - ((q + 1) / 7) ** 2 * .75) * .95, h * (q + 1) / 7)], 'ferntempel' if q % 2 else 'ferntempel2', 8, T3(x, -10, 0), False)
    t.dreh([(r * .5, h), (r * .12, h + r * .6), (.01, h + r * 1.3)], 'ferngold', 8, T3(x, -10, 0), False); t.kasten(x, -10 - r * 1.08, 3, r * .5, 1, r * .9, 'fernlicht', .01)
t.kasten(0, -10, -8, 84, 14, 12, 'ferntempel2', .2)
for k in range(46):
    x = -182 + k * 8.1 + rr.uniform(-3, 3); h = rr.uniform(10, 20)
    if k % 3: t.kugel(x, -22 + 4 * (k % 2), h * .35, h * .62, 3, h * .55, 'fernlaub', 8, 5)
    else: t.rohr([(x, -24, -4), (x + 1, -24, h * 1.2)], [.7, .4], 'ferne', 4); [t.add([(x + 1, -24, h * 1.2), (x + 1 + cos(a) * 5, -24, h * 1.2 + sin(a) * 3.4 + 1), (x + 1 + cos(a) * 9, -24, h * 1.2 + sin(a) * 5 - 3)], [(0, 1, 2)], 'fernlaub') for a in (-.3, .5, 1.3, 1.9, 2.7, 3.5)]
t.fertig(1, 1)
schreiben(ziel('dschungel'))
