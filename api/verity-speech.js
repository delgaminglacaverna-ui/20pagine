// Daniel from Groq Orpheus, not the browser's unrelated Daniel voice.
const buckets=new Map();
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed.'});
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return res.status(415).json({error:'JSON required.'});
 let origin;try{origin=new URL(req.headers.origin).host;}catch{}
 if(!origin||origin!==req.headers.host)return res.status(403).json({error:'Invalid request origin.'});
 let text;
 try{
  if(Number(req.headers['content-length']||0)>2000)throw Error();
  const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body)||'';
  if(Buffer.byteLength(raw)>2000)throw Error();
  const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
  text=body?.text;if(typeof text!=='string'||!text.trim()||text.length>200)throw Error();
 }catch{return res.status(400).json({error:'Invalid speech text (200 characters maximum).'});}
 const key=process.env.GROQ_API_KEY?.trim();
 if(!key)return res.status(503).json({error:'Voice is not configured: GROQ_API_KEY is missing on the server.'});
 const now=Date.now(),ip=String(req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown');
 for(const [k,b]of buckets)if(now-b.start>60000)buckets.delete(k);
 const bucket=buckets.get(ip)||{start:now,count:0};
 if(bucket.count>=40||(!buckets.has(ip)&&buckets.size>=5000))return res.status(429).json({error:'Too many speech requests. Try again in a minute.'});
 bucket.count++;buckets.set(ip,bucket);
 try{
  const upstream=await fetch('https://api.groq.com/openai/v1/audio/speech',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({model:'canopylabs/orpheus-v1-english',voice:'daniel',input:text,response_format:'wav'}),signal:AbortSignal.timeout(20000)});
  if(!upstream.ok){
   const error=upstream.status===401?'Groq rejected the speech API key.':upstream.status===429?'Groq speech quota reached.':upstream.status===400||upstream.status===403||upstream.status===404?'Groq rejected speech synthesis. Check Orpheus access and any terms awaiting acceptance in the Groq console.':'Groq speech synthesis is temporarily unavailable.';
   return res.status(upstream.status===429?429:503).json({error});
  }
  const data=Buffer.from(await upstream.arrayBuffer());
  if(data.length<12||data.length>5000000||data.toString('ascii',0,4)!=='RIFF'||data.toString('ascii',8,12)!=='WAVE')throw Error();
  res.setHeader('Content-Type','audio/wav');return res.status(200).send(data);
 }catch{return res.status(503).json({error:'Groq speech connection or response failed. Try again.'});}
};
