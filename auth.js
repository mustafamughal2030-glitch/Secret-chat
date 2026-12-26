// Firebase login gate: Email/Password + Google
addEventListener('DOMContentLoaded',()=>{
 const o=document.createElement('div');
 o.style.cssText='position:fixed;inset:0;z-index:50;background:#f0f2f5;overflow:auto;font-family:system-ui,sans-serif;color:#111b21';
 o.innerHTML=`<style>#ax input{width:100%;box-sizing:border-box;border:0;border-bottom:2px solid #00a884;background:none;color:#111b21;padding:13px;font-size:15px;margin-bottom:14px;outline:0}
 #ax button{font:inherit;cursor:pointer}#ax .l{display:block;border:0;background:none;color:#00a884;font-size:13px;padding:4px 0}
 #ax .b{width:100%;padding:13px;border-radius:30px;font-weight:600;margin-top:10px}</style>
 <div style="background:#008069;color:#fff;padding:40px 20px 70px"><b style="font-size:20px">✦ Secret Talk</b><div style="font-size:13px;margin-top:5px">Private chat for two</div></div>
 <div id="ax" style="background:#fff;border-radius:16px;box-shadow:0 8px 30px #0002;max-width:420px;width:calc(100% - 32px);box-sizing:border-box;margin:-34px auto 24px;padding:22px">
 <h2 style="margin:0 0 8px">Welcome</h2><p style="font-size:13px;color:#667781">Sign in with your email and password.</p>
 <input id="aem" type="email" placeholder="Email" autocomplete="email">
 <input id="apw" type="password" placeholder="Password" autocomplete="current-password">
 <button class="l" id="afp" style="margin-left:auto">Forgot password?</button>
 <button class="b" id="ain" style="border:0;background:#00a884;color:#fff">Continue</button>
 <button class="l" id="aup" style="margin:10px auto 0">New here? Create account</button>
 <div style="text-align:center;font-size:12px;color:#667781;margin:8px 0">──────── or ────────</div>
 <button class="b" id="ag" style="border:1px solid #ddd;background:#fff;color:#111b21"><b style="color:#4285f4;margin-right:8px">G</b>Continue with Google</button>
 <div id="amsg" style="font-size:13px;text-align:center;margin-top:10px">Loading...</div></div>`;
 document.body.appendChild(o);
 const q=s=>o.querySelector(s),say=t=>q('#amsg').textContent=t;
 if(!window.firebase)return say('Login files did not load. Check internet and reopen.');
 firebase.initializeApp({apiKey:'AIzaSyCE6Y-yTk3_evIyPrQ251NvLypTevM3I_Q',authDomain:'secret-talk-18d63.firebaseapp.com',projectId:'secret-talk-18d63',storageBucket:'secret-talk-18d63.firebasestorage.app',messagingSenderId:'446459854275',appId:'1:446459854275:web:6c9403aad34069bfb19176'});
 const a=firebase.auth();
 const run=p=>{say('Please wait...');p.catch(e=>say(e.message))};
 const em=()=>q('#aem').value.trim(),pw=()=>q('#apw').value;
 q('#ain').onclick=()=>run(a.signInWithEmailAndPassword(em(),pw()));
 q('#aup').onclick=()=>run(a.createUserWithEmailAndPassword(em(),pw()));
 q('#afp').onclick=()=>em()?run(a.sendPasswordResetEmail(em()).then(()=>say('If this account exists, a reset email has been sent.'))):say('Enter your email first');
 // APK: native Google account picker. Web: popup.
 const nat=window.Capacitor&&Capacitor.isNativePlatform()&&Capacitor.Plugins.FirebaseAuthentication;
 q('#ag').onclick=()=>{
  if(nat)return run(nat.signInWithGoogle().then(r=>a.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(r.credential.idToken))));
  if(/; wv\)/.test(navigator.userAgent))return say('Please install the latest APK to use Google login.');
  run(a.signInWithPopup(new firebase.auth.GoogleAuthProvider()));
 };
 const out=document.createElement('button');out.textContent='Logout';out.className='go';
 out.onclick=()=>a.signOut().then(()=>location.reload());
 document.querySelector('#start .card').appendChild(out);
 let stop=()=>{};
 a.onAuthStateChanged(async u=>{
  if(u&&!u.emailVerified){ // otherwise anyone could register someone else's email
   try{await u.sendEmailVerification()}catch(e){}
   await a.signOut();o.style.display='block';
   return say('Verification link sent. Open it in your email (check Spam), then press Continue.');
  }
  o.style.display=u?'none':'block';stop();
  if(u){say('');stop=emailChat(u)}
 });
});

// ---- Chat by nickname, stored in Firestore ----
function emailChat(u){
 const me=u.uid,names={},box=document.createElement('div');let myNick,dead,db,live=[];
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 const button=(cls,text,fn)=>{const b=el('button',cls,text);b.onclick=fn;return b};
 const field=(cls,hint)=>{const i=el('input',cls);i.placeholder=hint;return i};
 const stopLive=()=>{live.forEach(x=>x());live=[]};
 const fail=e=>alert(e.code==='permission-denied'?'Permission denied. Publish the latest Firestore rules.':e.message);
 const time=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
 const day=t=>{const d=new Date(t).toDateString();return d===new Date().toDateString()?'Today':d===new Date(Date.now()-864e5).toDateString()?'Yesterday':new Date(t).toLocaleDateString()};
 const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
 const css=el('style','',`
 #st{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;font-family:system-ui,sans-serif;--bg:#fff;--wall:#efeae2;--tx:#111b21;--mu:#667781;--ln:#e9edef;--in:#fff;--out:#d9fdd3;--hd:#008069;background:var(--bg);color:var(--tx)}
 #st.dk{--bg:#111b21;--wall:#0b141a;--tx:#e9edef;--mu:#8696a0;--ln:#222d34;--in:#202c33;--out:#005c4b;--hd:#202c33}
 #st .bar{display:flex;gap:8px;align-items:center;background:var(--hd);color:#fff;padding:calc(12px + env(safe-area-inset-top,0px)) 10px 12px}
 #st .bar b{flex:1;font-size:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #st button{font:inherit;cursor:pointer;border:0;background:none;color:inherit;padding:6px 8px}
 #st .go{background:#00a884;color:#fff;border-radius:22px;padding:10px 16px}
 #st input{flex:1;min-width:0;border:0;border-radius:22px;padding:11px 15px;font-size:15px;background:var(--in);color:var(--tx);box-shadow:0 0 0 1px var(--ln)}
 #st .row{display:flex;gap:8px;padding:8px}
 #st .scroll{flex:1;overflow:auto}
 #st .item{display:flex;gap:12px;align-items:center;padding:12px;border-bottom:1px solid var(--ln);cursor:pointer}
 #st .av{width:44px;height:44px;border-radius:50%;background:#00a884;color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px;flex:none;text-transform:uppercase}
 #st .bar .av{width:34px;height:34px;font-size:16px}
 #st .info{min-width:0;flex:1}#st .info b,#st .info small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #st small{color:var(--mu)}
 #st .msgs{flex:1;overflow:auto;background:var(--wall);padding:10px;display:flex;flex-direction:column;gap:4px}
 #st .m{max-width:82%;padding:7px 10px;border-radius:10px;background:var(--in);align-self:flex-start;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:0 1px 1px #0002}
 #st .m.mine{align-self:flex-end;background:var(--out)}
 #st .m small{float:right;font-size:11px;margin:6px 0 0 10px}#st .seen{color:#53bdeb}
 #st .day{align-self:center;background:var(--in);color:var(--mu);font-size:12px;padding:4px 10px;border-radius:8px;margin:6px}
 #st .emo{display:flex;flex-wrap:wrap;max-height:140px;overflow:auto}#st .emo button{font-size:24px}
 #st .sheet{position:fixed;inset:0;background:#0007;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;z-index:2}
 #st .pill{display:flex;background:var(--in);border-radius:30px;padding:4px 8px;box-shadow:0 4px 16px #0005}#st .pill button{font-size:24px;padding:6px}
 #st .menu{background:var(--in);border-radius:14px;width:230px;max-height:65vh;overflow:auto;padding:6px 0;box-shadow:0 4px 16px #0005}
 #st .menu button{display:flex;gap:14px;width:100%;padding:11px 18px;text-align:left}
 #st .quote{display:block;border-left:4px solid #00a884;background:#8882;border-radius:6px;padding:4px 8px;margin-bottom:4px;font-size:13px;max-height:40px;overflow:hidden}
 #st .strip{display:flex;align-items:center;gap:8px;padding:6px 12px;border-bottom:1px solid var(--ln);font-size:13px}#st .strip span{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
 #st .react{display:block;font-size:14px}`);
 box.id='st';if(store('st-dark')==='1')box.className='dk';document.body.append(css,box);
 // saved names are private to this phone; photos come from each user's profile
 const saved=()=>JSON.parse(store('st-names-'+me)||'{}');
 const nick=(id,done)=>(names[id]=names[id]||db.collection('users').doc(id).get().then(d=>d.data())).then(p=>done(saved()[id]||p.nick,p.photo,p.nick)).catch(fail);
 const face=(av,name,photo)=>{av.textContent=photo?'':name[0];if(photo&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(photo))av.style.background='url('+photo+') center/cover'};
 const when=t=>day(t)==='Today'?time(t):day(t);
 const setPhoto=()=>{const f=el('input');f.type='file';f.accept='image/*';
  f.onchange=()=>{if(!f.files[0])return;const img=new Image();
   img.onload=()=>{const c=document.createElement('canvas'),m=Math.min(img.width,img.height);c.width=c.height=160;
    c.getContext('2d').drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,160,160);URL.revokeObjectURL(img.src);
    db.collection('users').doc(me).update({photo:c.toDataURL('image/jpeg',.7)}).then(()=>{delete names[me];list()}).catch(fail)};
   img.onerror=()=>alert('This picture could not be opened');img.src=URL.createObjectURL(f.files[0])};
  f.click()};
 const clean=v=>v.trim().toLowerCase(),valid=v=>/^[a-z0-9_]{3,20}$/.test(v);
 const choose=()=>{
  box.textContent='';
  const h=el('div','bar');h.append(el('b','','Choose your nickname'));
  const f=el('div','row'),n=field('','e.g. mustafa_20');n.maxLength=20;
  f.append(n,button('go','Save',async()=>{const v=clean(n.value);if(!valid(v))return alert('Use 3-20 letters, numbers or _');
   try{
    if((await db.collection('nicks').doc(v).get()).exists)return alert('This nickname is taken');
    const b=db.batch();b.set(db.collection('nicks').doc(v),{uid:me});b.set(db.collection('users').doc(me),{nick:v});
    await b.commit();myNick=v;list();
   }catch(e){fail(e)}}));
  box.append(h,el('div','row','3-20 letters, numbers or _. No spaces. It cannot be changed.'),f);
 };
 const list=()=>{
  stopLive();box.textContent='';
  const h=el('div','bar');
  h.append(el('b','','Secret Talk'),
   button('','🌓',()=>store('st-dark',box.classList.toggle('dk')?'1':'0')),
   button('','Old app',()=>box.style.display='none'),
   button('','Logout',()=>firebase.auth().signOut().then(()=>location.reload())));
  const find=el('div','row'),q=field('','🔍 Search chats');find.append(q);
  const rows=el('div','scroll');
  const add=el('div','row'),to=field('',"New chat: friend's nickname");
  add.append(to,button('go','Chat',async()=>{const v=clean(to.value);if(!valid(v))return alert("Enter your friend's nickname (no spaces or @)");
   try{const d=await db.collection('nicks').doc(v).get();
    if(!d.exists)return alert('No user with this nickname');
    const f=d.data().uid;if(f===me)return alert('That is your own nickname');
    const members=[me,f].sort();
    await db.collection('chats').doc(members.join('|')).set({members},{merge:true});open(f);
   }catch(e){fail(e)}}));
  const myAv=el('div','av'),mineRow=el('div','item');mineRow.onclick=setPhoto;
  mineRow.append(myAv,el('small','','Your nickname: '+myNick+' · tap to set your photo'));nick(me,(n,p)=>face(myAv,myNick,p));
  box.append(h,find,rows,mineRow,add);
  const filter=()=>[...rows.children].forEach(r=>r.style.display=r.textContent.toLowerCase().includes(q.value.trim().toLowerCase())?'':'none');
  q.oninput=filter;
  live.push(db.collection('chats').where('members','array-contains',me).onSnapshot(s=>{
   rows.textContent='';
   s.docs.map(d=>d.data()).sort((x,y)=>(y.at||0)-(x.at||0)).forEach(c=>{
    const f=c.members.find(m=>m!==me),r=el('div','item'),av=el('div','av'),info=el('div','info'),title=el('b');
    nick(f,(n,p)=>{title.textContent=n;face(av,n,p);filter()});
    const last=el('small');
    if(c.lastFrom===me&&c.last)last.append(el('span',((c.seen||{})[f]||0)>=c.at?'seen':'','✓✓ '));
    last.append(document.createTextNode(c.last||''));info.append(title,last);r.append(av,info,el('small','',c.at?when(c.at):''));r.onclick=()=>open(f);rows.append(r)});
  },fail));
 };
 const open=f=>{
  stopLive();box.textContent='';
  const chat=db.collection('chats').doc([me,f].sort().join('|')),msgs=chat.collection('messages');
  let all=[],theirSeen=0,mySeen=0,editing=null;
  const h=el('div','bar'),av=el('div','av'),title=el('b');const header=()=>nick(f,(n,p)=>{title.textContent=n;face(av,n,p)});header();
  title.onclick=()=>nick(f,(n,p,real)=>{const v=prompt('Save name for @'+real+' (empty = use nickname)',n);if(v===null)return;
   const all=saved();if(v.trim())all[f]=v.trim().slice(0,30);else delete all[f];store('st-names-'+me,JSON.stringify(all));header()});
  const q=field('','Search in chat');let onlyStar=false;
  const find=el('div','row');find.style.display='none';
  const starred=button('','☆ Starred',()=>{onlyStar=!onlyStar;starred.textContent=onlyStar?'★ All':'☆ Starred';draw()});find.append(q,starred);
  h.append(button('','←',list),av,title,button('','🔍',()=>{find.style.display=find.style.display==='none'?'flex':'none'}));
  const ms=el('div','msgs'),sheet=el('div','sheet'),emo=el('div','emo'),foot=el('div','row'),t=field('','Message');t.maxLength=2000;
  sheet.style.display=emo.style.display='none';
  '😀 😂 🤣 😊 😍 😘 😎 🤔 😢 😭 😡 🙏 👍 👎 👏 🔥 ❤️ 💔 🎉 ✅'.split(' ').forEach(x=>emo.append(button('',x,()=>t.value+=x)));
  const stars=()=>JSON.parse(store('st-stars-'+me)||'[]');
  const preview=()=>{const l=all[all.length-1];return chat.update({last:l?l.text.slice(0,60):'',at:l?l.ts:Date.now(),lastFrom:l?l.from:me})};
  let reply=null,pin=null;const pinBar=el('div','strip'),replyBar=el('div','strip');pinBar.style.display=replyBar.style.display='none';
  const strip=(bar,text,done)=>{bar.textContent='';bar.style.display=text?'flex':'none';if(text)bar.append(el('span','',text),button('','✖',done))};
  const setReply=m=>{reply=m?{text:m.text.slice(0,100)}:null;strip(replyBar,m&&'↩ '+reply.text,()=>setReply(null))};
  const close=()=>sheet.style.display='none';
  sheet.onclick=e=>{if(e.target===sheet)close()};
  const hidden=()=>JSON.parse(store('st-hidden-'+me)||'[]');
  const forward=async m=>{
   try{const found=await db.collection('chats').where('members','array-contains',me).get();
    sheet.textContent='';sheet.style.display='flex';const menu=el('div','menu');menu.append(el('div','row','Forward to'));
    found.docs.map(d=>d.data()).forEach(c=>{const id=c.members.find(x=>x!==me),b=button('','',()=>{close();const ts=Date.now(),to=db.collection('chats').doc(c.members.join('|'));
      to.collection('messages').add({from:me,text:m.text,ts,forwarded:true}).then(()=>to.update({last:m.text.slice(0,60),at:ts,lastFrom:me})).catch(fail)});
     nick(id,n=>b.textContent=n);menu.append(b)});
    sheet.append(menu);
   }catch(e){fail(e)}};
  const actions=m=>{
   sheet.textContent='';sheet.style.display='flex';const mine=m.from===me,has=stars().includes(m.id),pinned=pin&&pin.id===m.id;
   const react=x=>{close();msgs.doc(m.id).update({['reacts.'+me]:(m.reacts||{})[me]===x?'':x}).catch(fail)};
   const pill=el('div','pill'),menu=el('div','menu');
   ['👍','❤️','😂','😮','😢','🙏'].forEach(x=>pill.append(button('',x,()=>react(x))));
   const item=(icon,label,fn)=>menu.append(button('',icon+'  '+label,()=>{close();fn()}));
   if(mine)item('ⓘ','Message info',()=>alert('Sent: '+new Date(m.ts).toLocaleString()+'\n'+(m.pending?'Not sent yet':theirSeen>=m.ts?'Seen':'Sent, not seen yet')));
   item('↩','Reply',()=>{setReply(m);t.focus()});
   item('⧉','Copy',()=>navigator.clipboard&&navigator.clipboard.writeText(m.text));
   item('↪','Forward',()=>forward(m));
   item('📌',pinned?'Unpin':'Pin',()=>chat.update({pin:pinned?null:{id:m.id,text:m.text.slice(0,100)}}).catch(fail));
   item(has?'★':'☆',has?'Unstar':'Star',()=>{const v=stars();store('st-stars-'+me,JSON.stringify(has?v.filter(x=>x!==m.id):[...v,m.id]));draw()});
   if(mine)item('✎','Edit',()=>{editing=m.id;t.value=m.text;t.focus()});
   item('🗑',mine?'Delete for everyone':'Delete for me',()=>{if(!confirm('Delete this message?'))return;
    if(!mine){store('st-hidden-'+me,JSON.stringify([...hidden(),m.id]));return draw()}
    msgs.doc(m.id).delete().catch(fail);all=all.filter(x=>x.id!==m.id);preview().catch(fail);if(pinned)chat.update({pin:null}).catch(fail)});
   sheet.append(pill,menu);
  };
  const draw=()=>{
   const word=q.value.trim().toLowerCase(),s=stars(),gone=hidden();ms.textContent='';let last='';
   all.filter(m=>!gone.includes(m.id)&&m.text.toLowerCase().includes(word)&&(!onlyStar||s.includes(m.id))).forEach(m=>{
    if(day(m.ts)!==last)ms.append(el('div','day',last=day(m.ts)));
    const mine=m.from===me,b=el('div',mine?'m mine':'m');
    if(m.forwarded)b.append(el('small','react','↪ Forwarded'));
    if(m.reply)b.append(el('span','quote',m.reply.text));
    b.append(document.createTextNode(m.text));
    const meta=el('small','',(s.includes(m.id)?'★ ':'')+(m.edited?'edited ':'')+time(m.ts));
    if(mine)meta.append(el('span',theirSeen>=m.ts?'seen':'',m.pending?' 🕓':theirSeen>=m.ts?' ✓✓':' ✓'));
    b.append(meta);
    const re=Object.values(m.reacts||{}).filter(Boolean);if(re.length)b.append(el('span','react',re.join(' ')));
    b.onclick=()=>actions(m);b.oncontextmenu=e=>{e.preventDefault();actions(m)};ms.append(b)});
  };
  q.oninput=draw;
  const markSeen=()=>{if(document.hidden||box.style.display==='none')return;
   const l=all.filter(m=>m.from!==me).pop();if(l&&l.ts>mySeen){mySeen=l.ts;chat.update({['seen.'+me]:l.ts}).catch(()=>{})}};
  const send=()=>{const text=t.value.trim();if(!text)return;t.value='';emo.style.display='none';
   if(editing){const id=editing;editing=null;const isLast=all.length&&all[all.length-1].id===id;
    msgs.doc(id).update({text,edited:true}).catch(fail);if(isLast)chat.update({last:text.slice(0,60)}).catch(fail);return}
   const ts=Date.now(),extra=reply?{reply}:{};setReply(null);msgs.add({from:me,text,ts,...extra}).catch(fail);chat.update({last:text.slice(0,60),at:ts,lastFrom:me}).catch(fail)};
  t.onkeydown=e=>{if(e.key==='Enter')send()};
  foot.append(button('','😊',()=>emo.style.display=emo.style.display==='none'?'flex':'none'),t,button('go','➤',send));
  box.append(h,find,pinBar,ms,sheet,emo,replyBar,foot);
  live.push(chat.onSnapshot(d=>{const seen=(d.data()||{}).seen||{};theirSeen=seen[f]||0;pin=(d.data()||{}).pin||null;strip(pinBar,pin&&'📌 '+pin.text,()=>chat.update({pin:null}).catch(fail));mySeen=Math.max(mySeen,seen[me]||0);draw();markSeen()},fail));
  live.push(msgs.orderBy('ts').limitToLast(300).onSnapshot({includeMetadataChanges:true},s=>{
   const atEnd=ms.scrollHeight-ms.scrollTop-ms.clientHeight<80,first=!all.length;
   all=s.docs.map(d=>({id:d.id,pending:d.metadata.hasPendingWrites,...d.data()}));draw();markSeen();
   if(atEnd||first)ms.scrollTop=ms.scrollHeight},fail));
 };
 const start=()=>{
  if(dead)return;db=firebase.firestore();
  db.collection('users').doc(me).get().then(d=>{if(dead)return;if(d.exists){myNick=d.data().nick;list()}else choose()}).catch(fail);
 };
 if(firebase.firestore)start();
 else{const sc=document.createElement('script');sc.src='https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js';
  sc.onload=start;sc.onerror=()=>alert('Chat did not load. Check internet and reopen.');document.head.appendChild(sc)}
 return()=>{dead=1;stopLive();box.remove();css.remove()};
}
