// Adapted from the public TooBoring component (module 76916).
(()=>{
 const slug=new URLSearchParams(location.search).get('variant');
 const variant=window.VerityVariants.find(v=>v.slug===slug)||window.VerityVariants[0];
 const face=document.getElementById('question-face');
 face.style.filter=variant.filter;face.alt=variant.name+', talking';
 let chosen=false,timer;
 function answer(yes){
  if(chosen)return;chosen=true;
  document.body.classList.toggle('angry',yes);
  document.getElementById('character').classList.toggle('shaking',yes);
  face.src='https://verity-7178.vercel.app/images/verity-'+(yes?'angry':'talking')+'.webp';
  face.alt=variant.name+(yes?', furious':', talking');
  document.getElementById('question').textContent=yes?"Fine. FINE. Come in then. But don't expect me to be nice.":"Oh! Then have a happy exploration of Verity's world!";
  document.getElementById('choices').hidden=true;
  document.getElementById('transition').hidden=false;
  timer=setTimeout(()=>location.assign('/20veritysworld?variant='+encodeURIComponent(variant.slug)+(yes?'&mood=angry':'')),5000);
 }
 document.getElementById('yes').addEventListener('click',()=>answer(true));
 document.getElementById('no').addEventListener('click',()=>answer(false));
 window.addEventListener('pagehide',()=>clearTimeout(timer));
 window.addEventListener('pageshow',event=>{if(event.persisted&&chosen)location.reload();});
})();
