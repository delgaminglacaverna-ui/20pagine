(function(){
 const link=document.getElementById('sword-encounter-open'),stopLink=document.getElementById('sword-audio-stop'),status=document.getElementById('sword-encounter-status');
 const audio=new Audio();audio.preload='none';
 const formats=[{src:'/assets/tarnished-sword/desperation-screams-wet-v2.wav',type:'audio/wav'},{src:'/assets/tarnished-sword/desperation-screams-wet.mp3',type:'audio/mpeg'}];
 for(const format of formats){const item=document.createElement('source');item.src=format.src;item.type=format.type;audio.appendChild(item);}
 let context,gain,source,run=0;
 function stop(){run++;audio.pause();audio.currentTime=0;context?.suspend().catch(()=>{});stopLink.hidden=true;status.textContent='';}
 async function play(){const current=++run;status.textContent='';stopLink.hidden=false;try{
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext)throw Error('This browser does not support amplified audio.');
  if(!context){context=new AudioContext();source=context.createMediaElementSource(audio);gain=context.createGain();gain.gain.value=5;source.connect(gain);gain.connect(context.destination);}
  await context.resume();if(current!==run)return;if(audio.error)audio.load();audio.currentTime=0;await audio.play();if(current!==run)audio.pause();else status.textContent='Playing';
 }catch(error){if(current===run){stopLink.hidden=true;status.textContent='Audio could not play. Try again. '+error.message;}}}
 link.addEventListener('click',event=>{event.preventDefault();play();});
 stopLink.addEventListener('click',event=>{event.preventDefault();stop();});
 audio.addEventListener('ended',stop);
 window.addEventListener('pagehide',stop);
})();
