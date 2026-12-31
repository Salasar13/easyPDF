// Stadtmöblierung, Brücken, Mauern, Türen/Schilder, Wahrzeichen-Details, Freibad, Sportplätze, Kartbahn
import {THREE,HALF,U,V3,mat,part,join,box,cyl,ball,tube,mesh,PROP,PROP2,PROPN,propMat,NIGHT,textTex,rng,hash,clamp} from './core.js';
import {DRIVE,pitchFrame} from './vectormap.js';
import {inside} from './physics.js';
import {wahrzeichen} from './wahrzeichen.js';
// Instanzen nur in der Nähe des Spielers
export class Near{constructor(scene,parts,items,R,max){this.it=items;this.R=R;this.ms=parts.map(([g,m,c])=>{const q=new THREE.InstancedMesh(g,m,max);q.count=0;q.castShadow=c!==false;q.receiveShadow=true;q.frustumCulled=false;scene.add(q);return q});this.max=max;this.p=[1e9,0]}
  update(x,z){if(Math.hypot(x-this.p[0],z-this.p[1])<this.R*.12)return;this.p=[x,z];let n=0;const M=new THREE.Matrix4(),q=[];for(const i of this.it){const d=Math.hypot(i.x-x,i.z-z);if(d<this.R)q.push([d,i])}q.sort((a,b)=>a[0]-b[0]);for(const[,i]of q){if(n>=this.max)break;M.makeRotationY(i.r||0).setPosition(i.x,i.y,i.z);for(const m of this.ms)m.setMatrixAt(n,M);n++}for(const m of this.ms){m.count=n;m.instanceMatrix.needsUpdate=true}}}
export const seat=[]; // Sitzgelegenheiten {x,y,z,r}
const dirR=(dx,dz)=>Math.atan2(dx,dz);
export function buildBridges(scene,phys,roads){
  const B=roads.filter(r=>r.y),P=[];
  const covered=(r,x,z)=>B.some(o=>o!==r&&o.p.some((a,i)=>{const b=o.p[i+1];if(!b)return false;const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,1);return Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<o.w/2+.4}));
  for(const r of B){const w=r.w/2+(DRIVE.has(r.c)?.6:.25),col=r.c==='rail'?'#6b6660':DRIVE.has(r.c)?'#4c4e50':'#8d8a83';let len=0;
    for(let i=0;i<r.p.length-1;i++){let a=r.p[i],b=r.p[i+1],ya=r.y[i]+.06,yb=r.y[i+1]+.06;const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.2)continue;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;if(i===0){a=[a[0]-ux*2,a[1]-uz*2]}if(i===r.p.length-2)b=[b[0]+ux*2,b[1]+uz*2];
      const n=[-uz*w,ux*w],c=[[a[0]+n[0],ya,a[1]+n[1]],[b[0]+n[0],yb,b[1]+n[1]],[b[0]-n[0],yb,b[1]-n[1]],[a[0]-n[0],ya,a[1]-n[1]]];phys.addQuad(...c,{bridge:r});
      const g=new THREE.BufferGeometry(),d=.75,f=(p,k)=>[p[0],p[1]-k,p[2]],q=[],quad=(A,B_,C,D)=>q.push(...A,...B_,...C,...A,...C,...D);quad(c[0],c[1],c[2],c[3]);quad(f(c[3],d),f(c[2],d),f(c[1],d),f(c[0],d));quad(f(c[0],d),f(c[1],d),c[1],c[0]);quad(f(c[2],d),f(c[3],d),c[3],c[2]);g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();P.push(part(g,col,.9));
      if(r.w>6&&/primary|secondary|tertiary/.test(r.c)&&r.oneway!=='yes')P.push(part(new THREE.BoxGeometry(.14,.02,l*.98).rotateX(-Math.atan2(yb-ya,l)).rotateY(dirR(ux,uz)).translate((a[0]+b[0])/2,(ya+yb)/2+.01,(a[1]+b[1])/2),'#ddd',.8));
      for(const s of[-1,1]){const mx=(a[0]+b[0])/2+n[0]*s*1.25,mz=(a[1]+b[1])/2+n[1]*s*1.25;if(covered(r,mx,mz)||l<1.5)continue;
        const e0=[a[0]+n[0]*s*.97,a[1]+n[1]*s*.97],e1=[b[0]+n[0]*s*.97,b[1]+n[1]*s*.97];for(const h of[.35,.7,1.08])P.push(tube([e0[0],ya+h,e0[1]],[e1[0],yb+h,e1[1]],h>1?.05:.025,'#46525a',.5,.6,0,6));const m=Math.max(2,Math.round(l/2.2));for(let k=0;k<=m;k++){const t=k/m;P.push(box(.07,1.08,.07,e0[0]+(e1[0]-e0[0])*t,ya+(yb-ya)*t+.54,e0[1]+(e1[1]-e0[1])*t,'#46525a',.5,.6))}
        phys.addWall(e0,e1,.2,Math.min(ya,yb)-.4,Math.max(ya,yb)+1.08,{cam:0,e:0})}
      if(DRIVE.has(r.c)||l>25)for(let k=1;k*22<l;k++){const t=k*22/l,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=ya+(yb-ya)*t,g0=phys.height(x,z);if(y-g0>2.2)P.push(box(w*1.9,y-g0+1,1.2,x,(y+g0)/2-.9,z,'#9a948a',.95,0,0,dirR(ux,uz)))}}}
  if(P.length){const m=mesh(join(P));scene.add(m)}
}
export function buildWalls(scene,phys,walls,roads){
  // Mauern und Zäune lassen kreuzende Wege frei
  const seg=roads.filter(r=>r.c!=='rail'&&!r.y).flatMap(r=>r.p.slice(1).map((q,i)=>[r.p[i],q,r.w/2+.5])),gaps=(a,b,L)=>{const o=[];for(const[c,d,w]of seg){if(Math.max(c[0],d[0])<Math.min(a[0],b[0])||Math.min(c[0],d[0])>Math.max(a[0],b[0])||Math.max(c[1],d[1])<Math.min(a[1],b[1])||Math.min(c[1],d[1])>Math.max(a[1],b[1]))continue;const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],k=rx*sz-rz*sx,l=Math.hypot(sx,sz);if(Math.abs(k)<1e-6)continue;const t=((c[0]-a[0])*sz-(c[1]-a[1])*sx)/k,u=((c[0]-a[0])*rz-(c[1]-a[1])*rx)/k;if(t<0||t>1||u<0||u>1)continue;const h=Math.min(w/Math.max(Math.abs(k)/(L*l),.35),8);o.push([t*L-h,t*L+h])}return o.sort((p,q)=>p[0]-q[0])};
  const K={city_wall:[5,.9,'#b9a88c'],wall:[1.7,.35,'#c4bba8'],retaining_wall:[1,.4,'#a39c8e'],hedge:[1.5,.8,'#3d5a2c'],fence:[1.15,.06,'#6e6a5e']},P=[];
  for(const w of walls){const[h0,t,c]=K[w.k],h=w.h||h0;for(let i=0;i<w.p.length-1;i++){const A=w.p[i],Bb=w.p[i+1],L=Math.hypot(Bb[0]-A[0],Bb[1]-A[1]),cut=[];let s0=0;for(const[g,h]of[...gaps(A,Bb,L),[L,L]]){const n=Math.ceil((g-s0)/6);for(let k=0;k<n;k++)cut.push([s0+(g-s0)*k/n,s0+(g-s0)*(k+1)/n]);s0=Math.max(s0,h)}for(const[t0,t1]of cut){const a=[A[0]+(Bb[0]-A[0])*t0/L,A[1]+(Bb[1]-A[1])*t0/L],b=[A[0]+(Bb[0]-A[0])*t1/L,A[1]+(Bb[1]-A[1])*t1/L],ya=phys.height(...a),yb=phys.height(...b),l=t1-t0;if(l<.15)continue;const r=dirR(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=(ya+yb)/2,sl=-Math.atan2(yb-ya,l);
      const add=(W,H,D,oy,col,ro=.95)=>P.push(part(new THREE.BoxGeometry(W,H,D).rotateX(sl).rotateY(r).translate(x,y+oy,z),col,ro));
      if(w.k==='fence'){add(.04,.07,l,h-.1,c);add(.04,.07,l,h*.45,c);for(let q=0;q<l;q+=2)P.push(box(.07,h,.07,a[0]+(b[0]-a[0])*q/l,ya+(yb-ya)*q/l+h/2,a[1]+(b[1]-a[1])*q/l,c,.9))}
      else{add(t,h+1,l+.02,h/2-.5,c);if(w.k==='city_wall'){add(t+.5,.18,l+.02,h+.05,'#9a4f38');}else if(w.k==='wall')add(t+.12,.08,l+.02,h+.02,'#8d867a')}
      phys.addWall(a,b,t+.1,Math.min(ya,yb)-1,Math.max(ya,yb)+h,{cam:w.k==='city_wall'?1:0})}}}
  // in Blöcken, damit das Sichtvolumen greift
  const cell=new Map();for(const g of P){const a=g.attributes.position.array,k=Math.floor(a[0]/400)+'_'+Math.floor(a[2]/400);(cell.get(k)||cell.set(k,[]).get(k)).push(g)}for(const l of cell.values())scene.add(mesh(join(l)))}
export class Props{
  constructor(scene,phys,bld,vec,q){
    this.scene=scene;this.phys=phys;this.bld=bld;this.near=[];const G=(x,z)=>phys.ground(x,z,1e3),pts=vec.pts,free=(x,z)=>!bld.near(x,z,30).some(b=>inside(b.p,x,z));
    // Laternen: echte OSM-Punkte + ergänzte entlang beleuchteter Straßen
    const L=(pts.lamp||[]).map(p=>({x:p[0],z:p[1],y:G(p[0],p[1]),r:0}));let side=1;
    for(const r of vec.roads){if(!/residential|secondary|tertiary|living|pedestrian/.test(r.c)||r.y)continue;let d=14;for(let i=0;i<r.p.length-1;i++){const a=r.p[i],b=r.p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(d<l){const t=d/l,nx=-(b[1]-a[1])/l*side,nz=(b[0]-a[0])/l*side,o=r.w/2+(r.c==='pedestrian'||r.c==='living_street'?-.3:.55),x=a[0]+(b[0]-a[0])*t+nx*o,z=a[1]+(b[1]-a[1])*t+nz*o;if(Math.abs(x)<HALF&&Math.abs(z)<HALF&&free(x,z)&&free(x+nx*.6,z+nz*.6)){L.push({x,z,y:G(x,z),r:dirR(-nx,-nz)});side*=-1}d+=33}d-=l}}
    // Laternen und Poller, die auf einer Fahrbahn stünden, weglassen
    const way=vec.roads.filter(r=>DRIVE.has(r.c)&&r.b),on=(x,z,k)=>way.some(r=>x>r.b[0]-1&&z>r.b[1]-1&&x<r.b[2]+1&&z<r.b[3]+1&&r.p.some((a,i)=>{const c=r.p[i+1];if(!c)return false;const dx=c[0]-a[0],dz=c[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<Math.min(r.w/2-.25,k)}));for(let i=L.length;i--;)if(on(L[i].x,L[i].z,9))L.splice(i,1);if(pts.bollard)pts.bollard=pts.bollard.filter(p=>!on(p[0],p[1],1.4));
    this.lamps=L;for(const l of L)phys.addCircle(l.x,l.z,.09,l.y,l.y+5);
    const post=join([cyl(.055,.085,4.6,0,2.3,0,'#2c3330',.5,.7,0,7),cyl(.13,.15,.35,0,.17,0,'#2c3330',.5,.7,0,8),box(.07,.07,1,0,4.55,.45,'#2c3330',.5,.7)]),head=join([box(.24,.1,.6,0,4.55,1.05,'#2c3330',.5,.7),part(new THREE.BoxGeometry(.18,.03,.5).translate(0,4.485,1.05),'#ffdfae',.4,0,5)]);
    this.near.push(new Near(scene,[[post,PROP],[head,PROPN,false]],L,420,420));
    // Lichtkegel als additive Fläche + 5 echte Lichter
    const gt=document.createElement('canvas');gt.width=gt.height=64;const gx=gt.getContext('2d'),gr=gx.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,214,150,.9)');gr.addColorStop(.25,'rgba(255,190,110,.28)');gr.addColorStop(1,'rgba(255,170,80,0)');gx.fillStyle=gr;gx.fillRect(0,0,64,64);this.glowT=new THREE.CanvasTexture(gt);
    this.glow=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({map:this.glowT,size:3.4,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,fog:true}));this.glow.geometry.setAttribute('position',new THREE.Float32BufferAttribute(L.flatMap(l=>[l.x+Math.sin(l.r)*1.05,l.y+4.45,l.z+Math.cos(l.r)*1.05]),3));this.glow.frustumCulled=false;scene.add(this.glow);
    this.pl=[...Array(q.lights)].map(()=>{const l=new THREE.PointLight(0xffc27a,0,26,1.6);scene.add(l);return l});
    // Bänke
    const be=(pts.bench||[]).map(p=>{const x=p[0],z=p[1];let r=typeof p[2]==='number'?Math.PI-p[2]*Math.PI/180:null;if(r===null){let bd=1e9;r=0;for(const o of vec.roads){if(o.b&&(x<o.b[0]-6||z<o.b[1]-6||x>o.b[2]+6||z>o.b[3]+6))continue;for(let i=0;i<o.p.length-1;i++){const a=o.p[i],b=o.p[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1),X=a[0]+dx*t-x,Z=a[1]+dz*t-z,d=Math.hypot(X,Z);if(d<bd&&d>.3){bd=d;r=dirR(X,Z)}}}}const y=G(x,z);return{x,z,y,r}}).filter(b=>free(b.x,b.z));
    for(const b of be){for(const o of[-.45,.45])seat.push({x:b.x+Math.cos(b.r)*o,z:b.z-Math.sin(b.r)*o,y:b.y+.46,r:b.r,k:'bank'});phys.addBox(b.x,b.z,1.7,.45,b.r,b.y,b.y+.46,{cam:0,e:0})}
    const slat=[];for(let i=0;i<4;i++)slat.push(box(1.7,.035,.09,0,.45,-.15+i*.11,'#8a5f38',.7));for(let i=0;i<3;i++)slat.push(box(1.7,.09,.03,0,.6+i*.13,-.24-i*.03,'#8a5f38',.7));for(const s of[-.7,.7])slat.push(box(.06,.45,.42,s,.22,0,'#30363a',.5,.7),box(.06,.5,.05,s,.68,-.27,'#30363a',.5,.7));
    this.near.push(new Near(scene,[[join(slat),PROP]],be,160,200));
    const pt=k=>(pts[k]||[]).map(p=>({x:p[0],z:p[1],y:G(p[0],p[1]),r:hash(p[0]*10)*6,n:p[2]}));
    this.near.push(new Near(scene,[[join([cyl(.2,.17,.75,0,.55,0,'#3f6b45',.6,.2,0,12),cyl(.21,.21,.04,0,.94,0,'#26352a',.6,.3,0,12),cyl(.03,.03,.3,0,.1,0,'#333')]),PROP]],pt('bin'),120,120));
    this.near.push(new Near(scene,[[join([cyl(.07,.08,.85,0,.42,0,'#6b6f70',.6,.5,0,10),ball(.08,0,.86,0,'#6b6f70',.6,.5)]),PROP]],pt('bollard'),120,160));for(const b of pt('bollard'))phys.addCircle(b.x,b.z,.09,b.y,b.y+.9);
    this.near.push(new Near(scene,[[join([box(.55,.9,.4,0,1.1,0,'#f2c200',.5),box(.4,.04,.02,0,1.35,.21,'#222'),box(.08,.7,.08,0,.35,0,'#444')]),PROP]],pt('post'),150,30));
    const sig=join([cyl(.06,.08,3.2,0,1.6,0,'#3a4043',.5,.6,0,8),box(.3,.85,.22,0,3.1,.05,'#1b1e20',.6)]);this.near.push(new Near(scene,[[sig,PROP]],pt('signal'),260,60));this.sigs=pt('signal');
    this.sigL=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),Math.max(this.sigs.length*2,1));this.sigL.frustumCulled=false;scene.add(this.sigL);
    const st=join([box(3.6,.1,1.5,0,2.45,0,'#4a5a5e',.4,.5),box(3.4,1.9,.04,0,1.35,-.7,'#9fc0c4',.1,.1),box(.08,2.4,.08,-1.7,1.2,-.7,'#333',.5,.6),box(.08,2.4,.08,1.7,1.2,-.7,'#333',.5,.6),box(.08,2.4,.08,-1.7,1.2,.6,'#333',.5,.6),box(.08,2.4,.08,1.7,1.2,.6,'#333',.5,.6),box(2.2,.06,.4,0,.48,-.45,'#8a5f38',.7),cyl(.04,.04,2.9,2.5,1.45,.5,'#777',.4,.7),cyl(.28,.28,.04,2.5,2.8,.5,'#e8c400',.5)]);
    const bs=pt('bus').map(b=>{let bd=1e9,s=b;for(const r of vec.roads){if(!DRIVE.has(r.c)||!r.b||b.x<r.b[0]-9||b.z<r.b[1]-9||b.x>r.b[2]+9||b.z>r.b[3]+9)continue;for(let i=0;i<r.p.length-1;i++){const a=r.p[i],c=r.p[i+1],dx=c[0]-a[0],dz=c[1]-a[1],t=clamp(((b.x-a[0])*dx+(b.z-a[1])*dz)/(dx*dx+dz*dz||1),0,1),X=b.x-a[0]-dx*t,Z=b.z-a[1]-dz*t,d=Math.hypot(X,Z);if(d<bd&&d>.6){bd=d;const o=r.w/2+2.2;s={...b,x:b.x-X+X/d*o,z:b.z-Z+Z/d*o,r:dirR(-X,-Z)}}}}s.y=G(s.x,s.z);return s}).filter(b=>free(b.x,b.z)&&!vec.roads.some(r=>DRIVE.has(r.c)&&r.b&&b.x>r.b[0]-3&&b.z>r.b[1]-3&&b.x<r.b[2]+3&&b.z<r.b[3]+3&&r.p.some((a,i)=>{const c=r.p[i+1];if(!c)return false;const dx=c[0]-a[0],dz=c[1]-a[1],t=clamp(((b.x-a[0])*dx+(b.z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(a[0]+dx*t-b.x,a[1]+dz*t-b.z)<r.w/2+1.6}))&&bld.near(b.x,b.z,20).every(o=>!inside(o.p,b.x+1.6,b.z)&&!inside(o.p,b.x-1.6,b.z)));
    this.bus=bs;this.near.push(new Near(scene,[[st,PROP]],bs,220,40));for(const b of bs)phys.addBox(b.x-Math.sin(b.r)*.7,b.z-Math.cos(b.r)*.7,3.4,.1,b.r,b.y,b.y+2.4,{cam:0,e:0});
    this.doors(scene);this.landmarks(scene,vec);
  }
  doors(scene){const d=join([box(1.25,2.35,.16,0,1.17,0,'#d8d2c4',.8),box(1,2.15,.2,0,1.08,.01,'#5a3b26',.55),box(.4,.75,.215,-.22,1.5,.01,'#3f2817',.5),box(.4,.75,.215,.22,1.5,.01,'#3f2817',.5),box(.4,.6,.215,-.22,.55,.01,'#3f2817',.5),box(.4,.6,.215,.22,.55,.01,'#3f2817',.5),ball(.045,.4,1.08,.13,'#c9a54a',.3,.9),box(1.5,.12,.5,0,.03,.22,'#a09a8f',.9)]);
    this.dm=new THREE.InstancedMesh(d,PROP,500);this.dm.count=0;this.dm.frustumCulled=false;this.dm.receiveShadow=true;scene.add(this.dm);this.signs=new Map();this.dp=[1e9,0];this.doorList=[]}
  updateDoors(x,z){if(Math.hypot(x-this.dp[0],z-this.dp[1])<14)return;this.dp=[x,z];const M=new THREE.Matrix4();let n=0;this.doorList=[];const want=new Set();
    for(const b of this.bld.near(x,z,150)){const d=this.bld.door(b);if(!d||n>=500)continue;M.makeRotationY(d.ry).setPosition(d.x,d.y,d.z);this.dm.setMatrixAt(n++,M);this.doorList.push(d);
      if(b.n&&Math.hypot(d.x-x,d.z-z)<85&&(b.k||'')!==''){want.add(b.i);if(!this.signs.has(b.i)){const old=b.s===1,w=clamp(b.n.length*.17+.7,1.6,4.2),h=.62,t=textTex(b.n,{w:512,h:Math.round(512*h/w),bg:old?['#23392c','#4a1f1c','#2b2f45','#3b2a1a'][b.i%4]:['#e9e9e4','#20303c','#b32025'][b.i%3],fg:old?'#ecd9a0':b.i%3?'#fff':'#222',font:old?'600 72px Georgia,serif':'700 72px system-ui,sans-serif',border:old?'#c5a75b':null});
        const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0}));m.position.set(d.x+d.nx*.14,d.y+2.78,d.z+d.nz*.14);m.rotation.y=d.ry;this.scene.add(m);this.signs.set(b.i,m)}}}
    for(const[k,m]of this.signs)if(!want.has(k)){this.scene.remove(m);m.material.map.dispose();m.material.dispose();m.geometry.dispose();this.signs.delete(k)}
    this.dm.count=n;this.dm.instanceMatrix.needsUpdate=true}
  landmarks(scene,vec){const ph=this.phys,P=[],G=(x,z)=>ph.height(x,z),B=n=>this.bld.b.find(b=>(b.n||'').startsWith(n));
    // Marienbrunnen: Säule und Figur zeichnet wahrzeichen.js, hier Becken, Wasser und Strahlen
    {const x=-133,z=-532,y=G(x,z);
      ph.addCircle(x,z,3.4,y-1,y+1);this.fount=this.water(new THREE.CircleGeometry(2.85,24).rotateX(-Math.PI/2).translate(x,y+.72,z),.6);
      const jp=[];for(let i=0;i<4;i++){const a=i*1.571+.4;for(let k=0;k<30;k++){const t=k/30;jp.push(x+Math.cos(a)*(1.1+t*.95),y+2.3+t*.25-t*t*1.85,z+Math.sin(a)*(1.1+t*.95))}}const jg=new THREE.BufferGeometry();jg.setAttribute('position',new THREE.Float32BufferAttribute(jp,3));scene.add(new THREE.Points(jg,new THREE.PointsMaterial({color:0xd8ecf2,size:.07,transparent:true,opacity:.75})));this.marien={x,y,z}}
    this.hands=[];wahrzeichen(this,P);
    // Rathausfassade, nach Fotos gezeichnet (Aufteilung, Farben, Giebel); Stuckranken vereinfacht. Maße in Metern, y nach unten ab Giebelspitze
    const rh=B('Historisches Rathaus');if(rh){let be=null,bs=0;const s=Math.sign(rh.ar);rh.p.forEach((q,i)=>{const e=rh.p[(i+1)%rh.p.length],l=Math.hypot(e[0]-q[0],e[1]-q[1]),nx=(e[1]-q[1])/l*s;if(nx>.7&&l>bs&&(q[0]+e[0])/2>rh.c[0]){bs=l;be=[q,e,nx,-(e[0]-q[0])/l*s]}});if(be){const[q,e,nx,nz]=be,W=bs,H=25.2,M=W/2,c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*H/W);const x=c.getContext('2d'),k=1024/W;x.scale(k,k);
        const PUTZ='#d9d3c4',WEISS='#ebe6da',ROSA='#c98f86',SIMS='#bd7564',STUCK='#7f8580',GELB='#e2d3a0',Y=h=>H-h,R=(c,X,h0,w,h1)=>{x.fillStyle=c;x.fillRect(X,Y(h1),w,h1-h0)},
        sims=(X,h,w,t=.42)=>{R(SIMS,X,h,w,h+t);R('#dba08f',X,h+t*.62,w,h+t);R('rgba(60,30,25,.35)',X,h-.12,w,h)},
        ranke=(X,h0,h1,w)=>{x.strokeStyle=STUCK;x.lineWidth=.045;for(let y=h0+.2;y<h1-.15;y+=.42)for(const o of[-1,1]){x.beginPath();x.arc(X+o*w*.22,Y(y),w*.2,o>0?.6:-2.6,o>0?5.2:2.6);x.stroke();x.beginPath();x.arc(X,Y(y+.21),.05,0,7);x.stroke()}},
        fenster=(X,h0,h1,w)=>{R(WEISS,X-w/2-.13,h0-.1,w+.26,h1+.12);R('#5c5238',X-w/2,h0,w,h1);const m=h0+(h1-h0)*.55;for(const o of[0,1])for(const[a,b]of[[h0+.07,m-.03],[m+.05,h1-.07]]){const g=x.createLinearGradient(0,Y(b),0,Y(a));g.addColorStop(0,'#4a5c6c');g.addColorStop(1,'#1d262c');R(g,X-w/2+.06+o*w/2,a,w/2-.1,b);x.strokeStyle='rgba(190,200,190,.22)';x.lineWidth=.018;x.beginPath();for(let q=1;q<4;q++){x.moveTo(X-w/2+.06+o*w/2+(w/2-.1)*q/4,Y(a));x.lineTo(X-w/2+.06+o*w/2+(w/2-.1)*q/4,Y(b))}for(let q=a+.2;q<b;q+=.2){x.moveTo(X-w/2+.06+o*w/2,Y(q));x.lineTo(X+o*w/2-.04,Y(q))}x.stroke()}};
        // Umriss: Wand, Voluten, gesprengter Bogen
        const E=17.3,U=22.2,lin=o=>{x.lineTo(M+o*5.05,Y(E));x.lineTo(M+o*5.05,Y(E+3.3));x.bezierCurveTo(M+o*4.3,Y(E+3.5),M+o*3.7,Y(U-1.4),M+o*3.55,Y(U));x.lineTo(M+o*3.55,Y(U+.7));x.bezierCurveTo(M+o*2.9,Y(U+.75),M+o*2.2,Y(U+.5),M+o*2.05,Y(U+1.6));x.lineTo(M+o*2.1,Y(U+1.95));x.bezierCurveTo(M+o*1.9,Y(U+2.7),M+o*1.2,Y(U+2.95),M+o*.55,Y(U+2.95));x.lineTo(M+o*.5,Y(U+2.2))};
        x.beginPath();x.moveTo(0,H);x.lineTo(0,Y(E));lin(-1);{x.lineTo(M+.5,Y(U+2.2));x.lineTo(M+.55,Y(U+2.95));x.bezierCurveTo(M+1.2,Y(U+2.95),M+1.9,Y(U+2.7),M+2.1,Y(U+1.95));x.lineTo(M+2.05,Y(U+1.6));x.bezierCurveTo(M+2.2,Y(U+.5),M+2.9,Y(U+.75),M+3.55,Y(U+.7));x.lineTo(M+3.55,Y(U));x.bezierCurveTo(M+3.7,Y(U-1.4),M+4.3,Y(E+3.5),M+5.05,Y(E+3.3));x.lineTo(M+5.05,Y(E))}x.lineTo(W,Y(E));x.lineTo(W,H);x.closePath();x.fillStyle=WEISS;x.fill();x.save();x.clip();
        x.strokeStyle=ROSA;x.lineWidth=.62;x.stroke();R(PUTZ,0,0,W,E);
        // Geschosse
        const n=5,cw=W/n;R('#cfc8b6',0,0,W,4.9);R('#8d8b80',0,0,W,.6);
        for(let i=0;i<n;i++){const X=(i+.5)*cw;
          if(i%2===0||i===2){const w=i===2?.95:.78,b=i===2?2.5:2.2;x.fillStyle=STUCK;x.beginPath();x.arc(X,Y(b),w+.2,Math.PI,0);x.lineTo(X+w+.2,H);x.lineTo(X-w-.2,H);x.fill();x.fillStyle=i===2?'#4a3524':'#23282a';x.beginPath();x.arc(X,Y(b),w,Math.PI,0);x.lineTo(X+w,H);x.lineTo(X-w,H);x.fill();if(i===2){R('#2c1f15',X-.03,0,.06,2.5);for(const o of[-.48,.48])for(const h of[.4,1.4])R('#5e4430',X+o-.28,h,.56,h+.8)}}
          fenster(X,5.6,7.5,1.2);fenster(X,9.3,11.6,1.2);fenster(X,13.2,16,1.2);
          for(const h of[8.05,12.05]){x.fillStyle='#a9b3a2';x.beginPath();x.ellipse(X,Y(h+.4),.42,.5,0,0,7);x.fill();x.strokeStyle='#a06a5c';x.lineWidth=.09;x.stroke();x.strokeStyle=STUCK;x.lineWidth=.07;for(const o of[-1,1])for(const a of[-.28,.28]){x.beginPath();x.arc(X+o*.62,Y(h+.4+a),.17,0,5.4);x.stroke()}}}
        for(let i=0;i<=n;i++){const X=clamp(i*cw,.36,W-.36);for(const[a,b]of[[5.1,8],[8.9,16.1]]){R(STUCK,X-.33,a,.66,b);R(GELB,X-.24,a+.15,.48,b-.15);ranke(X,a+.1,b-.1,.48)}x.fillStyle=STUCK;x.beginPath();x.moveTo(X-.3,Y(16.1));x.lineTo(X-.46,Y(16.7));x.lineTo(X+.46,Y(16.7));x.lineTo(X+.3,Y(16.1));x.fill()}
        R('#8f948c',0,4.75,W,5);R('#a4a79c',0,8.45,W,8.6);sims(0,16.75,W,.55);
        // Giebel
        for(const o of[-1,1]){R(WEISS,M+o*4.7-.38,E,.76,E+3.3);R(STUCK,M+o*4.7-.24,E+.3,.48,E+3);R(GELB,M+o*4.7-.17,E+.4,.34,E+2.9);ranke(M+o*4.7,E+.35,E+2.95,.34);R(ROSA,M+o*3.45-.1,E,.2,U-.2);
          ranke(M+o*4,E+.3,E+2.6,.62);ranke(M+o*2.78,E+2.2,U-.4,.72);x.fillStyle=STUCK;x.beginPath();x.arc(M+o*2.78,Y(E+1.45),.36,0,7);x.fill();x.fillStyle='#15191b';x.beginPath();x.arc(M+o*2.78,Y(E+1.45),.21,0,7);x.fill();
          R(ROSA,M+o*2.13-.09,E,.18,U-.2);for(const a of[1.78,1.32]){R(STUCK,M+o*a-.2,E+.1,.4,U-.8);R(GELB,M+o*a-.12,E+.3,.24,U-.95);ranke(M+o*a,E+.2,U-.95,.26)}R(STUCK,M+o*1.55-.55,U-.85,1.1,U-.3);R(STUCK,M+o*1.75-.17,U+.45,.34,U+1.55);R(GELB,M+o*1.75-.11,U+.5,.22,U+1.5)}
        x.fillStyle='#6f756f';x.beginPath();x.arc(M,Y(U-1.15),.95,Math.PI,0);x.lineTo(M+.95,Y(E+1.9));x.lineTo(M-.95,Y(E+1.9));x.fill();x.strokeStyle='#8f958d';x.lineWidth=.05;for(let i=0;i<9;i++){const a=Math.PI*(1+(i+.5)/9);x.beginPath();x.moveTo(M,Y(U-1.15));x.lineTo(M+Math.cos(a)*.92,Y(U-1.15)+Math.sin(a)*.92);x.stroke()}
        for(const o of[-1,1]){x.fillStyle='#a5a9a0';x.beginPath();x.ellipse(M+o*.58,Y(E+2.75),.27,.85,o*.12,0,7);x.fill();x.fillStyle='#c9a48e';x.beginPath();x.arc(M+o*.5,Y(E+3.72),.15,0,7);x.fill()}
        R('#e0b23c',M-.055,E+2.1,.11,E+3.6);R('#e0b23c',M-.38,E+3.05,.76,E+3.17);
        x.fillStyle=STUCK;x.beginPath();x.ellipse(M,Y(E+1),.9,.75,0,0,7);x.fill();x.fillStyle='#4a1f1a';x.beginPath();x.ellipse(M,Y(E+1.02),.42,.5,0,0,7);x.fill();x.fillStyle='#e9dfca';x.font='700 .21px Georgia';x.textAlign='center';['AD','MDCC','XIX'].forEach((t,i)=>x.fillText(t,M,Y(E+1.18-i*.22)));
        sims(M-3.75,U-.2,7.5,.5);sims(M-2.35,U+1.6,4.7,.4);x.fillStyle=STUCK;x.beginPath();x.ellipse(M,Y(U+.95),.55,.5,0,0,7);x.fill();for(let a=0;a<6;a++)for(let b=0;b<6;b++){const X=M-.33+a*.11,h=U+.62+b*.11;if(Math.hypot(X+.055-M,h+.055-U-.95)<.36)R((a+b)%2?'#e8eef2':'#3f79b4',X,h,.11,h+.11)}
        x.restore();
        const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),mat({map:t,alphaTest:.5,side:THREE.DoubleSide,roughness:.85},{key:'rath'}));const X=(q[0]+e[0])/2+nx*.16,Z=(q[1]+e[1])/2+nz*.16,y0=G(X,Z);m.position.set(X,y0+H/2,Z);m.rotation.y=dirR(nx,nz);m.castShadow=m.receiveShadow=true;scene.add(m);
        // Obelisk mit Stern, zwei Kupferurnen
        const GOLD='#d9ac3a',tp=(o,h)=>[X+nz*o,y0+h,Z-nx*o];{const p=tp(0,0);P.push(box(.75,.8,.6,p[0],y0+U+2.55,p[2],'#5d625f',.8,0,0,dirR(nx,nz)),cyl(.04,.33,2,p[0],y0+U+3.9,p[2],'#5a5f5c',.8,0,0,4),cyl(.025,.025,.9,p[0],y0+U+5.2,p[2],GOLD,.3,.9),ball(.13,p[0],y0+U+5.6,p[2],GOLD,.3,.9));for(let i=0;i<4;i++){const a=i*Math.PI/4,d=Math.cos(a)*.42,h=Math.sin(a)*.42;P.push(tube([p[0]-nz*d,y0+U+5.6-h,p[2]+nx*d],[p[0]+nz*d,y0+U+5.6+h,p[2]-nx*d],.022,GOLD,.3,.9))}}
        for(const o of[-4.7,4.7]){const p=tp(o,E+3.3),K='#4f7a66';P.push(box(.95,.18,.7,p[0],p[1],p[2],'#7f8580',.9,0,0,dirR(nx,nz)),cyl(.14,.24,.3,p[0],p[1]+.24,p[2],K,.55,.4,0,12),cyl(.4,.16,.5,p[0],p[1]+.62,p[2],K,.55,.4,0,12),cyl(.2,.36,.22,p[0],p[1]+.98,p[2],K,.55,.4,0,12),ball(.13,p[0],p[1]+1.2,p[2],GOLD,.3,.9),cyl(.01,.06,.35,p[0],p[1]+1.45,p[2],GOLD,.3,.9))}}}
    scene.add(mesh(join(P)));
  }
  water(g,op=.7,col=0x2aa7c4){const m=mat({color:col,roughness:.05,transparent:true,opacity:op},{noWeather:true,key:'pool',fMain:`{vec2 q=vWP.xz;float t=uTime*.8;vec2 e=vec2(.08,0);
      #define PW(p) (vn((p)*1.6+t)+.5*vn((p)*3.7-t*1.3))
      float a=PW(q);vec2 g=vec2(PW(q+e.xy)-a,PW(q+e.yx)-a)/e.x*.07;wN=normalize(vec3(-g.x,1.,-g.y));normal=normalize((viewMatrix*vec4(wN,0.)).xyz);}`});const o=new THREE.Mesh(g,m);o.renderOrder=3;o.receiveShadow=true;this.scene.add(o);return o}
  update(px,pz,night,t,clock){for(const n of this.near)n.update(px,pz);this.updateDoors(px,pz);this.glow.material.opacity=night*.8;this.glow.visible=night>.02;
    if(night>.02&&(this.lt=(this.lt||0)-1)<0){this.lt=20;const l=this.lamps.map(q=>[Math.hypot(q.x-px,q.z-pz),q]).filter(a=>a[0]<60).sort((a,b)=>a[0]-b[0]);this.pl.forEach((p,i)=>{const q=l[i]&&l[i][1];if(q)p.position.set(q.x+Math.sin(q.r)*1.05,q.y+4.3,q.z+Math.cos(q.r)*1.05);p.intensity=q?38*night:0})}else if(night<=.02&&this.pl[0]?.intensity)this.pl.forEach(p=>p.intensity=0);
    const ph=Math.floor(t/11)%2,yl=t%11>9,C=new THREE.Color(),M=new THREE.Matrix4();if(ph!==this._ph||yl!==this._yl){this._ph=ph;this._yl=yl;this.sigs.forEach((s,i)=>{const go=(i%2)===ph,st=go?(yl?1:2):0;M.makeTranslation(s.x+Math.sin(s.r)*.17,s.y+3.36-st*.26,s.z+Math.cos(s.r)*.17);this.sigL.setMatrixAt(i,M);this.sigL.setColorAt(i,C.set(['#ff2a1a','#ffb400','#23ff6a'][st]).multiplyScalar(2.2))});this.sigL.count=this.sigs.length;this.sigL.instanceMatrix.needsUpdate=true;if(this.sigL.instanceColor)this.sigL.instanceColor.needsUpdate=true}
    const h=clock%12/12*-Math.PI*2,m=clock%1*-Math.PI*2;for(const[a,b]of this.hands){a.rotation.z=h;b.rotation.z=m}
  }
}
