"""Pestwacht · Besetzung: Körper, Gesicht, Kleidung und Waffen aller Helden und Erzählfiguren (nur Angaben, gebaut wird in helden.py)"""
M, F = 'male', 'female'; mm, om, ym, ym2 = ('middleage_caucasian_male', 'old_caucasian_male', 'young_caucasian_male', 'young_caucasian_male2'); mf, of, yf, yf2 = ('middleage_caucasian_female', 'old_caucasian_female', 'young_caucasian_female', 'young_caucasian_female2')
def h(g, age, skin, hair, haircol, rock, **k): return dict(dict(g=g, age=age, skin=skin, hair=hair, haircol=haircol, bartcol=haircol, rock=rock, hose='#35312c', kn=.4 if g == M else .5, guertel=1, muscle=.65, kopf=.22, dreck=.6), **k)
HELDEN = dict(
    # Der Hüter: Spielfigur mit Kapuze, Laterne und Klinge
    hueter=h(M, .32, ym, 'short02', '#3b2e25', '#3a3f3a', bart=.45, muscle=.8, kapuze='#26393a', umhang='#26393a', trim='#8a713f', weste='#4a3322', armschiene='#4a3322', schienenmat='leather', schulter=2, schultercol='#5d6263', tasche=1, r='schwert', l='laterne', lang=8, ziel=10000),
    hildrun=h(F, .75, of, 'elvs_reverse_french_braid_bun', '#b5b0a4', '#8f8a78', kn=-1.0, schuerze='#c6bca2', umhang='#4a5a48', trim='#a08a4e', kapuze='#4a5a48', tasche=1, muscle=.45, r='linde', auge='grey'),
    mira=h(F, .22, yf, 'braid01', '#7c3a22', '#44523a', weste='#4a3423', armschiene='#4a3423', schienenmat='leather', umhang='#33432f', kurz=1, koecher='#5a3b26', stirn='#6a4a30', stirnleder=1, l='bogen', auge='green'),
    anselm=h(M, .62, mm, 'short01', '#6e6258', '#5a4632', kn=-1.0, bart=1.0, weight=.78, muscle=.45, schuerzeleder='#4a3524', kapuze=None, tasche=1, r='kolben', l='flasche', glut='#d9a441'),
    jorin=h(M, .3, ym2, 'short04', '#23222a', '#33434c', weste='#2f2a26', umhang='#2b3a44', kapuze='#2b3a44', armschiene='#2f2a26', schienenmat='leather', bart=.35, weight=.35, r='dolch', l='dolch', auge='ice'),
    ysolde=h(F, .42, mf, 'elvs_french_braid_variation', '#2b2024', '#4a2b48', kn=-.75, weste='#3a2438', umhang='#38213a', trim='#a88c4c', fell='#3a3436', reif='#b59a5a', schulter=2, schultercol='#5d5a62', r='saebel', messing='#a88c4c', auge='grey'),
    brand=h(M, .48, mm, 'short03', '#6a3a22', '#5b3f2c', muscle=.98, weight=.72, height=.68, bart=.95, schuerzeleder='#3d2a1c', armschiene='#3d2a1c', schienenmat='leather', schulter=2, schultercol='#55504a', stirn='#6b2f1e', r='hammer'),
    ottokar=h(M, .92, om, 'short02', '#b3b0aa', '#3c3f46', bart=1.2, muscle=.85, height=.7, kette=1, panzer=1, schurz=1, schulter=3, schulterr=1.2, armschiene='#686c70', beinschiene='#686c70', stahl='#6a6e72', umhang='#33363d', trim='#8d8d92', speer=1, schild=('turm', '#5f656a', '#8d8468'), narbe=((-.7, 8.1), (-.35, 7.2))),
    lene=h(F, .12, yf2, 'elvs_double_mh_braid', '#8f6530', '#4d6b56', kn=-.9, schuerze='#b9ae92', tasche=1, hut='#7a6444', band='#4d6b56', umhang='#56684c', kurz=1, muscle=.45, l='laterne'),
    sera=h(F, .3, mf, 'ponytail01', '#2d2019', '#7a4a2c', weste='#51341f', armschiene='#51341f', schienenmat='leather', schulter=2, schultercol='#6a4a30', koecher='#51341f', r='armbrust', haut='#b9805c', auge='darkbrown'),
    kasimir=h(M, .5, 'middleage_asian_male', 'long01', '#1f1f28', '#2d3f66', race='asian', kn=-.95, bart=.55, umhang='#24324f', trim='#a9b0bd', tasche=1, r='kristallstab', glut='#7fb4ff', messing='#9aa0aa', weight=.35, haut='#d8b08c', auge='darkbrown'),
    edda=h(F, .38, mf, 'braid01', '#8a6a38', '#5e2c26', muscle=.9, height=.62, kette=1, weste='#40291d', schulter=3, armschiene='#6f7475', beinschiene='#6f7475', fell='#6a5847', umhang='#4f2420', r='axt', l='axt', auge='blue', narbe=((.35, 8.0), (.75, 7.5))),
    runa=h(F, .35, 'middleage_african_female', 'braid01', '#1c1512', '#7a3524', race='african', haut='#c79a78', muscle=.8, height=.62, panzer=1, stahl='#8a6a4a', messing='#b08a4a', schulter=3, armschiene='#8a6a4a', umhang='#5e241a', trim='#b08a4a', r='grossschwert', auge='darkbrown'),
    tamsin=h(F, .1, yf, 'toigo_curled_under_bob', '#8a2f34', '#8a6b2c', weste='#4b3a22', kapuze='#6b5526', umhang='#6b5526', kurz=1, tasche=1, r='dolch', l='laterne', height=.42, auge='green'),
    bo=h(M, .45, mm, 'short01', '#4a3426', '#4c5a40', muscle=.95, weight=.95, height=.8, bart=1.1, kette=1, weste='#45301f', schulter=2, schulterr=1.2, armschiene='#5d6263', fell='#55483a', r='kolben', schild=('rund', '#53633f', '#6f7475')),
    elke=h(F, .7, 'old_african_female', 'elvs_reverse_french_braid_bun', '#a5a5a2', '#2f5f66', race='african', haut='#cda483', kn=-1.0, umhang='#24484f', trim='#b9c4c2', tasche=1, muscle=.4, r='kristallstab', glut='#8af0e0', messing='#8fa3a0', auge='darkbrown'),
    falk=h(M, .38, mm, 'long01', '#22201f', '#3a4054', weste='#2c2622', umhang='#2c3145', fell='#3f3a38', bart=.6, armschiene='#2c2622', schienenmat='leather', koecher='#3a2a1e', muscle=.78, height=.66, l='bogen', auge='lightblue'),
    wilma=h(F, .95, of, 'rehmanpolanski_hair_bun_brown', '#bdb6b8', '#5c4a62', kn=-1.0, schuerze='#8f8672', hut='#3d3440', band='#7d8a4a', krempe=2.3, umhang='#463a4c', kurz=1, tasche=1, muscle=.3, r='stab', l='flasche', glut='#b98ae0', auge='green'),
    osric=h(M, .55, mm, None, '#5a3c28', '#6a5426', muscle=.98, weight=.65, height=.78, bart=.9, kette=1, panzer=1, stahl='#84795e', messing='#b08f4c', schurz=1, schulter=3, schulterr=1.2, armschiene='#84795e', beinschiene='#84795e', glocke='#9a7a3c', sturmhaube=1, r='hammer'),
    nele=h(F, .05, yf2, 'bob02', '#c0672e', '#5d6b34', weste='#54381f', stirn='#9a7a3c', rucksack='#5e4227', koecher=None, armschiene='#54381f', schienenmat='leather', r='armbrust', height=.38, auge='bluegreen'),
    # Erzählfiguren
    arnhild=h(F, .98, of, 'braid01', '#a5a199', '#50584a', kn=-1.05, umhang='#3f4a3e', trim='#a08a4e', kapuze='#3f4a3e', muscle=.35, r='linde', auge='blue'),
    tilla=h(F, .02, yf, 'elvs_double_mh_braid', '#8c5a30', '#6d5a3c', kn=-.7, umhang='#7a3b2a', kurz=1, tasche=1, height=.22, muscle=.4, l='laterne', auge='brownlight', dreck=1.3),
    wendel=h(M, .55, mm, 'long01', '#8f8c86', '#2f3638', bart=1.0, kapuze='#20282b', umhang='#20282b', weste='#33291f', haut='#c4b4a4', armschiene='#4a4f50', auge='ice', r='stab', glut='#9fd0c8', weight=.35),
    korbin=h(M, .5, mm, 'short03', '#4b4038', '#5a2f2c', fell='#4a3b30', weight=.7, bart=.7, trim='#a08a4e', umhang='#42211f', schulter=2, r='saebel', messing='#a08a4e'),
    dorle=h(F, .5, mf, 'toigo_blunt_bob', '#6a4b34', '#6b5a44', kn=-.9, schuerze='#a89a7e', stirn='#7a3b2a', muscle=.7, tasche=1),
    # Vom Grau Verschlungene
    fahler=h(M, .85, om, 'long01', '#5c6462', '#3c4444', haut='#7f8f8c', kn=-.4, decke='#30393a', bart=None, weight=.15, muscle=.35, dreck=2.0, r='axt', auge='ice', guertel=0, kopf=.14, ziel=4600),
    raeuber=h(M, .4, mm, 'short03', '#2c241e', '#4b3a30', bart=.8, weste='#3a2a1e', schulter=1, schultercol='#4a3a2c', kapuze='#4a2f2a', r='axt', schild=('rund', '#5a4632', '#55504a'), kopf=.14, ziel=5000),
    # Truppen
    schuetze=h(M, .28, ym2, None, '#4a3826', '#6b5030', weste='#46301f', hut='#4a3a28', koecher='#46301f', bart=.4, l='bogen', kopf=.14, ziel=4600),
    jaeger=h(F, .3, mf, 'ponytail01', '#2e241e', '#443f5a', weste='#33271f', kapuze='#38334c', r='axt', kopf=.14, ziel=4600))
