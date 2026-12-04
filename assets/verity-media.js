// Browser Daniel is device-dependent; this does not bundle JE's unidentified voice model.
(function(root){
 function intent(text){
  const t=text.toLowerCase().replace(/[’']/g,' ').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
  if(/\b(stop|ferma|fermare|spegni|interrompi|basta|pausa|pause)\b/.test(t)&&/\b(musica|canzone|brano|song|music|my gal)\b/.test(t))return 'stop';
  if(/^(stop|ferma|basta|pausa|pause)$/.test(t))return 'stop';
  if(/^(suona|suonami qualcosa|musica|una canzone|my gal|play something|play music|fammi ballare)$/.test(t))return 'play';
  if(/\b(suona|suonami|suonare|riproduci|riproducimi|riprodurre|metti|mettimi|mettere|avvia|ascoltare|ascoltiamo|sentire|senti|play|start)\b/.test(t)&&/\b(canzone|canzoni|musica|brano|disco|qualcosa|song|music|tune|my gal)\b/.test(t))return 'play';
  return null;
 }
 function create({container,status,avatar,isAngry}){
  const synth=root.speechSynthesis,toggle=document.getElementById('voice-toggle'),voiceStatus=document.getElementById('voice-status');
  let voice=null,enabled=false;
  const disc=document.getElementById('music-disc'),playerToggle=document.getElementById('player-toggle');
  playerToggle?.addEventListener('click',()=>{const collapsed=container.classList.toggle('collapsed');playerToggle.setAttribute('aria-expanded',String(!collapsed));});
  function discState(active){if(!disc)return;disc.classList.toggle('active',active);disc.setAttribute('aria-expanded',String(active));disc.setAttribute('aria-label',active?'Ferma My Gal':'Riproduci My Gal');}
  function still(){avatar.classList.remove('speaking');avatar.src='https://verity-7178.vercel.app/images/verity'+(isAngry()?'-angry':'')+'.webp';}
  function cancel(){synth?.cancel();still();}
  function voiceLabel(){toggle.textContent=enabled?'Voce: attiva':'Attiva voce';}
  function voices(){
   const list=synth?.getVoices()||[];
   voice=list.find(v=>/\bdaniel\b/i.test(v.name))||list.find(v=>/^it(?:-|_)/i.test(v.lang))||list.find(v=>v.default)||list[0]||null;
   toggle.disabled=!synth||typeof root.SpeechSynthesisUtterance!=='function';
   voiceStatus.textContent=voice?(/\bdaniel\b/i.test(voice.name)?'Daniel del dispositivo · modello JE non verificato.':'Daniel assente: uso '+voice.name+' ('+voice.lang+').'):toggle.disabled?'Sintesi vocale non supportata da questo browser.':'Uso la voce predefinita del dispositivo; elenco voci in caricamento.';
   if(toggle.disabled){enabled=false;toggle.setAttribute('aria-pressed','false');toggle.textContent='Voce non supportata';}else voiceLabel();
  }
  function speak(text){
   cancel();if(!enabled||!synth)return;
   const utterance=new root.SpeechSynthesisUtterance(text);if(voice)utterance.voice=voice;utterance.lang=voice?.lang||'it-IT';utterance.rate=1.22;utterance.pitch=1.35;
   utterance.onstart=()=>{avatar.classList.add('speaking');if(!isAngry())avatar.src='https://verity-7178.vercel.app/images/verity-talking.webp';};utterance.onend=still;utterance.onerror=()=>{still();voiceStatus.textContent='Riproduzione vocale non riuscita. Prova un altro browser o verifica le voci installate sul dispositivo.';};synth.speak(utterance);
  }
  toggle.addEventListener('click',()=>{enabled=!enabled;toggle.setAttribute('aria-pressed',String(enabled));voiceLabel();if(!enabled)cancel();else{voices();speak('Ciao! La voce è attiva.');}});
  function stop(){container.replaceChildren();container.hidden=true;container.classList.remove('collapsed');if(playerToggle){playerToggle.hidden=true;playerToggle.setAttribute('aria-expanded','false');}discState(false);}
  function play(){
   cancel();stop();container.hidden=false;if(playerToggle){playerToggle.hidden=false;playerToggle.setAttribute('aria-expanded','true');}discState(true);
   const title=document.createElement('p');title.textContent='My Gal — Niklas Gabrielsson with Martin Landström & His Orchestra';
   const frame=document.createElement('iframe');frame.title='My Gal — player ufficiale YouTube';frame.src='https://www.youtube-nocookie.com/embed/IjB1maCfgK4?autoplay=1';frame.allow='autoplay; encrypted-media; picture-in-picture';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allowFullscreen=true;
   const hint=document.createElement('p');hint.textContent='Se la riproduzione automatica è bloccata, premi Play. Il player può mostrare annunci o non essere disponibile nella tua zona.';
   const link=document.createElement('a');link.href='https://www.youtube.com/watch?v=IjB1maCfgK4';link.target='_blank';link.rel='noopener noreferrer';link.textContent='Apri su YouTube';
   const close=document.createElement('button');close.type='button';close.textContent='Nascondi player';close.addEventListener('click',()=>{container.classList.add('collapsed');playerToggle?.setAttribute('aria-expanded','false');});
   const button=document.createElement('button');button.type='button';button.textContent='Ferma musica';button.addEventListener('click',stop);
   container.append(title,frame,hint,link,button,close);status.textContent='';
  }
  disc?.addEventListener('click',()=>container.hidden?play():stop());
  voices();synth?.addEventListener?.('voiceschanged',voices);
  root.addEventListener('pagehide',()=>{cancel();stop();});
  return {speak,cancel,stop,play};
 }
 root.VerityMedia={intent,create};
})(typeof window!=='undefined'?window:globalThis);
