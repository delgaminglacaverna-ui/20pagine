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
