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
test('Bloodaltar mirrors Sword wiki structure with complete article sections and media',()=>{
 const dom=new JSDOM(html);try{
 const d=dom.window.document;
 for(const selector of ['.community-header .ch-logo img','.local-nav','.page-actions','.notice','.bank-nav','.portable-infobox .pi-image img','.page-content .toc','.tabber #bank-panel','.tabber #blight-panel','.history','.legend','.page-footer .license-description','.global-footer'])assert(d.querySelector(selector),selector);
 for(const id of ['Appearance','Usage','Statistics','Update_History','Gallery','Abilties','Friendly_Blight','Ability_Icons','Misc.','Audio','Bloodaltar','Friendly_Blight_2','Voice-lines','Blight_Dialogue','Spawning:','Dying/Despawning:','(Unused)_Attempting_to_spawn_Blight_in_Exsanguination:','Trivia'])assert(d.getElementById(id),id);
 assert.equal(d.querySelectorAll('.gallery-item').length,19);
 assert.equal(d.querySelectorAll('audio[controls][src]').length,17);
 assert.equal(d.querySelectorAll('#bank-tab:checked').length,1);
 assert.equal(d.querySelectorAll('input[name="bloodaltar-stats"]').length,2);
 assert(d.querySelector('#blight-panel').textContent.includes('Crystalline Slam:'));
 assert(d.querySelector('#blight-panel').textContent.includes('240 total'));
 assert.equal(d.getElementById('Blight_Dialogue').parentElement.nextElementSibling.querySelectorAll('li').length,11);
 for(const script of d.querySelectorAll('script[src]'))assert(script.getAttribute('src').startsWith('/assets/'));
 for(const privateValue of ['csrfToken','watchToken','wgUserName','userEmailHashes','fandomTrack','load.php'])assert(!html.includes(privateValue),privateValue);
 const css=fs.readFileSync('assets/bloodaltar.css','utf8');
 assert(css.includes('#bank-tab:checked~.panels>#bank-panel'));
 assert(css.includes('#blight-tab:checked~.panels>#blight-panel'));
 assert(css.includes('.portable-infobox{float:right;width:270px'));
 }finally{dom.window.close();}
});
test('Bloodaltar permanent Christmas income buff changes only battle bank level eight',()=>{
 const dom=new JSDOM(html);try{
 const d=dom.window.document;
 const rows=[...d.querySelectorAll('#income-reference tbody tr')];
 assert.deepEqual(rows.map(r=>Number(r.dataset.bankLevel)),[1,2,3,4,5,6,7,8]);
 assert.deepEqual(rows.map(r=>Number(r.dataset.income)),[10,11,12,15,16,20,30,34.5]);
 assert.equal(30*1.15,34.5);
 const t=d.querySelector('[data-stat="bank-income"]').textContent;
 for(const phrase of ['in-battle bank levels 1–7','not the shop Bank Income upgrade track','all upgrade costs are unchanged','maximum bank level stays 8','not Investment’s 12','×34.5/sec'])assert(t.includes(phrase),phrase);
 assert(d.body.textContent.includes('remain active after Christmas'));
 assert(d.querySelector('#christmas-history').textContent.includes("Bloodaltar's Level 7 -> Level 8 bank upgrade now gives 15% more income (x34.5/sec instead of x30/sec) instead of 0% more income."));
 }finally{dom.window.close();}
});
test('Bloodaltar preserves dated history and explicitly marks all five nerf reversions',()=>{
 const dom=new JSDOM(html);try{
 const d=dom.window.document;
 const ids=[...d.querySelectorAll('.history h3 .mw-headline')].map(n=>n.id);
 assert.deepEqual(ids,['May_27','May_30','June_19','December_6','December_25']);
 const tables=[...d.querySelectorAll('.history table')];
 assert.deepEqual(tables.map(t=>t.rows.length),[1,4,7,12,8]);
 assert.equal(d.querySelectorAll('.history .history-icon.nerf').length,5);
 for(const cell of d.querySelectorAll('.history .history-icon.nerf'))assert(cell.nextElementSibling.querySelector('strong').textContent.startsWith('Reverted on December 25, 2026:'));
 const toc=d.querySelector('.toc a[href="#December_25"]');assert.match(toc.textContent,/4\.5/);
 assert(d.querySelector('.history').textContent.includes('lightning ability now drops more pellets'));
 }finally{dom.window.close();}
});
