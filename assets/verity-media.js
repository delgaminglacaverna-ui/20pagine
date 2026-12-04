// Groq Orpheus Daniel speech and a request-spawned music disc.
(function(root){
 function intent(text,{hasSong=false}={}){
  const t=text.toLowerCase().replace(/[’']/g,' ').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
  if(/\b(stop|ferma|fermare|spegni|interrompi|basta|pausa|pause)\b/.test(t)&&/\b(musica|canzone|brano|song|music|my gal)\b/.test(t))return 'stop';
  if(/^(stop|ferma|basta|pausa|pause)$/.test(t))return 'stop';
  if(hasSong&&/^(?:(?:(?:please|can you|could you) )?(?:play|sing|start|replay|restart|put on|suona|riproduci|rimetti)(?: it| that| the song| the music| la canzone| la musica)?(?: again| ancora| di nuovo)?(?: please)?|again|ancora|di nuovo)$/.test(t))return 'play';
  if(/^(suona|suonami qualcosa|musica|una canzone|my gal|play something|play music|fammi ballare)$/.test(t))return 'play';
  if(/\b(suona|suonami|suonare|riproduci|riproducimi|riprodurre|metti|mettimi|mettere|avvia|ascoltare|ascoltiamo|sentire|senti|play|start|make|create|compose|write|sing|generate|perform|crea|creami|componi|scrivi|canta|cantami|genera)\b/.test(t)&&/\b(canzone|canzoni|musica|brano|disco|qualcosa|song|music|tune|my gal)\b/.test(t))return 'play';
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
  const disc=document.getElementById('music-disc');
  let generation=0,controller=null,audio=null,objectURL=null,finish=null;
  function still(){avatar.classList.remove('speaking');avatar.src='https://verity-7178.vercel.app/images/verity'+(isAngry()?'-angry':'')+'.webp';}
  function release(){if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null;}if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}finish?.();finish=null;}
  function cancel(){generation++;controller?.abort();controller=null;release();still();}
  async function prepareSpeech(text){
   cancel();const current=generation,blobs=[];
   for(const part of chunks(text)){
    if(current!==generation)throw new Error('Speech cancelled.');controller=new AbortController();
    const requestController=controller;const timeout=setTimeout(()=>requestController.abort(),25000);
    try{
    const response=await fetch('/api/verity-speech',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:part}),signal:controller.signal});
    if(!response.ok){const data=await response.json();throw Error(data.error||'Voice unavailable.');}
    blobs.push(await response.blob());
    }finally{clearTimeout(timeout);}
   }
   if(current!==generation)throw new Error('Speech cancelled.');
   let used=false;
   return async function playback(){
    if(used||current!==generation)return;used=true;
    try{
     for(const blob of blobs){
      if(current!==generation)return;
      objectURL=URL.createObjectURL(blob);audio=new Audio(objectURL);audio.playbackRate=1.2;
      const playing=audio;avatar.classList.add('speaking');if(!isAngry())avatar.src='https://verity-7178.vercel.app/images/verity-talking.webp';
      await new Promise((resolve,reject)=>{finish=resolve;playing.onended=resolve;playing.onerror=()=>reject(Error('Audio playback failed.'));playing.play().catch(()=>reject(Error('Audio blocked by your browser. Allow sound for this site and send another message.')));});
      if(current!==generation)return;release();
     }
    }catch(error){if(current===generation)status.textContent=error.message;}
    finally{blobs.length=0;if(current===generation){release();still();}}
   };
  }
  async function speak(text){try{const playback=await prepareSpeech(text);await playback();}catch(error){status.textContent=error.message;}}
  function stop(){container.replaceChildren();container.hidden=true;if(disc){disc.hidden=true;disc.classList.remove('active');}}
  function play(){
   cancel();stop();container.hidden=false;
   if(disc){disc.hidden=false;disc.classList.add('active');}
   const frame=document.createElement('iframe');frame.title='My Gal — YouTube';frame.src='https://www.youtube-nocookie.com/embed/IjB1maCfgK4?autoplay=1';frame.allow='autoplay; encrypted-media';frame.referrerPolicy='strict-origin-when-cross-origin';frame.tabIndex=-1;container.append(frame);
   status.textContent='';
  }
  disc?.addEventListener('click',stop);
  root.addEventListener('pagehide',()=>{cancel();stop();});
  return {speak,prepareSpeech,cancel,stop,play};
 }
 root.VerityMedia={intent,chunks,create};
})(typeof window!=='undefined'?window:globalThis);
