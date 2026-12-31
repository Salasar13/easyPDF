// 26.877 Bäume aus dem Oberflächenmodell: nah als 3D-Modell, fern als Impostor; dazu Gras
import {cleared} from './activities.js';
import {THREE,HALF,U,mat,loadBin,loadTex,hash,clamp,V3} from './core.js';
const SP=['linde','esche','birke','fichte'],CS=125,NC=32;
const WIND={vPars:'attribute float aP;varying float vHgt;',vMain:`vHgt=position.y;
 #ifdef USE_INSTANCING
 {vec3 o=vec3(instanceMatrix[3][0],0.,instanceMatrix[3][2]);float s=position.y*position.y*(.02+.05*uWind);transformed.x+=s*sin(uTime*(1.1+uWind)+o.x*.3+position.y*3.)*.5;transformed.z+=s*cos(uTime*(.9+uWind)+o.z*.3+position.x*4.)*.4;
 float fl=.004*(1.+uWind*3.);transformed+=fl*sin(uTime*5.+position.zxy*40.)*step(.2,position.y);}
 #endif`};
const LEAF=`{vec3 n2=normalize(mix(wN,vec3(0,1,0),.35));float up=smoothstep(.2,1.,vHgt);diffuseColor.rgb*=mix(.55,1.18,up);float hv=h21(floor(vWP.xz*.12));diffuseColor.rgb*=1.55*mix(vec3(.92,.95,.85),vec3(1.12,1.05,.92),hv);roughnessFactor=.8;normal=normalize((viewMatrix*vec4(n2,0.)).xyz);wN=n2;
 vec3 L=normalize(vWP-uCam);}`;
export class Nature{
  static async load(){const[j,b,...t]=await Promise.all([fetch('data/trees/trees3d.json').then(r=>r.json()),loadBin('trees/trees3d.bin'),loadBin('trees.bin'),...[...SP,'busch'].flatMap(s=>[loadTex(`trees/${s}_bark.webp`,{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping}),loadTex(`trees/${s}_leaf.webp`)])]);return{j,b,tr:t[0],tx:t.slice(1)}}
  constructor(scene,d,phys,renderer,q){
    this.q=q;this.scene=scene;this.phys=phys;const n=d.tr.length/8,dv=new DataView(d.tr.buffer,d.tr.byteOffset);this.cells=Array.from({length:NC*NC},()=>[]);
    for(let i=0;i<n;i++){const x=dv.getInt16(i*8,true)/10,z=dv.getInt16(i*8+2,true)/10,h=dv.getUint8(i*8+4)/5,r=dv.getUint8(i*8+5)/20,c=dv.getUint8(i*8+6),u=hash(x*10,z*10);if(cleared(x,z))continue;const t={x,z,h,r,s:c?3:u<.45?0:u<.82?1:2,y:phys.height(x,z)-.12,a:u*6.28};this.cells[clamp((z+HALF)/CS|0,0,NC-1)*NC+clamp((x+HALF)/CS|0,0,NC-1)].push(t);phys.addCircle(x,z,clamp(h*.014,.12,.42),t.y-1,t.y+h)}
    this.count=n;this.geo=[...SP,'busch'].map((s,i)=>['bark','leaf'].map((k,e)=>{const m=d.j[s][k];let o=d.b.byteOffset+m.o;const cut=(T,l)=>{const a=new T(d.b.buffer.slice(o,o+l*T.BYTES_PER_ELEMENT));o+=Math.ceil(l*T.BYTES_PER_ELEMENT/4)*4;return a};const P=cut(Int16Array,m.v*3),N=cut(Int8Array,m.v*4),Uv=cut(Float32Array,m.v*2),I=cut(Uint16Array,m.i);
      const p=new Float32Array(m.v*3);for(let v=0;v<m.v*3;v++)p[v]=P[v]/20000;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(Uv,2));g.setIndex(new THREE.BufferAttribute(I,1));
      if(e){const nn=new Float32Array(m.v*3);for(let v=0;v<m.v;v++){const X=p[v*3],Y=p[v*3+1]-.5,Z=p[v*3+2],l=Math.hypot(X,Y,Z)||1;nn[v*3]=X/l;nn[v*3+1]=Y/l;nn[v*3+2]=Z/l}g.setAttribute('normal',new THREE.BufferAttribute(nn,3))} // runde Kronenbeleuchtung
      const tint=[0x9fb56c,0x8fae62,0xa9bd74,0x6f8f62,0x93a860][i];
      const M=e?mat({map:d.tx[i*2+1],alphaTest:.45,side:THREE.DoubleSide,color:tint},{...WIND,fPars:'varying float vHgt;',fMain:LEAF,key:'leaf'}):mat({map:d.tx[i*2],roughness:.95},{...WIND,fPars:'varying float vHgt;',key:'bark'});
      return{g,M}}));
    this.near=SP.map((s,i)=>this.geo[i].map(({g,M},e)=>{const m=new THREE.InstancedMesh(g,M,q.trees);m.count=0;m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;if(e){m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:M.map,alphaTest:.45,side:THREE.DoubleSide})}scene.add(m);return m}));
    this.impostor(renderer);this.grass(scene);
  }
  impostor(R){ // Albedo-Atlas 4 Arten nebeneinander
    const W=512,rt=new THREE.WebGLRenderTarget(W*4,W,{samples:4}),s=new THREE.Scene(),cam=new THREE.OrthographicCamera(-.6,.6,1.1,-.1,-5,5);rt.texture.colorSpace=THREE.NoColorSpace;const old=R.getClearColor(new THREE.Color()),oa=R.getClearAlpha();R.setClearColor(0x4d5c33,0);R.setRenderTarget(rt);R.clear();R.autoClear=false;
    SP.forEach((n,i)=>{s.clear();this.geo[i].forEach(({g,M},e)=>{const sm=new THREE.ShaderMaterial({side:2,uniforms:{m:{value:M.map},c:{value:M.color},e:{value:e}},vertexShader:'varying vec2 u;varying float y;varying vec3 n;void main(){u=uv;y=position.y;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;uniform vec3 c;uniform float e;varying vec2 u;varying float y;varying vec3 n;void main(){vec4 t=texture2D(m,u);if(e>.5&&t.a<.4)discard;vec3 k=t.rgb*c*mix(.5,1.15,smoothstep(.2,1.,y))*(.7+.3*clamp(n.y+n.z*.6,-.6,1.));gl_FragColor=vec4(pow(k,vec3(.4545)),1.);}'});s.add(new THREE.Mesh(g,sm))});rt.viewport.set(i*W,0,W,W);R.setRenderTarget(rt);R.render(s,cam)});
    R.setRenderTarget(null);R.autoClear=true;R.setClearColor(old,oa);
    // Mipmaps: Atlas einmal auslesen und als normale Textur nutzen
    const px=new Uint8Array(W*4*W*4);R.readRenderTargetPixels(rt,0,0,W*4,W,px);const t=new THREE.DataTexture(px,W*4,W);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;rt.dispose();
    const g=new THREE.InstancedBufferGeometry(),p=new THREE.PlaneGeometry(1,1).translate(0,.5,0);g.index=p.index;g.setAttribute('position',p.attributes.position);g.setAttribute('uv',p.attributes.uv);g.setAttribute('normal',p.attributes.normal);
    const u=this.iu={uIn:{value:this.q.treeR},uOut:{value:this.q.treeFar}};
    const m=this.im=mat({map:t,alphaTest:.38,side:THREE.DoubleSide},{key:'imp',uniforms:u,vPars:'attribute vec4 aA;attribute vec4 aD;uniform float uIn,uOut;varying float vY;',
      vNormal:'vec3 tc_=uCam-aA.xyz;tc_.y=0.;tc_=normalize(tc_);objectNormal=normalize(tc_*.55+vec3(0,.75,0)+vec3(tc_.z,0.,-tc_.x)*position.x*-1.2);',
      vMain:`float dd=distance(aA.xz,uCam.xz);float sc=dd<uIn*.9||dd>uOut?0.:1.;vec3 rt_=vec3(tc_.z,0.,-tc_.x);float hh=aA.w;transformed=aA.xyz+(rt_*position.x*1.2*aD.y+vec3(0,1,0)*(position.y*1.2-.1))*hh*sc;transformed+=rt_*sin(uTime*(.8+uWind)+aA.x)*position.y*.02*hh*uWind;vMapUv=vec2((aD.x+uv.x)/4.,uv.y);vY=position.y;`,
      fPars:'varying float vY;',fMain:'{float hv=h21(floor(vWP.xz*.12));diffuseColor.rgb*=mix(vec3(.88,.95,.8),vec3(1.12,1.05,.9),hv);roughnessFactor=.9;}'});
    this.imps=[];for(let c=0;c<NC*NC;c++){const L=this.cells[c];if(!L.length)continue;const gg=new THREE.InstancedBufferGeometry();gg.index=g.index;for(const k in g.attributes)gg.setAttribute(k,g.attributes[k]);const A=new Float32Array(L.length*4),D=new Float32Array(L.length*4);L.forEach((t,i)=>{A.set([t.x,t.y,t.z,t.h],i*4);D.set([t.s,clamp(t.r*3.6/t.h,.75,1.5)*(t.a>3?-1:1),0,0],i*4)});gg.setAttribute('aA',new THREE.InstancedBufferAttribute(A,4));gg.setAttribute('aD',new THREE.InstancedBufferAttribute(D,4));gg.instanceCount=L.length;
      const x=(c%NC+.5)*CS-HALF,z=((c/NC|0)+.5)*CS-HALF;gg.boundingSphere=new THREE.Sphere(V3(x,L[0].y+10,z),110);const o=new THREE.Mesh(gg,m);o.matrixAutoUpdate=false;this.scene.add(o);this.imps.push(o)}
  }
  grass(scene){const N=this.q.grass,g=new THREE.BufferGeometry(),P=[],Uv=[],I=[];for(let b=0;b<5;b++){const a=b*2.4,r=.12*(b?1:0),ox=Math.cos(a)*r,oz=Math.sin(a)*r,dx=Math.cos(a+1)*.022,dz=Math.sin(a+1)*.022,h=.6+.4*hash(b,3),l=P.length/3;P.push(ox-dx,0,oz-dz,ox+dx,0,oz+dz,ox+dx*.6+ox*.6,h*.6,oz+dz*.6+oz*.6,ox-dx*.6+ox*.6,h*.6,oz-dz*.6+oz*.6,ox*2.2,h,oz*2.2);Uv.push(0,0,1,0,1,.6,0,.6,.5,1);I.push(l,l+1,l+2,l,l+2,l+3,l+3,l+2,l+4)}
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(I);
    const m=mat({side:THREE.DoubleSide,color:0xffffff,roughness:.9},{key:'grass',vPars:'varying float vHgt;',vMain:`vHgt=position.y;{vec3 o=vec3(instanceMatrix[3][0],0.,instanceMatrix[3][2]);float k=1.-smoothstep(26.,40.,distance(o.xz,uCam.xz));transformed.y*=k;float s=position.y*position.y;transformed.x+=s*(.12+.35*uWind)*sin(uTime*2.+o.x*.6+o.z*.3);transformed.z+=s*.12*cos(uTime*1.7+o.z*.7);}`,fPars:'varying float vHgt;',fMain:'diffuseColor.rgb*=mix(vec3(.045,.075,.02),vec3(.17,.26,.07),vHgt);wN=vec3(0,1,0);normal=normalize((viewMatrix*vec4(0,1,0,0)).xyz);'});
    this.gm=new THREE.InstancedMesh(g,m,N);this.gm.frustumCulled=false;this.gm.receiveShadow=true;this.gm.count=0;scene.add(this.gm);this.gp=V3(1e9,0,0)}
  update(cx,cz,classAt){
    if(!this.lp||Math.hypot(cx-this.lp[0],cz-this.lp[1])>6){this.lp=[cx,cz];const R=this.q.treeR,c=[0,0,0,0],M=new THREE.Matrix4(),L=[];
      for(let j=Math.floor((cz-R+HALF)/CS);j<=Math.floor((cz+R+HALF)/CS);j++)for(let i=Math.floor((cx-R+HALF)/CS);i<=Math.floor((cx+R+HALF)/CS);i++)if(i>=0&&j>=0&&i<NC&&j<NC)for(const t of this.cells[j*NC+i]){const d=Math.hypot(t.x-cx,t.z-cz);if(d<R)L.push([d,t])}
      L.sort((a,b)=>a[0]-b[0]);const lim=this.q.trees;let last=R;let tot=0;for(const[d,t]of L){if(tot>=lim){last=d;break}tot++;const w=clamp(t.r*3.4/t.h,.75,1.5)*t.h;M.makeRotationY(t.a).scale(V3(w,t.h,w)).setPosition(t.x,t.y,t.z);const n=c[t.s]++;for(const m of this.near[t.s])m.setMatrixAt(n,M)}
      this.iu.uIn.value=last/.9*.985;this.near.forEach((p,i)=>p.forEach(m=>{m.count=c[i];m.instanceMatrix.needsUpdate=true}))}
    if(this.gm&&this.q.grass&&Math.hypot(cx-this.gp.x,cz-this.gp.z)>5){this.gp.set(cx,0,cz);const M=new THREE.Matrix4(),s=.42,r=38;let n=0;const N=this.q.grass;
      for(let k=0;k<N*2&&n<N;k++){const rr=Math.sqrt(k/(N*2))*r,a=k*2.39996,gx=Math.round((cx+Math.cos(a)*rr)/s),gz=Math.round((cz+Math.sin(a)*rr)/s),x=(gx+hash(gx,gz)*.9)*s,z=(gz+hash(gz,gx)*.9)*s,c=classAt(x,z);if(c!==0&&c!==7)continue;const h=(c===7?.30:.13)*(.6+hash(gx*3,gz*5)*.8);M.makeRotationY(hash(gx,gz*7)*6.28).scale(V3(.9,h,.9)).setPosition(x,this.phys.height(x,z)-.01,z);this.gm.setMatrixAt(n++,M)}
      this.gm.count=n;this.gm.instanceMatrix.needsUpdate=true}
  }
}
