"""Musik von WUCHTKRONE: Taiko, Koto, Shamisen und Shakuhachi treffen auf Orchester und Elektro. Rahmen aus funkelfall-src/tools/musik.py.
   python3 musik.py [name ...]"""
import os, sys, json
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D+'/../../funkelfall-src/tools'); os.environ.setdefault('TMP_MUS','/tmp/w/mus_wk')
import musik as M; from musik import *
M.OUT=D+'/../../sendemast-sumo/assets/musik'; os.makedirs(M.OUT, exist_ok=True); M.SONGS.clear(); song=M.song
KOTO,SHAM,SHAKU,TAIKO,TIMP,STR,CHOR,HORN,TRP,FL=107,106,77,116,47,48,52,60,56,73
def taiko(s,ch,bars,pat,start=0,v=100,lo=41,hi=48):   # O gross, o klein, x Rand
    for b in range(bars):
        p=pat[b%len(pat)]
        for i,c in enumerate(p):
            if c!='.': s.note(ch,{'O':lo,'o':hi,'x':hi+12}[c],start+b*s.b+i*s.b/len(p),.5,v*(1 if c=='O' else .78 if c=='o' else .5)+random.uniform(-6,6))
# Leitmotiv der Krone: 1 5 6 5 | 3 2 1 -6 ... taucht ueberall auf
@song
def menue():
    s=Song(92,62,MIN); A=['1','6','3','7','1','6','4','5']; B=['6','7','1','1','4','6','5','5']
    s.inst(0,SHAKU,104,58,85);s.inst(1,STR,78,64,80);s.inst(2,KOTO,92,82,60);s.inst(3,32,96,64,25);s.inst(4,HORN,86,48,75);s.inst(5,TAIKO,104,64,60);s.inst(6,CHOR,60,70,95);s.inst(9,0,84,64,45)
    a="1:1.5 5:.5 6:1 5:1|3:1 2:.5 3:.5 1:2|5:1.5 6:.5 +1:1 6:1|5:3 r:1|+1:1.5 6:.5 5:1 6:1|3:1 5:.5 3:.5 2:2|1:1 2:.5 3:.5 5:1 3:1|2:3 r:1"
    b="+1:1 +3:1 +2:1 +1:1|+2:1.5 +1:.5 5:2|+3:1.5 +2:.5 +1:1 6:1|+1:3 r:1|6:1 5:.5 6:.5 +1:1 +2:1|+3:1 +2:1 +1:1 6:1|5:2 6:1 5:1|5:3 r:1"
    for k,(P,m,ch) in enumerate([(A,a,0),(A,a,4),(B,b,0),(A,a,4)]):
        t=k*32; s.mel(ch,m,t,62 if ch==4 else 74,92); comp(s,2,P,t,'arp8',62,70,60,82); comp(s,1,P,t,'pad',62,54); bass(s,3,P,t,'half',38); 
        if k>=2: comp(s,6,P,t,'pad',62,50)
        if k: taiko(s,5,8,['O...o..oO.o.o...','O...o..oO.o.oooo'],t,92 if k==2 else 80)
        drums(s,8,{'g':'....x.......x...','r':'x...x...x...x...'} if k else {'g':'x...............'},t,.6)
    s.len=128; return s
@song
def kirsch():
    s=Song(112,60,MAJ); A=['1','6','4','5','1','6','2','5']; B=['4','5','3','6','4','5','1','5']
    s.inst(0,SHAM,104,54,45);s.inst(1,STR,66,64,70);s.inst(2,KOTO,96,84,50);s.inst(3,32,102,64,20);s.inst(4,SHAKU,100,46,70);s.inst(5,TAIKO,106,64,45);s.inst(6,FL,80,76,60);s.inst(9,0,90,64,30)
    a="1:.5 1:.5 5:1 6:.5 5:.5 3:1|2:.5 3:.5 5:.5 3:.5 2:.5 1:.5 r:1|6:.5 6:.5 +1:1 6:.5 5:.5 3:.5 5:.5|2:3 r:1|1:.5 1:.5 5:1 6:.5 5:.5 6:.5 +1:.5|+2:.5 +1:.5 6:.5 5:.5 6:1 r:1|5:.5 3:.5 2:.5 3:.5 5:1 6:1|5:3 r:1"
    b="+1:1.5 +2:.5 +1:1 6:1|+2:1.5 +3:.5 +2:1 +1:1|+3:1 +2:.5 +1:.5 +2:1 6:1|+1:3 r:1|+1:1 6:.5 5:.5 6:1 +1:1|+2:1 +1:.5 6:.5 5:1 3:1|5:.5 6:.5 5:.5 3:.5 2:.5 3:.5 1:1|r:4"
    for k,(P,m,ch) in enumerate([(A,a,0),(A,a,4),(B,b,0),(A,a,4),(B,b,6)]):
        t=k*32; s.mel(ch,m,t,72,96); 
        if ch!=0: s.mel(0,m,t,60,58)
        comp(s,2,P,t,'arp16',60,58,64,86); comp(s,1,P,t,'pad',60,48) if k>1 else None; bass(s,3,P,t,'bounce'); taiko(s,5,8,['O..o..o.O..oo.o.','O..o..o.O.o.oooo'],t,96); drums(s,8,{'h':'x.xxx.xxx.xxx.xx','W':'..x..x....x..x..','s':'....o.......o...'},t,.76)
    s.len=160; return s
@song
def frost():
    s=Song(100,57,MIN); A=['1','6','3','7','4','6','5','5']; B=['6','7','3','1','4','7','1','1']
    s.inst(0,9,92,60,90,20);s.inst(1,STR,84,64,90);s.inst(2,46,88,84,85);s.inst(3,32,98,64,30);s.inst(4,SHAKU,104,50,90);s.inst(5,TAIKO,110,64,70);s.inst(6,CHOR,74,64,110);s.inst(9,0,84,64,55)
    a="5:2 6:1 5:1|3:1.5 2:.5 1:2|5:1 +1:1 +2:1 +1:1|7:3 r:1|+1:1.5 6:.5 5:1 4:1|3:1 5:1 6:1 +1:1|7:1.5 6:.5 5:2|5:3 r:1"
    b="+1:1 +3:1.5 +2:.5 +1:1|+2:1.5 +1:.5 7:2|+3:1 +5:1 +3:1 +2:1|+1:3 r:1|6:1 +1:1 +2:1 +1:1|7:1 5:1 7:1 +2:1|+1:4|r:4"
    for k,(P,m,ch) in enumerate([(A,a,4),(A,a,0),(B,b,4),(A,a,4),(B,b,0)]):
        t=k*32; s.mel(ch,m,t,69,92); s.mel(0,m,t,81,50) if ch==4 and k else None; comp(s,2,P,t,'arp16',57,58,60,84); comp(s,1,P,t,'pad',57,58); comp(s,6,P,t,'pad',57,46) if k>1 else None; bass(s,3,P,t,'half',33)
        taiko(s,5,8,['O.....o.O...o.o.','O.....o.O.o.ooxx'],t,100); drums(s,8,{'h':'x.x.x.x.x.x.x.x.','s':'....x.......x...','g':'..o...o...o...o.'} if k else {'g':'..o...o...o...o.'},t,.62)
    s.len=160; return s
@song
def glut():
    s=Song(140,50,MIN); A=['1','1','6','7','1','1','4','5']; B=['6','6','7','7','1','1','5','5']
    s.inst(0,TRP,96,54,45);s.inst(1,STR,90,64,55);s.inst(2,29,62,38,35);s.inst(3,34,106,64,10);s.inst(4,HORN,100,78,55);s.inst(5,TAIKO,120,64,45);s.inst(6,SHAM,96,46,40);s.inst(9,0,104,64,25)
    a="1:.5 1:.5 r:.5 5:.5 6:1 5:1|3:.5 2:.5 1:1 r:.5 -7:.5 1:1|6:.5 6:.5 r:.5 +1:.5 6:1 5:1|7:1 5:1 7:1 r:1|+1:.5 +1:.5 r:.5 6:.5 5:1 3:1|5:.5 3:.5 2:.5 3:.5 1:2|4:1 5:.5 6:.5 +1:1 6:1|5:3 r:1"
    b="+1:1.5 6:.5 +1:1 +3:1|+2:1.5 +1:.5 6:2|+2:1.5 7:.5 +2:1 +4:1|+3:1.5 +2:.5 7:2|+5:1 +3:1 +2:1 +1:1|+3:1 +1:1 5:2|7:1 +2:1 7:1 5:1|5:3 r:1"
    for k,(P,m,ch) in enumerate([(A,a,6),(A,a,0),(B,b,4),(A,a,0),(B,b,0)]):
        t=k*32; s.mel(ch,m,t,62 if ch==4 else 74,100); s.mel(6,m,t,62,62) if ch!=6 else None; comp(s,1,P,t,'str8',62,64); comp(s,2,P,t,'pad',50,54,45,62) if k else None; bass(s,3,P,t,'drive',38)
        taiko(s,5,8,['O.oO..oOO.oO.oo.','O.oO..oOO.o.oooo'],t,112); drums(s,8,{'k':'X...X...X...X...','s':'....X.......X..x','h':'x.xxx.xxx.xxx.xx','x':'x.......x.......'},t,.82)
    s.len=160; return s
@song
def riff():
    s=Song(126,55,DOR); A=['1','7','1','4','1','7','3','5']; B=['3','7','4','1','3','7','4','5']
    s.inst(0,75,104,56,55);s.inst(1,STR,74,64,65);s.inst(2,KOTO,88,84,45);s.inst(3,32,104,64,18);s.inst(4,SHAM,102,44,45);s.inst(5,TAIKO,112,64,50);s.inst(6,HORN,84,72,65);s.inst(9,0,92,64,30)
    a="1:.75 2:.25 3:.5 5:.5 6:1 5:.5 3:.5|2:.75 1:.25 -7:.5 2:.5 1:1 r:1|5:.75 6:.25 7:.5 +1:.5 7:.5 6:.5 5:1|6:2 4:1 r:1|+1:.75 7:.25 6:.5 5:.5 6:1 +1:1|+2:.5 +1:.5 7:.5 6:.5 5:1 2:1|3:.75 5:.25 6:.5 5:.5 3:1 2:1|5:3 r:1"
    b="5:1 +3:1.5 +2:.5 +1:1|+2:1 7:1 5:2|6:1 +1:1.5 7:.5 6:1|5:3 r:1|+3:1 +5:1.5 +3:.5 +2:1|+1:1 7:1 +2:2|+1:.5 7:.5 6:1 4:1 6:1|5:3 r:1"
    for k,(P,m,ch) in enumerate([(A,a,0),(A,a,4),(B,b,6),(A,a,0),(B,b,0)]):
        t=k*32; s.mel(ch,m,t,67 if ch==6 else 79,96); s.mel(4,m,t,67,56) if ch!=4 and k else None; comp(s,2,P,t,'arp8',55,64,60,80); comp(s,1,P,t,'pad',55,52); bass(s,3,P,t,'latin',31); taiko(s,5,8,['O..o..o.O.o...oo','O..o..o.Oxoxoooo'],t,102); drums(s,8,{'h':'x.oxx.oxx.oxx.ox','s':'....x.......x...','w':'..x...x...x...x.'},t,.78)
    s.len=160; return s
@song
def neon():
    s=Song(128,57,MIN); A=['1','6','3','7','1','6','4','5']; B=['6','7','1','3','6','7','5','5']
    s.inst(0,81,84,60,60,30);s.inst(1,89,76,64,90,40);s.inst(2,SHAM,92,86,50);s.inst(3,38,104,64,12);s.inst(4,KOTO,104,48,60);s.inst(5,TAIKO,104,64,40);s.inst(6,54,70,64,90);s.inst(9,0,104,64,28)
    a="1:.5 5:.5 r:.5 5:.5 6:.5 5:.5 3:.5 5:.5|+1:1 6:.5 5:.5 3:1 r:1|5:.5 +1:.5 r:.5 +1:.5 +2:.5 +1:.5 6:.5 +1:.5|7:2 5:1 r:1|+1:.5 +3:.5 r:.5 +2:.5 +1:.5 6:.5 5:.5 6:.5|+1:1 6:.5 5:.5 6:2|4:.5 5:.5 6:.5 +1:.5 6:1 4:1|5:3 r:1"
    b="+3:1.5 +2:.5 +1:1 +3:1|+2:1.5 +1:.5 7:2|+1:1 +3:1 +5:1 +3:1|+2:3 r:1|+3:.5 +2:.5 +1:.5 6:.5 +1:1 +3:1|+4:.5 +3:.5 +2:.5 7:.5 +2:2|+2:1 7:1 5:1 7:1|5:3 r:1"
    for k,(P,m,ch) in enumerate([(A,a,4),(A,a,0),(B,b,0),(A,a,4),(B,b,0)]):
        t=k*32; s.mel(ch,m,t,69,94); s.mel(2,m,t,57,60) if ch==0 else None; comp(s,1,P,t,'pad',57,60); comp(s,6,P,t,'stab',57,54,60,76); bass(s,3,P,t,'drive',33,96)
        drums(s,8,{'k':'X...X...X...X...','p':'....X.......X...','h':'..x...x...x...x.','m':'xoxoxoxoxoxoxoxo','o':'..o...o...o...o.'},t,.88); taiko(s,5,8,['................','............oooo'],t,90)
    s.len=160; return s
@song
def stern():
    s=Song(108,59,MIN); A=['1','6','7','3','4','6','7','5']; B=['6','7','1','1','4','3','6','7']
    s.inst(0,SHAKU,104,54,95);s.inst(1,STR,88,64,90);s.inst(2,46,84,84,85);s.inst(3,43,98,64,30);s.inst(4,HORN,98,72,80);s.inst(5,TAIKO,114,64,65);s.inst(6,CHOR,84,64,110);s.inst(8,14,74,64,90);s.inst(9,0,90,64,50)
    a="1:1.5 5:.5 6:1 5:1|+1:1.5 6:.5 5:2|7:1 +2:1 +1:1 7:1|5:3 r:1|6:1.5 +1:.5 +2:1 +1:1|+3:1.5 +2:.5 +1:1 6:1|7:1.5 6:.5 5:1 7:1|5:3 r:1"
    b="+3:2 +2:1 +1:1|+2:2 +4:1 +2:1|+3:1 +5:1.5 +3:.5 +2:1|+1:3 r:1|+4:1.5 +3:.5 +1:1 6:1|+3:1.5 +2:.5 +1:1 5:1|6:1 +1:1 +3:1 +1:1|+2:3 r:1"
    for k,(P,m,ch) in enumerate([(A,a,0),(A,a,4),(B,b,4),(A,a,0),(B,b,4)]):
        t=k*32; s.mel(ch,m,t,59 if ch==4 else 71,96); s.mel(0,m,t,71,54) if ch==4 else None; comp(s,2,P,t,'arp16',59,58,60,84); comp(s,1,P,t,'pad',59,64); comp(s,6,P,t,'pad',59,58) if k else None; bass(s,3,P,t,'half',35); taiko(s,5,8,['O...o.o.O..oo.o.','O...o.o.O.oooooo'],t,108); [s.note(8,71,t+i*8,3,70) for i in range(4)]
        drums(s,8,{'k':'X.......X.x.....','s':'....x.......x...','r':'x...x...x...x...'} if k else {'r':'x...x...x...x...'},t,.7)
    s.len=160; return s
@song
def boss():
    s=Song(152,50,HMI); A=['1','1','6','6','4','4','5','5']; B=['1','b2','1','b2','6','4','5','5']
    s.inst(0,TRP,100,54,50);s.inst(1,STR,96,64,50);s.inst(2,HORN,96,78,50);s.inst(3,34,108,64,10);s.inst(4,30,52,40,30);s.inst(5,TAIKO,124,64,50);s.inst(6,CHOR,88,64,80);s.inst(7,SHAM,96,46,40);s.inst(9,0,110,64,25)
    a="1:.5 1:.5 5:1 6:.5 5:.5 3:1|2:.5 3:.5 2:.5 -7:.5 1:2|6:.5 6:.5 +1:1 +2:.5 +1:.5 6:1|5:.5 6:.5 5:.5 3:.5 4:2|+1:.5 7:.5 6:.5 4:.5 6:1 +1:1|+3:.5 +2:.5 +1:.5 6:.5 +1:2|7:1 +2:1 +4:1 +2:1|7:.5 6:.5 5:.5 4:.5 5:2"
    b="5:1 +1:1 +3:1 +2:1|b2:.5 4:.5 b2:.5 4:.5 6:2|+1:1 +3:1 +5:1 +3:1|b+2:1 6:1 4:2|+1:1 6:.5 +1:.5 +3:1 +1:1|+4:1 +3:.5 +1:.5 6:2|+2:.5 7:.5 5:.5 7:.5 +2:1 +4:1|7:3 r:1"
    for k,(P,m,ch) in enumerate([(A,a,7),(A,a,0),(B,b,2),(A,a,0),(B,b,0)]):
        t=k*32; s.mel(ch,m.replace('b+2','+2'),t,62 if ch==2 else 74,104); s.mel(7,m.replace('b+2','+2'),t,62,64) if ch!=7 else None; comp(s,1,P,t,'str8',62,74); comp(s,6,P,t,'pad',62,64) if k>1 else None; comp(s,4,P,t,'pad',50,52,45,62) if k else None; bass(s,3,P,t,'drive',38,102)
        taiko(s,5,8,['O.oOo.oOO.oOo.oo','OooOo.oOOoo.oooo'],t,118); drums(s,8,{'k':'X.x.X.x.X.x.X.xx','s':'....X.......X...','h':'x.x.x.x.x.x.x.x.'},t,.86); s.note(9,49,t,1,100)
    s.len=160; return s
JI=[(0,TRP,104,56,60),(1,STR,96,64,80),(2,KOTO,100,80,70),(3,32,100,64,20),(5,TAIKO,122,64,60),(6,CHOR,90,64,100),(9,0,96,64,40)]
jingle=M.jingle
jingle('sieg',126,62,MAJ,[(0,"1:.5 1:.5 5:.5 6:.5 +1:1 6:.5 +1:.5|+2:1 +1:.5 +2:.5 +3:2|+1:4",62,106),(1,"1,3,5:4|5,7,+2:4|1,3,5,+1:4",62,82),(6,"1,3,5:4|5,7,+2:4|1,3,5,+1:4",62,70),(2,"1:.25 3:.25 5:.25 +1:.25 5:.25 +1:.25 +3:.25 +5:.25 +1:2|r:4|+1:.25 +2:.25 +3:.25 +5:.25 ++1:3",62,92),(3,"1:4|5:4|1:4",38,100),(5,"1:1 5:.5 5:.5 1:1 5:.5 5:.5|1:1 5:.5 5:.5 5:.25 5:.25 5:.25 5:.25 5:.5 5:.5|1:4",41,112)],13,JI)
jingle('verloren',88,60,MIN,[(2,"5:1 3:.5 2:.5 1:2|-6:1 -5:3",72,88),(1,"1,3,5:4|1,3,5:4",60,66),(3,"1:4|1:4",36,86),(5,"1:4|1:2 r:2",38,90)],8,JI)
import subprocess as _s; _r=_s.run; M.subprocess.run=lambda a,**k:_r(['72k' if x=='96k' else x for x in a],**k)
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as ex: r=dict(ex.map(M.make, sys.argv[1:] or list(M.SONGS)))
    json.dump(r,open(M.OUT+'/laengen.json','w')); print(json.dumps(r))
