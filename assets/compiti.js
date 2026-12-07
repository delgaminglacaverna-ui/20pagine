(async()=>{
 const params=new URLSearchParams(location.search);let target=HomeworkAccess.safeReturn(params.get('returnTo')||'/');
 // Vercel carries the incoming query through a configured redirect.
 const url=new URL(target,location.origin);for(const [key,value]of params)if(key!=='returnTo'&&!url.searchParams.has(key))url.searchParams.append(key,value);
 if(location.hash&&!url.hash)url.hash=location.hash;target=HomeworkAccess.safeReturn(url.pathname+url.search+url.hash);
 if(HomeworkAccess.hasPass()){location.replace(target);return;}
 const passed=await EntryGate.start({container:document.getElementById('root'),french:/^\/french\/?$/.test(url.pathname)});
 if(passed){HomeworkAccess.grant();if(!HomeworkAccess.hasPass()){document.getElementById('root').textContent='Consenti il salvataggio dei dati del sito nel browser e ricarica per conservare il pass dei compiti.';return;}location.replace(target);}
})();
