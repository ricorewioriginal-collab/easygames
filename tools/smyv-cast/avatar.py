import json
exec(open('cast.py').read().split("anim=sys.argv")[0])
MB=dict(seed=51,age=.44,weight=.4,muscle=.55,height=.55,eyes='brown',eyebrows='eyebrow007',shoes='sneakers',garmentStyles=G(sneakers='#ffffff'))
FB={**F,**dict(seed=31,weight=.44,eyes='green',shoes='sneakers',makeup=.4,garmentStyles=G(sneakers='#ffffff'))}
suit=G(suit_jacket='#e8e8e8',suit_trousers='#e8e8e8',suit_shirt_tie='#f4f4f4',silk_blouse='#f4f4f4',oxfords='#141414',heels='#141416')
O={'m':{'hoodie':dict(outfit='male_casualsuit02'),'tshirt':dict(outfit='male_casualsuit06'),'lederjacke':dict(outfit='male_casualsuit06',jacket='racing_jacket_long'),'glitzer':dict(outfit='male_casualsuit01',shoes='oxfords'),'sakko':dict(jacket='suit_jacket',top='suit_shirt_tie',bottom='suit_trousers',shoes='oxfords',garmentStyles=suit)},
'f':{'hoodie':dict(outfit='male_casualsuit02'),'tshirt':dict(outfit='female_casualsuit01'),'lederjacke':dict(outfit='female_casualsuit01',jacket='racing_jacket_long'),'glitzer':dict(top='cocktail_dress',shoes='heels',garmentStyles=G(cocktail_dress='#e8e8e8',heels='#141416')),'sakko':dict(jacket='suit_jacket',top='silk_blouse',bottom='suit_trousers',shoes='heels',garmentStyles=suit)}}
H={'kurz':'short01','undercut':'culturalibre_hair_02','stachelig':'culturalibre_hair_05','lang':'long01','dutt':'elvs_reverse_french_braid_bun','buzz':'buzz'}
J=[]
def add(n,b,**k): J.append({'name':'av-'+n,'input':{**B,**b,**k,'name':'av'},'opt':{'animations':'none','detail':'medium'}})
for g,b in(('m',MB),('f',FB)):
    for o,k in O[g].items(): add(f'{g}-o-{o}',b,hair='none',**k)
    base=dict(outfit='male_casualsuit06')
    for h,i in H.items(): add(f'{g}-h-{h}',b,hair=i,hairTint='#ffffff',hairColor='#e8e8e8',**base)
    for n,k in {'b-vollbart':dict(facialHair='short_beard',beardColor='#e8e8e8'),'b-stoppeln':dict(facialHair='stubble',beardColor='#3a2a20'),'a-sonnenbrille':dict(accessories=['sunglasses']),'a-brille':dict(accessories=['aviators']),'a-ohrring':dict(earrings='big_hoops'),'a-stud':dict(earrings='studs'),'a-kopfhoerer':dict(accessories=['headphones']),'a-cap':dict(hat='baseball_cap'),'a-hut':dict(hat='fedora01')}.items(): add(f'{g}-{n}',b,hair='none',**{**base,**k})
for i in range(4): json.dump(J[i::4],open(f'v{i}.json','w'))
print(len(J))
