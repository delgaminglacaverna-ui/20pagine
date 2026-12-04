const {test}=require('node:test');const assert=require('node:assert/strict');const config=require('../vercel.json');
test('Verity aliases redirect directly to the supplied Squish Verity site',()=>{
 for(const source of ['/verity','/verity/']){
  const routes=config.redirects.filter(r=>r.source===source);assert.equal(routes.length,1);
  assert.equal(routes[0].destination,'https://verity-7178.vercel.app/');assert.equal(routes[0].permanent,false);
  assert(!config.rewrites.some(r=>r.source===source));
 }
});
