const {prepare}=require('../lib/verity-chat.cjs');
// Best-effort per-instance throttling; configure provider spend limits as well.
const buckets=new Map();
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST')return res.status(405).json({error:'Metodo non consentito.'});
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return res.status(415).json({error:'JSON richiesto.'});
 let origin;try{origin=new URL(req.headers.origin).host;}catch{}
 if(!origin||origin!==req.headers.host)return res.status(403).json({error:'Origine non valida.'});
 let messages;
 try{
  if(Number(req.headers['content-length']||0)>48000) return res.status(413).json({error:'Richiesta troppo grande.'});
  if(Buffer.byteLength(typeof req.body==='string'?req.body:JSON.stringify(req.body)||'')>48000)return res.status(413).json({error:'Richiesta troppo grande.'});
  messages=prepare(typeof req.body==='string'?JSON.parse(req.body):req.body);
 }catch{return res.status(400).json({error:'Messaggi non validi o troppo lunghi.'});}
 const apiKey=process.env.GROQ_API_KEY?.trim();
 if(!apiKey)return res.status(503).json({error:'Chat non configurata: manca la chiave sul server.'});
 const now=Date.now(),ip=String(req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown');
 for(const [key,value]of buckets)if(now-value.start>60000)buckets.delete(key);
 const bucket=buckets.get(ip)||{start:now,count:0};
 if(bucket.count>=10||(!buckets.has(ip)&&buckets.size>=5000))return res.status(429).json({error:'Troppi messaggi. Riprova tra un minuto.'});
 bucket.count++;buckets.set(ip,bucket);
 try{
  const model=process.env.GROQ_MODEL?.trim()||'openai/gpt-oss-120b';
  const upstream=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({model,messages,max_completion_tokens:2048,temperature:1.05,...(model.startsWith('openai/gpt-oss-')?{reasoning_effort:'low'}:{})}),signal:AbortSignal.timeout(20000)});
  if(!upstream.ok){
   // Never forward raw provider errors: they may contain request details.
   let error='Groq non è disponibile al momento. Riprova più tardi.',code='PROVIDER_UNAVAILABLE';
   if(upstream.status===401){error='Groq ha rifiutato la chiave API. Controlla GROQ_API_KEY su Vercel e fai Redeploy.';code='PROVIDER_AUTH';}
   else if(upstream.status===403){error='Groq ha negato l’accesso. Controlla i permessi della chiave e le restrizioni dell’account Groq.';code='PROVIDER_FORBIDDEN';}
   else if(upstream.status===400||upstream.status===404){error='Groq ha rifiutato il modello o la richiesta. Controlla GROQ_MODEL su Vercel e i modelli disponibili nel tuo account Groq.';code='PROVIDER_REQUEST';}
   else if(upstream.status===429){error='Limite Groq raggiunto. Controlla le quote del tuo account e riprova più tardi.';code='PROVIDER_LIMIT';}
   return res.status(upstream.status===429?429:503).json({error,code});
  }
  const data=await upstream.json(),text=data.choices?.[0]?.message?.content;
  if(typeof text!=='string'||!text.trim())throw Error('Empty reply');
  return res.status(200).json({text});
 }catch(error){const timeout=error?.name==='TimeoutError'||error?.name==='AbortError';return res.status(503).json({error:timeout?'Groq non ha risposto entro 20 secondi. Riprova.':'Impossibile completare la risposta di Groq. Riprova più tardi.',code:timeout?'PROVIDER_TIMEOUT':'PROVIDER_CONNECTION'});}
};
