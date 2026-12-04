const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const {JSDOM}=require('jsdom');
test('404 title is exact and boring cycles through 15 Chronos pleas',()=>{
 const dom=new JSDOM(fs.readFileSync('boring.html','utf8'),{runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window;let tick,cleared=0;
 w.setInterval=(fn,ms)=>{assert.equal(ms,4000);tick=fn;return 1;};w.clearInterval=()=>cleared++;
 try{w.eval(fs.readFileSync('assets/boring-title.js','utf8'));const first=w.document.title;assert.equal(first,'Chronos: PERFAVORE CAMBIA');const titles=new Set();for(let i=0;i<15;i++){titles.add(w.document.title);tick();}assert.equal(titles.size,15);assert.equal(w.document.title,first);w.dispatchEvent(new w.Event('pagehide'));assert(cleared>0);
 assert(fs.readFileSync('404.html','utf8').includes('<title>WHAT DID YOU EXPECT?</title>'));
 }finally{w.close();}
});
