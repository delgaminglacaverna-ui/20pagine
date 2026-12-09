// Local .cvclk inspector: the chosen file is read with FileReader only and never uploaded.
(function(){
 const drop=document.getElementById('drop'),input=document.getElementById('file'),status=document.getElementById('status'),meta=document.getElementById('meta'),report=document.getElementById('report'),images=document.getElementById('images'),lines=document.getElementById('lines'),imagesTitle=document.getElementById('images-title'),linesTitle=document.getElementById('lines-title');
 const MAGIC=[{magic:[137,80,78,71],mime:'image/png'},{magic:[255,216,255],mime:'image/jpeg'},{magic:[71,73,70,56],mime:'image/gif'}];
 function head(value){const clean=value.replace(/\s+/g,'');if(!clean||clean.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(clean))return null;try{return atob(clean.slice(0,Math.min(32,clean.length)));}catch{return null;}}
 function base64ToDataURL(value){const raw=head(value);if(!raw)return null;const bytes=[];for(let i=0;i<raw.length;i++)bytes.push(raw.charCodeAt(i));const hit=MAGIC.find(m=>m.magic.every((b,i)=>bytes[i]===b));let mime=hit&&hit.mime;if(!mime&&bytes[0]===82&&bytes[1]===73&&bytes[2]===70&&bytes[3]===70&&raw.slice(8,12)==='WEBP')mime='image/webp';if(!mime)return null;return 'data:'+mime+';base64,'+value.replace(/\s+/g,'');}
 function inspect(value,acc,path){
  acc=acc||{images:[],texts:[]};path=path||'$';
  if(typeof value==='string'){
   if(/^data:image\//i.test(value)){acc.images.push({path:path,url:value});return acc;}
   if(value.length>=64){const url=base64ToDataURL(value);if(url){acc.images.push({path:path,url:url});return acc;}}
   const text=value.trim();
   if(text&&text.length<=400&&text.length>=2&&/\p{L}/u.test(text)&&!/^[A-Za-z0-9+/=]{40,}$/.test(text))acc.texts.push({path:path,text:text});
   return acc;}
  if(Array.isArray(value)){value.forEach((item,index)=>inspect(item,acc,path+'['+index+']'));return acc;}
  if(value&&typeof value==='object'){Object.keys(value).forEach(key=>inspect(value[key],acc,path+'.'+key));return acc;}
  return acc;}
 function parse(text){
  if(typeof text!=='string'||!text.trim())return{ok:false,reason:'empty'};
  try{const data=JSON.parse(text.replace(/^﻿/,''));return{ok:true,data:data,report:inspect(data)};}
  catch(error){return{ok:false,reason:'json',message:error.message};}}
 window.CVCLK={parse:parse,inspect:inspect,base64ToDataURL:base64ToDataURL};
 function setMessage(text,kind){if(!status)return;status.textContent=text;status.className=kind||'';}
 function render(report){
  images.replaceChildren();lines.replaceChildren();
  imagesTitle.hidden=!report.images.length;linesTitle.hidden=!report.texts.length;
  report.images.forEach(entry=>{const figure=document.createElement('figure');const img=document.createElement('img');img.src=entry.url;img.alt=entry.path;img.loading='lazy';const caption=document.createElement('figcaption');caption.textContent=entry.path;figure.append(img,caption);images.append(figure);});
  report.texts.forEach(entry=>{const item=document.createElement('li');item.textContent=entry.text;item.title=entry.path;lines.append(item);});}
 async function open(file){
  if(!file)return;
  meta.textContent=file.name+' · '+file.size+' byte';
  setMessage('Lettura in corso…','');
  let text;try{text=await file.text();}catch(error){setMessage('Impossibile leggere il file.','bad');return;}
  const result=window.CVCLK.parse(text);
  if(!result.ok){report.hidden=true;setMessage('Non leggibile qui: file protetto (immagini crittografate) o non è un .cvclk valido. Solo BUG Clicker può aprirlo.','bad');return;}
  render(result.report);
  const found=result.report.images.length,spoken=result.report.texts.length;
  report.hidden=!found&&!spoken;
  if(!found)setMessage('JSON letto, ma nessuna immagine trovata: file protetto o formato non riconosciuto.','bad');
  else setMessage('Letto localmente: '+found+' immagini, '+spoken+' frasi.','ok');}
 if(drop&&input){
  drop.addEventListener('click',()=>input.click());
  drop.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();input.click();}});
  ['dragenter','dragover'].forEach(type=>drop.addEventListener(type,event=>{event.preventDefault();drop.classList.add('over');}));
  ['dragleave','drop'].forEach(type=>drop.addEventListener(type,event=>{event.preventDefault();drop.classList.remove('over');}));
  drop.addEventListener('drop',event=>{const files=event.dataTransfer&&event.dataTransfer.files;if(files&&files[0])open(files[0]);});
  input.addEventListener('change',()=>{const file=input.files&&input.files[0];input.value='';open(file);});}
})();
