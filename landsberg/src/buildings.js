// 11.996 LoD2-Gebäude: Netze aus amtlichen Dachformen, prozedurale Fassaden im Shader, Durchgänge, Türen, Schilder
import {ECHT} from './farben.js';
import {SCHMUCK} from './fassaden.js';
import {THREE,HALF,U,mat,V3,hash,rng,clamp,part,join,box,cyl,ball,tube,mesh,PROP,PROP2,propMat,textTex,NIGHT} from './core.js';
import {inside} from './physics.js';
import {WIDTH} from './vectormap.js';
// Wandfarben, die auf Fotos zu sehen sind (Commons); alle anderen Häuser haben eine gewürfelte Altstadtfarbe
// Korrekturen nach Fotos und Oberflächenmodell: w Wand, r Dach, s Bauart, plain ohne Fenster, cap gekappte Höhe, ohneDach
const FIX={786:{ohneDach:31.5},9000:{w:[228,222,208]},3269:{cap:10.9,r:[84,110,86],w:[190,178,152]},3271:{r:[206,146,58],w:[190,178,152]},3272:{w:[190,178,152]},9945:{cap:8.2},9004:{cap:9.4},4171:{s:1,w:[186,188,183]},4485:{s:1,w:[186,188,183]},4173:{w:[186,160,138]},4211:{r:[150,92,74],w:[195,190,178]},9968:{w:[178,172,162]},4210:{w:[190,128,102]},4341:{w:[238,235,228]},9823:{w:[236,231,220]},4188:{w:[244,243,238]}};
for(const i of[9001,9002,9003,9004,9943,9944,9945])FIX[i]={...FIX[i],plain:1,w:[232,226,212]};
const SHUT=['#4d6b4a','#6b4a35','#3f5a63','#7a3b34','#8a8a80','#54705e'];
const VP=`attribute float aT;attribute vec4 aQ;attribute float aB;uniform sampler2D tB;flat varying vec4 vC;flat varying vec4 vR;flat varying vec4 vD;flat varying vec4 vE;flat varying float vT;varying vec4 vQ;`;
const FP=`flat varying vec4 vC;flat varying vec4 vR;flat varying vec4 vD;flat varying vec4 vE;flat varying float vT;varying vec4 vQ;uniform vec4 uPa[40];uniform vec4 uPb[40];uniform int uPn;uniform vec3 uShut[6];
float fh_(float h,float st){float F=st==1.?3.05:2.85;return h/max(floor((h+.35)/F),1.);}
float bx(vec2 p,vec2 c,vec2 s,vec2 aa){vec2 d=smoothstep(s+aa,s-aa,abs(p-c));return d.x*d.y;}`;
const FM=`
 float sd=vC.a*255.,st=floor(vR.a*255./16.),fl=mod(vR.a*255.,16.);float dC=distance(vWP,uCam);
 if(fl>7.5){for(int i=0;i<uPn;i++){vec4 a=uPa[i],b=uPb[i];vec2 d=a.zw-a.xy;float l=length(d);d/=l;vec2 q=vWP.xz-a.xy;float t=dot(q,d),s=abs(q.y*d.x-q.x*d.y);if(t>-.6&&t<l+.6&&s<b.x){float y=vWP.y-b.y;float ar=b.z-b.x*.75;if(y<ar+sqrt(max(b.x*b.x-s*s,0.))*.75)discard;}}}
 fl=mod(fl,8.);vec3 base=pow(vC.rgb,vec3(2.2));vec2 q=vQ.xy;vec3 bump=vec3(0);float detail=1.-smoothstep(35.,140.,dC);
 vec3 Tn=normalize(cross(vec3(0,1,0),wN)+vec3(1e-4,0,0));
 if(vT>.5&&vT<2.5){ // Dach
  vec3 rc=pow(vR.rgb,vec3(2.2));float n=fbm(vWP.xz*.6);
  if(vT<1.5){vec2 t=q*vec2(5.5,3.1);float row=floor(t.y);t.x+=mod(row,2.)*.5;vec2 f=fract(t);float h=h21(floor(t)+sd);
   float lap=smoothstep(.0,.22,f.y),cr=1.-abs(f.x-.5)*2.;rc*=mix(1.,(.72+.36*h)*(.55+.45*lap)*(.8+.2*smoothstep(0.,.25,cr)),detail)*(.82+.36*n);bump.y=(f.y-.5)*.35*detail;bump.x=(f.x-.5)*.5*detail;rc=mix(rc,rc*vec3(.75,.85,.65),smoothstep(.55,.8,fbm(vWP.xz*.25+9.))*.5);roughnessFactor=.82;
   wN=normalize(wN+Tn*bump.x+cross(wN,Tn)*bump.y);normal=normalize((viewMatrix*vec4(wN,0.)).xyz);}
  else{rc*=(.8+.4*n);roughnessFactor=.95;}
  diffuseColor.rgb=rc;
 }else{ // Wand
  snowAmt=0.;float w=vQ.z,h=vQ.w,u=q.x,v=q.y;vec2 aa=vec2(max(fwidth(u),.004),max(fwidth(v),.004))*.75;
  vec3 c=base*(.86+.2*fbm(vec2(u*.7+sd,v*.45))+.05*(vn(vec2(u,v)*14.)-.5));float ro=.92;float win=0.,gl=0.;vec3 gc=vec3(.02,.03,.035);float lit=0.;
  c*=1.-.28*smoothstep(1.1,.0,v)*(.5+.6*vn(vec2(u*1.7,v*3.)));c*=1.-.18*smoothstep(h-.5,h,v)*step(vT,2.5);
  if(st==5.){ // Bruchstein / Tuff
   vec2 t=vec2(u*1.9,v*2.9);float r=floor(t.y);t.x+=h11(r+3.)*3.;vec2 f=fract(t),id=floor(t);float e=min(min(f.x,1.-f.x)*1.5,min(f.y,1.-f.y));float s=smoothstep(.03,.13,e);c=mix(c*.62,c*(.72+.5*h21(id+sd)),mix(.7,s,detail));
   float fh=5.2,cy=mod(v,fh)-3.1;float slit=bx(vec2(u-w*.5,cy),vec2(0),vec2(.22,.65),aa)*step(6.,v)*step(v,h-1.)*step(1.7,w);c=mix(c,vec3(.015),slit);ro=.95;}
  else if(st==4.){ // Kirche: hohe Rundbogenfenster
   if(w>4.&&h>5.){float sp=4.6,n=max(floor((w-1.)/sp),1.);float cw=w/n,x=mod(u,cw)-cw*.5,hh=min(h*.62,8.),y0=h*.24;float hw=.75,arch=y0+hh-hw;float d=v<arch?abs(x)-hw:length(vec2(x,v-arch))-hw;float in_=smoothstep(aa.x,-aa.x,d)*step(y0,v);float fr=smoothstep(.22+aa.x,.22-aa.x,d)*step(y0-.2,v);c=mix(c,vec3(.72,.68,.6),fr);vec2 g=fract(vec2(x*2.2+v*1.6,x*2.2-v*1.6));float lead=smoothstep(.0,.12,min(min(g.x,g.y),min(1.-g.x,1.-g.y)));win=in_;gc=mix(vec3(.06),vec3(.10,.13,.14)*(.6+.8*h21(floor(vec2(x*2.2+v*1.6,x*2.2-v*1.6)))),lead);lit=.45;}
   float pil=smoothstep(.45+aa.x,.45-aa.x,min(u,w-u));c=mix(c,vec3(.8,.76,.68),pil*.6);}
  else if(st==2.){ // Garage, Nebengebäude
   if(w>2.2&&w<14.&&h>1.9&&fl>.5){float n=max(floor(w/3.),1.),cw=w/n,x=mod(u,cw)-cw*.5;float g=bx(vec2(x,v),vec2(0,1.05),vec2(min(cw*.5-.18,1.3),1.05),aa);vec3 gr=mix(vec3(.62),vec3(.30,.24,.18),step(.5,h11(sd)));gr*=.78+.22*smoothstep(.0,.1,abs(fract(v*4.)-.5));c=mix(c,gr,g);ro=mix(ro,.5,g);}}
  else{
   bool shop=fl>1.5,kn=vD.a>.25;int bt=int(vE.a*255.+.5);vec3 tc=pow(vE.rgb,vec3(2.2)); // kn: Fassade nach Foto bekannt
   if(kn&&(bt&32)>0&&v<fh_(h,st)){c=mix(c,tc,.35);c*=1.-.3*detail*smoothstep(.05,.02,abs(fract(v/.44)-.5)*.44);}
  float modern=st==3.?1.:0.;float FH=st==1.?3.05:st==3.?3.7:2.85;float n=max(floor((h+.35)/FH),1.);float fh=h/n;float fi=floor(v/fh),fv=v-fi*fh;
   if(fi>=n){fi=n;fv=v-h;}
   float sp=st==1.?2.15+.5*h11(sd+1.):st==3.?3.6:2.7+.7*h11(sd+2.);float nc=floor((w-.5)/sp);float ground=step(fi,.5)*step(0.,v);
   if(modern>.5&&h11(sd+5.)>.55){c*=.9+.1*smoothstep(.0,.15,abs(fract(u*3.)-.5));}
   if(nc>=1.&&v>0.&&w>1.6){
    float cw=(w-.4)/nc,ci=clamp(floor((u-.2)/cw),0.,nc-1.),x=u-.2-(ci+.5)*cw;float r=h21(vec2(ci+sd*3.,fi+sd));
    vec2 hs=st==1.?vec2(.5,.78):modern>.5?vec2(cw*.44,.95):vec2(.52+.3*step(.72,h11(ci+sd)),.68);float cy=st==1.?1.62:1.55;cy=min(cy,fh-hs.y-.12);
    bool sg=shop&&ground>.5,rb=kn&&(bt&128)>0&&ground>.5;if(sg){hs=vec2(cw*.5-.28,1.12);cy=1.5;}
    float bo=st==1.&&fi<n?(rb?min(hs.x,.85):sg?.32:kn&&(bt&64)>0?.2:0.):0.; // Stichhöhe des Bogens
    bool ok=fi<n?fh>1.9:(vT>2.5&&nc>=1.&&abs(u-w*.5)<cw*.5&&v-h<1.9);if(fi>=n&&ok){x=u-w*.5;cy=1.;hs=vec2(.42,.6);r=h11(sd);}
    if(vT>3.5&&vT<4.5)ok=false;
    if(modern<.5&&!sg&&h21(vec2(ci,sd))<.06)ok=false;
    if(ok){vec2 p=vec2(x,fv-cy);
     float ar=1.,ab=0.,ra=1.;if(bo>0.){float c0=hs.y-bo,e=1.-sqrt(max(1.-x*x/(hs.x*hs.x),0.));ar=smoothstep(aa.y*2.,-aa.y*2.,p.y-hs.y+bo*e);ab=ar-ar*smoothstep(aa.y*2.,-aa.y*2.,p.y-hs.y+.08+bo*e);float X=hs.x+.17;ra=smoothstep(aa.y*2.,-aa.y*2.,p.y-hs.y-.17+(bo+.05)*(1.-sqrt(max(1.-x*x/(X*X),0.))));}
     if(kn?(bt&1)>0:st==1.&&h11(sd+9.)>.45){if(kn){float su=bx(p,vec2(0,.02),hs+vec2(.17,.17),aa)*ra;c=mix(c,tc,su);}else{float su=bx(p,vec2(0),hs+vec2(.16,.18),aa)*ra;c=mix(c,mix(vec3(.82,.79,.72),c*1.25,.35),su);}}
     if(kn&&!sg&&fi<n){float top=min(hs.y+.33,fh-cy-.1);if((bt&4)>0){float gi=mod(ci+fi,2.);c*=1.-.35*bx(p,vec2(0,top-.13),vec2(hs.x+.24,.05),vec2(.03));c=mix(c,tc,bx(p,vec2(0,top-.04),vec2(hs.x+.27,.05),aa));float tr=p.y-top;float s=gi>.5?step(0.,tr)*step(tr,.24*(1.-abs(x)/(hs.x+.27))):0.;c=mix(c,tc*.9,s);}
      if((bt&8)>0){vec2 o=vec2(0,-hs.y-.42);float a=bx(p,o,vec2(hs.x+.05,.22),aa),b=bx(p,o,vec2(hs.x-.02,.15),aa);c=mix(c,tc,a);c=mix(c,mix(base,tc,.35)*.92,b);vec2 r=(p-o)/vec2(.3,.11);c=mix(c,tc,smoothstep(1.15,.95,abs(r.x)+abs(r.y))*detail);}}
     float op=bx(p,vec2(0),hs,aa)*ar;
     vec2 vd=vec2(dot(normalize(vWP-uCam),Tn),normalize(vWP-uCam).y)/max(abs(dot(normalize(vWP-uCam),wN)),.25);vec2 ip=p+vd*.14*detail;     // Laibung mit Parallaxe
     float in_=bx(ip,vec2(0),hs-.02,aa);float fr=max(in_-bx(ip,vec2(0),hs-vec2(.075),aa),ab);float mu=modern>.5||sg?bx(vec2(mod(ip.x+.9,1.8)-.9,ip.y),vec2(0),vec2(.035,hs.y),aa):max(bx(ip,vec2(0),vec2(.04,hs.y),aa),bx(ip,vec2(0,hs.y*.35),vec2(hs.x,.025),aa));
     vec3 fc=modern>.5||sg?vec3(.12,.13,.14):vec3(.8);float glass=op*in_*(1.-clamp(fr+mu,0.,1.));
     vec3 rev=base*.42;c=mix(c,rev,op*(1.-in_));c=mix(c,fc,op*clamp(fr+mu*in_,0.,1.));
     vec2 cp=p+vd*.45*detail;float cur=step(.42,r)*(1.-modern)*(sg?0.:1.)*smoothstep(hs.x*.35,hs.x*.6,abs(cp.x));gc=mix(vec3(.018,.024,.03),vec3(.5,.48,.44),cur*.55);
     if(sg)gc=mix(vec3(.05),vec3(.32,.25,.18),.5*vn(vec2(cp.x*3.+ci*7.+sd,cp.y*4.)));
     win=glass;lit=sg?.9:step(.52,fract(r*7.3+floor(uTime/90.+r*9.)*.37))*(.35+.65*fract(r*13.7));
     if(modern<.5&&!sg&&(kn?vD.a>.75:h11(sd+4.)>.52)&&dC<260.){float sw=hs.x*.5;vec2 a=vec2(abs(x)-hs.x-sw-.04,p.y);if(cw>2.*(hs.x+2.*sw)+.1){float s=bx(a,vec2(0),vec2(sw,hs.y+.03),aa);vec3 sc=kn?pow(vD.rgb,vec3(2.2)):uShut[int(mod(sd,6.))];c=mix(c,sc*(.55+.45*smoothstep(.1,.35,fract(p.y*11.))),s);ro=mix(ro,.6,s);}}
     float sill=bx(p,vec2(0,-hs.y-.05),vec2(hs.x+.1,.05),aa)*(sg?0.:1.);c=mix(c,vec3(.6,.58,.54),sill);
     c*=1.-.35*bx(p,vec2(0,-hs.y-.2),vec2(hs.x+.05,.12),vec2(.1))*(1.-op)*(1.-sill);
    }}
   if(kn){if((bt&2)>0&&v>1.&&v<h+.3){float y=abs(fv-(fi<.5?fh:0.)),g=max(smoothstep(.1,.08,y),fi>.5&&fh-fv<.1&&fi<n-.5?1.:0.);c*=1.-.3*smoothstep(.32,.1,fh-fv)*(1.-g);c=mix(c,tc,g);}
    if((bt&16)>0&&w>4.&&v>.5&&v<h){float e=min(u,w-u);c*=1.-.25*smoothstep(.5,.4,e);c=mix(c,tc,smoothstep(.42+aa.x,.42-aa.x,e));}}
   else if(st==1.&&n>1.){float g=smoothstep(.09,.05,abs(v-fh));c=mix(c,vec3(.75,.72,.65),g*step(.35,h11(sd+3.)));}
   if(st==1.&&shop&&ground>.5&&v<3.&&win<.5)c=mix(c,c*vec3(.9,.86,.8),.5);
   float pl=smoothstep(.55,.5,v);c=mix(c,vec3(.33,.32,.31),pl*(1.-win));
  }
  diffuseColor.rgb=mix(c,gc,win);roughnessFactor=mix(ro,.06,win);metalnessFactor=0.;
  if(win>.01){normal=normalize(normal+.012*(vec3(vn(vWP.xy*1.7),vn(vWP.zy*1.3),0.)-.5));totalEmissiveRadiance+=win*lit*uNight*mix(vec3(1.,.62,.28),vec3(1.,.82,.6),fract(sd*.37))*(.35+gc*2.)*1.5;}
 }`;
export class Buildings{
  constructor(scene,phys,data,bin,vec,poly){
    this.b=data.b;this.phys=phys;this.scene=scene;const n=this.b.length,W=128,Ht=Math.ceil(n/W)*4,tx=new Uint8Array(W*Ht*4);
    // Durchgänge (Stadttore, Passagen)
    const pass=[];for(const r of vec.roads)if(r.pass){const a=r.p[0],b=r.p[r.p.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.4)continue;const u=[(b[0]-a[0])/l,(b[1]-a[1])/l],k=/secondary|residential/.test(r.c)?2.5:r.c==='service'?1.9:1.35,e=l<4?3:.8;const A=[a[0]-u[0]*e,a[1]-u[1]*e];
      const y=Math.min(phys.height(...a),phys.height(...b));pass.push({a:A,b:[b[0]+u[0]*e,b[1]+u[1]*e],u,l:l+2*e,w:k,h:k>2?4.9:k>1.5?3.9:2.9,y})}
    // Torbögen, die auf Fotos zu sehen sind, in den Kartendaten aber fehlen: Schmalzturm und äußeres Bayertor
    for(const[a,b,h]of[[[-66.6,-535.5],[-75.4,-538.8],5],[[270.9,-417.45],[274.9,-418.05],4.8],[[278.6,-418.6],[281.2,-419],4.8]]){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),ya=phys.height(...a),yb=phys.height(...b);pass.push({a,b,u:[(b[0]-a[0])/l,(b[1]-a[1])/l],l,w:2,h:h+Math.abs(ya-yb),y:Math.min(ya,yb)})}
    this.pass=pass;const pa=[],pb=[];for(let i=0;i<40;i++){const p=pass[i];pa.push(p?new THREE.Vector4(p.a[0],p.a[1],p.b[0],p.b[1]):new THREE.Vector4());pb.push(p?new THREE.Vector4(p.w,p.y,p.h,0):new THREE.Vector4())}
    // Brücken stehen auch als flache Klötze in den Gebäudedaten und lägen als Stufe auf der Fahrbahn
    const br=vec.roads.filter(r=>r.y).flatMap(r=>r.p.slice(1).map((q,i)=>[(q[0]+r.p[i][0])/2,(q[1]+r.p[i][1])/2]));for(const b of this.b)b.weg=b.t-b.g<2&&br.some(q=>inside(b.p,...q));
    this.b.forEach((b,i)=>{b.i=i;const F=b.fix=FIX[i]||{};if(F.w)b.w=F.w;if(F.r)b.r=F.r;if(F.s!==undefined)b.s=F.s;if(F.cap)b.t=b.g+F.cap;if(F.ohneDach)b.t=b.g+F.ohneDach;let cx=0,cz=0;for(const q of b.p){cx+=q[0];cz+=q[1]}b.c=[cx/b.p.length,cz/b.p.length];let ar=0;b.p.forEach((q,k)=>{const r=b.p[(k+1)%b.p.length];ar+=q[0]*r[1]-r[0]*q[1]});b.ar=ar/2;
      const near=pass.filter(p=>{let q=false;for(let t=0;t<=p.l;t+=.2)if(inside(b.p,p.a[0]+p.u[0]*t,p.a[1]+p.u[1]*t)){q=true;p.t0=Math.min(p.t0??t,t);p.t1=Math.max(p.t1??t,t)}return q});
      const ho=b.weg?{}:phys.addPoly(b.p,b.g-3,b.t,{b_:b,roof:(x,z)=>this.roofAt(b,x,z),pass:near.length?near:null});b.o=ho;
      if(ECHT[b.a]){b.w=ECHT[b.a];if(b.s===3&&/^Hauptplatz/.test(b.a))b.s=1}if(/Rathaus der Stadt/.test(b.n||''))b.w=[217,211,196];
      const shop=b.s<2&&/^(shop|amenity=(restaurant|cafe|bar|bank|pharmacy|fast_food|pub|ice_cream|doctors))|tourism=hotel/.test(b.k||'')?2:0,fl=(near.length?8:0)+shop+(b.s===2&&!F.plain?1:0);
      const k=(Math.floor(i/W)*4*W+i%W)*4,D=SCHMUCK[b.a];if(D){tx.set([...(D.laden||[0,0,0]),D.laden?255:128],k+W*8);tx.set([...D.rahmen,D.bits],k+W*12)}tx.set([b.w[0],b.w[1],b.w[2],i*37%251],k);{const g=(b.r[0]+b.r[1]+b.r[2])/3,s=b.r[0]>b.r[2]+14?1.45:1.05;tx.set([0,1,2].map(q=>clamp((g+(b.r[q]-g)*s)*.84,0,255)).concat((F.plain?2:b.s)*16+fl),k+W*4)}});
    const t=new THREE.DataTexture(tx,W,Ht);t.needsUpdate=true;
    const m=this.mat=mat({side:THREE.FrontSide},{key:'bld',vPars:VP,fPars:FP,fMain:FM,vMain:`{int b_=int(aB+.5);ivec2 c_=ivec2(b_%${W},(b_/${W})*4);vC=texelFetch(tB,c_,0);vR=texelFetch(tB,c_+ivec2(0,1),0);vD=texelFetch(tB,c_+ivec2(0,2),0);vE=texelFetch(tB,c_+ivec2(0,3),0);vT=aT;vQ=aQ/100.;}`,
      uniforms:{tB:{value:t},uPa:{value:pa},uPb:{value:pb},uPn:{value:pass.length},uShut:{value:SHUT.map(c=>new THREE.Color(c))}}});
    this.group=new THREE.Group();scene.add(this.group);this.roofs=new Map();this.wand=new Map();
    for(const[k,[o,nv,ni]]of Object.entries(data.chunks)){const[i,j]=k.split('_').map(Number),dv=bin.buffer.slice(bin.byteOffset+o,bin.byteOffset+o+nv*20),ix=new Uint16Array(bin.buffer.slice(bin.byteOffset+o+nv*20,bin.byteOffset+o+nv*20+ni*2));
      const i16=new THREE.InterleavedBuffer(new Int16Array(dv),10),i8=new THREE.InterleavedBuffer(new Int8Array(dv),20),u8=new THREE.InterleavedBuffer(new Uint8Array(dv),20),u16=new THREE.InterleavedBuffer(new Uint16Array(dv),10);
      const P=new Float32Array(nv*3),A=i16.array;for(let v=0;v<nv;v++){P[v*3]=A[v*10]/100;P[v*3+1]=A[v*10+1]/100;{const b=this.b[A[v*10+9]&65535];if(b.fix.cap)P[v*3+1]=Math.min(P[v*3+1],b.t)}P[v*3+2]=A[v*10+2]/100}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.InterleavedBufferAttribute(i8,3,6,true));g.setAttribute('aT',new THREE.InterleavedBufferAttribute(u8,1,9));g.setAttribute('aQ',new THREE.InterleavedBufferAttribute(i16,4,5));g.setAttribute('aB',new THREE.InterleavedBufferAttribute(u16,1,9));g.setIndex(new THREE.BufferAttribute(ix,1));
      const q=new THREE.Mesh(g,m);q.position.set(i*250-HALF+125,0,j*250-HALF+125);q.castShadow=q.receiveShadow=true;q.updateMatrix();q.matrixAutoUpdate=false;this.group.add(q);
      const T=new Uint8Array(dv),B=u16.array,cx=q.position.x,cz=q.position.z;for(let f=0;f<ni;f+=3){const a=ix[f];if(this.b[B[a*10+9]].weg){ix[f]=ix[f+1]=ix[f+2]=0;continue}const ty=T[a*20+9];if(ty!==1&&ty!==2){const i=B[a*10+9],s=SCHMUCK[this.b[i].a];if(s&&(s.erker||s.gauben))this.wandRahmen(i,[0,1,2].map(e=>{const v=ix[f+e];return[P[v*3]+cx,P[v*3+1],P[v*3+2]+cz,A[v*10+5]/100,A[v*10+6]/100,A[v*10+7]/100,A[v*10+8]/100]}));continue}const b=B[a*10+9];if(this.b[b].fix.ohneDach){ix[f]=ix[f+1]=ix[f+2]=0;continue}let l=this.roofs.get(b);if(!l)this.roofs.set(b,l=[]);const v=e=>{const d=ix[f+e]*3;return[P[d]+cx,P[d+1],P[d+2]+cz]};l.push(v(0),v(1),v(2))}}
    for(const b of this.b)if(b.fix.ohneDach)this.roofs.set(b.i,b.p.flatMap((q,k)=>{const e=b.p[(k+1)%b.p.length];return[[b.c[0],b.t,b.c[1]],[q[0],b.t-3.9,q[1]],[e[0],b.t-3.9,e[1]]]}));
    this.extras(vec);this.grid(poly);
  }
  // Wandrahmen (Ursprung u=v=0, Richtung, Außennormale, Breite, Höhe) aus einem Wanddreieck mit Fassadenkoordinaten
  wandRahmen(i,[a,b,c]){const x1=b[3]-a[3],y1=b[4]-a[4],x2=c[3]-a[3],y2=c[4]-a[4],D=x1*y2-x2*y1;if(Math.abs(D)<.01)return;const g=k=>((b[k]-a[k])*y2-(c[k]-a[k])*y1)/D,d=[g(0),g(2)],o=[a[0]-d[0]*a[3],a[1]-a[4],a[2]-d[1]*a[3]];let n=[d[1],-d[0]];const q=this.b[i].p,X=o[0]+d[0]*a[5]/2,Z=o[2]+d[1]*a[5]/2;if(inside(q,X+n[0]*.3,Z+n[1]*.3))n=[-n[0],-n[1]];
    const m=this.wand.get(i)||this.wand.set(i,new Map()).get(i);m.set(o.map(v=>v.toFixed(0))+'|'+a[5].toFixed(1),{o,d,n,w:a[5],h:a[6]})}
  roofAt(b,x,z){const l=this.roofs.get(b.i);if(!l)return b.t;let g=-1e9;for(let i=0;i<l.length;i+=3){const a=l[i],e=l[i+1],c=l[i+2],d=(e[2]-c[2])*(a[0]-c[0])+(c[0]-e[0])*(a[2]-c[2]);if(Math.abs(d)<1e-6)continue;const u=((e[2]-c[2])*(x-c[0])+(c[0]-e[0])*(z-c[2]))/d,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d;if(u<-.01||v<-.01||u+v>1.01)continue;g=Math.max(g,u*a[1]+v*e[1]+(1-u-v)*c[1])}return g>-1e8?g:b.t}
  grid(){this.cell=new Map();for(const b of this.b){const k=Math.floor(b.c[0]/40)+'_'+Math.floor(b.c[1]/40);(this.cell.get(k)||this.cell.set(k,[]).get(k)).push(b)}}
  near(x,z,r){const o=[];for(let i=Math.floor((x-r)/40);i<=Math.floor((x+r)/40);i++)for(let j=Math.floor((z-r)/40);j<=Math.floor((z+r)/40);j++)for(const b of this.cell.get(i+'_'+j)||[])o.push(b);return o}
  extras(vec){
    // Tunnelgewölbe der Durchgänge
    const P=[];for(const p of this.pass){const s=[[-p.w,-1]],hs=p.h-p.w*.75;for(let i=0;i<=8;i++){const a=Math.PI*(1-i/8);s.push([Math.cos(a)*p.w,hs+Math.sin(a)*p.w*.75])}s.push([p.w,-1]);const pos=[];for(let i=0;i<s.length-1;i++){const f=(q,t)=>[p.a[0]+p.u[0]*t-p.u[1]*q[0],p.y+q[1],p.a[1]+p.u[1]*t+p.u[0]*q[0]];const t0=p.t0??.62,t1=p.t1??p.l-.62,a=f(s[i],t0),b=f(s[i+1],t0),c=f(s[i+1],t1),d=f(s[i],t1);pos.push(...a,...b,...c,...a,...c,...d)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();P.push(part(g,'#b9ac93',.95))}
    if(P.length)this.group.add(mesh(join(P),PROP2));
    // Kamine
    const R=rng(5),C=this.b.filter(b=>b.s<2&&b.ar&&Math.abs(b.ar)>60&&b.t-b.g>5),im=new THREE.InstancedMesh(join([box(.55,1.7,.55,0,0,0,'#8a5a48',.95),box(.68,.12,.68,0,.88,0,'#777',.9)]),PROP,C.length),M=new THREE.Matrix4();
    C.forEach((b,i)=>{let x=b.c[0]+(R()-.5)*3,z=b.c[1]+(R()-.5)*3;if(!inside(b.p,x,z)){x=b.c[0];z=b.c[1]}const y=this.roofAt(b,x,z);M.makeRotationY(Math.atan2(b.p[1][1]-b.p[0][1],b.p[1][0]-b.p[0][0])*-1).setPosition(x,inside(b.p,x,z)?y+.35:-99,z);im.setMatrixAt(i,M)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;this.group.add(im);
  }
  // Eingang: längste freie Kante nahe an einer Straße
  door(b){
    if(b.d!==undefined)return b.d;b.d=null;if(b.weg||Math.abs(b.ar)<28||b.s===2&&Math.abs(b.ar)<45)return null;let best=-1e9;const s=Math.sign(b.ar);
    b.p.forEach((q,i)=>{const r=b.p[(i+1)%b.p.length],l=Math.hypot(r[0]-q[0],r[1]-q[1]);if(l<2.2)return;const ux=(r[0]-q[0])/l,uz=(r[1]-q[1])/l,nx=uz*s,nz=-ux*s;
      for(const f of b.o?.pass?[.5,.28,.72,.1,.9]:l>7?[.5,.28,.72]:[.5]){const x=q[0]+ux*l*f,z=q[1]+uz*l*f,X=x+nx*1.4,Z=z+nz*1.4;if(b.o?.pass?.some(p=>Math.abs((z-p.a[1])*p.u[0]-(x-p.a[0])*p.u[1])<p.w+.65))continue;if(this.near(X,Z,30).some(o=>o!==b&&inside(o.p,X,Z))||inside(b.p,X,Z))continue;const gy=this.phys.height(x+nx,z+nz);if(gy>b.g+3.5||gy<b.g-3)continue;
        const d=this.roadDist?this.roadDist(X,Z):20,sc=-d*1.1+Math.min(l,14)*.35-(f!==.5?.6:0)-Math.abs(gy-b.g)*2;if(sc>best){best=sc;b.d={x,z,nx,nz,y:gy,ry:Math.atan2(nx,nz),b}}}});
    return b.d}
}
