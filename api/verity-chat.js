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
 if(!process.env.GROQ_API_KEY)return res.status(503).json({error:'Chat non configurata: manca la chiave sul server.'});
 const now=Date.now(),ip=String(req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown');
 for(const [key,value]of buckets)if(now-value.start>60000)buckets.delete(key);
 const bucket=buckets.get(ip)||{start:now,count:0};
 if(bucket.count>=10||(!buckets.has(ip)&&buckets.size>=5000))return res.status(429).json({error:'Troppi messaggi. Riprova tra un minuto.'});
 bucket.count++;buckets.set(ip,bucket);
 try{
  const upstream=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${process.env.GROQ_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.GROQ_MODEL||'llama-3.3-70b-versatile',messages,max_tokens:350,temperature:.85}),signal:AbortSignal.timeout(20000)});
  if(!upstream.ok)return res.status(upstream.status===429?429:503).json({error:upstream.status===429?'Limite Groq raggiunto. Riprova più tardi.':'Verity ha perso il filo. Riprova più tardi.'});
  const data=await upstream.json(),text=data.choices?.[0]?.message?.content;
  if(typeof text!=='string'||!text.trim())throw Error('Empty reply');
  return res.status(200).json({text});
 }catch{return res.status(503).json({error:'Verity ha perso il filo. Riprova più tardi.'});}
};
