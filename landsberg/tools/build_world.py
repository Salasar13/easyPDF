"""Amtliche Geodaten (LDBV Bayern, CC BY 4.0) + OpenStreetMap (ODbL) -> Weltdaten für das Spiel.
Aufruf: python3 build_world.py <raw> <out>     raw: dgm_*.tif dom/*.npy dop/*.jpg lod2_*.gml osm_*.xml
Koordinaten: x = Ost-640000, z = 5323000-Nord, y = Höhe-570 (Meter)."""
import sys,os,glob,gzip,json,math,re,colorsys
import xml.etree.ElementTree as ET
from collections import defaultdict
import numpy as np, tifffile, mapbox_earcut as earcut
from PIL import Image,ImageDraw
from pyproj import Transformer
from shapely.geometry import Polygon,Point,LineString,MultiPolygon,box
from shapely.ops import polygonize,unary_union,linemerge
from shapely.strtree import STRtree
from shapely import prepare,contains_xy
RAW,OUT=sys.argv[1:3];E0,N0,Y0,H=640000,5323000,570,2000
os.makedirs(OUT+'/tiles',exist_ok=True)
def save(n,b): open(f'{OUT}/{n}','wb').write(gzip.compress(b,9))
def blur(a,s):
    r=int(3*s+1);k=np.exp(-np.arange(-r,r+1)**2/(2*s*s));k/=k.sum();a=np.pad(a,r,mode='edge')
    a=np.apply_along_axis(lambda m:np.convolve(m,k,'valid'),0,a);return np.apply_along_axis(lambda m:np.convolve(m,k,'valid'),1,a)
def mosaic(f):
    m=np.zeros((4000,4000),'f4')
    for e in range(4):
        for n in range(4): m[(3-n)*1000:(4-n)*1000,e*1000:(e+1)*1000]=f(638+e,5321+n)
    return m
dgm=mosaic(lambda e,n:tifffile.imread(f'{RAW}/dgm_{e}_{n}.tif'))
p=np.pad(dgm,1,mode='edge');corner=(p[:-1,:-1]+p[1:,:-1]+p[:-1,1:]+p[1:,1:])/4   # 4001^2 auf ganzen Metern
T=corner[::2,::2]-Y0                                                              # 2001^2, 2 m
def ty(x,z):
    fx=min(max((x+H)/2,0),1999.999);fz=min(max((z+H)/2,0),1999.999);i,j=int(fx),int(fz);a,b=fx-i,fz-j
    return float((T[j,i]*(1-a)+T[j,i+1]*a)*(1-b)+(T[j+1,i]*(1-a)+T[j+1,i+1]*a)*b)
# ---------- OSM
tr=Transformer.from_crs(4326,25832,always_xy=True);N,W,R={},{},{}
for f in glob.glob(RAW+'/osm_*.xml'):
    for e in ET.parse(f).getroot():
        t={x.get('k'):x.get('v') for x in e.findall('tag')};i=e.get('id')
        if e.tag=='node':N[i]=(float(e.get('lon')),float(e.get('lat')),t)
        elif e.tag=='way':W[i]=([x.get('ref') for x in e.findall('nd')],t)
        elif e.tag=='relation':R[i]=([(m.get('type'),m.get('ref'),m.get('role')) for m in e.findall('member')],t)
ks=list(N);X,Y=tr.transform([N[k][0] for k in ks],[N[k][1] for k in ks])
P={k:(x-E0,N0-y) for k,x,y in zip(ks,X,Y)}
line=lambda w:[P[r] for r in W[w][0] if r in P]
BOX=box(-H,-H,H,H);polys=[]
for w,(r,t) in W.items():
    if t and len(r)>3 and r[0]==r[-1] and ('highway' not in t or t.get('area')=='yes'):
        g=Polygon(line(w)).buffer(0)
        if g.intersects(BOX): polys.append((g,t))
for i,(m,t) in R.items():
    if t.get('type')!='multipolygon': continue
    def rings(role):
        L=[LineString(line(r)) for ty_,r,ro in m if ty_=='way' and r in W and (ro==role or role=='outer' and ro=='') and len(line(r))>1]
        return L
    o=rings('outer')
    if not o: continue
    g=unary_union(list(polygonize(unary_union(o))))
    inn=list(polygonize(unary_union(rings('inner')))) if rings('inner') else []
    if inn: g=g.difference(unary_union(inn))
    if g.intersects(BOX): polys.append((g.buffer(0),t))
print('OSM',len(N),len(W),len(polys))
# ---------- Wasser
def raster(geoms,n,step):
    im=Image.new('1',(n,n));d=ImageDraw.Draw(im);s=lambda c:[((x+H)/step,(z+H)/step) for x,z in c]
    for g in geoms:
        for q in getattr(g,'geoms',[g]):
            if q.geom_type!='Polygon' or q.area<1: continue
            d.polygon(s(q.exterior.coords),fill=1)
            for h in q.interiors: d.polygon(s(h.coords),fill=0)
    return np.array(im)
water=[g for g,t in polys if t.get('natural')=='water' and t.get('water') not in('pool','basin')]
for w,(r,t) in W.items():
    if t.get('waterway') in('stream','canal') and t.get('tunnel') is None and len(line(w))>1:
        l=LineString(line(w))
        if l.intersects(BOX) and not any(g.contains(l) for g in water[:60]): water.append(l.buffer(4 if t['waterway']=='canal' else 1.6,cap_style=2))
wm=raster(water,2001,2);print('Wasserzellen',wm.sum())
lv=np.where(wm,T,0);k=wm.astype('f4');s=1.6;L=blur(lv,s)/np.maximum(blur(k,s),1e-3)      # geglätteter Wasserspiegel
dist=np.zeros(wm.shape,'f4');m=wm.copy()
for i in range(8):
    dist+=m;q=np.pad(m,1);m=q[1:-1,1:-1]&q[:-2,1:-1]&q[2:,1:-1]&q[1:-1,:-2]&q[1:-1,2:]
T2=np.where(wm,L-.35-np.minimum(dist*.42,2.6),T)
dl=wm.copy()
for i in range(2): q=np.pad(dl,1);dl=q[1:-1,1:-1]|q[:-2,1:-1]|q[2:,1:-1]|q[1:-1,:-2]|q[1:-1,2:]
lvl=np.where(dl,np.round((L-.12)*100)+2000,0).astype('<u2')
# ---------- Becken
pools=[]
for g,t in polys:
    if t.get('leisure')=='swimming_pool' and g.area>20:
        q=g if g.geom_type=='Polygon' else max(g.geoms,key=lambda a:a.area);c=q.simplify(.15)
        y=np.median([ty(*a) for a in c.exterior.coords]);public=-520<c.centroid.x<-300 and -680<c.centroid.y<-540
        if not public: continue
        d=3.8 if c.centroid.x<-440 else .5 if c.centroid.x>-350 else 1.6;pools.append(dict(p=[[round(a,2) for a in x] for x in c.exterior.coords[:-1]],y=round(float(y),2),d=d,a=round(c.area)))
        mk=raster([c.buffer(1)],2001,2);T2[mk]=y-d-.3;ap=raster([c.buffer(5)],2001,2)&~mk;T2[ap]=y-.06
print('Becken',[(q['a'],q['y'],q['p'][0]) for q in pools])
t16=np.round((T2+20)*100).astype('<i4');D=t16.copy();D[:,1:]-=t16[:,:-1];D[1:,0]-=t16[:-1,0]
D=D.astype('<i2').view('u1').reshape(-1,2);save('terrain.bin',D[:,0].tobytes()+D[:,1].tobytes())
save('water.bin',lvl.view('u1').reshape(-1,2).T.tobytes());T_old=T;T=T2
# ---------- Luftbild
dop=np.zeros((4000,4000,3),'u1')
for e in range(8):
    for n in range(8):
        im=Image.open(f'{RAW}/dop/{638000+e*500}_{5321000+n*500}.jpg').convert('RGB')
        im.resize((1024,1024),Image.LANCZOS).save(f'{OUT}/tiles/{e}_{7-n}.webp',quality=72,method=4)
        dop[(7-n)*500:(8-n)*500,e*500:e*500+500]=np.array(im.resize((500,500),Image.BOX))
Image.fromarray(dop).resize((2048,2048),Image.LANCZOS).save(f'{OUT}/overview.webp',quality=70)
# ---------- Gebäude
ns={'b':'http://www.opengis.net/citygml/building/1.0','b2':'http://www.opengis.net/citygml/building/2.0'}
bl=[(g,t) for g,t in polys if 'building' in t];tree=STRtree([g for g,_ in bl])
poi=[(Point(P[i]),t) for i,(_,_,t) in N.items() if i in P and any(k in t for k in('shop','amenity','tourism','office','craft')) and t.get('amenity') not in('bench','waste_basket','bicycle_parking','parking_entrance','parking','vending_machine','post_box','recycling','grit_bin','charging_station','telephone','hunting_stand','fountain','clock') and t.get('tourism') not in('information','viewpoint','picnic_site','artwork')]
pt=STRtree([p for p,_ in poi]);recs=[];chunks=defaultdict(lambda:dict(v=[],i=[],n=0));seen=set();bmask=[]
def newell(p):
    q=np.roll(p,-1,0);n=np.array([((p[:,1]-q[:,1])*(p[:,2]+q[:,2])).sum(),((p[:,2]-q[:,2])*(p[:,0]+q[:,0])).sum(),((p[:,0]-q[:,0])*(p[:,1]+q[:,1])).sum()]);l=np.linalg.norm(n);return n/l if l>1e-6 else None
def tri(rings,n):
    a=np.abs(n);ax=[(1,2),(2,0),(0,1)][int(a.argmax())];s=n[a.argmax()]>0
    pts=np.vstack(rings);idx=earcut.triangulate_float64(pts[:,ax].astype('f8'),np.cumsum([len(r) for r in rings]).astype('u4')).reshape(-1,3)
    if len(idx)==0:return idx
    c=np.cross(pts[idx[:,1]]-pts[idx[:,0]],pts[idx[:,2]]-pts[idx[:,0]]);f=(c@n)<0;idx[f]=idx[f][:,::-1];return idx
def loc(x): return x.split('}')[-1]
PASTEL=[(236,222,190),(240,228,205),(226,196,146),(233,208,160),(214,178,150),(222,190,178),(200,208,190),(208,214,216),(238,234,224),(230,214,176),(196,176,150),(224,170,130),(214,196,120),(190,200,205),(232,190,160)]
MODERN=[(238,236,230),(232,230,222),(240,238,234),(226,222,210),(236,226,204),(218,214,206),(240,232,214)]
for f in sorted(glob.glob(RAW+'/lod2_*.gml')):
    for _,b in ET.iterparse(f):
        if loc(b.tag)!='Building': continue
        bid=next(v for k,v in b.attrib.items() if loc(k)=='id')
        S=[]
        for s in b.iter():
            k=loc(s.tag)
            if k not in('WallSurface','RoofSurface','GroundSurface'): continue
            for pg in s.iter():
                if loc(pg.tag)!='Polygon': continue
                rg=[]
                for r in pg.iter():
                    if loc(r.tag)=='posList':
                        a=np.array(r.text.split(),'f8').reshape(-1,3)[:-1];rg.append(np.stack([a[:,0]-E0,a[:,2]-Y0,N0-a[:,1]],1))
                if rg and len(rg[0])>2:S.append((k[0],rg))
        fn=next((x.text for x in b.iter() if loc(x.tag)=='function'),'');b.clear()
        gr=[Polygon(r[0][:,[0,2]]) for k,r in S if k=='G']
        if bid in seen or not gr: continue
        seen.add(bid);fp=unary_union([g.buffer(.01) for g in gr]);fp=max(fp.geoms,key=lambda a:a.area) if fp.geom_type=='MultiPolygon' else fp
        c=fp.centroid
        if not(-H<c.x<H and -H<c.y<H) or fp.area<4: continue
        gy=min(r[0][:,1].min() for k,r in S if k=='G');top=max(r[0][:,1].max() for k,r in S);tg={};rp=fp.representative_point()
        for q in tree.query(rp):
            if bl[q][0].contains(rp): tg=dict(bl[q][1]);break
        near=[poi[q][1] for q in pt.query(fp) if fp.contains(poi[q][0])]
        near.sort(key=lambda t:(('shop' not in t)*1+('name' not in t)*2))
        # Dachfarbe aus dem Luftbild
        rs=[];flat=True
        for k,r in S:
            if k!='R':continue
            q=r[0].mean(0);flat&=np.ptp(r[0][:,1])<.5
            for w_ in np.linspace(.15,.85,4):
                for v in r[0][::2]:
                    a=q+(v-q)*w_;i,j=int(a[0]+H),int(a[2]+H)
                    if 0<=i<4000 and 0<=j<4000:rs.append(dop[j,i])
        rc=np.median(np.array(rs),0) if rs else np.array([150,80,60])
        seed=int(re.sub(r'\D','',bid)[-7:] or 1);old=-280<c.x<330 and -1000<c.y<-60 and not(c.x<-250 and c.y>-420)
        cat=fn.split('_')[-1];small=fp.area<45 or cat=='2463' or cat=='2523';ht=top-gy
        wc=(PASTEL if old else MODERN)[seed*7919%(len(PASTEL) if old else len(MODERN))]
        style=0 if not small else 2                      # 0 Wohnhaus 1 Altstadt 2 Garage/klein 3 Industrie/modern 4 Kirche 5 Stein/Turm
        if old and not small: style=1
        if not small and (fp.area>900 and flat or tg.get('building') in('industrial','commercial','retail','sports_hall','warehouse') or fn.startswith('31001_2') and cat!='2000' and fp.area>200): style=3;wc=[(214,216,216),(232,232,228),(196,202,206),(222,214,200)][seed%4]
        if tg.get('building') in('church','chapel') or tg.get('amenity')=='place_of_worship': style=4;wc=(240,232,212)
        if tg.get('historic') in('city_gate','citywalls') or tg.get('name') in('Mutterturm',): style=5;wc=(214,196,160)
        nm=tg.get('name') or (near[0].get('name') if near else None);kd=next((f'{k}={x[k]}' for x in [tg]+near for k in('shop','amenity','tourism','leisure','office','craft','historic') if k in x),'')
        cs=[list(map(lambda v:round(v,1),a)) for a in fp.simplify(.12).exterior.coords[:-1]];rec=len(recs)
        ad=(tg.get('addr:street','')+' '+tg.get('addr:housenumber','')).strip() or next((x['addr:street']+' '+x.get('addr:housenumber','') for x in near if 'addr:street' in x),'')
        recs.append(dict(p=cs,g=round(gy,2),t=round(top,2),r=[int(v) for v in rc],w=list(wc),s=style,**({'n':nm} if nm else {}),**({'k':kd} if kd else {}),**({'a':ad} if ad else {}),**({'sh':[t['name'] for t in near if 'name' in t][:4]} if near else {})))
        ci,cj=min(int((c.x+H)//250),15),min(int((c.y+H)//250),15);ch=chunks[ci,cj];ox,oz=ci*250-H+125,cj*250-H+125
        eave=9e9
        for k,r in S:
            if k=='G':continue
            n=newell(r[0])
            if n is None:continue
            if k=='R' and n[1]<0:n=-n
            ix=tri(r,n)
            if len(ix)==0:continue
            a=np.vstack(r).copy();u=v=np.zeros(len(a));w=h=0;ty_=1 if np.ptp(r[0][:,1])>.4 else 2
            if k=='W':
                d=np.array([-n[2],0,n[0]]);l=np.linalg.norm(d);d=d/l if l>1e-3 else np.array([1,0,0])
                u=a@d;u=u-u.min();w=u.max();lo=a[:,1].min();tp=a[a[:,1]>lo+.5];h=(tp[:,1].min() if len(tp) else a[:,1].max())-gy;pk=a[:,1].max()-gy
                base=a[:,1]<gy+.3;a[base,1]=gy-1.6;v=a[:,1]-gy;ty_=3 if pk-h>2.6 and w>4 else 0
                if lo>gy+.6: ty_=4                             # freie Wand oberhalb eines Nachbardachs
            else:
                d=np.array([n[2],0,-n[0]]);l=np.linalg.norm(d)
                if l>.05:d/=l;u=a@d;v=a[:,1]/max(l,.1)
                else:u,v=a[:,0],a[:,2]
                u=u-u.min();v=v-v.min();w=0;h=0
            V=np.zeros(len(a),[('p','<i2',3),('n','i1',3),('t','u1'),('q','<i2',4),('b','<u2')])
            V['p']=np.round((a-[ox,0,oz])*100).clip(-32767,32767);V['n']=np.round(n*127);V['t']=ty_;V['q']=np.round(np.stack([u,v,np.full(len(a),w),np.full(len(a),h)],1)*100).clip(-32767,32767);V['b']=rec
            ch['v'].append(V);ch['i'].append(ix+ch['n']);ch['n']+=len(a)
        bmask.append(fp)
idxmap={};blob=b''
for (i,j),c in sorted(chunks.items()):
    v=np.concatenate(c['v']);ix=np.concatenate(c['i']).ravel();assert len(v)<65536
    b=v.tobytes()+ix.astype('<u2').tobytes();b+=b'\0'*(-len(b)%4);idxmap[f'{i}_{j}']=[len(blob),len(v),len(ix)];blob+=b
save('bld.bin',blob);print('Gebäude',len(recs),'Vertices',sum(v[1] for v in idxmap.values()),'Dreiecke',sum(v[2] for v in idxmap.values())//3)
save('buildings.json',json.dumps(dict(b=recs,chunks=idxmap),separators=(',',':'),ensure_ascii=False).encode())
# ---------- Bäume aus Oberflächenmodell minus Gelände
nd=mosaic(lambda e,n:np.load(f'{RAW}/dom/{e}_{n}.npy'))-dgm
bm=raster([g.buffer(1.5) for g in bmask],4000,1);nd[bm]=0;rgb=blur(dop.astype('f4').reshape(4000,-1)[:, ::3],1);gch=blur(dop[...,1].astype('f4'),1);bch=blur(dop[...,2].astype('f4'),1)
veg=(2*gch-rgb-bch)>2;nd[~veg]=0;nd=np.clip(nd,0,42);sm=blur(nd,1.3);trees=[];taken=np.zeros((4000,4000),bool)
cand=np.argwhere((sm>2.6)&(sm>=np.maximum.reduce([np.roll(sm,(a,b),(0,1)) for a in(-1,0,1) for b in(-1,0,1)])))
cand=cand[np.argsort(-sm[cand[:,0],cand[:,1]])]
road=raster([LineString(line(w)).buffer(2.2) for w,(r,t) in W.items() if t.get('highway') in('primary','secondary','tertiary','residential','unclassified','motorway','motorway_link','trunk','living_street','service') and len(line(w))>1],4000,1)
con=raster([g for g,t in polys if t.get('leaf_type')=='needleleaved'],4000,1)
for j,i in cand:
    if taken[j,i] or road[j,i]: continue
    h=float(nd[max(j-1,0):j+2,max(i-1,0):i+2].max())
    if h<3:continue
    r=min(max(h*.24,1.5),4.6);R_=int(r*1.15+.5);taken[max(j-R_,0):j+R_+1,max(i-R_,0):i+R_+1]=True
    dark=gch[j,i]<78 and gch[j,i]-rgb[j,i]<16;typ=1 if con[j,i] or (dark and h>14 and (i*7+j*13)%10<6) else 0
    trees.append((i-H+.5,j-H+.5,h,r,typ))
A=np.zeros(len(trees),[('p','<i2',2),('h','u1'),('r','u1'),('t','u1'),('_','u1')]);tt=np.array(trees)
A['p']=np.round(tt[:,:2]*10);A['h']=np.minimum(tt[:,2]*5,255);A['r']=tt[:,3]*20;A['t']=tt[:,4];save('trees.bin',A.tobytes());print('Bäume',len(trees),'Nadel',int(tt[:,4].sum()))
# ---------- Vektoren
rd=lambda c:[[round(x,1),round(z,1)] for x,z in c];roads=[];keep=('name','surface','oneway','lanes','sidewalk','maxspeed','service','tracktype','footway','junction','foot','width','access','cycleway')
bridges={w for w,(r,t) in W.items() if t.get('bridge') and t.get('bridge')!='no' and ('highway' in t or 'railway' in t)};ends=defaultdict(list)
for w in bridges:
    for r in(W[w][0][0],W[w][0][-1]):ends[r].append(w)
def bridge_y(w):                                                   # Brückenketten: linear zwischen den äußeren Widerlagern
    chain=[w];ids=list(W[w][0])
    for side in(0,-1):
        while True:
            n=[x for x in ends[ids[side]] if x not in chain]
            if len(n)!=1:break
            chain.append(n[0]);a=W[n[0]][0]
            if side==-1: ids+=a[1:] if a[0]==ids[-1] else a[::-1][1:]
            else: ids=(a if a[-1]==ids[0] else a[::-1])[:-1]+ids
    q=[P[i] for i in ids if i in P];s=np.r_[0,np.cumsum([math.dist(a,b) for a,b in zip(q,q[1:])])]
    def end(a,b):
        l=math.dist(a,b) or 1;return max(ty(a[0]+(a[0]-b[0])/l*d,a[1]+(a[1]-b[1])/l*d) for d in(0,3))
    y0,y1=end(q[0],q[1]),end(q[-1],q[-2]);at=dict(zip([i for i in ids if i in P],y0+(y1-y0)*s/max(s[-1],.1)));return [round(float(at[r]),2) for r in W[w][0] if r in P]
for w,(r,t) in W.items():
    k=t.get('highway') or (t.get('railway')=='rail' and 'rail')
    if not k or k in('proposed','construction','corridor','platform','elevator','raceway') or t.get('area')=='yes' or t.get('tunnel') in('yes','culvert') or len(line(w))<2 or not LineString(line(w)).intersects(BOX):continue
    o=dict(c=k,p=rd(line(w)),**{x:t[x] for x in keep if x in t})
    if t.get('tunnel')=='building_passage':o['pass']=1
    if w in bridges:o['y']=bridge_y(w)
    roads.append(o)
AREA={('landuse','forest'):'forest',('natural','wood'):'forest',('landuse','farmland'):'farm',('landuse','meadow'):'meadow',('landuse','grass'):'grass',('leisure','park'):'grass',('leisure','garden'):'grass',('leisure','playground'):'play',('leisure','pitch'):'pitch',('leisure','track'):'track',('amenity','parking'):'parking',('highway','pedestrian'):'paving',('highway','footway'):'paving',('highway','service'):'asphalt',('place','square'):'paving',('natural','beach'):'gravel',('natural','sand'):'sand',('natural','scrub'):'scrub',('natural','shingle'):'gravel',('landuse','cemetery'):'grass',('landuse','allotments'):'grass',('landuse','railway'):'ballast',('leisure','swimming_pool'):'pool',('amenity','fuel'):'asphalt',('leisure','schoolyard'):'paving',('landuse','construction'):'gravel',('waterway','weir'):'weir',('man_made','bridge'):None}
areas=[]
for g,t in polys:
    k=next((v for (a,b),v in AREA.items() if t.get(a)==b),None)
    if not k or t.get('amenity')=='parking' and t.get('parking') in('underground','multi-storey') or 'building' in t:continue
    for q in getattr(g,'geoms',[g]):
        if q.geom_type!='Polygon' or q.area<8:continue
        q=q.simplify(.2);areas.append(dict(k=k,p=rd(q.exterior.coords[:-1]),**({'h':[rd(h.coords[:-1]) for h in q.interiors]} if q.interiors else {}),**{x:t[x] for x in('name','surface','sport') if x in t}))
pts=defaultdict(list)
NK={('highway','crossing'):'crossing',('highway','traffic_signals'):'signal',('highway','bus_stop'):'bus',('highway','street_lamp'):'lamp',('amenity','bench'):'bench',('amenity','waste_basket'):'bin',('amenity','fountain'):'fountain',('barrier','bollard'):'bollard',('amenity','post_box'):'post',('historic','wayside_cross'):'cross',('amenity','bicycle_parking'):'bikes'}
for i,(_,_,t) in N.items():
    k=next((v for (a,b),v in NK.items() if t.get(a)==b),None)
    if k and i in P and BOX.contains(Point(P[i])):pts[k].append([*[round(v,1) for v in P[i]],*([t['name']] if 'name' in t and k=='bus' else []),*([int(t['direction'])] if k=='bench' and t.get('direction','').isdigit() else [])])
walls=[dict(k=t['barrier'],p=rd(line(w)),**({'h':float(t['height'])} if re.fullmatch(r'[\d.]+',t.get('height','')) else {})) for w,(r,t) in W.items() if t.get('barrier') in('wall','city_wall','fence','hedge','retaining_wall') and len(line(w))>1 and LineString(line(w)).intersects(BOX)]
save('vector.json',json.dumps(dict(roads=roads,areas=areas,pts=pts,walls=walls,pools=pools),separators=(',',':'),ensure_ascii=False).encode())
print('Straßen',len(roads),'Brücken',len(bridges),'Flächen',len(areas),{k:len(v) for k,v in pts.items()},len(walls))
