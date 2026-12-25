// v3.9: chat password, edit message, starred list, disappearing messages, app lock
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){return null}};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),rnd=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
async function derive(secret,salt){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(secret),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode(salt),iterations:200000,hash:'SHA-256'},k,256))}
function initFeatures(){
 // --- chat password: nothing is shared until both sides prove they know it
 const wire0=wire;
 wire=c=>{const r=room,pw=ls('st-pw-'+r);if(!pw)return wire0(c);
  const n=rnd(),mine=isHost?'h':'g',theirs=isHost?'g':'h',proof=(x,role)=>derive(pw,r+':'+x+':'+role);let okThem=0,okMe=0,done=0;
  const auth=async d=>{if(done||!d||room!==r)return;
   if(d.type==='a1')c.send({type:'a2',p:await proof(String(d.n),mine)});
   else if(d.type==='a2'){if(d.p===await proof(n,theirs)){okThem=1;c.send({type:'a3'})}else{toast('Chat password does not match');c.close()}}
   else if(d.type==='a3')okMe=1;
   if(okThem&&okMe&&!done){done=1;c.off('data',auth);wire0(c);c.emit('open')}};
  c.on('data',auth);c.on('open',()=>c.send({type:'a1',n}))};
 const call0=onCall;onCall=c=>{if(ls('st-pw-'+room)&&(!conn||c.peer!==conn.peer))return c.close();call0(c)};
 function setPw(){const v=prompt('Chat password (both people must set the same one, 8+ characters). Leave empty to remove.');if(v===null)return;
  if(v&&v.length<8)return toast('Use at least 8 characters');ls('st-pw-'+room,v||null);toast(v?'Password set':'Password removed');
  if(conn){conn.close();conn=null}begin(1)}
 // --- disappearing messages
 const disOf=r=>{try{return JSON.parse(ls('st-dis-'+r))||{}}catch(e){return{}}};
 const expire=(a,r)=>{const s=disOf(r),now=Date.now();return a.filter(m=>{if(s.v&&!m.exp&&m.ts>=s.at)m.exp=m.ts+s.v;if(m.exp&&m.exp<=now){if(m.file)dropFile(m.file.id);return false}return true})};
 function setDis(){const cur=disOf(room).v||0,v=prompt('Delete new messages after how many hours? (0 = off, 24 = 1 day, 168 = 1 week)',cur/36e5);if(v===null)return;
  const h=Number(v);if(!(h>=0&&h<=2160))return toast('Enter 0 to 2160');const s={v:Math.round(h*36e5),at:Date.now()};ls('st-dis-'+room,JSON.stringify(s));send({type:'dis',...s});toast(h?'Disappearing messages on':'Disappearing messages off')}
 setInterval(()=>{chats().forEach(c=>{if(c.room===loaded)return;try{const a=JSON.parse(ls('st-'+c.room)||'[]'),b=expire(a,c.room);if(a.length!==b.length)ls('st-'+c.room,JSON.stringify(b))}catch(e){}});
  if(loaded&&loaded===room){const b=expire(msgs,room);if(b.length!==msgs.length){msgs=b;save();render()}}},5000);
 // --- edit + render marks
 const render0=render;render=()=>{if(room&&loaded===room){const n=msgs.length;msgs=expire(msgs,room);if(n!==msgs.length)save()}render0();
  msgs.forEach(m=>{if(!m.ed||m.del)return;const t=$('msgs').querySelector('[data-id="'+m.id+'"] .t');if(t)t.prepend('edited ')})};
 const sendEdit=m=>send({type:'edit',id:m.id,text:m.text});
 const data0=onData;onData=d=>{if(!d)return;
  if(d.type==='edit'){const m=msgs.find(x=>x.id===d.id&&!x.me&&!x.del);if(m&&typeof d.text==='string'&&m.text!==d.text){m.text=d.text.slice(0,2000);m.ed=1;save();render()}return}
  if(d.type==='dis'){if(+d.at>(disOf(room).at||0)&&d.v>=0){ls('st-dis-'+room,JSON.stringify({v:+d.v,at:+d.at}));render()}return}
  data0(d);
  if(d.type==='hello'){msgs.forEach(m=>{if(m.me&&m.ed&&!m.del)sendEdit(m)});const s=disOf(room);if(s.at)send({type:'dis',...s})}};
 const menu0=openMenu;openMenu=(m,e,mode)=>{menu0(m,e,mode);if(mode||!m.me||m.del||!m.text)return;
  const mn=$('menu'),d=document.createElement('div');d.className='i';d.innerHTML='<b>✎</b><span>Edit</span>';
  d.onclick=()=>{const v=prompt('Edit message',m.text);if(v&&v.trim()&&v.trim()!==m.text){m.text=v.trim().slice(0,2000);m.ed=1;sendEdit(m);save();render()}};mn.appendChild(d);
  mn.style.top=Math.max(4,Math.min(parseFloat(mn.style.top),mn.offsetParent.clientHeight-mn.offsetHeight-10))+'px'};
 // --- starred list
 function starred(){const p=document.createElement('div');p.style.cssText='position:fixed;inset:0;z-index:93;background:var(--pn);color:var(--tx);overflow:auto';
  p.innerHTML='<div class="bar"><button style="font-size:22px">←</button><b>Starred messages</b></div>';p.querySelector('button').onclick=()=>p.remove();
  chats().forEach(c=>{let a=[];try{a=JSON.parse(ls('st-'+c.room)||'[]')}catch(e){}a.filter(m=>m.star&&!m.del).forEach(m=>{const d=document.createElement('div');d.className='srow';d.innerHTML='<div><small></small><span></span></div>';
   d.querySelector('small').textContent=cname(c.room)+' · '+fa(m.ts);d.querySelector('span').textContent=m.text||label(m);d.onclick=()=>{p.remove();openChat(c.room)};p.appendChild(d)})});
  if(p.children.length===1)p.insertAdjacentHTML('beforeend','<div class="emp">No starred messages yet</div>');document.body.appendChild(p)}
 // --- app lock
 function lock(){const saved=ls('st-lock');if(!saved||$('lock'))return;const[salt,h]=saved.split(':'),o=document.createElement('div');o.id='lock';
  o.style.cssText='position:fixed;inset:0;z-index:100;background:var(--pn);display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center';
  o.innerHTML='<b>🔒 Secret Talk is locked</b><input type="password" inputmode="numeric" placeholder="PIN" style="padding:12px;border-radius:12px;border:1px solid #8886;text-align:center"><button class="go" style="padding:11px 30px">Unlock</button>';
  const i=o.querySelector('input'),go1=async()=>{if(await derive(i.value,salt)===h)o.remove();else{i.value='';toast('Wrong PIN')}};
  o.querySelector('button').onclick=go1;i.onkeydown=e=>{if(e.key==='Enter')go1()};document.body.appendChild(o)}
 async function setLock(){if(ls('st-lock')){if(confirm('Turn app lock off?')){ls('st-lock',null);toast('App lock off')}return}
  const v=prompt('New PIN (4+ digits). If you forget it, you must clear the app data.');if(v===null)return;if(!/^\d{4,}$/.test(v))return toast('PIN must be 4 or more digits');
  const s=rnd();ls('st-lock',s+':'+await derive(v,s));toast('App lock on')}
 lock();let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(hid&&Date.now()-hid>60000)lock()});
 // --- menus
 const item=(text,f)=>{const d=[...$('menu').children].find(x=>x.textContent===text);if(d){d.onclick=f;d.style.opacity=1}return d};
 const lm0=$('lm').onclick;$('lm').onclick=e=>{lm0(e);item('Starred',starred);const d=item('Linked devices',()=>{});if(d){d.lastChild.textContent='App lock';d.onclick=setLock}};
 const cm0=$('cmn').onclick;$('cmn').onclick=e=>{cm0(e);item('Disappearing messages',setDis);const d=item('Unmute notifications',setPw);if(d)d.lastChild.textContent='Chat password'};
}
