"""Bausatz für das Spiegelmeer (Welt 40): Silber, Violett, Spiegelglas, Kristallbäume, Doppelrahmen.
   python3 tools/zotik-welten/spiegelmeer.py [ziel.glb]   Materialien: weltkit.js, Tabelle spiegelmeer."""
from formen_tiefe import *
klein_ab(.3)
def rahmen(t, M, w, h, glas='spiegel'): ovalrahmen(t, M, w, h, .32, .35, 32, glas, 'silber', True)
# ---------- Spiegeltor: zwei Rahmen nebeneinander, in jedem eine Welt ----------
t = Teil('tor')
for s in (-1, 1): rahmen(t, T3(s * 4.6, 0, 5.2) @ KX(pi / 2) if False else T3(s * 4.6, 0, 5.2), 3.4, 4.6, 'spiegel' if s < 0 else 'spiegel2'); t.dreh([(1.5, 0), (1.3, .2), (.9, .5)], 'amethyst', 10, T3(s * 4.6, 0, 0), False)
t.fertig(.7, 11)
# ---------- Zwillingssaal: Säule mit Spiegelsäule darüber, Schwebestein ----------
t = Teil('saal'); saeule(t, I4, 5.2, .8, 'silberstein', 'schlicht', 'silber'); saeule(t, T3(0, 0, 12.4) @ KX(pi), 5.2, .8, 'amethyststein', 'schlicht', 'silber'); t.fertig(.7, 12)
t = Teil('laterne'); t.dreh([(.35, 0), (.28, .15), (.08, .3), (.07, 2.7)], 'silber', 8, None, False); t.kugel(0, 0, 2.95, .32, .32, .4, 'schein', 8, 6); t.fertig(.7, 3.3)
t = Teil('stuhl'); t.kasten(0, 0, 0, 1.4, 1.4, .6, 'amethyststein', .06); t.kasten(0, .6, .6, 1.4, .2, 2.4, 'amethyststein', .06); [t.rohr([(s * .6, .6, 3.0), (s * .6, .6, 3.5)], .05, 'silber', 4) for s in (-1, 1)]; t.kasten(.9, 0, .4, .1, 1.2, 1.5, 'schleier', .02); t.fertig(.7, 3.6)
# ---------- Riss: Spalt aus Licht zwischen Amethystblöcken ----------
t = Teil('riss'); t.kasten(0, 0, 0, .3, 2.4, 8, 'schein', .02)
for s in (-1, 1): felsbrocken(t, s * 1.4, 0, 1.5, 2.6, 'amethyststein', 12, 6, .3); [t.kristall(s * (.9 + .4 * k), (k - 1) * .6, 0, .3, 1.8 + k * .5, 'amethyst', 5, s * .2, k) for k in range(3)]
t.fertig(.7, 8)
# ---------- Insel: Fels oben und gespiegelt darüber ----------
t = Teil('insel'); felsbrocken(t, 0, 0, 6, 1.8, 'silberstein', 18, 7, .22); [kristallbuendel(t, 3, .35, 1.8, 'amethyst', 2) for _ in range(1)]
t.fertig(.7, 3)
# ---------- Streuteile: Glasbaum, Spiegelfächer, Perlenschale, Fels ----------
t = Teil('glasbaum')
for k in range(5): a = k * 2.4; t.kristall(cos(a) * .5, sin(a) * .5, 0, .28, 3.6 + .9 * (k % 3), 'glas' if k % 2 else 'amethyst', 6, .1 * (k % 3), a); 
for k in range(3): a = k * 2.1; t.kristall(cos(a) * .9, sin(a) * .9, 0, .16, 1.8, 'schein', 5, .5, a)
t.fertig(.7, 5)
t = Teil('spiegelfaecher')
for k in range(5): a = -.9 + k * .45; ovalrahmen(t, T3(sin(a) * .5, 0, 1.2) @ RZ(a), .45, .95, .09, .05, 12, 'spiegel', 'silber', False)
t.fertig(.7, 2.2)
t = Teil('perlenschale'); muschel(t, T3(0, 0, .15) @ KX(-.7), 1.0, 'silber', 1.2, 8, .3, 'amethyst', 4); perle(t, 0, -.3, .5, .22); t.fertig(.7, 1)
t = Teil('fels'); felsbrocken(t, 0, 0, 1.6, 1.9, 'silberstein', 14, 7, .3); kristallbuendel(t, 3, .22, 1.2, 'amethyst', .9); t.fertig(.7, 2.2)
t = Teil('fels2'); felsbrocken(t, 0, 0, 1.0, 1.2, 'silberstein', 12, 6, .3); t.fertig(.7, 1.4)
schreiben(ziel('spiegelmeer'))
