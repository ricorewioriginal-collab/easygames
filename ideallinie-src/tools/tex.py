"""Texturen: CC0 (Poly Haven, ambientCG) aus vorhandenen Spielen + selbst erzeugter Asphalt"""
import numpy as np, glob, os
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter as gf
R=os.path.abspath(os.path.dirname(__file__)+'/../..'); O=R+'/ideallinie/assets/tex/'; W=R+'/pride-city/assets/world/'; Z=R+'/zotik/tex/'; T=glob.glob('/tmp/assets/dgreen*/package/src/lib/assets')[0]
def sv(im,n,q=84): im.save(O+n+'.webp',quality=q,method=6)
rng=np.random.default_rng(4); N=1024
# Asphalt: Splittkoerner als periodisches Voronoi
from scipy.spatial import cKDTree
pt=rng.random((26000,2)); a=np.concatenate([pt+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); m=((a>-.03)&(a<1.03)).all(1); idx=np.tile(np.arange(26000),9)[m]; tr=cKDTree(a[m])
gx,gy=np.meshgrid(np.arange(N)/N,np.arange(N)/N); d,i=tr.query(np.c_[gx.ravel(),gy.ravel()],k=2); edge=(d[:,1]-d[:,0]).reshape(N,N)*N; cell=idx[i[:,0]].reshape(N,N)
h=np.clip(edge/3,0,1)**.6*(.55+.45*rng.random(26000)[cell]); h=gf(h,.7,mode='wrap')
def fn(s,seed): return (lambda x:(x-x.mean())/x.std())(gf(np.random.default_rng(seed).standard_normal((N,N)),s,mode='wrap'))
base=.26+.10*(rng.random(26000)[cell]-.5)+.10*(h-.5)+.018*fn(40,1)+.012*fn(9,2)
tint=1+.05*(rng.random((26000,3))[cell]-.5); col=np.clip(base[...,None]*tint*[1.0,.99,.97],0,1); sv(Image.fromarray((col*255).astype('u1')),'asphalt',86)
def normal(h,s): gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0); n=np.dstack([-gx*s,gy*s,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return Image.fromarray(((n*.5+.5)*255).astype('u1'))
sv(normal(gf(h,.8,mode='wrap'),1.6),'asphalt_n',88)
# Rauschkarte (Makro R, Pfuetzen G, Fein B, Risse A->eigene)
ma=.5+.16*fn(70,5)+.10*fn(22,6); pu=.5+.2*fn(38,7)+.08*fn(12,8); fi=.5+.2*fn(3,9); sv(Image.fromarray((np.clip(np.dstack([ma,pu,fi]),0,1)*255).astype('u1')),'noise',90)
fl=rng.normal(0,1,(512,512,3)); fl[...,2]=3.2; fl/=np.linalg.norm(fl,axis=2,keepdims=True); Image.fromarray(((fl*.5+.5)*255).astype('u1')).save(O+'flakes.webp',quality=92)
def cp(src,n,size=None,q=82,f=None):
    im=Image.open(src); im=im.convert('RGBA' if im.mode in('RGBA','LA','P') else 'RGB'); 
    if size: im=im.resize((size,size) if isinstance(size,int) else size,Image.LANCZOS)
    if f: im=f(im)
    sv(im,n,q)
for a,b in dict(grass='grass',sand='sand',paving='paving',fac018='fac0',fac019='fac1',fac020='fac2').items(): cp(W+a+'_col.jpg',b); cp(W+a+'_nor.jpg',b+'_n')
for i in(18,19,20): cp(W+f'fac0{i}_emi.jpg',f'fac{i-18}_e')
for a in('rock','forest','snow','mud','stone','plaster','grass'): 
    b={'grass':'dry'}.get(a,a); cp(Z+a+'_d1k.jpg',b); cp(Z+a+'_n1k.jpg',b+'_n',512)
cp(W+'water_nor.jpg','water_n'); cp(W+'palm_frond.png','leaf_palm',(256,1024)); cp(W+'palm_bark_col.jpg','bark_palm',256)
for a in('ash','aspen','oak','pine'): cp(f'{T}/leaves/{a}_color.png','leaf_'+a,512)
for a in('oak','birch','pine'): cp(f'{T}/bark/{a}_color_1k.jpg','bark_'+a,512)
for f in glob.glob('/tmp/work/tree/*.png'):
    n=os.path.basename(f)[:-4]
    if n!='t':
        im=np.asarray(Image.open(f).convert('RGBA')).astype('f'); al=im[...,3:]; c=im[...,:3]*(al>128); w=(al>128).astype('f'); 
        # Farbe in transparente Bereiche ziehen (keine dunklen Raender)
        for s in(2,6,20): b=np.dstack([gf(c[...,k],s) for k in range(3)]); bw=gf(w[...,0],s)[...,None]; c=np.where(w>0,c,b/np.maximum(bw,1e-3)); w=np.maximum(w,(bw>1e-3)*1.)
        sv(Image.fromarray(np.dstack([np.clip(c,0,255),al]).astype('u1')),'imp_'+n,85)
