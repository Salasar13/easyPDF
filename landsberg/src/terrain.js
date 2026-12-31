// Gelände (amtliches DGM, 2 m), nahe Bodenmasken, Wasserflächen
import {THREE,HALF,U,mat,loadTex,clamp,smooth} from './core.js';
import {groundArrays} from './textures.js';
import {drawMask} from './vectormap.js';
export const NG=2001;
function unshuffle(b,n){const o=new Uint16Array(n);for(let i=0;i<n;i++)o[i]=b[i]|b[n+i]<<8;return o}
export function decodeTerrain(b){const n=NG*NG,d=new Int16Array(unshuffle(b,n).buffer),h=new Float32Array(n);let a=0;for(let j=0;j<NG;j++){a=j?Math.round((h[(j-1)*NG]+20)*100)+d[j*NG]:d[0];h[j*NG]=a/100-20;for(let i=1;i<NG;i++){a+=d[j*NG+i];h[j*NG+i]=a/100-20}}return h}
export function decodeWater(b){const n=NG*NG,u=unshuffle(b,n),w=new Float32Array(n);for(let i=0;i<n;i++)w[i]=u[i]?(u[i]-2000)/100:NaN;return w}
export const makeHeight=h=>(x,z)=>{let u=clamp((x+HALF)/2,0,NG-1.001),v=clamp((z+HALF)/2,0,NG-1.001);const i=u|0,j=v|0;u-=i;v-=j;const k=j*NG+i,a=h[k],b=h[k+1],c=h[k+NG],d=h[k+NG+1];
  return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)};   // gleiche Dreiecke wie das Netz
const CH=250,N=16,GP=`uniform sampler2D tDop,tMask;uniform vec4 uDop;uniform vec3 uOrg;uniform float uHas,uFar;uniform highp sampler2DArray tAlb,tNor;uniform vec2 uPl;`;
const GF=`
 vec2 wp=vWP.xz;vec3 dop=texture2D(tDop,wp*uDop.xy+uDop.zw).rgb;dop=pow(dop,vec3(1.12))*.92;
 float dC=distance(wp,uCam.xz),nearW=uHas*(1.-smoothstep(uFar*.68,uFar,distance(wp,uPl)));
 vec3 far=dop*(.9+.2*fbm(wp*.35));vec3 col=far;float ro=.93;vec3 nm=vec3(0,0,1);
 if(nearW>.002){
  vec3 m=smoothstep(.27,.73,texture2D(tMask,(wp-uOrg.xy)/uOrg.z).rgb);float nt0=max(m.r,max(m.g,m.b));
  if(nt0>.01&&nt0<.99){vec2 wq=wp+(vec2(vn(wp*2.6)+vn(wp*9.),vn(wp*2.6+31.)+vn(wp*9.+31.))-1.)*.24;vec3 m2=smoothstep(.27,.73,texture2D(tMask,(wq-uOrg.xy)/uOrg.z).rgb);m=mix(m,m2,step(m.r*m.g*m.b,.5));}
  float w=min(m.r,min(m.g,m.b));m-=w;float y=min(m.r,m.g),c=min(m.g,m.b),p=min(m.r,m.b);m-=vec3(y+p,y+c,c+p);m=max(m,0.);
  float nat=clamp(1.-(m.r+m.g+m.b+w+y+c+p),0.,1.);
  vec3 db=textureLod(tDop,wp*uDop.xy+uDop.zw,2.5).rgb;float gr=smoothstep(-.004,.022,2.*db.g-db.r-db.b*1.05);float dark=1.-smoothstep(.02,.075,db.g);
  float grass=nat*gr*(1.-dark*.75),soil=nat*gr*dark*.75,bare=nat*(1.-gr);
  float big=fbm(wp*.11),md=fbm(wp*.7);
  vec4 aA=vec4(0);vec3 nA=vec3(0);
  #define L(W,l,S) if(W>.01){vec3 q=vec3(wp/S,float(l));vec4 a=texture(tAlb,q);vec3 b=texture(tNor,q).xyz;aA+=a*W;nA+=vec3(b.xy*2.-1.,b.z)*W;}
  L(m.r+w,0,3.2) L(m.g,1,2.4) L(m.b,2,3.) L(y,3,2.4) L(c,4,3.) L(p,5,2.) L(soil,7,3.4)
  if(grass>.01){vec4 a=texture(tAlb,vec3(wp/2.3,6.)),b2=texture(tAlb,vec3(wp.yx/7.1,6.));vec3 t=normalize(db+.01)*1.732*.55;a.rgb=mix(a.rgb,b2.rgb,.4)*mix(vec3(1),t*1.7,.6)*(.75+.5*big);a.rgb*=clamp(.55+db.g*4.,.7,1.35);vec3 b=texture(tNor,vec3(wp/2.3,6.)).xyz;aA+=a*grass;nA+=vec3(b.xy*2.-1.,b.z)*grass;}
  if(bare>.01){vec4 a=texture(tAlb,vec3(wp/2.6,1.));vec3 b=texture(tNor,vec3(wp/2.6,1.)).xyz;a.rgb=mix(a.rgb,db*1.15+.02,.45);aA+=a*bare;nA+=vec3(b.xy*2.-1.,b.z)*bare;}
  aA.rgb*=mix(.86,1.12,big+md*.25);
  float wear=smoothstep(.25,.75,fbm(wp*1.7)+.18);aA.rgb=mix(aA.rgb,vec3(.68),w*(.45+.5*wear));
  float curb=smoothstep(.25,.5,min(y,m.r+m.g))*step(dC,90.);aA.rgb=mix(aA.rgb,vec3(.42,.41,.39)*(.8+.3*md),curb*.9);
  {float as=m.r*(1.-w),fn=vn(wp*.45)+.5*vn(wp*1.3),ck=smoothstep(.0,.03,abs(fn-.74)+.02*vn(wp*14.));vec2 pc=floor(wp/vec2(7.,5.)),pf=abs(fract(wp/vec2(7.,5.))-.5);float pt=step(.86,h21(pc))*step(pf.x,.3+.12*h21(pc+3.))*step(pf.y,.34);
   aA.rgb*=1.-as*(.34*(1.-ck)*step(.45,vn(wp*.07))+.2*pt);aA.rgb*=mix(1.,.8+.4*vn(wp*.21+7.),as);}  // Risse, Flicken
  // Pfützen
  float pud=smoothstep(.52,.62,fbm(wp*.33+4.)+md*.12)*uWet*(m.r+m.g+y*.6+w)*(1.-uSnow);
  col=mix(far,aA.rgb,nearW);ro=mix(ro,mix(aA.a,.04,pud),nearW);
  nm=vec3(nA.xy*nearW*(1.-pud)*(1.-smoothstep(25.,90.,dC)),1.);
  if(uRain>.05&&pud>.1){vec2 g=floor(wp*5.),f=fract(wp*5.)-.5;float r=h21(g),t=fract(uTime*1.3+r);nm.xy+=normalize(f+.001)*sin((length(f)-t*.5)*50.)*.25*(1.-t)*step(length(f),t*.5)*uRain;}
  col=mix(col,col*.55,pud);
 }
 diffuseColor.rgb=col;roughnessFactor=ro;
 {vec3 T=normalize((viewMatrix*vec4(1,0,0,0)).xyz),Bt=normalize((viewMatrix*vec4(0,0,1,0)).xyz);normal=normalize(normal+T*nm.x+Bt*nm.y);wN=inverseTransformDirection(normal,viewMatrix);}
`;
export class Terrain{
  constructor(scene,h,F,overview,q){
    this.h=h;this.F=F;this.g=new THREE.Group();scene.add(this.g);this.ch=[];this.q=q;[this.tA,this.tN]=groundArrays();this.over=overview;this.tiles={};this.masks=new Map();this.pl=new THREE.Vector2();this.far={value:q.maskR};
    this.black=new THREE.DataTexture(new Uint8Array(4),1,1);this.black.needsUpdate=true;this.idx={};
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u={tDop:{value:overview},tMask:{value:this.black},uDop:{value:new THREE.Vector4(1/4000,-1/4000,.5,.5)},uOrg:{value:new THREE.Vector3(i*CH-HALF,j*CH-HALF,CH)},uHas:{value:0},uFar:this.far,tAlb:{value:this.tA},tNor:{value:this.tN},uPl:{value:this.pl}};
      const m=new THREE.Mesh(this.geo(i,j,5),mat({roughness:1},{fPars:GP,fMain:GF,uniforms:u,key:'ground'}));m.receiveShadow=true;m.matrixAutoUpdate=false;m.updateMatrix();this.g.add(m);this.ch.push({i,j,m,u,lod:5,lo:m.geometry,hi:null,cx:i*CH-HALF+CH/2,cz:j*CH-HALF+CH/2})}
  }
  index(n){if(this.idx[n])return this.idx[n];const a=[],w=n+1;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*w+i;a.push(k,k+w,k+1,k+1,k+w,k+w+1)}
    const b=w*w,ring=[];for(let i=0;i<n;i++)ring.push(i);for(let j=0;j<n;j++)ring.push(j*w+n);for(let i=n;i>0;i--)ring.push(n*w+i);for(let j=n;j>0;j--)ring.push(j*w);const L=ring.length;for(let k=0;k<L;k++){const p=ring[k],q=ring[(k+1)%L],P=b+k,Q=b+(k+1)%L;a.push(p,q,P,q,Q,P)}
    return this.idx[n]={i:new THREE.BufferAttribute(new Uint16Array(a),1),ring}}
  geo(ci,cj,st){const n=125/st,w=n+1,{i:ix,ring}=this.index(n),V=w*w+ring.length,p=new Float32Array(V*3),nn=new Float32Array(V*3),h=this.h,i0=ci*125,j0=cj*125;let lo=1e9,hi=-1e9;
    const at=(a,b)=>h[clamp(b,0,NG-1)*NG+clamp(a,0,NG-1)];
    for(let j=0;j<w;j++)for(let i=0;i<w;i++){const a=i0+i*st,b=j0+j*st,k=(j*w+i)*3,y=at(a,b),dx=(at(a-st,b)-at(a+st,b))/(4*st),dz=(at(a,b-st)-at(a,b+st))/(4*st),l=1/Math.hypot(dx,1,dz);p[k]=a*2-HALF;p[k+1]=y;p[k+2]=b*2-HALF;nn[k]=dx*l;nn[k+1]=l;nn[k+2]=dz*l;lo=Math.min(lo,y);hi=Math.max(hi,y)}
    ring.forEach((r,q)=>{const k=(w*w+q)*3;for(let c=0;c<3;c++){p[k+c]=p[r*3+c];nn[k+c]=nn[r*3+c]}p[k+1]-=st>1?5:2});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setIndex(ix);
    const c=new THREE.Vector3(ci*CH-HALF+CH/2,(lo+hi)/2,cj*CH-HALF+CH/2);g.boundingSphere=new THREE.Sphere(c,Math.hypot(CH*.71,(hi-lo)/2+3));return g}
  async tile(i,j){const k=i+'_'+j;if(this.tiles[k])return;this.tiles[k]={t:null};const t=await loadTex(`tiles/${k}.webp`);this.tiles[k].t=t;for(const c of this.ch)if((c.i>>1)===i&&(c.j>>1)===j){c.u.tDop.value=t;c.u.uDop.value.set(1/500,-1/500,-(i*500-HALF)/500,1+(j*500-HALF)/500)}}
  drop(k){const t=this.tiles[k];if(!t||!t.t)return;for(const c of this.ch)if((c.i>>1)+'_'+(c.j>>1)===k){c.u.tDop.value=this.over;c.u.uDop.value.set(1/4000,-1/4000,.5,.5)}t.t.dispose();delete this.tiles[k]}
  update(px,pz,cam,force){
    this.pl.set(px,pz);const R=this.q.maskR;let work=force?99:1,tw=force?99:1;
    for(const c of this.ch){const dx=Math.max(Math.abs(px-c.cx)-CH/2,0),dz=Math.max(Math.abs(pz-c.cz)-CH/2,0);c.d=Math.hypot(dx,dz)}
    const s=this._s||(this._s=[...this.ch]);s.sort((a,b)=>a.d-b.d);
    for(const c of s){
      if(c.d<260&&!c.hi&&work>0){c.hi=this.geo(c.i,c.j,1);work--}
      const g=c.d<300&&c.hi?c.hi:c.lo;if(c.m.geometry!==g)c.m.geometry=g;
      if(c.d>600&&c.hi){c.hi.dispose();c.hi=null}
      if(c.d<R+20&&!c.mask&&tw>0){tw--;const px=this.q.maskPx,cv=this.freeC?.pop()||Object.assign(document.createElement('canvas'),{width:px,height:px});drawMask(cv.getContext('2d',{alpha:false}),this.F,c.u.uOrg.value.x,c.u.uOrg.value.y,CH,px);
        const t=new THREE.CanvasTexture(cv);t.flipY=false;t.anisotropy=8;t.colorSpace=THREE.NoColorSpace;c.mask=t;c.u.tMask.value=t;c.u.uHas.value=1}
      if(c.mask&&c.d>R+90){(this.freeC||(this.freeC=[])).push(c.mask.image);c.mask.dispose();c.mask=null;c.u.uHas.value=0;c.u.tMask.value=this.black}}
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){const d=Math.hypot(Math.max(Math.abs(px-(i*500-1750))-250,0),Math.max(Math.abs(pz-(j*500-1750))-250,0));if(d<this.q.dopR)this.tile(i,j);else if(d>this.q.dopR+400)this.drop(i+'_'+j)}
  }
}
export function buildWater(scene,W,h){
  const u={},m=mat({color:0x0d4a48,roughness:.06,metalness:0,transparent:true},{noWeather:true,key:'water',vPars:'attribute vec2 aW;varying vec2 vW;',vMain:'vW=aW;',fPars:'varying vec2 vW;',fMain:`
    float dp=max(vW.x,0.),sl=vW.y;vec2 w=vWP.xz;float sp=1.+sl*22.;vec2 fl=vec2(.12,1.)*uTime*(.55*sp);
    float d=distance(vWP,uCam),k=1.-smoothstep(18.,150.,d);
    vec2 e=vec2(.09,0);
    #define HW(q) (fbm((q+fl*.9)*.55)+.55*vn((q+fl*1.4)*2.1)+.3*vn((q*1.1+fl*1.9+uTime*.2)*5.3)*k)
    float h0=HW(w),hx=HW(w+e.xy),hz=HW(w+e.yx);vec2 g=vec2(hx-h0,hz-h0)/e.x*(.085+.25*min(sl*6.,1.)+.05*uWind)*mix(.1,1.,k);
    if(uRain>.05){vec2 q=floor(w*4.),f=fract(w*4.)-.5;float r=h21(q),t=fract(uTime*1.2+r);g+=normalize(f+.001)*sin((length(f)-t*.5)*46.)*.2*(1.-t)*step(length(f),t*.5)*uRain*k;}
    wN=normalize(vec3(-g.x,1.,-g.y));normal=normalize((viewMatrix*vec4(wN,0.)).xyz);
    vec3 shallow=vec3(.16,.30,.25),deep=vec3(.008,.085,.09);diffuseColor.rgb=mix(shallow,deep,1.-exp(-dp*1.1));
    float fo=smoothstep(.035,.16,sl)*(.45+.75*fbm(w*vec2(2.2,.8)+fl*1.6));fo+=smoothstep(.45,.0,dp)*.35*smoothstep(.45,.7,fbm(w*1.8+uTime*.15));fo=clamp(fo,0.,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.95,.95),fo);roughnessFactor=mix(mix(.2,.05,k),.7,fo);diffuseColor.a=mix(1.-exp(-dp*2.6-.12),1.,fo);`});
  const g=new THREE.Group();scene.add(g);
  for(let cj=0;cj<16;cj++)for(let ci=0;ci<16;ci++){const id=new Map(),P=[],A=[],I=[];
    const v=(i,j)=>{const k=j*NG+i;if(id.has(k))return id.get(k);const y=W[k],gx=((W[k+2]||y)-(W[k-2]||y))/8,gz=((W[k+2*NG]||y)-(W[k-2*NG]||y))/8;P.push(i*2-HALF,y,j*2-HALF);A.push(y-h[k],Math.hypot(gx,gz));id.set(k,id.size);return id.size-1};
    for(let j=cj*125;j<(cj+1)*125;j++)for(let i=ci*125;i<(ci+1)*125;i++){const k=j*NG+i;if(W[k]===W[k]&&W[k+1]===W[k+1]&&W[k+NG]===W[k+NG]&&W[k+NG+1]===W[k+NG+1]){const a=v(i,j),b=v(i+1,j),c=v(i,j+1),d=v(i+1,j+1);I.push(a,c,b,b,c,d)}}
    if(!I.length)continue;const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));q.setAttribute('aW',new THREE.Float32BufferAttribute(A,2));q.setIndex(I);const o=new THREE.Mesh(q,m);o.receiveShadow=true;o.renderOrder=2;g.add(o)}
  // Wassermaske für die Karte
  const c=document.createElement('canvas');c.width=c.height=1000;const x=c.getContext('2d'),im=x.createImageData(1000,1000);for(let j=0;j<1000;j++)for(let i=0;i<1000;i++){const k=j*2*NG+i*2;if(W[k]>h[k]+.1){const o=(j*1000+i)*4;im.data.set([58,134,150,255],o)}}x.putImageData(im,0,0);
  const at=(x,z)=>{const i=Math.round((x+HALF)/2),j=Math.round((z+HALF)/2);return i<0||j<0||i>=NG||j>=NG?NaN:W[j*NG+i]};
  return{group:g,mapCanvas:c,at,mat:m};
}
