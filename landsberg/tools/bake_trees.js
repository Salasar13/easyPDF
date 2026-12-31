const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];
const s=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'text/javascript'});fs.createReadStream(f).pipe(r)}).listen(8123);
const S=[['linde','Oak Medium','o.branch.children[0]=8;o.branch.start[1]=.28;o.branch.sections[0]=5;o.branch.segments[0]=6;o.branch.sections[1]=3;o.branch.segments[1]=4;o.branch.sections[2]=2;o.branch.levels=2;o.leaves.count=34;o.leaves.size=5.2;o.branch.length[2]=13',11],
['esche','Ash Medium','o.branch.sections[0]=5;o.branch.segments[0]=6;o.branch.sections[1]=3;o.branch.segments[1]=4;o.branch.levels=2;o.branch.children[0]=9;o.branch.children[1]=5;o.leaves.count=26;o.leaves.size=5',7],
['birke','Aspen Medium','o.branch.sections[0]=6;o.branch.segments[0]=6;o.branch.sections[1]=3;o.leaves.count=16;o.leaves.size=4.2',5],
['fichte','Pine Medium','o.branch.sections[0]=5;o.branch.segments[0]=6;o.branch.sections[1]=2;o.branch.segments[1]=3;o.branch.children[0]=70;o.leaves.count=14;o.leaves.size=2.6',3],
['busch','Bush 1','o.branch.sections[0]=3;o.branch.sections[1]=2;',4]];
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('console',m=>console.log(m.text().slice(0,200)));p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8123/bake_trees.html');await p.waitForFunction('window.ok');
const J={};const bufs=[];let off=0;
for(const [n,pre,mod,seed] of S){const o=await p.evaluate(([a,b,c])=>bake(a,b,c),[pre,mod,seed]);let mx=0,r=0;for(const k of['bark','leaf'])for(let i=0;i<o[k].p.length;i+=3){mx=Math.max(mx,o[k].p[i+1])}
 J[n]={};for(const k of['bark','leaf']){const g=o[k],v=g.p.length/3,P=new Int16Array(v*3),N=new Int8Array(v*4),U=new Float32Array(g.u),I=new Uint16Array(g.i);if(v>65535)throw n+v;
  for(let i=0;i<v*3;i++)P[i]=Math.max(-32767,Math.min(32767,g.p[i]/mx*20000));for(let i=0;i<v;i++)for(let j=0;j<3;j++)N[i*4+j]=g.n[i*3+j]*127;
  const bl=[P,N,U,I].map(a=>{const b=Buffer.from(a.buffer);return Buffer.concat([b,Buffer.alloc((4-b.length%4)%4)])});J[n][k]={o:off,v,i:I.length};for(const x of bl){bufs.push(x);off+=x.length}
  fs.writeFileSync(`${out}/${n}_${k}.webp`,Buffer.from(g.map.split(',')[1],'base64'));console.log(n,k,'v',v,'tri',I.length/3)}}
fs.writeFileSync(out+'/trees3d.bin',require('zlib').gzipSync(Buffer.concat(bufs)));fs.writeFileSync(out+'/trees3d.json',JSON.stringify(J));await b.close();s.close()})().catch(e=>{console.log(e);process.exit(1)});
