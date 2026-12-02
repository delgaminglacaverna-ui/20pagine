(function () {
 const output=document.getElementById('output'),input=document.getElementById('command'),pause=document.getElementById('pause');
 const boot=['[BOOT] Avvio ambiente di simulazione…','[OK] Sandbox locale pronta. Nessuna connessione esterna.','[LOAD] Modulo scacchiera 10×10 … OK','[SCAN] Ricerca dei compiti nel settore virtuale 0x20…','[WARN] 20 pagine non ancora studiate.','[DECRYPT] Decodifica della risposta universale…','[RESULT] HAI FATTO I COMPITI???','[READY] Digita help per i comandi.'];
 let index=0,timer=null;
 function print(text){output.textContent=(output.textContent+'\n'+text).trimStart().split('\n').slice(-100).join('\n');output.scrollTop=output.scrollHeight;}
 function stop(){if(timer!==null)clearInterval(timer);timer=null;}
 function start(){if(timer!==null||index>=boot.length)return;timer=setInterval(()=>{print(boot[index++]);if(index>=boot.length)stop();},650);}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){boot.forEach(print);index=boot.length;}else start();
 pause.addEventListener('click',()=>{const paused=pause.getAttribute('aria-pressed')!=='true';pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'Riprendi animazione':'Pausa animazione';if(paused)stop();else start();});
 document.getElementById('command-form').addEventListener('submit',event=>{
  event.preventDefault();const command=input.value.trim();if(!command)return;stop();index=boot.length;print('guest@20p:~$ '+command);input.value='';
  const replies={help:'Comandi simulati: scan, decrypt, compiti, clear. Nessun comando di sistema viene eseguito.',scan:'[SCAN VIRTUALE] 100 caselle trovate. 0 dispositivi reali analizzati.',decrypt:'[DECRYPT SIMULATO] ██████████ 100%\nChiave recuperata: STUDIA_20_PAGINE',compiti:'[ACCESS DENIED] Prima i compiti. Poi la conquista del mondo.'};
  if(command.toLowerCase()==='clear')output.textContent='';else print(replies[command.toLowerCase()]||'[SIM] Comando sconosciuto. Digita help.');
 });
 window.addEventListener('pagehide',stop);
})();
