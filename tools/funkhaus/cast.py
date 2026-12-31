"""Bewohner von Funkhaus Reality als MakeHuman-Beschreibungen (Werkzeug: tools/smyv-cast, siehe README.md).
python3 cast.py <catalog.json> <aus.json> [ids] – je Person: Alltag (a), Badesachen (b), Kleidung im kargen Bereich (c)."""
import json, sys
cat = json.load(open(sys.argv[1])); IDS = {s['id'].split('/')[-1]: s['id'] for g in cat['sliders'] for s in g['sliders']}
B = dict(proportions=.72, expression='neutral', makeup=0, teeth='teeth_base', tongue=False, speechShapes=False, faceShapes=True, restPose='A', detail='medium', carry='none', weapon='none', earrings='none', african=0, asian=0, caucasian=1, outfit='none', top='none', jacket='none', bottom='none', hat='none', accessories=[], tattoos=[], facialHair='none', underwear=True, outfitTint='#ffffff')
M = dict(gender=1, muscle=.58, weight=.46, height=.57, eyelashes='eyelashes01', eyebrows='eyebrow007', attractiveness=.7, age=.5)
F = dict(gender=0, muscle=.48, weight=.44, height=.52, eyelashes='eyelashes02', eyebrows='eyebrow010', attractiveness=.75, makeup=.35, eyeMakeup='soft', breastSize=.5, age=.46)
S = lambda **k: {a: ({'color': v} if isinstance(v, str) else dict(zip(('pattern', 'color', 'color2'), v))) for a, v in k.items()}
def sym(o):  # Gesichtsregler, beidseitig
    r = {}
    for k, v in o.items():
        r[IDS[k]] = v
        for i in IDS:
            if i.split(':')[0] == k and IDS[i] != IDS[k] and k.split('-')[0] in ('eye', 'cheek', 'ear'): r[IDS[i]] = v
    return r
# Grundperson, Gesicht, Alltag, Farbe der Badesachen, Farbe im kargen Bereich
P = {
 'r00': (F, dict(seed=1001, age=.42, hair='rehmanpolanski_hair_bun_brown', hairTint='#e6c587', eyes='blue', height=.5), {'nose-point': .3, 'head-round': .45, 'cheek-volume': .3, 'mouth-angles': .3}, dict(outfit='female_casualsuit01', shoes='sneakers'), ('#39c9a0', '#f7f7f2'), '#7a9a6a'),
 'r02': (F, dict(seed=1002, age=.47, african=.55, caucasian=.35, asian=.1, hair='short01', hairTint='#17110f', eyes='brown', earrings='studs'), {'head-oval': .6, 'chin-width': -.3, 'mouth-upperlip-volume': .35, 'nose-width2': .3}, dict(top='peplum_top', bottom='suit_trousers', shoes='loafers', garmentStyles=S(peplum_top=('solid', '#5b3a2c'), suit_trousers='#2b2622')), ('#ff7a3d', '#ffd9a0'), '#a0522d'),
 'r03': (M, dict(seed=1003, age=.52, hair='short03', hairTint='#d9b97c', eyes='lightblue', weight=.52, height=.62), {'head-square': .5, 'nose-scale-vert': .25, 'chin-prominent': .3, 'cheek-volume': .25}, dict(outfit='male_casualsuit02', shoes='sneakers'), ('#2f6fd0', '#ffffff'), '#4a6d8c'),
 'r04': (F, dict(seed=1004, age=.56, hair='long01', hairTint='#8a5430', eyes='green', weight=.48), {'head-oval': .4, 'nose-scale-vert': .3, 'mouth-laugh-lines': .4, 'eye-scale': .15}, dict(top='silk_blouse', bottom='baggy_jeans', shoes='loafers', accessories=['fine_pendant'], garmentStyles=S(silk_blouse=('solid', '#6463b0'), baggy_jeans='#3a4f78')), ('#5d5bd6', '#bfc0ff'), '#8c5a72'),
 'r05': (M, dict(seed=1005, age=.43, hair='culturalibre_hair_05', hairTint='#2f2018', eyes='brownlight', weight=.38, facialHair='stubble', beardColor='#3a2a20'), {'head-triangular': .35, 'nose-hump': .3, 'chin-width': -.25, 'head-scale-horiz': -.25}, dict(outfit='male_casualsuit04', shoes='sneakers'), ('#e23a2e', '#f4c430'), '#b04030'),
 'r06': (F, dict(seed=1006, age=.46, hair='box_braids', hairColor='#e8cf94', eyes='bluegreen', makeup=.7, eyeMakeup='winged', breastSize=.6, height=.56), {'head-diamond': .4, 'mouth-lowerlip-volume': .5, 'mouth-upperlip-volume': .4, 'nose-scale-horiz': -.3, 'cheek-bones': .4}, dict(top='tank_top', bottom='fitted_mini_skirt', shoes='sneakers', accessories=['fine_pendant'], garmentStyles=S(tank_top=('solid', '#f8f6f2'), fitted_mini_skirt='#7fb7e0', sneakers='#ffffff')), ('#ff4fa0', '#ffe3f1'), '#d08090'),
 'r07': (M, dict(seed=1007, age=.6, african=.45, caucasian=.55, hair='buzz', hairColor='#17120f', eyes='darkbrown', height=.62), {'head-rectangular': .5, 'chin-prominent': .35, 'nose-width1': .3, 'forehead-scale-vert': .3}, dict(top='suit_shirt_tie', jacket='suit_jacket', bottom='suit_trousers', shoes='oxfords', accessories=['watch_silver'], garmentStyles=S(suit_shirt_tie=('solid', '#c47ad0', '#15151a'), suit_jacket='#2b2a2d', suit_trousers='#2b2a2d')), ('#5a2a7a', '#e0b0ff'), '#5a5a62'),
 'r08': (F, dict(seed=1008, age=.44, asian=.75, caucasian=.25, hair='toigo_inverted_bob_with_bangs', hairTint='#15131a', eyes='darkbrown', makeup=.55, height=.47), {'head-invertedtriangular': .4, 'chin-width': -.35, 'nose-scale-horiz': -.15}, dict(top='cocktail_dress', shoes='heels', accessories=['fine_pendant'], garmentStyles=S(cocktail_dress='#b52fc4', heels='#1a161c')), ('#c02fd0', '#ffb0ff'), '#7a4a8a'),
 'r09': (M, dict(seed=1009, age=.47, african=1, caucasian=0, hair='afro01', hairTint='#1c1512', eyes='blackbrown', facialHair='short_beard', beardColor='#17110e', height=.6), {'head-oval': .4, 'mouth-lowerlip-volume': .3, 'cheek-bones': .3}, dict(outfit='male_casualsuit06', shoes='sneakers', accessories=['headphones']), ('#17b6c9', '#ffd23f'), '#3f7f88'),
 'r12': (M, dict(seed=1012, age=.5, caucasian=.7, asian=.3, hair='short02', hairTint='#16110e', eyes='brown', facialHair='stubble', beardColor='#17110e', muscle=.85, weight=.5, hat='baseball_cap'), {'head-square': .6, 'chin-width': .35, 'neck-scale-horiz': .3, 'nose-hump': .25}, dict(top='techwear_jacket', bottom='techwear_pants', shoes='sneakers', garmentStyles=S(techwear_jacket=('solid', '#1d56d8', '#0c1228'), techwear_pants=('solid', '#12141c', '#1d56d8'), baseball_cap='#101014', sneakers='#f2f2f2')), ('#1d56d8', '#ffffff'), '#39505f'),
 'r14': (F, dict(seed=1014, age=.48, caucasian=.7, asian=.3, hair='none', eyes='brown', makeup=.5, eyeMakeup='winged'), {'head-oval': .5, 'nose-hump': .2, 'eye-scale': .2, 'mouth-angles': .35}, dict(top='long_tunic', bottom='suit_trousers', shoes='loafers', garmentStyles=S(long_tunic=('solid', '#e9e4dc'), suit_trousers='#8a6f5a')), ('#0f6d78', '#0b4650'), '#8a8a70'),
 'r16': (F, dict(seed=1016, age=.47, african=.75, caucasian=.25, hair='afro01', hairTint='#2a1a12', eyes='brown', earrings='big_hoops', earringMetal='gold', makeup=.6), {'head-heart': 0, 'cheek-bones': .5, 'mouth-upperlip-volume': .4, 'chin-width': -.3}, dict(outfit='female_casualsuit02', shoes='tall_boots'), ('#f2a21b', '#7a3b10'), '#a87a3a'),
 'r19': (F, dict(seed=1019, age=.5, african=.7, caucasian=.3, hair='waves', hairColor='#120e0d', eyes='darkbrown', earrings='studs', makeup=.45, height=.57), {'head-rectangular': .35, 'chin-prominent': .3, 'eye-corner1': .25, 'nose-scale-horiz': -.2}, dict(top='silk_blouse', jacket='suit_jacket', bottom='suit_trousers', shoes='heels', garmentStyles=S(silk_blouse=('solid', '#f2f2f4'), suit_jacket='#17171b', suit_trousers='#17171b', heels='#17171b')), ('#14161f', '#d8b25a'), '#6a6a5a'),
 'r21': (M, dict(seed=1021, age=.54, hair='short04', hairTint='#1d1512', eyes='brown', facialHair='mustache_stubble', beardColor='#1d1512', accessories=[]), {'head-triangular': .3, 'nose-scale-vert': .35, 'nose-point': .3, 'eyebrows-angle': .35}, dict(top='racer_casual_shirt', jacket='suit_jacket', bottom='baggy_jeans', shoes='loafers', garmentStyles=S(racer_casual_shirt=('solid', '#8a4a3a'), suit_jacket='#6f6a62', baggy_jeans='#23252c')), ('#0f8a6a', '#f5f0e0'), '#7a6a4a'),
 'r23': (M, dict(seed=1023, age=.53, african=1, caucasian=0, hair='buzz', hairColor='#120e0c', eyes='blackbrown', muscle=.72, weight=.38, height=.64), {'head-oval': .5, 'cheek-inner': .4, 'cheek-bones': .4}, dict(outfit='male_casualsuit05', shoes='sneakers'), ('#e8a21a', '#1f7a3a'), '#4c5f8a'),
 'r28': (M, dict(seed=1028, age=.58, hair='crop_taper', hairColor='#a88a5c', eyes='grey', weight=.48, muscle=.45), {'head-rectangular': .4, 'forehead-scale-vert': .4, 'chin-width': .2, 'nose-width1': .2}, dict(top='camp_shirt', bottom='trousers', shoes='oxfords', garmentStyles=S(camp_shirt=('solid', '#5c5b3c'), trousers='#3a3630')), ('#5f6b2f', '#e9e3c9'), '#6b6a48'),
 'rico': (M, dict(seed=11, age=.53, hair='short02', hairTint='#3a2a20', eyes='brown', facialHair='goatee', beardColor='#5a4130', earrings='small_hoops', height=.6, accessories=['cuban_chain', 'watch_silver']), {'head-oval': .4, 'nose-scale-vert': .2, 'chin-prominent': .2}, dict(top='techwear_jacket', bottom='techwear_pants', shoes='sneakers', garmentStyles=S(techwear_jacket=('solid', '#121216', '#f2f2f2'), techwear_pants=('solid', '#121216', '#f2f2f2'), sneakers='#f5f5f5')), None, None),
}
HOLZ = ['camp_shirt', 'long_tunic']
def swim(i, f, c):
    if i == 'r14': return dict(top='long_tunic', bottom='trousers', shoes='none', garmentStyles=S(long_tunic=('solid', c[0]), trousers=c[1]))
    if f: return dict(top='long_tunic', bottom='resort_shorts', shoes='flipflops', garmentStyles=S(long_tunic=('solid', c[0]), resort_shorts=('solid', c[0], c[1]))) if i != 'r06' else dict(top='long_tunic', bottom='resort_shorts', shoes='flipflops', garmentStyles=S(long_tunic=('solid', c[0]), resort_shorts=('solid', c[1], c[0])))
    return dict(top='none', bottom='resort_shorts', shoes='flipflops', garmentStyles=S(resort_shorts=('tropical' if i in ('r09', 'r21', 'r05') else 'solid', c[0], c[1])))
def arm(i, f, c):
    if i == 'r14': return dict(top='long_tunic', bottom='baggy_jeans', shoes='combat_boots', garmentStyles=S(long_tunic=('solid', c), baggy_jeans='#4a5568'))
    return dict(top='camp_shirt', bottom='baggy_jeans' if ord(i[-1]) % 2 else 'cargo_pants', shoes='combat_boots', garmentStyles=S(camp_shirt=('linen', c, '#e6dcc4'), **({'baggy_jeans': '#4a5568'} if ord(i[-1]) % 2 else {'cargo_pants': '#5f5a46'})))
if __name__ == '__main__':
    out = []; ids = sys.argv[3].split(',') if len(sys.argv) > 3 else list(P)
    for i in ids:
        g, base, face, day, sw, ar = P[i]; face = {k: v for k, v in face.items() if k in IDS}
        def job(n, cl):
            d = {**B, **g, **base, 'modifiers': sym(face), 'name': n}; acc = d['accessories'] + cl.get('accessories', []); d.update(cl); d['accessories'] = acc if n.endswith('_a') else []; gs = cl.get('garmentStyles', {}); d['garmentStyles'] = gs
            out.append({'name': n, 'input': d, 'opt': {'animations': 'none', 'detail': 'medium'}})
        job(i + '_a', day)
        if sw: job(i + '_b', swim(i, g is F, sw)); job(i + '_c', arm(i, g is F, ar))
    json.dump(out, open(sys.argv[2], 'w')); print(len(out), 'Figuren')
