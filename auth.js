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
 a.onAuthStateChanged(u=>{o.style.display=u?'none':'block';say('')});
});
