// Prozedurale, kachelbare Bodentexturen (Farbe+Rauheit, Normale+Höhe) als Texture-Arrays
import {THREE,rng,clamp} from './core.js';
const S=512;
function noise(per,seed){const r=rng(seed),a=new Float32Array(per*per);for(let i=0;i<a.length;i++)a[i]=r();
  return(u,v)=>{u*=per;v*=per;const i=Math.floor(u),j=Math.floor(v);let f=u-i,g=v-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const A=(x,y)=>a[((y%per+per)%per)*per+((x%per+per)%per)];
    return(A(i,j)*(1-f)+A(i+1,j)*f)*(1-g)+(A(i,j+1)*(1-f)+A(i+1,j+1)*f)*g}}
function cells(n,seed,jit=.8){const r=rng(seed),P=[];for(let i=0;i<n*n;i++)P.push([r()*jit+(1-jit)/2,r()*jit+(1-jit)/2,r()]);
  return(u,v)=>{u*=n;v*=n;const i=Math.floor(u),j=Math.floor(v);let a=9,b=9,id=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const q=P[((j+y)%n+n)%n*n+((i+x)%n+n)%n],dx=i+x+q[0]-u,dy=j+y+q[1]-v,d=Math.hypot(dx,dy);if(d<a){b=a;a=d;id=q[2]}else if(d<b)b=d}return[a,b,id]}}
export function groundArrays(){
  const n4=noise(4,1),n16=noise(16,2),n64=noise(64,3),n200=noise(200,4),n256=noise(256,5);
  const c40=cells(44,6),c70=cells(72,7),c24=cells(24,8,.5),L=[];
  const g=(a,b,c)=>[a,b,c];
  // [Farbe sRGB 0..1, Rauheit, Höhe]
  L[0]=(u,v)=>{const q=c70(u,v),f=n256(u,v),t=n16(u,v);const k=.285+.045*(q[2]-.5)+.05*(f-.5)+.05*(t-.5);return[g(k*1.02,k,k*.97),.88,.5+.3*(1-q[0])*q[2]+.15*f]};
  L[1]=(u,v)=>{ // Kleinsteinpflaster, versetzte Reihen
    const R=16,row=Math.floor(v*R),w=u*R+(row%2)*.5+Math.sin(v*6.283*2)*.12,i=Math.floor(w),x=w-i-.5,y=v*R-row-.5,j=((i%R)+R)%R,h=rng(row*131+j*17)();
    const e=Math.max(Math.abs(x),Math.abs(y))+.12*Math.hypot(x,y),s=clamp((.52-e)*9,0,1),k=(.44+.16*(h-.5)+.08*(n200(u,v)-.5));return[s>.35?g(k*1.03,k*.99,k*.93):g(.27,.25,.22),.8-.12*s,s*(.75+.2*h)-.6*(x*x+y*y)*s]};
  L[2]=(u,v)=>{const q=c40(u,v),k=.52+.24*(q[2]-.5)+.05*(n64(u,v)-.5);const s=clamp((q[1]-q[0])*3,0,1);return[g(k*1.03*(.6+.4*s),k*(.6+.4*s),k*.92*(.6+.4*s)),.95,s*.6*(1-q[0]*.6)]};
  L[3]=(u,v)=>{const R=6,row=Math.floor(v*R),w=u*R+(row%2)*.5,i=Math.floor(w),x=Math.abs(w-i-.5),y=Math.abs(v*R-row-.5),e=Math.max(x,y),s=clamp((.488-e)*60,0,1),h=rng(row*31+((i%R)+R)%R)(),k=.60+.05*(h-.5)+.07*(n256(u,v)-.5)+.05*(n16(u,v)-.5);return[g(k*(.6+.4*s),k*(.59+.4*s),k*(.57+.39*s)),.85,s*.5+.08*n256(u,v)]};
  L[4]=(u,v)=>{const f=n256(u,v),q=c70(u,v),k=.8+.3*(f-.5)+.2*(q[2]-.5);return[g(.56*k,.25*k,.19*k),.9,.3*f+.3*q[2]]};
  L[5]=(u,v)=>{const q=c24(u,v),k=.42+.2*(q[2]-.5)+.06*(n200(u,v)-.5),s=clamp((q[1]-q[0])*2.5,0,1);return[g(k*1.02*(.45+.55*s),k*.96*(.45+.55*s),k*.9*(.45+.55*s)),.95,s*(1-q[0]*.7)]};
  L[6]=(u,v)=>{const a=n256(u,v),b=n200(v,u),c=n64(u,v),d=n16(u,v),k=.72+.5*(a-.5)+.35*(b-.5)+.3*(c-.5);return[g(.33*k+.06*d,.46*k,.17*k),.95,.4*a+.35*b+.25*c]};
  L[7]=(u,v)=>{const q=c40(u,v),c=n64(u,v),k=.75+.5*(q[2]-.5)+.4*(c-.5);return[g(.40*k,.31*k,.21*k),.97,.5*c+.4*q[2]*clamp(1-q[0],0,1)]};
  const A=new Uint8Array(S*S*4*8),N=new Uint8Array(S*S*4*8),h=new Float32Array(S*S);
  const str=[.55,3.2,3.2,1.8,1.2,4.5,2.6,2.6];
  L.forEach((f,l)=>{const o=l*S*S*4;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const r=f((i+.5)/S,(j+.5)/S),p=o+(j*S+i)*4;A[p]=clamp(r[0][0],0,1)*255;A[p+1]=clamp(r[0][1],0,1)*255;A[p+2]=clamp(r[0][2],0,1)*255;A[p+3]=r[1]*255;h[j*S+i]=r[2]}
    for(let j=0;j<S;j++)for(let i=0;i<S;i++){const p=o+(j*S+i)*4,dx=(h[j*S+(i+1)%S]-h[j*S+(i+S-1)%S])*str[l],dy=(h[((j+1)%S)*S+i]-h[((j+S-1)%S)*S+i])*str[l],q=1/Math.hypot(dx,dy,1);N[p]=(-dx*q*.5+.5)*255;N[p+1]=(-dy*q*.5+.5)*255;N[p+2]=clamp(h[j*S+i],0,1)*255;N[p+3]=255}});
  const mk=(d,cs)=>{const t=new THREE.DataArrayTexture(d,S,S,8);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(cs)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
  return[mk(A,true),mk(N,false)];
}
