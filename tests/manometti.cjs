const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const {JSDOM}=require('jsdom');
test('terminal is an isolated simulation with safe commands, working exit and reduced motion',()=>{
 const html=fs.readFileSync('manometti.html','utf8');const dom=new JSDOM(html,{runScripts:'outside-only',url:'https://example.org/manometti'});const w=dom.window;
 w.matchMedia=()=>({matches:true});w.fetch=()=>{throw Error('No network allowed');};
 try{w.eval(fs.readFileSync('assets/manometti.js','utf8'));const d=w.document;assert.equal(d.querySelector('a').getAttribute('href'),'/');assert(d.querySelector('.notice').textContent.includes('shell'));
 assert(d.getElementById('output').textContent.includes('HAI FATTO I COMPITI'));
 const run=command=>{d.getElementById('command').value=command;d.getElementById('command-form').dispatchEvent(new w.Event('submit',{cancelable:true}));};
 run('<img src=x onerror=alert(1)>');assert(!d.querySelector('img'));assert(d.getElementById('output').textContent.includes('<img'));
 run('clear');assert.equal(d.getElementById('output').textContent,'');run('scan');assert(d.getElementById('output').textContent.includes('100 nodi scacchiera'));
 run('evil.exe');assert(d.getElementById('output').textContent.includes('CONTROLLO SCACCHIERA ACQUISITO'));assert(d.getElementById('output').textContent.includes('>dir /s'));assert(d.getElementById('output').textContent.includes('Totale file elencati'));run('dir / s');assert(d.getElementById('output').textContent.includes('pawn.dll'));run('help');assert(d.getElementById('output').textContent.includes('Ambiente di finzione'));
 for(const source of ['/manometti','/manometti/'])assert(require('../vercel.json').rewrites.some(r=>r.source===source&&r.destination==='/manometti.html'));
 }finally{w.close();}
});
test('fast directory stream uses bounded batches, pauses, and stops on a new command',()=>{
 const dom=new JSDOM(fs.readFileSync('manometti.html','utf8'),{runScripts:'outside-only'});const w=dom.window;const timers=new Map();let id=0;
 w.matchMedia=()=>({matches:false});w.setInterval=fn=>{timers.set(++id,fn);return id;};w.clearInterval=id=>timers.delete(id);
 try{
 w.eval(fs.readFileSync('assets/manometti.js','utf8'));const d=w.document;
 const run=text=>{d.getElementById('command').value=text;d.getElementById('command-form').dispatchEvent(new w.Event('submit',{cancelable:true}));};
 run('dir /s');assert.equal(timers.size,1);for(let i=0;i<200;i++)for(const tick of [...timers.values()])tick();
 const lines=d.getElementById('output').textContent.split('\n');assert(lines.length<=100);assert(new Set(lines.map(line=>line.length)).size>1);assert(lines.every(line=>line.length<220));assert(d.getElementById('stream-rate').textContent.includes('589.208 righe/s'));
 d.getElementById('pause').click();assert.equal(timers.size,0);d.getElementById('pause').click();assert.equal(timers.size,1);
 run('clear');assert.equal(timers.size,0);assert.equal(d.getElementById('output').textContent,'');
 }finally{w.close();}
});
