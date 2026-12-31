"""Verkehrsautos: 'Generic passenger car pack' (Comrade1280, CC BY 4.0) aus pride-city/assets/cars -> ein Netz + Atlas je Auto"""
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from carlib import *; from PIL import Image
SRC=os.path.abspath(os.path.dirname(__file__)+'/../../pride-city/assets/cars/'); OUT='/tmp/work/raw'
ATL=os.path.abspath(os.path.dirname(__file__)+'/../../ideallinie/assets/cars/')
for nm in sys.argv[1:]:
    A=read_glb(f'{SRC}/{nm}.glb'); atlas=np.zeros((512,1024,3),'f'); P=[];N=[];F=[];K=[];U=[];b=0; seen={}
    for a in A:
        m=bpy.data.materials[a['mat']]; k=3 if m.name.startswith('Glass') else 1 if m.name.startswith('Optics') else 2 if m.name.startswith('Whe') else 0
        uv=a['uv'].copy()
        if k<3 and k not in seen:
            seen[k]=1; im=[n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.outputs[0].links and any(l.to_socket.name=='Base Color' or l.to_node.type in('MIX','MIX_RGB') for l in n.outputs[0].links)] or [n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE']
            im=im[0]; w,h=im.size; px=np.empty(w*h*4,'f'); im.pixels.foreach_get(px); px=px.reshape(h,w,4)[:,:,:3]; px=np.clip(px,0,1)
            if k==0:
                mx=px.max(2); mn=px.min(2); s=(mx-mn)/(mx+1e-3); mask=np.clip((s-.25)/.35,0,1)*(mx>.05); px=np.dstack([mx,mask,np.zeros_like(mx)])
            sz=(512,512) if k==0 else (256,256); t=np.asarray(Image.fromarray((px*255).astype('u1')).resize(sz))/255.
            x0,y0={0:(0,0),1:(512,0),2:(512,256)}[k]; atlas[y0:y0+sz[1],x0:x0+sz[0]]=t
        if k<3:
            uv=uv-np.floor(uv.min(0)+1e-3) if (uv.min()<-.01 or uv.max()>1.01) else uv; uv=np.clip(uv,.002,.998)
            uv=uv*({0:[.5,1],1:[.25,.5],2:[.25,.5]}[k])+{0:[0,0],1:[.5,0],2:[.5,.5]}[k]
        P.append(a['p']);N.append(a['n']);F.append(a['f']+b);K.append(np.full(len(a['p']),k));U.append(uv);b+=len(a['p'])
    p,n,f,k,uv=map(np.concatenate,(P,N,F,K,U)); print(nm,len(f),p.min(0).round(2),p.max(0).round(2),seen,flush=True)
    c=(p.min(0)+p.max(0))/2; c[1]=p[:,1].min(); p=p-c
    Image.fromarray((atlas[::-1]*255).astype('u1')).save(f'{ATL}/t_{nm}.webp',quality=82)
    with open(f'{OUT}/t_{nm}.bin','wb') as fh:
        for a in(p.astype('<f4'),n.astype('<f4'),k.astype('u1'),np.full(len(p),255,'u1'),f.astype('<u4'),uv.astype('<f4')): q=a.tobytes(); fh.write(q+b'\0'*(-len(q)%4))
    json.dump(dict(min=p.min(0).tolist(),max=p.max(0).tolist(),parts=[dict(name='body',nv=len(p),nf=len(f),off=0,uv=1)]),open(f'{OUT}/t_{nm}.json','w'))
