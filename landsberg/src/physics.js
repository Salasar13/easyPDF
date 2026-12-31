// Kollision ohne Physik-Bibliothek: Höhenfeld + begehbare Dreiecke + Hindernis-Polygone in Rasterzellen
import {clamp} from './core.js';
const C=16,key=(i,j)=>i*100003+j;
export function inside(p,x,z){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
export class Physics{
  constructor(height,waterAt){this.height=height;this.waterAt=waterAt;this.tris=new Map();this.obs=new Map();this.circ=new Map();this.room=null}
  cells(b,m,f){for(let i=Math.floor(b[0]/C);i<=Math.floor(b[2]/C);i++)for(let j=Math.floor(b[1]/C);j<=Math.floor(b[3]/C);j++){const k=key(i,j);let a=m.get(k);if(!a)m.set(k,a=[]);f(a)}}
  addTri(a,b,c,o){const t={a,b,c,o};this.cells([Math.min(a[0],b[0],c[0]),Math.min(a[2],b[2],c[2]),Math.max(a[0],b[0],c[0]),Math.max(a[2],b[2],c[2])],this.tris,l=>l.push(t));return t}
  addQuad(a,b,c,d,o){this.addTri(a,b,c,o);this.addTri(a,c,d,o)}
  // Hindernis: Polygon mit Unter-/Oberkante; roof(x,z) optional für begehbare Dächer
  addPoly(p,y0,y1,o={}){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of p){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])}const x={p,y0,y1,b:[a,b,c,d],...o};this.cells([a-1,b-1,c+1,d+1],this.obs,l=>l.push(x));return x}
  addWall(a,b,w,y0,y1,o){const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*w/2,nz=(b[0]-a[0])/l*w/2;return this.addPoly([[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]],y0,y1,{top:1,...o})}
  addBox(x,z,w,d,ry,y0,y1,o){const c=Math.cos(ry),s=Math.sin(ry),q=(a,b)=>[x+a*c+b*s,z-a*s+b*c];return this.addPoly([q(-w/2,-d/2),q(w/2,-d/2),q(w/2,d/2),q(-w/2,d/2)],y0,y1,{top:1,...o})}
  addCircle(x,z,r,y0,y1){const c={x,z,r,y0,y1};this.cells([x-r-1,z-r-1,x+r+1,z+r+1],this.circ,l=>l.push(c));return c}
  remove(o){for(const m of[this.obs,this.circ,this.tris])for(const l of m.values()){const i=l.indexOf(o);if(i>=0)l.splice(i,1)}}
  at(m,x,z){return m.get(key(Math.floor(x/C),Math.floor(z/C)))||[]}
  passage(o,x,z,y){if(!o.pass)return null;for(const p of o.pass){const t=(x-p.a[0])*p.u[0]+(z-p.a[1])*p.u[1],s=-(x-p.a[0])*p.u[1]+(z-p.a[1])*p.u[0];if(t>-.5&&t<p.l+.5&&Math.abs(s)<p.w&&y<p.y+p.h)return{p,t,s}}return null}
  // höchste begehbare Fläche unterhalb y+step
  ground(x,z,y=1e9,step=.55){
    if(this.room)return this.roomGround(x,z,y,step);
    let g=this.height(x,z);this.hit=null;const lim=y+step;
    for(const t of this.at(this.tris,x,z)){const{a,b,c}=t,d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-6)continue;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d;if(u<-.001||v<-.001||u+v>1.001)continue;const h=u*a[1]+v*b[1]+(1-u-v)*c[1];if(h<=lim&&h>g){g=h;this.hit=t.o||null}}
    for(const o of this.at(this.obs,x,z)){if(o.b[0]>x||o.b[1]>z||o.b[2]<x||o.b[3]<z||o.off||lim<o.y0)continue;if(!inside(o.p,x,z))continue;if(this.passage(o,x,z,y))continue;const h=o.roof?o.roof(x,z):o.y1;if(h<=lim&&h>g){g=h;this.hit=o}}
    return g}
  roomGround(x,z,y,step){const r=this.room;let g=r.y;for(const f of r.floors||[])if(Math.abs(x-f.x)<f.w/2&&Math.abs(z-f.z)<f.d/2&&f.y<=y+step&&f.y>g)g=f.y;return g}
  // schiebt einen Kreis aus Hindernissen; liefert [x,z,nx,nz,getroffen]
  push(x,z,r,y,h=1.7,step=.45){
    let nx=0,nz=0,hit=null;
    if(this.room){const R=this.room,m=r;x=clamp(x,R.x-R.w/2+m,R.x+R.w/2-m);z=clamp(z,R.z-R.d/2+m,R.z+R.d/2-m);
      for(const b of R.boxes||[]){if(b.y1!==undefined&&y>b.y1-.05)continue;const dx=x-b.x,dz=z-b.z,ox=b.w/2+r-Math.abs(dx),oz=b.d/2+r-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz)x+=ox*Math.sign(dx);else z+=oz*Math.sign(dz);hit=b}}return[x,z,0,0,hit]}
    for(let it=0;it<3;it++){let any=false;
      for(const o of this.at(this.obs,x,z)){if(o.off||x<o.b[0]-r||z<o.b[1]-r||x>o.b[2]+r||z>o.b[3]+r||y+h<o.y0)continue;
        if(o.y1<=y+step)continue;
        const ps=this.passage(o,x,z,y+.5);if(ps){const lim=ps.p.w-r;if(Math.abs(ps.s)>lim){const s=Math.sign(ps.s)*(Math.abs(ps.s)-lim);x+=ps.p.u[1]*s;z-=ps.p.u[0]*s;hit=o;any=true}continue}
        const inn=inside(o.p,x,z);if(inn&&o.roof&&o.roof(x,z)<=y+step)continue;
        let bd=1e9,bx=0,bz=0;const p=o.p;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,1),cx=a[0]+dx*t,cz=a[1]+dz*t,d=Math.hypot(x-cx,z-cz);if(d<bd){bd=d;bx=cx;bz=cz}}
        if(!inn&&bd>=r)continue;
        let ex=x-bx,ez=z-bz,l=Math.hypot(ex,ez)||1e-4;if(inn){ex=-ex;ez=-ez}ex/=l;ez/=l;x=bx+ex*r*1.001;z=bz+ez*r*1.001;nx=ex;nz=ez;hit=o;any=true}
      for(const c of this.at(this.circ,x,z)){const dx=x-c.x,dz=z-c.z,l=Math.hypot(dx,dz)||1e-4;if(l<c.r+r&&y<c.y1&&y+h>c.y0){nx=dx/l;nz=dz/l;x=c.x+nx*(c.r+r);z=c.z+nz*(c.r+r);hit=c;any=true}}
      if(!any)break}
    return[x,z,nx,nz,hit]}
  // freie Kamerastrecke von a nach b (0..1)
  ray(ax,ay,az,bx,by,bz){
    if(this.room){const R=this.room;let t=1;const lim=(a,b,c,w)=>{const d=b-a;if(d>0)t=Math.min(t,(c+w/2-.15-a)/d);else if(d<0)t=Math.min(t,(c-w/2+.15-a)/d)};lim(ax,bx,R.x,R.w);lim(az,bz,R.z,R.d);if(by>R.y+R.h-.2)t=Math.min(t,Math.max((R.y+R.h-.2-ay)/(by-ay),0));return clamp(t,.05,1)}
    const L=Math.hypot(bx-ax,by-ay,bz-az),n=Math.ceil(L/.35);for(let i=1;i<=n;i++){const t=i/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t,z=az+(bz-az)*t;if(y<this.height(x,z)+.25)return Math.max((i-1)/n,.04);
      for(const o of this.at(this.obs,x,z)){if(o.off||o.cam===0||y<o.y0||x<o.b[0]-.2||z<o.b[1]-.2||x>o.b[2]+.2||z>o.b[3]+.2)continue;const top=o.roof?Math.max(o.roof(x,z),o.e||0):o.y1;if(y<top+.1&&inside(o.p,x,z)&&!this.passage(o,x,z,y))return Math.max((i-1.2)/n,.04)}}
    return 1}
}
