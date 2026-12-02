(function () {
 const output=document.getElementById('output'),input=document.getElementById('command'),pause=document.getElementById('pause');
 const directoryLines = ['C:\\MANOMETTI>dir /s', ' Il volume nell’unità C è MANOMETTI', ' Numero di serie del volume: 0020-0020', ''];
 const folders = {
   'C:\\MANOMETTI': ['evil.exe', 'compiti.txt', 'README.txt'],
   'C:\\MANOMETTI\\system': ['chessboard.bin', 'pawn.dll', 'king.sys', 'wave.dat'],
   'C:\\MANOMETTI\\cache': ['session.tmp', 'analysis.log', 'opening.idx'],
   'C:\\MANOMETTI\\levels': ['stereo_madness.dat', 'deadlocked.dat', 'dash.dat'],
   'C:\\MANOMETTI\\home\\guest': ['20_pagine.txt', 'homework.pending', 'notes.txt'],
   'C:\\MANOMETTI\\backup': ['board.bak', 'compiti.bak', 'session.bak']
 };
 let fileCount=0,totalBytes=0;
 for(const [folder,files] of Object.entries(folders)){
   directoryLines.push(' Directory di '+folder, '', '18/11/2026  20:20    <DIR>          .', '18/11/2026  20:20    <DIR>          ..');
   for(const file of files){const size=1024+(++fileCount)*256;totalBytes+=size;directoryLines.push('18/11/2026  20:20    '+String(size).padStart(12)+' '+file);}
   directoryLines.push('');
 }
 directoryLines.push(' Totale file elencati:', '          '+fileCount+' File          '+totalBytes+' byte', '           6 Directory     20971520 byte disponibili', '', 'C:\\MANOMETTI>');
 const evilLines=['evil.exe -- starting', '[LOAD] payload/chessboard.bin ........ OK', '[SCAN] 0x00002000 - 0x00002063 ........ 100 nodes', '[LINK] board.internal:2020 .......... ESTABLISHED', '[DECRYPT] [##........] 20%', '[DECRYPT] [#####.....] 50%', '[DECRYPT] [##########] 100%', '[PATCH] pawn.dll .................... OK', '[PATCH] king.sys .................... OK', '[ACCESS] board permissions .......... GRANTED', '[ROOT] CONTROLLO SCACCHIERA ACQUISITO', '[RESULT] Hai hackerato tutto. Tranne i compiti.', 'evil.exe exited with code 0', '', ...directoryLines];
 const rate=document.createElement('p');rate.id='stream-rate';rate.hidden=true;rate.textContent='589.208 righe/s · 0 righe';document.querySelector('main').append(rate);
 let streaming=false,streamRows=0,lastTick=0;
 function stream(){
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   streaming=true;lastTick=performance.now();rate.hidden=false;
   timer=setInterval(()=>{
     const now=performance.now();streamRows+=Math.floor((now-lastTick)*589208/1000);lastTick=now;
     const batch=Array.from({length:24},(_,i)=>{
       const segment=()=>Array.from({length:3+Math.floor(Math.random()*22)},()=> 'abcdef0123456789'[Math.floor(Math.random()*16)]).join('');
       const path=Array.from({length:Math.floor(Math.random()*5)},segment);
       path.push(segment()+'_'+(streamRows+i).toString(16)+['.dat','.dll','.log','.tmp'][Math.floor(Math.random()*4)]);
       return '18/11/2026  20:20    '+String(1024+(streamRows+i)%99999).padStart(12)+' C:\\MANOMETTI\\'+path.join('\\');
     });
     print(batch.join('\n'));rate.textContent='589.208 righe/s · '+streamRows.toLocaleString('it-IT')+' righe';
   },80);
 }
 let evilIndex=0,evilActive=false;
 function runEvil(){
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){evilLines.forEach(print);evilActive=false;return;}
   timer=setInterval(()=>{print(evilLines[evilIndex++]);if(evilIndex>=evilLines.length){stop();evilActive=false;stream();}},80);
 }
 const history=[];let historyIndex=0;
 const boot=['MANOMETTI shell 2.0','Initializing filesystem ... done','Mounting /home/guest ... done','Loading chessboard module ... 100 squares','Checking homework ... NOT FOUND','HAI FATTO I COMPITI???','Type help to list available commands.'];
 let index=0,timer=null;
 function print(text){output.textContent=(output.textContent+'\n'+text).trimStart().split('\n').slice(-100).join('\n');output.scrollTop=output.scrollHeight;}
 function stop(){if(timer!==null)clearInterval(timer);timer=null;}
 function start(){if(streaming){if(timer===null)stream();return;}if(evilActive){if(timer===null)runEvil();return;}if(timer!==null||index>=boot.length)return;timer=setInterval(()=>{print(boot[index++]);if(index>=boot.length)stop();},650);}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){boot.forEach(print);index=boot.length;}else start();
 pause.addEventListener('click',()=>{const paused=pause.getAttribute('aria-pressed')!=='true';pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'Riprendi animazione':'Pausa animazione';if(paused)stop();else start();});
 document.getElementById('command-form').addEventListener('submit',event=>{
  event.preventDefault();const command=input.value.trim();if(!command)return;stop();evilActive=false;streaming=false;rate.hidden=true;index=boot.length;print('guest@manometti:~$ '+command);input.value='';history.push(command);historyIndex=history.length;
  const replies={pwd:'/home/guest',whoami:'guest',ls:'compiti.txt  chessboard  README.txt',date:new Date().toISOString(), 'cat compiti.txt':'20 pagine da studiare.', help:'Comandi: help, pwd, whoami, ls, date, cat compiti.txt, scan, decrypt, compiti, clear, evil.exe, dir /s.\nAmbiente di finzione: nessun comando di sistema viene eseguito.',scan:'[SCAN] 100 nodi scacchiera trovati.',decrypt:'[DECRYPT] ██████████ 100%\nChiave recuperata: STUDIA_20_PAGINE',compiti:'[ACCESS DENIED] Prima i compiti. Poi la conquista del mondo.'};
  if(/^evil\s*\.exe$/i.test(command)){evilIndex=0;streamRows=0;evilActive=true;pause.setAttribute('aria-pressed','false');pause.textContent='Pausa';runEvil();return;}
  if(/^dir(?:\s*\/\s*s)?$/i.test(command)){directoryLines.forEach(print);streamRows=0;pause.setAttribute('aria-pressed','false');pause.textContent='Pausa';stream();return;}
  if(command.toLowerCase()==='clear')output.textContent='';else print(replies[command.toLowerCase()]||'shell: comando non trovato. Digita help.');
 });
 input.addEventListener('keydown',event=>{
  if(event.key==='ArrowUp'){event.preventDefault();historyIndex=Math.max(0,historyIndex-1);input.value=history[historyIndex]||'';}
  if(event.key==='ArrowDown'){event.preventDefault();historyIndex=Math.min(history.length,historyIndex+1);input.value=history[historyIndex]||'';}
  if(event.ctrlKey&&event.key.toLowerCase()==='l'){event.preventDefault();output.textContent='';}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(pause.getAttribute('aria-pressed')!=='true')start();});
 window.addEventListener('pagehide',stop);
})();
