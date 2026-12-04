(()=>{
 const $=id=>document.getElementById(id),variants=window.VerityVariants,select=$('variant'),angry=$('angry'),log=$('messages'),input=$('prompt'),send=$('send');
 const media=window.VerityMedia.create({container:$('music-player'),status:$('status'),avatar:$('avatar'),isAngry:()=>angry.checked});
 const params=new URLSearchParams(location.search);let history=[],busy=false,songRequested=false;
 for(const v of variants){const option=document.createElement('option');option.value=v.slug;option.textContent=v.name;select.append(option);}
 select.value=variants.some(v=>v.slug===params.get('variant'))?params.get('variant'):'verity';angry.checked=params.get('mood')==='angry';
 function bubble(text,user=false){const node=document.createElement('div');node.className='bubble'+(user?' user':'');node.textContent=text;log.append(node);if(log.scrollTo)log.scrollTo({top:log.scrollHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});else log.scrollTop=log.scrollHeight;}
 function reset(){songRequested=false;media.cancel();media.stop();history=[];log.replaceChildren();const v=variants.find(v=>v.slug===select.value);document.title=$('title').textContent=v.name+"'s World";$('avatar').style.filter=v.filter;$('avatar').alt=v.name;$('avatar').src='https://verity-7178.vercel.app/images/verity'+(angry.checked?'-angry':'')+'.webp';document.body.classList.toggle('angry',angry.checked);input.placeholder=angry.checked?'Say something. If you dare.':'Ask something of '+v.name+'…';$('status').textContent='';bubble(angry.checked?'Oh, look who it is. The one who thinks I am boring. What do you want?':'Welcome to my world! Ask me anything, or just say hi.');const url=new URL(location.href);url.searchParams.set('variant',v.slug);url.searchParams.set('mood',angry.checked?'angry':'calm');window.history.replaceState(null,'',url);}
 select.addEventListener('change',reset);angry.addEventListener('change',reset);
 $('chat').addEventListener('submit',async event=>{event.preventDefault();const text=input.value.trim();if(!text||busy)return;
 if(text.toLowerCase()==='aura'){location.assign('https://www.tiktok.com/@ojsthename/video/7675539968789335309');return;}
 const action=window.VerityMedia.intent(text,{hasSong:songRequested});
 if(action){input.value='';bubble(text,true);const reply=action==='play'?'Putting on My Gal. Click the CD to stop it.':'All right, music stopped.';bubble(reply);history=[...history,{role:'user',content:text},{role:'assistant',content:reply}].slice(-20);if(action==='play'){songRequested=true;media.play();}else{media.stop();media.cancel();}return;}
 media.cancel();
 busy=true;send.disabled=select.disabled=angry.disabled=true;input.value='';bubble(text,true);$('status').textContent='…';
 const candidate=[...history,{role:'user',content:text}].slice(-19);
 try{const response=await fetch('/api/verity-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({variant:select.value,mood:angry.checked?'angry':'calm',messages:candidate})});const data=await response.json();if(!response.ok)throw Error(data.error||'Chat unavailable.');if(typeof data.text!=='string')throw Error('Invalid response.');const playback=await media.prepareSpeech(data.text);history=[...candidate,{role:'assistant',content:data.text}];bubble(data.text);$('status').textContent='';void playback();}
 catch(error){$('status').textContent=error.message;input.value=text;}
 finally{busy=false;send.disabled=select.disabled=angry.disabled=false;input.focus();}
 });reset();
})();
