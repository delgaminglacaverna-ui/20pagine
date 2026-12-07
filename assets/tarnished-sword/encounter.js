(function(){
 const audio=document.getElementById('sword-desperation-audio'),status=document.getElementById('sword-encounter-status');
 let context,gain,source;
 // Keep amplification on the native player without intercepting seek/pause/volume.
 audio.addEventListener('play',()=>{
  status.textContent='';
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext)return;
  try{
   if(!context){context=new AudioContext();source=context.createMediaElementSource(audio);gain=context.createGain();gain.gain.value=5;source.connect(gain);gain.connect(context.destination);}
   context.resume().catch(()=>{status.textContent='Use the player to pause and try again.';});
  }catch{status.textContent='Amplified playback is unavailable in this browser.';}
 });
 audio.addEventListener('error',()=>{status.textContent='Audio could not load. Reload the page and try again.';});
 const players=[...document.querySelectorAll('.fandom-table audio')];
 for(const player of players)player.addEventListener('play',()=>{for(const other of players)if(other!==player)other.pause();});
 function stop(){for(const player of players)player.pause();context?.suspend().catch(()=>{});}
 window.addEventListener('pagehide',stop);
})();
