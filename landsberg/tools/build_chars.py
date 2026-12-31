"""Rocketbox-Avatare (MIT) + Animationen -> kompakte Binärdateien für das Spiel.
Aufruf: python3 build_chars.py <FBX2glTF> <Rocketbox/Assets> <liste.txt> <tmp> <out>"""
import sys,os,json,struct,subprocess,glob,re
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
CONV,ASSETS,LIST,TMP,OUT=sys.argv[1:6]
os.makedirs(TMP,exist_ok=True);os.makedirs(OUT,exist_ok=True)
side=lambda s:[f'{s} Clavicle',f'{s} UpperArm',f'{s} Forearm',f'{s} Hand']
leg=lambda s:[f'{s} Thigh',f'{s} Calf',f'{s} Foot',f'{s} Toe0']
BONES=['Bip01']+['Bip01 '+b for b in ['Pelvis','Spine','Spine1','Spine2','Neck','Head',*side('L'),*side('R'),*leg('L'),*leg('R')]]
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class GLB:
    def __init__(s,p):
        b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+n]);s.b=b[28+n:]
        for x in s.j['nodes']: x['name']=x.get('name','').replace('Bip02','Bip01')  # Kinder-Skelett heißt Bip02
        s.parent={c:i for i,x in enumerate(s.j['nodes']) for c in x.get('children',[])}
        s.name={x.get('name'):i for i,x in enumerate(s.j['nodes'])}
    def acc(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];t=np.dtype(CT[a['componentType']]);c=NC[a['type']]
        o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0)
        if st and st!=t.itemsize*c:
            return np.stack([np.frombuffer(s.b,t,c,o+k*st) for k in range(a['count'])])
        return np.frombuffer(s.b,t,a['count']*c,o).reshape(-1,c)
def qmat(q):
    x,y,z,w=q
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def world(g,i):
    n=g.j['nodes'][i];m=np.eye(4);m[:3,:3]=qmat(n.get('rotation',[0,0,0,1]))*np.array(n.get('scale',[1,1,1]));m[:3,3]=n.get('translation',[0,0,0])
    return world(g,g.parent[i])@m if i in g.parent else m
def conv(p,anim=False):
    o=os.path.join(TMP,re.sub(r'\W+','_',os.path.basename(p).split('.')[0]))
    if not os.path.exists(o+'.glb'): subprocess.run([CONV,'-b','--anim-framerate','bake30','-i',p,'-o',o],capture_output=True,check=True)
    return GLB(o+'.glb')
def avatar(p):
    name=os.path.basename(p)[:-4];g=conv(p);nodes=g.j['nodes']
    def keep(i):
        while nodes[i].get('name') not in BONES: i=g.parent[i]
        return BONES.index(nodes[i]['name'])
    mi=next(i for i,x in enumerate(nodes) if 'skin' in x);sk=g.j['skins'][nodes[mi]['skin']]
    ibm=g.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    jm=np.stack([world(g,j)@ibm[k] for k,j in enumerate(sk['joints'])]);remap=np.array([keep(j) for j in sk['joints']])
    td=os.path.join(os.path.dirname(p),'../Textures');big=2 if name=='Male_Adult_09' else 1
    A=Image.new('RGBA',(1024*big,1024*big),(128,128,128,255));P=[];N=[];U=[];J=[];W=[];I=[];off=0
    slot={'body':(0,0,.5),'head':(.5,0,.5),'opacity':(0,.5,.25)}
    for pr in g.j['meshes'][nodes[mi]['mesh']]['primitives']:
        mat=g.j['materials'][pr['material']]['name'];kind=next((k for k in slot if k in mat.lower()),'body');sx,sy,ss=slot[kind]
        f=sorted(glob.glob(td+f'/*_{kind}_color.tga'))
        if f:
            im=Image.open(f[0]);im=im.convert('RGBA' if kind=='opacity' else 'RGB').convert('RGBA');A.paste(im.resize((int(ss*A.width),)*2,Image.LANCZOS),(int(sx*A.width),int(sy*A.width)))
        a={k:g.acc(v) for k,v in pr['attributes'].items()};w=a['WEIGHTS_0'].astype(float);w/=np.maximum(w.sum(1,keepdims=True),1e-6);j=a['JOINTS_0'].astype(int)
        M=np.einsum('vk,vkab->vab',w,jm[j]);pos=np.einsum('vab,vb->va',M[:,:3,:3],a['POSITION'])+M[:,:3,3];nor=np.einsum('vab,vb->va',M[:,:3,:3],a['NORMAL'])
        uv=a['TEXCOORD_0'].astype(float);uv=uv-np.floor(np.clip(uv,-8,8)-1e-6*(uv==1));uv=np.clip(uv,.002,.998)*ss+[sx,sy]
        # Gewichte auf reduzierte Knochen zusammenfassen
        jj=remap[j];wn=np.zeros((len(w),len(BONES)));np.add.at(wn,(np.arange(len(w))[:,None],jj),w)
        top=np.argsort(-wn,1)[:,:4];tw=np.take_along_axis(wn,top,1);tw/=tw.sum(1,keepdims=True)
        P.append(pos);N.append(nor);U.append(uv);J.append(top);W.append(tw);I.append(g.acc(pr['indices']).ravel()+off);off+=len(pos)
    P,N,U,J,W,I=[np.concatenate(x) for x in(P,N,U,J,W,I)]
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
    wq=np.round(W*255).astype(int);wq[:,0]+=255-wq.sum(1)
    rest=[]
    for b in BONES:
        i=g.name[b];m=world(g,i);par=None
        k=g.parent.get(i)
        while k is not None and nodes[k].get('name') not in BONES:k=g.parent.get(k)
        l=np.linalg.inv(world(g,k))@m if k is not None else m
        rest.append([BONES.index(nodes[k]['name']) if k is not None else -1,*l.T.ravel().round(6).tolist()])
    with open(f'{OUT}/{name}.bin','wb') as f:
        for x in(np.round(P*16000).astype('<i2'),np.round(U*65535).astype('<u2'),I.astype('<u2'),np.round(N*127).astype('i1'),J.astype('u1'),wq.astype('u1')): f.write(x.tobytes())
    A.save(f'{OUT}/{name}.webp',quality=88 if big==2 else 82,method=4)
    return name,dict(v=len(P),i=len(I),rest=rest,h=round(float(P[:,1].max()),3))
def clip(p):
    g=conv(p,True);a=g.j['animations'][0];n=len(g.acc(a['samplers'][0]['input']));dur=float(g.acc(a['samplers'][0]['input'])[-1,0]);T={}
    n=max(len(g.acc(s['input'])) for s in a['samplers']);dur=max(float(g.acc(s['input'])[-1,0]) for s in a['samplers'])
    idx=np.arange(0,n,2)
    if idx[-1]!=n-1: idx=np.append(idx,n-1)
    Q=np.zeros((len(BONES),len(idx),4));Q[:,:,3]=1;pos=np.zeros((len(idx),3))
    for i,b in enumerate(BONES):
        Q[i]=g.j['nodes'][g.name[b]].get('rotation',[0,0,0,1])
    pos[:]=g.j['nodes'][g.name['Bip01']]['translation']
    for c in a['channels']:
        nm=g.j['nodes'][c['target']['node']].get('name');v=g.acc(a['samplers'][c['sampler']]['output'])
        if len(v)!=n: v=np.repeat(v[:1],n,0)
        if nm in BONES and c['target']['path']=='rotation':Q[BONES.index(nm)]=v[idx]
        if nm=='Bip01' and c['target']['path']=='translation':pos=v[idx].astype(float)
    k=np.linspace(0,1,len(idx))[:,None];drift=pos[-1]-pos[0];drift[1]=0;speed=float(np.hypot(drift[0],drift[2])/max(dur,.01))
    pos=pos-k*drift;pos[:,[0,2]]-=pos[:,[0,2]].mean(0)
    for t in range(1,len(idx)): Q[:,t]*=np.where((Q[:,t]*Q[:,t-1]).sum(-1,keepdims=True)<0,-1,1)
    return os.path.basename(p).split('.')[0].lower(),dict(n=len(idx),dur=round(dur,3),speed=round(speed,3)),np.round(Q*32767).astype('<i2').tobytes()+np.round(pos*8000).astype('<i2').tobytes()
files=[l.strip() for l in open(LIST) if l.strip().endswith('.fbx')]
with ThreadPoolExecutor(4) as ex:
    av=dict(ex.map(avatar,[ASSETS+'/'+f.split('/',1)[1] for f in files if '/Avatars/' in f]))
    cl=list(ex.map(clip,[ASSETS+'/'+f.split('/',1)[1] for f in files if '/Animations/' in f]))
buf=b'';C={}
for n,m,b in cl: m['o']=len(buf);C[n]=m;buf+=b
open(f'{OUT}/anims.bin','wb').write(buf)
json.dump(dict(bones=BONES,avatars=av,clips=C),open(f'{OUT}/chars.json','w'),separators=(',',':'))
for n,c in C.items(): print(n,c['n'],c['dur'],c['speed'])
print({k:(v['v'],v['i']//3,v['h']) for k,v in av.items()})
