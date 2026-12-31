// Klang ohne Dateien: alles per WebAudio erzeugt
import {clamp} from './core.js';
export class Audio{
  constructor(){this.on=true;this.vol=.8}
  start(){if(this.x){this.x.resume?.();return}try{const X=this.x=new(window.AudioContext||window.webkitAudioContext)();this.m=X.createGain();this.m.gain.value=this.on?this.vol:0;const c=X.createDynamicsCompressor();this.m.connect(c);c.connect(X.destination);const n=X.sampleRate*2,b=this.nb=X.createBuffer(1,n,X.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
    const loop=(type,f,q=.7)=>{const s=X.createBufferSource();s.buffer=b;s.loop=true;const l=X.createBiquadFilter();l.type=type;l.frequency.value=f;l.Q.value=q;const g=X.createGain();g.gain.value=0;s.connect(l);l.connect(g);g.connect(this.m);s.start();return{g:g.gain,f:l.frequency,n:g}};this.wind=loop('lowpass',380);this.rain=loop('highpass',2600);this.river=loop('bandpass',620,.4);this.sk=loop('bandpass',1500,3);this.road=loop('lowpass',240);this.wetr=loop('highpass',1800,.4);this.mur=loop('bandpass',480,1.1);this.mur2=loop('bandpass',950,1.6);
    this.pass=loop('bandpass',420,.35);if(X.createStereoPanner){const p=this.pan=X.createStereoPanner();this.pass.n.disconnect();this.pass.n.connect(p);p.connect(this.m)}
    const e=this.eng={g:X.createGain(),l:X.createBiquadFilter(),o:[]};e.g.gain.value=0;e.l.type='lowpass';e.l.frequency.value=500;for(const[t,r,g]of[['sawtooth',1,.5],['square',.5,.35],['sawtooth',2.01,.18]]){const o=X.createOscillator(),q=X.createGain();o.type=t;q.gain.value=g;o.connect(q);q.connect(e.l);o.start();e.o.push([o,r])}e.l.connect(e.g);e.g.connect(this.m);
    const s=this.sir={o:X.createOscillator(),g:X.createGain()};s.o.type='square';s.g.gain.value=0;s.o.connect(s.g);s.g.connect(this.m);s.o.start()}catch(e){this.x=null}}
  set(v){this.vol=v;if(this.x)this.m.gain.setTargetAtTime(this.on?v:0,this.x.currentTime,.05)}
  mute(){this.on=!this.on;this.set(this.vol)}
  noise(t,f,g,type='bandpass',q=1,f2){const X=this.x;if(!X)return;const s=X.createBufferSource();s.buffer=this.nb;const l=X.createBiquadFilter(),a=X.createGain(),n=X.currentTime;l.type=type;l.frequency.setValueAtTime(f,n);if(f2)l.frequency.exponentialRampToValueAtTime(f2,n+t);l.Q.value=q;a.gain.setValueAtTime(g,n);a.gain.exponentialRampToValueAtTime(.0008,n+t);s.connect(l);l.connect(a);a.connect(this.m);s.start(n,Math.random());s.stop(n+t)}
  tone(f,t,g,type='sine',f2,d=0){const X=this.x;if(!X)return;const o=X.createOscillator(),a=X.createGain(),n=X.currentTime+d;o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+t);a.gain.setValueAtTime(0,n);a.gain.linearRampToValueAtTime(g,n+.012);a.gain.exponentialRampToValueAtTime(.0006,n+t);o.connect(a);a.connect(this.m);o.start(n);o.stop(n+t+.02)}
  step(c,v){const s=.035+v*.012;c===0||c===7?this.noise(.13,900,s*1.4,'bandpass',.6):c===3||c===6?this.noise(.12,2400,s*1.6,'bandpass',.8):(this.noise(.05,1900,s,'bandpass',1.2),this.noise(.07,190,s*2.4,'lowpass'))}
  thud(k,p){if(p&&this.ear)k*=clamp(1-Math.hypot(p.x-this.ear.x,p.z-this.ear.z)/70,0,1);this.noise(.16,260,k*.8,'lowpass');this.tone(120,.14,k*.4,'sine',55)}
  crash(k){this.noise(.5,1400,k*.7,'bandpass',.5,300);this.noise(.25,220,k,'lowpass');for(let i=0;i<4;i++)this.tone(900+Math.random()*2400,.25,k*.05,'triangle')}
  splash(k){this.noise(.35+k*.5,1300,k*.6,'bandpass',.5,420);this.noise(.2,300,k*.5,'lowpass')}
  beep(f){this.tone(f,.35,.18,'square')} door(){this.noise(.1,420,.4,'lowpass');this.tone(140,.1,.2,'sine',70)} coin(){this.tone(988,.09,.12,'square');this.tone(1319,.28,.12,'square',null,.09)}
  whistle(){for(const d of[0,.22])this.tone(2650,d?.5:.16,.12,'square',2700,d)} whoosh(){this.noise(.9,300,.5,'bandpass',.6,1400)} skate(){this.noise(.22,3200,.07,'bandpass',2,1900)}
  crowd(){for(let i=0;i<7;i++)this.noise(1.6+Math.random(),500+Math.random()*900,.09,'bandpass',2.5,700)}
  horn(b){for(const f of b?[185,233]:[392,494])this.tone(f,.5,.16,'sawtooth')}
  bell(n,k=1){for(let i=0;i<n;i++)for(const[r,g,t]of[[1,.2,4],[2.01,.12,2.6],[2.4,.09,2],[3.02,.05,1.3],[.5,.12,4.5]])this.tone(196*r,t,g*k,'sine',null,i*1.7)}
  thunder(d){setTimeout(()=>{this.noise(3.2,190,1,'lowpass',.6,45);this.noise(1.1,700,.35,'lowpass',.6,90)},d*1000)}
  organ(){const s=[[262,330,392],[294,349,440],[247,294,392],[262,330,392,523],[349,440,523],[294,392,494],[262,330,392,523]];s.forEach((c,i)=>c.forEach(f=>{for(const h of[1,2,.5])this.tone(f*h,2.1,.05/h**.5,'triangle',null,i*1.55)}))}
  bird(){const f=2400+Math.random()*1900,n=2+Math.random()*5|0;for(let i=0;i<n;i++)this.tone(f*(1+Math.random()*.18),.09,.025,'sine',f*(1.1+Math.random()*.25),i*.13)}
  wiper(){this.noise(.3,700,.05,'bandpass',.8,350)} flap(){for(let i=0;i<9;i++)setTimeout(()=>this.noise(.05,1100,.09,'bandpass',.9),i*55+Math.random()*30)}
  skid(k){this.skv=Math.max(this.skv||0,k)}
  update(dt,s){const X=this.x;if(!X||X.state!=='running')return;this.ear=s.p;const n=X.currentTime,T=(p,v,t=.12)=>p.setTargetAtTime(v,n,t),I=s.room?.12:1;T(this.wind.g,(.012+s.wind*.035+clamp(s.h/90,0,.09)+(s.fall||0))*I);T(this.rain.g,s.rain*.075*(s.room?.25:1));T(this.river.g,s.river*.075*I);this.skv=(this.skv||0)*Math.exp(-dt*7);T(this.sk.g,this.skv*.16,.04);
    const v=s.veh;if(v){const f=v.t==='bus'||v.t==='feuerwehr'?34:v.t==='motorrad'?66:v.t==='roller'||v.t==='kart'?86:v.t==='sport'?56:v.o.plane?52:46;T(this.eng.g.gain,v.o.pedal||v.t==='kanu'?0:.035+v.rpm*.07,.06);for(const[o,r]of this.eng.o)T(o.frequency,(f+v.rpm*f*2.9)*r,.05);T(this.eng.l.frequency,260+v.rpm*1500,.06);T(this.road.g,clamp(v.speed/45,0,1)*.2)}else{T(this.eng.g.gain,0,.1);T(this.road.g,0)}
    const A=s.amb||{g:0,pan:0,n:0},wob=.7+.3*Math.sin(n*1.7)*Math.sin(n*2.9+1);T(this.pass.g,Math.min(A.g,1)*.34*I,.09);T(this.pass.f,300+A.g*420,.1);if(this.pan)T(this.pan.pan,A.pan,.1);T(this.wetr.g,(clamp((v?.speed||0)/30,0,1)+Math.min(A.g,1)*.5)*s.wet*.07*I,.1);T(this.mur.g,Math.min(A.n/14,1)*.05*wob*I,.25);T(this.mur2.g,Math.min(A.n/14,1)*.022*(1.4-wob)*I,.2);
    T(this.sir.g.gain,s.siren*.045,.05);this.sir.o.frequency.setValueAtTime(Math.floor(n/.75)%2?435:580,n);
    if(!s.room&&s.night<.35&&s.rain<.2&&Math.random()<dt*.35)this.bird();const h=Math.floor(s.t);if(this.lh!==undefined&&h!==this.lh&&!s.jump&&s.bell>0)this.bell(((h+11)%12)+1,s.bell);this.lh=h}
}
