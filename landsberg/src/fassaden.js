// Fassadenschmuck je Hausnummer, von Fotos auf Wikimedia Commons abgelesen: Stuck/Läden/Giebel/Rahmenfarbe/Gauben/Erker.
// Stuck: f Fensterrahmen, b Gesimsbänder, h Verdachungen, o Brüstungsfelder, p Ecklisenen, q Quaderputz im Erdgeschoss, a Stichbogenfenster, g Rundbögen im Erdgeschoss. Giebel: t Treppen, s geschweift.
// Gauben: Anzahl, dahinter w Schleppgaube, z Zwerchhaus. Erker: Obergeschosse, dann Lage l/m/r von außen gesehen, + in Rahmenfarbe.
import {THREE,box,ball,part} from './core.js';
import {inside} from './physics.js';
const LADEN={g:'#2f5a45',d:'#22423a',b:'#5a3b28',r:'#7d2b2b',y:'#8c969c',k:'#2c2a28',t:'#2a6570',w:'#dfe2de',o:'#86612f',m:'#4c2523'};
const RAHMEN={W:'#ece8dc',R:'#a5503a',O:'#c8965a',G:'#8d9599',B:'#8a6a50',Y:'#cda64c',P:'#cc8a7c'};
const F={
'Adolph-Kolping-Straße':{'130 a':'f','133':'f'},
'Alte Bergstraße':{'394':'','395':'f','396':'f','397':'f','398':'fbg','400':'f////2','402':'b','403':'fb//s','404':'f','405':'f','406':'f','407':'fg///R','408':'','409':'','410':'f///R','412':'fbg////3','413':'','415':'','416':'','417':'f','418':'////2','419':'////1w','420, 420a':'f','431':'f////3','434':'f/y','436':'f','442':'f','450 a':'f///O/2','451':'/r','453':'fbpq','488':'fp','489':'f','490':'f///R','491':'/k','492':'f////3','493':'','494':'f//s','495':'fg'},
'Am Englischen Garten':{'2':'b/g'},
'Am Seelberg':{'87':''},
'Augsburger Straße':{'1':'fbp/y/s','8':'f'},
'Brudergasse':{'215':'fb////3'},
'Hauptplatz':{'1':'f////4/2r','4, 5, 6':'fo////6','7':'f//t','8':'fbqg','9':'fp//t','11':'fb','12':'f','147':'fog','148':'fog////3z','149':'f////2','150':'f////2','151':'fo//s','153':'fhbo////3','155':'fo////4','174':'fhb////3','175':'fa///R/2','176':'f','177':'fbpg//s','178':'f','180':'f','181':'fbg/////1r','182':'fba//s','183':'b'},
'Herzog-Ernst-Straße':{'179 a':'f///R','179 b':'fg////3'},
'Hintere Mühlgasse':{'205':'f////2','206':'////3'},
'Hintere Salzgasse':{'140 c':'f','141':'f'},
'Hinterer Anger':{'298':'f','299':'fba///G/3','300':'','301':'fho////2','302':'f////1w','304':'f','305':'fa','306':'f////1','307':'b////2','308':'f','309':'f','310':'f','311':'f','312':'','313':'f','315a':'f','316':'/g///2','317':'f','318':'/b///1','319':'','320':'f/w','321':'f','323':'f','324':'////1w','325':'f////1w','326':'f////2','327':'f///B','328':'fog/t///1z','329':'f/////1m','330':'f////2','331':'fg////1w','332':'fhb////2','333':'f////1','337':'fhg////3','338':'fhbpqa////4/12lr','339':'f////1','340':'f','341':'f///O','342':'f','343':'fb/d','344':'f','345a':'f','345b':'f','345c':'f','346':'f','347':'fg////4'},
'Hofgraben':{'456':'/y','458':'/g///1','459':'/y','462':'/b','464':'////1','465':'f/r','468':'f/o','469':'f/m///1','474':'f//t//2','476':'f','479':'f','480':'f///R/1','484':'f','485':'f','486':'/g','496':'','496 a':'f'},
'Hubert-von-Herkomer-Straße':{'110':'fbog////3','113':'fb////1','114':'fhpo/////1l','115':'f//s','116':'f//s','117':'f/////1m','118':'fo/////1l+','13':'f//s///12m','14':'f//s','16':'f','21':'fhbo////2','22':'f////2','23':'f////1','24':'f////3','74':'fbp','78':'f','80':'','81':'','82':'','83':'f','84':'','88':'f///G','89':'f'},
'Jesuitengasse':{'440':'f/r','441':'f'},
'Katharinenstraße':{'13':'/g','45':'fhbq////2','49':'/g///2','59':'f','6':'fbg','60':'f/k///1'},
'Klösterl':{'57':'/r','63':'','64 a':'/k///3','64 c':'fpg','65 b':'f','66':'f////1','67':'f////1'},
'Ludwigstraße':{'156':'fh///G','157':'f////3','158':'f','159':'f','160':'fbp/////12m','161':'fbo//t/Y','162':'fg/////1r','164':'f','165':'f','166':'f///R'},
'Malteserstraße':{'443a':'fbg////1z','445':'f/g///2','445 1/2':'f/m'},
'Münchener Straße':{'30':'/k///1'},
'Pössinger Straße':{'2':'f'},
'Roßmarkt':{'192':'f','198':'f//s'},
'Schlossergasse':{'376':'f////3','378':'f/g','383 a':'f/m','383 b':'fa////3','384':'','386':'fa////3','387':'fbpo////2z','388':'fg////4','389':'fa///P/4/1r'},
'Schwaighofstraße':{'20':'/g'},
'Vorderer Anger':{'185':'fhb//s//3','207':'fbp//s','210':'f','212':'fog','213':'f/////1r','214 a':'f','219':'f'}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),BIT={f:1,b:2,h:4,o:8,p:16,q:32,a:64,g:128};
export const SCHMUCK={'Bäckertor':{giebel:'t'}};
for(const s in F)for(const n in F[s]){const[a,l,g,r,ga,er]=F[s][n].split('/');SCHMUCK[s+' '+n]={bits:[...a].reduce((q,c)=>q|BIT[c],0),laden:l?rgb(LADEN[l]):null,giebel:g||'',rahmen:rgb(RAHMEN[r||'W']),gauben:ga||'',erker:er||'',erkerW:/\+/.test(er||'')}}
// Giebelscheibe über der LoD2-Dachkante der Straßenseite; hat LoD2 dort keinen Giebel, entsteht ein fensterloser Blendgiebel (Rückgabe: diese Häuser)
export function giebel(bld,O){const ohne=[];
  for(const b of bld.b){const d=SCHMUCK[b.a]?.giebel?SCHMUCK[b.a]:SCHMUCK[b.n];if(!d?.giebel)continue;const s=Math.sign(b.ar),E=[];
    b.p.forEach((q,i)=>{const e=b.p[(i+1)%b.p.length],l=Math.hypot(e[0]-q[0],e[1]-q[1]);if(l<.05)return;const u=[(e[0]-q[0])/l,(e[1]-q[1])/l],v=E[E.length-1];if(v&&v.u[0]*u[0]+v.u[1]*u[1]>.995){v.e=e;v.l=Math.hypot(e[0]-v.q[0],e[1]-v.q[1])}else E.push({q,e,l,u})});
    let best=null,blend=null;for(const k of E){if(k.l<3.5)continue;const u=[(k.e[0]-k.q[0])/k.l,(k.e[1]-k.q[1])/k.l],nx=u[1]*s,nz=-u[0]*s,n=48,H=[];for(let i=0;i<=n;i++){const t=Math.min(Math.max(i/n,.01),.99)*k.l;H.push(bld.roofAt(b,k.q[0]+u[0]*t-nx*.12,k.q[1]+u[1]*t-nz*.12))}
      const m=H.indexOf(Math.max(...H)),tr=Math.max(H[0],H[n]);const X=(k.q[0]+k.e[0])/2,Z=(k.q[1]+k.e[1])/2;if(bld.near(X+nx*2,Z+nz*2,30).some(o=>o!==b&&inside(o.p,X+nx*2,Z+nz*2)))continue;const w=bld.roadDist(X+nx*1.4,Z+nz*1.4),o={...k,u,nx,nz,H,Hb:H,n,m,w};if(H[m]-tr<1.8||m<n*.25||m>n*.75){o.w+=k.l*.3;if(!blend||o.w<blend.w)blend=o}else if(!best||w<best.w)best=o}
    if(blend&&(!best||best.w>blend.w+5)){const Y=(blend.H[2]+blend.H[blend.n-2])/2,D=Math.min(Math.max(b.t-Y,blend.l*.35),blend.l*.8);{best=blend;best.m=best.n/2;best.H=best.H.map((_,i)=>Y+D*(1-Math.abs(2*i/best.n-1)));ohne.push(b.a||b.n)}}
    if(!best){ohne.push('nicht gebaut: '+(b.a||b.n));continue}
    const{q,l,u,nx,nz,H,Hb,n,m}=best,top=[],kap=[],seite=(von,bis)=>{const a=H[von],h=H[bis]-a,st=d.giebel==='t'?Math.max(4,Math.round(h/1.05)):0;
      if(st)for(let i=0;i<st;i++){const x0=(von+(bis-von)*i/st)/n*l,x1=(von+(bis-von)*(i+1)/st)/n*l,y=a+h*(i+1)/st+.3;top.push([x0,y],[x1,y]);kap.push([(x0+x1)/2,y,Math.abs(x1-x0)])}
      else for(let i=0;i<=20;i++){const f=i/20,k2=f>=.5?1:0,r=Math.min(1,f*2-k2);top.push([(von+(bis-von)*f)/n*l,a+h*(k2*.56+(k2?.44:.56)*Math.sqrt(1-(1-r)*(1-r)))+.22])}
      return top.splice(0)};
    const li=seite(0,m),re=seite(n,m).reverse(),sh=new THREE.Shape();sh.moveTo(0,Hb[0]-.15);for(const[x,y]of[...li,...re])sh.lineTo(x,Math.max(y,Hb[Math.round(x/l*n)]+.12));for(let i=n;i>0;i--)sh.lineTo(i/n*l,Hb[i]-.15);sh.closePath();
    const M=new THREE.Matrix4().makeBasis(new THREE.Vector3(u[0],0,u[1]),new THREE.Vector3(0,1,0),new THREE.Vector3(nx,0,nz).multiplyScalar(1)).setPosition(q[0]-nx*.33,0,q[1]-nz*.33),g=new THREE.ExtrudeGeometry(sh,{depth:.35,bevelEnabled:false});g.applyMatrix4(M);
    if(M.determinant()<0){const p=g.attributes.position,N=g.attributes.normal;for(let i=0;i<p.count;i+=3)for(const A of[p,N]){const x=A.getX(i+1),y=A.getY(i+1),z=A.getZ(i+1);A.setXYZ(i+1,A.getX(i+2),A.getY(i+2),A.getZ(i+2));A.setXYZ(i+2,x,y,z)}}
    const c='#'+b.w.map(v=>Math.round(v*.97).toString(16).padStart(2,'0')).join(''),R='#'+(d.rahmen||rgb('#a08672')).map(v=>v.toString(16).padStart(2,'0')).join(''),ry=Math.atan2(nx,nz),W=x=>[q[0]+u[0]*x-nx*.12,q[1]+u[1]*x-nz*.12];O.push(part(g,c,.92));
    for(const[x,y,w]of kap){const p=W(x);O.push(box(w+.1,.09,.5,p[0],y+.045,p[1],R,.85,0,0,ry))}
    if(d.giebel==='s'){for(const L of[li,re])for(let i=0;i<20;i++){const[A,B]=[L[i],L[i+1]],p=W((A[0]+B[0])/2),w=Math.hypot(B[0]-A[0],B[1]-A[1]);O.push(part(new THREE.BoxGeometry(w+.05,.1,.5).rotateZ(Math.atan2(B[1]-A[1],(B[0]-A[0])*-s)).rotateY(ry).translate(p[0],(A[1]+B[1])/2+.03,p[1]),R,.85))}}
    const p=W(m/n*l),y=H[m]+.3;O.push(box(.34,.5,.34,p[0],y+.25,p[1],R,.85,0,0,ry),ball(.2,p[0],y+.65,p[1],R,.7))}
  return ohne}
// Erker auf den Fensterachsen des Shaders, Gauben auf der straßenseitigen Dachfläche; Rückgabe: Häuser, an denen nichts passte
const hex=(v,k=1)=>'#'+v.map(q=>Math.min(255,Math.round(q*k)).toString(16).padStart(2,'0')).join(''),h11=p=>{const f=x=>x-Math.floor(x);p=f(p*.1031);p*=p+33.33;p*=p+p;return f(p)};
export function anbau(bld,O,N){const ohne=[],weg=[];
  for(const b of bld.b){const d=SCHMUCK[b.a];if(!d?.gauben&&!d?.erker)continue;const alle=[...(bld.wand.get(b.i)||new Map()).values()].filter(w=>w.h>2.4),W=alle.filter(w=>w.w>3.4),str=b.a.replace(/ \d.*/,''),kw=hex(b.w,.97),kt=hex(d.rahmen),kd=hex(b.r,.8);
    for(const w of W){const X=w.o[0]+w.d[0]*w.w/2,Z=w.o[2]+w.d[1]*w.w/2;w.zu=bld.near(X,Z,30).some(o=>o!==b&&inside(o.p,X+w.n[0]*2,Z+w.n[1]*2));w.s=bld.roadDist(X+w.n[0]*1.4,Z+w.n[1]*1.4,str)-Math.min(w.w,12)*.25;const r=a=>bld.roofAt(b,X-w.n[0]*a,Z-w.n[1]*a);w.st=(r(2)-r(.5))/1.5;w.y=r(.5)-w.st*.5}
    // in Wandstücke geteilte Traufseiten für die Gauben zusammenfassen
    const ganz=w=>{let a=0,e=w.w;for(const v of alle){const X=v.o[0]-w.o[0],Z=v.o[2]-w.o[2];if(v.n[0]*w.n[0]+v.n[1]*w.n[1]<.985||Math.abs(X*w.n[0]+Z*w.n[1])>1.8)continue;const p=X*w.d[0]+Z*w.d[1],q=p+(v.d[0]*w.d[0]+v.d[1]*w.d[1])*v.w;a=Math.min(a,p,q);e=Math.max(e,p,q)}return{...w,o:[w.o[0]+w.d[0]*a,w.o[1],w.o[2]+w.d[1]*a],w:e-a}};
    const frei=W.filter(w=>!w.zu).sort((p,q)=>p.s-q.s);
    // lokaler Rahmen: x entlang der Wand, z nach außen
    const an=w=>{const ry=Math.atan2(w.n[0],w.n[1]),P=(x,z)=>[w.o[0]+w.d[0]*x+w.n[0]*z,w.o[2]+w.d[1]*x+w.n[1]*z],K=(L,sx,sy,sz,x,y,z,c,r=.85,m=0,e=0)=>{const p=P(x,z);L.push(box(sx,sy,sz,p[0],y,p[1],c,r,m,e,ry))},G=(g,x,y,z,c,r=.8,m=0)=>{const p=P(x,z);O.push(part(g.rotateY(ry).translate(p[0],y,p[1]),c,r,m))};
      return{P,K,G,fenster(x,y,z,fw,fh,licht){K(O,fw+.2,fh+.2,.06,x,y,z,kt);K(licht?N:O,fw,fh,.05,x,y,z+.025,'#20242a',.12,0,licht?7:0);K(O,.05,fh,.05,x,y,z+.04,'#e4e2da');K(O,fw,.04,.05,x,y+fh*.17,z+.04,'#e4e2da')}}};
    if(d.erker){const[,fl,pos]=d.erker.match(/(\d+)([lmr]+)/),w=frei[0];if(!w){ohne.push(b.a+' Erker');continue}
      const n=Math.max(Math.floor((w.h+.35)/3.05),1),fh=w.h/n,sd=b.i*37%251,nc=Math.floor((w.w-.5)/(2.15+.5*h11(sd+1))),cw=(w.w-.4)/nc,A=an(w),f0=+fl[0],f1=Math.min(+fl[fl.length-1],n-1);if(nc<1||f0>f1){ohne.push(b.a+' Erker');continue}
      const links=w.d[0]*w.n[1]-w.d[1]*w.n[0]>0; // u läuft von außen gesehen nach rechts
      for(const c of pos){const i=c==='m'?nc>>1:(c==='l')===links?0:nc-1,x=.2+(i+.5)*cw,B=Math.min(1.75,cw*.92),T=.72,u=w.o[1]+f0*fh+.6,o=w.o[1]+f1*fh+Math.min(1.62,fh-.9)+1.12;A.K(O,B,o-u,T,x,(u+o)/2,T/2-.02,d.erkerW?kt:kw);
        const keg=(r0,r1,h)=>new THREE.CylinderGeometry(r0,r1,h,4).rotateY(Math.PI/4).scale(B,1,T*2);A.G(keg(.72,.3,.3),x,u-.15,0,d.erkerW?kt:kw);A.G(keg(.3,.8,.6),x,o+.36,0,'#4d5a55',.5,.3);A.K(O,B+.14,.1,T+.09,x,u+.03,T/2,kt);A.K(O,B+.14,.1,T+.09,x,o+.01,T/2,kt);
        for(let f=f0;f<=f1;f++){const y=w.o[1]+f*fh+Math.min(1.62,fh-.9);A.fenster(x,y,T-.01,B-.55,1.3,(b.i+f)%2);for(const s of[-1,1]){A.K(O,.05,1.42,T*.72,x+s*(B/2),y,T/2,kt);A.K(O,.06,1.24,T*.5,x+s*(B/2+.005),y,T/2,'#20242a',.12)}}}}
    if(d.gauben){let w=frei.find(w=>w.st>.3);if(w)w=ganz(w);else{ohne.push(b.a+' Gauben');continue}const A=an(w),[,z,t]=d.gauben.match(/(\d)(\w?)/),n=+z,gz=t==='z',gw=t==='w',st=Math.min(w.st,2.2),B=Math.min(gz?2.9:gw?3.4:1.15,w.w/n*.8),a=gz?-.03:.75,Hh=gz?2.3:1.3,D=Math.min(Hh/st+.5,4);
      for(let i=0;i<n;i++){const x=(gz&&n>1?.15+.7*i/(n-1):(i+.5)/n)*w.w,yr=bld.roofAt(b,...A.P(x,-a-.05)),y0=gz?w.y:yr;if(!(Math.abs(yr-w.y-Math.max(a,0)*w.st)<1.6)){weg.push(b.a+' '+(yr-w.y).toFixed(1));continue} // dort liegt keine Traufe dieser Dachfläche
        A.K(O,B,Hh+.5,D,x,y0+Hh/2-.25,-a-D/2,kw);const m=gw?3:gz&&B>2.2?2:1;for(let j=0;j<m;j++)A.fenster(x+(j-(m-1)/2)*B/m,y0+(gz?1.05:.62),-a+.01,Math.min(B/m-.35,.85),gz?1.25:.85,(b.i+i+j)%3===0);
        if(gw)A.K(O,B+.3,.14,D+.4,x,y0+Hh+.05,-a-D/2+.2,kd);
        else{const h=gz?1.15:.5,q=B/2+.16,L=Math.min(D+h/st,5)+.2,sh=new THREE.Shape([new THREE.Vector2(-q,0),new THREE.Vector2(q,0),new THREE.Vector2(0,h)]);A.G(new THREE.ExtrudeGeometry(sh,{depth:L,bevelEnabled:false}).translate(0,0,-L+.2),x,y0+Hh-.02,-a,kd);
          const gi=new THREE.Shape([new THREE.Vector2(-q+.12,0),new THREE.Vector2(q-.12,0),new THREE.Vector2(0,h-.09)]);A.G(new THREE.ExtrudeGeometry(gi,{depth:.05,bevelEnabled:false}),x,y0+Hh+.01,-a+.18,kw)}}}}
  ohne.weg=weg;return ohne}
