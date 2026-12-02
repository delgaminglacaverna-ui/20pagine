(function () {
 const output=document.getElementById('output'),input=document.getElementById('command'),pause=document.getElementById('pause');
 const evilLines=['evil.exe -- starting', '[LOAD] payload/chessboard.bin ........ OK', '[SCAN] 0x00002000 - 0x00002063 ........ 100 nodes', '[LINK] board.internal:2020 .......... ESTABLISHED', '[DECRYPT] [##........] 20%', '[DECRYPT] [#####.....] 50%', '[DECRYPT] [##########] 100%', '[PATCH] pawn.dll .................... OK', '[PATCH] king.sys .................... OK', '[ACCESS] board permissions .......... GRANTED', '[ROOT] CONTROLLO SCACCHIERA ACQUISITO', '[RESULT] Hai hackerato tutto. Tranne i compiti.', 'evil.exe exited with code 0'];
 let evilIndex=0,evilActive=false;
 function runEvil(){
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){evilLines.forEach(print);evilActive=false;return;}
   timer=setInterval(()=>{print(evilLines[evilIndex++]);if(evilIndex>=evilLines.length){stop();evilActive=false;}},350);
 }
 const history=[];let historyIndex=0;
 const boot=['MANOMETTI shell 2.0','Initializing filesystem ... done','Mounting /home/guest ... done','Loading chessboard module ... 100 squares','Checking homework ... NOT FOUND','HAI FATTO I COMPITI???','Type help to list available commands.'];
 let index=0,timer=null;
 function print(text){output.textContent=(output.textContent+'\n'+text).trimStart().split('\n').slice(-100).join('\n');output.scrollTop=output.scrollHeight;}
 function stop(){if(timer!==null)clearInterval(timer);timer=null;}
 function start(){if(evilActive){if(timer===null)runEvil();return;}if(timer!==null||index>=boot.length)return;timer=setInterval(()=>{print(boot[index++]);if(index>=boot.length)stop();},650);}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){boot.forEach(print);index=boot.length;}else start();
 pause.addEventListener('click',()=>{const paused=pause.getAttribute('aria-pressed')!=='true';pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'Riprendi animazione':'Pausa animazione';if(paused)stop();else start();});
 document.getElementById('command-form').addEventListener('submit',event=>{
  event.preventDefault();const command=input.value.trim();if(!command)return;stop();evilActive=false;index=boot.length;print('guest@manometti:~$ '+command);input.value='';history.push(command);historyIndex=history.length;
  const replies={pwd:'/home/guest',whoami:'guest',ls:'compiti.txt  chessboard  README.txt',date:new Date().toISOString(), 'cat compiti.txt':'20 pagine da studiare.', help:'Comandi: help, pwd, whoami, ls, date, cat compiti.txt, scan, decrypt, compiti, clear, evil.exe.\nAmbiente di finzione: nessun comando di sistema viene eseguito.',scan:'[SCAN] 100 nodi scacchiera trovati.',decrypt:'[DECRYPT] ██████████ 100%\nChiave recuperata: STUDIA_20_PAGINE',compiti:'[ACCESS DENIED] Prima i compiti. Poi la conquista del mondo.'};
  if(/^evil\s*\.exe$/i.test(command)){evilIndex=0;evilActive=true;pause.setAttribute('aria-pressed','false');pause.textContent='Pausa';runEvil();return;}
  if(command.toLowerCase()==='clear')output.textContent='';else print(replies[command.toLowerCase()]||'shell: comando non trovato. Digita help.');
 });
 input.addEventListener('keydown',event=>{
  if(event.key==='ArrowUp'){event.preventDefault();historyIndex=Math.max(0,historyIndex-1);input.value=history[historyIndex]||'';}
  if(event.key==='ArrowDown'){event.preventDefault();historyIndex=Math.min(history.length,historyIndex+1);input.value=history[historyIndex]||'';}
  if(event.ctrlKey&&event.key.toLowerCase()==='l'){event.preventDefault();output.textContent='';}
 });
 window.addEventListener('pagehide',stop);
})();
