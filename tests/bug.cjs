const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom'),config=require('../vercel.json');
const html=fs.readFileSync('bug.html','utf8'),js=fs.readFileSync('assets/bug-viewer.js','utf8');
test('/bug and /bug/ serve the guarded local-only viewer page',()=>{
 for(const source of ['/bug','/bug/'])assert(config.rewrites.some(r=>r.source===source&&r.destination==='/bug.html'),source);
 assert(fs.readFileSync('scripts/build.cjs','utf8').includes("fs.copyFileSync('bug.html', 'public/bug.html')"));
 const dom=new JSDOM(html,{url:'https://example.org/bug'});
 try{const d=dom.window.document;
  assert.equal(d.querySelector('script').getAttribute('src'),'/assets/homework-access.js');
  assert.equal(d.querySelector('meta[name="robots"]').getAttribute('content'),'noindex,nofollow');
  const drop=d.getElementById('drop');assert(drop);assert.equal(drop.getAttribute('role'),'button');
  const input=d.getElementById('file');assert(input);assert(input.getAttribute('accept').includes('.cvclk'));
  assert(d.getElementById('report').hidden);
 }finally{dom.window.close();}
});
test('the viewer never uploads the file and never touches the network',()=>{
 assert(js.includes('window.CVCLK'));
 for(const forbidden of ['fetch(','XMLHttpRequest','WebSocket','sendBeacon'])assert(!js.includes(forbidden),forbidden);
 assert(!html.includes('fetch('));
 assert(js.includes('file.text()'));
});
test('unlocked cvclk JSON yields images and lines while protected bytes stay closed',()=>{
 const dom=new JSDOM(html,{url:'https://example.org/bug',runScripts:'outside-only'});
 try{const w=dom.window;w.eval(js);
  const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const sample=JSON.stringify({character:{name:'Pip',lines:['Ciao!','Tocca me']},picture:png,bubble:{data:'data:image/png;base64,'+png}});
  const result=w.CVCLK.parse(sample);
  assert(result.ok);
  assert.equal(result.report.images.length,2);
  assert.equal(JSON.stringify([...result.report.images].map(entry=>entry.path)),JSON.stringify(['$.picture','$.bubble.data']));
  assert.equal(JSON.stringify([...result.report.texts].map(entry=>entry.text)),JSON.stringify(['Pip','Ciao!','Tocca me']));
  assert(!w.CVCLK.parse(' not json at all').ok);
  const noImages=w.CVCLK.parse('{"character":"Pip"}');
  assert(noImages.ok);assert.equal(noImages.report.images.length,0);assert.equal(noImages.report.texts.length,1);
  assert(w.CVCLK.base64ToDataURL(png).startsWith('data:image/png;base64,'));
  assert.equal(w.CVCLK.base64ToDataURL('notanimagejustsometextpaddedtosixtyfourcharacterslongokxx'),null);
 }finally{dom.window.close();}
});
