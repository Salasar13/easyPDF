// Figuren: Rocketbox-Avatare, Motion-Capture-Clips und prozedurale Posen (IK) für Fahren, Schwimmen, Eislaufen ...
import {THREE,V3,mat,loadBin,loadTex,clamp,lerp,pick} from './core.js';
let D,ANIM;const cache=new Map();
export const PLAYER='Male_Adult_09',TYPES={
  zivil:['Female_Adult_01','Female_Adult_02','Female_Adult_05','Female_Adult_08','Female_Adult_14','Female_Adult_17','Male_Adult_02','Male_Adult_05','Male_Adult_06','Male_Adult_08','Male_Adult_16','Male_Child_01','Female_Child_01','Business_Male_04','Construction_Male_07'],
  sport:['Sports_Male_02','Sports_Male_04','Sports_Female_02'],bad:['Sports_Male_01'],polizei:['Police_Male_06'],koch:['Chef_Female_01']};
export async function loadChars(){const[b,a]=await Promise.all([fetch('data/chars/chars.json').then(r=>r.json()),loadBin('chars/anims.bin')]);D=b;ANIM=a;return D}
const nm=b=>b.replace(/ /g,'_');
export async function loadType(t){
  if(cache.has(t))return cache.get(t);const p=(async()=>{const m=D.avatars[t],[b,map]=await Promise.all([loadBin(`chars/${t}.bin`),loadTex(`chars/${t}.webp`,{flipY:false})]);let o=b.byteOffset;const cut=(T,n)=>{const a=new T(b.buffer.slice(o,o+n*T.BYTES_PER_ELEMENT));o+=n*T.BYTES_PER_ELEMENT;return a};
    const P=cut(Int16Array,m.v*3),U=cut(Uint16Array,m.v*2),I=cut(Uint16Array,m.i),N=cut(Int8Array,m.v*3),J=cut(Uint8Array,m.v*4),W=cut(Uint8Array,m.v*4),p=new Float32Array(P.length);for(let i=0;i<p.length;i++)p[i]=P[i]/16000;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2,true));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(J,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4,true));g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(V3(0,.9,0),1.6);
    const M=mat({map,alphaTest:.35,roughness:.78},{key:'char',noWeather:true,fMain:'if(uWet>.3)roughnessFactor*=.8;'});
    const hip=m.rest[0][14],ratio=hip/.9,clips={};
    for(const[k,c]of Object.entries(D.clips)){const n=c.n,B=D.bones.length,q=new Int16Array(ANIM.buffer,ANIM.byteOffset+c.o,B*n*4),ps=new Int16Array(ANIM.buffer,ANIM.byteOffset+c.o+B*n*8,n*3);
      if(!c.tr){const T=new Float32Array(n);for(let i=0;i<n;i++)T[i]=i/(n-1)*c.dur;c.T=T;c.tr=D.bones.map((bn,i)=>{const a=new Float32Array(n*4);for(let j=0;j<n*4;j++)a[j]=q[i*n*4+j]/32767;return new THREE.QuaternionKeyframeTrack(nm(bn)+'.quaternion',T,a)});c.ps=ps}
      const a=new Float32Array(n*3);for(let i=0;i<n*3;i++)a[i]=c.ps[i]/8000*ratio;clips[k]=new THREE.AnimationClip(k,c.dur,[...c.tr,new THREE.VectorKeyframeTrack('Bip01.position',c.T,a)]);clips[k].spd=c.speed*ratio}
    return{t,g,M,m,clips,ratio,f:/Female/.test(t),h:m.h}})();cache.set(t,p);return p}
const CL={idle:'idle_breathe_01',look:'idle_look_around_01',walk:'walk_neutral_01',stroll:'walk_stroll_01',run:'run_neutral_01',sprint:'!m_run_fast_01',sit:'sit_chair_idle_neutral_01',talk:'gestic_talk_neutral_01',excited:'!m_gestic_talk_excited_01',listen:'gestic_listen_accept_01',phone:'cell_phone_talk_01',text:'cell_phone_textmessage',wave:'wave_01',cheer:'cheer_01',clap:'!m_claphands_01',dance:'dancing_neutral',photo:'take_picture',work:'!m_work_mid',crouch:'!m_crouch_idle',drink:'!m_drink_drinking',stretch:'!m_idle_stretch_arms_01',shrug:'!m_gestic_shrug_01'};
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_a=V3(),_b=V3(),_c=V3(),_d=V3();
export class Char{
  constructor(T){
    this.T=T;this.obj=new THREE.Group();this.body=new THREE.Group();this.obj.add(this.body);this.B={};const bones=T.m.rest.map((r,i)=>{const b=new THREE.Bone();b.name=nm(D.bones[i]);const m=new THREE.Matrix4().fromArray(r,1);m.decompose(b.position,b.quaternion,b.scale);b.rp=b.position.clone();b.rq=b.quaternion.clone();return b});
    T.m.rest.forEach((r,i)=>r[0]>=0?bones[r[0]].add(bones[i]):this.body.add(bones[i]));D.bones.forEach((n,i)=>this.B[n.replace('Bip01 ','').replace(' ','')]=bones[i]);
    const m=this.mesh=new THREE.SkinnedMesh(T.g,T.M);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;this.body.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones),new THREE.Matrix4());this.body.add(m);
    this.mix=new THREE.AnimationMixer(this.body);this.cur=null;this.pose=null;this.acts={};this.kb=0;this.play('idle',0);this.mix.update(Math.random()*2)}
  clip(n){const c=CL[n]||n;return this.T.clips[c[0]==='!'?c.slice(1):(this.T.f?'f_':'m_')+c]}
  speedOf(n){return this.clip(n).spd||1}
  play(n,fade=.22,o={}){if(this.name===n){if(o.speed!==undefined)this.cur.timeScale=o.speed;return this.cur}
    const c=this.clip(n),a=this.acts[n]||(this.acts[n]=this.mix.clipAction(c));a.reset();a.enabled=true;a.setLoop(o.once?THREE.LoopOnce:THREE.LoopRepeat);a.clampWhenFinished=!!o.once;a.timeScale=o.speed??1;a.setEffectiveWeight(1);
    if(this.cur&&(n==='walk'||n==='run'||n==='sprint'||n==='stroll')&&/walk|run|sprint|stroll/.test(this.name))a.time=this.cur.time/this.cur.getClip().duration*c.duration; // Schritt synchron halten
    else if(!o.once)a.time=o.at??Math.random()*c.duration*(c.duration>3?1:0);
    a.play();if(this.cur){if(fade)this.cur.crossFadeTo(a,fade,false);else this.cur.stop()}this.cur=a;this.name=n;return a}
  // Fortbewegung nach Geschwindigkeit
  move(v,strollOk){if(v<.12)return this.play('idle');const n=strollOk&&v<1?'stroll':v<2.1?'walk':v<4.6||this.T.f&&v<4.8?'run':'sprint';return this.play(n,.2,{speed:clamp(v/this.speedOf(n),.5,1.9)})}
  update(dt){this.mix.update(dt);if(this.pose){this.obj.updateMatrixWorld(true);this.pose(this,dt)}}
  // ---- Hilfen für prozedurale Posen (Weltkoordinaten)
  setWQ(b,q){b.parent.getWorldQuaternion(_q2).invert();b.quaternion.copy(_q2.multiply(q));b.updateMatrixWorld(true)}
  aim(b,ch,dir){b.getWorldPosition(_a);ch.getWorldPosition(_b).sub(_a).normalize();_q.setFromUnitVectors(_b,dir);const w=b.getWorldQuaternion(new THREE.Quaternion());this.setWQ(b,_q.clone().multiply(w))}
  ik(u,l,e,target,pole){const U_=this.B[u],L=this.B[l],E=this.B[e],p=U_.getWorldPosition(V3()),a=L.getWorldPosition(V3()).distanceTo(p),b=E.getWorldPosition(V3()).distanceTo(L.getWorldPosition(V3()));const d=_c.copy(target).sub(p);let len=clamp(d.length(),.08,(a+b)*.999);const dir=d.clone().normalize(),ca=clamp((a*a+len*len-b*b)/(2*a*len),-1,1),sa=Math.sqrt(1-ca*ca);const pl=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize();const el=dir.clone().multiplyScalar(ca*a).addScaledVector(pl,sa*a).add(p);this.aim(U_,L,el.clone().sub(p).normalize());const tp=p.clone().addScaledVector(dir,len);this.aim(L,E,tp.sub(L.getWorldPosition(V3())).normalize())}
  loc(x,y,z){return this.body.localToWorld(V3(x,y,z))}
  dir(x,y,z){return V3(x,y,z).transformDirection(this.body.matrixWorld)}
  rot(b,ax,an){_q.setFromAxisAngle(ax,an);const w=this.B[b].getWorldQuaternion(new THREE.Quaternion());this.setWQ(this.B[b],_q.clone().multiply(w))}
  dispose(){this.obj.removeFromParent();this.mix.stopAllAction();this.mesh.skeleton.dispose()}
}
const S=Math.sin,C=Math.cos;
export const POSE={
  drive:(w=.36,h=.78,z=.42)=>c=>{const st=c.steer||0;for(const[s,k]of[['L',1],['R',-1]]){const a=st*1.2;c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*w*.5*C(a),h+k*w*.45*S(a),z),c.dir(k*.6,-1,-.2));c.ik(s+'Thigh',s+'Calf',s+'Foot',c.loc(k*.13,.12,z+.28),c.dir(k*.15,1,.4))}},
  bike:g=>c=>{const p=c.phase||0;c.B.Bip01.position.set(0,g.seat+.04,g.sz||-.12);c.obj.updateMatrixWorld(true);c.rot('Spine',c.dir(1,0,0),g.lean);c.rot('Neck',c.dir(1,0,0),-g.lean*.75);const st=c.steer||0;
    for(const[s,k]of[['L',1],['R',-1]]){const a=p+(k>0?0:Math.PI);c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*g.bar,g.by,g.bz-k*st*.12),c.dir(k*.9,-.6,-.4));const f=g.peg?c.loc(k*.17,g.peg[0],g.peg[1]):c.loc(k*.12,g.cy+S(a)*.17+.07,g.cz+C(a)*.17-.03);c.ik(s+'Thigh',s+'Calf',s+'Foot',f,c.dir(k*.18,.3,1));c.aim(c.B[s+'Foot'],c.B[s+'Toe0'],c.dir(0,-.35+S(a)*.15,1).normalize())}},
  swim:(c)=>{const p=c.phase||0,v=clamp(c.sv||0,0,1),r=c.body;r.rotation.x=lerp(.25,1.45,v);r.position.set(0,lerp(-1.42,-.12,v),lerp(0,-.8,v));r.rotation.z=S(p)*.22*v;c.obj.updateMatrixWorld(true);
    for(const[s,k]of[['L',1],['R',-1]]){const a=p+(k>0?0:Math.PI);if(v>.4)c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*(.24+.1*Math.max(0,C(a))),1.38+S(a)*.62,C(a)*-.42),c.dir(k*.8,0,-.8));else c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*(.5+.16*S(p*1.4)),1.22,.32+.14*C(p*1.4)),c.dir(k,-.6,-.2));const q=p*(v>.4?2.6:1.3)+(k>0?0:Math.PI);c.ik(s+'Thigh',s+'Calf',s+'Foot',c.loc(k*.12,.07+(v>.4?0:.16),S(q)*(v>.4?.17:.26)),c.dir(0,0,1))}
    c.rot('Neck',c.dir(1,0,0),-.65*v)},
  air:c=>{const t=(c.at=(c.at||0)+.016),u=c.vy>1?1:0;for(const[s,k]of[['L',1],['R',-1]]){c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*.52,1.12+.2*u+S(t*9+k)*.05*(1-u),.16),c.dir(k*.4,-1,-.5));c.ik(s+'Thigh',s+'Calf',s+'Foot',k>0?c.loc(.12,.32,.2):c.loc(-.13,.14,-.22),c.dir(0,0,1))}},
  dive:c=>{const m=c.trick||'kopf';if(m==='salto'){for(const[s,k]of[['L',1],['R',-1]]){c.ik(s+'Thigh',s+'Calf',s+'Foot',c.loc(k*.1,.78,.28),c.dir(0,.5,1));c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*.14,.86,.36),c.dir(k,-.2,0))}c.rot('Spine1',c.dir(1,0,0),.6)}
    else if(m==='bombe'){for(const[s,k]of[['L',1],['R',-1]]){c.ik(s+'Thigh',s+'Calf',s+'Foot',c.loc(k*.12,.7,.36),c.dir(0,.6,1));c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*.16,.88,.44),c.dir(k,-.2,0))}}
    else for(const[s,k]of[['L',1],['R',-1]]){c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*.05,2.2,.08),c.dir(k,0,-.3));c.ik(s+'Thigh',s+'Calf',s+'Foot',c.loc(k*.04,-.02,-.03),c.dir(0,0,1))}},
  skate:c=>{const p=c.phase||0,v=clamp(c.sv||0,0,1);c.body.position.y=.05;c.rot('Spine',c.dir(1,0,0),.12+.3*v);c.rot('Neck',c.dir(1,0,0),-.2*v);for(const[s,k]of[['L',1],['R',-1]]){const a=S(p)*k,o=Math.max(0,a)*v;c.ik(s+'Thigh',s+'Calf',s+'Foot',c.loc(k*(.11+.34*o),.10+.10*Math.max(0,a-.5)*v,-.42*o+.08*v*(1-o)),c.dir(k*.2,0,1));c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*(.38+.08*v),.98+.16*Math.abs(a)*v,-.28*a*v+.08),c.dir(k*.5,-1,-.6))}c.body.rotation.z=S(p)*.09*v},
  climb:c=>{const p=c.phase||0;for(const[s,k]of[['L',1],['R',-1]]){const a=S(p+(k>0?0:Math.PI));c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*.2,1.55+a*.2,.38),c.dir(k,-1,-.4));c.ik(s+'Thigh',s+'Calf',s+'Foot',c.loc(k*.13,.28-a*.2,.3),c.dir(k*.3,.2,1))}},
  slide:c=>{c.rot('Spine',c.dir(1,0,0),-.35);for(const[s,k]of[['L',1],['R',-1]]){c.ik(s+'Thigh',s+'Calf',s+'Foot',c.loc(k*.12,.42,1.1),c.dir(0,1,.3));c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*.42,.95+.08*S((c.at=(c.at||0)+.05)*3),.35),c.dir(k,-1,-.5))}},
  chute:c=>{for(const[s,k]of[['L',1],['R',-1]]){c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*.3,1.95-(c.pull||0)*k*.12,.05),c.dir(k,-.4,0));c.ik(s+'Thigh',s+'Calf',s+'Foot',c.loc(k*.13,.12,.18+.05*S((c.at=(c.at||0)+.01)*3)),c.dir(0,0,1))}},
  lie:c=>{c.body.rotation.x=-1.48;c.body.position.set(0,.14,.9);c.obj.updateMatrixWorld(true);for(const[s,k]of[['L',1],['R',-1]])c.ik(s+'UpperArm',s+'Forearm',s+'Hand',c.loc(k*.2,1.62,-.02),c.dir(k,0,.1))},
};
// Zusatzbewegung über laufenden Clips: Schuss, Sturz
export function kick(c){let t=0;const old=c.pose;c.pose=(q,dt)=>{old&&old(q,dt);t+=dt;const k=t/.42;if(k>=1){c.pose=old;return}const z=k<.35?lerp(0,-.45,k/.35):lerp(-.45,.65,(k-.35)/.65),y=k<.35?.25*k/.35:.12+.3*Math.max(0,z);c.ik('RThigh','RCalf','RFoot',c.loc(-.1,y+.08,z),c.dir(0,0,1));c.rot('Spine1',c.dir(0,1,0),z*.35)}}
export function resetBody(c){c.body.position.set(0,0,0);c.body.rotation.set(0,0,0)}
