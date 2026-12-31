import json,sys
B=dict(attractiveness=.75,proportions=.6,expression='neutral',makeup=0,teeth='teeth_base',tongue=False,speechShapes=False,faceShapes=True,restPose='A',eyebrows='eyebrow007',detail='medium',carry='none',weapon='none',earrings='none',african=0,asian=0,caucasian=1,outfit='none',top='none',jacket='none',bottom='none',hat='none',accessories=[],tattoos=[],facialHair='none',eyelashes='eyelashes01',gender=1,age=.5,muscle=.55,weight=.45,height=.55,outfitTint='#ffffff',shoes='combat_boots')
F=dict(gender=0,makeup=.25,age=.44,eyelashes='eyelashes02',eyebrows='eyebrow010',weight=.44,muscle=.5,height=.5,breastSize=.5)
KH='#b7a27a';RED='#8e2320';HUT='#7a5a38'
def look(d,top='uniform_camp_shirt',bottom='baggy_jeans',hut=None,tuch=None,shirt=KH,hose=RED):
    g={top:dict(pattern='solid',color=shirt,color2='#e8dcc0'),bottom:dict(color='#8a8a8a')}
    a=list(d.pop('acc',[]))
    if hut: d['hat']=hut[0]
    if hut and hut[0]!='fedora01': g[hut[0]]=dict(pattern='jersey',color=hut[1],color2=hut[2] if len(hut)>2 else '#2e2014')
    if tuch: a.append('neck_scarf'); g['neck_scarf']=dict(pattern='solid',color=tuch,color2='#f4e8d0')
    return {**d,'top':top,'bottom':bottom,'accessories':a,'garmentStyles':g}
C={
'mandy':look({**F,'seed':301,'age':.47,'hair':'long01','hairTint':'#e9cb85','eyes':'blue','makeup':.75,'eyeMakeup':'winged','breastSize':.62},top='tank_top',shirt='#c9b68e',tuch='#e24a8a'),
'ronny':look(dict(seed=302,age=.56,hair='short03',hairTint='#6e4c2e',eyes='brown',muscle=.62,weight=.55,facialHair='stubble',beardColor='#4a3220',height=.64),tuch=None),
'gisela':look({**F,'seed':303,'age':.78,'hair':'toigo_curled_under_bob','hairTint':'#d9d4cf','eyes':'grey','makeup':.5,'earrings':'pearl_drops'},hut=('fedora01','#e0d4b8','#5a4632'),tuch='#9c1f1c'),
'kev':look(dict(seed=304,age=.44,african=.55,caucasian=.45,hair='afro01',hairTint='#2a1c14',eyes='brown',weight=.38,acc=['sunglasses']),top='camp_shirt'),
'bodo':look(dict(seed=305,age=.7,hair='short02',hairTint='#8a7d70',eyes='blue',weight=.8,muscle=.42,facialHair='full_beard',beardColor='#8a8078',height=.56),hut=('fedora01','#7a5a38','#2e2014')),
'chantal':look({**F,'seed':306,'age':.47,'african':1,'caucasian':0,'hair':'braid01','hairTint':'#17110f','eyes':'darkbrown','makeup':.6,'earrings':'big_hoops','height':.62,'weight':.38},tuch='#e8a020'),
'hanno':look(dict(seed=307,age=.62,hair='short01',hairTint='#3a2a20',eyes='green',weight=.62,facialHair='goatee',beardColor='#3a2a20'),tuch='#f0ece0'),
'svenja':look({**F,'seed':308,'age':.5,'hair':'ponytail01','hairTint':'#b8743c','eyes':'green','height':.55}),
'moritz':look(dict(seed=309,age=.5,hair='culturalibre_hair_05',hairTint='#b5512c',eyes='bluegreen',weight=.5,facialHair='mustache_stubble',beardColor='#a04a2a'),hut=('baseball_cap','#3f5a34','#26361f')),
'tamara':look({**F,'seed':310,'age':.52,'asian':.7,'caucasian':.3,'hair':'toigo_inverted_bob','hairTint':'#17141a','eyes':'darkbrown','muscle':.68,'weight':.4},top='tank_top',shirt='#8f8a5c',tuch=None),
'dieter':look(dict(seed=311,age=.72,african=1,caucasian=0,hair='buzz',hairColor='#4a4642',eyes='blackbrown',weight=.72,facialHair='short_beard',beardColor='#5a5550'),hut=('fedora01','#5a4028','#201610')),
'lia':look({**F,'seed':312,'age':.42,'african':.45,'caucasian':.35,'asian':.2,'hair':'waves','hairColor':'#20140f','eyes':'brownlight','makeup':.4,'height':.46},tuch='#7a4ac8'),
'anna':look({**F,'seed':321,'age':.45,'hair':'culturalibre_hair_02','hairTint':'#5a3a24','eyes':'brownlight'},tuch='#9c1f1c'),
'jule':look({**F,'seed':322,'age':.5,'hair':'elvs_french_braid_variation','hairTint':'#d8b36a','eyes':'blue','height':.58},hut=None),
'amira':look({**F,'seed':323,'age':.47,'caucasian':.6,'asian':.2,'african':.2,'hair':'culturalibre_hair_01','hairTint':'#1c1310','eyes':'darkbrown'}),
'ben':look(dict(seed=324,age=.47,hair='short04',hairTint='#7a5636',eyes='blue',height=.62)),
'leo':look(dict(seed=325,age=.45,african=.9,caucasian=.1,hair='buzz',hairColor='#15100d',eyes='darkbrown',muscle=.58)),
'can':look(dict(seed=326,age=.52,caucasian=.8,asian=.2,hair='short01',hairTint='#1a1310',eyes='brown',facialHair='short_beard',beardColor='#1a1310'),tuch='#9c1f1c'),
'lotte':{**F,'seed':331,'age':.54,'hair':'toigo_blunt_bob','hairTint':'#6b3a1f','eyes':'green','makeup':.6,'height':.55,'top':'silk_blouse','jacket':'suit_jacket','bottom':'suit_trousers','shoes':'loafers','accessories':['fine_pendant'],'garmentStyles':{'silk_blouse':dict(color='#f2e8d8'),'suit_jacket':dict(color='#1f5a44'),'suit_trousers':dict(color='#d8c8a4'),'loafers':dict(color='#4a2e1c')}},
'mats':dict(seed=332,age=.58,hair='short02',hairTint='#3a2a1a',eyes='brown',height=.63,facialHair='stubble',beardColor='#3a2a1a',top='uniform_camp_shirt',jacket='suit_jacket',bottom='suit_trousers',shoes='combat_boots',accessories=['watch_silver'],garmentStyles={'uniform_camp_shirt':dict(pattern='solid',color='#f4f1ea',color2='#f4f1ea'),'suit_jacket':dict(color='#2c3a58'),'suit_trousers':dict(color='#c4b08a')}),
'doc':dict(seed=333,age=.72,african=.6,caucasian=.4,hair='short02',hairTint='#b8b2aa',eyes='darkbrown',facialHair='goatee',beardColor='#c0bab2',weight=.52,top='uniform_camp_shirt',bottom='baggy_jeans',accessories=['belt'],hat='baseball_cap',garmentStyles={'uniform_camp_shirt':dict(pattern='solid',color='#eeeae0',color2='#c23a34'),'baggy_jeans':dict(color='#8a8a8a'),'baseball_cap':dict(pattern='jersey',color='#b02a26',color2='#ffffff')}),
'kalle':dict(seed=334,age=.62,hair='short03',hairTint='#a88a5c',eyes='lightblue',muscle=.62,weight=.6,height=.7,facialHair='full_beard',beardColor='#a07e50',top='uniform_camp_shirt',bottom='baggy_jeans',accessories=['utility_belt'],hat='fedora01',garmentStyles={'uniform_camp_shirt':dict(pattern='solid',color='#5e6438',color2='#3a4022'),'baggy_jeans':dict(color='#8a8a8a')}),
}
AN='idle,crouch,walk,walk_slouch,run,jump,jump_air,hit_front,stumble_recover,knockdown,death_backward,get_up_face_up,pick_up,put_down,use_press,push,carry_idle,carry_walk,tread_water,swim_freestyle,swim_breaststroke,ladder_up,ledge_hang,ledge_climb_up,talk_gestures,look_around,wave,cheer,laugh,laugh_hard,cry,clap,point,thumbs_up,bow,dance_groove,dance_bounce,handshake,sit_down,sit_idle,stand_up,lie_down,sleep,sweep,lean_wall,phone_call,paddle_canoe,paddle_kayak,drive_suv,sit_suv_passenger,skydive,parachute_glide,dive_into_water,climb_out_of_water,roll_forward,fall'.split(',')
if __name__=='__main__':
    ids=sys.argv[1].split(',') if sys.argv[1] not in ('all','x') else list(C)
    J=[{'name':i,'input':{**B,**C[i],'name':i},'opt':{'animations':'none','detail':'medium'}} for i in ids]
    if len(sys.argv)>3: J=[{'name':'mv_m','input':{**B,**C['ben'],'name':'mv_m'},'opt':{'animations':AN,'detail':'low'}},{'name':'mv_f','input':{**B,**C['anna'],'name':'mv_f'},'opt':{'animations':AN,'detail':'low'}}]
    json.dump(J,open(sys.argv[2],'w'))
