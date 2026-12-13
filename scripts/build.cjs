const routing = require('@vercel/routing-utils').getTransformedRoutes(require('../vercel.json'));
if (routing.error) throw Error('Vercel routing: ' + routing.error.message);
require('./sync-engine.cjs');
require('./sync-coach.cjs');
const fs = require('node:fs');
fs.writeFileSync('assets/legacy-layout.css', require('./legacy-css.cjs')(fs.readFileSync('index.html', 'utf8')));
fs.mkdirSync('public', { recursive: true });
fs.copyFileSync('index.html', 'public/index.html');
fs.cpSync('assets', 'public/assets', { recursive: true });

fs.copyFileSync('panel.html', 'public/panel.html');
const catalog = require('./text-catalog.cjs')(fs.readFileSync('index.html', 'utf8'));
const gateWords = require('node:vm').runInNewContext(
  fs.readFileSync('assets/entry-gate.js', 'utf8') + '; EntryGate.TEXT'
);
const gateCatalog = Object.values(gateWords).flatMap(Object.values);
fs.writeFileSync('public/assets/text-catalog.json', JSON.stringify([...new Set([...catalog, ...gateCatalog])].sort(), null, 2));

fs.copyFileSync('boring.html', 'public/boring.html');
fs.mkdirSync('public/assets/vendor', { recursive: true });
fs.copyFileSync('node_modules/chess.js/dist/esm/chess.js', 'public/assets/vendor/chess.js');
for (const ext of ['js', 'wasm']) fs.copyFileSync(`node_modules/stockfish/bin/stockfish-18-lite-single.${ext}`, `public/assets/vendor/stockfish-18-lite-single.${ext}`);
fs.copyFileSync('node_modules/stockfish/Copying.txt', 'public/assets/vendor/STOCKFISH-LICENSE.txt');

fs.copyFileSync('mortis.html', 'public/mortis.html');

fs.copyFileSync('secret.html', 'public/secret.html');

// Vercel serves this with HTTP 404 for unknown static routes; do not catch API routes.
fs.copyFileSync('404.html', 'public/404.html');

fs.copyFileSync('manometti.html', 'public/manometti.html');

fs.copyFileSync('verity.html', 'public/verity.html');

fs.copyFileSync('verity-world.html', 'public/verity-world.html');

fs.copyFileSync('verity-boring.html', 'public/verity-boring.html');

// Publish the uploaded standalone page under a URL-safe filename.
fs.copyFileSync('tarnished_sword_rework (2).html', 'public/tarnished-sword.html');

fs.copyFileSync('compiti.html', 'public/compiti.html');
fs.copyFileSync('bug.html', 'public/bug.html');
fs.copyFileSync('button.html', 'public/button.html');
fs.copyFileSync('metal.html', 'public/metal.html');
const audioFiles = [];
function collectAudio(dir) { for (const file of fs.readdirSync(dir, { withFileTypes: true })) { const path = dir + '/' + file.name; if (file.isDirectory()) collectAudio(path); else if (/\.(mp3|mpeg|wav|ogg|flac)$/i.test(file.name)) audioFiles.push('/' + path.replace(/^public\//, '')); } }
collectAudio('public/assets');
fs.writeFileSync('public/assets/site-audio.json', JSON.stringify(audioFiles.sort()));
fs.copyFileSync('spooky.html', 'public/spooky.html');
// Fail the build if any deployed HTML page bypasses the global homework check.
for (const file of fs.readdirSync('public').filter(name => name.endsWith('.html'))) {
 if (!fs.readFileSync('public/' + file, 'utf8').includes('/assets/homework-access.js')) throw Error('Missing homework guard: ' + file);
}

// Reuse the real media pools from the existing game advertisements.
const adHtml = fs.readFileSync('index.html', 'utf8');
const vmAds = require('node:vm');
const gdAds = JSON.parse(adHtml.match(/const GD_AD_VIDEOS = (\[[^;]+\]);/)[1]);
const tbbAds = vmAds.runInNewContext('(' + adHtml.match(/n1\s*=\s*(\[[\s\S]*?\])/)[1] + ')');
const risioAds = vmAds.runInNewContext('(' + adHtml.match(/const ENFOSI_MEDIA = (\[[\s\S]*?\]);/)[1] + ')');
fs.writeFileSync('public/assets/chaos-ads.json', JSON.stringify([
 ...gdAds.map(id => ({kind:'youtube',src:id,label:'GD AD'})),
 ...tbbAds.map(id => ({kind:'youtube',src:id,label:'TBB AD'})),
 ...risioAds.map(item => ({kind:item.type === 'gif' ? 'image' : 'video',src:item.src,label:'ENFOSI AD'})),
]));

fs.copyFileSync('llms.txt', 'public/llms.txt');
