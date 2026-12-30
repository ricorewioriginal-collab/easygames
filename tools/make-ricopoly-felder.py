#!/usr/bin/env python3
"""Baut ricopoly/assets/felder.webp: Bilder der Felder aus den Vorschaubildern der easygames (Reihenfolge = worlds.js ART)."""
import os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
T = lambda n: f'thumbs/{n}.webp'
L = 'ricorewi-world/assets/led/'
FILES = [T('huepfstrasse'), T('retro-suite'), T('bunte-insel'), T('spinwelten'), T('lumenau'), T('pride-city'), T('partyverse'), T('konfetti-party'), T('sonnenhof'), T('anmacha-urwaldlager'), T('anmacha-kart'),
         T('darts-arena'), T('groove-arena'), T('easyclash'), T('anmacha-markthalle'), T('anmacha-quiz'), T('anmacha-gold-reels'), T('anmacha-quest-rpg'), T('riftzone'), T('zotik'), T('FunkhausReality'), T('ricorewi-world'),
         L + 'radio.webp', L + 'ricorewi.webp', L + 'pride.webp', L + 'games.webp']
S, COLS = 256, 6
sheet = Image.new('RGB', (S * COLS, S * ((len(FILES) + COLS - 1) // COLS)), '#0b0820')
for i, f in enumerate(FILES):
    m = Image.open(os.path.join(R, f)).convert('RGBA')
    if i >= 22 and m.width > m.height:   # Projekt-Logos: wichtiger Ausschnitt statt Rand
        x0, x1 = {23: (0, .62), 24: (.12, .88), 25: (0, .62)}[i]
        m = m.crop((int(m.width * x0), 0, int(m.width * x1), m.height)); k = S / m.width
        m = m.resize((S, round(m.height * k)), Image.LANCZOS); bg = Image.new('RGBA', (S, S), m.getpixel((3, 3))); bg.paste(m, (0, (S - m.height) // 2), m); m = bg
    else:
        q = min(m.size); m = m.crop(((m.width - q) // 2, (m.height - q) // 2, (m.width + q) // 2, (m.height + q) // 2)).resize((S, S), Image.LANCZOS)
    sheet.paste(m, (i % COLS * S, i // COLS * S), m)
out = os.path.join(R, 'ricopoly/assets/felder.webp'); sheet.save(out, quality=82, method=6); print(out, os.path.getsize(out))
