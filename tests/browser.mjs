// Tarayıcı testi: derlenmiş oyunu açar, birkaç hamle oynar, çekici ve karıştırmayı dener, hata arar.
// Önce: npm run build. Chrome yolu: CHROME=/yol/chrome npm run test:browser
import {chromium} from 'playwright-core';
import {fileURLToPath} from 'node:url';
const chrome=process.env.CHROME||'/usr/bin/google-chrome';
const browser=await chromium.launch({executablePath:chrome});
let fail=0;
for(const f of['dist/devril.html','dist/web/index.html']){
  const pg=await browser.newPage({viewport:{width:390,height:800}}),errs=[];
  pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+fileURLToPath(new URL('../'+f,import.meta.url)));
  await pg.waitForSelector('#dlg.on');
  while(await pg.evaluate('document.getElementById("dlg").classList.contains("on")'))await pg.click('#card .bt button');
  const idle=()=>pg.waitForFunction('!__t.busy',null,{timeout:20000});
  for(let i=0;i<8;i++){await pg.keyboard.press(i%2?'ArrowRight':'ArrowLeft');await pg.keyboard.press('ArrowDown');await idle();if(await pg.evaluate('__t.S.over'))break}
  await pg.evaluate('__t.useShf()');await idle();
  const fonts=await pg.evaluate('document.fonts.check("20px Lalezar")');
  const st=await pg.evaluate('({used:__t.S.used,coin:__t.prog.coin,sw:document.documentElement.scrollWidth})');
  const ok=!errs.length&&st.used>0&&st.sw<=390&&fonts;
  if(!ok)fail++;
  console.log(`${ok?'tamam':'HATA '}  ${f}: ${st.used} hamle, ${st.coin} altın, yazı tipi ${fonts?'yüklü':'yok'}${errs.length?', hatalar: '+errs.join(' | '):''}`);
  await pg.close()}
await browser.close();process.exit(fail?1:0);
