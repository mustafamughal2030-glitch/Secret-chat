// Call bubbles, voice-note player, recording bars, sounds, screen share
let AC;const ac=()=>(AC=AC||new AudioContext());
function beep(f,d,at=0){const c=ac(),o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d)}
const peaks={},mmss=s=>(s/60|0)+':'+String(s%60|0).padStart(2,'0');
async function wave(src){if(!peaks[src]){const b=await ac().decodeAudioData(await(await fetch(src)).arrayBuffer()),d=b.getChannelData(0),n=36,w=d.length/n|0,p=[];for(let i=0;i<n;i++){let x=0;for(let j=i*w;j<(i+1)*w;j+=50)x=Math.max(x,Math.abs(d[j]));p.push(x)}const top=Math.max(...p,.01);peaks[src]={p:p.map(x=>x/top),dur:b.duration}}return peaks[src]}
let playing;
function player(m,a){const v=document.createElement('div');v.className='vn';v.innerHTML='<span class="va"><span></span><i>'+ico(AI.mic)+'</i></span><button>▶</button><div><div class="vw"></div><small>0:00</small></div>';
 const pic=m.me&&localStorage.getItem('st-pic'),face=v.querySelector('.va span');if(pic)face.style.backgroundImage='url("'+pic+'")';else face.textContent=((m.me?me:other)||'?')[0].toUpperCase();
 const btn=v.querySelector('button'),w=v.querySelector('.vw'),t=v.querySelector('small');
 wave(m.aud).then(r=>{t.textContent=mmss(r.dur);r.p.forEach(x=>{const s=document.createElement('s');s.style.height=3+x*22+'px';w.appendChild(s)})}).catch(()=>a.hidden=false);
 a.ontimeupdate=()=>{const d=peaks[m.aud]?.dur||1,k=a.currentTime/d;[...w.children].forEach((s,i)=>s.className=i<k*w.children.length?'on':'');t.textContent=mmss(a.currentTime)};
 a.onplay=()=>{if(playing&&playing!==a)playing.pause();playing=a;btn.textContent='❚❚'};a.onpause=()=>btn.textContent='▶';
 v.onclick=e=>{if(e.target===btn){e.stopPropagation();a.paused?a.play():a.pause()}};a.hidden=true;a.before(v)}
function initExtras(){
 const st=document.createElement('style');st.textContent='.vn{display:flex;align-items:center;gap:9px;min-width:240px}.va{position:relative}.va span{width:46px;height:46px;border-radius:50%;background:#6b7c85 center/cover;color:#fff;display:grid;place-items:center;font-weight:700}.va i{position:absolute;right:-4px;bottom:-4px;color:var(--tick)}.va svg{width:18px;height:18px}.vn button{font-size:18px;width:26px;padding:0}.vw{display:flex;align-items:center;gap:2px;height:28px}.vw s{width:3px;border-radius:2px;background:var(--mu);opacity:.55}.vw s.on{background:var(--tick);opacity:1}.vn small{color:var(--mu);font-size:11px}#recbar{display:none;position:absolute;left:8px;right:62px;bottom:max(8px,env(safe-area-inset-bottom));height:46px;border-radius:24px;background:var(--in);align-items:center;gap:2px;padding:0 14px;overflow:hidden}#recbar b{color:#e53935;margin-right:8px}#recbar s{width:3px;flex:none;border-radius:2px;background:var(--mu)}.cmp{position:relative}';
 document.head.appendChild(st);
 const seen=new Set();let seenRoom='';
 const render0=render;render=()=>{render0();
  if(seenRoom!==room){seenRoom=room;msgs.forEach(m=>seen.add(m.id))}
  msgs.forEach(m=>{if(!seen.has(m.id)){seen.add(m.id);if(!m.me&&!m.call&&Date.now()-m.ts<60000){beep(880,.12);beep(1175,.15,.1)}}
   if(m.del)return;const b=$('msgs').querySelector('[data-id="'+m.id+'"]');if(!b)return;
   if(m.aud){const a=b.querySelector('audio');if(a)player(m,a)}
   if(m.call){const c=m.call,e=card('doc',c.video?'Video call':'Voice call',c.dur?(c.dur<60?c.dur+' seconds':Math.round(c.dur/60)+' minute'+(c.dur<90?'':'s')):c.missed?'Missed':'No answer');
    e.querySelector('svg').outerHTML=ico('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>'+(m.me?'<path d="M14 10l6-6M15 4h5v5"/>':'<path d="M20 4l-6 6M14 5v5h5"/>'));
    e.onclick=ev=>{ev.stopPropagation();startCall(c.video)};b.insertBefore(e,b.querySelector('.t'))}})};
 const post0=post;post=p=>{post0(p);beep(620,.08)};
 const log0=logCall;logCall=()=>{const c=cur;log0();if(!c||c.room!==room)return;const dur=c.t0?Math.round((Date.now()-c.t0)/1000):0;
  addMsg({me:c.dir==='out'?1:0,st:2,read:1,call:{video:c.video,dur,missed:c.dir==='in'&&!dur}})};
 addEventListener('pointerdown',()=>ac().resume());
 setInterval(()=>{if($('cin').style.display==='flex'){beep(950,.35);beep(950,.35,.45)}else if(call&&cur&&cur.dir==='out'&&!cur.t0)beep(440,.9)},2000);
 const bar=document.createElement('div');bar.id='recbar';document.querySelector('.cmp').appendChild(bar);
 let an,t0,was=false;
 setInterval(()=>{const on=!!rec&&rec.state==='recording';
  if(on!==was){was=on;beep(on?700:500,.1);bar.style.display=on?'flex':'none';if(on){t0=Date.now();an=ac().createAnalyser();an.fftSize=256;ac().createMediaStreamSource(rec.stream).connect(an);bar.innerHTML='<b></b>'}}
  if(!on)return;const d=new Uint8Array(an.fftSize);an.getByteTimeDomainData(d);const s=document.createElement('s');s.style.height=3+Math.min(30,Math.max(...d.map(x=>Math.abs(x-128)))/2)+'px';bar.appendChild(s);
  while(bar.children.length>45)bar.children[1].remove();bar.firstChild.textContent='● '+mmss((Date.now()-t0)/1000)},100);
 const sh=document.createElement('button');sh.className='cb';sh.id='csh';sh.title='Share screen';sh.innerHTML=ico('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 14V8M9 11l3-3 3 3M8 21h8"/>');$('cmu').before(sh);
 sh.onclick=async()=>{if(!navigator.mediaDevices.getDisplayMedia)return toast('Screen share is not supported on this device');
  const s=call&&call.peerConnection&&call.peerConnection.getSenders().find(x=>x.track&&x.track.kind==='video');if(!s)return toast('Start a video call to share your screen');
  try{const cam=lstream.getVideoTracks()[0],scr=(await navigator.mediaDevices.getDisplayMedia({video:true})).getVideoTracks()[0];await s.replaceTrack(scr);sh.classList.add('off');
   const stop=()=>{scr.stop();s.replaceTrack(cam).catch(()=>{});sh.classList.remove('off');sh.onclick=share};const share=sh.onclick;sh.onclick=stop;scr.onended=stop;
   const end0=$('cen').onclick;$('cen').onclick=e=>{stop();$('cen').onclick=end0;end0(e)}}catch(e){}}}
