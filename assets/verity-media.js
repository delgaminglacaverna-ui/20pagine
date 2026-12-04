// Groq Orpheus Daniel speech and a request-spawned music disc.
(function(root){
 function intent(text){
  const t=text.toLowerCase().replace(/[’']/g,' ').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
  if(/\b(stop|ferma|fermare|spegni|interrompi|basta|pausa|pause)\b/.test(t)&&/\b(musica|canzone|brano|song|music|my gal)\b/.test(t))return 'stop';
  if(/^(stop|ferma|basta|pausa|pause)$/.test(t))return 'stop';
  if(/^(suona|suonami qualcosa|musica|una canzone|my gal|play something|play music|fammi ballare)$/.test(t))return 'play';
  if(/\b(suona|suonami|suonare|riproduci|riproducimi|riprodurre|metti|mettimi|mettere|avvia|ascoltare|ascoltiamo|sentire|senti|play|start)\b/.test(t)&&/\b(canzone|canzoni|musica|brano|disco|qualcosa|song|music|tune|my gal)\b/.test(t))return 'play';
  return null;
 }
 function chunks(text){
  let remaining=text.trim(),parts=[];
  while(remaining&&parts.length<10){
   let end=Math.min(200,remaining.length);
   if(end<remaining.length){const slice=remaining.slice(0,end),boundary=Math.max(slice.lastIndexOf('. ')+1,slice.lastIndexOf('! ')+1,slice.lastIndexOf('? ')+1);const space=slice.lastIndexOf(' ');if(boundary>70)end=boundary;else if(space>0)end=space;if(/[\uD800-\uDBFF]/.test(remaining[end-1]))end--;}
   parts.push(remaining.slice(0,end));remaining=remaining.slice(end).trimStart();
  }
  return parts;
 }
 function create({container,status,avatar,isAngry}){
  const toggle=document.getElementById('voice-toggle'),voiceStatus=document.getElementById('voice-status'),disc=document.getElementById('music-disc');
  let enabled=false,generation=0,controller=null,audio=null,objectURL=null,finish=null;
  function still(){avatar.classList.remove('speaking');avatar.src='https://verity-7178.vercel.app/images/verity'+(isAngry()?'-angry':'')+'.webp';}
  function release(){if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null;}if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}finish?.();finish=null;}
  function cancel(){generation++;controller?.abort();controller=null;release();still();}
  async function speak(text){
   cancel();if(!enabled)return;const current=generation;
   voiceStatus.textContent='Daniel · generazione audio…';
   try{
    for(const part of chunks(text)){
     if(current!==generation)return;controller=new AbortController();
     const response=await fetch('/api/verity-speech',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:part}),signal:controller.signal});
     if(!response.ok){const data=await response.json();throw Error(data.error||'Voce non disponibile.');}
     const blob=await response.blob();if(current!==generation)return;
     objectURL=URL.createObjectURL(blob);audio=new Audio(objectURL);audio.playbackRate=1.2;
     const playing=audio;avatar.classList.add('speaking');if(!isAngry())avatar.src='https://verity-7178.vercel.app/images/verity-talking.webp';
     await new Promise((resolve,reject)=>{finish=resolve;playing.onended=resolve;playing.onerror=()=>reject(Error('Riproduzione audio non riuscita.'));playing.play().catch(()=>reject(Error('Audio bloccato dal browser. Disattiva e riattiva la voce per riprovare.')));});
     if(current!==generation)return;release();
    }
    voiceStatus.textContent='Daniel · Groq Orpheus (inglese; pronuncia italiana non garantita).';
   }catch(error){if(current===generation)voiceStatus.textContent=error.message;}
   finally{if(current===generation){release();still();}}
  }
  toggle.disabled=false;toggle.textContent='Attiva voce Daniel';voiceStatus.textContent='Daniel · Groq Orpheus. Audio AI, modello inglese; quote e costi del tuo account Groq.';
  toggle.addEventListener('click',()=>{enabled=!enabled;toggle.setAttribute('aria-pressed',String(enabled));toggle.textContent=enabled?'Voce Daniel: attiva':'Attiva voce Daniel';if(enabled)speak('Ciao! Sono pronto.');else cancel();});
  function stop(){container.replaceChildren();container.hidden=true;if(disc){disc.hidden=true;disc.classList.remove('active');}}
  function play(){
   cancel();stop();container.hidden=false;
   if(disc){disc.hidden=false;disc.classList.add('active');}
   const frame=document.createElement('iframe');frame.title='My Gal — YouTube';frame.src='https://www.youtube-nocookie.com/embed/IjB1maCfgK4?autoplay=1';frame.allow='autoplay; encrypted-media';frame.referrerPolicy='strict-origin-when-cross-origin';frame.tabIndex=-1;container.append(frame);
   status.textContent='My Gal richiesta. Clicca il CD per fermarla. La riproduzione dipende da YouTube e dal blocco autoplay del browser.';
  }
  disc?.addEventListener('click',stop);
  root.addEventListener('pagehide',()=>{cancel();stop();});
  return {speak,cancel,stop,play};
 }
 root.VerityMedia={intent,chunks,create};
})(typeof window!=='undefined'?window:globalThis);
