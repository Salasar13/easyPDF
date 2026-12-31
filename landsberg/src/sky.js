// Himmel, Tageslauf, Wetter
import {THREE,U,V3,lerp,clamp,smooth,NIGHT} from './core.js';
export const WEATHER={klar:{n:'Klar',c:.18,f:.00011,r:0,s:0,w:.2},heiter:{n:'Heiter',c:.45,f:.00016,r:0,s:0,w:.35},wolkig:{n:'Bewölkt',c:.85,f:.0003,r:0,s:0,w:.5},regen:{n:'Regen',c:1,f:.0011,r:.7,s:0,w:.7},gewitter:{n:'Gewitter',c:1.1,f:.0016,r:1,s:0,w:1.3,t:1},nebel:{n:'Nebel',c:.8,f:.009,r:0,s:0,w:.05},schnee:{n:'Schneefall',c:.95,f:.0022,r:0,s:1,w:.35}};
export class Sky{
  constructor(scene,R,q){
    this.scene=scene;this.R=R;this.q=q;this.t=10.5;this.speed=1/60;this.w={...WEATHER.heiter};this.key='heiter';this.next=240;this.auto=true;this.flash=0;
    const u=this.u={uTime:U.uTime,sd:{value:V3(0,1,0)},cov:{value:.4},zen:{value:new THREE.Color()},hor:{value:new THREE.Color()},sun:{value:new THREE.Color()},nt:{value:0},lit:{value:new THREE.Color()},fl:{value:0}};
    const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;uniform float uTime,cov,nt,fl;uniform vec3 sd,zen,hor,sun,lit;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
      void main(){vec3 r=normalize(d);float y=max(r.y,0.);vec3 c=mix(hor,zen,pow(y,.42));float m=max(dot(r,sd),0.);c+=sun*(pow(m,6.)*.10+pow(m,48.)*.28)*(1.-min(cov,1.)*.7);c+=sun*smoothstep(.99985,.99995,m)*28.*(1.-min(cov,1.)*.95);
      if(nt>.01&&r.y>0.){vec2 g=r.xz/(r.y+.35)*140.;vec2 i=floor(g);float s=step(.985,h(i))*smoothstep(.45,.0,length(fract(g)-.5));c+=s*nt*(1.-min(cov,1.))*h(i+3.)*.9;vec3 md=normalize(vec3(-.45,.55,-.6));float mm=dot(r,md);c+=vec3(.9,.92,1.)*smoothstep(.99965,.9998,mm)*nt*1.3*(1.-min(cov,1.)*.8)+vec3(.12,.15,.22)*pow(max(mm,0.),60.)*nt*.6;}
      if(r.y>.015){vec2 p=r.xz/(r.y+.12)*1.15+uTime*.004;float q=fb(p+fb(p*1.7+4.)*.35);float e=smoothstep(.72-cov*.52,.95-cov*.42,q);float q2=fb(p+sd.xz*.09+fb(p*1.7+4.)*.35);float sh=clamp((q-q2)*3.2+.55,0.,1.);vec3 cl=mix(lit*.42+hor*.12,lit*1.08+sun*.08,sh*(1.-min(cov,1.1)*.42));cl+=sun*pow(m,10.)*.35*(1.-e);cl+=fl*vec3(.7,.75,1.)*(.4+.6*q);c=mix(c,cl,e*smoothstep(.015,.16,r.y)*(.96));}
      if(r.y<0.)c=mix(c,hor*.75,smoothstep(0.,-.25,r.y));gl_FragColor=vec4(c,1.);}`});
    this.dome=new THREE.Mesh(new THREE.SphereGeometry(1,48,24),m);this.dome.frustumCulled=false;this.dome.renderOrder=-10;scene.add(this.dome);
    this.envS=new THREE.Scene();this.envS.add(new THREE.Mesh(this.dome.geometry,m));this.pm=new THREE.PMREMGenerator(R);
    const s=this.sun=new THREE.DirectionalLight(0xffffff,3);s.castShadow=q.shadow>0;s.shadow.mapSize.set(q.shadow||16,q.shadow||16);const c=s.shadow.camera,r=q.shadowR;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=900;s.shadow.bias=-.00035;s.shadow.normalBias=.06;scene.add(s,s.target);
    this.hemi=new THREE.HemisphereLight(0xffffff,0x6b6a55,.4);scene.add(this.hemi);scene.fog=new THREE.FogExp2(0xbfd0dc,.0002);this.envT=0;this.precip(scene);
  }
  precip(scene){const N=this.q.rain,g=new THREE.InstancedBufferGeometry(),A=new Float32Array(N*4);for(let i=0;i<N*4;i++)A[i]=Math.random();const p=new THREE.PlaneGeometry(1,1);g.index=p.index;g.setAttribute('position',p.attributes.position);g.setAttribute('uv',p.attributes.uv);g.setAttribute('aR',new THREE.InstancedBufferAttribute(A,4));g.instanceCount=N;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:U.uTime,cam:U.uCam,uW:U.uWind,rain:{value:0},snow:{value:0},lum:{value:1}},vertexShader:`attribute vec4 aR;uniform float uTime,uW,rain,snow;uniform vec3 cam;varying vec2 u;varying float a;varying float sn;void main(){u=uv;sn=snow>rain?1.:0.;float k=max(rain,snow);float sp=mix(13.,1.5,sn);vec3 b=vec3(aR.x*36.,aR.y*22.-uTime*sp*(.8+.4*aR.w),aR.z*36.);b.x+=uTime*uW*mix(2.5,1.2,sn)+sn*sin(uTime*1.3+aR.w*40.)*.5;b=mod(b-cam+vec3(18.,9.,18.),vec3(36.,22.,36.))-vec3(18.,9.,18.)+cam;vec3 dv=normalize(cam-b);vec3 up=normalize(vec3(-uW*.18,1.,0.));vec3 r=normalize(cross(up,dv));vec2 s=mix(vec2(.011,.62),vec2(.055),sn);vec3 U_=mix(up,normalize(cross(dv,r)),sn);vec3 w=b+r*position.x*s.x+U_*position.y*s.y;a=step(aR.w,k)*smoothstep(.6,2.5,distance(cam,b));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`varying vec2 u;varying float a;varying float sn;uniform float lum;void main(){float d=length(u-.5)*2.;float k=mix(.26*(1.-abs(u.x-.5)*2.)*smoothstep(0.,.3,u.y)*smoothstep(1.,.7,u.y),.85*smoothstep(1.,.35,d),sn);gl_FragColor=vec4(vec3(.8,.86,.95)*lum,k*a);}`});
    this.pr=new THREE.Mesh(g,m);this.pr.frustumCulled=false;this.pr.renderOrder=20;scene.add(this.pr)}
  set(k,instant){this.key=k;if(instant){Object.assign(this.w,{t:0},WEATHER[k]);U.uSnow.value=this.w.s;U.uWet.value=this.w.r>0?1:0}}
  update(dt,p,indoor){
    this.t=(this.t+dt*this.speed)%24;const T=WEATHER[this.key],k=1-Math.exp(-dt*.25),w=this.w;for(const a of['c','f','r','s','w'])w[a]=lerp(w[a],T[a],k);
    if(this.auto&&(this.next-=dt)<0){this.next=180+Math.random()*240;const o=['klar','klar','heiter','heiter','heiter','wolkig','wolkig','regen','regen','gewitter','nebel'];this.key=o[Math.random()*o.length|0]}
    U.uWind.value=w.w;U.uRain.value=w.r;U.uWet.value=clamp(U.uWet.value+dt*(w.r>.1?.06*w.r:-.012),0,1);U.uSnow.value=clamp(U.uSnow.value+dt*(w.s>.2?.025*w.s:-.02),0,1);
    const h=(this.t-12.6)/24*Math.PI*2,lat=.838,dec=.30,sy=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(h),sx=-Math.cos(dec)*Math.sin(h),sz=Math.cos(lat)*Math.sin(dec)-Math.sin(lat)*Math.cos(dec)*Math.cos(h);
    const S=V3(sx,sy,-sz).normalize();this.sdir=S;const day=smooth(-.12,.18,S.y),gold=smooth(.42,.03,S.y)*smooth(-.16,.02,S.y),cl=clamp(w.c,0,1),dark=1-cl*.35-w.r*.22;
    const C=(a,b,c)=>new THREE.Color(a,b,c),u=this.u;U.uNight.value=1-smooth(-.06,.12,S.y);NIGHT.value=U.uNight.value;
    const zen=C(.13,.30,.66).lerp(C(.27,.31,.37),cl*.8).lerp(C(.18,.2,.38),gold*.5),hor=C(.56,.72,.90).lerp(C(.52,.56,.61),cl*.8).lerp(C(.98,.55,.28),gold*.72*(1-cl*.6));
    u.zen.value.copy(C(.004,.007,.018)).lerp(zen,day).multiplyScalar(dark);u.hor.value.copy(C(.016,.022,.04)).lerp(hor,day).multiplyScalar(dark);u.sun.value.copy(C(1,.95,.86).lerp(C(1,.45,.16),gold)).multiplyScalar(day);u.lit.value.copy(C(.02,.024,.036)).lerp(C(.98,.98,1).lerp(C(1,.70,.48),gold*.8),day).multiplyScalar(dark);
    u.sd.value.copy(S);u.cov.value=w.c;u.nt.value=U.uNight.value;
    if(this.key==='gewitter'&&w.r>.6&&Math.random()<dt*.13){this.flash=1;this.onThunder?.(1+Math.random()*4)}this.flash=Math.max(0,this.flash-dt*3.2);const fl=this.flash>.55||this.flash>.12&&this.flash<.3?this.flash:0;u.fl.value=fl;
    const ct=U.uTime.value*.05;this.shade=1-.62*smooth(.15,.75,Math.sin(ct)+Math.sin(ct*2.3+1)*.6)*smooth(.25,.45,w.c)*(1-smooth(.7,.9,w.c)); // Wolkenschatten zieht durch
    const night=S.y<-.03,L=night?V3(-.45,.55,-.6).normalize():S.clone();if(L.y<.07&&!night)L.y=.07;L.normalize();
    this.sun.color.copy(night?C(.55,.68,1):C(1,.955,.87).lerp(C(1,.56,.26),gold));this.sun.intensity=(night?.16*smooth(-.03,-.1,S.y):5.6*smooth(-.03,.16,S.y))*(1-Math.min(w.c,1)*.86)*(night?1:this.shade)+fl*4;
    const g=this.q.shadowR/ (this.q.shadow||1024)*2,tx=Math.round(p.x/g/8)*g*8,tz=Math.round(p.z/g/8)*g*8;this.sun.target.position.set(tx,p.y,tz);this.sun.position.set(tx,p.y,tz).addScaledVector(L,420);
    this.hemi.intensity=lerp(.3,.32,day);this.hemi.color.copy(u.zen.value).lerp(C(1,1,1),.4*day);
    const f=this.scene.fog;f.color.copy(u.hor.value).multiplyScalar(.93);f.density=w.f*(1+U.uNight.value*.4);
    this.scene.environmentIntensity=lerp(1.4,.66,day);
    if((this.envT-=dt)<0||this.force){this.envT=this.q.env;this.force=false;const o=this.env;this.env=this.pm.fromScene(this.envS,0,.1,10);this.scene.environment=this.env.texture;o&&o.dispose()}
    const M=this.pr.material.uniforms;M.rain.value=w.r>.05?w.r:0;M.snow.value=w.s>.05?w.s:0;M.lum.value=lerp(.12,.9,day);this.pr.visible=!indoor&&(w.r>.05||w.s>.05);
  }
  get clock(){const h=this.t|0,m=(this.t-h)*60|0;return`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`}
}
