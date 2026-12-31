// Fassadenschmuck je Hausnummer, von Fotos auf Wikimedia Commons abgelesen: Stuck/Läden/Giebel/Rahmenfarbe.
// Stuck: f Fensterrahmen, b Gesimsbänder, h Verdachungen, o Brüstungsfelder, p Ecklisenen, q Quaderputz im Erdgeschoss. Giebel: t Treppen, s geschweift.
import {THREE,box,ball,part} from './core.js';
import {inside} from './physics.js';
const LADEN={g:'#2f5a45',d:'#22423a',b:'#5a3b28',r:'#7d2b2b',y:'#8c969c',k:'#2c2a28',t:'#2a6570',w:'#dfe2de',o:'#86612f',m:'#4c2523'};
const RAHMEN={W:'#ece8dc',R:'#a5503a',O:'#c8965a',G:'#8d9599',B:'#8a6a50',Y:'#cda64c',P:'#cc8a7c'};
const F={
'Adolph-Kolping-Straße':{'130 a':'f','133':'f'},
'Alte Bergstraße':{'394':'','395':'f','396':'f','397':'f','398':'fb','400':'f','402':'b','403':'fb//s','404':'f','405':'f','406':'f','407':'f///R','408':'','409':'','410':'f///R','412':'fb','413':'','415':'','416':'','417':'f','418':'','419':'','420, 420a':'f','431':'f','434':'f/y','436':'f','442':'f','450 a':'f///O','451':'/r','453':'fbpq','488':'fp','489':'f','490':'f///R','491':'/k','492':'f','493':'','494':'f//s','495':'f'},
'Am Englischen Garten':{'2':'b/g'},
'Am Seelberg':{'87':''},
'Augsburger Straße':{'1':'fbp/y/s','8':'f'},
'Brudergasse':{'215':'fb'},
'Hauptplatz':{'1':'f','4, 5, 6':'fo','7':'f//t','8':'fbq','9':'fp//t','11':'fb','12':'f','147':'fo','148':'fo','149':'f','150':'f','151':'fo//s','153':'fhbo','155':'fo','174':'fhb','175':'f///R','176':'f','177':'fbp//s','178':'f','180':'f','181':'fb','182':'fb//s','183':'b'},
'Herzog-Ernst-Straße':{'179 a':'f///R','179 b':'f'},
'Hintere Mühlgasse':{'205':'f','206':''},
'Hintere Salzgasse':{'140 c':'f','141':'f'},
'Hinterer Anger':{'298':'f','299':'fb///G','300':'','301':'fho','302':'f','304':'f','305':'f','306':'f','307':'b','308':'f','309':'f','310':'f','311':'f','312':'','313':'f','315a':'f','316':'/g','317':'f','318':'/b','319':'','320':'f/w','321':'f','323':'f','324':'','325':'f','326':'f','327':'f///B','328':'fo/t','329':'f','330':'f','331':'f','332':'fhb','333':'f','337':'fh','338':'fhbpq','339':'f','340':'f','341':'f///O','342':'f','343':'fb/d','344':'f','345a':'f','345b':'f','345c':'f','346':'f','347':'f'},
'Hofgraben':{'456':'/y','458':'/g','459':'/y','462':'/b','464':'','465':'f/r','468':'f/o','469':'f/m','474':'f//t','476':'f','479':'f','480':'f///R','484':'f','485':'f','486':'/g','496':'','496 a':'f'},
'Hubert-von-Herkomer-Straße':{'110':'fbo','113':'fb','114':'fhpo','115':'f//s','116':'f//s','117':'f','118':'fo','13':'f//s','14':'f//s','16':'f','21':'fhbo','22':'f','23':'f','24':'f','74':'fbp','78':'f','80':'','81':'','82':'','83':'f','84':'','88':'f///G','89':'f'},
'Jesuitengasse':{'440':'f/r','441':'f'},
'Katharinenstraße':{'13':'/g','45':'fhbq','49':'/g','59':'f','6':'fb','60':'f/k'},
'Klösterl':{'57':'/r','63':'','64 a':'/k','64 c':'fp','65 b':'f','66':'f','67':'f'},
'Ludwigstraße':{'156':'fh///G','157':'f','158':'f','159':'f','160':'fbp','161':'fbo//t/Y','162':'f','164':'f','165':'f','166':'f///R'},
'Malteserstraße':{'443a':'fb','445':'f/g','445 1/2':'f/m'},
'Münchener Straße':{'30':'/k'},
'Pössinger Straße':{'2':'f'},
'Roßmarkt':{'192':'f','198':'f//s'},
'Schlossergasse':{'376':'f','378':'f/g','383 a':'f/m','383 b':'f','384':'','386':'f','387':'fbpo','388':'f','389':'f///P'},
'Schwaighofstraße':{'20':'/g'},
'Vorderer Anger':{'185':'fhb//s','207':'fbp//s','210':'f','212':'fo','213':'f','214 a':'f','219':'f'}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),BIT={f:1,b:2,h:4,o:8,p:16,q:32};
export const SCHMUCK={'Bäckertor':{giebel:'t'}};
for(const s in F)for(const n in F[s]){const[a,l,g,r]=F[s][n].split('/');SCHMUCK[s+' '+n]={bits:[...a].reduce((q,c)=>q|BIT[c],0),laden:l?rgb(LADEN[l]):null,giebel:g||'',rahmen:rgb(RAHMEN[r||'W'])}}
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
