// Attachments: photo, HD photo, video, document, location, contact. Files travel in chunks, stored in IndexedDB.
const MAXF=2*1024*1024*1024,CHUNK=64*1024;
const ico=p=>'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
const AI={clip:'<path d="M19 11l-7.5 7.5a5 5 0 01-7-7L13 3a3.4 3.4 0 015 5l-8.5 8.5a1.7 1.7 0 01-2.5-2.5L14 7"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',send:'<path d="M4 4l17 8-17 8 3-8zM7 12h7"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14c2 3 6 3 8 0M9 9h.01M15 9h.01"/>',photo:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
hd:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9v6M10 9v6M6 12h4M14 9v6h1a3 3 0 000-6z"/>',video:'<rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 10l6-3v10l-6-3"/>',
doc:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/>',loc:'<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',con:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>'};
const label=m=>m.call?'📞 '+(m.call.video?'Video call':'Voice call'):m.img?'📷 Photo':m.aud?'🎤 Voice message':m.loc?'📍 Location':m.con?'👤 '+m.con.name:m.file?({image:'📷 Photo',video:'🎥 Video'}[m.file.kind]||'📄 '+m.file.name):'';
const size=n=>n>=1073741824?(n/1073741824).toFixed(2)+' GB':n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const dbp=new Promise((ok,no)=>{const r=indexedDB.open('st-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});dbp.catch(()=>{});
const idb=async(mode,fn)=>{const db=await dbp;return new Promise((ok,no)=>{const t=db.transaction('f',mode),r=fn(t.objectStore('f'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
const urls={},sending=new Set(),incoming={};let queue=Promise.resolve();
const dropFile=id=>{if(urls[id]){URL.revokeObjectURL(urls[id]);delete urls[id]}idb('readwrite',s=>s.delete(id)).catch(()=>{})};
const note=(id,t)=>{const e=document.querySelector('[data-id="'+id+'"] .fp');if(e)e.textContent=t};

async function sendFile(m){
 const c=conn,r=room,id=m.id;if(!c||!c.open||sending.has(id))return;sending.add(id);
 queue=queue.then(async()=>{
  const alive=()=>conn===c&&c.open&&room===r;if(!alive())return;
  const blob=await idb('readonly',s=>s.get(m.file.id));if(!blob)return toast('File is no longer on this device');
  c.send({type:'fstart',id,ts:m.ts,file:m.file,fwd:m.fwd?1:0,reply:m.reply&&{name:m.reply.name==='You'?me:'You',text:m.reply.text}});
  for(let o=0;o<blob.size;o+=CHUNK){
   while(alive()&&((c.dataChannel&&c.dataChannel.bufferedAmount>4e6)||c.bufferSize>50))await new Promise(k=>setTimeout(k,40));
   const data=await blob.slice(o,o+CHUNK).arrayBuffer();if(!alive())return;
   c.send({type:'fchunk',id,data});note(id,'Sending '+Math.floor(o/blob.size*100)+'%')}
  c.send({type:'fend',id});note(id,'')
 }).catch(()=>toast('Could not send the file')).finally(()=>sending.delete(id))}

async function receive(d){
 const id=String(d.id);
 if(d.type==='fstart'){
  const old=msgs.find(x=>x.id===id),f=d.file||{};
  if(old){send({type:'ack',id,st:old.read?2:1});return}
  if(!(f.size>=0&&f.size<=MAXF))return;
  incoming[id]={room,m:{id,ts:Math.min(+d.ts||Date.now(),Date.now()),text:'',me:0,st:0,fwd:d.fwd?1:0,reply:d.reply&&{name:d.reply.name==='You'?'You':other,text:String(d.reply.text||'').slice(0,300)},
   file:{id,name:String(f.name||'file').slice(0,200),size:f.size,mime:String(f.mime||'application/octet-stream').slice(0,100),kind:['image','video'].includes(f.kind)?f.kind:'doc'}},parts:[],big:[],n:0,tmp:0};
  return}
 const x=incoming[id];if(!x||x.room!==room)return;
 if(d.type==='fchunk'){const n=d.data.byteLength;x.n+=n;x.tmp+=n;
  if(x.n>x.m.file.size){delete incoming[id];return}
  x.parts.push(d.data);if(x.tmp>=16777216){x.big.push(new Blob(x.parts));x.parts=[];x.tmp=0}
  $('st').textContent='receiving '+Math.floor(x.n/(x.m.file.size||1)*100)+'%';return}
 delete incoming[id];status();
 if(x.n!==x.m.file.size)return;
 const blob=new Blob(x.big.concat(x.parts),{type:x.m.file.mime});
 try{await idb('readwrite',s=>s.put(blob,id))}catch(e){return toast('Not enough storage for this file')}
 if(x.room!==room)return;
 msgs.push(x.m);send({type:'ack',id,st:1});save();render();readAll()}

function card(icon,title,sub){const e=document.createElement('div');e.className='att';e.innerHTML=ico(AI[icon])+'<div><b></b><small></small></div>';e.querySelector('b').textContent=title;e.querySelector('small').textContent=sub;return e}
const link=(e,href,name)=>{const a=document.createElement('a');a.href=href;if(name)a.download=name;else{a.target='_blank';a.rel='noopener'}a.onclick=ev=>ev.stopPropagation();a.appendChild(e);return a};
async function showFile(m,box){
 const f=m.file;let u=urls[f.id];
 if(!u){const b=await idb('readonly',s=>s.get(f.id)).catch(()=>null);if(!b){box.textContent='File not available on this device';return}u=urls[f.id]=urls[f.id]||URL.createObjectURL(b)}
 box.textContent='';
 if(f.kind==='image'){const i=document.createElement('img');i.src=u;box.appendChild(i)}
 if(f.kind==='video'){const v=document.createElement('video');v.src=u;v.controls=true;v.playsInline=true;v.onclick=e=>e.stopPropagation();box.appendChild(v)}
 box.appendChild(link(card(f.kind==='doc'?'doc':f.kind==='video'?'video':'hd',f.name,size(f.size)+' · tap to save'),u,f.name))}
function decorate(){
 const box=$('msgs'),near=box.scrollHeight-box.scrollTop-box.clientHeight<200;
 msgs.forEach(m=>{
  if(m.del){if(m.file){dropFile(m.file.id);delete m.file}return}
  if(!m.file&&!m.loc&&!m.con)return;
  const b=box.querySelector('[data-id="'+m.id+'"]');if(!b)return;const w=document.createElement('div');
  if(m.loc)w.appendChild(link(card('loc','Location',m.loc.lat.toFixed(5)+', '+m.loc.lng.toFixed(5)),'https://www.google.com/maps?q='+m.loc.lat+','+m.loc.lng));
  if(m.con)w.appendChild(link(card('con',m.con.name,m.con.phone),'tel:'+m.con.phone.replace(/[^0-9+*#]/g,'')));
  if(m.file){const h=document.createElement('div');h.textContent='Loading…';const p=document.createElement('small');p.className='fp';w.append(h,p);showFile(m,h).then(()=>{if(near)box.scrollTop=box.scrollHeight})}
  b.insertBefore(w,b.querySelector('.t'))});
 if(near)box.scrollTop=box.scrollHeight}

async function addFile(f,kind){
 const r=room;
 if(f.size>MAXF)return toast('File must be 2 GB or smaller');
 const id='f'+Date.now()+(Math.random()*999|0);
 toast('Preparing file…');
 try{await idb('readwrite',s=>s.put(f,id))}catch(e){return toast('Not enough storage for this file')}
 if(room!==r)return dropFile(id);
 post({file:{id,name:f.name,size:f.size,mime:f.type,kind}})}
function choose(accept,fn){const i=document.createElement('input');i.type='file';i.accept=accept;i.multiple=true;i.onchange=()=>[...i.files].forEach(fn);i.click()}
function photo(f){const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);post({img:c.toDataURL('image/jpeg',.75)})};im.onerror=()=>toast('Could not read this image');im.src=u}
function location_(){if(!navigator.geolocation)return toast('Location is not supported');const r=room;toast('Getting location…');
 navigator.geolocation.getCurrentPosition(p=>{if(room===r)post({loc:{lat:p.coords.latitude,lng:p.coords.longitude}})},()=>toast('Location permission needed'),{enableHighAccuracy:true,timeout:15000})}
async function contact(){
 if(navigator.contacts&&navigator.contacts.select){try{const [c]=await navigator.contacts.select(['name','tel']);if(c&&c.tel&&c.tel[0])post({con:{name:(c.name&&c.name[0]||'Contact').slice(0,60),phone:c.tel[0].slice(0,30)}})}catch(e){}return}
 const n=(prompt('Contact name')||'').trim();if(!n)return;const p=(prompt('Phone number')||'').trim();if(p)post({con:{name:n.slice(0,60),phone:p.slice(0,30)}})}

function initMedia(){
 const css=document.createElement('style');css.textContent='.ic svg,.snd svg{display:block}.snd{display:grid;place-items:center}.ic{color:var(--mu)}#sheet{display:none;grid-template-columns:repeat(3,1fr);gap:16px 8px;margin:0 8px;padding:18px 10px;background:var(--in);border-radius:20px;box-shadow:0 2px 14px #0003}#sheet button{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;color:var(--mu)}#sheet i{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;color:#fff}.att{display:flex;gap:10px;align-items:center;background:#0001;border-radius:8px;padding:10px;margin:2px 0;color:var(--tx);min-width:200px}.att svg{flex:none}.att b{display:block;font-size:14px;word-break:break-word}.att small{color:var(--mu)}.m a{text-decoration:none}.m video{max-width:100%;max-height:300px;border-radius:6px;display:block}';
 document.head.appendChild(css);
 const sheet=document.createElement('div');sheet.id='sheet';$('emo').after(sheet);
 [['doc','Document','#7f66ff',()=>choose('*/*',f=>addFile(f,'doc'))],['photo','Photo','#007bfc',()=>choose('image/*',photo)],['hd','HD photo','#ff2e74',()=>choose('image/*',f=>addFile(f,'image'))],
  ['video','Video','#e26a00',()=>choose('video/*',f=>addFile(f,'video'))],['loc','Location','#06a860',location_],['con','Contact','#009de2',contact]].forEach(([ic,t,col,fn])=>{
  const b=document.createElement('button');b.innerHTML='<i style="background:'+col+'">'+ico(AI[ic])+'</i>'+t;b.onclick=()=>{sheet.style.display='none';fn()};sheet.appendChild(b)});
 $('ab').innerHTML=ico(AI.clip);$('eb').innerHTML=ico(AI.smile);
 $('ab').onclick=e=>{e.stopPropagation();sheet.style.display=sheet.style.display==='grid'?'none':'grid'};
 document.addEventListener('click',e=>{if(!sheet.contains(e.target))sheet.style.display='none'});
 const render0=render;render=()=>{render0();decorate()};
 const tx0=tx;tx=m=>{if(m.call)return;if(m.file)return void sendFile(m);if(m.loc||m.con)return send({type:'msg',id:m.id,ts:m.ts,text:'',loc:m.loc,con:m.con,fwd:m.fwd?1:0,reply:m.reply&&{name:m.reply.name==='You'?me:'You',text:m.reply.text}});tx0(m)};
 const data0=onData;onData=d=>{if(!d)return;
  if(/^f(start|chunk|end)$/.test(d.type)){lastRx=Date.now();receive(d);return}
  if(d.type==='ids'){const all=msgs,special=m=>m.file||m.loc||m.con||m.call;msgs=all.filter(m=>!special(m));try{data0(d)}finally{msgs=all}const h=new Set(d.ids);all.forEach(m=>{if(special(m)&&m.me&&!m.del&&!h.has(m.id))tx(m)});return}
  if(d.type==='msg'&&(d.loc||d.con)){const id=String(d.id),old=msgs.find(x=>x.id===id);if(old)return send({type:'ack',id,st:old.read?2:1});
   const m={id,ts:Math.min(+d.ts||Date.now(),Date.now()),text:'',me:0,st:0,fwd:d.fwd?1:0,reply:d.reply&&{name:d.reply.name==='You'?'You':other,text:String(d.reply.text||'').slice(0,300)}};
   if(d.loc&&Number.isFinite(d.loc.lat)&&Number.isFinite(d.loc.lng))m.loc={lat:d.loc.lat,lng:d.loc.lng};else if(d.con)m.con={name:String(d.con.name).slice(0,60),phone:String(d.con.phone).slice(0,30)};else return;
   msgs.push(m);send({type:'ack',id,st:1});save();render();readAll();return}
  data0(d)};
 $('clr').addEventListener('click',()=>{const ids=msgs.filter(m=>m.file).map(m=>m.file.id);setTimeout(()=>{if(!msgs.length)ids.forEach(dropFile)})},true);
 mic()}
