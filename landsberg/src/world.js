// Setzt die Stadt zusammen
import {THREE,HALF,loadBin,loadJson,loadTex,U} from './core.js';
import {features,drawMask,drawMap} from './vectormap.js';
import {extraFeatures,setPools,carvePools} from './activities.js';
import {Terrain,decodeTerrain,decodeWater,makeHeight,buildWater} from './terrain.js';
import {Physics} from './physics.js';
import {Buildings} from './buildings.js';
import {Nature} from './nature.js';
import {Props,buildBridges,buildWalls} from './props.js';
export const CLS={GRAS:0,ASPHALT:1,PFLASTER:2,KIES:3,PLATTEN:4,TARTAN:5,SAND:6,WALD:7,KAHL:8,WASSER:9};
function classRaster(F,bld,over,h,W){ // 1-m-Klassenkarte für Grip, Schrittgeräusche und Gras
  const n=4000,o=new Uint8Array(n*n),c=document.createElement('canvas');c.width=n;c.height=500;const x=c.getContext('2d',{willReadFrequently:true}),ov=document.createElement('canvas');ov.width=ov.height=2000;const y=ov.getContext('2d',{willReadFrequently:true});y.drawImage(over.image,0,0,2000,2000);const D=y.getImageData(0,0,2000,2000).data;
  const wood=F.filter(f=>f.kind==='forest'||f.kind==='scrub');
  for(let s=0;s<8;s++){x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,n,500);const z0=s*500-HALF;x.setTransform(1,0,0,1,HALF,-z0);
    x.fillStyle='rgb(0,60,0)';for(const f of wood)if(f.b[3]>z0&&f.b[1]<z0+500)x.fill(f.path,'evenodd');
    for(const f of F){if(f.b[3]<z0||f.b[1]>z0+500||f.kind==='x'||f.stalls)continue;if(f.fill){x.fillStyle=f.fill;x.fill(f.path,'evenodd')}else if(f.line){x.strokeStyle=f.line;x.lineWidth=f.w+.6;x.lineCap='round';x.stroke(f.path)}}
    x.fillStyle='#f00';for(const b of bld){if(b.p[0][1]<z0-90||b.p[0][1]>z0+590)continue;x.beginPath();b.p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.fill()}
    const d=x.getImageData(0,0,n,500).data;for(let j=0;j<500;j++)for(let i=0;i<n;i++){const k=(j*n+i)*4,r=d[k]>127,g=d[k+1]>127,b=d[k+2]>127;let v;
      if(r&&g&&b)v=1;else if(r&&g)v=4;else if(g&&b)v=5;else if(r&&b)v=6;else if(r)v=1;else if(g)v=2;else if(b)v=3;else if(d[k+1]>30)v=7;else{const q=(((s*500+j)>>1)*2000+(i>>1))*4;v=2*D[q+1]-D[q]-D[q+2]*1.03>5?0:8}
      const J=s*500+j,w=(J>>1)*2001+(i>>1);if(W[w]>h[w]+.05)v=9;o[J*n+i]=v}}
  return(x,z)=>{const i=x+HALF|0,j=z+HALF|0;return i<0||j<0||i>=n||j>=n?0:o[j*n+i]}}
export async function buildWorld(scene,renderer,q,step){
  const[tb,wb,vec,bd,bb,over,nat]=await Promise.all([loadBin('terrain.bin'),loadBin('water.bin'),loadJson('vector.json'),loadJson('buildings.json'),loadBin('bld.bin'),loadTex('overview.webp'),Nature.load()]);
  await step('Gelände');setPools(vec.pools);const h=decodeTerrain(tb);carvePools(h);const W=decodeWater(wb),height=makeHeight(h),F=features(vec),w={vec,F,h};extraFeatures(F);
  w.water=buildWater(scene,W,h);w.phys=new Physics(height,w.water.at);
  await step('Bodentexturen');w.terrain=new Terrain(scene,h,F,over,q);
  await step('11.996 Gebäude');w.bld=new Buildings(scene,w.phys,bd,bb,vec);buildBridges(scene,w.phys,vec.roads);buildWalls(scene,w.phys,vec.walls,vec.roads);
  await step('Straßenklassen');w.classAt=classRaster(F,bd.b,over,h,W);
  // Straßen in Rasterzellen für Abfragen
  const RC=50,rc=new Map();for(const r of vec.roads)for(let i=0;i<r.p.length-1;i++){const a=r.p[i],b=r.p[i+1];for(let x=Math.floor(Math.min(a[0],b[0])/RC);x<=Math.floor(Math.max(a[0],b[0])/RC);x++)for(let z=Math.floor(Math.min(a[1],b[1])/RC);z<=Math.floor(Math.max(a[1],b[1])/RC);z++){const k=x+'_'+z;(rc.get(k)||rc.set(k,[]).get(k)).push([a,b,r])}}
  w.nearRoad=(x,z,ok=()=>true)=>{let best=null,bd=1e9;const X=Math.floor(x/RC),Z=Math.floor(z/RC);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const s of rc.get((X+i)+'_'+(Z+j))||[]){if(!ok(s[2]))continue;const[a,b]=s,dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z);if(d<bd){bd=d;best=s}}return best&&{d:bd,r:best[2],a:best[0],b:best[1]}};
  w.bld.roadDist=(x,z,name)=>(name&&w.nearRoad(x,z,r=>r.name===name)?.d)??w.nearRoad(x,z,r=>r.c!=='rail')?.d??60;
  await step('26.877 Bäume');w.nature=new Nature(scene,nat,w.phys,renderer,q);
  await step('Stadtmöbel');w.props=new Props(scene,w.phys,w.bld,vec,q);
  w.map=drawMap(F,bd.b,w.water.mapCanvas);
  return w;
}
