// Adapted from the VerityGame component supplied by the user; no Next.js runtime required.
(function(){
 const slug=location.pathname.replace(/^\/20/,'').replace(/\/$/,'');
 const variant=window.VerityVariants.find(v=>v.slug===slug)||window.VerityVariants[0];
 const button=document.getElementById('poke'),face=document.getElementById('face'),shadow=document.getElementById('shadow'),message=document.getElementById('message');
 const normal='https://verity-7178.vercel.app/images/verity.webp',angry='https://verity-7178.vercel.app/images/verity-angry.webp';
 let pokes=0,warnings=0,pressed=false,leaving=false,release,cooldown,audio;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const friendly=['Boing.','Hehe.','Boing!','That tickles.','Okay okay.','Again?','Easy there.','Hmm.','Getting a bit much...'];
 const stern=['Stop.','I said stop.','Last warning.',"Don't."];
 document.title='Squish '+variant.name;button.setAttribute('aria-label','Poke '+variant.name);face.style.filter=variant.filter;message.textContent='Give '+variant.name+' a poke.';
 function render(){const mad=pokes>=15,b=.012*Math.min(pokes,15);button.style.transform=reduced?'none':`scale(${pressed?1.25:1+b},${pressed?.72:1-b})`;shadow.style.transform=reduced?'none':`scaleX(${pressed?1.3:1+1.5*b})`;button.classList.toggle('pressed',pressed);button.classList.toggle('shaking',mad);document.body.classList.toggle('angry',mad);face.src=mad?angry:normal;face.alt=variant.name+', a '+(mad?'furious':'smiling')+' '+variant.color+' face';}
 function sound(mad){try{const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;audio??=new Context();audio.resume?.().catch(()=>{});const t=audio.currentTime,o=audio.createOscillator(),gain=audio.createGain(),mod=audio.createOscillator(),depth=audio.createGain(),base=mad?110:180+40*Math.random();o.type=mad?'sawtooth':'sine';o.frequency.setValueAtTime(2.2*base,t);o.frequency.exponentialRampToValueAtTime(base,t+.08);o.frequency.exponentialRampToValueAtTime(1.4*base,t+.35);mod.frequency.value=18;depth.gain.setValueAtTime(.25*base,t);depth.gain.exponentialRampToValueAtTime(1,t+.35);mod.connect(depth).connect(o.frequency);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(mad?.12:.25,t+.01);gain.gain.exponentialRampToValueAtTime(.0001,t+.4);o.connect(gain).connect(audio.destination);o.start(t);mod.start(t);o.stop(t+.42);mod.stop(t+.42);}catch{}}
 button.addEventListener('click',()=>{
  if(leaving)return;const mad=pokes>=15;sound(mad);clearTimeout(cooldown);
  if(mad){warnings++;if(warnings>=5){leaving=true;message.textContent="That's it. Go away.";window.FocusMode?.disable();location.replace('/');return;}message.textContent=stern[warnings-1]||"Don't.";}
  else{pokes++;message.textContent=pokes>=15?'...':friendly[Math.min(Math.floor(pokes/2),friendly.length-1)];}
  pressed=true;render();clearTimeout(release);release=setTimeout(()=>{pressed=false;render();},80);
  if(pokes>=15)cooldown=setTimeout(()=>{pokes=0;warnings=0;message.textContent='Phew. Okay, I feel better now.';render();},5000);
 });
 face.addEventListener('error',()=>{message.textContent='The face image could not load. You can still poke '+variant.name+'.';});
 window.addEventListener('pagehide',()=>{clearTimeout(release);clearTimeout(cooldown);audio?.close?.().catch(()=>{});});
 const chat=document.createElement('a');chat.href='/20veritysworld?variant='+encodeURIComponent(variant.slug);chat.textContent='Talk to '+variant.name;chat.style.cssText='position:fixed;bottom:60px;left:50%;transform:translateX(-50%);color:inherit';document.body.append(chat);
 render();
})();
