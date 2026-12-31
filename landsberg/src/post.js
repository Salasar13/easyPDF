// Bildnachbearbeitung: Umgebungsverdeckung (halbe Auflösung), Fahrt-Unschärfe, Farbstimmung
import {THREE} from './core.js';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const Z='uniform sampler2D tDepth;uniform vec2 nf;float zv(vec2 u){float d=texture2D(tDepth,u).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}'; // Abstand zur Kamera in m
export class Look extends Pass{
  constructor(cam){super();this.cam=cam;const S=(f,u)=>new FullScreenQuad(new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false}));
    this.d={value:null};this.nf={value:new THREE.Vector2()};this.rt=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});
    this.ao=S(`${Z}varying vec2 vUv;uniform vec2 tn,px;
      vec3 P(vec2 u){return vec3((u*2.-1.)*tn,-1.)*zv(u);}
      void main(){float z=zv(vUv);if(z>140.){gl_FragColor=vec4(1);return;}vec3 p=P(vUv);
        vec3 r=P(vUv+vec2(px.x,0)),l=P(vUv-vec2(px.x,0)),t=P(vUv+vec2(0,px.y)),b=P(vUv-vec2(0,px.y));
        vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b,n=normalize(cross(dx,dy));
        float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,o=0.,R=.35+min(z*.03,1.1);
        for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,w=a+float(i)*2.4;vec2 s=vec2(cos(w),sin(w))*k*R/(z*tn)*.5;vec3 v=P(vUv+s)-p;float d=length(v);o+=max(dot(v,n)/(d+1e-4)-.08-z*.0012,0.)*smoothstep(R*2.,R*.5,d);}
        gl_FragColor=vec4(mix(clamp(1.-o/12.*2.6,.22,1.),1.,smoothstep(70.,140.,z)));}`,{tDepth:this.d,nf:this.nf,tn:{value:new THREE.Vector2()},px:{value:new THREE.Vector2()}});
    this.mix=S(`${Z}varying vec2 vUv;uniform sampler2D tC,tA;uniform vec2 px;uniform float blur,keep;
      void main(){float z=zv(vUv),s=0.,w=0.;for(int j=-1;j<=2;j++)for(int i=-1;i<=2;i++){vec2 u=vUv+(vec2(i,j)-.5)*px;float k=1./(.02+abs(zv(u)-z)/z*8.);s+=texture2D(tA,u).r*k;w+=k;}
        vec3 c=texture2D(tC,vUv).rgb;vec2 d=vUv-.5;float r=dot(d,d);
        if(blur>.004&&z>keep){float m=smoothstep(.02,.3,r)*blur*smoothstep(keep,keep*2.5,z);for(int i=1;i<7;i++)c+=texture2D(tC,vUv-d*m*float(i)/6.).rgb;c/=7.;}
        c*=s/w;float g=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(g),c,1.12)*vec3(1.05,1.,.93);c=max(c,0.);c=pow(c/.2,vec3(1.1))*.2;
        gl_FragColor=vec4(c*(1.-r*.42),1.);}`,{tDepth:this.d,nf:this.nf,tC:{value:null},tA:{value:this.rt.texture},px:{value:new THREE.Vector2()},blur:{value:0},keep:{value:8}})}
  setSize(w,h){const a=Math.ceil(w/2),b=Math.ceil(h/2);this.rt.setSize(a,b);for(const q of[this.ao,this.mix])q.material.uniforms.px.value.set(1/a,1/b)}
  set(blur,keep){const u=this.mix.material.uniforms;u.blur.value=blur;u.keep.value=keep}
  render(R,out,src){this.d.value=src.depthTexture;const c=this.cam,t=Math.tan(c.fov*Math.PI/360);this.nf.value.set(c.near,c.far);this.ao.material.uniforms.tn.value.set(t*c.aspect,t);
    R.setRenderTarget(this.rt);this.ao.render(R);this.mix.material.uniforms.tC.value=src.texture;R.setRenderTarget(this.renderToScreen?null:out);this.mix.render(R)}
}
