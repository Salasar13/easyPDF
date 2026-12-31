// Gemeinsame Basis: Laden, Zufall, Uniforms, Materialfabrik mit Wetter, Geometrie-Baukasten
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE,mergeGeometries};
export const HALF=2000, V3=(x,y,z)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const angDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const hash=(a,b=0)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const pick=(a,r=Math.random())=>a[Math.floor(r*a.length)];
export const isTouch=matchMedia('(pointer:coarse)').matches;
export const progress={done:0,total:16e6,cb:()=>{}};
async function bytes(url){
  const r=await fetch(url);if(!r.ok)throw Error(`${url}: ${r.status}`);
  const rd=r.body.getReader(),c=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;c.push(value);n+=value.length;progress.done+=value.length;progress.cb()}
  const b=new Uint8Array(n);let o=0;for(const x of c){b.set(x,o);o+=x.length}
  if(b[0]!==0x1f||b[1]!==0x8b)return b;                         // manche Hoster entpacken selbst
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
export const loadBin=u=>bytes('data/'+u), loadJson=async u=>JSON.parse(new TextDecoder().decode(await bytes('data/'+u)));
const TL=new THREE.TextureLoader();
export const loadTex=(u,o={})=>new Promise((ok,no)=>TL.load('data/'+u,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;Object.assign(t,o);ok(t)},undefined,no));

export const U={uTime:{value:0},uWet:{value:0},uSnow:{value:0},uNight:{value:0},uWind:{value:.3},uRain:{value:0},uCam:{value:V3(0,0,0)}};
const COMMON=`uniform float uTime,uWet,uSnow,uNight,uWind,uRain;uniform vec3 uCam;varying vec3 vWP;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.25+vn(p*4.1+3.)*.125+vn(p*8.3)*.0625;}
`;
// MeshStandardMaterial mit Haken; Nässe und Schnee gelten überall gleich
export function mat(o={},h={}){
  const m=new(o.clearcoat?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)(o);
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U,h.uniforms||{});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${COMMON}${h.vPars||''}`)
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>\n${h.vNormal||''}`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>\n${h.vMain||''}`)
      .replace('#include <project_vertex>',`#include <project_vertex>\n{vec4 wp_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp_=instanceMatrix*wp_;\n#endif\nvWP=(modelMatrix*wp_).xyz;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\n${COMMON}${h.fPars||''}`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nvec3 wN=inverseTransformDirection(normal,viewMatrix);float snowAmt=uSnow,wetAmt=uWet;\n${h.fMain||''}\n${h.noWeather?'':`{
        float up=smoothstep(.35,.8,wN.y);float sn=up*snowAmt*smoothstep(.0,.35,snowAmt*1.3-.55+fbm(vWP.xz*.9)*.8);
        diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.38*wetAmt*(.3+.7*up)),vec3(.86,.89,.94),sn);
        roughnessFactor=mix(mix(roughnessFactor,roughnessFactor*.42,wetAmt*(.35+.65*up)),.85,sn);metalnessFactor*=1.-sn;}`}`);
  };
  m.customProgramCacheKey=()=>(h.key||'')+(h.noWeather?'n':'w');
  return m;
}
// Teile mit Farbe + (Rauheit, Metall, Leuchten) zu einer Geometrie verschmelzen
export function part(g,color,r=.8,m=0,e=0){
  g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,c=new THREE.Color(color),C=new Float32Array(n*3),M=new Float32Array(n*3);
  for(let i=0;i<n;i++){C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b;M[i*3]=r;M[i*3+1]=m;M[i*3+2]=e}
  g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('aM',new THREE.BufferAttribute(M,3));g.deleteAttribute('uv');g.deleteAttribute('uv1');return g;
}
export const join=p=>mergeGeometries(p,false);
export const box=(w,h,d,x=0,y=0,z=0,c='#888',r,m,e,ry=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);return part(g.translate(x,y,z),c,r,m,e)};
export const cyl=(a,b,h,x=0,y=0,z=0,c='#888',r,m,e,s=12)=>part(new THREE.CylinderGeometry(a,b,h,s).translate(x,y,z),c,r,m,e);
export const ball=(a,x=0,y=0,z=0,c='#888',r,m,e,s=12)=>part(new THREE.SphereGeometry(a,s,s*.7|0).translate(x,y,z),c,r,m,e);
export function tube(p,q,rad,c,r,m,e,seg=8){const a=V3(...p),b=V3(...q),d=b.clone().sub(a),g=new THREE.CylinderGeometry(rad,rad,d.length(),seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return part(g,c,r,m,e)}
const AM={vPars:'attribute vec3 aM;varying vec3 vM;',vMain:'vM=aM;',fPars:'varying vec3 vM;uniform float uGlow;',
  fMain:'roughnessFactor=vM.x;metalnessFactor=vM.y;totalEmissiveRadiance+=diffuseColor.rgb*vM.z*uGlow;'};
export const propMat=(o={},glow=null)=>mat({vertexColors:true,...o},{...AM,uniforms:{uGlow:glow||{value:1}},key:'prop'+(o.clearcoat?'c':'')});
export const PROP=propMat(), PROP2=propMat({side:THREE.DoubleSide}), NIGHT={value:0}, PROPN=propMat({},NIGHT);
export const mesh=(g,m=PROP,cast=true)=>{const x=new THREE.Mesh(g,m);x.castShadow=cast;x.receiveShadow=true;return x};
export function textTex(txt,{w=512,h=128,bg='#1d3a2a',fg='#fff',font='600 64px Georgia,serif',border}={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}
  if(border){x.strokeStyle=border;x.lineWidth=6;x.strokeRect(6,6,w-12,h-12)}
  x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let s=+font.match(/(\d+)px/)[1];const L=txt.split('\n');
  do{x.font=font.replace(/\d+px/,s+'px');s-=2}while(s>10&&Math.max(...L.map(l=>x.measureText(l).width))>w*.9);
  L.forEach((l,i)=>x.fillText(l,w/2,h/2+(i-(L.length-1)/2)*(s+8)));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
