// Firebase login gate: Email/Password + Google
addEventListener('DOMContentLoaded',()=>{
 const o=document.createElement('div');
 o.style.cssText='position:fixed;inset:0;z-index:50;background:#008069;display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui';
 o.innerHTML=`<div style="background:#fff;color:#111;border-radius:16px;padding:22px;width:100%;max-width:340px;display:flex;flex-direction:column;gap:10px">
 <h2 style="margin:0;text-align:center">Secret Talk</h2>
 <input id="aem" type="email" placeholder="Email" autocomplete="email">
 <input id="apw" type="password" placeholder="Password (6+ characters)" autocomplete="current-password">
 <button id="ain">Login</button><button id="aup">Create Account</button>
 <button id="ag">Continue with Google</button><button id="afp">Forgot Password?</button>
 <div id="amsg" style="font-size:13px;text-align:center;min-height:18px">Loading...</div></div>`;
 o.querySelectorAll('input,button').forEach(e=>e.style.cssText='padding:12px;border-radius:10px;border:1px solid #ccc;font-size:15px;background:#fff;color:#111');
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
 // Google blocks sign-in inside Android WebView
 if(/; wv\)/.test(navigator.userAgent))q('#ag').style.display='none';
 q('#ag').onclick=()=>run(a.signInWithPopup(new firebase.auth.GoogleAuthProvider()));
 const out=document.createElement('button');out.textContent='Logout';out.className='go';
 out.onclick=()=>a.signOut().then(()=>location.reload());
 document.querySelector('#start .card').appendChild(out);
 a.onAuthStateChanged(u=>{o.style.display=u?'none':'flex';say('')});
});
