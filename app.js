{
const $=s=>document.querySelector(s), V=$('#viewer'), L=window.PDFLib;
if(!window.pdfjsLib||!L){V.innerHTML='<div class="empty"><b>Fehler</b>Die PDF-Bibliotheken konnten nicht geladen werden.</div>';throw new Error('libs')}
pdfjsLib.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.js';

const FAM={Helvetica:'Helvetica,Arial,sans-serif',Times:'"Times New Roman",Times,serif',Courier:'"Courier New",Courier,monospace'};
const BASE={Helvetica:.947,Times:.937,Courier:.866}; // baseline offset in em at line-height 1.2
const STD={Helvetica:['Helvetica','HelveticaBold'],Times:['TimesRoman','TimesRomanBold'],Courier:['Courier','CourierBold']};
const I={select:'M5 3l14 8-6 2-3 6z',text:'M5 5h14M12 5v14M9 19h6',edtxt:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',high:'M4 21h16M7 16l9-9 3 3-9 9H7z',rect:'M4 6h16v12H4z',ellipse:'M3 12a9 6 0 1 0 18 0a9 6 0 1 0-18 0',line:'M5 19L19 5',arrow:'M5 19L19 5M10 5h9v9',pen:'M3 18c4-9 6 3 9-4s5-8 9-9',white:'M4 7h16v10H4zM8 11h8',image:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',sign:'M3 17c3-1 5-9 8-9s-1 9 2 9 3-4 5-4M3 21h18',stamp:'M9 3h6l-1 8h-4zM5 14h14v3H5zM6 21h12',undo:'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',redo:'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',rotl:'M4 4v5h5M4.6 9A8 8 0 1 1 6 17',rotr:'M20 4v5h-5M19.4 9A8 8 0 1 0 18 17',up:'M12 19V5M5 12l7-7 7 7',down:'M12 5v14M5 12l7 7 7-7',dup:'M8 8h12v12H8zM4 16V4h12',sopen:'M3 6h6l2 2h10v11H3z',scam:'M4 8h4l2-3h4l2 3h4v11H4zM12 16.5a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7',simgs:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',smerge:'M8 8h12v12H8zM4 16V4h12',sblank:'M6 3h9l4 4v14H6zM15 3v4h4M12 11v6M9 14h6',del:'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3'};
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const SRC=[['open','PDF öffnen','Vom Gerät, aus Downloads oder dem Cloud-Speicher',()=>$('#fopen').click()],['cam','Foto aufnehmen','Ein Dokument mit der Kamera fotografieren',()=>$('#fcam').click()],['imgs','Bilder zu PDF','Fotos oder Bilder als Seiten verwenden',()=>$('#fimgs').click()],
  ['merge','Dateien zusammen\u00adfügen','Mehrere PDFs und Bilder kombinieren',()=>{panel='merge';renderPanel();$('#mgadd').click()}],['blank','Leeres Dokument','Neue A4-Seite zum Beschreiben',()=>newBlank()]];
const ART='<svg viewBox="0 0 314 226" aria-hidden="true"><defs><linearGradient id="blatt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb08c"/><stop offset=".45" stop-color="#ff8652"/><stop offset="1" stop-color="#f7642b"/></linearGradient></defs><rect x="92" y="42" width="112" height="150" rx="16" fill="#828d87" opacity=".45" transform="rotate(-13 157 113)"/><g transform="rotate(9 157 113)"><path d="M122 32h62l40 40v104a18 18 0 0 1-18 18h-84a18 18 0 0 1-18-18V50a18 18 0 0 1 18-18z" fill="url(#blatt)"/><path d="M184 32l40 40h-26a14 14 0 0 1-14-14z" fill="#ffd3bf"/><path d="M126 104h74M126 122h74M126 140h46" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/></g></svg>';
const TOOLS=[['select','Auswählen'],['text','Text'],['edtxt','Text ändern'],['high','Markieren'],['rect','Rechteck'],['ellipse','Ellipse'],['line','Linie'],['arrow','Pfeil'],['pen','Freihand'],['white','Abdecken'],['image','Bild'],['sign','Unterschrift'],['stamp','Stempel']];
const OBJ={text:'Text',stampobj:'Stempel',high:'Markierung',rect:'Rechteck',ellipse:'Ellipse',path:'Linie',white:'Abdeckung',image:'Bild'};
const fillRanges=()=>document.querySelectorAll('#props [type=range]').forEach(r=>r.style.setProperty('--v',(r.value-r.min)/(r.max-r.min)));
const HINT={select:'Klicken wählt aus, Ziehen verschiebt, orangefarbener Punkt ändert die Größe. Doppelklick auf Text bearbeitet ihn. Entf löscht.',text:'Auf die Seite klicken und lostippen.',edtxt:'Auf eine vorhandene Textzeile klicken. Sie wird weiß abgedeckt und als bearbeitbarer Text darübergelegt.',high:'Bereich über dem Text aufziehen.',rect:'Rechteck aufziehen.',ellipse:'Ellipse aufziehen.',line:'Linie ziehen.',arrow:'Pfeil ziehen.',pen:'Mit gedrückter Taste zeichnen.',white:'Bereich aufziehen, um ihn weiß abzudecken. Nur optisch: der Text darunter bleibt in der Datei erhalten.',stamp:'Stempel wählen und auf die Seite klicken.',place:'Auf die Seite klicken, um es dort zu platzieren.'};
const PK={text:'c ff s b o',edtxt:'c ff s b o',stampobj:'c s o',high:'c o',rect:'c f w o',ellipse:'c f w o',line:'c w o',arrow:'c w o',pen:'c w o',path:'c w o',image:'o',place:'o',stamp:'st'};
const HINT_TOUCH={select:'Tippen wählt aus, Ziehen verschiebt, orangefarbener Punkt ändert die Größe. Doppeltippen auf Text bearbeitet ihn.',text:'Auf die Seite tippen und lostippen.',edtxt:'Auf eine vorhandene Textzeile tippen. Sie wird abgedeckt und als bearbeitbarer Text darübergelegt.',stamp:'Stempel wählen und auf die Seite tippen.',place:'Auf die Seite tippen, um es dort zu platzieren.'};
const STAMPS=[['GENEHMIGT','#1a7f37'],['ABGELEHNT','#e4002b'],['ENTWURF','#1f4fd1'],['VERTRAULICH','#e4002b'],['KOPIE','#1f4fd1'],['ERHALTEN','#1f4fd1',1],['ERLEDIGT','#1a7f37',1]];

let S={pages:[],form:{},meta:{},flat:false}, srcs=[], imgs={}, undoS=[], redoS=[], chk=new Set();
let z=1, tool='select', sel=null, editing=null, editB='', cur=0, pending=null, fname='', panel='', pdirty=false, lastClick={t:0,id:''};
const D={color:'#e4002b',hl:'#ffd400',fill:'#ffffff',fillOn:false,sw:2,size:14,font:'Helvetica',bold:false,op:1};
const PHONE=matchMedia('(max-width:680px),(pointer:coarse) and (max-height:520px)');
const uid=()=>Math.random().toString(36).slice(2,10);
const fillPh=t=>t.replaceAll('{Datum}',new Date().toLocaleDateString('de-DE')).replaceAll('{Uhrzeit}',new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}));
const cleanSnips=a=>(Array.isArray(a)?a:[]).filter(x=>x&&typeof x.name==='string'&&typeof x.text==='string').map(x=>({id:uid(),name:x.name.slice(0,80),text:x.text.slice(0,5000),size:Math.min(200,Math.max(4,+x.size||12)),font:['Helvetica','Times','Courier'].includes(x.font)?x.font:'Helvetica',bold:!!x.bold,color:/^#[0-9a-f]{6}$/i.test(x.color)?x.color:'#000000'}));
let snips=null;try{snips=JSON.parse(localStorage.getItem('pdfw-snips'))}catch(e){}
snips=Array.isArray(snips)?cleanSnips(snips):cleanSnips([['Grußformel','Mit freundlichen Grüßen'],['Datum','{Datum}'],['Geprüft','Geprüft am {Datum}'],['Eingang','Erhalten am {Datum}, {Uhrzeit} Uhr'],['Rücksendung','Bitte unterschrieben zurücksenden bis: ']].map(([name,text])=>({name,text})));
const saveSnips=()=>{try{localStorage.setItem('pdfw-snips',JSON.stringify(snips))}catch(e){msg('Die Bausteine konnten hier nicht dauerhaft gespeichert werden. Sichere sie als Datei.',7000)}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let mt;const msg=(t,ms=4000)=>{const m=$('#msg');m.textContent=t;m.hidden=false;clearTimeout(mt);mt=setTimeout(()=>m.hidden=true,ms)};
const snap=()=>JSON.stringify(S);
const commit=b=>{if(b!==snap()){undoS.push(b);if(undoS.length>150)undoS.shift();redoS=[]}};
const tot=p=>((p.base+p.rot)%360+360)%360;
const dims=p=>tot(p)%180?[p.h,p.w]:[p.w,p.h];
const pageOf=id=>S.pages.find(p=>p.id===id);
const pel=id=>V.querySelector(`.pg[data-id="${id}"]`);
const selObj=()=>{const p=sel&&pageOf(sel.pid),o=p&&p.objs.find(x=>x.id===sel.oid);return o?{p,o}:null};
const mk=(p,o)=>(o.id=uid(),p.objs.push(o),o);
const hex=h=>L.rgb(parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255);
const mctx=document.createElement('canvas').getContext('2d');
const tw=(t,size,font,bold)=>{mctx.font=`${bold?700:400} 100px ${FAM[font]}`;return Math.max(...t.split('\n').map(l=>mctx.measureText(l).width))/100*size};
// how far the letters really reach above and below the baseline, in pt
const inkOf=(t,size,font,bold)=>{mctx.font=`${bold?700:400} 100px ${FAM[font]}`;const m=mctx.measureText(t.trim()?t:'Hg');return[m.actualBoundingBoxAscent*size/100,m.actualBoundingBoxDescent*size/100]};
const fitInk=(el,o)=>{const l=o.text.split('\n'),b=BASE[o.font]*o.size;el.style.setProperty('--it',(b-inkOf(l[0],o.size,o.font,o.bold)[0])*z+'px');el.style.setProperty('--ib',(1.2*o.size-b-inkOf(l.at(-1),o.size,o.font,o.bold)[1])*z+'px')};
function normPath(a){const xs=a.map(q=>q[0]),ys=a.map(q=>q[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(Math.max(...xs)-x,1),h=Math.max(Math.max(...ys)-y,1);return{x,y,w,h,pts:a.map(([u,v])=>[(u-x)/w,(v-y)/h])}}
function head(pts,sw,sc){const[a,b]=pts.at(-2),[c,d]=pts.at(-1),g=Math.atan2(d-b,c-a),l=Math.max(9,sw*3.5)*sc;return[[c,d],[c-l*Math.cos(g-.45),d-l*Math.sin(g-.45)],[c-l*Math.cos(g+.45),d-l*Math.sin(g+.45)]]}

/* ---------- laden ---------- */
async function addSource(bytes,name){
  const pdf=await pdfjsLib.getDocument({data:bytes.slice()}).promise;
  let lib=null;try{lib=await L.PDFDocument.load(bytes)}catch(e){}
  const si=srcs.push({bytes,pdf,lib,name})-1,pages=[];
  for(let i=0;i<pdf.numPages;i++){const pg=await pdf.getPage(i+1),[x0,y0,x1,y1]=pg.view;pages.push({id:uid(),src:si,idx:i,base:pg.rotate||0,rot:0,w:x1-x0,h:y1-y0,objs:[]})}
  return pages;
}
async function openPdf(bytes,name){
  const old=srcs;srcs=[];
  try{S={pages:await addSource(bytes,name),form:{},meta:{},flat:false}}
  catch(e){srcs=old;msg(e.name==='PasswordException'?'Passwortgeschützte PDFs werden nicht unterstützt.':'Die Datei konnte nicht geöffnet werden: '+e.message);return}
  old.forEach(s=>s.pdf.destroy());cache.clear();resetText();
  const lib=srcs[0].lib;
  if(lib)S.meta={title:lib.getTitle()||'',author:lib.getAuthor()||'',subject:lib.getSubject()||'',keywords:lib.getKeywords()||''};
  else msg('Hinweis: Diese PDF ist verschlüsselt oder beschädigt. Sie kann angezeigt, aber nicht gespeichert werden.',7000);
  undoS=[];redoS=[];chk.clear();sel=null;cur=0;fname=name;
  $('#fname').textContent=name;
  fit();renderPanel();V.scrollTop=0;scanPages(S.pages);
}
async function appendPdfs(files){
  const b=snap();
  const np=[];for(const f of files){try{np.push(...await addSource(new Uint8Array(await f.arrayBuffer()),f.name))}catch(e){msg(`„${f.name}“ konnte nicht gelesen werden.`)}}
  S.pages.push(...np);commit(b);renderAll();scanPages(np);msg('Seiten angehängt. Jetzt '+S.pages.length+' Seiten.');
}
async function loadImg(file){
  const url=await new Promise((r,j)=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.onerror=j;fr.readAsDataURL(file)});
  const im=new Image();im.src=url;await im.decode();
  const jpg=file.type==='image/jpeg';let u=url;
  if(file.type!=='image/png'){const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);u=jpg?c.toDataURL('image/jpeg',.92):c.toDataURL('image/png')} // JPEG re-encoded so EXIF rotation from phones is applied
  const id=uid();imgs[id]={url:u,jpg,w:im.naturalWidth,h:im.naturalHeight};return id;
}

/* ---------- darstellen ---------- */
const cache=new Map(),lcache=new Map(),ocrRes=new Map(),ocrQ=[];let ocrW=null,ocrBusy=false,gen=0,ocrAuto=true;
try{ocrAuto=localStorage.getItem('pdfw-ocr')!=='0'}catch(e){}
const resetText=()=>{lcache.clear();ocrRes.clear();ocrQ.length=0;gen++};
const lkey=p=>(p.src<0?'b|'+p.id:p.src+'|'+p.idx)+'|'+tot(p);
const hasImg=p=>p.objs.some(o=>o.type==='image');
async function paint(cv,p,scale){
  const key=p.src+'|'+p.idx+'|'+tot(p)+'|'+scale.toFixed(3);
  if(cv.dataset.k===key)return;cv.dataset.k=key;
  const[dw,dh]=dims(p);cv.width=Math.max(1,Math.round(dw*scale));cv.height=Math.max(1,Math.round(dh*scale));
  const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
  if(p.src<0)return;
  let c=cache.get(key);
  if(!c){
    c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;
    try{const pg=await srcs[p.src].pdf.getPage(p.idx+1);await pg.render({canvasContext:c.getContext('2d'),viewport:pg.getViewport({scale,rotation:tot(p)}),annotationMode:pdfjsLib.AnnotationMode.ENABLE}).promise}catch(e){return}
    cache.set(key,c);if(cache.size>60)cache.delete(cache.keys().next().value);
  }
  if(cv.dataset.k===key)ctx.drawImage(c,0,0);
}
const vio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const p=pageOf(e.target.dataset.id);p&&paint(e.target.querySelector('canvas'),p,z*devicePixelRatio)}}),{root:V,rootMargin:'900px 0px'});
const tio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const p=pageOf(e.target.dataset.id);if(p){const[w,h]=dims(p);paint(e.target.querySelector('canvas'),p,Math.min(120/w,150/h)*devicePixelRatio)}}}),{root:$('#thumbs'),rootMargin:'300px 0px'});

function renderAll(){
  vio.disconnect();document.body.classList.toggle('nodoc',!S.pages.length);
  if(!S.pages.length){V.innerHTML=`<div class="start"><section class="hero"><div class="art">${ART}</div><h2>Womit möchtest du starten?</h2>${SRC.slice(0,1).map(([k,t,d])=>`<button class="b save" data-s="${k}" title="${d}">${ico('s'+k)}${t}</button>`).join('')}</section><div class="srcs">${SRC.slice(1).map(([k,t,d])=>`<button class="src s-${k}" data-s="${k}"><i>${ico('s'+k)}</i><span><strong>${t}</strong><small>${d}</small></span></button>`).join('')}</div><p class="hint2">Oder eine Datei hierher ziehen oder mit Strg+V einfügen.</p></div>`;V.querySelector('.start').onclick=e=>{const b=e.target.closest('[data-s]');if(b)SRC.find(x=>x[0]===b.dataset.s)[3]()};renderThumbs();status();return}
  V.innerHTML=S.pages.map(p=>`<div class="pg" data-id="${p.id}"><canvas></canvas><div class="ov"></div></div>`).join('');
  for(const p of S.pages){const el=pel(p.id),[w,h]=dims(p);el.style.width=w*z+'px';el.style.height=h*z+'px';vio.observe(el);drawOv(p)}
  renderThumbs();status();
}
function renderThumbs(){
  tio.disconnect();
  const T=$('#thumbs');
  T.innerHTML=S.pages.map((p,i)=>`<div class="th${i===cur?' cur':''}" data-id="${p.id}" draggable="true"><canvas></canvas><label><input type="checkbox" ${chk.has(p.id)?'checked':''} aria-label="Seite ${i+1} auswählen">${i+1}</label></div>`).join('');
  for(const el of T.children){const p=pageOf(el.dataset.id),[w,h]=dims(p),s=Math.min(68/w,92/h),c=el.querySelector('canvas');c.style.width=w*s+'px';c.style.height=h*s+'px';tio.observe(el)}
}
function status(){
  if(cur>=S.pages.length)cur=Math.max(0,S.pages.length-1);
  const n=S.pages.length;document.querySelectorAll('.rn').forEach(e=>e.textContent=n?cur+1:'');document.querySelectorAll('.pnt').forEach(e=>e.textContent=n?`Seite ${cur+1} von ${n}`:'');document.documentElement.style.setProperty('--p',n?(cur+1)/n:0);
  $('#zv').textContent=Math.round(z*100)+' %';
  document.querySelectorAll('.th').forEach((t,i)=>t.classList.toggle('cur',i===cur));
  $('#bundo').disabled=!undoS.length;$('#bredo').disabled=!redoS.length;
  const so=selObj(),s=!!so;$('#odel').hidden=!s;$('#odup').hidden=!s;
  // show only the settings that apply to the selected object, else to the active tool
  const k=so?(so.o.type==='text'?(so.o.stamp?'stampobj':'text'):so.o.type):tool;
  const on=PK[k]??'';document.querySelectorAll('#props [data-k]').forEach(e=>e.hidden=!on.split(' ').includes(e.dataset.k));$('#props').classList.toggle('noprops',!on&&!s);
  $('#ptitle').textContent=s?OBJ[k]:TOOLS.find(t=>t[0]===tool)?.[1]||'Platzieren';fillRanges();
}
function objHtml(o){
  const s=sel?.oid===o.id,k=s?' sel':'',hd=s&&o.type!=='text'?'<i class="h"></i>':'',W=o.w*z,H=o.h*z;
  let st=`left:${o.x*z}px;top:${o.y*z}px;opacity:${o.op??1};`;
  if(o.type==='text'){
    const b=o.stamp?o.size*.12*z:0,pd=o.stamp?o.size*.35*z:0;
    st+=`font:${o.bold?700:400} ${o.size*z}px ${FAM[o.font]};color:${o.color};`+(o.stamp?`border:${b}px solid ${o.color};padding:${pd}px;`:'');
    return `<div class="o t${o.stamp?'':' ink'}${k}" data-o="${o.id}" style='${st}'>${esc(o.text)}</div>`;
  }
  st+=`width:${W}px;height:${H}px;`;
  if(o.type==='path'){
    const a=o.pts.map(([u,v])=>[u*W,v*H]);
    let g=`<path d="M${a.join('L')}" fill="none" stroke="${o.color}" stroke-width="${o.sw*z}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(o.arrow&&a.length>1)g+=`<path d="M${head(a,o.sw,z).join('L')}Z" fill="${o.color}"/>`;
    return `<div class="o p${k}" data-o="${o.id}" style="${st}"><svg width="${W}" height="${H}" style="overflow:visible;display:block">${g}</svg>${hd}</div>`;
  }
  if(o.type==='image')return `<div class="o${k}${o.base?' base':''}" data-o="${o.id}" style="${st}"><img src="${imgs[o.img]?.url||''}" alt="" draggable="false" style="width:100%;height:100%;display:block">${hd}</div>`;
  st+='background:'+(o.type==='high'?o.color:o.type==='white'?o.fill||'#fff':o.fill||'transparent')+';';
  if(o.type==='rect'||o.type==='ellipse')st+=`border:${o.sw*z}px solid ${o.color};`;
  if(o.type==='ellipse')st+='border-radius:50%;';
  if(o.type==='high')st+='mix-blend-mode:multiply;';
  if(o.type==='white'&&!o.fill)st+='box-shadow:0 0 0 .5px #0003;';
  return `<div class="o${k}" data-o="${o.id}" style="${st}">${hd}</div>`;
}
function drawOv(p){
  const ov=pel(p.id)?.querySelector('.ov');if(!ov)return;
  const ce=ov.querySelector('[contenteditable]');if(ce)ce.onblur=null;
  ov.innerHTML=p.objs.map(objHtml).join('');
  for(const el of ov.querySelectorAll('.t')){const o=p.objs.find(x=>x.id===el.dataset.o);o.w=el.offsetWidth/z;o.h=el.offsetHeight/z;if(!o.stamp)fitInk(el,o);if(o.id===editing)wireEdit(el,o,p)}
  status();
}
function wireEdit(el,o,p){
  el.contentEditable='plaintext-only';if(el.contentEditable!=='plaintext-only')el.contentEditable='true';
  el.oninput=()=>{o.text=el.innerText.replace(/\n$/,'');o.w=el.offsetWidth/z;o.h=el.offsetHeight/z;if(!o.stamp)fitInk(el,o)};
  el.onblur=()=>{editing=null;if(!o.text.trim()){p.objs.splice(p.objs.indexOf(o),1);sel=null}commit(editB);drawOv(p)};
  const f=()=>{el.focus();const r=document.createRange();r.selectNodeContents(el);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)};
  if(ptype==='touch'&&pdown)addEventListener('pointerup',f,{once:true});else f(); // Android shows the keyboard only for focus inside a finished tap
}
function select(p,o){
  const prev=sel&&pageOf(sel.pid);sel=o?{pid:p.id,oid:o.id}:null;pdirty=false;
  if(prev&&prev!==p)drawOv(prev);if(p)drawOv(p);
  if(o){
    if(o.color)$('#pc').value=o.color;if(o.sw)$('#pw').value=o.sw;if(o.size)$('#ps').value=o.size;if(o.font)$('#pff').value=o.font;
    $('#pb').setAttribute('aria-pressed',!!o.bold);$('#po').value=o.op??1;if(o.type==='rect'||o.type==='ellipse'){$('#pfn').checked=!!o.fill;if(o.fill)$('#pf').value=o.fill}
  }
  status();
}
function edit(p,o,b){editB=b;editing=o.id;sel={pid:p.id,oid:o.id};drawOv(p)}
function setTool(t){
  if(t==='image'){$('#fimg').click();return}
  if(t==='sign'){openSig();return}
  if(editing)document.activeElement.blur();
  if(t==='place'&&tool!=='place')back=tool;
  placed=null;tool=t;if(t!=='place')pending=null;V.querySelectorAll('.hov').forEach(x=>x.remove());V.dataset.tool=t;
  document.querySelectorAll('.tl[data-t]').forEach(b=>{b.classList.toggle('on',b.dataset.t===t);b.setAttribute('aria-pressed',b.dataset.t===t)});
$('#hint').textContent=$('#hint').title=(matchMedia('(pointer:coarse)').matches&&HINT_TOUCH[t])||HINT[t]||'';
  $('#pc').value=t==='high'?D.hl:D.color;
  status();
}
function syncBar(){$('#pc').value=tool==='high'?D.hl:D.color;$('#ps').value=D.size;$('#pff').value=D.font;$('#pb').setAttribute('aria-pressed',D.bold)}
function setZoom(nz,cx=V.clientWidth/2,cy=V.clientHeight/2){const k=Math.min(4,Math.max(.2,nz))/z,x=V.scrollLeft+cx,y=V.scrollTop+cy;z*=k;renderAll();V.scrollLeft=x*k-cx;V.scrollTop=y*k-cy} // keeps the point at (cx,cy) in place
function fit(){document.body.classList.toggle('nodoc',!S.pages.length);const m=Math.max(...S.pages.map(p=>dims(p)[0]),1);z=Math.min(1.3,Math.max(.2,(V.clientWidth-(PHONE.matches?24:60))/m));renderAll()}
function goto(i){cur=i;const p=S.pages[i];p&&pel(p.id)?.scrollIntoView({block:'start'});status()}

/* ---------- zeigerbedienung ---------- */
// After a fast finger stroke (signature, pen) Chrome may treat the next tap as "stop the fling" and send no click.
// A clean tap on a button that gets no click within 350ms is clicked by us; normal taps still click exactly once.
let tapd=null;const TAPS='button,[role=menuitem]';
addEventListener('pointerdown',e=>{const el=e.pointerType==='touch'&&e.target.closest?.(TAPS);tapd=el?{el,x:e.clientX,y:e.clientY,t:Date.now()}:null;if(el)el._tap=tapd},true);
addEventListener('click',e=>{const el=e.target.closest?.(TAPS);if(el?._tap)el._tap.clk=true},true);
addEventListener('pointerup',e=>{const d=tapd;tapd=null;if(!d||e.target.closest?.(TAPS)!==d.el||Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||Date.now()-d.t>800)return;setTimeout(()=>{if(!d.clk&&!d.el.disabled&&d.el.isConnected)d.el.click()},350)},true);
let ptype='mouse',pdown=false;
addEventListener('pointerdown',e=>{ptype=e.pointerType;pdown=true},true);addEventListener('pointerup',()=>pdown=false,true);addEventListener('pointercancel',()=>pdown=false,true);
// These tools stay active, so on touch they act on a finished tap: a swipe must still scroll the document.
const TAP=['text','edtxt','stamp','place'];
V.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!TAP.includes(tool)||grab(e)){press(e);return}
  if(!e.isPrimary){tapEnd?.();return}
  if(e.target.closest('.o')?.dataset.o===editing)return;
  if(e.target.closest('.pg'))e.preventDefault(); // no emulated mouse events: they would take the focus from the new text
  const up=u=>{tapEnd();if(Math.hypot(u.clientX-e.clientX,u.clientY-e.clientY)<10)press(e)};
  tapEnd=()=>{removeEventListener('pointerup',up);removeEventListener('pointercancel',tapEnd);tapEnd=null};
  addEventListener('pointerup',up);addEventListener('pointercancel',tapEnd);
});
let tapEnd=null,back='select',placed=null; // back: tool to return to after placing; placed: that object can be moved right away
const grab=e=>e.target.classList.contains('h')||(placed&&e.target.closest('.o')?.dataset.o===placed);
function press(e){
  const el=e.target.closest('.pg');if(!el||e.button>0)return;
  const p=pageOf(el.dataset.id);cur=S.pages.indexOf(p);
  const at=ev=>{const r=el.getBoundingClientRect();return[(ev.clientX-r.left)/z,(ev.clientY-r.top)/z]};
  const oe=e.target.closest('.o'),o=oe&&p.objs.find(x=>x.id===oe.dataset.o);
  if(o&&o.id===editing)return;
  e.preventDefault();
  if(editing)document.activeElement.blur();
  const[x0,y0]=at(e),b=snap();let mv=null,fin=null;
  // tapping text you already changed (or its cover) edits that text again instead of laying a second one on top
  const own=['text','edtxt'].includes(tool)&&(o?.type==='text'?o:o?.cov&&p.objs.find(x=>x.type==='text'&&x.cov===o.cov));
  if(own&&!grab(e)){edit(p,own,b);return}
  if(tool==='select'||grab(e)){
    if(!o){select(null);status();return}
    const now=Date.now(),dbl=lastClick.id===o.id&&now-lastClick.t<400;lastClick={t:now,id:o.id};
    if(o.type==='text'&&dbl){edit(p,o,b);return}
    select(p,o);
    const ox=o.x,oy=o.y,ow=o.w,oh=o.h,rs=e.target.classList.contains('h');
    mv=ev=>{const[x,y]=at(ev);if(rs){o.w=Math.max(4,ow+x-x0);o.h=o.type==='image'?o.w*oh/ow:Math.max(o.type==='path'?1:4,oh+y-y0)}else{o.x=ox+x-x0;o.y=oy+y-y0}drawOv(p)};
  }else if(tool==='text'){
    const n=mk(p,{type:'text',x:x0,y:y0-D.size*.6,text:'',size:D.size,font:D.font,bold:D.bold,color:D.color,op:D.op});
    edit(p,n,b);return;
  }else if(['rect','ellipse','high','white'].includes(tool)){
    const t=tool,n=mk(p,{type:t,x:x0,y:y0,w:0,h:0,color:t==='high'?D.hl:D.color,fill:D.fillOn?D.fill:'',sw:D.sw,op:t==='high'?.4:t==='white'?1:D.op});
    mv=ev=>{const[x,y]=at(ev);n.x=Math.min(x,x0);n.y=Math.min(y,y0);n.w=Math.abs(x-x0);n.h=Math.abs(y-y0);drawOv(p)};
    fin=()=>{if(n.w<3&&n.h<3){n.w=t==='high'?140:120;n.h=t==='high'?16:70}select(p,n)};
  }else if(['line','arrow','pen'].includes(tool)){
    const pts=[[x0,y0]],t=tool,n=mk(p,{type:'path',arrow:t==='arrow',color:D.color,sw:D.sw,op:D.op,...normPath([[x0,y0]])});
    mv=ev=>{const q=at(ev);if(t==='pen')pts.push(q);else pts[1]=q;Object.assign(n,normPath(pts));drawOv(p)};
    fin=()=>{if(pts.length<2||(n.w<3&&n.h<3)){p.objs.splice(p.objs.indexOf(n),1);drawOv(p)}else if(t!=='pen')select(p,n)};
  }else if(tool==='edtxt'){
    hitText(p,x0,y0).then(async h=>{
      if(!h){msg('Hier ist kein Text. Bei Scans erst die Texterkennung abwarten (Anzeige über der Seite).');return}
      const bg=bgAt(p,h),c=await tightBox(p,h,bg),cov=uid();if(editing)return; // second tap while measuring
      el.querySelector('.hov')?.remove();
      // under all other objects, so a cover never hides a line that was changed before
      p.objs.splice(p.objs.findLastIndex(o=>o.base||o.tag==='cover'||o.tag==='wm')+1,0,{id:uid(),type:'white',tag:'cover',cov,x:h.x-1,y:c.y,w:h.w+2,h:c.h,op:1,fill:bg});
      const n=mk(p,{type:'text',cov,text:h.str,size:h.size,font:h.font,bold:h.bold,color:'#000000',op:1,x:h.px,y:h.py-BASE[h.font]*h.size});
      edit(p,n,b);
    });
    return;
  }else if(tool==='place'&&typeof pending==='object'&&pending){
    const s=pending,n=mk(p,{type:'text',text:fillPh(s.text),size:s.size,font:s.font,bold:s.bold,color:s.color,op:1,x:x0,y:y0-s.size*.6});
    setTool(back);placed=n.id;select(p,n);commit(b);return;
  }else if(tool==='place'&&pending){
    const im=imgs[pending],s=Math.min(1,(im.sig?180:240)/Math.max(im.w,im.h)),w=im.w*s,h=im.h*s;
    const n=mk(p,{type:'image',img:pending,x:x0-w/2,y:y0-h/2,w,h,op:D.op});
    setTool(back);placed=n.id;select(p,n);commit(b);return;
  }else if(tool==='stamp'){
    const[t,c,dt]=STAMPS[$('#stp').value],n=mk(p,{type:'text',stamp:true,text:dt?t+' '+new Date().toLocaleDateString('de-DE'):t,size:18,font:'Helvetica',bold:true,color:c,op:1});
    n.x=x0;n.y=y0;drawOv(p);n.x-=n.w/2;n.y-=n.h/2;select(p,n);commit(b);return;
  }
  const move=ev=>mv?.(ev),up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);fin?.();commit(b);status()};
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
}
let hv=0;V.addEventListener('pointermove',e=>{
  if(tool!=='edtxt'||e.buttons)return;const el=e.target.closest('.pg');if(!el)return;
  const t=++hv,p=pageOf(el.dataset.id),r=el.getBoundingClientRect();
  hitText(p,(e.clientX-r.left)/z,(e.clientY-r.top)/z).then(h=>{if(t!==hv||tool!=='edtxt')return;let d=el.querySelector('.hov');if(!h){d?.remove();return}
    if(!d){d=document.createElement('div');d.className='hov';el.append(d)}Object.assign(d.style,{left:h.x*z+'px',top:h.y*z+'px',width:h.w*z+'px',height:h.h*z+'px'})});
});
let pin=null;
V.addEventListener('touchstart',e=>{if(e.touches.length!==2)return;const[a,b]=e.touches,r=V.getBoundingClientRect();pin={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z,r:1,cx:(a.clientX+b.clientX)/2-r.left,cy:(a.clientY+b.clientY)/2-r.top};V.style.transformOrigin=`${pin.cx}px ${pin.cy}px`},{passive:true});
V.addEventListener('touchmove',e=>{if(!pin||e.touches.length!==2)return;e.preventDefault();const[a,b]=e.touches;pin.r=Math.min(4/pin.z,Math.max(.2/pin.z,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pin.d));V.style.transform=`scale(${pin.r})`;$('#zv').textContent=Math.round(pin.z*pin.r*100)+' %'},{passive:false});
V.addEventListener('touchend',e=>{if(!pin||e.touches.length>1)return;const p=pin;pin=null;V.style.transform='';if(Math.abs(p.r-1)>.02)setZoom(p.z*p.r,p.cx,p.cy)});
let sr=0;V.addEventListener('scroll',()=>{cancelAnimationFrame(sr);sr=requestAnimationFrame(()=>{const y=V.getBoundingClientRect().top+V.clientHeight*.35,els=V.querySelectorAll('.pg');for(let i=0;i<els.length;i++)if(els[i].getBoundingClientRect().bottom>y){if(cur!==i){cur=i;status()}break}})});

function delSel(){const s=selObj();if(!s)return;const b=snap();s.p.objs.splice(s.p.objs.indexOf(s.o),1);sel=null;commit(b);drawOv(s.p)}
function dupSel(){const s=selObj();if(!s)return;const b=snap(),n=mk(s.p,{...structuredClone(s.o),x:s.o.x+12,y:s.o.y+12});commit(b);select(s.p,n)}
addEventListener('keydown',e=>{
  const typing=editing||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName),m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(e.key==='Escape'){if(editing)document.activeElement.blur();else{select(null);setTool('select')}return}
  if(m&&k==='s'){e.preventDefault();save();return}
  if(typing)return;
  if(m&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
  if(m&&k==='y'){e.preventDefault();redo();return}
  const s=selObj();if(!s)return;
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delSel()}
  else if(m&&k==='d'){e.preventDefault();dupSel()}
  else if(e.key.startsWith('Arrow')){e.preventDefault();const b=snap(),d=e.shiftKey?10:1;s.o.x+=e.key==='ArrowLeft'?-d:e.key==='ArrowRight'?d:0;s.o.y+=e.key==='ArrowUp'?-d:e.key==='ArrowDown'?d:0;commit(b);drawOv(s.p)}
  else if(e.key==='Enter'&&s.o.type==='text'){e.preventDefault();edit(s.p,s.o,snap())}
});
function undo(){if(!undoS.length)return;if(editing)document.activeElement.blur();redoS.push(snap());S=JSON.parse(undoS.pop());sel=null;renderAll()}
function redo(){if(!redoS.length)return;undoS.push(snap());S=JSON.parse(redoS.pop());sel=null;renderAll()}

/* ---------- eigenschaften ---------- */
function prop(f){const s=selObj();if(!s)return;const b=snap();f(s.o);if(!pdirty){commit(b);pdirty=true}drawOv(s.p)}
$('#pc').oninput=e=>{const v=e.target.value,s=selObj();if((s?s.o.type:tool)==='high')D.hl=v;else D.color=v;prop(o=>o.color=v)};
$('#pfn').onchange=$('#pf').oninput=()=>{D.fillOn=$('#pfn').checked;D.fill=$('#pf').value;prop(o=>{if(o.type==='rect'||o.type==='ellipse')o.fill=D.fillOn?D.fill:''})};
$('#pw').oninput=e=>{D.sw=+e.target.value;prop(o=>{if('sw'in o)o.sw=D.sw})};
$('#pff').onchange=e=>{D.font=e.target.value;prop(o=>{if(o.type==='text')o.font=D.font})};
$('#ps').oninput=e=>{const v=+e.target.value;if(v<4||v>200)return;D.size=v;prop(o=>{if(o.type==='text')o.size=v})};
$('#pb').onclick=()=>{const s=selObj(),v=!(s?.o.type==='text'?s.o.bold:D.bold);D.bold=v;$('#pb').setAttribute('aria-pressed',v);prop(o=>{if(o.type==='text')o.bold=v})};
$('#po').oninput=e=>{D.op=+e.target.value;prop(o=>o.op=D.op)};
$('#props').addEventListener('input',fillRanges);
$('#odup').innerHTML=ico('dup');$('#odel').innerHTML=ico('del');$('#odel').onclick=delSel;$('#odup').onclick=dupSel;

/* ---------- seiten ---------- */
const targets=()=>chk.size?S.pages.filter(p=>chk.has(p.id)):S.pages[cur]?[S.pages[cur]]:[];
function rotObj(o,d,dw,dh){
  const cx=o.x+o.w/2,cy=o.y+o.h/2,[nx,ny]=d>0?[dh-cy,cx]:[cy,dw-cx];
  if(o.type!=='text'&&o.type!=='image'){[o.w,o.h]=[o.h,o.w];if(o.pts)o.pts=o.pts.map(([a,b])=>d>0?[1-b,a]:[b,1-a])}
  o.x=nx-o.w/2;o.y=ny-o.h/2;
}
const PA={
  rotl:['Nach links drehen',()=>rotate(-90)],rotr:['Nach rechts drehen',()=>rotate(90)],dup:['Seite duplizieren',()=>pageOp(t=>{for(const p of t){const n=structuredClone(p);n.id=uid();n.objs.forEach(o=>o.id=uid());S.pages.splice(S.pages.indexOf(p)+1,0,n)}})],
  up:['Nach vorne',()=>movePages(-1)],down:['Nach hinten',()=>movePages(1)],del:['Seite löschen',()=>pageOp(t=>{S.pages=S.pages.filter(p=>!t.includes(p));chk.clear()})]};
function pageOp(f){const t=targets();if(!t.length)return;const b=snap();f(t);commit(b);sel=null;renderAll()}
function rotate(d){const t=targets();pageOp(t=>t.forEach(p=>{const[dw,dh]=dims(p);p.objs.forEach(o=>rotObj(o,d,dw,dh));p.rot=(p.rot+d+360)%360}));scanPages(t)}
function movePages(d){pageOp(t=>{const a=S.pages;if(d<0){for(let i=1;i<a.length;i++)if(t.includes(a[i])&&!t.includes(a[i-1]))[a[i-1],a[i]]=[a[i],a[i-1]]}else{for(let i=a.length-2;i>=0;i--)if(t.includes(a[i])&&!t.includes(a[i+1]))[a[i],a[i+1]]=[a[i+1],a[i]]}cur=a.indexOf(t[0])});goto(cur)}
$('#pact').innerHTML=Object.entries(PA).map(([k,[l]])=>`<button class="b" data-a="${k}" title="${l}" aria-label="${l}">${ico(k)}</button>`).join('')+'<button class="b wide" id="bext" title="Als eigene PDF speichern">Extrahieren</button><button class="b wide" id="bocr">Text erkennen</button><label class="wide ocrl"><input type="checkbox" id="ocrauto">Scans automatisch erkennen</label>';
$('#pact').onclick=e=>{const a=e.target.closest('[data-a]');if(a)PA[a.dataset.a][1]()};
$('#bocr').onclick=()=>{const t=targets().filter(p=>p.src>=0||hasImg(p));if(!t.length){msg('Auf dieser Seite gibt es nichts zu erkennen.');return}scanPages(t,true)};
$('#ocrauto').checked=ocrAuto;$('#ocrauto').onchange=e=>{ocrAuto=e.target.checked;try{localStorage.setItem('pdfw-ocr',ocrAuto?'1':'0')}catch(err){}if(ocrAuto)scanPages(S.pages)};
$('#bext').onclick=()=>{const t=targets();if(t.length)save(t,'-auszug')};
$('#thumbs').onclick=e=>{const th=e.target.closest('.th');if(!th)return;if(e.target.type==='checkbox'){e.target.checked?chk.add(th.dataset.id):chk.delete(th.dataset.id);return}if(e.target.closest('label'))return;goto(S.pages.indexOf(pageOf(th.dataset.id)));$('#side').classList.remove('open')};
let dragId=null;
$('#thumbs').addEventListener('dragstart',e=>{dragId=e.target.closest('.th')?.dataset.id;e.dataTransfer.effectAllowed='move'});
$('#thumbs').addEventListener('dragover',e=>{const th=e.target.closest('.th');if(!dragId||!th)return;e.preventDefault();document.querySelectorAll('.th.over').forEach(x=>x.classList.remove('over'));th.classList.add('over')});
$('#thumbs').addEventListener('drop',e=>{const th=e.target.closest('.th');if(!dragId||!th)return;e.preventDefault();const b=snap(),a=S.pages,f=pageOf(dragId);a.splice(a.indexOf(f),1);a.splice(a.indexOf(pageOf(th.dataset.id)),0,f);dragId=null;commit(b);cur=a.indexOf(f);renderAll()});
$('#thumbs').addEventListener('dragend',()=>{dragId=null;document.querySelectorAll('.th.over').forEach(x=>x.classList.remove('over'))});
$('#sidetog').onclick=()=>$('#side').classList.toggle('open');

/* ---------- datei-knöpfe ---------- */
$('#bopen').onclick=$('#mopen').onclick=()=>$('#fopen').click();
$('#fopen').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)await openPdf(new Uint8Array(await f.arrayBuffer()),f.name)};
$('#mblank').onclick=()=>{const b=snap(),c=S.pages[cur],[w,h]=c?dims(c):[595.28,841.89];S.pages.splice(cur+1,0,{id:uid(),src:-1,idx:0,base:0,rot:0,w,h,objs:[]});commit(b);renderAll();goto(cur+1)};
$('#fmerge').onchange=e=>{mg.push(...e.target.files);e.target.value='';panel='merge';renderPanel()};
function imgPage(id,sz){
  const im=imgs[id],[w,h]=sz==='img'?(im.w>=im.h?[841.89,841.89*im.h/im.w]:[841.89*im.w/im.h,841.89]):sz==='a4'&&im.w>im.h?[841.89,595.28]:[595.28,841.89],k=Math.min(w/im.w,h/im.h);
  return{id:uid(),src:-1,idx:0,base:0,rot:0,w,h,objs:[{id:uid(),type:'image',img:id,w:im.w*k,h:im.h*k,x:(w-im.w*k)/2,y:(h-im.h*k)/2,op:1,base:1}]}; // base: the photo is the page itself, not a movable object
}
const isPdf=f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name);
let mg=[];const mgOpt={sz:'a4',to:'new'};
function resetDoc(pages,name,old){
  old.forEach(x=>x.pdf.destroy());cache.clear();resetText();
  S={pages,form:{},meta:{},flat:false};undoS=[];redoS=[];chk.clear();sel=null;cur=0;fname=name;$('#fname').textContent=name;
  fit();V.scrollTop=0;renderPanel();
}
function newBlank(){const old=srcs;srcs=[];resetDoc([{id:uid(),src:-1,idx:0,base:0,rot:0,w:595.28,h:841.89,objs:[]}],'Neues Dokument.pdf',old)}
async function imagesToPdf(files){if(!files.length)return;const t=mgOpt.to;mg=[...files];mgOpt.to='new';await runMerge(files.length>1?'Bilder.pdf':'Foto.pdf');mgOpt.to=t}
async function runMerge(name='Zusammengefasst.pdf'){
  const files=[...mg],fresh=mgOpt.to==='new'||!S.pages.length,b=snap(),old=srcs,out=[],bad=[];
  if(fresh)srcs=[];
  for(const[k,f]of files.entries()){
    msg(`Füge zusammen … ${k+1} von ${files.length}`,60000);
    try{if(isPdf(f))out.push(...await addSource(new Uint8Array(await f.arrayBuffer()),f.name));else out.push(imgPage(await loadImg(f),mgOpt.sz))}catch(e){bad.push(f.name)}
  }
  if(!out.length){if(fresh)srcs=old;msg('Keine der Dateien konnte gelesen werden.',6000);return}
  if(fresh){
    resetDoc(out,name,old);
  }else{const at=mgOpt.to==='cur'?Math.min(cur+1,S.pages.length):S.pages.length;S.pages.splice(at,0,...out);commit(b);renderAll();goto(at)}
  mg=[];renderPanel();scanPages(out);
  msg(`${files.length-bad.length} Dateien zu ${S.pages.length} Seiten zusammengefügt.`+(bad.length?' Nicht lesbar: '+bad.join(', '):''),bad.length?9000:4000);
}
$('#fimg').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{pending=await loadImg(f);setTool('place')}catch(err){msg('Das Bild konnte nicht gelesen werden.')}};
V.addEventListener('dragover',e=>{if(dragId||!e.dataTransfer.types.includes('Files'))return;e.preventDefault();V.classList.add('drop')});
V.addEventListener('dragleave',e=>{if(e.target===V)V.classList.remove('drop')});
V.addEventListener('drop',e=>{if(dragId||!e.dataTransfer.files.length)return;e.preventDefault();V.classList.remove('drop');handleFiles([...e.dataTransfer.files])});
addEventListener('paste',e=>{const fs=[...(e.clipboardData?.files||[])];if(!fs.length||editing||/INPUT|TEXTAREA/.test(e.target.tagName))return;e.preventDefault();handleFiles(fs)});
// files handed over by the OS: "open with" (launchQueue) and the share sheet (stored by the service worker)
if('launchQueue'in window)launchQueue.setConsumer(async p=>{if(p.files?.length)handleFiles(await Promise.all(p.files.map(h=>h.getFile())))});
(async()=>{const n=+new URLSearchParams(location.search).get('share');if(!n||!self.caches)return;history.replaceState(null,'',location.pathname);
  const c=await caches.open('pdfw-share'),fs=[];
  for(const r of (await c.keys()).sort((a,b)=>a.url.localeCompare(b.url,'en',{numeric:true}))){const res=await c.match(r),u=new URL(r.url);fs.push(new File([await res.blob()],u.searchParams.get('name')||'datei.pdf',{type:res.headers.get('content-type')||''}));await c.delete(r)}
  if(fs.length)handleFiles(fs);})().catch(()=>msg('Die geteilte Datei konnte nicht geöffnet werden.'));
// the app moved from /pdf-werkstatt/ to /easyPDF/: point installed copies of the old address there
if(location.hostname==='salasar13.github.io'&&location.pathname.startsWith('/pdf-werkstatt'))fetch('/easyPDF/manifest.webmanifest',{cache:'no-store'}).then(r=>{if(!r.ok)return;const d=document.createElement('div');d.id='moved';d.innerHTML='<span>easyPDF hat eine neue Adresse. Bitte dort neu installieren und diese App danach entfernen. Deine Textbausteine bleiben erhalten.</span><a class="b save" href="https://salasar13.github.io/easyPDF/" target="_blank" rel="noopener">Neue Adresse öffnen</a>';document.body.prepend(d)}).catch(()=>{});
addEventListener('beforeunload',e=>{if(undoS.length){e.preventDefault();e.returnValue=''}});
$('#fcam').onchange=$('#fimgs').onchange=e=>{const f=[...e.target.files];e.target.value='';imagesToPdf(f)};
async function handleFiles(fs){
  const pdfs=fs.filter(f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name)),ims=fs.filter(f=>f.type.startsWith('image/'));
  if(pdfs.length){if(!S.pages.length){const f=pdfs.shift();await openPdf(new Uint8Array(await f.arrayBuffer()),f.name)}if(pdfs.length)await appendPdfs(pdfs)}
  if(!ims.length)return;
  if(!S.pages.length)return imagesToPdf(ims);
  pending=await loadImg(ims[0]);setTool('place');msg('Tippe oder klicke auf die Seite, um das Bild zu platzieren.');
}

/* ---------- unterschrift ---------- */
const sc=$('#sigc'),sx=sc.getContext('2d');let sigPrev=null;
function openSig(){sx.clearRect(0,0,sc.width,sc.height);try{sigPrev=localStorage.getItem('pdfw-sig')}catch(e){sigPrev=null}$('#sigold').hidden=!sigPrev;$('#sigdlg').showModal()}
sc.addEventListener('pointerdown',e=>{
  e.preventDefault(); // the stroke is not a tap: keeps Chrome from swallowing the next tap on a button
  const r=sc.getBoundingClientRect(),k=sc.width/r.width,pt=ev=>[(ev.clientX-r.left)*k,(ev.clientY-r.top)*k];
  sx.strokeStyle=$('#sigcol').value;sx.lineWidth=6;sx.lineCap=sx.lineJoin='round';sx.beginPath();sx.moveTo(...pt(e));sc.setPointerCapture(e.pointerId);
  sc.onpointermove=ev=>{sx.lineTo(...pt(ev));sx.stroke()};sc.onpointerup=()=>sc.onpointermove=null;
});
$('#sigclr').onclick=()=>sx.clearRect(0,0,sc.width,sc.height);
$('#signo').onclick=()=>$('#sigdlg').close();
function useSig(url,w,h){const id=uid();imgs[id]={url,jpg:false,w,h,sig:1};pending=id;$('#sigdlg').close();setTool('place')}
$('#sigold').onclick=()=>{const im=new Image();im.onload=()=>useSig(sigPrev,im.naturalWidth,im.naturalHeight);im.src=sigPrev};
$('#sigok').onclick=()=>{
  const d=sx.getImageData(0,0,sc.width,sc.height).data;let x0=sc.width,y0=sc.height,x1=-1,y1=-1;
  for(let y=0;y<sc.height;y++)for(let x=0;x<sc.width;x++)if(d[(y*sc.width+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0){msg('Bitte zuerst unterschreiben.');return}
  const c=document.createElement('canvas');c.width=x1-x0+9;c.height=y1-y0+9;c.getContext('2d').drawImage(sc,-x0+4,-y0+4);const url=c.toDataURL('image/png');
  if($('#sigkeep').checked)try{localStorage.setItem('pdfw-sig',url)}catch(e){}
  useSig(url,c.width,c.height);
};

/* ---------- seitenleiste rechts ---------- */
const TITLES={merge:'Zusammenfügen',snip:'Textbausteine',search:'Suchen',form:'Formular ausfüllen',pn:'Seitenzahlen',wm:'Wasserzeichen',meta:'Eigenschaften'};
let hits=[],fields=[];
document.querySelectorAll('.pb').forEach(b=>b.onclick=()=>{panel=panel===b.dataset.p?'':b.dataset.p;renderPanel()});
const menu=$('#menu'),items=()=>[...menu.querySelectorAll('button')].filter(b=>b.offsetParent),showMenu=v=>{menu.hidden=!v;$('#more').setAttribute('aria-expanded',v);if(v)items()[0]?.focus()};
$('#more').onclick=e=>{e.stopPropagation();showMenu(menu.hidden)};
menu.onclick=()=>showMenu(false);
addEventListener('pointerdown',e=>{if(!menu.hidden&&!e.target.closest('.mw'))showMenu(false);if($('#side').classList.contains('open')&&!e.target.closest('#side,#sidetog'))$('#side').classList.remove('open')});
menu.onkeydown=e=>{const it=items(),i=it.indexOf(document.activeElement);if(e.key==='Escape'){showMenu(false);$('#more').focus()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();it[(i+(e.key==='ArrowDown'?1:it.length-1))%it.length].focus()}};
// one list of text lines per page and orientation: from the PDF's own text, or from OCR
async function linesOf(p){
  const k=lkey(p);
  if(ocrRes.has(k))return ocrRes.get(k);
  if(p.src<0)return[];
  if(!lcache.has(k)){
    const pg=await srcs[p.src].pdf.getPage(p.idx+1),tc=await pg.getTextContent(),vp=pg.getViewport({scale:1,rotation:tot(p)}),out=[];
    for(const it of tc.items){
      if(!it.str?.trim())continue;
      const[,,c,d,e,f]=it.transform,fh=Math.hypot(c,d)||it.height||10,r=vp.convertToViewportRectangle([e,f-fh*.25,e+(it.width||0),f+fh*.95]),[px,py]=vp.convertToViewportPoint(e,f);
      out.push({str:it.str,x:Math.min(r[0],r[2]),y:Math.min(r[1],r[3]),w:Math.abs(r[2]-r[0]),h:Math.abs(r[3]-r[1]),px,py,size:Math.round(fh*10)/10,fn:it.fontName,fam:tc.styles[it.fontName]?.fontFamily||''});
    }
    lcache.set(k,out);
  }
  return lcache.get(k);
}
// paper colour around a box, so covers blend into scans that aren't pure white
const smp=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
function bgAt(p,b){
  const cv=pel(p.id)?.querySelector('canvas');if(!cv?.width)return'#ffffff';
  const k=cv.width/dims(p)[0],x=cv.getContext('2d');let best=[255,255,255],lum=-1;
  for(const[u,v]of[[b.x-3,b.y-3],[b.x+b.w+3,b.y-3],[b.x-3,b.y+b.h+3],[b.x+b.w+3,b.y+b.h+3],[b.x+b.w/2,b.y-4]]){
    try{
      let d=null;
      if(p.src<0){ // image pages: the paper is the photo in the overlay, not the white canvas
        const o=p.objs.find(o=>o.type==='image'&&u>=o.x&&u<=o.x+o.w&&v>=o.y&&v<=o.y+o.h);
        const el=o&&imgs[o.img]&&[...document.querySelectorAll(`.pg[data-id="${p.id}"] img`)].find(e=>e.complete&&e.naturalWidth&&e.src===imgs[o.img].url);
        if(el){smp.clearRect(0,0,1,1);smp.drawImage(el,(u-o.x)/o.w*el.naturalWidth,(v-o.y)/o.h*el.naturalHeight,1,1,0,0,1,1);d=smp.getImageData(0,0,1,1).data}
        else if(o)continue;
      }
      d??=x.getImageData(Math.max(0,Math.round(u*k)),Math.max(0,Math.round(v*k)),1,1).data;
      const l=d[0]+d[1]+d[2];if(l>lum){lum=l;best=d}
    }catch(e){}
  }
  return'#'+[0,1,2].map(i=>best[i].toString(16).padStart(2,'0')).join('');
}
async function hitText(p,x,y){
  const mid=l=>Math.abs(y-(l.py-l.size*.3)),h=(await linesOf(p)).filter(l=>x>=l.x-1&&x<=l.x+l.w+1&&y>=l.y-1&&y<=l.y+l.h+1).sort((a,b)=>mid(a)-mid(b))[0];if(!h)return null;
  if(h.ocr)return{...h,font:'Helvetica',bold:false};
  let fo=null;try{fo=(await srcs[p.src].pdf.getPage(p.idx+1)).commonObjs.get(h.fn)}catch(err){} // font is known once the page was rendered
  const fam=h.fam+' '+(fo?.name||'');
  const r={...h,bold:!!fo?.bold||/bold|black|heavy|semibold/i.test(fo?.name||''),font:/mono|courier/i.test(fam)?'Courier':/times|roman|georgia|garamond|(^|[^-])serif/i.test(fam)&&!/sans/i.test(fam)?'Times':'Helvetica'},[a,d]=inkOf(h.str,h.size,r.font,r.bold);
  return{...r,y:h.py-a,h:a+d};
}
// The document's own font can be a little taller or flatter than ours: take the exact top and bottom of the letters from the rendered page.
async function tightBox(p,h,bg){
  if(h.ocr)return h; // OCR boxes already end at the letters
  try{
    const s=Math.min(6,4000/h.w),pad=h.size*.15,x0=h.x-1,y0=h.y-pad,c=document.createElement('canvas');c.width=Math.ceil((h.w+2)*s);c.height=Math.ceil((h.h+2*pad)*s);
    const x=c.getContext('2d',{willReadFrequently:true}),pg=await srcs[p.src].pdf.getPage(p.idx+1);
    await pg.render({canvasContext:x,viewport:pg.getViewport({scale:s,rotation:tot(p),offsetX:-x0*s,offsetY:-y0*s})}).promise;
    const D=x.getImageData(0,0,c.width,c.height).data,B=[1,3,5].map(i=>parseInt(bg.slice(i,i+2),16)),W=c.width*4,H=c.height;
    const ink=r=>{for(let i=r*W;i<(r+1)*W;i+=4)if(Math.abs(D[i]-B[0])+Math.abs(D[i+1]-B[1])+Math.abs(D[i+2]-B[2])>40)return true;return false};
    const near=h.size*.04*s,mt=pad*s,mb=(pad+h.h)*s;let lo=0,hi=H-1; // lo/hi: letters of the lines above and below
    for(const n of await linesOf(p)){if(n.x>h.x+h.w||n.x+n.w<h.x||Math.abs(n.py-h.py)<h.size*.4)continue;const[a,d]=inkOf(n.str,n.size,h.font,h.bold);if(n.py<h.py)lo=Math.max(lo,Math.min(mt,(n.py+d-y0)*s));else hi=Math.min(hi,Math.max(mb,(n.py-a-y0)*s))}
    lo=Math.floor(lo);hi=Math.min(H-1,Math.ceil(hi));let t=Math.max(lo,Math.floor(mt-near)),b=Math.min(hi,Math.ceil(mb+near));
    // letters reach past the estimate: follow them outwards; empty rows: move inwards. A gap ends it, so the next line is never included
    if(ink(t))while(t>lo&&ink(t-1))t--;else while(t<b&&!ink(t))t++;
    if(ink(b))while(b<hi&&ink(b+1))b++;else while(b>t&&!ink(b))b--;
    if(t>0&&!ink(t-1))t--;if(b<H-1&&!ink(b+1))b++; // one free row (1/6 pt) for the soft edge of the letters
    return b>t?{...h,y:y0+t/s,h:(b+1-t)/s}:h;
  }catch(e){return h}
}
async function search(q){
  hits=[];q=q.trim().toLowerCase();if(!q)return;
  for(const[i,p]of S.pages.entries())for(const l of await linesOf(p)){
    const s=l.str,lo=s.toLowerCase();let j=lo.indexOf(q);
    while(j>=0){hits.push({i,pid:p.id,x:l.x+l.w*j/s.length,y:l.y,w:l.w*q.length/s.length,h:l.h,s,j,n:q.length});j=lo.indexOf(q,j+q.length)}
  }
}
/* ---------- texterkennung (OCR) ---------- */
const OCR={js:'lib/tesseract/tesseract.min.js',worker:new URL('lib/tesseract/worker.min.js',location.href).href,core:new URL('lib/tesseract',location.href).href,lang:new URL('lib/tessdata',location.href).href,blob:false}; // the artifact host serves no .gz, so language data ships as base64 text
const ost=t=>{$('#ocrst').textContent=t};
const imgEls=new Map();
const imgEl=id=>{if(!imgs[id])return null;if(!imgEls.has(id)){const im=new Image();im.src=imgs[id].url;imgEls.set(id,im.decode().then(()=>im,()=>null))}return imgEls.get(id)};
async function getOcr(){
  if(ocrW)return ocrW;
  ost('Texterkennung wird geladen …');
  if(!window.Tesseract)await new Promise((r,j)=>{const e=document.createElement('script');e.src=OCR.js;e.onload=r;e.onerror=()=>j(new Error('Bibliothek nicht erreichbar'));document.head.append(e)});
  let wp=OCR.worker,lp=OCR.lang,blob=OCR.blob;
  if(OCR.b64){ // pre-worker answers tesseract's language-data request from our base64 text files
    const src=`const B=${JSON.stringify(new URL(OCR.b64,location.href).href)},F=self.fetch.bind(self);self.fetch=(u,o)=>{const m=String(u).match(/([a-z_]+)\\.traineddata\\.gz$/);return m?F(B+m[1]+'.b64.txt').then(r=>{if(!r.ok)throw new Error('Sprachdaten fehlen');return r.text()}).then(t=>new Response(Uint8Array.from(atob(t),c=>c.charCodeAt(0)))):F(u,o)};importScripts(${JSON.stringify(OCR.worker)});`;
    wp=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));lp='https://tessdata.invalid';blob=false;
  }
  ocrW=await Tesseract.createWorker(['deu','eng'],1,{workerPath:wp,corePath:OCR.core,langPath:lp,workerBlobURL:blob,gzip:true});
  return ocrW;
}
async function scanPages(pages,force){
  const g=gen;
  for(const p of pages){
    if((p.src<0&&!hasImg(p))||g!==gen)continue;const k=lkey(p);
    if(force)ocrRes.delete(k);
    else{
      if(!ocrAuto||ocrRes.has(k))continue;
      let n=0;try{n=(await linesOf(p)).reduce((a,l)=>a+l.str.trim().length,0)}catch(e){continue}
      if(n>=3)continue; // page has real text: no OCR needed
    }
    if(g===gen&&!ocrQ.some(j=>j.k===k))ocrQ.push({k,src:p.src,idx:p.idx,pid:p.id,r:tot(p),g});
  }
  runOcr();
}
async function runOcr(){
  if(ocrBusy||!ocrQ.length)return;ocrBusy=true;let done=0;
  try{
    while(ocrQ.length){
      const j=ocrQ.shift();if(j.g!==gen)continue;
      ost(`Texterkennung: ${ocrQ.length+1} Seite${ocrQ.length?'n':''} offen …`);
      const w=await getOcr(),c=document.createElement('canvas');let sc;
      if(j.src<0){
        const p=pageOf(j.pid);if(!p||lkey(p)!==j.k)continue; // page deleted or rotated meanwhile
        const[dw,dh]=dims(p),x=c.getContext('2d');sc=Math.min(3,4200/Math.max(dw,dh));c.width=Math.round(dw*sc);c.height=Math.round(dh*sc);x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
        for(const o of p.objs)if(o.type==='image'){const im=await imgEl(o.img);if(im)x.drawImage(im,o.x*sc,o.y*sc,o.w*sc,o.h*sc)}
      }else{
        const pg=await srcs[j.src].pdf.getPage(j.idx+1),v1=pg.getViewport({scale:1,rotation:j.r});sc=Math.min(3,4200/Math.max(v1.width,v1.height));const vp=pg.getViewport({scale:sc,rotation:j.r});
        c.width=Math.round(vp.width);c.height=Math.round(vp.height);await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
      }
      const{data}=await w.recognize(c);
      if(j.g!==gen)continue;
      const B=b=>({x:b.x0/sc,y:b.y0/sc,w:(b.x1-b.x0)/sc,h:(b.y1-b.y0)/sc});
      ocrRes.set(j.k,(data.lines||[]).filter(l=>l.text.trim()&&l.confidence>40).map(l=>{
        const b=B(l.bbox),bl=l.baseline?(l.baseline.y0+l.baseline.y1)/2/sc:b.y+b.h*.8;
        return{...b,str:l.text.trim(),px:b.x,py:bl,size:Math.round(Math.max(4,(bl-b.y)*1.35)*10)/10,ocr:1,words:(l.words||[]).filter(x=>x.text.trim()).map(x=>({t:x.text,...B(x.bbox)}))};
      }));
      done++;
    }
    ost(done?`Text auf ${done} Seite${done>1?'n':''} erkannt`:'');setTimeout(()=>{if(!ocrBusy)ost('')},6000);
  }catch(e){ocrQ.length=0;ost('');msg('Texterkennung ist hier nicht verfügbar ('+(e.message||e)+').',8000)}
  finally{ocrBusy=false}
}
const PANELS={
  merge:()=>`<p>PDFs und Bilder (JPG, PNG, WebP, GIF) in beliebiger Reihenfolge zu einem Dokument verbinden. Jedes Bild wird eine Seite.</p>
<div class="acts"><button class="b save" id="mgadd">Dateien hinzufügen</button><button class="b" id="mgsort" ${mg.length>1?'':'hidden'}>Nach Name sortieren</button></div>
<ol id="mgl">${mg.map((f,i)=>`<li><span>${i+1}. ${esc(f.name)}<small>${isPdf(f)?'PDF':'Bild'} · ${f.size>1048576?(f.size/1048576).toFixed(1)+' MB':Math.max(1,Math.round(f.size/1024))+' KB'}</small></span><button class="b" data-mv="${i}" data-d="-1" aria-label="Nach oben" ${i?'':'disabled'}>${ico('up')}</button><button class="b" data-mv="${i}" data-d="1" aria-label="Nach unten" ${i<mg.length-1?'':'disabled'}>${ico('down')}</button><button class="b" data-rm="${i}" aria-label="Entfernen">${ico('del')}</button></li>`).join('')||'<li class="none">Noch keine Dateien. Du kannst sie auch hierher ziehen.</li>'}</ol>
<label>Bildseiten<select id="mgsz">${[['a4','A4, Hoch- oder Querformat passend zum Bild'],['a4p','Immer A4 Hochformat'],['img','Seitenformat wie das Bild']].map(([v,l])=>`<option value="${v}" ${mgOpt.sz===v?'selected':''}>${l}</option>`).join('')}</select></label>
<label>Ergebnis<select id="mgto">${[['new','Als neues Dokument'],['end','Am Ende des aktuellen Dokuments anhängen'],['cur','Nach der aktuellen Seite einfügen']].map(([v,l])=>`<option value="${v}" ${mgOpt.to===v?'selected':''}>${l}</option>`).join('')}</select></label>
<div class="acts"><button class="b save" id="mgok" ${mg.length?'':'disabled'}>Zusammenfügen</button></div><p>Danach kannst du Seiten wie gewohnt drehen, sortieren und mit „PDF speichern“ sichern.</p>`,
  snip:()=>`<p>Klick auf einen Baustein: Bearbeitest du gerade einen Text, wird er an der Schreibmarke eingefügt, sonst klickst du danach auf die Stelle der Seite. Platzhalter: {Datum}, {Uhrzeit}.</p>
<ol id="snl">${snips.map((s,i)=>`<li><button class="sn" data-i="${i}"><b>${esc(s.name)}</b><span>${esc(s.text)}</span></button><button class="b" data-ed="${i}" aria-label="${esc(s.name)} ändern">Ändern</button></li>`).join('')}</ol>
<form id="snf"><h3 id="snh">Neuer Baustein</h3><label>Name<input id="snn" maxlength="80"></label><label>Text<textarea id="snt" rows="4"></textarea></label><p>Schrift, Größe, Farbe und Fett kommen aus der Leiste oben.</p>
<div class="acts"><button class="b save">Baustein speichern</button><button class="b" type="button" id="snfrom">Aus ausgewähltem Text</button><button class="b" type="button" id="sndel" hidden>Löschen</button></div></form>
<h3>Sicherung</h3><p>Die Bausteine bleiben in diesem Browser gespeichert. Als Datei sichern, um sie auf einen anderen Rechner zu übertragen.</p><div class="acts"><button class="b" id="snexp">Als Datei sichern</button><button class="b" id="snimp">Aus Datei laden</button></div>`,
  search:()=>`<form id="sf"><label>Suchbegriff<input id="sq" type="search" autocomplete="off"></label><div class="acts"><button class="b">Suchen</button><button class="b" type="button" id="smark" hidden>Alle Treffer markieren</button></div></form><p id="sinfo">Findet Text innerhalb einer Textzeile, auf gescannten Seiten nach der Texterkennung (OCR).</p><ol id="sres"></ol>`,
  form:()=>{
    try{fields=srcs[0]?.lib?srcs[0].lib.getForm().getFields():[]}catch(e){fields=[]}
    const rows=fields.map((f,i)=>{const n=f.getName(),v=S.form[n];
      if(f instanceof L.PDFTextField)return `<label>${esc(n)}<input data-f="${i}" value="${esc(v??f.getText()??'')}"></label>`;
      if(f instanceof L.PDFCheckBox)return `<label class="row"><input type="checkbox" data-f="${i}" ${(v??f.isChecked())?'checked':''}>${esc(n)}</label>`;
      if(f instanceof L.PDFDropdown||f instanceof L.PDFOptionList||f instanceof L.PDFRadioGroup){const cv=v??[].concat(f.getSelected()??[])[0]??'';return `<label>${esc(n)}<select data-f="${i}"><option value=""></option>${f.getOptions().map(o=>`<option ${o===cv?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`}
      return '';}).join('');
    return rows?`<p>Die Werte werden beim Speichern in die PDF eingetragen. Die Vorschau zeigt weiter den alten Stand.</p>${rows}<label class="row"><input type="checkbox" id="fflat" ${S.flat?'checked':''}>Formular beim Speichern fixieren (Felder danach nicht mehr änderbar)</label><p>Nur Felder des ersten geöffneten Dokuments.</p>`:'<p>Dieses Dokument enthält keine ausfüllbaren Formularfelder. Mit dem Werkzeug „Text“ kannst du trotzdem überall schreiben.</p>';
  },
  pn:()=>`<label>Format ({n} = Seite, {N} = Gesamt)<input id="pnf" value="Seite {n} von {N}"></label><label>Position<select id="pnp"><option value="bc">Unten Mitte</option><option value="br">Unten rechts</option><option value="tr">Oben rechts</option><option value="tc">Oben Mitte</option></select></label><label>Schriftgröße<input id="pns" type="number" value="10" min="5" max="40"></label><label>Startnummer<input id="pn0" type="number" value="1"></label><div class="acts"><button class="b save" id="pnok">Auf alle Seiten anwenden</button><button class="b" id="pnrm">Entfernen</button></div><p>Die Zahlen sind danach normale Textobjekte und lassen sich einzeln verschieben.</p>`,
  wm:()=>`<label>Text<input id="wmt" value="VERTRAULICH"></label><label>Schriftgröße<input id="wms" type="number" value="64" min="8" max="200"></label><label>Farbe<input id="wmc" type="color" value="#e4002b"></label><label>Deckkraft<input id="wmo" type="number" value="0.2" min="0.05" max="1" step="0.05"></label><div class="acts"><button class="b save" id="wmok">Auf alle Seiten anwenden</button><button class="b" id="wmrm">Entfernen</button></div><p>Das Wasserzeichen wird waagerecht in die Seitenmitte gesetzt.</p>`,
  meta:()=>{const kb=srcs.reduce((a,s)=>a+s.bytes.length,0)/1024;return `${['title:Titel','author:Autor','subject:Thema','keywords:Stichwörter'].map(x=>{const[k,l]=x.split(':');return `<label>${l}<input data-m="${k}" value="${esc(S.meta[k]??'')}"></label>`}).join('')}<p>${S.pages.length} Seiten · Quelldateien ${kb>1024?(kb/1024).toFixed(1)+' MB':Math.round(kb)+' KB'}</p>`}
};
function renderPanel(){
  const P=$('#panel');document.querySelectorAll('.pb').forEach(b=>b.classList.toggle('on',b.dataset.p===panel));
  P.hidden=!panel;P.dataset.p=panel;if(!panel)return;
  P.innerHTML=`<div class="ph"><h2>${TITLES[panel]}</h2><button class="b" id="pclose" aria-label="Schließen">✕</button></div>`+PANELS[panel]();
  $('#pclose').onclick=()=>{panel='';renderPanel()};
  if(panel==='merge'){
    $('#mgadd').onclick=()=>$('#fmerge').click();
    $('#mgsort').onclick=()=>{mg.sort((a,b)=>a.name.localeCompare(b.name,'de',{numeric:true}));renderPanel()};
    $('#mgl').onclick=e=>{const m=e.target.closest('[data-mv]'),r=e.target.closest('[data-rm]');
      if(m){const i=+m.dataset.mv,j=i+ +m.dataset.d;[mg[i],mg[j]]=[mg[j],mg[i]]}else if(r)mg.splice(+r.dataset.rm,1);else return;renderPanel()};
    $('#mgsz').onchange=e=>mgOpt.sz=e.target.value;$('#mgto').onchange=e=>mgOpt.to=e.target.value;
    $('#mgok').onclick=()=>runMerge();
    P.ondragover=e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()};
    P.ondrop=e=>{if(!e.dataTransfer.files.length)return;e.preventDefault();mg.push(...e.dataTransfer.files);renderPanel()};
  }else P.ondragover=P.ondrop=null;
  if(panel==='snip'){
    let ed=-1;
    $('#snl').addEventListener('pointerdown',e=>{if(e.target.closest('.sn'))e.preventDefault()}); // keeps the text being edited focused
    $('#snl').onclick=e=>{
      const sn=e.target.closest('.sn'),eb=e.target.closest('[data-ed]');
      if(sn){const s=snips[sn.dataset.i];
        if(editing)document.execCommand('insertText',false,fillPh(s.text));
        else if(!S.pages.length)msg('Öffne zuerst eine PDF.');
        else{pending=s;setTool('place');if(PHONE.matches){panel='';renderPanel()}}}
      if(eb){ed=+eb.dataset.ed;const s=snips[ed];$('#snn').value=s.name;$('#snt').value=s.text;$('#snh').textContent='Baustein ändern';$('#sndel').hidden=false;Object.assign(D,{size:s.size,font:s.font,color:s.color,bold:s.bold});syncBar();$('#snn').focus()}
    };
    $('#snf').onsubmit=e=>{e.preventDefault();const n=$('#snn').value.trim(),t=$('#snt').value;if(!n||!t.trim()){msg('Bitte Name und Text eingeben.');return}
      const s=cleanSnips([{name:n,text:t,size:D.size,font:D.font,bold:D.bold,color:D.color}])[0];if(ed>=0)snips[ed]=s;else snips.push(s);saveSnips();renderPanel();msg('Baustein gespeichert.')};
    $('#sndel').onclick=()=>{snips.splice(ed,1);saveSnips();renderPanel()};
    $('#snfrom').onclick=()=>{const s=selObj();if(s?.o.type!=='text'){msg('Wähle zuerst einen Text auf der Seite aus.');return}const o=s.o;$('#snt').value=o.text;if(!$('#snn').value)$('#snn').value=o.text.split('\n')[0].slice(0,40);Object.assign(D,{size:o.size,font:o.font,color:o.color,bold:!!o.bold});syncBar()};
    $('#snexp').onclick=()=>deliver(new Blob([JSON.stringify(snips,null,1)],{type:'application/json'}),'textbausteine.json');
    $('#snimp').onclick=()=>$('#fsnip').click();
  }
  if(panel==='search'){
    $('#sq').focus();
    $('#sf').onsubmit=async e=>{e.preventDefault();$('#sinfo').textContent='Suche …';await search($('#sq').value);
      $('#sinfo').textContent=hits.length?hits.length+' Treffer':'Keine Treffer.';$('#smark').hidden=!hits.length;
      $('#sres').innerHTML=hits.slice(0,300).map((h,k)=>`<li><button data-h="${k}">S. ${h.i+1} · ${esc(h.s.slice(Math.max(0,h.j-30),h.j))}<em>${esc(h.s.substr(h.j,h.n))}</em>${esc(h.s.slice(h.j+h.n,h.j+h.n+40))}</button></li>`).join('')};
    $('#sres').onclick=e=>{const k=e.target.closest('[data-h]')?.dataset.h;if(k==null)return;const h=hits[k],el=pel(h.pid);if(!el)return;goto(S.pages.indexOf(pageOf(h.pid)));
      const f=document.createElement('div');f.className='flash';Object.assign(f.style,{left:h.x*z+'px',top:h.y*z+'px',width:h.w*z+'px',height:h.h*z+'px'});el.append(f);f.scrollIntoView({block:'center'});setTimeout(()=>f.remove(),1700)};
    $('#smark').onclick=()=>{const b=snap();for(const h of hits){const p=pageOf(h.pid);p&&mk(p,{type:'high',x:h.x,y:h.y,w:h.w,h:h.h,color:D.hl,op:.4})}commit(b);renderAll();msg(hits.length+' Stellen markiert.')};
  }
  if(panel==='form'){
    P.oninput=P.onchange=e=>{const i=e.target.dataset.f;if(e.target.id==='fflat'){S.flat=e.target.checked;return}if(i==null)return;S.form[fields[i].getName()]=e.target.type==='checkbox'?e.target.checked:e.target.value};
  }else P.oninput=P.onchange=null;
  if(panel==='meta')P.oninput=e=>{const k=e.target.dataset.m;if(k)S.meta[k]=e.target.value};
  if(panel==='pn'){
    $('#pnok').onclick=()=>{const b=snap(),fmt=$('#pnf').value,size=+$('#pns').value||10,pos=$('#pnp').value,st=+$('#pn0').value||1,N=S.pages.length+st-1;
      S.pages.forEach((p,i)=>{p.objs=p.objs.filter(o=>o.tag!=='pn');const t=fmt.replaceAll('{n}',i+st).replaceAll('{N}',N),w=tw(t,size,'Helvetica'),[dw,dh]=dims(p);
        mk(p,{type:'text',tag:'pn',text:t,size,font:'Helvetica',bold:false,color:'#000000',op:1,x:pos[1]==='c'?(dw-w)/2:dw-36-w,y:pos[0]==='t'?22:dh-22-size*1.2})});
      commit(b);renderAll();msg('Seitenzahlen gesetzt.')};
    $('#pnrm').onclick=()=>{const b=snap();S.pages.forEach(p=>p.objs=p.objs.filter(o=>o.tag!=='pn'));commit(b);renderAll()};
  }
  if(panel==='wm'){
    $('#wmok').onclick=()=>{const b=snap(),t=$('#wmt').value.trim(),size=+$('#wms').value||64,color=$('#wmc').value,op=Math.min(1,Math.max(.05,+$('#wmo').value||.2));if(!t)return;
      S.pages.forEach(p=>{p.objs=p.objs.filter(o=>o.tag!=='wm');const w=tw(t,size,'Helvetica',true),[dw,dh]=dims(p);p.objs.unshift({id:uid(),type:'text',tag:'wm',text:t,size,font:'Helvetica',bold:true,color,op,x:(dw-w)/2,y:(dh-size*1.2)/2})});
      commit(b);renderAll();msg('Wasserzeichen gesetzt.')};
    $('#wmrm').onclick=()=>{const b=snap();S.pages.forEach(p=>p.objs=p.objs.filter(o=>o.tag!=='wm'));commit(b);renderAll()};
  }
}

/* ---------- export ---------- */
const safe=(f,s)=>[...s.replace(/\t/g,'    ')].map(c=>{try{f.encodeText(c);return c}catch(e){return '?'}}).join('');
const b64=u=>Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0));
async function build(list){
  for(const s of new Set(list.map(p=>p.src).filter(s=>s>=0)))if(!srcs[s].lib)throw new Error(`„${srcs[s].name}“ ist verschlüsselt oder beschädigt und kann nicht neu gespeichert werden.`);
  const out=srcs.length?await L.PDFDocument.load(srcs[0].bytes):await L.PDFDocument.create();
  if(srcs.length&&(Object.keys(S.form).length||S.flat)){
    try{const fm=out.getForm();
      for(const[n,v]of Object.entries(S.form)){try{const f=fm.getField(n);if(f instanceof L.PDFTextField)f.setText(String(v));else if(f instanceof L.PDFCheckBox)v?f.check():f.uncheck();else if(v)f.select(v);else f.clear?.()}catch(e){}}
      if(S.flat)fm.flatten();
    }catch(e){}
  }
  const orig=out.getPages();for(let i=orig.length-1;i>=0;i--)out.removePage(i);
  const docs={},taken=new Set(),fonts={},ems={};
  const font=async(f,b)=>fonts[f+b]??=await out.embedFont(L.StandardFonts[STD[f][b?1:0]]);
  for(const p of list){
    let pg;
    if(p.src<0)pg=out.addPage([p.w,p.h]);
    else if(p.src===0&&!taken.has(p.idx)){taken.add(p.idx);pg=out.addPage(orig[p.idx])}
    else{const d=docs[p.src]??=await L.PDFDocument.load(srcs[p.src].bytes);[pg]=await out.copyPages(d,[p.idx]);out.addPage(pg)}
    const r=tot(p);pg.setRotation(L.degrees(r));
    const oc=ocrRes.get(lkey(p));
    if(!p.objs.length&&!oc?.length)continue;
    const cb=pg.getCropBox(),W=cb.width,H=cb.height,ox=cb.x,oy=cb.y,dh=r%180?W:H;
    // display space (origin bottom-left of the page as shown) -> unrotated page space
    const M={0:[1,0,0,1,ox,oy],90:[0,1,-1,0,W+ox,oy],180:[-1,0,0,-1,W+ox,H+oy],270:[0,-1,1,0,ox,H+oy]}[r];
    pg.pushOperators(L.pushGraphicsState(),L.concatTransformationMatrix(...M));
    if(oc){const f=await font('Helvetica',false);for(const l of oc)for(const w of l.words||[]){const t=safe(f,w.t);if(!t.trim())continue; // invisible text makes scans searchable and copyable
      pg.drawText(t,{x:w.x,y:dh-w.y-w.h*.8,size:Math.max(1,Math.min(w.h,w.w/Math.max(.01,f.widthOfTextAtSize(t,1)))),font:f,opacity:0})}}
    for(const o of p.objs){
      const op=o.op??1,col=hex(o.color||'#000000');
      if(o.type==='text'){
        const f=await font(o.font,!!o.bold),b=o.stamp?o.size*.12:0,pd=o.stamp?o.size*.35:0;
        if(o.stamp)pg.drawRectangle({x:o.x+b/2,y:dh-o.y-o.h+b/2,width:o.w-b,height:o.h-b,borderColor:col,borderWidth:b,borderOpacity:op});
        o.text.split('\n').forEach((ln,i)=>{if(ln)pg.drawText(safe(f,ln),{x:o.x+b+pd,y:dh-(o.y+b+pd+BASE[o.font]*o.size+i*o.size*1.2),size:o.size,font:f,color:col,opacity:op})});
      }else if(o.type==='image'){
        const im=imgs[o.img];if(!im)continue;
        const e=ems[o.img]??=await(im.jpg?out.embedJpg(b64(im.url)):out.embedPng(b64(im.url)));
        pg.drawImage(e,{x:o.x,y:dh-o.y-o.h,width:o.w,height:o.h,opacity:op});
      }else if(o.type==='path'){
        const a=o.pts.map(([u,v])=>[o.x+u*o.w,o.y+v*o.h]);
        pg.drawSvgPath('M'+a.map(q=>q.join(' ')).join(' L '),{x:0,y:dh,borderColor:col,borderWidth:o.sw,borderOpacity:op,borderLineCap:L.LineCapStyle.Round});
        if(o.arrow&&a.length>1)pg.drawSvgPath('M'+head(a,o.sw,1).map(q=>q.join(' ')).join(' L ')+' Z',{x:0,y:dh,color:col,opacity:op});
      }else if(o.type==='high')pg.drawRectangle({x:o.x,y:dh-o.y-o.h,width:o.w,height:o.h,color:col,opacity:op,blendMode:L.BlendMode.Multiply});
      else if(o.type==='white')pg.drawRectangle({x:o.x,y:dh-o.y-o.h,width:o.w,height:o.h,color:o.fill?hex(o.fill):L.rgb(1,1,1)});
      else{
        const s=o.sw,fill=o.fill?hex(o.fill):undefined;
        if(o.type==='rect')pg.drawRectangle({x:o.x+s/2,y:dh-o.y-o.h+s/2,width:Math.max(0,o.w-s),height:Math.max(0,o.h-s),color:fill,borderColor:col,borderWidth:s,opacity:op,borderOpacity:op});
        else pg.drawEllipse({x:o.x+o.w/2,y:dh-o.y-o.h/2,xScale:Math.max(.5,(o.w-s)/2),yScale:Math.max(.5,(o.h-s)/2),color:fill,borderColor:col,borderWidth:s,opacity:op,borderOpacity:op});
      }
    }
    pg.pushOperators(L.popGraphicsState());
  }
  const m=S.meta;
  if(m.title!=null)out.setTitle(m.title);if(m.author!=null)out.setAuthor(m.author);if(m.subject!=null)out.setSubject(m.subject);
  if(m.keywords!=null)out.setKeywords(m.keywords.split(',').map(s=>s.trim()).filter(Boolean));
  out.setModificationDate(new Date());
  try{return await out.save()}catch(e){return await out.save({updateFieldAppearances:false})}
}
const dlP=window.claude?.use?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);
async function save(list=S.pages,suffix='-bearbeitet'){
  if(editing)document.activeElement.blur();
  if(!list.length){msg('Keine Seiten zum Speichern.');return}
  msg('PDF wird erzeugt …',60000);
  let bytes;try{bytes=await build(list)}catch(e){msg('Speichern fehlgeschlagen: '+e.message,8000);return}
  deliver(new Blob([bytes],{type:'application/pdf'}),(fname||'dokument.pdf').replace(/\.pdf$/i,'')+suffix+'.pdf');
}
async function deliver(blob,name){
  const dl=await dlP;
  if(dl){try{await dl.save({filename:name,data:blob});msg('Gespeichert: '+name)}catch(e){msg(e.code==='declined'?'Speichern abgebrochen.':'Speichern nicht möglich ('+(e.code||e.message)+').',7000)}return}
  if(window.claude){msg('Herunterladen ist in dieser Ansicht nicht verfügbar. Öffne die Seite direkt auf claude.ai.',7000);return}
  if(/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){ // iOS web apps don't reliably download
    const file=new File([blob],name,{type:blob.type||'application/pdf'});
    if(navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]});msg('Gespeichert: '+name);return}catch(e){if(e.name==='AbortError'){msg('Speichern abgebrochen.');return}}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);msg('Gespeichert: '+name);
}
$('#bsave').onclick=()=>save();
$('#fsnip').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const a=cleanSnips(JSON.parse(await f.text()));if(!a.length)throw 0;snips=a;saveSnips();renderPanel();msg(a.length+' Bausteine geladen.')}catch(err){msg('Die Datei enthält keine gültigen Textbausteine.')}};

/* ---------- start ---------- */
$('#tools').innerHTML=TOOLS.map(([k,l])=>`<button class="tl" data-t="${k}" title="${l}" aria-label="${l}">${ico(k)}<span class="lbl">${l}</span></button>`).join('');
$('#tools').parentElement.addEventListener('click',e=>{const t=e.target.closest('[data-t]');if(t){if(t.dataset.t!=='select')select(null);setTool(t.dataset.t)}});
$('#bundo').innerHTML=ico('undo');$('#bredo').innerHTML=ico('redo');
$('#bundo').onclick=undo;$('#bredo').onclick=redo;
$('#zin').onclick=()=>setZoom(z*1.2);$('#zout').onclick=()=>setZoom(z/1.2);$('#zfit').onclick=fit;
$('#stp').innerHTML=STAMPS.map(([t,,d],i)=>`<option value="${i}">${t}${d?' + Datum':''}</option>`).join('');
setTool('select');

renderAll();
if('serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had)return;if(!undoS.length&&!S.pages.length)location.reload();else msg('Eine neue Version ist installiert und wird beim nächsten Start verwendet.',6000)})} // updates take over without a second launch
}
