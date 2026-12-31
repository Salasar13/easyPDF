// Leben in der Stadt: Fußgänger auf dem Wegenetz, Rechtsverkehr auf dem Straßennetz, parkende Fahrzeuge
import {V3,U,clamp,lerp,pick,hash,angDiff} from './core.js';
import {Char,loadType,TYPES,POSE,resetBody} from './chars.js';
import {Vehicle,SPEC,COLORS} from './vehicles.js';
import {DRIVE} from './vectormap.js';
import {seat} from './props.js';
import {inside} from './physics.js';
import {cleared} from './activities.js';
export class Graph{ // OSM-Knoten teilen sich exakte Koordinaten, daraus entsteht das Netz
  constructor(roads,directed){this.n=new Map();this.cell=new Map();const N=p=>{const k=p[0]+','+p[1];let n=this.n.get(k);if(!n){n={x:p[0],z:p[1],e:[]};this.n.set(k,n);const c=Math.floor(n.x/50)+'_'+Math.floor(n.z/50);(this.cell.get(c)||this.cell.set(c,[]).get(c)).push(n)}return n};
    for(const r of roads){const one=directed&&(r.oneway==='yes'||r.oneway==='-1'||r.junction==='roundabout'||/motorway/.test(r.c)),P=r.oneway==='-1'&&directed?[...r.p].reverse():r.p;for(let i=0;i<P.length-1;i++){const a=N(P[i]),b=N(P[i+1]),l=Math.hypot(b.x-a.x,b.z-a.z);if(l<.3)continue;a.e.push({a,b,l,r,one});if(!one)b.e.push({a:b,b:a,l,r,one})}}}
  near(x,z,r0,r1){const o=[];for(let i=Math.floor((x-r1)/50);i<=Math.floor((x+r1)/50);i++)for(let j=Math.floor((z-r1)/50);j<=Math.floor((z+r1)/50);j++)for(const n of this.cell.get(i+'_'+j)||[]){const d=Math.hypot(n.x-x,n.z-z);if(d>r0&&d<r1&&n.e.length)o.push(n)}return o}
  next(e){const o=e.b.e.filter(q=>q.b!==e.a);if(!o.length)return e.one?null:e.b.e[0]||null;
    const w=o.map(q=>(q.r===e.r||q.r.name&&q.r.name===e.r.name?3:1)*(/service|path|track/.test(q.r.c)?.35:1));let t=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<o.length;i++)if((t-=w[i])<=0)return o[i];return o[0]}}
const SAY=['Servus!','Grüß Gott!','Griaß di!','Schönes Wetter heut, gell?','Hast den Schmalzturm schon gesehen? Die Dachziegel glänzen richtig.','Am Lechwehr sitz ich am liebsten.','Das Rathaus mit dem Stuck ist von Dominikus Zimmermann. Der war hier sogar Bürgermeister.','Ich muss noch schnell zum Bäcker.','Der Mutterturm drüben gehörte dem Maler Herkomer.','Beim Ruethenfest ist hier alles voll, da ziehen die Kinder in Kostümen durch die Stadt.','Zum Bayertor geht es ganz schön steil hinauf.','Kommst mit ins Inselbad?','Heut Abend spielen wir Fußball. Magst mitmachen?','Pass auf mit dem Auto in der Altstadt!','Ich hab mich in den Gassen glatt verlaufen.','Entschuldigung, ich hab’s eilig.','Im Winter geh ich gern in die Eishalle.','Der Lech ist heut wieder schön grün.','Hast schon die Aussicht vom Turm probiert?','Ein Eis am Hauptplatz, das wär’s jetzt.'];
const RAIN=['Sauwetter!','Hast du keinen Schirm dabei?','Ich wart hier, bis es aufhört.'],SNOW=['Endlich Schnee!','Vorsicht, es ist glatt!'],OUCH=['Aua!','He! Spinnst du?','Pass doch auf!','Das gibt’s ja nicht!'];
export class People{
  constructor(scene,w,q){this.scene=scene;this.w=w;this.max=q.npc||34;this.R=q.npcR||95;this.g=new Graph(w.vec.roads.filter(r=>/footway|pedestrian|steps|living_street|residential|tertiary|secondary|path/.test(r.c)&&r.footway!=='crossing_x'));this.a=[];this.load()}
  async load(){for(const t of[...TYPES.zivil,...TYPES.sport,'Police_Male_06']){try{const T=await loadType(t);this.types=[...(this.types||[]),T]}catch(e){console.warn('Figur fehlt',t,e)}await new Promise(r=>setTimeout(r,30))}}
  spawn(P,first){const N=this.g.near(P.x,P.z,first?8:45,this.R*.92);if(!N.length)return;const nah=L=>[pick(L),pick(L),pick(L)].sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];let n=nah(N);if(Math.random()<.6){const c=N.filter(o=>/pedestrian|living|footway/.test(o.e[0].r.c));if(c.length)n=nah(c)}
    const T=pick(this.types),c=new Char(T),e=pick(n.e),a={c,e,s:Math.random()*e.l,p:V3(n.x,0,n.z),yaw:0,v:0,want:(T.t.includes('Child')?1.35:1.05)+Math.random()*.5,side:Math.random()<.5?1:-1,off:.3+Math.random()*.7,st:'walk',t:4+Math.random()*30,y:0,id:Math.random()};
    if(/Sports/.test(T.t)){a.want=2.9+Math.random()*.6;a.t=1e9}else if(Math.random()<.32){a.st='idle';a.t=6+Math.random()*25;a.act=pick(['idle','look','phone','text','photo','drink','listen','listen']);a.frei=1}
    // Plätze beleben: freie Pflasterflächen im Blickfeld statt nur Wegpunkte
    let fx=null;if(a.want<2&&Math.random()<.65)for(let i=0;i<5&&!fx;i++){const w=Math.random()*6.283,d=first?9+Math.random()*40:46+Math.random()*30,X=P.x+Math.sin(w)*d,Z=P.z+Math.cos(w)*d;if(this.ok(X,Z)){const m=this.g.near(X,Z,-1,30);if(m.length){a.e=pick(pick(m).e);a.s=0;fx=[X,Z];a.frei=a.st==='idle'}}}
    this.target(a);a.p.x=a.tx;a.p.z=a.tz;const g=this.w.phys;a.p.y=g.height(a.p.x,a.p.z);const r=e.r;if(fx){a.p.set(fx[0],g.height(...fx),fx[1]);a.yaw=Math.random()*6.28}else a.frei=0;if(r.y){a.p.y=g.ground(a.p.x,a.p.z,Math.max(...r.y)+.5,.5)}
    if(g.push(a.p.x,a.p.z,.3,a.p.y+.1)[4]&&r.c!=='steps'){c.dispose();return}
    if(Math.random()<.4){const S=seat.filter(s=>!s.busy&&Math.hypot(s.x-P.x,s.z-P.z)<this.R*.85&&Math.hypot(s.x-P.x,s.z-P.z)>(first?6:18));const F=U.uRain.value<.2?S.filter(s=>s.k==='cafe'):S.filter(s=>s.k!=='cafe'),B=F.length?F:U.uRain.value<.2?S:[];if(B.length&&a.want<2&&!/Child/.test(T.t)){const s=pick(B);a.frei=0;s.busy=a;a.seat=s;a.st='sit';a.t=20+Math.random()*60;a.p.set(s.x,s.y-.46,s.z);a.yaw=s.r}}
    if(a.frei&&a.act==='listen'&&this.a.length<this.max-1){const o={...a,c:new Char(pick(this.types.filter(q=>!/Sports|Child/.test(q.t)))),p:a.p.clone(),act:'talk',id:Math.random(),want:1.2};const w=Math.random()*6.28;o.p.x+=Math.sin(w)*1.05;o.p.z+=Math.cos(w)*1.05;if(!g.push(o.p.x,o.p.z,.3,o.p.y+.1)[4]){a.yaw=w;o.yaw=w+Math.PI;o.c.obj.position.copy(o.p);o.c.obj.rotation.y=o.yaw;this.scene.add(o.c.obj);this.a.push(o)}else o.c.dispose()}
    c.obj.position.copy(a.p);c.obj.rotation.y=a.yaw;this.scene.add(c.obj);this.a.push(a);return a}
  ok(x,z){const k=this.w.classAt(x,z),g=this.w.phys;return(k===2||k===4)&&(this.w.nearRoad(x,z,q=>DRIVE.has(q.c)&&q.c!=='living_street')?.d??9)>4.5&&!g.push(x,z,.4,g.height(x,z)+.1)[4]}
  target(a){const e=a.e,k=Math.min(a.s/e.l,1),dx=(e.b.x-e.a.x)/e.l,dz=(e.b.z-e.a.z)/e.l,road=DRIVE.has(e.r.c)&&e.r.c!=='living_street',o=(road?e.r.w/2+.55+a.off*.7:Math.min(e.r.w/2,2.2)*a.off*.8)*a.side;a.tx=e.a.x+dx*e.l*k-dz*o;a.tz=e.a.z+dz*e.l*k+dx*o}
  remove(a){if(a.seat)a.seat.busy=null;a.c.dispose();this.a.splice(this.a.indexOf(a),1)}
  eject(v){if(!this.types)return;const c=new Char(pick(this.types.filter(T=>!/Child|Police|Sports/.test(T.t)))),x=v.p.x+Math.cos(v.yaw)*(v.o.W/2+1.3),z=v.p.z-Math.sin(v.yaw)*(v.o.W/2+1.3),[X,Z]=this.w.phys.push(x,z,.3,v.p.y+.1),a={c,e:this.g.near(X,Z,-1,120)[0]?.e[0],s:0,p:V3(X,this.w.phys.ground(X,Z,v.p.y+.5,.5),Z),yaw:v.yaw-1.57,v:0,want:1.4,side:1,off:.5,st:'idle',act:'excited',t:5,id:1};if(!a.e){c.dispose();return}c.obj.position.copy(a.p);this.scene.add(c.obj);this.a.push(a);this.say(a,pick(['He! Das ist mein Auto!','Hilfe, mein Auto!','Bring’s fei wieder zurück!']),4)}
  say(a,t,d=3.5){a.msg=t;a.mt=d}
  talk(a,P,weather){if(a.st==='fall')return;a.st=a.seat?'sit':'talk';a.t=5;a.act=pick(['talk','excited','listen','wave','shrug']);a.yaw=a.seat?a.yaw:Math.atan2(P.x-a.p.x,P.z-a.p.z);this.say(a,pick(weather.r>.4&&Math.random()<.6?RAIN:weather.s>.4&&Math.random()<.6?SNOW:SAY),4.5)}
  knock(a,dx,dz,v){if(a.st==='fall')return;if(a.seat){a.seat.busy=null;a.seat=null}a.st='fall';a.ft=0;a.vx=dx*v;a.vz=dz*v;a.vy=Math.min(v*.28,3.2);a.dur=2.4+Math.random();a.dirb=Math.cos(a.yaw)*dz+Math.sin(a.yaw)*dx>0?1:-1;this.say(a,pick(OUCH),2.6)}
  update(dt,P,mov,frame){ // mov: bewegte Fahrzeuge
    const ph=this.w.phys;if(this.types&&this.a.length<this.max)for(let i=0;i<(this.init?1:12);i++)this.spawn(P,!this.init);if(this.a.length>8)this.init=true;
    for(let i=this.a.length-1;i>=0;i--){const a=this.a[i],d=Math.hypot(a.p.x-P.x,a.p.z-P.z);if(d>this.R*1.15){this.remove(a);continue}a.d=d;if(a.mt>0&&(a.mt-=dt)<=0)a.msg=null;const c=a.c,skip=d>55?4:d>28?2:1;a.acc=(a.acc||0)+dt;
      for(const v of mov){const s=v.speed;if(s<1.2||a.st==='fall')continue;const dx=a.p.x-v.p.x,dz=a.p.z-v.p.z,[fx,fz]=v.dirv(),l=dx*fx+dz*fz,q=dx*-fz+dz*fx,hw=v.o.two?.45:v.o.W/2+.25;if(Math.abs(a.p.y-v.p.y)>2)continue;if(Math.abs(l)<v.o.L/2+.3&&Math.abs(q)<hw){if(s>2.6){this.knock(a,fx*Math.sign(v.vf||1),fz*Math.sign(v.vf||1),Math.min(s*.75,11));v.vf*=.92;v.bump=s}else{a.p.x+=-fz*Math.sign(q)*.05;a.p.z+=fx*Math.sign(q)*.05}}
        else if(v.player&&s>4&&l>0&&l<4+s*1.1&&Math.abs(q)<hw+.9&&a.st!=='sit'){a.st='flee';a.t=1.1;a.fx=-fz*(Math.sign(q)||1);a.fz=fx*(Math.sign(q)||1)}}
      if(a.st==='fall'){a.ft+=dt;const f=a.ft,b=c.body;a.vy-=9.8*dt;a.p.y+=a.vy*dt;const g=ph.ground(a.p.x,a.p.z,a.p.y+.4,.5);if(a.p.y<g){a.p.y=g;a.vy=0;a.vx*=Math.exp(-dt*5);a.vz*=Math.exp(-dt*5)}const[X,Z]=ph.push(a.p.x+a.vx*dt,a.p.z+a.vz*dt,.3,a.p.y+.1);a.p.x=X;a.p.z=Z;const dn=clamp(f/.38,0,1),up=clamp((f-a.dur)/1.1,0,1),k=(dn*dn)*(1-up*up*(3-2*up));b.rotation.x=a.dirb*k*1.5;b.position.y=k*.13+Math.sin(up*Math.PI)*.05;c.play(up>.25&&up<1?'crouch':'idle',.25);if(up>=1){resetBody(c);a.st='idle';a.act='shrug';a.t=3}}
      else if(a.st==='flee'){a.t-=dt;a.v=lerp(a.v,4.2,dt*6);a.yaw+=angDiff(Math.atan2(a.fx,a.fz),a.yaw)*Math.min(1,dt*10);this.step(a,dt,ph);c.move(a.v);if(a.t<0){a.st='idle';a.act='look';a.t=2}}
      else if(a.st==='sit'){a.t-=dt;c.play(a.mt>0?'sit':'sit');if(a.t<0){a.seat.busy=null;const s=a.seat;a.seat=null;a.p.x+=Math.sin(s.r)*.5;a.p.z+=Math.cos(s.r)*.5;a.st='walk';a.t=30;this.rejoin(a)}}
      else if(a.st==='idle'||a.st==='talk'){a.t-=dt;a.v=0;c.play(a.act||'idle',.35);c.want=a.yaw;if(a.t<0){a.st='walk';a.t=15+Math.random()*50;a.pair=null}}
      else{a.t-=dt;if(a.t<0){a.st='idle';a.act=pick(['look','phone','text','photo','stretch','idle']);a.t=5+Math.random()*12;continue}
        this.target(a);let dx=a.tx-a.p.x,dz=a.tz-a.p.z,l=Math.hypot(dx,dz);if(l<1.6)a.s+=(1.7-l);if(a.s>=a.e.l){const n=this.g.next(a.e);a.s=a.s-a.e.l;if(!n){this.remove(a);continue}a.e=n}if(l>14){this.rejoin(a)}
        let yw=Math.atan2(dx,dz);const pd=Math.hypot(P.x-a.p.x,P.z-a.p.z);if(pd<1.5&&pd>.01){const s=angDiff(Math.atan2(P.x-a.p.x,P.z-a.p.z),yw);if(Math.abs(s)<1.2)yw-=(Math.sign(s)||1)*.9}
        a.yaw+=clamp(angDiff(yw,a.yaw),-dt*4,dt*4);a.v=lerp(a.v,Math.abs(angDiff(yw,a.yaw))>1.3?.3:a.want,Math.min(1,dt*3));this.step(a,dt,ph);
        // Begegnung: zwei bleiben stehen und reden
        if((frame+i)%90===0&&a.want<2){const o=this.a.find(o=>o!==a&&o.st==='walk'&&o.want<2&&Math.hypot(o.p.x-a.p.x,o.p.z-a.p.z)<1.7);if(o&&Math.random()<.5){for(const[x,y]of[[a,o],[o,a]]){x.st='talk';x.t=8+Math.random()*9;x.yaw=Math.atan2(y.p.x-x.p.x,y.p.z-x.p.z);x.act=pick(['talk','excited','listen'])}}}
        c.move(a.v,true)}
      if((frame+i)%skip===0){const o=c.obj;o.position.copy(a.p);if(a.st==='sit'){o.position.y=a.seat.y-.46}o.rotation.y+=angDiff(a.yaw,o.rotation.y)*Math.min(1,a.acc*9);c.update(a.acc);a.acc=0;c.mesh.castShadow=d<45}}}
  rejoin(a){let b=null,bd=1e9;for(const n of this.g.near(a.p.x,a.p.z,-1,60)){const d=Math.hypot(n.x-a.p.x,n.z-a.p.z);if(d<bd){bd=d;b=n}}if(b){a.e=pick(b.e);a.s=0}}
  step(a,dt,ph){const[x,z,,,hit]=ph.push(a.p.x+Math.sin(a.yaw)*a.v*dt,a.p.z+Math.cos(a.yaw)*a.v*dt,.28,a.p.y+.1);a.stuck=hit?(a.stuck||0)+dt:0;if(a.stuck>1.5){a.side*=-1;a.stuck=0;a.s=Math.min(a.s+1.5,a.e.l)}a.p.x=x;a.p.z=z;const g=ph.ground(x,z,a.p.y,.6);a.p.y=lerp(a.p.y,g,1-Math.exp(-dt*14))}
}
const LIM={motorway:28,motorway_link:14,trunk:22,trunk_link:13,primary:14,secondary:13.5,tertiary:12.5,residential:8,unclassified:10,living_street:4,service:4.5};
export class Traffic{
  constructor(scene,w,q){this.scene=scene;this.w=w;this.max=q.cars||16;
    // Straßen, auf denen laut Gebäudedaten ein Haus steht, weder befahren noch in die Zielführung nehmen
    const haus=r=>!r.y&&!r.pass&&r.p.slice(1).some((b,i)=>{const a=r.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=1;d<l;d+=2){const x=a[0]+(b[0]-a[0])*d/l,z=a[1]+(b[1]-a[1])*d/l,h=w.phys.push(x,z,.8,w.phys.height(x,z)+.25,1.2,.35)[4];if(h?.b_)return true}});
    this.R=q.carR||230;this.g=new Graph(w.vec.roads.filter(r=>DRIVE.has(r.c)&&r.access!=='private'&&r.access!=='no'&&!r.service&&!(r.c==='service'&&r.p.some(p=>cleared(...p)))&&!haus(r)),true);this.a=[];this.parkMax=q.parked||26;this.free=[];this.kept=[];this.stalls();this.pp=[1e9,0]}
  spawn(P,first){const N=this.g.near(P.x,P.z,first?25:95,this.R*.95);if(!N.length)return;const n=pick(N),r0=n.e[0].r;if(/service|living/.test(r0.c)&&Math.random()<.8)return;if(this.a.some(o=>Math.hypot(o.v.p.x-n.x,o.v.p.z-n.z)<14))return;const x=Math.random(),mw=/motorway|trunk/.test(r0.c);let t=x<.33?'kompakt':x<.55?'limousine':x<.7?'suv':x<.77?'sport':x<.86?'transporter':x<.9?'bus':x<.94?'motorrad':'rad';if(mw&&(t==='rad'||t==='bus'))t='limousine';if(t==='bus'&&!/secondary|tertiary/.test(r0.c))t='kompakt';
    const e=pick(n.e),v=new Vehicle(t,n.x,n.z,Math.atan2(e.b.x-e.a.x,e.b.z-e.a.z),this.w.phys,pick(COLORS));const a={v,e,s:0,q:[e],w:0,f:.85+Math.random()*.3};this.fill(a);const p=this.point(a,0);v.p.set(p[0],0,p[1]);v.p.y=e.r.y?this.w.phys.ground(p[0],p[1],Math.max(...e.r.y)+.5,.5):this.w.phys.height(p[0],p[1]);v.vf=4;v.ai=a;
    if(v.o.two){if(!this.w.people?.types)return;const c=new Char(pick(this.w.people.types.filter(T=>!/Child|Police/.test(T.t))));v.seatPose(c,true);a.c=c}
    v.place();this.scene.add(v.obj);this.a.push(a)}
  fill(a){while(a.q.length<4){const n=this.g.next(a.q[a.q.length-1]);if(!n)break;a.q.push(n)}}
  point(a,s){let i=0;s+=a.s;while(i<a.q.length-1&&s>a.q[i].l){s-=a.q[i].l;i++}const e=a.q[i],k=Math.min(s/e.l,1),dx=(e.b.x-e.a.x)/e.l,dz=(e.b.z-e.a.z)/e.l,o=(e.one?0:a.v.t==='rad'?e.r.w/2-.6:Math.min(e.r.w/4,1.9))*(a.sw??1);return[e.a.x+dx*e.l*k-dz*o,e.a.z+dz*e.l*k+dx*o]}
  drop(a){const i=this.a.indexOf(a);if(i>=0)this.a.splice(i,1);if(a.c){a.c.dispose();a.v.driver=null}a.v.ai=null}
  update(dt,P,player,people,sigs,time,frame){const ph=this.w.phys;if(this.a.length<this.max)for(let i=0;i<(this.init?1:20);i++)this.spawn(P,!this.init);this.init=true;
    const all=this.a.map(a=>a.v).concat(this.kept);
    for(let i=this.a.length-1;i>=0;i--){const a=this.a[i],v=a.v,d=Math.hypot(v.p.x-P.x,v.p.z-P.z);if(d>this.R*1.15||a.w>14&&d>45||a.end){v.obj.removeFromParent();this.drop(a);continue}
      const e=a.q[0],[fx,fz]=v.dirv(),L=3.5+v.vf*.55,t=this.point(a,L),ty=Math.atan2(t[0]-v.p.x,t[1]-v.p.z),da=angDiff(ty,v.yaw);let lim=Math.min(LIM[e.r.c]||8,+e.r.maxspeed/3.6||99,v.o.max*.8)*a.f;const far=this.point(a,L+v.vf*1.4+3),fa=Math.abs(angDiff(Math.atan2(far[0]-v.p.x,far[1]-v.p.z),v.yaw));lim*=clamp(1.15-Math.max(Math.abs(da),fa)*1.05,.22,1);lim=Math.min(lim,v.o.pedal?5.5:99);
      // Abstand halten
      let gap=1e9;const see=(x,z,y,r)=>{const dx=x-v.p.x,dz=z-v.p.z,l=dx*fx+dz*fz,q=Math.abs(-dx*fz+dz*fx);if(l>0&&l<40&&Math.abs(y-v.p.y)<3&&q<v.o.W/2+r)gap=Math.min(gap,l-v.o.L/2)};
      for(const o of all)if(o!==v){if(o.ai&&Math.cos(o.yaw-v.yaw)<-.5)continue;see(o.p.x,o.p.z,o.p.y,o.o.W/2);const[ox,oz]=o.dirv();see(o.p.x-ox*o.o.L*.4,o.p.z-oz*o.o.L*.4,o.p.y,o.o.W/2)}
      if(player&&player!==v){see(player.p.x,player.p.z,player.p.y,1)}else if(!player&&!a.flee)see(P.x,P.z,P.y,.5);if(d<120)for(const n of people)see(n.p.x,n.p.z,n.p.y,.35);
      if(a.flee){a.sw=lerp(a.sw,gap<24?-1:1,dt*2);gap=Math.max(gap,8)} // shortcut: Flüchtender überholt auf der Gegenspur, ohne auf Gegenverkehr zu achten
      else for(let k=0;k<sigs.length;k++){const s=sigs[k];if(k%2===Math.floor(time/11)%2&&time%11<9)continue;const dx=s.x-v.p.x,dz=s.z-v.p.z;if(dx*dx+dz*dz<900){const l=dx*fx+dz*fz,q=Math.abs(-dx*fz+dz*fx);if(l>v.o.L/2+.5&&q<3.2)gap=Math.min(gap,l-v.o.L/2)}}
      lim=Math.min(lim,Math.max(0,(gap-2.2)*.95));const br=lim<v.vf;v.vf+=clamp(lim-v.vf,-9*dt,2.6*dt);a.w=v.vf<.3?a.w+dt:0;if(a.w>4&&a.w<4.1&&player&&gap<8)v.honk=1;if(a.w>10&&gap>1e8)a.end=d>60;
      const st=clamp(da*1.6,-.62,.62);v.st+=(st-v.st)*Math.min(1,dt*8);v.yaw+=v.vf*Math.tan(v.st)/((v.o.wf||1)+(v.o.wr||1))*dt;v.p.x+=fx*v.vf*dt;v.p.z+=fz*v.vf*dt;
      const dx=(e.b.x-e.a.x)/e.l,dz=(e.b.z-e.a.z)/e.l;a.s=Math.max(a.s,(v.p.x-e.a.x)*dx+(v.p.z-e.a.z)*dz);if(a.s>=e.l-.2){a.s=Math.max(0,a.s-e.l);a.q.shift();if(!a.q.length){a.end=1;continue}this.fill(a)}
      if(d<110||frame%3===0){const wb=v.o.wf||1,G=k=>ph.ground(v.p.x+fx*k,v.p.z+fz*k,v.p.y+.5,.9),f=G(wb),b=G(-(v.o.wr||1)),y=(f+b)/2;v.p.y=lerp(v.p.y,y,.5);v.pitch=lerp(v.pitch,Math.atan2(b-f,wb+(v.o.wr||1))+(br?.012:0),.25)}
      v.lean=v.o.two?-Math.atan(v.vf*v.vf*Math.tan(v.st)/((v.o.wf||1)*2)/9.8)*.9:0;v.spin+=v.vf/v.o.R*dt;v.phase+=v.vf*dt*1.35;v.anim();if(a.c&&d<90&&(d<35||frame%2===0))a.c.update(dt)}
  }
  // ---- Parkplätze: belegte Buchten rund um den Spieler
  stalls(){this.st=[];for(const p of this.w.vec.areas){if(p.k!=='parking'||!p.u)continue;const[ux,uz]=p.u,xs=p.p.map(q=>(q[0]-p.o[0])*ux+(q[1]-p.o[1])*uz),L=Math.max(...xs);for(const g of[1,-1])for(let r=0;r<12;r++)for(let i=0;i<L/2.5;i++){const o=r*11.5+2.5,q=i*2.5+1.25,x=p.o[0]+ux*q-uz*o*g,z=p.o[1]+uz*q+ux*o*g;if(!inside(p.p,x,z)||!inside(p.p,x-uz*1.6*g,z+ux*1.6*g)||cleared(x,z))continue;const h=hash(x*10|0,z*10|0);if(h<.45)this.st.push({x,z,r:Math.atan2(-uz*g,ux*g)+(h<.2?Math.PI:0),h:h/.45})}}
    // Fahrradständer und Motorroller
    for(const b of this.w.vec.pts.bikes||[])this.st.push({x:b[0],z:b[1],r:hash(b[0]*9|0)*6,h:.5,t:'rad'})}
  parked(P){if(Math.hypot(P.x-this.pp[0],P.z-this.pp[1])<12)return;this.pp=[P.x,P.z];const ph=this.w.phys;for(const s of this.st)if(s.v&&(s.v.taken||Math.hypot(s.x-P.x,s.z-P.z)>150)){if(!s.v.taken){s.v.obj.removeFromParent();ph.remove(s.v.obs);this.kept.splice(this.kept.indexOf(s.v),1)}else s.gone=1;s.v=null}
    const c=this.st.filter(s=>!s.gone).map(s=>[Math.hypot(s.x-P.x,s.z-P.z),s]).filter(a=>a[0]<130).sort((a,b)=>a[0]-b[0]).slice(0,this.parkMax);for(const[,s]of c)if(!s.v){const h=(s.h*97)%1,t=s.t||(h<.34?'kompakt':h<.58?'limousine':h<.74?'suv':h<.82?'sport':h<.9?'transporter':h<.95?'roller':'motorrad');this.put(t,s.x,s.z,s.r,s)}}
  put(t,x,z,r,s={},col){const v=new Vehicle(t,x,z,r,this.w.phys,col);v.p.y=this.w.phys.ground(x,z,s?.y??this.w.phys.height(x,z)+.3,.5);v.update(.016,{},this.w);v.p.x=x;v.p.z=z;v.yaw=r;v.vf=v.vs=0;v.place();this.block(v);this.scene.add(v.obj);this.kept.push(v);if(s)s.v=v;return v}
  block(v){v.obs=this.w.phys.addBox(v.p.x,v.p.z,v.o.W*.95,v.o.L*.97,v.yaw,v.p.y-.5,v.p.y+(v.o.H||1),{veh:v,cam:0})}
  unblock(v){if(v.obs){this.w.phys.remove(v.obs);v.obs=null}}
}
