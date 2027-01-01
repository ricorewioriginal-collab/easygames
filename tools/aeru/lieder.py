"""AERU – eigene Musik (Orchester-Klänge: VSCO-2-CE, CC0). Leitmotiv „Aerus Thema“ (THEMA) in Titel, Sonnwiesen, Finale und Abspann.
   Aufruf: VSCO=/pfad/zu/vsco-2-ce python3 tools/aeru/lieder.py [name …] → aeru/assets/music/*.mp3 + laenge.json (Schleifenlängen)"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'aetherion'))
import orchester
orchester.OUT = os.path.join(HERE, '..', '..', 'aeru', 'assets', 'music')
from orchester import Song
from lieder import mel, chords, pad, bass, arp, stab, ost, drum, swell, tmp
OUT = orchester.OUT
# Leitmotiv: springt hoch, flattert, landet – wie Aeru
THEMA = dict(a="c5 .5 f5 .5 a5 1 g5 .5 f5 .5 g5 1  a5 .5 c6 .5 bb5 .5 a5 .5 g5 2  f5 .5 a5 .5 c6 1 d6 .5 c6 .5 a5 1  bb5 .5 a5 .5 g5 .5 e5 .5 f5 2",
             ac="F | C/E | Dm | Bb C | F | Am | Bb | C7 F",
             b="d6 1 c6 .5 a5 .5 bb5 1 g5 1  a5 1.5 f5 .5 c5 2  bb5 1 a5 .5 f5 .5 g5 1 e5 1  f5 3 c5 1", bc="Bb | F/A | Gm | F | Bb | F/A | Gm C | F")
BOUNCE = {'shk': [(0, .35), (.5, .2), (1, .3), (1.5, .2), (2, .35), (2.5, .2), (3, .3), (3.5, .25)], 'tri': [(0, .35)], 'bd': [(0, .45), (2, .35)], 'snare': [(1, .22), (3, .26)]}
def sonnwiesen():
    S = Song('sonnwiesen', 132, 32); A = chords(THEMA['ac'], 4); B = chords(THEMA['bc'], 4)
    for k, t in enumerate((0, 32, 64, 96)):
        H = A if k % 2 == 0 else B; m = THEMA['a'] if k % 2 == 0 else THEMA['b'] + "  " + THEMA['b']
        bass(S, t, H, 'cbp', .6, [(0, 0, .5), (1, 1, .5), (2, 0, .5), (3, 1, .5)]); stab(S, t, H, [(1, .8), (3, .7)], ('vlnp', 'vlap', 'vcp'), .45)
        drum(S, t, 8, BOUNCE, .8); ost(S, t, H, [0, 2, 3, 2], 'mar', .4, 60)
        if k == 0: mel(S, 'fls', t, m, .62, leg=.8); mel(S, 'cls', t, m, .5, oct=-1, leg=.7, g=.6)
        if k == 1: mel(S, 'ob', t, m, .58); pad(S, t, H, v=.24, g=.6)
        if k == 2: mel(S, ['vln', 'fl'], t, m, .7); mel(S, 'hn', t, "a4 4 g4 4 f4 4 g4 4 a4 4 a4 4 bb4 4 g4 2 a4 2", .45, oct=-1, g=.8); mel(S, 'glock', t, "c6 4 r 4 d6 4 r 4 c6 4 r 12", .3)
        if k == 3: mel(S, 'tps', t, m, .55, leg=.8, g=.7); mel(S, 'xyl', t, m, .42); pad(S, t, H, ('vln', 'vla', 'vc'), .28, g=.6)
    return S.render(-18)
def schlucht():
    S = Song('schlucht', 118, 32); A = chords("Dm | C | Bb | C | Dm | F | Gm | A", 4); B = chords("Bb | F | C | Dm | Bb | F | Gm | A7", 4)
    m1 = "a4 .5 d5 .5 e5 .5 f5 1 e5 .5 d5 1  c5 .5 e5 .5 g5 1 e5 1 c5 1  d5 .5 f5 .5 bb5 1.5 a5 .5 g5 1  e5 3 r 1  a4 .5 d5 .5 e5 .5 f5 1 g5 .5 a5 1  c6 1 a5 1 f5 2  g5 1 bb5 1 a5 1 g5 1  e5 1 c#5 1 a4 2"
    m2 = "f5 2 g5 1 a5 1  c6 3 a5 1  g5 2 e5 1 c5 1  d5 4  f5 2 g5 1 a5 1  c6 2 d6 2  bb5 1 a5 1 g5 1 f5 1  e5 4"
    for k, t in enumerate((0, 32, 64, 96)):
        H = A if k != 2 else B
        ost(S, t, H, [0, 2, 3, 2, 1, 2, 3, 2], 'mar', .45, 50); bass(S, t, H, 'cbp', .62, [(0, 0, 1), (1.5, 1, .5), (2, 0, 1), (3.5, 1, .5)]); drum(S, t, 8, {'conga': [(0, .4), (.75, .25), (1.5, .35), (2.5, .3), (3, .35)], 'bongo': [(.5, .25), (2, .3), (3.5, .25)], 'shk': [(x / 2, .22) for x in range(8)]}, .8)
        if k == 0: mel(S, 'cl', t, m1, .58)
        if k == 1: mel(S, ['vln', 'fl'], t, m1, .66); pad(S, t, H, ('vla', 'vla', 'vc'), .28, g=.6)
        if k == 2: mel(S, 'hn', t, m2, .62, oct=-1); arp(S, t, H, 'harp', .36, .5, 50, 2, 'ud'); pad(S, t, H, v=.3)
        if k == 3: mel(S, ['vln', 'ob'], t, m1, .72); mel(S, 'hn', t, "d4 4 e4 4 f4 4 e4 4 d4 4 c4 4 d4 4 c#4 4", .45, oct=-1, g=.7); tmp(S, t, H, [(0, .7)], .55)
    return S.render(-18)
def flug():
    S = Song('flug', 140, 32); A = chords("Bb | F/A | Gm | Eb | Bb/D | Eb | F | F7", 4); B = chords("Gm | Eb | Bb | F | Gm | Eb | Cm | F", 4)
    m = "f5 1 bb5 1 d6 2  c6 1 a5 1 f5 2  g5 1 bb5 1 d6 1 f6 1  eb6 3 d6 1  d6 1.5 c6 .5 bb5 2  g5 1 bb5 1 eb6 2  d6 1 c6 1 a5 1 f5 1  c6 4"
    n = "g5 2 bb5 2  eb6 3 d6 1  d6 2 bb5 2  c6 4  g5 2 bb5 2  eb6 2 g6 2  f6 1 eb6 1 d6 1 c6 1  c6 4"
    for k, t in enumerate((0, 32, 64, 96)):
        H = A if k != 2 else B
        ost(S, t, H, [0, 1, 2, 3, 2, 1, 2, 1], 'vlas', .45, 55); bass(S, t, H, 'cb', .55); drum(S, t, 8, {'bd': [(0, .6), (2.5, .4)], 'snare': [(1, .3), (3, .35), (3.75, .2)], 'susp': [(0, .18)]}, .85); tmp(S, t, H, [(0, .7), (3.5, .4)], .55)
        if k == 0: mel(S, 'hn', t, m, .68, oct=-1); pad(S, t, H, v=.3)
        if k == 1: mel(S, ['vln', 'fl'], t, m, .74); pad(S, t, H, ('vla', 'vla', 'vc'), .32); arp(S, t, H, 'harp', .36, .25, 50, 2.4, 'ud')
        if k == 2: mel(S, 'vln', t, n, .7); mel(S, 'hn', t, n, .55, oct=-1, g=.7); pad(S, t, H, v=.34)
        if k == 3: mel(S, ['vln', 'tpv'], t, m, .8, g=.9); mel(S, 'hn', t, m, .7, oct=-1, g=.8); bass(S, t, H, 'tu', .4, g=.6); S.d('clash', t, .7)
    return S.render(-17.5)
def boss():
    S = Song('boss', 150, 32); A = chords("Cm | Cm | Ab | G | Cm | Cm | Fm | G7", 4); B = chords("Ab | Bb | Cm | G | Ab | Bb | Fm | G", 4)
    m = "c5 .5 eb5 .5 g5 1 f5 .5 eb5 .5 d5 1  c5 .5 d5 .5 eb5 .5 f5 .5 g5 2  ab5 1 g5 .5 f5 .5 eb5 1 c5 1  b4 3 g4 1  c5 .5 eb5 .5 g5 1 c6 1 bb5 1  ab5 1.5 g5 .5 f5 2  ab5 1 g5 1 f5 1 d5 1  b4 2 d5 2"
    dr = {'taiko': [(0, .7), (1.5, .5), (2, .6), (3, .4), (3.5, .5)], 'snare': [(1, .4), (3, .45), (3.75, .3)], 'tom': [(2.5, .4)], 'bd': [(0, .6), (2, .5)]}
    for k, t in enumerate((0, 32, 64, 96)):
        H = A if k != 2 else B
        ost(S, t, H, [0, 0, 2, 0, 3, 0, 2, 0], 'vcs', .6, 36); stab(S, t, H, [(0, 1), (1.5, .7), (3, .8)], v=.55); drum(S, t, 8, dr, .9); tmp(S, t, H, [(0, .9), (2, .6)], .7)
        if k == 0: mel(S, 'hn', t, m, .75, oct=-1, g=1.1)
        if k == 1: mel(S, ['vln', 'tpv'], t, m, .78, g=.85); mel(S, 'tb', t, "c4 4 c4 4 ab3 4 g3 4 c4 4 c4 4 f3 4 g3 4", .55, g=.7)
        if k == 2: mel(S, 'vlnt', t, "eb5 8 f5 8 g5 8 d5 8", .55); mel(S, 'hn', t, "ab4 4 bb4 4 c5 4 b4 4 ab4 4 bb4 4 c5 2 f4 2 g4 4", .7, oct=-1)
        if k == 3: mel(S, ['vln', 'hn'], t, m, .85, g=.9); mel(S, 'tps', t, "c5 .5 c5 .5 c5 1 r 2 " * 8, .5, g=.6); bass(S, t, H, 'tu', .55, g=.7); S.d('clash', t, .8)
    return S.render(-17)
def bernstein():
    S = Song('bernstein', 150, 32, 3); A = chords("G | D/F# | Em | C | G/B | C | Am | D7", 3); B = chords("C | G/B | Am | Em | C | G/B | Am D | G", 3)
    a = "d5 1.5 e5 .5 g5 1  b5 2 a5 1  g5 1 e5 1 c5 1  e5 3  d5 1.5 b4 .5 d5 1  e5 1 g5 1 c6 1  b5 1 a5 1 f#5 1  a5 3"; b = "c6 2 b5 1  a5 1.5 g5 .5 d5 1  e5 1 g5 1 a5 1  b5 3  c6 1.5 b5 .5 a5 1  g5 1 d5 1 b4 1  c5 1 e5 1 f#5 1  g5 3"
    for k, t in enumerate((0, 24, 48, 72)):
        H = A if k % 2 == 0 else B; m = a if k % 2 == 0 else b
        bass(S, t, H, 'cbp', .55, [(0, 0, 1)]); stab(S, t, H, [(1, .7), (2, .6)], ('vlnp', 'vlap', 'vcp'), .4); arp(S, t, H, 'harp', .36, .5, 50, 2, 'brk'); drum(S, t, 8, {'tri': [(0, .3)], 'shk': [(0, .3), (1, .2), (2, .2)]}, .7)
        if k == 0: mel(S, 'cl', t, m, .58)
        if k == 1: mel(S, 'ob', t, m, .56); pad(S, t, H, v=.24, g=.6)
        if k == 2: mel(S, ['vln', 'fl'], t, m, .66); mel(S, 'hn', t, "b4 3 a4 3 g4 3 g4 3 g4 3 g4 3 a4 3 a4 3", .42, oct=-1, g=.7)
        if k == 3: mel(S, 'solo', t, m, .6); mel(S, 'glock', t, "g5 3 r 3 e5 3 r 3 d5 3 r 9", .3, oct=1); pad(S, t, H, v=.28, g=.6)
    return S.render(-18.5)
def moor():
    S = Song('moor', 100, 32); A = chords("Em | C | Am | B7 | Em | G | Am | B", 4)
    m = "e4 .75 g4 .25 b4 1 a4 .5 g4 .5 f#4 1  e4 .5 f#4 .5 g4 1 e4 2  a4 .75 c5 .25 e5 1 d5 .5 c5 .5 b4 1  a4 .5 g4 .5 f#4 1 d#4 2  e4 .75 g4 .25 b4 1 e5 1 d5 1  c5 1.5 b4 .5 a4 2  c5 1 b4 1 a4 1 f#4 1  b4 4"
    for k, t in enumerate((0, 32, 64, 96)):
        bass(S, t, A, 'cbp', .62, [(0, 0, 1), (1.5, 1, .5), (2, 2, 1), (3.5, 1, .5)]); ost(S, t, A, [0, None, 2, None, 1, None, 2, 3], 'mar', .38, 52); drum(S, t, 8, {'conga': [(0, .35), (1.5, .3), (2.5, .25)], 'shk': [(.5, .2), (1.5, .2), (2.5, .2), (3.5, .25)], 'bd': [(0, .35)]}, .75)
        if k == 0: mel(S, 'bns', t, m, .6, oct=-1, leg=.8)
        if k == 1: mel(S, 'cls', t, m, .56, leg=.8); stab(S, t, A, [(1, .6), (3, .5)], ('vlnp', 'vlap', 'vcp'), .36)
        if k == 2: mel(S, 'ob', t, m, .56, oct=1); pad(S, t, A, v=.24, g=.6)
        if k == 3: mel(S, ['cl', 'bn'], t, m, .6); mel(S, 'xyl', t, m, .35, oct=1)
    return S.render(-18.5)
def feste():
    S = Song('feste', 116, 32); A = chords("Am | Am | F | G | Am | E | F | E7", 4); B = chords("C | G | Am | Em | F | C | Dm | E", 4)
    m = "a4 1 a4 .5 c5 .5 e5 1 a5 1  g5 1 e5 .5 d5 .5 c5 1 b4 1  c5 1 a4 .5 c5 .5 f5 1.5 e5 .5  d5 2 b4 2  a4 1 a4 .5 c5 .5 e5 1 a5 1  b5 1.5 a5 .5 g#5 2  a5 1 f5 1 d5 1 c5 1  b4 4"
    n = "e5 2 g5 2  d5 3 b4 1  c5 2 e5 2  b4 4  a4 2 c5 2  g4 2 c5 2  d5 1 f5 1 a5 1 f5 1  g#5 4"
    dr = {'snare': [(0, .45), (.5, .2), (.75, .25), (1, .4), (2, .45), (2.5, .2), (2.75, .25), (3, .4)], 'bd': [(0, .6), (2, .5)]}
    for k, t in enumerate((0, 32, 64, 96)):
        H = A if k != 2 else B
        bass(S, t, H, 'cbp', .6, [(0, 0, 1), (1, 1, 1), (2, 0, 1), (3, 1, 1)]); stab(S, t, H, [(0, .8), (1, .5), (2, .7), (3, .5)], ('vlns', 'vlas', 'vcs'), .42); drum(S, t, 8, dr, .8); tmp(S, t, H, [(0, .7), (2, .5)], .55)
        if k == 0: mel(S, 'hns', t, m, .66, oct=-1, leg=.85)
        if k == 1: mel(S, ['tps', 'fls'], t, m, .6, leg=.85); mel(S, 'tbs', t, "a3 1 r 1 a3 1 r 1 " * 8, .5, g=.6)
        if k == 2: mel(S, 'vln', t, n, .64); mel(S, 'hn', t, n, .5, oct=-1, g=.7); pad(S, t, H, v=.3)
        if k == 3: mel(S, ['vln', 'tpv'], t, m, .78, g=.85); mel(S, 'hn', t, m, .65, oct=-1, g=.8); S.d('clash', t, .6)
    return S.render(-17.5)
def zinnen():
    S = Song('zinnen', 112, 32); A = chords("Eb | Bb/D | Cm | Ab | Eb/G | Ab | Fm | Bbsus Bb", 4); B = chords("Ab | Eb/G | Fm | Cm | Ab | Eb/G | Fm Bb | Eb", 4)
    m = "bb4 1 eb5 1 g5 1.5 f5 .5  d5 2 bb4 2  c5 1 eb5 1 g5 1 c6 1  bb5 3 g5 1  ab5 1.5 g5 .5 eb5 2  c5 1 eb5 1 ab5 2  g5 1 f5 1 eb5 1 c5 1  d5 4"
    for k, t in enumerate((0, 32, 64, 96)):
        H = A if k % 2 == 0 else B
        arp(S, t, H, 'harp', .38, .5, 51, 2.3, 'ud'); bass(S, t, H, 'cb', .45); drum(S, t, 8, {'tri': [(0, .35), (2, .2)], 'shk': [(x / 2, .18) for x in range(8)], 'bd': [(0, .35)]}, .7)
        if k == 0: mel(S, 'fl', t, m, .56); pad(S, t, H, v=.22, g=.6)
        if k == 1: mel(S, 'glock', t, m, .35); mel(S, 'cl', t, m, .5, oct=-1); pad(S, t, H, v=.26)
        if k == 2: mel(S, ['vln', 'fl'], t, m, .66); pad(S, t, H, ('vla', 'vla', 'vc'), .3); mel(S, 'hn', t, "g4 4 f4 4 eb4 4 eb4 4 eb4 4 eb4 4 c4 4 d4 4", .4, oct=-1, g=.7)
        if k == 3: mel(S, 'solo', t, m, .62); mel(S, 'glock', t, m, .3, oct=1); pad(S, t, H, v=.26)
    return S.render(-18.5)
def frost():
    S = Song('frost', 92, 24); A = chords("Bm | G | D | A | Bm | Em | G | F#", 4)
    m = "f#5 1 b5 1 a5 1 f#5 1  d5 2 e5 1 f#5 1  a5 1 g5 1 f#5 1 d5 1  e5 4  f#5 1 b5 1 d6 1 c#6 1  b5 2 g5 2  e5 1 f#5 1 g5 1 b5 1  a#5 4"
    for k, t in enumerate((0, 32, 64)):
        arp(S, t, A, 'harp', .36, .5, 50, 2.4, 'ud'); ost(S, t, A, [3, 2, 1, 2], 'glock', .28, 66); pad(S, t, A, v=.24 + k * .04, g=.6); bass(S, t, A, 'cb', .4)
        if k == 0: mel(S, 'fl', t, m, .52)
        if k == 1: mel(S, 'solo', t, m, .56); drum(S, t, 8, {'tri': [(0, .3)]}, .7)
        if k == 2: mel(S, ['vln', 'fl'], t, m, .62); mel(S, 'hn', t, "d4 4 d4 4 d4 4 c#4 4 d4 4 e4 4 d4 4 c#4 4", .38, oct=-1, g=.7)
    return S.render(-19)
def sterne():
    S = Song('sterne', 84, 24); A = chords("Dbadd9 | Ab/C | Bbm | Gb | Db/F | Gb | Ebm7 | Absus Ab", 4)
    m = "ab4 1 db5 1 eb5 1 f5 1  eb5 3 c5 1  db5 1 f5 1 ab5 1 bb5 1  ab5 4  gb5 1 f5 1 eb5 1 db5 1  bb4 2 db5 2  eb5 1 f5 1 gb5 1 eb5 1  f5 4"
    for k, t in enumerate((0, 32, 64)):
        arp(S, t, A, 'harp', .34, .5, 49, 2.6, 'ud'); pad(S, t, A, v=.24 + k * .04, g=.65); bass(S, t, A, 'cb', .36); ost(S, t, A, [3, None, 2, None], 'glock', .26, 68)
        if k == 0: mel(S, 'cl', t, m, .5)
        if k == 1: mel(S, 'fl', t, m, .52, oct=1); mel(S, 'vc', t, "db4 8 bb3 8 db4 8 eb4 8", .35, g=.7)
        if k == 2: mel(S, ['vln', 'ob'], t, m, .6, oct=1); swell(S, t + 28, 4, .5)
    return S.render(-19)
def finale():
    S = Song('finale', 156, 32); A = chords("Dm | Bb | Gm | A | Dm | F | Gm | A7", 4); B = chords("F | C/E | Dm | Bb C | F | Am | Bb | C7 F", 4)
    m = "d5 .5 f5 .5 a5 1 g5 .5 f5 .5 e5 1  d5 .5 e5 .5 f5 .5 g5 .5 a5 2  bb5 1 a5 .5 g5 .5 f5 1 d5 1  c#5 3 a4 1  d5 .5 f5 .5 a5 1 d6 1 c6 1  bb5 1.5 a5 .5 g5 2  bb5 1 a5 1 g5 1 e5 1  c#5 2 e5 2"
    dr = {'taiko': [(0, .8), (1.5, .5), (2, .6), (3.5, .5)], 'snare': [(1, .45), (3, .5), (3.75, .3)], 'bd': [(0, .7), (2, .5)], 'tom': [(2.5, .4), (3.25, .3)]}
    for k, t in enumerate((0, 32, 64, 96)):
        H = A if k != 2 else B
        ost(S, t, H, [0, 2, 3, 2, 0, 2, 3, 2], 'vcs', .6, 38); stab(S, t, H, [(0, 1), (1.5, .7), (3, .8)], v=.55); drum(S, t, 8, dr, .95); tmp(S, t, H, [(0, .9), (2, .6), (3.5, .5)], .7)
        if k == 0: mel(S, 'hn', t, m, .78, oct=-1, g=1.1); pad(S, t, H, ('vln', 'vla', 'vc'), .32)
        if k == 1: mel(S, ['vln', 'tpv'], t, m, .82, g=.85); mel(S, 'hn', t, m, .7, oct=-1, g=.8); bass(S, t, H, 'tu', .5, g=.6)
        if k == 2: mel(S, ['vln', 'hn'], t, THEMA['a'], .82, g=.9); mel(S, 'tp', t, THEMA['a'], .6, oct=-1, g=.6); arp(S, t, H, 'harp', .4, .25, 50, 2.4, 'ud'); S.d('clash', t, .8)
        if k == 3: mel(S, ['vln', 'tpv'], t, m, .88, g=.9); mel(S, 'hn', t, m, .8, oct=-1, g=.9); mel(S, 'tb', t, "d4 4 bb3 4 g3 4 a3 4 d4 4 f4 4 g3 4 a3 4", .6, g=.7); S.d('clash', t, .9)
    return S.render(-17)
def titel():
    S = Song('titel', 96, 40); A = chords(THEMA['ac'], 4); B = chords(THEMA['bc'], 4); I = chords("F | Fsus2 | Dm | Bbadd9", 4)
    arp(S, 0, I, 'harp', .36, .5, 48, 2.4, 'ud'); pad(S, 8, I[2:], v=.24); mel(S, 'glock', 4, "c6 2 a5 2 f5 4 r 4 g5 2 c6 2", .3)
    mel(S, 'fl', 16, THEMA['a'], .56); arp(S, 16, A, 'harp', .36, .5, 48, 2.3, 'ud'); pad(S, 16, A, v=.28); bass(S, 16, A, 'cb', .38); stab(S, 32, A[4:], [(1, .6), (3, .5)], ('vlnp', 'vlap', 'vcp'), .36)
    swell(S, 44, 4, .7)
    mel(S, ['vln'], 48, THEMA['b'] + "  " + THEMA['b'], .7); mel(S, 'hn', 48, THEMA['b'] + "  " + THEMA['b'], .66, oct=-1); pad(S, 48, B, ('vla', 'vla', 'vc'), .42, 50, 69); bass(S, 48, B, 'cb', .52); arp(S, 48, B, 'harp', .4, .5, 48, 2.4, 'ud'); tmp(S, 48, B, [(0, .7), (3.5, .4)], .6); S.d('clash', 48, .6); S.d('taiko', 48, .7)
    mel(S, ['vln', 'fl'], 80, THEMA['a'] + "  " + THEMA['a'], .82); mel(S, 'hn', 80, THEMA['a'] + "  " + THEMA['a'], .72, oct=-1, g=.9); A2 = chords(THEMA['ac'] + " | " + THEMA['ac'], 4); pad(S, 80, A2, ('vla', 'tb', 'vc'), .48, 50, 67); bass(S, 80, A2, 'cb', .6); bass(S, 80, A2, 'tu', .45, g=.6); arp(S, 80, A2, 'harp', .44, .25, 48, 2.6, 'ud'); tmp(S, 80, A2, [(0, .9), (2, .5), (3.5, .5)], .7); drum(S, 80, 16, {'susp': [(0, .25)], 'bd': [(0, .5)], 'snare': [(1, .2), (3, .25)]}); S.d('clash', 80, .8); S.d('clash', 112, .6)
    E = chords("F | Bbadd9 | F | Fsus2", 4); arp(S, 144, E, 'harp', .32, .5, 48, 2.4, 'ud'); mel(S, 'cl', 144, "a4 3 c5 1 d5 4 c5 8", .4); pad(S, 144, E, v=.24)
    return S.render(-18)
def abspann():
    S = Song('abspann', 84, 44, loop=False, tail=4); A = chords(THEMA['ac'], 4); B = chords(THEMA['bc'], 4)
    arp(S, 0, A, 'harp', .36, .5, 48, 2.3, 'ud'); mel(S, 'fl', 0, THEMA['a'], .52); pad(S, 16, A[4:], v=.24)
    arp(S, 32, B, 'harp', .4, .5, 48, 2.3, 'ud'); mel(S, 'solo', 32, THEMA['b'] + "  " + THEMA['b'], .62); pad(S, 32, B, v=.34); bass(S, 32, B, 'cb', .4)
    C = chords("Dm | Am | Bb | F | Gm | Dm | Bb | C", 4); mel(S, 'vc', 64, "d4 2 c4 1 a3 1 c4 4 bb3 2 d4 1 f4 1 c4 4 g3 2 bb3 2 a3 2 d4 2 bb3 2 d4 2 c4 4", .6); pad(S, 64, C, v=.36); bass(S, 64, C, 'cb', .42); arp(S, 64, C, 'harp', .4, .5, 48, 2.2, 'ud'); swell(S, 92, 4, .9)
    for t, h, m in ((96, A, THEMA['a']), (112, A, THEMA['a']), (128, B, THEMA['b'] + "  " + THEMA['b'])): mel(S, ['vln', 'fl'], t, m, .84); mel(S, 'hn', t, m, .76, oct=-1); pad(S, t, h, ('vla', 'tb', 'vc'), .48, 50, 67); bass(S, t, h, 'cb', .6); arp(S, t, h, 'harp', .44, .25, 48, 2.6, 'ud', .7); tmp(S, t, h, [(0, .9), (3, .5)], .7); S.d('clash', t, .8)
    E = chords("F | Bbadd9 | F | F", 4); arp(S, 160, E[:3], 'harp', .34, .5, 48, 2.4, 'ud'); mel(S, 'glock', 160, "c5 1 f5 1 a5 1 g5 .5 f5 .5 g5 4 f5 8", .34); pad(S, 160, E, v=.24)
    return S.render(-18)
def sieg():
    S = Song('sieg', 132, 3, loop=False, tail=2.5); h = chords("F | Bb C | F", 4); mel(S, ['tp', 'vln'], 0, "c5 .34 c5 .33 c5 .33 f5 1 a5 1 g5 .5 a5 .5 bb5 1 c6 1 d6 1 c6 4", .85); mel(S, 'hn', 0, "a3 1 a3 1 bb3 1 g3 1 a3 1 bb3 1 c4 1 a3 4", .7); bass(S, 0, h, 'cb', .6); pad(S, 0, h, ('vla', 'tb', 'vc'), .5, 50, 67); drum(S, 0, 2, {'snare': [(0, .5), (.33, .4), (.66, .4), (1, .6), (2, .4), (3, .5)]}); tmp(S, 0, h, [(0, .9)], .7); S.d('clash', 8, .8); arp(S, 8, [(0, 4, 'F')], 'harp', .5, .25, 48, 3, 'up'); mel(S, 'glock', 8, "c6 .5 f6 .5 a6 3", .4)
    return S.render(-17.5)
# Menschenreich: Hidschas-Leiter (D Es Fis G A B C), Handtrommeln, Harfe als Laute, Solo-Oboe und Solo-Geige
MAQSUM = {'conga': [(0, .45), (1, .2), (1.5, .4), (2, .45), (3.5, .2)], 'bongo': [(.5, .3), (1, .2), (2.5, .25), (3, .34), (3.5, .24), (3.75, .18)], 'shk': [(x / 2, .2) for x in range(8)], 'tri': [(3, .2)]}
def oase():
    S = Song('oase', 104, 32); A = chords("D | D | Gm | D | Cm | Eb | Gm | D", 4); B = chords("Gm | Cm | F | Bb | Gm | Eb | Cm | D", 4)
    m = "a4 1 bb4 .5 a4 .5 g4 .5 f#4 .5 g4 1  a4 2 d5 2  d5 .5 c5 .5 bb4 1 a4 .5 bb4 .5 c5 1  bb4 .5 a4 .5 g4 .5 f#4 .5 d4 2  eb5 1 d5 .5 c5 .5 bb4 1 c5 1  bb4 1.5 a4 .5 g4 2  bb4 .5 a4 .5 g4 .5 f#4 .5 eb4 .5 f#4 .5 g4 1  f#4 .5 eb4 .5 d4 3"
    n = "d5 1.5 bb4 .5 g4 2  c5 .5 d5 .5 eb5 1 d5 1 c5 1  f5 2 eb5 1 c5 1  d5 4  g5 1.5 f5 .5 d5 2  eb5 1 d5 .5 c5 .5 bb4 2  c5 .5 bb4 .5 a4 .5 g4 .5 a4 1 eb5 1  d5 4"
    for k, t in enumerate((0, 32, 64, 96)):
        H = A if k != 2 else B; arp(S, t, H, 'harp', .42, .5, 50, 1.8, 'ud'); bass(S, t, H, 'cbp', .6, [(0, 0, 1), (1.5, 0, .5), (2, 1, 1), (3, 0, .5)]); drum(S, t, 8, MAQSUM, .85)
        if k == 0: mel(S, 'ob', t, m, .6)
        if k == 1: mel(S, ['solo', 'fl'], t, m, .62); pad(S, t, H, ('vla', 'vla', 'vc'), .26, g=.6); ost(S, t, H, [0, 2, 3, 2], 'mar', .34, 50)
        if k == 2: mel(S, 'vln', t, n, .64); mel(S, 'hn', t, n, .46, oct=-1, g=.7); pad(S, t, H, v=.3)
        if k == 3: mel(S, ['vln', 'ob'], t, m, .68); mel(S, 'glock', t, "d6 2 r 6 " * 4, .26); pad(S, t, H, ('vla', 'vla', 'vc'), .3, g=.7); stab(S, t, H, [(1.5, .5), (3, .6)], ('vlnp', 'vlap', 'vcp'), .4)
    return S.render(-18)
def duenen():
    S = Song('duenen', 138, 32); A = chords("Dm | Dm | Eb | Dm | Gm | Cm | Eb | D", 4); B = chords("Gm | F | Eb | D | Gm | F | Eb | D", 4)
    m = "d5 .5 d5 .25 eb5 .25 f#5 .5 g5 .5 a5 1 g5 1  f#5 .5 eb5 .5 d5 1 a4 2  bb4 .5 c5 .5 d5 .5 eb5 .5 g5 1 eb5 1  d5 3 r 1  g5 .5 a5 .5 bb5 1 a5 .5 g5 .5 d5 1  eb5 .5 d5 .5 c5 1 g5 2  bb5 .5 a5 .5 g5 .5 f5 .5 eb5 1 c5 1  d5 4"
    n = "bb5 2 a5 1 g5 1  a5 2 f5 1 c5 1  g5 1 f5 .5 eb5 .5 bb4 1 eb5 1  f#5 2 a5 2  d6 2 bb5 1 g5 1  c6 2 a5 1 f5 1  bb5 1 a5 1 g5 1 eb5 1  d5 4"
    gal = {'conga': [(x + y, v) for x in range(4) for y, v in ((0, .42), (.5, .24), (.75, .28))], 'taiko': [(0, .55), (2.5, .35)], 'shk': [(x / 2, .2) for x in range(8)], 'susp': [(0, .12)]}
    for k, t in enumerate((0, 32, 64, 96)):
        H = A if k != 2 else B; ost(S, t, H, [0, 0, 2, 3, 2, 0, 2, 1], 'vcs', .5, 38); bass(S, t, H, 'cbp', .62, [(0, 0, 1), (1.5, 0, .5), (2, 1, 1), (3.5, 0, .5)]); drum(S, t, 8, gal, .85)
        if k == 0: mel(S, 'cl', t, m, .6); mel(S, 'hn', t, "d4 4 d4 4 eb4 4 d4 4 g4 4 g4 4 eb4 4 d4 4", .42, oct=-1, g=.7)
        if k == 1: mel(S, ['vln', 'ob'], t, m, .72); pad(S, t, H, ('vla', 'vla', 'vc'), .3); arp(S, t, H, 'harp', .36, .5, 50, 2, 'ud')
        if k == 2: mel(S, ['vln', 'hn'], t, n, .74); pad(S, t, H, v=.34); tmp(S, t, H, [(0, .7), (3, .4)], .55)
        if k == 3: mel(S, ['vln', 'tpv'], t, m, .76, g=.85); mel(S, 'xyl', t, m, .34); stab(S, t, H, [(1, .6), (2.5, .6)], v=.45); S.d('clash', t, .6); tmp(S, t, H, [(0, .8)], .6)
    return S.render(-17.5)
def gassen():
    S = Song('gassen', 84, 32); A = chords("Gm | Eb | Cm | D | Gm | Bb | Cm | D", 4); B = chords("Eb | Bb | Cm | Gm | Eb | F | D | D", 4)
    m = "d5 1.5 eb5 .5 d5 1 bb4 1  g4 2 bb4 1 c5 1  eb5 1.5 d5 .5 c5 1 bb4 1  a4 3 f#4 1  g4 1 bb4 1 d5 1 g5 1  f5 2 d5 1 bb4 1  c5 1 eb5 1 d5 .5 c5 .5 bb4 .5 a4 .5  d5 4"
    n = "g5 2 f5 1 eb5 1  f5 2 d5 2  eb5 1 d5 1 c5 1 g4 1  bb4 4  g5 1.5 a5 .5 bb5 2  a5 1 g5 1 f5 1 c5 1  f#5 2 eb5 1 c5 1  d5 4"
    for k, t in enumerate((0, 32, 64, 96)):
        H = A if k != 2 else B; arp(S, t, H, 'harp', .4, .5, 50, 2, 'ud'); bass(S, t, H, 'cbp', .5, [(0, 0, 1.5), (2, 1, 1), (3.5, 0, .5)]); drum(S, t, 8, {'bongo': [(0, .3), (1.5, .2), (2, .26), (3, .18), (3.5, .2)], 'shk': [(x, .15) for x in range(4)], 'tri': [(0, .18)]}, .7)
        if k == 0: mel(S, 'cl', t, m, .54); mel(S, 'glock', t, "r 3 d6 .5 g6 .5 r 4 " * 4, .22)
        if k == 1: mel(S, 'solo', t, m, .6); pad(S, t, H, ('vla', 'vla', 'vc'), .28)
        if k == 2: mel(S, ['vln', 'fl'], t, n, .6); pad(S, t, H, v=.32); mel(S, 'vc', t, "eb3 4 bb2 4 c3 4 g3 4 eb3 4 f3 4 d3 8", .5)
        if k == 3: mel(S, 'ob', t, m, .56); mel(S, 'mar', t, m, .36, oct=-1); pad(S, t, H, v=.28); mel(S, 'glock', t, "g6 1 r 7 " * 4, .2)
    return S.render(-18.5)
def riff():  # Meeresdorf: Walzer, perlend und hell
    S = Song('riff', 92, 48, 3); A = chords("D | Bm | G | A | D | F#m | G | A", 3); B = chords("Bm | F#m | G | D | Em | Bm | G | A", 3)
    m = "a5 1.5 f#5 .5 d5 1  b4 1 d5 1 f#5 1  g5 1.5 a5 .5 b5 1  a5 3  f#5 1.5 e5 .5 d5 1  c#5 1 e5 1 a5 1  b5 1 a5 .5 g5 .5 e5 1  e5 2 r 1"
    n = "d6 2 c#6 1  a5 2 f#5 1  g5 1 b5 1 d6 1  a5 3  g5 1.5 f#5 .5 e5 1  f#5 1 d5 1 b4 1  g4 1 b4 1 e5 1  c#5 2 e5 1"
    for k, t in enumerate((0, 24, 48, 72, 96, 120)):
        v = k % 3; H = B if v == 1 else A; M = n if v == 1 else m; arp(S, t, H, 'harp', .42, .5, 52, 2, 'ud'); bass(S, t, H, 'cbp', .5, [(0, 0, 2)]); ost(S, t, H, [0, 2, 3, 2, 3, 2], 'mar', .24, 62); drum(S, t, 8, {'tri': [(0, .2)], 'shk': [(1, .14), (2, .16)]}, .7)
        if k == 0: mel(S, 'fl', t, M, .58); mel(S, 'glock', t, "a6 1 r 5 " * 4, .2)
        if k == 1: mel(S, ['vln', 'fl'], t, M, .6); pad(S, t, H, v=.28)
        if k == 2: mel(S, 'ob', t, M, .58); mel(S, 'glock', t, M, .2); pad(S, t, H, ('vla', 'vla', 'vc'), .28)
        if k == 3: mel(S, 'hn', t, M, .5, oct=-1, g=.8); pad(S, t, H, v=.3); mel(S, 'fl', t, "f#6 3 d6 3 b5 3 c#6 3 f#6 3 a6 3 g6 3 e6 3", .32)
        if k == 4: mel(S, ['vln', 'vla'], t, M, .66); mel(S, 'vc', t, "b2 3 f#3 3 g2 3 d3 3 e3 3 b2 3 g2 3 a2 3", .5); pad(S, t, H, v=.3)
        if k == 5: mel(S, ['vln', 'fl', 'ob'], t, M, .66); mel(S, 'glock', t, M, .24); pad(S, t, H, v=.32)
    return S.render(-18.5)
def graben():  # Tiefsee: langsam, dunkel, einzelne Lichter
    S = Song('graben', 66, 32); A = chords("Em | C | Am | B | Em | G | C | B", 4); B = chords("C | G | Am | Em | C | D | B | B", 4)
    m = "r 1 b4 1 e5 1 f#5 1  g5 3 e5 1  c5 2 b4 1 a4 1  b4 4  r 1 e5 1 g5 1 a5 1  b5 3 g5 1  e5 2 f#5 1 g5 1  d#5 4"
    n = "e5 2 g5 2  d5 3 b4 1  c5 1 e5 1 a5 2  g5 4  e5 2 g5 1 c6 1  a5 2 f#5 2  b5 2 a5 1 f#5 1  d#5 4"
    for k, t in enumerate((0, 32, 64)):
        H = B if k == 1 else A; pad(S, t, H, ('vla', 'vc', 'vc'), .34, g=.8); arp(S, t, H, 'harp', .3, 1, 52, 2, 'ud'); bass(S, t, H, 'cbp', .45, [(0, 0, 3)]); drum(S, t, 8, {'taiko': [(0, .2)], 'susp': [(2, .07)]}, .7); mel(S, 'glock', t, "r 2.5 b6 .5 r 2 e6 .5 r 2.5 " * 4, .2)
        if k == 0: mel(S, 'cl', t, m, .52)
        if k == 1: mel(S, 'solo', t, n, .58); mel(S, 'hn', t, "c4 4 b3 4 a3 4 b3 4 c4 4 d4 4 d#4 8", .36)
        if k == 2: mel(S, ['vc', 'hn'], t, m, .56, oct=-1); mel(S, 'fl', t, "r 4 e6 2 d6 2 r 4 f#6 2 d#6 2 r 4 d6 2 b5 2 r 4 b5 2 d#6 2", .32); pad(S, t, H, v=.3)
    return S.render(-19)
def gezeiten():  # Gezeitenwerk: Glocken im Gegentakt, steigt und faellt wie das Wasser
    S = Song('gezeiten', 116, 32); A = chords("Gm | Dm | Eb | Bb | Cm | Gm | Eb | F", 4); B = chords("Eb | F | Gm | Bb | Cm | Dm | Eb | D", 4)
    m = "g5 .5 a5 .5 bb5 1 a5 .5 g5 .5 d5 1  f5 1.5 e5 .5 d5 2  eb5 .5 f5 .5 g5 1 f5 .5 eb5 .5 bb4 1  d5 4  c5 .5 d5 .5 eb5 1 g5 1 c6 1  bb5 1.5 a5 .5 g5 2  g5 .5 f5 .5 eb5 .5 d5 .5 c5 1 eb5 1  f5 4"
    n = "bb5 2 g5 2  a5 2 c6 2  bb5 1 a5 1 g5 1 d5 1  f5 4  eb5 1 g5 1 c6 2  a5 1 f5 1 d5 2  g5 1 bb5 1 eb6 1 d6 1  d6 3 c6 1"
    tik = {'tri': [(x / 2, .24 if x % 2 else .14) for x in range(8)], 'taiko': [(0, .4), (2.5, .26)], 'shk': [(x + .5, .2) for x in range(4)]}
    for k, t in enumerate((0, 32, 64, 96)):
        H = A if k != 2 else B; ost(S, t, H, [0, 2, 3, 2, 0, 3, 2, 3], 'mar', .42, 58); ost(S, t, H, [3, 0, 2, 0], 'glock', .16, 72); bass(S, t, H, 'cbp', .58, [(0, 0, 1), (1.5, 1, .5), (2.5, 0, .5), (3, 1, 1)]); drum(S, t, 8, tik, .8)
        if k == 0: mel(S, 'cl', t, m, .6)
        if k == 1: mel(S, ['ob', 'vln'], t, m, .64); pad(S, t, H, ('vla', 'vla', 'vc'), .28)
        if k == 2: mel(S, ['vln', 'hn'], t, n, .7); pad(S, t, H, v=.32); arp(S, t, H, 'harp', .36, .5, 52, 2, 'ud')
        if k == 3: mel(S, ['vln', 'fl'], t, m, .7); mel(S, 'vc', t, "g3 4 d3 4 eb3 4 bb2 4 c3 4 g3 4 eb3 4 f3 4", .5); stab(S, t, H, [(1, .55), (2.5, .55)], ('vlnp', 'vlap', 'vcp'), .42); pad(S, t, H, v=.28)
    return S.render(-18)
def uhrwerk():  # Uhrwerkstadt: ticktack, schraeg und verschmitzt, Klarinette ueber Zahnraedern
    S = Song('uhrwerk', 124, 32); A = chords("Cm | Cm | Ab | G | Cm | Fm | G | Cm", 4); B = chords("Eb | Bb | Fm | Cm | Ab | Eb | D | G", 4)
    m = "g5 .5 r .5 eb5 .5 r .5 c5 .5 d5 .5 eb5 .5 c5 .5  g5 1 ab5 .5 g5 .5 f#5 .5 g5 .5 r 1  c6 .5 r .5 ab5 .5 r .5 eb5 .5 f5 .5 ab5 1  g5 1.5 f5 .5 d5 1 b4 1  eb5 .5 d5 .5 c5 .5 r .5 g5 .5 f5 .5 eb5 .5 r .5  ab5 .5 g5 .5 f5 .5 eb5 .5 f5 1 c6 1  b5 .5 r .5 g5 .5 r .5 f5 .5 d5 .5 b4 .5 d5 .5  c5 2 r 2"
    n = "bb5 2 g5 1 eb5 1  f5 2 d5 2  ab5 1.5 g5 .5 f5 1 c5 1  g5 4  c6 2 bb5 1 ab5 1  g5 2 bb5 2  a5 1.5 f#5 .5 d5 1 a5 1  b5 3 g5 1"
    tick = {'tri': [(x, .26 if x % 2 == 0 else .15) for x in range(4)], 'shk': [(x / 2, .2 if x % 2 else .1) for x in range(8)], 'taiko': [(0, .3), (2, .2)]}
    for k, t in enumerate((0, 32, 64, 96)):
        H = B if k == 2 else A; M = n if k == 2 else m; ost(S, t, H, [0, 2, 1, 2, 0, 2, 1, 2], 'mar', .34, 55); bass(S, t, H, 'cbp', .6, [(0, 0, .8), (2, 1, .8)]); drum(S, t, 8, tick, .8)
        if k == 0: mel(S, 'cl', t, M, .6)
        if k == 1: mel(S, ['cl', 'ob'], t, M, .58); mel(S, 'glock', t, M, .22); pad(S, t, H, v=.22)
        if k == 2: mel(S, 'vln', t, M, .6); arp(S, t, H, 'harp', .34, .5, 55, 2, 'ud'); pad(S, t, H, v=.3); mel(S, 'hn', t, "eb4 4 d4 4 c4 4 eb4 4 ab3 4 bb3 4 a3 4 b3 4", .36)
        if k == 3: mel(S, ['fl', 'cl'], t, M, .58); mel(S, 'vc', t, "c3 2 g3 2 c3 2 g3 2 ab2 2 eb3 2 g2 2 d3 2 c3 2 g3 2 f3 2 c3 2 g2 2 b2 2 c3 4", .5); mel(S, 'glock', t, "r 3 c7 .5 g6 .5 " * 8, .2); pad(S, t, H, v=.24)
    return S.render(-18.5)
def daecher():  # Mondscheindaecher: Nachtstueck, Harfe und Sologeige
    S = Song('daecher', 80, 32); A = chords("Am | F | C | G | Am | Dm | F | E", 4); B = chords("F | G | Em | Am | F | C | Dm | E", 4)
    m = "e5 2 a5 1 b5 1  c6 3 a5 1  g5 2 e5 1 g5 1  d5 4  c5 1 e5 1 a5 2  f5 2 a5 1 d6 1  c6 2 a5 1 f5 1  e5 3 g#5 1"
    n = "a5 1.5 g5 .5 f5 1 c6 1  b5 3 g5 1  g5 1 b5 1 e6 2  c6 3 a5 1  a5 1 c6 1 f6 2  e6 2 g5 1 c6 1  d6 1.5 c6 .5 a5 1 f5 1  g#5 2 b5 2"
    for k, t in enumerate((0, 32, 64, 96)):
        H = B if k in (1, 3) else A; M = n if k in (1, 3) else m; arp(S, t, H, 'harp', .42, .5, 48, 3, 'ud'); pad(S, t, H, ('vla', 'vla', 'vc'), .26); bass(S, t, H, 'cbp', .42, [(0, 0, 3)]); drum(S, t, 8, {'tri': [(0, .14), (2, .1)], 'susp': [(3, .05)]}, .7); mel(S, 'glock', t, "r 3.5 e6 .5 r 1.5 b6 .5 r 2 " * 4, .18)
        if k == 0: mel(S, 'solo', t, M, .58)
        if k == 1: mel(S, 'fl', t, M, .54)
        if k == 2: mel(S, 'solo', t, M, .6); mel(S, 'cl', t, "c5 4 a4 4 g4 4 b4 4 a4 4 a4 4 a4 4 b4 4", .34); drum(S, t, 8, {'shk': [(x + .5, .13) for x in range(4)]}, .7)
        if k == 3: mel(S, ['vln', 'fl'], t, M, .6); mel(S, 'hn', t, "a3 4 b3 4 b3 4 c4 4 c4 4 c4 4 a3 4 g#3 4", .34); pad(S, t, H, v=.26)
    return S.render(-19)
def archiv():  # Stundenarchiv: rieselnder Sand, gleichmaessig, feierlich
    S = Song('archiv', 104, 48, 3); A = chords("F | C | Dm | Bb | F | Gm | Bb | C", 3); B = chords("Dm | Am | Bb | F | Gm | Dm | Eb | C", 3)
    m = "c5 1 f5 1 a5 1  g5 2 e5 1  f5 1 a5 1 d6 1  bb5 3  a5 1 g5 1 f5 1  g5 1.5 a5 .5 bb5 1  d6 2 bb5 1  c6 3"
    n = "d6 2 a5 1  c6 2 e5 1  d5 1 f5 1 bb5 1  a5 3  bb5 1 a5 1 g5 1  f5 1 a5 1 d6 1  eb6 2 g5 1  e5 2 g5 1"
    for k, t in enumerate((0, 24, 48, 72, 96, 120)):
        v = k % 3; H = B if v == 1 else A; M = n if v == 1 else m; ost(S, t, H, [0, 1, 2, 3, 2, 1], 'mar', .28, 60); mel(S, 'glock', t, "r .5 c7 .5 r .5 a6 .5 r .5 f6 .5 " * 8, .1); bass(S, t, H, 'cbp', .46, [(0, 0, 2)]); drum(S, t, 8, {'shk': [(x / 2, .13 if x % 2 else .08) for x in range(6)]}, .7)
        if k == 0: mel(S, 'ob', t, M, .52)
        if k == 1: mel(S, 'fl', t, M, .54); arp(S, t, H, 'harp', .34, .5, 52, 2, 'ud')
        if k == 2: mel(S, 'vln', t, M, .58); pad(S, t, H, v=.3)
        if k == 3: mel(S, 'hn', t, M, .5, oct=-1, g=.8); pad(S, t, H, ('vla', 'vla', 'vc'), .3); arp(S, t, H, 'harp', .32, .5, 52, 2, 'ud')
        if k == 4: mel(S, ['vln', 'vla'], t, M, .62); mel(S, 'vc', t, "d3 3 a2 3 bb2 3 f3 3 g2 3 d3 3 eb3 3 c3 3", .46); pad(S, t, H, v=.3)
        if k == 5: mel(S, ['vln', 'fl', 'ob'], t, M, .62); pad(S, t, H, v=.32); arp(S, t, H, 'harp', .34, .5, 52, 2, 'ud')
    return S.render(-18.5)
def blatt():  # Leeres Blatt: beginnt fast leer, jede Runde malt eine Stimme dazu (THEMA als Keim)
    S = Song('blatt', 100, 40); A = chords("F | Dm | Bb | C | F | Am | Gm | C", 4); B = chords("Bb | F/A | Gm | Dm | Bb | F/A | G | C", 4)
    m = "c5 1 f5 1 a5 2  g5 1 f5 1 d5 2  f5 1 bb5 1 d6 1.5 c6 .5  g5 3 r 1  a5 1 c6 1 f6 2  e6 1 c6 1 a5 2  bb5 1 a5 1 g5 1 d5 1  e5 3 r 1"
    n = "d6 1.5 c6 .5 bb5 1 f5 1  a5 2 c6 2  bb5 1.5 a5 .5 g5 1 d5 1  f5 3 a5 1  d6 1 f6 1 bb5 2  c6 1 f6 1 a5 2  b5 1 d6 1 g6 2  e6 3 c6 1"
    for k, t in enumerate((0, 32, 64, 96, 128)):
        H = B if k == 3 else A; M = n if k == 3 else m; arp(S, t, H, 'harp', .32 + k * .02, 1 if k == 0 else .5, 52, 2, 'ud')
        if k == 0: mel(S, 'glock', t, M, .3, oct=1); bass(S, t, H, 'cbp', .34, [(0, 0, 3)])
        if k == 1: mel(S, 'fl', t, M, .54); bass(S, t, H, 'cbp', .5, [(0, 0, 1), (2, 1, 1)]); drum(S, t, 8, {'shk': [(x / 2, .14 if x % 2 else .09) for x in range(8)]}, .7)
        if k == 2: mel(S, ['vln', 'fl'], t, M, .58); ost(S, t, H, [0, 2, 3, 2], 'mar', .3, 55); bass(S, t, H, 'cbp', .56, [(0, 0, 1), (2, 1, 1)]); pad(S, t, H, v=.24); drum(S, t, 8, {'shk': [(x / 2, .2 if x % 2 else .12) for x in range(8)], 'tri': [(0, .2)]}, .8)
        if k == 3: mel(S, 'vln', t, M, .62); mel(S, 'hn', t, "d4 4 c4 4 bb3 4 a3 4 d4 4 c4 4 b3 4 c4 4", .4); pad(S, t, H, v=.3); bass(S, t, H, 'cbp', .56, [(0, 0, 1), (2, 1, 1)]); drum(S, t, 8, {'bd': [(0, .3)], 'shk': [(x / 2, .16) for x in range(8)]}, .8)
        if k == 4: mel(S, ['vln', 'fl', 'ob'], t, M, .64); mel(S, 'glock', t, M, .2, oct=1); pad(S, t, H, v=.32); bass(S, t, H, 'cbp', .6, [(0, 0, 1), (2, 1, 1)]); drum(S, t, 8, BOUNCE, .7)
    return S.render(-18.5)
def tusche():  # Tuschewald: Fuenftonreihe, Pausen wie weisses Papier, Floete und Harfe
    S = Song('tusche', 72, 32); A = chords("Am | Am | F | G | Am | Dm | F | Em", 4); B = chords("C | G | Am | Em | F | C | Dm | E", 4)
    m = "e5 1.5 g5 .5 a5 2  r 1 g5 .5 e5 .5 d5 2  c5 1.5 d5 .5 e5 2  d5 3 r 1  a5 1.5 c6 .5 d6 2  r 1 c6 .5 a5 .5 g5 2  a5 1 g5 .5 e5 .5 d5 1 c5 1  e5 3 r 1"
    n = "g5 2 e6 2  d6 1.5 c6 .5 a5 2  c6 1 a5 1 g5 1 e5 1  g5 3 r 1  a5 1.5 c6 .5 a5 1 g5 1  e5 2 g5 2  a5 1 d6 1 c6 1 a5 1  b5 2 g#5 2"
    for k, t in enumerate((0, 32, 64, 96)):
        H = B if k == 2 else A; M = n if k == 2 else m; arp(S, t, H, 'harp', .4, 1 if k % 2 == 0 else .5, 45, 2, 'ud'); drum(S, t, 8, {'taiko': [(0, .26), (2.5, .12)], 'tri': [(3, .1)]}, .9)
        if k == 0: mel(S, 'fl', t, M, .6)
        if k == 1: mel(S, 'fl', t, M, .58); pad(S, t, H, ('vla', 'vla', 'vc'), .22); ost(S, t, H, [0, None, 2, None, 3, None, 2, None], 'mar', .26, 57)
        if k == 2: mel(S, 'solo', t, M, .6); pad(S, t, H, v=.26); bass(S, t, H, 'cbp', .44, [(0, 0, 3)])
        if k == 3: mel(S, ['fl', 'solo'], t, M, .6); pad(S, t, H, v=.28); bass(S, t, H, 'cbp', .48, [(0, 0, 2), (2, 1, 2)]); mel(S, 'vc', t, "a3 4 a3 4 f3 4 g3 4 a3 4 d3 4 f3 4 e3 4", .4)
    return S.render(-19)
def kritzel():  # Kritzelstadt: Kinderlied mit Hopsern, Marimba, Klarinette und Glockenspiel
    S = Song('kritzel', 138, 40); A = chords("C | G | C | G | F | C | G | C", 4); B = chords("Am | Em | F | C | Am | Em | D | G", 4)
    m = "g5 .5 g5 .5 e5 1 g5 .5 g5 .5 e5 1  f5 .5 d5 .5 b4 .5 d5 .5 g5 1 r 1  g5 .5 g5 .5 e5 1 g5 .5 c6 .5 g5 1  a5 .5 g5 .5 f5 .5 e5 .5 d5 1 r 1  a5 .5 a5 .5 f5 1 a5 .5 c6 .5 a5 1  g5 .5 e5 .5 c5 .5 e5 .5 g5 1 r 1  f5 .5 d5 .5 b4 .5 d5 .5 f5 .5 a5 .5 g5 .5 f5 .5  e5 .5 g5 .5 c6 1 c5 1 r 1"
    n = "a5 1 c6 1 e6 1 c6 1  b5 1 g5 1 e5 2  a5 1 c6 1 f6 1 c6 1  e6 2 g5 2  a5 .5 b5 .5 c6 1 e6 1 c6 1  b5 .5 a5 .5 g5 1 e5 2  f#5 1 a5 1 d6 1 f#5 1  g5 .5 a5 .5 b5 .5 c6 .5 d6 2"
    for k, t in enumerate((0, 32, 64, 96, 128)):
        H = B if k == 2 else A; M = n if k == 2 else m; drum(S, t, 8, BOUNCE, .8); bass(S, t, H, 'cbp', .62, [(0, 0, .8), (1, 2, .5), (2, 1, .8), (3, 2, .5)])
        if k == 0: mel(S, 'mar', t, M, .6); mel(S, 'glock', t, M, .16, oct=1)
        if k == 1: mel(S, ['cl', 'mar'], t, M, .58); ost(S, t, H, [0, 2, 3, 2], 'harp', .3, 55)
        if k == 2: mel(S, ['fl', 'vln'], t, M, .6); pad(S, t, H, v=.26); ost(S, t, H, [0, 2, 1, 2, 3, 2, 1, 2], 'mar', .32, 55)
        if k == 3: mel(S, 'ob', t, M, .58); mel(S, 'vc', t, "c3 2 g3 2 g2 2 d3 2 c3 2 g3 2 g2 2 d3 2 f3 2 c3 2 c3 2 g3 2 g2 2 d3 2 c3 2 c3 2", .46); mel(S, 'glock', t, "r 3.5 g6 .5 " * 8, .2)
        if k == 4: mel(S, ['fl', 'cl', 'vln'], t, M, .62); mel(S, 'glock', t, M, .2, oct=1); pad(S, t, H, v=.28); mel(S, 'hn', t, "e4 4 d4 4 e4 4 d4 4 c4 4 e4 4 d4 4 e4 4", .36)
    return S.render(-18.5)
def falt():  # Faltgebirge: weit und hell, offene Quinten, Hoerner ueber laufender Harfe
    S = Song('falt', 112, 40); A = chords("D | A | Bm | G | D | F#m | G | A", 4); B = chords("Bm | G | D | A | Bm | F#m | Em | A", 4)
    m = "d5 1 a5 2 f#5 1  e5 1.5 f#5 .5 a5 2  b5 1 f#5 1 d6 2  b5 3 a5 1  d6 1 a5 2 f#5 1  c#6 1.5 b5 .5 a5 2  g5 1 b5 1 d6 1 b5 1  a5 3 r 1"
    n = "d6 1.5 c#6 .5 b5 1 f#5 1  g5 2 b5 2  a5 1.5 b5 .5 d6 1 f#6 1  e6 3 c#6 1  d6 1 b5 1 f#5 2  a5 1 c#6 1 f#6 2  g6 1 e6 1 b5 1 g5 1  a5 2 c#6 2"
    for k, t in enumerate((0, 32, 64, 96, 128)):
        H = B if k in (2,) else A; M = n if k == 2 else m; arp(S, t, H, 'harp', .4, .5, 50, 2, 'ud'); bass(S, t, H, 'cbp', .54, [(0, 0, 1.5), (2, 1, 1.5)]); drum(S, t, 8, {'taiko': [(0, .28), (2.5, .16)], 'shk': [(x / 2, .16 if x % 2 else .1) for x in range(8)]}, .8)
        if k == 0: mel(S, 'hn', t, M, .54, oct=-1); pad(S, t, H, v=.22)
        if k == 1: mel(S, ['fl', 'ob'], t, M, .56); ost(S, t, H, [0, 2, 3, 2], 'mar', .3, 54)
        if k == 2: mel(S, 'vln', t, M, .62); pad(S, t, H, v=.3); mel(S, 'hn', t, "f#4 4 d4 4 f#4 4 e4 4 f#4 4 c#4 4 e4 4 e4 4", .4)
        if k == 3: mel(S, 'solo', t, M, .58); mel(S, 'glock', t, "r 1.5 a6 .5 r 1.5 d7 .5 " * 8, .14); pad(S, t, H, ('vla', 'vla', 'vc'), .24)
        if k == 4: mel(S, ['vln', 'fl', 'hn'], t, M, .62); pad(S, t, H, v=.32); drum(S, t, 8, {'bd': [(0, .36), (2, .24)], 'tri': [(0, .2)]}, .8)
    return S.render(-18.5)
ALL = [titel, sonnwiesen, schlucht, flug, boss, bernstein, moor, feste, zinnen, frost, sterne, finale, oase, duenen, gassen, riff, graben, gezeiten, uhrwerk, daecher, archiv, blatt, tusche, kritzel, falt, abspann, sieg]; LOOPS = {f.__name__ for f in ALL[:25]}
if __name__ == '__main__':
    p = os.path.join(OUT, 'laenge.json'); L = json.load(open(p)) if os.path.exists(p) else {}
    for f in ALL:
        if len(sys.argv) > 1 and f.__name__ not in sys.argv[1:]: continue
        l = f(); L[f.__name__] = round(l, 6) if f.__name__ in LOOPS else 0; json.dump(L, open(p, 'w'))
