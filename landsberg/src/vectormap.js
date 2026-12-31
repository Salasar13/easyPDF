// Straßen/Flächen als Path2D: zeichnet die nahen Bodenmasken, die Klassenkarte (Physik) und die Minikarte
import {HALF} from './core.js';
export const WIDTH={motorway:11,motorway_link:5.5,trunk:8,trunk_link:5,primary:7.5,secondary:7,tertiary:6.4,residential:5.6,unclassified:5.4,living_street:5,service:3.6,track:2.8,pedestrian:5,footway:2,cycleway:2.4,path:1.5,steps:2.2,bridleway:2,rail:3.2,busway:4};
export const DRIVE=new Set(['motorway','motorway_link','trunk','trunk_link','primary','secondary','tertiary','residential','unclassified','living_street','service']);
const R='#f00',G='#0f0',B='#00f',W='#fff',Y='#ff0',C='#0ff',M='#f0f',K='#000';
const surf=(r,d)=>{const s=r.surface||'';if(/sett|cobble|unhewn|pebble/.test(s))return G;if(/paving|slab/.test(s))return Y;if(/gravel|compacted|unpaved|dirt|ground|earth|sand/.test(s))return B;if(/grass/.test(s))return null;if(/asphalt|concrete|paved|metal/.test(s))return R;return d};
export function features(vec){
  const F=[],P=(p,close,h)=>{const q=new Path2D();const add=a=>{a.forEach((c,i)=>i?q.lineTo(c[0],c[1]):q.moveTo(c[0],c[1]));if(close)q.closePath()};add(p);if(h)h.forEach(add);return q};
  const bb=(p,m)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,z]of p){a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);d=Math.max(d,z)}return[a-m,b-m,c+m,d+m]};
  const add=(z,p,o,q)=>F.push({z,b:bb(p,(o.w||0)+.5),path:q||P(p,!!o.fill),...o});
  for(const a of vec.areas){const q=P(a.p,true,a.h),k=a.k;
    if(k==='parking'){add(20,a.p,{fill:surf(a,R)||R,kind:'road'},q)}
    else if(k==='paving')add(21,a.p,{fill:surf(a,G)||G,kind:'square'},q);
    else if(k==='asphalt')add(21,a.p,{fill:R,kind:'road'},q);
    else if(k==='gravel'||k==='sand')add(5,a.p,{fill:k==='sand'?M:B,kind:'sand'},q);
    else if(k==='ballast')add(4,a.p,{fill:B,kind:'rail'},q);
    else if(k==='play')add(6,a.p,{fill:M,kind:'grass',alpha:.55},q);
    else if(k==='track'){add(8,a.p,{fill:C,kind:'sport'},q)}
    else if(k==='pitch'){const s=a.sport||'',hard=/asphalt|concrete|tartan|acrylic|clay|artificial|sand/.test(a.surface||'')||/basket|tennis|multi|skate|hockey/.test(s);
      add(9,a.p,{fill:/beach|sand/.test(s+(a.surface||''))?M:/boules/.test(s)?B:/skate/.test(s)?R:hard&&!/soccer|football/.test(s)?C:K,kind:'sport'},q);
      add(10,a.p,{line:W,w:.12,kind:'x'},q);if(/soccer|football/.test(s)&&a.p.length<8)pitchLines(a.p,add)}
    else if(k==='forest'||k==='scrub'||k==='grass'||k==='meadow'||k==='farm')add(1,a.p,{kind:k},q)}
  const cnt=new Map(),key=p=>p[0]+','+p[1];
  for(const r of vec.roads)if(DRIVE.has(r.c)&&r.c!=='service'){r.p.forEach((p,i)=>{const k=key(p),e=cnt.get(k)||{n:0,w:0,p};e.n+=i&&i<r.p.length-1?2:1;e.w=Math.max(e.w,WIDTH[r.c]);cnt.set(k,e)})}
  for(const r of vec.roads){const w=r.w=Math.min(+r.width||WIDTH[r.c]||3,14)*(r.oneway==='yes'&&/secondary|tertiary|primary/.test(r.c)?.65:1),q=P(r.p),major=/primary|secondary|tertiary/.test(r.c);r.b=bb(r.p,w);
    if(r.c==='rail'){add(12,r.p,{line:B,w:3.4,kind:'rail'},q);add(13,r.p,{line:M,w:2.4,dash:[.26,.4],kind:'x',cap:'butt'},q);continue}
    if(r.c==='steps'){add(24,r.p,{line:Y,w,kind:'path',cap:'butt'},q);add(25,r.p,{line:R,w,dash:[.05,.3],cap:'butt',kind:'x'},q);continue}
    if(!DRIVE.has(r.c)){const s=surf(r,r.c==='path'||r.c==='track'||r.c==='bridleway'?B:r.c==='pedestrian'?G:/footway/.test(r.c)?(r.footway?Y:B):R);if(s)add(r.c==='pedestrian'?22:15,r.p,{line:s,w,kind:'path'},q);continue}
    const s=surf(r,R)||B,walk=/residential|secondary|tertiary|living|primary|unclassified/.test(r.c)&&s!==B&&r.sidewalk!=='no'&&r.sidewalk!=='none';
    if(walk)add(18,r.p,{line:Y,w:w+3.4,kind:'path'},q);
    add(r.c==='service'?26:28,r.p,{line:s,w,kind:'road',major,mw:/motorway|trunk/.test(r.c)},q);
    if(s===R&&(major&&r.oneway!=='yes'))add(30,r.p,{line:W,w:.14,dash:[3,4.5],cap:'butt',kind:'x'},q);
    if(/motorway|trunk/.test(r.c)&&!/link/.test(r.c)){add(29,r.p,{line:W,w:w-.8,kind:'x',cap:'butt'},q);add(29.1,r.p,{line:R,w:w-1.15,kind:'x',cap:'butt'},q);add(30,r.p,{line:W,w:.16,dash:[6,12],cap:'butt',kind:'x'},q)}}
  for(const e of cnt.values())if(e.n>2){const q=new Path2D();q.arc(e.p[0],e.p[1],e.w/2+1.2,0,7);F.push({z:31,b:bb([e.p],e.w),path:q,fill:R,kind:'x',junction:1})}
  // Zebrastreifen an echten Querungen
  const seg=[];for(const r of vec.roads)if(DRIVE.has(r.c)&&/secondary|tertiary|residential|primary/.test(r.c))for(let i=0;i<r.p.length-1;i++)seg.push([r.p[i],r.p[i+1],r.w]);
  for(const c of vec.pts.crossing||[]){let best=null,bd=3;for(const s of seg){const[a,b]=s,dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;if(!l)continue;const t=Math.max(0,Math.min(1,((c[0]-a[0])*dx+(c[1]-a[1])*dy)/l)),d=Math.hypot(a[0]+dx*t-c[0],a[1]+dy*t-c[1]);if(d<bd){bd=d;best=s}}
    if(best){const[a,b,w]=best,l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,p=[[c[0]-nx*w/2,c[1]-ny*w/2],[c[0]+nx*w/2,c[1]+ny*w/2]];add(33,p,{line:W,w:3.2,dash:[.5,.5],cap:'butt',kind:'x'})}}
  // Parkbuchten
  for(const a of vec.areas)if(a.k==='parking'){const q=P(a.p,true);let bi=0,bl=0;a.p.forEach((p,i)=>{const n=a.p[(i+1)%a.p.length],l=Math.hypot(n[0]-p[0],n[1]-p[1]);if(l>bl){bl=l;bi=i}});
    const p=a.p[bi],n=a.p[(bi+1)%a.p.length],ux=(n[0]-p[0])/bl,uy=(n[1]-p[1])/bl;a.u=[ux,uy];a.o=p;F.push({z:22,b:bb(a.p,0),path:q,stalls:[p,ux,uy,bl],kind:'x'})}
  return F.sort((a,b)=>a.z-b.z);
}
function pitchLines(p,add){ // Fußballfeldlinien aus dem Umriss ableiten
  let bi=0,bl=0;p.forEach((a,i)=>{const n=p[(i+1)%p.length],l=Math.hypot(n[0]-a[0],n[1]-a[1]);if(l>bl){bl=l;bi=i}});const f=pitchFrame(p),{c,u,v,L,B:BB}=f;if(L<30)return;
  const at=(a,b)=>[c[0]+u[0]*a+v[0]*b,c[1]+u[1]*a+v[1]*b],ln=(q,o={})=>add(10,q,{line:W,w:.13,kind:'x',...o});
  ln([at(0,-BB/2),at(0,BB/2)]);const r=Math.min(9.15,BB*.14);ln([...Array(33)].map((_,i)=>at(Math.cos(i/16*Math.PI)*r,Math.sin(i/16*Math.PI)*r)));
  for(const s of[-1,1]){const k=BB/68;for(const[d,w]of[[16.5,40.3],[5.5,18.3]])ln([at(s*L/2,-w*k/2),at(s*(L/2-d*k),-w*k/2),at(s*(L/2-d*k),w*k/2),at(s*L/2,w*k/2)])}}
export function pitchFrame(p){let bl=0,u=[1,0];p.forEach((a,i)=>{const n=p[(i+1)%p.length],l=Math.hypot(n[0]-a[0],n[1]-a[1]);if(l>bl){bl=l;u=[(n[0]-a[0])/l,(n[1]-a[1])/l]}});const v=[-u[1],u[0]];let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of p){const s=q[0]*u[0]+q[1]*u[1],t=q[0]*v[0]+q[1]*v[1];a=Math.min(a,s);b=Math.max(b,s);c=Math.min(c,t);d=Math.max(d,t)}
  return{c:[u[0]*(a+b)/2+v[0]*(c+d)/2,u[1]*(a+b)/2+v[1]*(c+d)/2],u,v,L:b-a,B:d-c}}
export function drawMask(x,F,x0,z0,size,px){
  const s=px/size;x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,px,px);x.setTransform(s,0,0,s,-x0*s,-z0*s);x.lineJoin='round';
  for(const f of F){const b=f.b;if(b[2]<x0||b[3]<z0||b[0]>x0+size||b[1]>z0+size)continue;
    x.globalAlpha=f.alpha||1;
    if(f.stalls){x.save();x.clip(f.path);const[p,ux,uy,l]=f.stalls;x.strokeStyle='#fff';x.lineWidth=.1;x.beginPath();for(let r=0;r<12;r++)for(let i=0;i<=l/2.5;i++){const o=r*11.5,q=i*2.5;for(const g of[1,-1]){const X=p[0]+ux*q-uy*o*g,Z=p[1]+uy*q+ux*o*g;x.moveTo(X,Z);x.lineTo(X-uy*5*g,Z+ux*5*g)}}x.stroke();x.restore()}
    else if(f.fill){x.fillStyle=f.fill;x.fill(f.path,'evenodd')}
    else if(f.line){x.strokeStyle=f.line;x.lineWidth=f.w;x.lineCap=f.cap||'round';x.setLineDash(f.dash||[]);x.stroke(f.path)}}
  x.globalAlpha=1;x.setLineDash([]);
}
// 2048² Übersichtskarte im Kartenstil für Minikarte und Vollbildkarte
export function drawMap(F,bld,water,overview){
  const n=2048,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),s=n/(2*HALF);x.fillStyle='#2b3a33';x.fillRect(0,0,n,n);x.setTransform(s,0,0,s,HALF*s,HALF*s);
  const col={forest:'#22402f',scrub:'#294a35',grass:'#35543d',meadow:'#3a5a40',farm:'#474b38',square:'#7a7263',road:'#4b5254',sand:'#8a8060',sport:'#3f7a55',rail:'#555'};
  for(const f of F)if(f.kind!=='x'&&f.kind!=='path'&&!f.line){x.fillStyle=col[f.kind]||'#333';x.fill(f.path,'evenodd')}
  if(water){x.save();x.imageSmoothingEnabled=true;x.drawImage(water,-HALF,-HALF,2*HALF,2*HALF);x.restore()}
  x.fillStyle='#1b211f';for(const b of bld){x.beginPath();b.p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fillStyle=b.n?'#8d8577':'#59615c';x.fill()}
  x.lineJoin=x.lineCap='round';for(const f of F)if(f.line&&f.kind!=='x'){x.strokeStyle=f.mw?'#e0913d':f.major?'#f2d27a':f.kind==='road'?'#cfd6d3':f.kind==='rail'?'#111':'#93a096';x.lineWidth=f.kind==='path'?1.4:f.w+2;x.stroke(f.path)}
  return c;
}
