// Browser Daniel is device-dependent; this does not bundle JE's unidentified voice model.
(function(root){
 function intent(text){
  const t=text.toLowerCase().replace(/[’']/g,' ').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
  if(/\b(stop|ferma|fermare|spegni|interrompi|basta|pausa|pause)\b/.test(t)&&/\b(musica|canzone|brano|song|music|my gal)\b/.test(t))return 'stop';
  if(/^(stop|ferma|basta|pausa|pause)$/.test(t))return 'stop';
  if(/\b(suona|suonare|riproduci|riprodurre|metti|mettere|avvia|ascoltare|ascoltiamo|play|start)\b/.test(t)&&/\b(canzone|musica|brano|song|music|my gal)\b/.test(t))return 'play';
  return null;
 }
 function create({container,status,avatar,isAngry}){
  const synth=root.speechSynthesis,toggle=document.getElementById('voice-toggle'),voiceStatus=document.getElementById('voice-status');
  let daniel=null,enabled=false;
  function still(){avatar.classList.remove('speaking');avatar.src='https://verity-7178.vercel.app/images/verity'+(isAngry()?'-angry':'')+'.webp';}
  function cancel(){synth?.cancel();still();}
  function voices(){daniel=synth?.getVoices().find(v=>/\bdaniel\b/i.test(v.name))||null;toggle.disabled=!daniel;voiceStatus.textContent=daniel?'Daniel del dispositivo · non è verificato come modello vocale JE.':'Daniel non disponibile su questo dispositivo. La chat resta testuale.';if(!daniel){enabled=false;toggle.setAttribute('aria-pressed','false');toggle.textContent='Voce: non disponibile';}else toggle.textContent=enabled?'Voce Daniel: attiva':'Attiva voce Daniel';}
  function speak(text){
   cancel();if(!enabled||!daniel)return;
   const utterance=new root.SpeechSynthesisUtterance(text);utterance.voice=daniel;utterance.lang=daniel.lang;utterance.rate=1;
   utterance.onstart=()=>{avatar.classList.add('speaking');if(!isAngry())avatar.src='https://verity-7178.vercel.app/images/verity-talking.webp';};utterance.onend=still;utterance.onerror=()=>{still();voiceStatus.textContent='Riproduzione vocale non riuscita. Daniel potrebbe non supportare il testo o la lingua.';};synth.speak(utterance);
  }
  toggle.addEventListener('click',()=>{enabled=!enabled;toggle.setAttribute('aria-pressed',String(enabled));toggle.textContent=enabled?'Voce Daniel: attiva':'Attiva voce Daniel';if(!enabled)cancel();});
  function stop(){container.replaceChildren();container.hidden=true;}
  function play(){
   cancel();stop();container.hidden=false;
   const title=document.createElement('p');title.textContent='My Gal — Niklas Gabrielsson with Martin Landström & His Orchestra';
   const frame=document.createElement('iframe');frame.title='My Gal — player ufficiale YouTube';frame.src='https://www.youtube-nocookie.com/embed/IjB1maCfgK4?autoplay=1';frame.allow='autoplay; encrypted-media; picture-in-picture';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allowFullscreen=true;
   const hint=document.createElement('p');hint.textContent='Se la riproduzione automatica è bloccata, premi Play. Il player può mostrare annunci o non essere disponibile nella tua zona.';
   const link=document.createElement('a');link.href='https://www.youtube.com/watch?v=IjB1maCfgK4';link.target='_blank';link.rel='noopener noreferrer';link.textContent='Apri su YouTube';
   const button=document.createElement('button');button.type='button';button.textContent='Ferma musica';button.addEventListener('click',stop);
   container.append(title,frame,hint,link,button);status.textContent='';
  }
  voices();synth?.addEventListener?.('voiceschanged',voices);
  root.addEventListener('pagehide',()=>{cancel();stop();});
  return {speak,cancel,stop,play};
 }
 root.VerityMedia={intent,create};
})(typeof window!=='undefined'?window:globalThis);
