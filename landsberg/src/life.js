// Leben am Platz: Straßencafés vor echten Lokalen (OSM), Tauben, Regenschirme, Stadtviertel, Umgebungsgeräusche
import {THREE,V3,U,PROP,PROP2,box,cyl,ball,part,join,mesh,clamp,hash,pick,tube} from './core.js';
import {Near,seat} from './props.js';
import {DRIVE} from './vectormap.js';
import {inside} from './physics.js';
// Eigene, grobe Einteilung für die Ortsanzeige, keine amtlichen Grenzen
const VIERTEL=[['Altstadt',-140,-560,210],['Am Bayertor',250,-420,210],['Am Lech',-440,-560,170],['Bahnhofsviertel',-560,-230,240],['Katharinenstraße',-590,60,220],['Sportzentrum',-960,-300,230],['Waitzinger Wiese',-500,-1150,230],['Wildpark am Lech',-10,900,320]];
const SCHIRM=['#e9e2d0','#8e2f2a','#2f5c4a','#d9b25a'],REGEN=['#22262b','#8a2430','#24466f','#2d6148','#c9a227'];
export class Life{
  constructor(G,q){this.G=G;this.snd={g:0,pan:0,n:0};this.terraces(q);this.pigeons()}
  terraces(q){const{w,phys:ph,scene}=this.G,T=[],C=[],S=SCHIRM.map(()=>[]),free=(x,z)=>!w.bld.near(x,z,30).some(b=>inside(b.p,x,z))&&!(w.nearRoad(x,z,r=>DRIVE.has(r.c)&&r.c!=='living_street')?.d<4.6)&&ph.at(ph.circ,x,z).every(c=>Math.hypot(c.x-x,c.z-z)>c.r+.9)&&!w.poolAt?.(x,z)&&!(ph.waterAt(x,z)>-99);this.cafes=[];
    for(const b of w.bld.b){if(!/cafe|restaurant|ice_cream|=bar|pub|biergarten/.test(b.k||''))continue;const d=w.bld.door(b);if(!d)continue;const h=hash(b.i),tx=-d.nz,tz=d.nx;let n=0;
      for(const[o,r]of[[2.3,1.9],[-2.3,1.9],[4.7,1.9],[-4.7,1.9],[2.3,4.3],[-2.3,4.3],[0,4.3],[4.7,4.3]]){if(n>=5)break;const x=d.x+tx*o+d.nx*r,z=d.z+tz*o+d.nz*r,y=ph.ground(x,z,d.y+1,.5);if(Math.abs(y-d.y)>.6||!free(x,z)||!free(x+tx*1.1,z+tz*1.1)||!free(x-tx*1.1,z-tz*1.1))continue;n++;
        T.push({x,y,z,r:h*6});ph.addCircle(x,z,.42,y,y+.8);if((n%2)||h>.6)S[h*4|0].push({x:x+d.nx*.05,y,z:z+d.nz*.05,r:0});
        for(let k=0;k<3;k++){const a=d.ry+1.57+k*2.09+hash(b.i+n*7)*.5,X=x+Math.sin(a)*.82,Z=z+Math.cos(a)*.82,Y=ph.ground(X,Z,y+.4,.4);C.push({x:X,y:Y,z:Z,r:a+Math.PI});seat.push({x:X,y:Y+.46,z:Z,r:a+Math.PI,k:'cafe'})}}
      if(n)this.cafes.push({x:d.x+d.nx*2,z:d.z+d.nz*2})}
    const tisch=join([cyl(.36,.36,.03,0,.74,0,'#cfc8ba',.45,.1,0,20),cyl(.03,.03,.72,0,.37,0,'#3a3f42',.5,.6),cyl(.2,.24,.03,0,.02,0,'#3a3f42',.5,.6,0,14),cyl(.035,.03,.09,.13,.8,.08,'#f4f1ea',.3),cyl(.03,.026,.13,-.12,.82,-.06,'#c98b2a',.15,.1),box(.1,.05,.07,-.02,.78,.17,'#7a4a2a',.6)]);
    const st=[box(.42,.03,.42,0,.45,0,'#8a6038',.65),box(.42,.24,.03,0,.76,-.2,'#8a6038',.65)];for(const x of[-.19,.19])for(const z of[-.19,.19])st.push(box(.025,z<0?.88:.45,.025,x,z<0?.44:.22,z,'#2f3437',.5,.7));
    this.near=[new Near(scene,[[tisch,PROP]],T,130,q.npc*2),new Near(scene,[[join(st),PROP]],C,110,q.npc*6)];
    SCHIRM.forEach((c,i)=>{const p=[cyl(.025,.025,2.5,0,1.25,0,'#b9b4a8',.6),cyl(.28,.3,.09,.0,.05,0,'#6c6c68',.9),part(new THREE.ConeGeometry(1.55,.48,8,1,true).translate(0,2.42,0),c,.95),part(new THREE.CylinderGeometry(1.55,1.55,.16,8,1,true).translate(0,2.1,0),c,.95)];if(S[i].length)this.near.push(new Near(scene,[[join(p),PROP2]],S[i],220,90))});this.tables=T.length}
  // ---- Tauben: ein Schwarm, der zum nächsten Platz wechselt
  pigeons(){const b=[part(new THREE.SphereGeometry(.075,9,7).scale(.95,.9,1.9).translate(0,.12,0),'#7b838d',.6),ball(.042,0,.225,.11,'#4d5a63',.5,.1,0,8),part(new THREE.ConeGeometry(.012,.04,5).rotateX(1.57).translate(0,.222,.165),'#3a3733',.6),box(.07,.012,.12,0,.12,-.19,'#565e68',.7),box(.008,.08,.008,.025,.04,0,'#b2584c'),box(.008,.08,.008,-.025,.04,0,'#b2584c')];
    const n=this.pn=16,w=s=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.07,s*.27,0,.0,0,0,-.08, s*.27,0,0,s*.2,0,-.1,0,0,-.08],3));g.computeVertexNormals();return part(g,'#8e97a1',.7)};
    this.pm=[mesh(join(b),PROP),mesh(w(1),PROP2),mesh(w(-1),PROP2)].map(m=>{const i=new THREE.InstancedMesh(m.geometry,m.material,n);i.castShadow=true;i.frustumCulled=false;this.G.scene.add(i);return i});
    this.spots=[[-141,-545],[-120,-560],[-22,-510],[-300,-560],[-515,-285],[250,-440],[-560,-575],[-940,-350]];this.pi=[...Array(n)].map(()=>({p:V3(0,-99,0),v:V3(0,0,0),yaw:Math.random()*6,t:Math.random()*3,s:'sitz',f:0}));this.sp=null}
  flock(dt,P,mov){const ph=this.G.phys;if((this.pt=(this.pt||0)-dt)<0){this.pt=2;const s=this.spots.map(s=>[Math.hypot(s[0]-P.x,s[1]-P.z),s]).sort((a,b)=>a[0]-b[0])[0];if(s[0]<160&&s[1]!==this.sp){this.sp=s[1];for(const a of this.pi){const x=s[1][0]+(Math.random()-.5)*9,z=s[1][1]+(Math.random()-.5)*9;a.p.set(x,ph.ground(x,z,1e3),z);a.s='sitz'}}}
    const on=this.sp&&Math.hypot(this.sp[0]-P.x,this.sp[1]-P.z)<170;for(const m of this.pm)m.visible=!!on;if(!on)return;const D=this._d||(this._d=new THREE.Object3D()),W=this._w||(this._w=new THREE.Object3D());let up=0;
    this.pi.forEach((a,i)=>{a.t-=dt;let e=0;
      if(a.s==='sitz'){let sc=Math.hypot(a.p.x-P.x,a.p.z-P.z)<(this.G.player.v>4?6:3.2)&&Math.abs(a.p.y-P.y)<3;for(const v of mov)if(v.speed>2&&Math.hypot(a.p.x-v.p.x,a.p.z-v.p.z)<7)sc=true;if(this.scare&&Math.random()<.35)sc=true;
        if(sc){a.s='flug';a.f=0;up=1;const w=Math.atan2(a.p.x-P.x,a.p.z-P.z)+(Math.random()-.5)*1.4;a.v.set(Math.sin(w)*4,4+Math.random()*2,Math.cos(w)*4);a.to=[this.sp[0]+(Math.random()-.5)*14,this.sp[1]+(Math.random()-.5)*14];a.dur=6+Math.random()*5}
        else{if(a.t<0){a.t=.4+Math.random()*2.4;a.go=Math.random()<.55;a.yaw+=(Math.random()-.5)*2.4}if(a.go){a.p.x+=Math.sin(a.yaw)*.35*dt;a.p.z+=Math.cos(a.yaw)*.35*dt;a.p.y=ph.height(a.p.x,a.p.z);if(Math.hypot(a.p.x-this.sp[0],a.p.z-this.sp[1])>8)a.yaw=Math.atan2(this.sp[0]-a.p.x,this.sp[1]-a.p.z)}else e=Math.max(0,Math.sin(U.uTime.value*7+i))*.9}}
      else{a.f+=dt;const back=a.f>a.dur,tx=back?a.to[0]:this.sp[0]+Math.sin(a.f*.9+i*.3)*17,tz=back?a.to[1]:this.sp[1]+Math.cos(a.f*.9+i*.3)*17,g=ph.ground(a.p.x,a.p.z,a.p.y,.5),ty=back?g:g+9+i%4;const dx=tx-a.p.x,dz=tz-a.p.z,l=Math.hypot(dx,dz)||1,s=back?Math.min(8,l*1.4+1):8;a.v.x+=(dx/l*s-a.v.x)*dt*1.8;a.v.z+=(dz/l*s-a.v.z)*dt*1.8;a.v.y+=((back?clamp((g-a.p.y)*.7,-3.5,2):clamp(ty-a.p.y,-3,5))-a.v.y)*dt*2.5;a.p.addScaledVector(a.v,dt);a.yaw=Math.atan2(a.v.x,a.v.z);if(back&&a.p.y<g+.06){a.p.y=g;a.s='sitz';a.go=false}else if(a.p.y<g)a.p.y=g}
      D.position.copy(a.p);D.rotation.set(e,a.yaw,0,'YXZ');D.updateMatrix();this.pm[0].setMatrixAt(i,D.matrix);const fl=a.s==='flug';for(const s of[1,-1]){W.position.set(s*.05,.17,0);W.rotation.set(0,0,0);if(fl)W.rotation.z=s*Math.sin(U.uTime.value*26+i)*.95;else{W.rotation.set(0,s*1.35,s*-.9)}W.scale.setScalar(fl?1:.6);W.updateMatrix();W.matrix.premultiply(D.matrix);this.pm[s>0?1:2].setMatrixAt(i,W.matrix)}});
    this.scare=up;if(up)this.G.audio.flap();for(const m of this.pm)m.instanceMatrix.needsUpdate=true}
  // ---- Regenschirme
  umbrella(a,on){const c=a.c;if(on&&!a.um){if(!this.ug){const g=[tube([0,0,0],[0,.98,0],.011,'#333',.4,.6),part(new THREE.SphereGeometry(.62,10,4,0,6.283,0,1.05).scale(1,.62,1).translate(0,.62,0),'#fff',.7)];this.ug=join(g);this.um=REGEN.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.6,side:THREE.DoubleSide}))}
      a.um=mesh(this.ug,pick(this.um));a.um.position.set(-.13,1.12,.2);a.um.rotation.x=.1;c.body.add(a.um);a.op=c.pose;c.pose=q=>q.ik('RUpperArm','RForearm','RHand',q.loc(-.14,1.13,.2),q.dir(-.6,-1,-.3))}
    else if(!on&&a.um){a.um.removeFromParent();a.um=null;c.pose=a.op||null}}
  update(dt,P,mov){const G=this.G,s=this.snd;for(const n of this.near)n.update(P.x,P.z);this.flock(dt,P,mov);const rain=U.uRain.value;let n=0;
    for(const a of G.people.a){if(a.d<20)n+=a.seat?.8:.5;const want=rain>.25&&a.id>.35&&a.want<2&&/walk|idle|talk/.test(a.st)&&a.d<70;if(want!==!!a.um&&(a.um||Math.random()<dt*2))this.umbrella(a,want)}
    let b=null,m=0;for(const a of G.traffic.a){const v=a.v;if(v.o.pedal)continue;const d=Math.hypot(v.p.x-P.x,v.p.z-P.z),k=clamp(v.speed/13,0,1.3)/(1+(d/7)**2);if(k>m){m=k;b=v}}s.g=m;s.n=n;if(b){const y=G.cam.yaw,dx=b.p.x-P.x,dz=b.p.z-P.z;s.pan=clamp((dx*Math.cos(y)-dz*Math.sin(y))/12,-1,1)}
    // Ortsname beim Wechsel des Viertels
    if((this.vt=(this.vt||0)-dt)<0&&!G.cam.intro){this.vt=1;let v=null,d=1;for(const q of VIERTEL){const e=Math.hypot(P.x-q[1],P.z-q[2])/q[3];if(e<d){d=e;v=q[0]}}if(v&&v!==this.vn){this.vn=v;if(!G.mis?.cur&&!G.act.ks.on)G.ui.ort(v)}}}
}
