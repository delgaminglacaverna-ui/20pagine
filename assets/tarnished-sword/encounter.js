(function(){
 const button=document.getElementById('sword-encounter-open'),dialog=document.getElementById('sword-encounter'),close=document.getElementById('sword-encounter-close'),status=document.getElementById('sword-encounter-status');
 const audio=new Audio('/assets/tarnished-sword/berserk-2x-low.mp3');audio.preload='none';
 let context,gain,source,run=0;
 function stop(){run++;audio.pause();audio.currentTime=0;context?.suspend().catch(()=>{});}
 async function play(){const current=++run;status.textContent='';try{
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext)throw Error('This browser does not support amplified audio.');
  if(!context){context=new AudioContext();source=context.createMediaElementSource(audio);gain=context.createGain();gain.gain.value=5;source.connect(gain);gain.connect(context.destination);}
  await context.resume();if(current!==run)return;audio.currentTime=0;await audio.play();if(current!==run)audio.pause();
 }catch(error){if(current===run)status.textContent='Audio could not play. Close and try again. '+error.message;}}
 button.addEventListener('click',event=>{event.preventDefault();dialog.showModal();play();});
 close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',stop);
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
 window.addEventListener('pagehide',stop);
})();
