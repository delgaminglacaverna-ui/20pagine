const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const html=fs.readFileSync('bloodaltar.html','utf8');
test('Bloodaltar routes and build preserve homework guard and explicit public reader access',()=>{
 const config=require('../vercel.json');
 for(const source of ['/bloodaltar','/bloodaltar/'])assert(config.rewrites.some(r=>r.source===source&&r.destination==='/bloodaltar.html'));
 assert(html.includes('/assets/homework-access.js'));
 assert(fs.readFileSync('scripts/build.cjs','utf8').includes("fs.copyFileSync('bloodaltar.html', 'public/bloodaltar.html')"));
});
test('Bloodaltar documents custom economy, spells, Blight survival and reversions',()=>{
 const dom=new JSDOM(html);try{
 const d=dom.window.document,t=d.body.textContent;
 for(const phrase of ['66.7%','33.3%','×1.10','×0.85','never accumulated Blood points','Gold does not double','1/120','0.5 seconds','150 seconds','1 HP floor','Enemies can kill Blight at any time','20 base damage explosion within 3 studs','1.5× damage','240 → 120','0.4 to 0.5','not an official game update'])assert(t.includes(phrase),phrase);
 const rows=[...d.querySelectorAll('#spell-reference tbody tr')].map(r=>[...r.querySelectorAll('td')].map(x=>x.textContent));
 assert.deepEqual(rows,[['90','234','378','3','7s'],['432','1,152','1,872','6','15s'],['240','720','1,200','9','30s']]);
 for(const a of d.querySelectorAll('a[href^="#"]'))if(a.hash)assert(d.getElementById(decodeURIComponent(a.hash.slice(1))),a.hash);
 }finally{dom.window.close();}
});
test('Bloodaltar calculator scales spell damage at all reference levels and stars',()=>{
 const dom=new JSDOM(html,{runScripts:'outside-only'});try{
 dom.window.eval(fs.readFileSync('assets/bloodaltar.js','utf8'));
 const d=dom.window.document;
 for(const l of [0,10,20])for(const s of [1,1.5,2]){
 d.querySelector('#bank-level').value=l;d.querySelector('#bank-stars').value=s;
 d.querySelector('#bank-level').dispatchEvent(new dom.window.Event('input'));
 const value=d.querySelector('#spell-result').textContent;
 for(const n of [(90+14.4*l)*s,(432+72*l)*s,(240+48*l)*s,(30+6*l)*s])assert(value.includes(Number(n.toFixed(2)).toLocaleString('en-US')),value);
 }
 }finally{dom.window.close();}
});
