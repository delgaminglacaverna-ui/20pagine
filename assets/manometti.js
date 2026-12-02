(function () {
 const output=document.getElementById('output'),input=document.getElementById('command'),pause=document.getElementById('pause');
 const history=[];let historyIndex=0;
 const boot=['MANOMETTI GNU shell 2.0 (virtual session)','Initializing virtual filesystem ... done','Mounting /home/guest ... done','Loading chessboard module ... 100 squares','Checking homework ... NOT FOUND','HAI FATTO I COMPITI???','Type help to list available commands.'];
 let index=0,timer=null;
 function print(text){output.textContent=(output.textContent+'\n'+text).trimStart().split('\n').slice(-100).join('\n');output.scrollTop=output.scrollHeight;}
 function stop(){if(timer!==null)clearInterval(timer);timer=null;}
 function start(){if(timer!==null||index>=boot.length)return;timer=setInterval(()=>{print(boot[index++]);if(index>=boot.length)stop();},650);}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){boot.forEach(print);index=boot.length;}else start();
 pause.addEventListener('click',()=>{const paused=pause.getAttribute('aria-pressed')!=='true';pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'Riprendi animazione':'Pausa animazione';if(paused)stop();else start();});
 document.getElementById('command-form').addEventListener('submit',event=>{
  event.preventDefault();const command=input.value.trim();if(!command)return;stop();index=boot.length;print('guest@manometti:~$ '+command);input.value='';history.push(command);historyIndex=history.length;
  const replies={pwd:'/home/guest',whoami:'guest',ls:'compiti.txt  chessboard  README.txt',date:new Date().toISOString(), 'cat compiti.txt':'20 pagine da studiare.', help:'Comandi simulati: help, pwd, whoami, ls, date, cat compiti.txt, scan, decrypt, compiti, clear. Nessun comando di sistema viene eseguito.',scan:'[SCAN VIRTUALE] 100 caselle trovate. 0 dispositivi reali analizzati.',decrypt:'[DECRYPT SIMULATO] ██████████ 100%\nChiave recuperata: STUDIA_20_PAGINE',compiti:'[ACCESS DENIED] Prima i compiti. Poi la conquista del mondo.'};
  if(command.toLowerCase()==='clear')output.textContent='';else print(replies[command.toLowerCase()]||'[SIM] Comando sconosciuto. Digita help.');
 });
 input.addEventListener('keydown',event=>{
  if(event.key==='ArrowUp'){event.preventDefault();historyIndex=Math.max(0,historyIndex-1);input.value=history[historyIndex]||'';}
  if(event.key==='ArrowDown'){event.preventDefault();historyIndex=Math.min(history.length,historyIndex+1);input.value=history[historyIndex]||'';}
  if(event.ctrlKey&&event.key.toLowerCase()==='l'){event.preventDefault();output.textContent='';}
 });
 window.addEventListener('pagehide',stop);
})();
