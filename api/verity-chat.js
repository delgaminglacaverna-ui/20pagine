const {prepare}=require('../lib/verity-chat.cjs');
// Best-effort per-instance throttling; configure provider spend limits as well.
const buckets=new Map();
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed.'});
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return res.status(415).json({error:'JSON required.'});
 let origin;try{origin=new URL(req.headers.origin).host;}catch{}
 if(!origin||origin!==req.headers.host)return res.status(403).json({error:'Invalid request origin.'});
 let messages;
 try{
  if(Number(req.headers['content-length']||0)>48000) return res.status(413).json({error:'Request too large.'});
  if(Buffer.byteLength(typeof req.body==='string'?req.body:JSON.stringify(req.body)||'')>48000)return res.status(413).json({error:'Request too large.'});
  messages=prepare(typeof req.body==='string'?JSON.parse(req.body):req.body);
 }catch{return res.status(400).json({error:'Invalid or oversized messages.'});}
 const apiKey=process.env.GROQ_API_KEY?.trim();
 if(!apiKey)return res.status(503).json({error:'Chat is not configured: the server API key is missing.'});
 const now=Date.now(),ip=String(req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown');
 for(const [key,value]of buckets)if(now-value.start>60000)buckets.delete(key);
 const bucket=buckets.get(ip)||{start:now,count:0};
 if(bucket.count>=10||(!buckets.has(ip)&&buckets.size>=5000))return res.status(429).json({error:'Too many messages. Try again in a minute.'});
 bucket.count++;buckets.set(ip,bucket);
 try{
  const model=process.env.GROQ_MODEL?.trim()||'openai/gpt-oss-120b';
  const upstream=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({model,messages,max_completion_tokens:2048,temperature:1.05,...(model.startsWith('openai/gpt-oss-')?{reasoning_effort:'low'}:{})}),signal:AbortSignal.timeout(20000)});
  if(!upstream.ok){
   // Never forward raw provider errors: they may contain request details.
   let error='Groq is currently unavailable. Try again later.',code='PROVIDER_UNAVAILABLE';
   if(upstream.status===401){error='Groq rejected the API key. Check GROQ_API_KEY on Vercel and redeploy.';code='PROVIDER_AUTH';}
   else if(upstream.status===403){error='Groq denied access. Check the key permissions and Groq account restrictions.';code='PROVIDER_FORBIDDEN';}
   else if(upstream.status===400||upstream.status===404){error='Groq rejected the model or request. Check GROQ_MODEL on Vercel and available models in your Groq account.';code='PROVIDER_REQUEST';}
   else if(upstream.status===429){error='Groq limit reached. Check your account quotas and try again later.';code='PROVIDER_LIMIT';}
   return res.status(upstream.status===429?429:503).json({error,code});
  }
  const data=await upstream.json(),text=data.choices?.[0]?.message?.content;
  if(typeof text!=='string'||!text.trim())throw Error('Empty reply');
  return res.status(200).json({text});
 }catch(error){const timeout=error?.name==='TimeoutError'||error?.name==='AbortError';return res.status(503).json({error:timeout?'Groq did not respond within 20 seconds. Try again.':'Unable to complete the Groq response. Try again later.',code:timeout?'PROVIDER_TIMEOUT':'PROVIDER_CONNECTION'});}
};
