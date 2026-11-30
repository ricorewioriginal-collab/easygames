# Färbt die KAI-Textur nach dem Zotik-Master-Sheet um: Augen grün, Tunika -> braune Lederweste, Rock/Hüfte -> dunkle Hose, weiße Beine -> dunkle Hose
import json, struct, numpy as np, sys
from PIL import Image, ImageDraw
D=sys.argv[1]; g=json.load(open(D+'/scene.gltf')); B=open(D+'/'+g['buffers'][0]['uri'],'rb').read()
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=g['accessors'][i]; bv=g['bufferViews'][a['bufferView']]; n=NC[a['type']]; dt=np.dtype(CT[a['componentType']]).newbyteorder('<')
    off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',0) or dt.itemsize*n
    raw=np.frombuffer(B,dtype=np.uint8,count=st*(a['count']-1)+dt.itemsize*n,offset=off)
    out=np.lib.stride_tricks.as_strided(raw,shape=(a['count'],dt.itemsize*n),strides=(st,1)).copy().view(dt).reshape(a['count'],n)
    if a.get('normalized'): out=out.astype(np.float32)/np.iinfo(dt).max
    return out
skin=g['skins'][0]; jn=[g['nodes'][j]['name'] for j in skin['joints']]
def grp(name):
    n=name.split(':')[-1].rsplit('_',1)[0]
    if n in('Head','HeadTop_End','Neck'): return 'head'
    if 'UpLeg' in n or n.endswith('Leg'): return 'leg'
    if 'Foot' in n or 'Toe' in n: return 'foot'
    if n=='Hips': return 'hips'
    if 'Spine' in n or 'Shoulder' in n: return 'torso'
    if n.endswith('Arm') and 'Fore' not in n: return 'uarm'
    if 'ForeArm' in n or n.endswith('Hand'): return 'farm'
    return 'other'
G=[grp(n) for n in jn]
BACK=lambda r: True
tex=Image.open(D+'/textures/Material_0_baseColor.jpeg').convert('RGB'); W,H=tex.size
masks={k:Image.new('L',(W,H),0) for k in ('head','leg','hips','torso','uarm','farm','foot')}
dr={k:ImageDraw.Draw(m) for k,m in masks.items()}
for mesh in g['meshes']:
    for pr in mesh['primitives']:
        A=pr['attributes']; uv=acc(A['TEXCOORD_0']); J=acc(A['JOINTS_0']); Wt=acc(A['WEIGHTS_0']); idx=acc(pr['indices']).ravel()
        P=acc(A['POSITION']); lo,hi=P.min(0),P.max(0); span=hi-lo; ax=int(np.argmax(span))
        dom=np.array([G[int(J[i][np.argmax(Wt[i])])] for i in range(len(J))])
        for t in range(0,len(idx),3):
            a,b,c=idx[t:t+3]; k=dom[a] if dom[a] in (dom[b],dom[c]) else dom[b]
            if P[[a,b,c]].mean(0)[0]<-.42: continue   # Schwanz (hinter dem Körper) bleibt wie er ist
            if k=='head' and P[[a,b,c]].mean(0)[0]>=.45: dr[k].polygon([(uv[v][0]*W,uv[v][1]*H) for v in (a,b,c)],fill=255)   # nur Gesicht vorn (Augen)
            if k in dr and k!='head':
                dr[k].polygon([(uv[v][0]*W,uv[v][1]*H) for v in (a,b,c)],fill=255)
hsv=np.asarray(tex.convert('HSV')).astype(np.float32); Hh,S,V=hsv[...,0],hsv[...,1],hsv[...,2]
M={k:np.asarray(m).astype(np.float32)/255 for k,m in masks.items()}
blue=np.clip((S-60)/50,0,1)*((Hh>120)&(Hh<190))
white=np.clip((60-S)/40,0,1)*np.clip((V-120)/60,0,1)
# Augen (Kopf, blau) -> grün
we=M['head']*blue*np.clip((S-110)/30,0,1); Hh=Hh-64*we
# Tunika/Ärmel (Rumpf, Oberarm, blau) -> braunes Leder (Farbton ~22/255*360=30°)
blue2=np.clip((S-45)/30,0,1)*((Hh>115)&(Hh<195))
wt=np.clip(M['torso']+M['uarm']+M['farm'],0,1)*blue2; Hh=Hh*(1-wt)+18*wt; S=S*(1-wt)+S*.75*wt; V=V*(1-wt)+V*.62*wt
# Hüfte/Rock (blau) und Beine (weiß) -> dunkle Hose (Schiefer-Anthrazit)
wl=np.clip(M['hips']*blue,0,1)   # Beine färbt make-zotik-fox.mjs über Vertexfarben (UV teilt sich die Fläche mit der Schwanzspitze); Hh=Hh*(1-wl)+165*wl; S=S*(1-wl)+40*wl; V=V*(1-wl)+np.minimum(V,90)*.55*wl
out=np.stack([Hh%256,np.clip(S,0,255),np.clip(V,0,255)],-1).astype(np.uint8)
Image.fromarray(out,'HSV').convert('RGB').save(sys.argv[2],quality=92)
print({k:round(float(v.mean()),3) for k,v in M.items()})
