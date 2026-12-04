(()=>{
 const $=id=>document.getElementById(id),variants=window.VerityVariants,select=$('variant'),angry=$('angry'),log=$('messages'),input=$('prompt'),send=$('send');
 const media=window.VerityMedia.create({container:$('music-player'),status:$('status'),avatar:$('avatar'),isAngry:()=>angry.checked});
 const params=new URLSearchParams(location.search);let history=[],busy=false;
 for(const v of variants){const option=document.createElement('option');option.value=v.slug;option.textContent=v.name;select.append(option);}
 select.value=variants.some(v=>v.slug===params.get('variant'))?params.get('variant'):'verity';angry.checked=params.get('mood')==='angry';
 function bubble(text,user=false){const node=document.createElement('div');node.className='bubble'+(user?' user':'');node.textContent=text;log.append(node);log.scrollTop=log.scrollHeight;}
 function reset(){media.cancel();media.stop();history=[];log.replaceChildren();const v=variants.find(v=>v.slug===select.value);document.title=$('title').textContent=v.name+"'s World";$('avatar').style.filter=v.filter;$('avatar').alt=v.name;$('avatar').src='https://verity-7178.vercel.app/images/verity'+(angry.checked?'-angry':'')+'.webp';document.body.classList.toggle('angry',angry.checked);input.placeholder=angry.checked?'Dì qualcosa. Se hai coraggio.':'Chiedi qualcosa a '+v.name+'…';$('status').textContent='';bubble(angry.checked?'Ah, sei tu. Quello che mi trova noioso. Cosa vuoi?':'Benvenuto nel mio mondo! Chiedimi qualcosa, o salutami.');const url=new URL(location.href);url.searchParams.set('variant',v.slug);url.searchParams.set('mood',angry.checked?'angry':'calm');window.history.replaceState(null,'',url);}
 select.addEventListener('change',reset);angry.addEventListener('change',reset);
 $('chat').addEventListener('submit',async event=>{event.preventDefault();const text=input.value.trim();if(!text||busy)return;
 if(text.toLowerCase()==='aura'){location.assign('https://www.tiktok.com/@ojsthename/video/7675539968789335309');return;}
 const action=window.VerityMedia.intent(text);
 if(action){input.value='';bubble(text,true);const reply=action==='play'?'Ti metto My Gal. Premi Play nel lettore se non parte da sola.':'Va bene, musica fermata.';bubble(reply);history=[...history,{role:'user',content:text},{role:'assistant',content:reply}].slice(-20);if(action==='play')media.play();else{media.stop();media.cancel();}return;}
 media.cancel();
 busy=true;send.disabled=select.disabled=angry.disabled=true;input.value='';bubble(text,true);$('status').textContent='…';
 const candidate=[...history,{role:'user',content:text}].slice(-19);
 try{const response=await fetch('/api/verity-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({variant:select.value,mood:angry.checked?'angry':'calm',messages:candidate})});const data=await response.json();if(!response.ok)throw Error(data.error||'Chat non disponibile.');if(typeof data.text!=='string')throw Error('Risposta non valida.');history=[...candidate,{role:'assistant',content:data.text}];bubble(data.text);$('status').textContent='';media.speak(data.text);}
 catch(error){$('status').textContent=error.message;input.value=text;}
 finally{busy=false;send.disabled=select.disabled=angry.disabled=false;input.focus();}
 });reset();
})();
