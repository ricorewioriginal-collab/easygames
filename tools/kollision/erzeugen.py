import json,base64,numpy as np,cv2
from scipy.ndimage import label
d=json.load(open('koll.json'));M0=d['meta'];C=M0['c'];N=960;Q=.25;X0,Z0=-400.,-260.;W,H=int(812/Q),int(604/Q)
occ=np.zeros((H,W),bool);hoch=np.zeros((H,W),bool);bad=np.zeros((H,W),bool);seen=np.zeros((H,W),bool)
un=lambda s:np.unpackbits(np.frombuffer(base64.b64decode(s),np.uint8),bitorder='little').reshape(N,N)[::-1].astype(np.uint8)
for t in sorted(d['t'],key=lambda t:-(t['b']>0.05)):
    a=un(t['m'])&un(t['m2']);h=un(t['m3']);k=lambda m:m.reshape(N//2,2,N//2,2).max((1,3)).astype(bool)
    a,h=k(a),k(h);gh=np.array(t['gh']).reshape(121,121).T;g=cv2.resize(gh.astype(np.float32)[:120,:120],(480,480),interpolation=cv2.INTER_NEAREST);g2=cv2.resize(gh.astype(np.float32)[1:,1:],(480,480),interpolation=cv2.INTER_NEAREST);fl=(abs(g-t['b'])<.25)&(abs(g2-t['b'])<.25)
    x=int(round((t['x']-60-X0)/Q));z=int(round((t['z']-60-Z0)/Q))
    ys=slice(max(0,z),min(H,z+480));xs=slice(max(0,x),min(W,x+480));s=(slice(ys.start-z,ys.stop-z),slice(xs.start-x,xs.stop-x))
    new=~seen[ys,xs]&fl[s]; occ[ys,xs]|=a[s]&new;hoch[ys,xs]|=h[s]&new;bad[ys,xs]|=~fl[s]&~seen[ys,xs];seen[ys,xs]|=new
I=lambda v,o:int(round((v-o)/Q))
def fill(m,x0,x1,z0,z1,e=0,v=True): m[max(0,I(z0-e,Z0)):max(0,I(z1+e,Z0)),max(0,I(x0-e,X0)):max(0,I(x1+e,X0))]=v
cov=np.zeros((H,W),bool);blk=np.zeros((H,W),bool)
for c in C:
    fill(cov,c[0],c[1],c[2],c[3],.35)
    if (c[4]<0 or c[4]>=.5) and c[5]<0: fill(blk,c[0],c[1],c[2],c[3],.34)
frei=np.zeros((H,W),bool)
for r in M0['roads']+[[-90,-39,90,-29],[-90,29,90,39],[-39,-29,-29,29],[29,-29,39,29],[-24,139.5,148,148.5],[-24,185.5,148,194.5],[55.5,40,64.5,139],[3.5,144,12.5,190],[107.5,144,116.5,190],[137,52,145,139]]: fill(frei,r[0],r[2],r[1],r[3],.3)
fill(frei,-160,-86,-32,36);fill(frei,200,402,105,335);fill(frei,-400,160,214,246);fill(frei,153,205,18,27)  # Fest (Saison), Isla (Gelaende), Bahn, Steg
def rund(x,z,r): fill(frei,x-r,x+r,z-r,z+r)
for q in M0['haus']: rund(q[0],q[1],2.2)
for i in M0['inter']:
    if i[3] in('door','exit','bus','game') or 'door' in i[3]: rund(i[0],i[1],1.3)
    else: rund(i[0],i[1],.5)
for s in M0['sp']: rund(s[0],s[1],.9);rund(s[2],s[3],.8)
f=occ&~cov&~frei;f=cv2.morphologyEx(f.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3)));n,l,s,_=cv2.connectedComponentsWithStats(f,connectivity=8);R=[]
for k in range(1,n):
    x,y,w,h,a=s[k]
    if a<3: continue
    m=l[y:y+h,x:x+w]==k
    if a/(w*h)>.72 or max(w,h)<=5: R.append((x,y,x+w,y+h));continue
    m=m.copy()
    while m.any():
        yy,xx=np.unravel_index(np.argmax(m),m.shape);x2=xx
        while x2<w and m[yy,x2]: x2+=1
        y2=yy
        while y2<h and m[y2,xx:x2].all(): y2+=1
        # auch hochkant versuchen
        y3=yy
        while y3<h and m[y3,xx]: y3+=1
        x3=xx
        while x3<w and m[yy:y3,x3].all(): x3+=1
        if (y3-yy)*(x3-xx)>(y2-yy)*(x2-xx): x2,y2=x3,y3
        m[yy:y2,xx:x2]=False
        if (y2-yy)*(x2-xx)>=2: R.append((x+xx,y+yy,x+x2,y+y2))
def rect(r):
    o=[]
    for a,b,c in((r[0],r[2],X0),(r[1],r[3],Z0)):
        u,v=c+a*Q,c+b*Q;e=min(.22,(v-u-.16)/2);o+=[round(u+e,2),round(v-e,2)]
    return o+[3. if hoch[r[1]:r[3],r[0]:r[2]].mean()>.12 else 1.2]
K=[rect(r) for r in R]
def nahe(k):  # duenne Fassadenstreifen direkt an einer vorhandenen Wand weglassen
    if min(k[1]-k[0],k[3]-k[2])>.4: return False
    return any((c[4]<0 or c[4]>1.2) and c[5]<0 and c[0]-.62<k[0] and c[1]+.62>k[1] and c[2]-.62<k[2] and c[3]+.62>k[3] and max(c[1]-c[0],c[3]-c[2])>3 for c in C)
K=[k for k in K if not nahe(k)]
def reach(b):
    lab,_=label(~b);sp=lab[I(41,Z0),I(20,X0)];return lab==sp
r0=reach(blk);T=[(i[0],i[1],max(.8,i[2]-.3),'i') for i in M0['inter'] if not i[4]]+[(w[0],w[1],.8,'w') for w in M0['walk']+M0['stadt']]+[(h[0],h[1],1.,'h') for h in M0['haus']]+[(s[0],s[1],.8,'s') for s in M0['sp']]
def ok(r,t): a=slice(I(t[1]-t[2],Z0),I(t[1]+t[2],Z0)+1);b=slice(I(t[0]-t[2],X0),I(t[0]+t[2],X0)+1);return r[a,b].any()
T=[t for t in T if ok(r0,t)]
for it in range(8):
    b=blk.copy()
    for k in K: fill(b,k[0],k[1],k[2],k[3],.34)
    r=reach(b);lost=[t for t in T if not ok(r,t)];print('Runde',it,'Kisten',len(K),'verloren',len(lost),lost[:6])
    if not lost: break
    K=[k for k in K if not any(k[0]-2.5<t[0]<k[1]+2.5 and k[2]-2.5<t[1]<k[3]+2.5 for t in lost)]
tr=r0&~r&~b;lb,nn=label(tr);sz=np.bincount(lb.ravel())[1:];print('eingeschlossen >6m2:',[(round(X0+np.argwhere(lb==i+1)[0][1]*Q),round(Z0+np.argwhere(lb==i+1)[0][0]*Q),int(z*Q*Q)) for i,z in enumerate(sz) if z*Q*Q>6])
json.dump(K,open('kollision.json','w'),separators=(',',':'));print(len(K),len(open('kollision.json').read()))
im=np.zeros((H,W,3),np.uint8)+25;im[blk]=(80,50,25);im[occ]=(150,150,150)
for k in K: cv2.rectangle(im,(I(k[0],X0),I(k[2],Z0)),(I(k[1],X0),I(k[3],Z0)),(60,60,255) if k[4]>2 else (60,200,255),1)
cv2.imwrite('bake.png',im)
