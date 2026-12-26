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

// ---- WhatsApp-style chat by email, stored in Firestore ----
function emailChat(u){
 const me=u.uid,names={};let myNick;const box=document.createElement('div'),subs=[];let msub,dead;
 box.style.cssText='position:fixed;inset:0;z-index:40;background:#efeae2;color:#111b21;display:flex;flex-direction:column;font-family:system-ui,sans-serif';
 document.body.appendChild(box);
 const el=(tag,css,text)=>{const e=document.createElement(tag);e.style.cssText=css||'';if(text)e.textContent=text;return e};
 const bar='display:flex;gap:10px;align-items:center;background:#008069;color:#fff;padding:calc(14px + env(safe-area-inset-top,0px)) 14px 14px';
 const btn='border:0;border-radius:20px;background:#00a884;color:#fff;padding:10px 16px;font-size:14px';
 const inp='flex:1;min-width:0;border:1px solid #ccc;border-radius:20px;padding:11px 14px;font-size:15px;background:#fff;color:#111b21';
 const fail=e=>alert(e.code==='permission-denied'?'Firestore rules are not published yet.':e.message);
 const start=()=>{
  if(dead)return;
  const db=firebase.firestore();
  // show the other person's nickname in an element
  const nick=(id,e)=>names[id]?e.textContent=names[id]:db.collection('users').doc(id).get().then(d=>e.textContent=names[id]=d.data().nick).catch(fail);
  const clean=v=>v.trim().toLowerCase(),valid=v=>/^[a-z0-9_]{3,20}$/.test(v);
  const choose=()=>{
   box.textContent='';
   const h=el('div',bar);h.append(el('b','','Choose your nickname'));
   const f=el('div','display:flex;gap:8px;padding:14px'),n=el('input',inp),ok=el('button',btn,'Save');
   n.placeholder='e.g. mustafa_20';n.maxLength=20;f.append(n,ok);
   box.append(h,el('div','padding:14px 14px 0;font-size:13px','3-20 letters, numbers or _. Friends add you with this name. It cannot be changed.'),f);
   ok.onclick=async()=>{const v=clean(n.value);if(!valid(v))return alert('Use 3-20 letters, numbers or _');
    try{
     if((await db.collection('nicks').doc(v).get()).exists)return alert('This nickname is taken');
     const b=db.batch();b.set(db.collection('nicks').doc(v),{uid:me});b.set(db.collection('users').doc(me),{nick:v});
     await b.commit();myNick=v;list();
    }catch(e){fail(e)}};
  };
  const list=()=>{
   if(msub)msub();box.textContent='';
   const h=el('div',bar),old=el('button',btn,'Old app'),out=el('button',btn,'Logout');
   h.append(el('b','flex:1;font-size:18px','Secret Talk'),old,out);
   old.onclick=()=>box.style.display='none';
   out.onclick=()=>firebase.auth().signOut().then(()=>location.reload());
   const add=el('div','display:flex;gap:8px;padding:10px'),to=el('input',inp),go=el('button',btn,'Chat');
   to.placeholder="Friend's nickname";add.append(to,go);
   go.onclick=async()=>{const v=clean(to.value);if(!valid(v))return alert("Enter your friend's nickname");
    try{const d=await db.collection('nicks').doc(v).get();
     if(!d.exists)return alert('No user with this nickname');
     const f=d.data().uid;if(f===me)return alert('That is your own nickname');
     const members=[me,f].sort();names[f]=v;
     await db.collection('chats').doc(members.join('|')).set({members},{merge:true});open(f);
    }catch(e){fail(e)}};
   const rows=el('div','flex:1;overflow:auto;background:#fff');
   box.append(h,el('div','padding:8px 14px;font-size:12px;color:#667781','Your nickname: '+myNick),add,rows);
   msub=db.collection('chats').where('members','array-contains',me).onSnapshot(q=>{
    rows.textContent='';
    q.docs.map(d=>d.data()).sort((x,y)=>(y.at||0)-(x.at||0)).forEach(c=>{
     const f=c.members.find(m=>m!==me),r=el('div','padding:14px;border-bottom:1px solid #eee');
     const title=el('b','display:block');nick(f,title);r.append(title,el('small','color:#667781',c.last||''));r.onclick=()=>open(f);rows.append(r)});
   },fail);
   subs[0]=msub;
  };
  const open=f=>{
   if(msub)msub();box.textContent='';
   const chat=db.collection('chats').doc([me,f].sort().join('|'));
   const h=el('div',bar),back=el('button',btn,'←');back.onclick=list;const title=el('b','');nick(f,title);h.append(back,title);
   const ms=el('div','flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:6px');
   const foot=el('div','display:flex;gap:8px;padding:8px'),t=el('input',inp),send=el('button',btn,'Send');
   t.placeholder='Type a message';t.maxLength=2000;foot.append(t,send);box.append(h,ms,foot);
   send.onclick=()=>{const text=t.value.trim();if(!text)return;t.value='';
    chat.collection('messages').add({from:me,text,ts:Date.now()}).then(()=>chat.update({last:text.slice(0,60),at:Date.now()})).catch(fail)};
   t.onkeydown=e=>{if(e.key==='Enter')send.onclick()};
   msub=chat.collection('messages').orderBy('ts').limitToLast(200).onSnapshot(q=>{
    ms.textContent='';
    q.forEach(d=>{const m=d.data(),mine=m.from===me;
     ms.append(el('div','max-width:80%;padding:8px 11px;border-radius:10px;white-space:pre-wrap;overflow-wrap:anywhere;align-self:'+(mine?'flex-end;background:#d9fdd3':'flex-start;background:#fff'),m.text))});
    ms.scrollTop=ms.scrollHeight},fail);
   subs[0]=msub;
  };
  db.collection('users').doc(me).get().then(d=>{if(dead)return;if(d.exists){myNick=d.data().nick;list()}else choose()}).catch(fail);
 };
 if(firebase.firestore)start();
 else{const sc=document.createElement('script');sc.src='https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js';
  sc.onload=start;sc.onerror=()=>alert('Chat did not load. Check internet and reopen.');document.head.appendChild(sc)}
 return()=>{dead=1;subs.forEach(x=>x());box.remove()};
}
