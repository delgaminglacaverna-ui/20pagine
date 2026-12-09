(async function(){
 const start=document.getElementById('start'),stopButton=document.getElementById('stop'),status=document.getElementById('status'),ads=document.getElementById('ads');
 const metal=document.body.dataset.mode==='metal';let context,running=false,interval,voices=[],generation=0;
 let adPool=[];if(!metal)try{const response=await fetch('/assets/chaos-ads.json');if(!response.ok)throw Error();adPool=await response.json();}catch{status.textContent='Pubblicità non disponibili.';}
 function ad(){if(!adPool.length)return;const media=adPool[Math.floor(Math.random()*adPool.length)],box=document.createElement('div');box.className='fake-ad';box.style.left=Math.random()*85+'%';box.style.top=Math.random()*85+'%';const title=document.createElement('small');title.textContent=media.label;let content;
 if(media.kind==='youtube'){content=document.createElement('iframe');content.title=media.label;content.tabIndex=-1;content.src='https://www.youtube.com/embed/'+encodeURIComponent(media.src)+'?autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist='+encodeURIComponent(media.src);content.allow='autoplay; encrypted-media';content.referrerPolicy='strict-origin-when-cross-origin';}
 else if(media.kind==='video'){content=document.createElement('video');content.src=media.src;content.muted=true;content.autoplay=true;content.loop=true;content.playsInline=true;}
 else{content=document.createElement('img');content.src=media.src;content.alt=media.label;}
 box.append(title,content);ads.append(box);if(ads.children.length>18)ads.firstElementChild.remove();}
 async function stop(){generation++;running=false;clearInterval(interval);for(const v of voices)try{v.stop();}catch{}voices=[];ads.replaceChildren();if(stopButton)stopButton.hidden=true;start.disabled=false;if(context){const old=context;context=null;await old.close().catch(()=>{});}if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});}
 async function begin(){if(running)return;running=true;const token=++generation;start.disabled=true;if(stopButton)stopButton.hidden=false;
 if(metal){const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC){status.textContent='Audio Web non supportato.';await stop();return;}
 try{context=new AC();await context.resume();if(token!==generation)return;
 const gain=context.createGain();gain.gain.value=.22;gain.connect(context.destination);const alarm=context.createOscillator();alarm.type='sawtooth';alarm.connect(gain);for(let n=0;n<120;n++){alarm.frequency.setValueAtTime(550,context.currentTime+n*.5);alarm.frequency.linearRampToValueAtTime(1050,context.currentTime+n*.5+.25);}alarm.start();voices.push(alarm);
 }catch(error){status.textContent='Avvio non riuscito: '+error.message;await stop();}return;}
 // The button page keeps its fullscreen gesture and the muted fake ads; the local sfx playback was removed.
 if(token!==generation)return;for(let i=0;i<12;i++)ad();interval=setInterval(ad,500);}
 start.addEventListener('click',()=>{if(!metal&&!running)document.documentElement.requestFullscreen?.().catch(()=>{status.textContent='Fullscreen non disponibile: esecuzione nella pagina.';});begin();});stopButton?.addEventListener('click',stop);
 document.addEventListener('keydown',event=>{if(event.key==='Escape')stop();});document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&running&&!metal)stop();});window.addEventListener('pagehide',stop);
 // Automatic alarm when permitted; a page gesture unlocks it otherwise.
 if(metal){const AC=window.AudioContext||window.webkitAudioContext;if(AC){const probe=new AC();const allowed=probe.state==='running';await probe.close();if(allowed)begin();else{const unlock=()=>{begin();document.removeEventListener('pointerdown',unlock);};document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',event=>{if(event.key==='Enter'&&!running)begin();});}}}
})();
