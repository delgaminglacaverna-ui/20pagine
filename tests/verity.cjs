const {test}=require('node:test');const assert=require('node:assert/strict');const config=require('../vercel.json');
test('Verity aliases redirect directly to the supplied Squish Verity site',()=>{
 for(const source of ['/verity','/verity/']){
  const routes=config.redirects.filter(r=>!r.missing?.some(m=>m.key==='20pagine_homework')&&r.source===source);assert.equal(routes.length,1);
  assert.equal(routes[0].destination,'https://verity-7178.vercel.app/');assert.equal(routes[0].permanent,false);
  assert(!config.rewrites.some(r=>r.source===source));
 }
});
const fs=require('node:fs');const {JSDOM}=require('jsdom');
function game(path){const dom=new JSDOM(fs.readFileSync('verity.html','utf8'),{url:'https://example.org/'+path,runScripts:'outside-only'});const w=dom.window;w.matchMedia=()=>({matches:true});const timers=new Map();let id=0;w.setTimeout=(fn,ms)=>{timers.set(++id,{fn,ms});return id;};w.clearTimeout=id=>timers.delete(id);w.eval(fs.readFileSync('assets/verity-variants.js','utf8'));w.eval(fs.readFileSync('assets/verity.js','utf8'));return{dom,w,timers};}
test('every researched variant redirects normally and has its own local 20 route',()=>{
 const {dom,w}=game('20verity');try{assert.equal(w.VerityVariants.length,21);for(const variant of w.VerityVariants){for(const slash of ['', '/']){
 const bare='/'+variant.slug+slash;assert(config.redirects.some(r=>r.source===bare&&r.destination===(variant.slug==='verity'?'https://verity-7178.vercel.app/':'/verity')));
 assert(config.rewrites.some(r=>r.source==='/20'+variant.slug+slash&&r.destination==='/verity.html'));
 }}}finally{dom.window.close();}
});
test('local Curiosity recolors only the face and follows supplied anger/cooldown logic',()=>{
 const {dom,w,timers}=game('20curiosity');try{const d=w.document,b=d.getElementById('poke');assert.equal(d.title,'Squish Curiosity');assert(d.getElementById('face').style.filter.includes('75deg'));assert(!d.querySelector('iframe'));
 for(let i=0;i<15;i++)b.click();assert(d.body.classList.contains('angry'));assert(d.getElementById('face').src.endsWith('verity-angry.webp'));b.click();assert.equal(d.getElementById('message').textContent,'Stop.');
 const cooldown=[...timers.values()].find(t=>t.ms===5000);assert(cooldown);cooldown.fn();assert(!d.body.classList.contains('angry'));assert.equal(d.getElementById('message').textContent,'Phew. Okay, I feel better now.');
 }finally{dom.window.close();}
});

test('Manipulity uses a deeper saturated purple tint',()=>{
 const {dom,w}=game('20manipulity');try{
  assert.equal(w.document.title,'Squish Manipulity');
  const filter=w.document.getElementById('face').style.filter;
  assert(filter.includes('hue-rotate(245deg)'));assert(filter.includes('saturate(1.8)'));assert(filter.includes('brightness(.85)'));
 }finally{dom.window.close();}
});

test('too boring replaces direct talk links and preserves the current character',()=>{
 const {dom,w}=game('20curiosity');try{assert.equal(w.document.querySelector('#boring').getAttribute('href'),'/20tooboring?variant=curiosity');assert(![...w.document.querySelectorAll('a')].some(a=>a.textContent.includes('Talk to')));}finally{dom.window.close();}
 for(const yes of [true,false]){
 const question=new JSDOM(fs.readFileSync('verity-boring.html','utf8'),{url:'https://example.org/20tooboring?variant=manipulity',runScripts:'outside-only'});
 try{let delay,calls=0;question.window.setTimeout=(fn,ms)=>{delay=ms;calls++;return 1;};question.window.eval(fs.readFileSync('assets/verity-variants.js','utf8'));question.window.eval(fs.readFileSync('assets/verity-boring.js','utf8'));const d=question.window.document;assert.equal(d.querySelector('#question').textContent,'Am I really that boring?');assert(d.querySelector('img').style.filter.includes('245deg'));d.querySelector(yes?'#yes':'#no').click();assert.equal(delay,3000);assert.equal(d.body.classList.contains('angry'),yes);assert.equal(d.querySelector('#character').classList.contains('shaking'),yes);assert(d.querySelector('#choices').hidden);assert(!d.querySelector('#transition').hidden);assert.equal(d.querySelector('#question').textContent,yes?"Fine. FINE. Come in then. But don't expect me to be nice.":"Oh! Then have a happy exploration of Verity's world!");assert(d.querySelector('img').src.endsWith(yes?'verity-angry.webp':'verity-talking.webp'));d.querySelector('#yes').click();assert.equal(calls,1);}finally{question.window.close();}
 }
});
