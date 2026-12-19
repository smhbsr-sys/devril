// src/ klasöründen oynanabilir sürümleri üretir:
//   dist/devril.html  tek dosya; her tarayıcıda açılır, internet gerekmez
//   dist/web/         telefona kurulabilir sürüm (PWA) ve Android uygulamasının içeriği
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,readdirSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';

const src=f=>readFileSync(new URL('../src/'+f,import.meta.url));
const out=new URL('../dist/',import.meta.url);
const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url)));

// Yazı tiplerini dosyanın içine göm
const css=src('style.css').toString().replace(/url\(fonts\/([\w.-]+)\)/g,(_,f)=>`url(data:font/woff2;base64,${src('fonts/'+f).toString('base64')})`);
// "</script" gibi dizeler HTML'i bozmasın
const js=f=>src(f).toString().replace(/<\/script/gi,'<\\/script');
const page=src('index.html').toString()
  .replace('<link rel="stylesheet" href="style.css">',()=>`<style>\n${css}</style>`)
  .replace('<script src="rules.js"></script>',()=>`<script>\n${js('rules.js')}</script>`)
  .replace('<script src="game.js"></script>',()=>`<script>\n${js('game.js')}</script>`);
if(/src="(rules|game)\.js"|href="style\.css"/.test(page))throw new Error('Gömülemeyen dosya kaldı');

rmSync(out,{recursive:true,force:true});
mkdirSync(new URL('web/icons/',out),{recursive:true});
writeFileSync(new URL('devril.html',out),page.replace('<!--PWA-->\n',''));

const pwa=`<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#1c3fa8">
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Devril">
`;
const web=page.replace('<!--PWA-->\n',pwa);
writeFileSync(new URL('web/index.html',out),web);
for(const f of readdirSync(new URL('../src/icons/',import.meta.url)))copyFileSync(new URL('../src/icons/'+f,import.meta.url),new URL('web/icons/'+f,out));
writeFileSync(new URL('web/manifest.webmanifest',out),JSON.stringify({
  name:'Devril',short_name:'Devril',description:'Çini desenli, 100 bölümlük blok ve renk eşleştirme bulmacası',
  lang:'tr',start_url:'./',scope:'./',display:'standalone',orientation:'portrait',background_color:'#1c3fa8',theme_color:'#1c3fa8',
  icons:[{src:'icons/icon-192.png',sizes:'192x192',type:'image/png'},{src:'icons/icon-512.png',sizes:'512x512',type:'image/png'},
    {src:'icons/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,2));
// Sürüm her değiştiğinde önbellek yenilenir
const ver=pkg.version+'-'+createHash('sha1').update(web).digest('hex').slice(0,8);
writeFileSync(new URL('web/sw.js',out),`// Devril çevrimdışı önbelleği
const CACHE='devril-${ver}',FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))))});
`);
console.log(`Hazır: dist/devril.html (${(page.length/1024).toFixed(0)} KB) ve dist/web/ (sürüm ${ver})`);
