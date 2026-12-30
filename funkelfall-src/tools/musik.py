"""Komponiert die Musik als MIDI, spielt sie mit FluidSynth (FluidR3 GM, MIT) ein und schneidet nahtlose Schleifen.
   python3 musik.py [name ...]"""
import struct, subprocess, sys, os, random
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../funkelfall/assets/musik'); TMP = os.environ.get('TMP_MUS', '/tmp/w/mus'); os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
MAJ=[0,2,4,5,7,9,11]; MIN=[0,2,3,5,7,8,10]; LYD=[0,2,4,6,7,9,11]; DOR=[0,2,3,5,7,9,10]; MIX=[0,2,4,5,7,9,10]; HMI=[0,2,3,5,7,8,11]
PPQ=480
class Song:
    def __init__(s, bpm, root, scale, beats=4): s.bpm=bpm; s.root=root; s.sc=scale; s.b=beats; s.ev=[]; s.len=0; s.prog={}; s.cc=[]
    def deg(s, d, base):  # Stufe 1.. -> Ton
        acc=0; 
        while d[0] in '+-#b':
            acc += {'+':12,'-':-12,'#':1,'b':-1}[d[0]]; d=d[1:]
        n=int(d)-1; return base+acc+12*(n//7)+s.sc[n%7]
    def note(s, ch, p, t, d, v): s.ev.append((t, d, ch, max(0,min(127,int(p))), max(1,min(127,int(v)))))
    def inst(s, ch, prog, vol=100, pan=64, rev=50, cho=10): s.prog[ch]=prog; s.cc.append((ch,vol,pan,rev,cho))
    def mel(s, ch, text, t0, base, v=92, leg=.92, hum=5):
        t=t0
        for tok in text.replace('|',' ').split():
            d,l=tok.split(':'); l=eval(l) if '/' in l else float(l)
            if d!='r':
                for q in d.split(','): s.note(ch, s.deg(q,base), t, l*leg, v+random.uniform(-hum,hum)+(5 if abs(t%s.b)<.01 else 0))
            t+=l
        if s.b*round((t-t0)/s.b)!=round(t-t0,4) and not getattr(s,'j',0): print('! Takt',t-t0,text[:30])
        return t
    def chord(s, c, base):  # "1", "5/7" (Bass), "6m7" -> Stufen gestapelt
        c=c.split('/')[0]; seven=len(c)>1 and c[-1]=='7'; d=int((c[:-1] if seven else c).lstrip('b#')); off=(-1 if c[0]=='b' else 1 if c[0]=='#' else 0); st=[d,d+2,d+4]+([d+6] if seven else []); return [s.deg(str(x),base)+off for x in st]
    def bassn(s, c, base): d=c.split('/')[-1]; d=d[:-1] if len(d)>1 and d[-1]=='7' and d[0] not in 'b#' else d; off=(-1 if d[0]=='b' else 1 if d[0]=='#' else 0); return s.deg(d.lstrip('b#'),base)+off
def voicing(ns, lo, hi):
    o=[]
    for n in ns:
        while n<lo: n+=12
        while n>=lo+12 and n>hi: n-=12
        o.append(n)
    return sorted(o)
DR={'k':36,'s':38,'h':42,'o':46,'c':49,'t':45,'T':48,'r':51,'p':39,'m':70,'w':76,'W':77,'S':37,'g':54,'b':69,'q':64,'Q':63,'x':75}
def drums(s, bars, pats, start=0, vel=1.0, ch=9):
    for b in range(bars):
        for k,p in pats.items():
            n=len(p)
            for i,c in enumerate(p):
                if c!='.': s.note(ch, DR[k], start+b*s.b+i*s.b/n, .1, (112 if c=='X' else 84 if c=='x' else 52)*vel+random.uniform(-6,6))
def comp(s, ch, prog, start, style, base=60, v=66, lo=55, hi=74):
    for b,c in enumerate(prog):
        t=start+b*s.b; ns=voicing(s.chord(c,base),lo,hi)
        if style=='pad':
            for n in ns: s.note(ch,n,t,s.b*.98,v)
        elif style=='stab':  # Offbeat
            for i in range(s.b):
                for n in ns: s.note(ch,n,t+i+.5,.3,v+random.uniform(-4,4))
        elif style=='arp8':
            q=ns+[ns[0]+12]; pat=[0,1,2,3,2,1,2,1]
            for i in range(s.b*2): s.note(ch,q[pat[i%8]%len(q)],t+i*.5,.55,v+(8 if i%4==0 else 0)+random.uniform(-4,4))
        elif style=='arp16':
            q=ns+[n+12 for n in ns]; pat=[0,2,4,2,1,3,5,3,0,2,4,2,1,3,5,4]
            for i in range(s.b*4): s.note(ch,q[pat[i%16]%len(q)],t+i*.25,.3,v+(9 if i%4==0 else 0)+random.uniform(-4,4))
        elif style=='waltz':
            for i in range(1,s.b):
                for n in ns: s.note(ch,n,t+i,.45,v)
        elif style=='uke':
            for i,x in enumerate('x.xx.xx.' if s.b==4 else 'x.xx.x'):
                if x=='x':
                    for k,n in enumerate(ns): s.note(ch,n,t+i*.5+k*.02,.4,v+(8 if i%4==0 else -4)+random.uniform(-4,4))
        elif style=='str8':
            for i in range(s.b*2):
                for n in ns: s.note(ch,n,t+i*.5,.22,v+(14 if i in(0,3,6) else -8)+random.uniform(-3,3))
def bass(s, ch, prog, start, style, base=36, v=92):
    for b,c in enumerate(prog):
        t=start+b*s.b; r=s.bassn(c,base); 
        while r>50: r-=12
        f=r+7 if r+7<=55 else r-5
        P={'half':[(0,r,1.7),(2,f,1.7)],'walk':[(0,r,.9),(1,f,.9),(2,r+12,.9),(3,f,.9)],'bounce':[(0,r,.4),(1.5,r,.4),(2,f,.4),(3,r+12,.35),(3.5,f,.35)],'drive':[(i*.5,r if i%4!=3 else r+12,.4) for i in range(8)],'waltz':[(0,r,1.8)],'long':[(0,r,s.b*.95)],'latin':[(0,r,1.3),(1.5,f,.45),(2,r+12,.9),(3,f,.9)]}[style]
        for o,n,d in P: s.note(ch,n,t+o,d,v+random.uniform(-5,5))
def vlq(n):
    o=[n&127]; n>>=7
    while n: o.insert(0,(n&127)|128); n>>=7
    return bytes(o)
def write(s, path, reps):
    ev=[]
    for (ch,vol,pan,rev,cho) in s.cc:
        ev.append((0,0,bytes([0xC0|ch,s.prog[ch]])))
        for c,v in ((7,vol),(10,pan),(91,rev),(93,cho)): ev.append((0,0,bytes([0xB0|ch,c,v])))
    for r in range(reps):
        for t,d,ch,p,v in s.ev:
            a=int((t+r*s.len)*PPQ); e=int((t+r*s.len+d)*PPQ); ev.append((a,2,bytes([0x90|ch,p,v]))); ev.append((max(a+1,e),1,bytes([0x80|ch,p,0])))
    ev.sort(key=lambda x:(x[0],x[1])); tr=vlq(0)+b'\xff\x51\x03'+int(60e6/s.bpm).to_bytes(3,'big'); last=0
    for t,_,b in ev: tr+=vlq(t-last)+b; last=t
    tr+=vlq(PPQ*4)+b'\xff\x2f\x00'
    open(path,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,PPQ)+b'MTrk'+struct.pack('>I',len(tr))+tr)
SONGS={}
def song(f): SONGS[f.__name__]=f; return f
# Leitmotiv "Funkelfall": 5 +1 7 +1 | 5 3 ... taucht in jedem Stueck wieder auf
@song
def titel():
    s=Song(104,60+2,MAJ); A=['1','5/7','6','4','1/3','4','2','5']; B=['4','5','3','6','2','4','5','5']
    s.inst(0,11,96,58,70);s.inst(1,48,72,64,80);s.inst(2,46,80,80,70);s.inst(3,32,98,64,20);s.inst(4,73,92,50,70);s.inst(5,60,60,74,70);s.inst(9,0,84,64,40)
    mA="5:1 +1:1.5 7:.5 +1:1|5:2 3:1 5:1|6:1 +1:1.5 7:.5 +1:1|6:3 5:1|5:1 +3:1.5 +2:.5 +1:1|6:2 +1:1 +2:1|+4:1 +3:1 +2:1 +1:1|+2:3 r:1"
    mB="+1:1.5 7:.5 6:1 +1:1|7:1.5 6:.5 5:1 7:1|+3:1.5 +2:.5 7:1 5:1|6:3 +1:1|+4:1.5 +3:.5 +2:1 +1:1|6:1 +1:1 +2:1 +3:1|+2:4|5:1 6:1 7:1 r:1"
    for k,(P,m) in enumerate([(A,mA),(B,mB),(A,mA)]):
        t=k*32; s.mel(0,m,t,s.root,94); comp(s,1,P,t,'pad',60,58); comp(s,2,P,t,'arp8',60,62,60,79); bass(s,3,P,t,'half'); 
        if k: s.mel(4,m,t,s.root,78 if k==1 else 88)
        if k==2: comp(s,5,P,t,'pad',60,50,50,67)
        drums(s,8,{'k':'X.......x.x.....','s':'....x.......x...','h':'x.x.x.x.x.x.x.x.','g':'....o.......o...'} if k else {'g':'....x.......x...','m':'o.o.o.o.o.o.o.o.'},t,.8)
    s.len=96; return s
@song
def wiese():
    s=Song(126,60,MAJ); A=['1','1','4','1','2','5','1','5']; B=['4','5','3','6','2','5','1','1']; C=['6','6','4','4','1','1','5','5']
    s.inst(0,74,100,60,50);s.inst(1,24,82,40,40);s.inst(2,12,86,86,50);s.inst(3,32,102,64,15);s.inst(4,48,60,64,70);s.inst(5,56,70,74,50);s.inst(9,0,92,64,30)
    a="5:.5 +1:.5 r:.5 +1:.5 7:.5 +1:.5 +2:.5 +1:.5|5:1.5 3:.5 5:1 r:1|6:.5 +1:.5 r:.5 +1:.5 6:.5 5:.5 4:.5 6:.5|5:3 r:1|4:.5 6:.5 +2:1 +1:.5 7:.5 6:1|7:.5 +1:.5 +2:1 7:.5 6:.5 5:1|+1:1 5:.5 3:.5 5:1 +1:1|r:4"
    b="6:.5 +1:.5 +4:1 +3:.5 +1:.5 6:1|7:.5 +2:.5 +5:1 +4:.5 +2:.5 7:1|+3:1 7:.5 5:.5 7:1 +3:1|+1:3 r:1|+2:.5 +1:.5 6:.5 4:.5 6:1 +1:1|7:.5 6:.5 5:.5 7:.5 +2:1 7:1|+1:1.5 5:.5 +1:2|r:4"
    c="6:1.5 +1:.5 +3:1 +1:1|6:1 +3:1 +2:1 +1:1|+1:1.5 6:.5 4:1 6:1|+1:2 +2:2|+3:1.5 +1:.5 5:1 +1:1|+3:1 +5:1 +3:1 +1:1|+2:3 7:1|+2:2 5:1 r:1"
    for k,(P,m,ch) in enumerate([(A,a,0),(A,a,0),(B,b,2),(A,a,0),(C,c,5),(B,b,2)]):
        t=k*32; s.mel(ch,m,t,72 if ch!=5 else 60,96); comp(s,1,P,t,'uke',60,66); bass(s,3,P,t,'bounce'); 
        if k%2: s.mel(2 if ch!=2 else 0,m,t,72,60)
        if k>=2: comp(s,4,P,t,'pad',60,50)
        drums(s,8,{'k':'X..x..x.X..x....','s':'....x.......x..o','h':'x.xxx.xxx.xxx.xx','g':'....o.......o...','q':'..x..x....x..x..'},t,.86)
    s.len=192; return s
@song
def wald():
    s=Song(108,57,DOR); A=['1','4','1','4','6','5','1','1']; B=['3','7','4','1','6','4','5','5']
    s.inst(0,11,100,56,80,20);s.inst(1,108,92,84,70);s.inst(2,45,86,40,60);s.inst(3,32,104,64,20);s.inst(4,89,66,64,90);s.inst(5,71,92,58,70);s.inst(9,0,90,64,40)
    a="1:.75 3:.25 5:1 4:.5 5:.5 3:1|1:.5 2:.5 4:1 6:1 r:1|5:.75 7:.25 +1:1 7:.5 5:.5 4:1|5:3 r:1|+1:.75 7:.25 6:1 5:.5 4:.5 3:1|2:.5 4:.5 5:1 7:1 r:1|5:.5 4:.5 3:.5 2:.5 1:1 -7:1|1:3 r:1"
    b="5:1 7:1 +2:1 +1:1|7:1.5 5:.5 4:2|6:1 +1:1 +3:1 +2:1|+1:3 r:1|+3:.5 +2:.5 +1:.5 6:.5 +1:1 6:1|4:.5 6:.5 +1:1 6:1 4:1|5:1 7:1 +2:1 +4:1|+2:3 r:1"
    for k,(P,m,ch) in enumerate([(A,a,0),(A,a,5),(B,b,0),(A,a,5),(B,b,5)]):
        t=k*32; s.mel(ch,m,t,69,92); s.mel(1,m,t,57+12,48) if k>1 else None; comp(s,2,P,t,'arp8',57,72,57,74); comp(s,4,P,t,'pad',57,52); bass(s,3,P,t,'latin')
        drums(s,8,{'k':'X.....x.x.....x.','S':'....x..x....x...','m':'x.oxx.oxx.oxx.ox','w':'..x.......x.....','W':'......x.......x.'},t,.84)
    s.len=160; return s
@song
def bucht():
    s=Song(118,65,MAJ); A=['1','6','2','5','1','6','4','5']; B=['4','5','3','6','4','5','1','1']
    s.inst(0,114,104,60,50);s.inst(1,24,86,40,40);s.inst(2,12,88,86,50);s.inst(3,33,100,64,15);s.inst(4,75,86,74,60);s.inst(5,50,54,64,70);s.inst(9,0,96,64,30)
    a="3:.5 5:.5 r:.5 5:.5 6:.5 5:.5 r:.5 3:.5|+1:1.5 6:.5 5:1 3:1|4:.5 6:.5 r:.5 6:.5 +1:.5 6:.5 r:.5 4:.5|5:3 r:1|3:.5 5:.5 r:.5 5:.5 +1:.5 7:.5 r:.5 5:.5|+3:1.5 +1:.5 6:1 5:1|6:.5 +1:.5 r:.5 +1:.5 6:.5 5:.5 r:.5 4:.5|5:2 7:1 r:1"
    b="+1:1 6:.5 4:.5 6:1 +1:1|+2:1 7:.5 5:.5 7:1 +2:1|+3:1.5 +2:.5 7:1 5:1|+1:3 r:1|+4:.5 +3:.5 +1:.5 6:.5 +1:1 6:1|+5:.5 +4:.5 +2:.5 7:.5 +2:1 7:1|+1:1 5:.5 6:.5 +1:2|r:4"
    for k,(P,m,ch) in enumerate([(A,a,0),(A,a,4),(B,b,0),(A,a,0),(B,b,4)]):
        t=k*32; s.mel(ch,m,t,65,98); s.mel(2,m,t,77,56) if k in(2,3) else None; comp(s,1,P,t,'uke',60,64); comp(s,5,P,t,'pad',60,46); bass(s,3,P,t,'latin')
        drums(s,8,{'k':'X.......X.......','S':'x..x..x...x.x...','h':'x.xxx.xxx.xxx.xx','q':'..x...xx..x...xx','Q':'x...x...x...x...','b':'o.o.o.o.o.o.o.o.'},t,.86)
    s.len=160; return s
@song
def frost():
    s=Song(150,62,LYD,3); A=['1','2','1','2','6','3','2','2']; B=['4','5','3','6','2','5','1','1']; A=['1','5/7','6','3','2','1/3','2','5']
    s.inst(0,9,92,60,90,20);s.inst(1,46,92,40,80);s.inst(2,48,74,64,90);s.inst(3,32,92,64,30);s.inst(4,68,92,74,80);s.inst(5,14,64,64,90);s.inst(9,0,76,64,60)
    a="5:2 +1:1|7:2 5:1|6:1 5:1 3:1|5:3|2:1 3:1 5:1|+1:2 7:1|6:2 +2:1|7:3|5:2 +1:1|+2:2 7:1|+3:1 +2:1 +1:1|7:3|6:1 7:1 +1:1|+3:2 +1:1|+2:2 7:1|+1:3"
    b="6:2 +1:1|+2:2 7:1|7:1 +3:1 +2:1|+1:3|+2:1 +1:1 6:1|7:2 5:1|5:1 6:1 7:1|+1:3|6:2 +1:1|+2:2 +5:1|+3:1 +2:1 7:1|+1:3|6:1 +1:1 +2:1|7:2 +2:1|+1:3|r:3"
    for k,(P,m,ch) in enumerate([(A,a,0),(A,a,4),(B,b,0),(A,a,4),(B,b,4)]):
        t=k*48; Q=P+P; s.mel(ch,m,t,74,92); s.mel(0,m,t,74,58) if ch!=0 else None; comp(s,1,Q,t,'waltz',62,66,57,76); comp(s,2,Q,t,'pad',62,54); bass(s,3,Q,t,'waltz',38)
        s.mel(5,"5:12 "*2,t,74,40); drums(s,16,{'k':'X.....','g':'..o.o.','r':'x.x.x.'} if k else {'g':'o.o.o.'},t,.7)
    s.len=240; return s
@song
def glut():
    s=Song(138,57,HMI); A=['1','1','6','5','1','4','6','5']; B=['4','4','1','1','6','6','5','5']
    s.inst(0,56,96,56,45);s.inst(1,48,86,64,55);s.inst(2,25,80,36,35);s.inst(3,34,104,64,10);s.inst(4,68,92,78,55);s.inst(5,47,96,64,50);s.inst(9,0,104,64,25)
    a="1:.5 1:.5 3:.5 5:1 4:.5 3:1|2:.5 3:.5 4:.5 2:1 -7:.5 1:1|6:1 5:.5 4:.5 3:1 6:1|5:3 r:1|+1:.5 7:.5 +1:.5 5:1 3:.5 5:1|4:.5 6:.5 +1:.5 6:1 5:.5 4:1|3:1 4:.5 5:.5 6:1 +1:1|7:2 5:1 r:1"
    b="+1:1.5 6:.5 4:1 6:1|+1:1 +2:1 +3:1 +2:1|+1:1.5 5:.5 3:1 5:1|+1:3 r:1|+3:1 +2:.5 +1:.5 6:1 +1:1|6:.5 +1:.5 6:.5 5:.5 4:1 3:1|2:1 5:1 7:1 +2:1|7:3 r:1"
    for k,(P,m,ch) in enumerate([(A,a,0),(A,a,4),(B,b,0),(A,a,0),(B,b,4)]):
        t=k*32; s.mel(ch,m,t,69 if ch else 57+12,96); comp(s,1,P,t,'str8',57,62); comp(s,2,P,t,'stab',57,56); bass(s,3,P,t,'drive',33)
        drums(s,8,{'k':'X...X...X...X...','s':'....X.......X..x','h':'xxxxxxxxxxxxxxxx','T':'..............x.','x':'..x..x....x..x..'},t,.86)
        for b_ in (0,4): s.note(5,45,t+b_*4,1,96)
    s.len=160; return s
@song
def sterne():
    s=Song(116,64,LYD); A=['1','2','6','3','4','1/3','2','5']; B=['6','7','1','2','6','3','2','5']; A=['1','2','1','2','6','3','2','2']; B=['6','3','2','1','6','3','5','2']
    s.inst(0,81,70,60,70,30);s.inst(1,88,74,64,100,40);s.inst(2,10,76,86,80);s.inst(3,38,92,64,15);s.inst(4,11,96,48,80);s.inst(5,52,62,64,100);s.inst(9,0,86,64,35)
    a="5:1.5 6:.5 +1:1 +2:1|+3:1.5 +2:.5 7:2|5:1.5 6:.5 +1:1 +3:1|+2:3 r:1|+1:1 +3:1 +5:1 +3:1|+2:1 7:1 5:2|6:1.5 7:.5 +1:1 +2:1|+2:3 r:1"
    b="+3:1 +1:.5 6:.5 +1:1 +3:1|+2:1 7:.5 5:.5 7:1 +2:1|6:1 +2:1 +4:1 +2:1|+3:3 r:1|+5:1 +3:.5 +1:.5 +3:1 +5:1|+2:1 +3:.5 +2:.5 7:2|7:1 +2:1 +5:1 +4:1|+2:3 r:1"
    for k,(P,m,ch) in enumerate([(A,a,4),(A,a,0),(B,b,4),(A,a,0),(B,b,0)]):
        t=k*32; s.mel(ch,m,t,64,90); s.mel(2,m,t,76,54) if k>1 else None; comp(s,1,P,t,'pad',64,56); comp(s,2,P,t,'arp16',64,50,64,84); comp(s,5,P,t,'pad',64,44) if k>1 else None; bass(s,3,P,t,'drive' if k else 'long',40)
        drums(s,8,{'k':'X...X...X...X...','p':'....x.......x...','h':'..x...x...x...x.','m':'xoxoxoxoxoxoxoxo'} if k else {'m':'xoxoxoxoxoxoxoxo'},t,.8)
    s.len=160; return s
@song
def boss():
    s=Song(160,62,HMI); A=['1','1','6','6','4','4','5','5']; B=['1','b2','1','b2','4','6','5','5']
    s.inst(0,56,100,56,45);s.inst(1,48,92,64,45);s.inst(2,61,92,78,45);s.inst(3,34,106,64,10);s.inst(4,29,54,40,30);s.inst(5,47,110,64,50);s.inst(9,0,110,64,25)
    a="1:.5 r:.5 1:.5 3:.5 5:1 4:.5 3:.5|2:.5 3:.5 2:.5 -7:.5 1:2|6:.5 r:.5 6:.5 5:.5 4:1 3:1|4:.5 5:.5 6:1 +1:2|+1:.5 7:.5 6:.5 5:.5 6:1 4:1|4:.5 5:.5 6:.5 +1:.5 +2:1 +1:1|7:1 5:1 7:1 +2:1|+4:.5 +3:.5 +2:.5 7:.5 5:2"
    b="5:1 5:.5 6:.5 5:1 3:1|b2:1 4:1 6:2|5:1 +1:.5 7:.5 +1:1 5:1|b2:1 6:1 4:2|+1:.5 6:.5 4:.5 6:.5 +1:1 +4:1|+3:.5 +1:.5 6:.5 +1:.5 +3:2|+2:1 7:.5 5:.5 7:1 +2:1|5:4"
    for k,(P,m,ch) in enumerate([(A,a,0),(B,b,2),(A,a,0),(B,b,0)]):
        t=k*32; s.mel(ch,m,t,62,102); s.mel(2,m,t,50,78) if k>1 else None; comp(s,1,P,t,'str8',62,72); comp(s,4,P,t,'pad',50,52,45,62); bass(s,3,P,t,'drive',38,100)
        drums(s,8,{'k':'X.x.X.x.X.x.X.xx','s':'....X.......X...','h':'x.x.x.x.x.x.x.x.','t':'..............xx'},t,.9); [s.note(5,38 if i%2==0 else 45,t+i*4,1,108) for i in range(8)]; s.note(9,49,t,1,96)
    s.len=128; return s
def jingle(name, bpm, root, sc, parts, beats, insts):
    def f():
        s=Song(bpm,root,sc); [s.inst(*i) for i in insts]
        for ch,m,b,v in parts: s.mel(ch,m,0,b,v)
        s.len=beats; s.once=1; return s
    SONGS[name]=f
J=[(0,56,104,56,60),(1,48,90,64,80),(2,9,90,80,80),(3,32,100,64,20),(9,0,96,64,40)]
jingle('sieg',132,62,MAJ,[(0,"5:.5 5:.5 5:.5 +1:1.5 5:.5 +1:.5|+3:1 +2:.5 +1:.5 +2:1 7:1|+1:4",62,104),(1,"1,3,5:2 1,3,5:2|4,6,+1:2 5,7,+2:2|1,3,5,+1:4",62,80),(2,"r:2 +5:.5 +3:.5 +5:.5 +1:.5|r:4|+1:.25 +3:.25 +5:.25 ++1:3",62,90),(3,"1:2 1:2|4:2 5:2|1:4",38,100)],15,J)
jingle('verloren',96,60,MIN,[(2,"5:.5 4:.5 3:.5 2:.5|1:2",72,88),(1,"1,3,5:2|1,3,5:3",60,70),(3,"1:2 -5:1 1:2",36,90)],7,J)
def make(n):
    random.seed(n); s=SONGS[n](); once=getattr(s,'once',0); mid=f'{TMP}/{n}.mid'; wav=f'{TMP}/{n}.wav'; write(s,mid,1 if once else 3)
    subprocess.run(['fluidsynth','-ni','-F',wav,'-r','44100','-g','0.55','-R','1','-C','1','/usr/share/sounds/sf2/FluidR3_GM.sf2',mid],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    L=s.len*60/s.bpm; a=0 if once else L; d=L if once else L+.4; af='loudnorm=I=-17:TP=-1.5:LRA=11,aresample=44100'+(f',afade=t=out:st={L-1.4}:d=1.4' if once else '')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',f'{a:.6f}','-t',f'{d:.6f}','-i',wav,'-af',af,'-c:a','aac','-b:a','96k','-movflags','+faststart',f'{OUT}/{n}.m4a'],check=True); print(n,round(L,3),'s',os.path.getsize(f'{OUT}/{n}.m4a')//1024,'KB',flush=True); return n,round(L,4)
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    import json
    with ThreadPoolExecutor(8) as ex: r=dict(ex.map(make, sys.argv[1:] or list(SONGS)))
    print(json.dumps(r))
