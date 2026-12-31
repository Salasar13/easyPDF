// Selbsttest im echten Browser: node tools/check.js  (braucht playwright). Prüft Physik, Aktivitäten und alle Raumtypen.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..');
const s=http.createServer((q,r)=>{const f=path.join(root,path.normalize(decodeURIComponent(q.url.split('?')[0])));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.stack));
  try{await p.goto(`http://localhost:${s.address().port}/index.html?test&q=niedrig`);await p.waitForFunction('window.ready',null,{timeout:60000});
    const r=await p.evaluate(async()=>{document.querySelector('#play').click();const run=(t,o={})=>{for(let i=0;i<t*30;i++)G.step(1/30,{x:0,y:0,...o})},P=G.player,o={},wait=t=>new Promise(r=>setTimeout(r,t));G.sky.auto=false;
      const x0=P.p.x;run(2,{y:1});o.laufen=Math.abs(P.p.x-x0);
      const t=G.act.towers[2];P.place(t.t[0],t.t[1],1,t.y);G.act.items.filter(i=>i.top)[2].run();run(3);o.sprung=P.mode;
      P.place(-466,-446);P.enter(G.act.boats[0]);const b=P.p.clone();run(4,{y:1});o.boot=b.distanceTo(P.p);P.veh.vf=0;P.exit();
      P.place(282,-1330);P.enter(G.act.plane);run(11,{sprint:true});run(5,{sprint:true,y:-.6});o.hoehe=P.p.y-G.phys.height(P.p.x,P.p.z);P.exit();run(1);run(.04,{jump:true});o.schirm=P.mode;
      const {Room,kindOf}=await import('./src/interiors.js'),k={};for(const h of G.w.bld.b){const d=G.w.bld.door(h),n=kindOf(h);if(!d||k[n])continue;k[n]=1;const q=new Room(G,d);q.update(.03,0);q.dispose()}o.raeume=Object.keys(k).length;
      P.place(-146,-527);for(let i=0;i<20;i++){run(.7,{x:Math.random()*2-1,y:Math.random()*2-1,sprint:i%2>0,jump:i%5===0});if(![P.p.x,P.p.y,P.p.z].every(Number.isFinite))o.nan=1}return o});
    console.log(r);assert(r.laufen>3&&r.sprung==='schwimm'&&r.boot>10&&r.hoehe>30&&r.schirm==='schirm'&&r.raeume===16&&!r.nan);assert.deepEqual(err,[]);console.log('alles in Ordnung')}catch(e){console.error(e.message,err);process.exitCode=1}await b.close();s.close()});
