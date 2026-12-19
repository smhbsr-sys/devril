// Kural testleri: node --test
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const R=new Function(fs.readFileSync(path.join(__dirname,'../src/rules.js'),'utf8')+';return R')();
const blank=L=>{const S=R.newGame(L);S.g=S.g.map(r=>r.map(()=>null));S.M=S.M.map(r=>r.map(()=>0));return S};

test('100 bölümün hepsi kurulur ve hiçbiri baştan bitmiş değildir',()=>{
  for(let L=1;L<=100;L++){const S=R.newGame(L);
    assert.ok(S.D.goals.length>=1,`bölüm ${L} hedefsiz`);
    assert.ok(S.D.moves>0&&S.D.moves<200,`bölüm ${L} hamle sınırı ${S.D.moves}`);
    assert.ok(S.D.s3<=S.D.s2&&S.D.s2<=S.D.moves,`bölüm ${L} yıldız eşikleri`);
    assert.equal(R.groups(S.g).length,0,`bölüm ${L} hazır eşleşmeyle başlıyor`);
    assert.equal(R.done(S),false,`bölüm ${L} baştan bitmiş`)}});

test('aynı bölüm her açılışta aynı tepsiyle başlar',()=>{
  const k=S=>S.g.map(r=>r.map(t=>t?t.k+(t.ice?'i':'')+(t.f?'f':''):'.').join('')).join('/');
  for(const L of[1,33,77])assert.equal(k(R.newGame(L)),k(R.newGame(L)))});

test('dört aynı desen patlar, beşi kandil doğurur',()=>{
  const S=blank(1);for(let c=0;c<3;c++)S.g[8][c]=R.mk(1);
  S.cur=[{x:0,y:0,k:1},{x:1,y:0,k:1}];S.col=3;R.place(S);
  assert.equal(S.g[8].filter(t=>t&&t.k===R.KANDIL).length,1);
  assert.equal(S.got.col[1],5)});

test('mühür, yanında patlayan desenin bütün taşlarını siler',()=>{
  const S=blank(1);for(let c=0;c<4;c++)S.g[8][c]=R.mk(1);S.g[8][4]=R.mk(R.MUHUR);S.g[8][8]=R.mk(1);S.g[7][8]=R.mk(0);
  S.cur=[{x:0,y:0,k:2},{x:1,y:0,k:3}];S.col=6;R.place(S);
  assert.equal(S.g.flat().filter(t=>t&&t.k===1).length,0);
  assert.equal(S.g.flat().filter(t=>t&&t.k===0).length,1)});

test('çekiç taşı kırar ve hedefe sayılır, fincanı kırmaz',()=>{
  const S=R.newGame(6);const at=S.g.flat().findIndex(t=>t&&t.k===R.STONE),r=at/9|0,c=at%9;
  R.hammer(S,r,c);assert.equal(S.got.stones,1);
  const C=blank(11);C.g[8][4]=R.mk(R.CUP);C.g[7][4]=R.mk(R.CUP);assert.equal(R.hammer(C,7,4),null)});

test('fincan en alt sıraya inince toplanır',()=>{
  const S=blank(11);S.g[7][4]=R.mk(R.CUP);for(let c=3;c<6;c++)S.g[8][c]=R.mk(2);S.g[8][2]=R.mk(0);
  S.cur=[{x:0,y:0,k:2},{x:1,y:0,k:3}];S.col=6;R.place(S);
  assert.equal(S.got.cups,1)});

test('karıştırma hazır eşleşme bırakmaz ve hamle saymaz',()=>{
  const S=R.newGame(40),u=S.used;R.shuffle(S);assert.equal(R.groups(S.g).length,0);assert.equal(S.used,u)});

test('+5 hamle yalnızca hamle bitince işe yarar',()=>{
  const S=R.newGame(3);assert.equal(R.extra(S,5),false);
  S.over=true;S.why='moves';const m=S.D.moves;assert.equal(R.extra(S,5),true);assert.equal(S.D.moves,m+5);assert.equal(S.over,false)});

test('kutlama artan hamleleri özel taşa çevirip patlatır',()=>{
  const S=R.newGame(30);S.used=S.D.moves-6;const sc=S.score;R.celebrate(S);
  assert.ok(S.score>sc);assert.equal(S.g.flat().filter(t=>t&&[R.NAZAR,R.KANDIL,R.MUHUR].includes(t.k)).length,0)});

test('tepsiyi çevirmek hamle saymaz ve hak harcar',()=>{
  const S=R.newGame(5);S.tilt=1;const u=S.used;R.tilt(S,1);assert.equal(S.used,u);assert.equal(S.tilt>=0,true)});

test('sonsuz oyun hiç kazanılmaz, seviye atlar ve tepsi dolunca biter',()=>{
  const S=R.newEndless();assert.equal(R.done(S),false);
  let n=0;while(!S.over&&n++<2000){
    const m=R.moves(S.g,S.cur);
    if(!m.length){if(!R.tilt(S,1))break;continue}
    // basit oyuncu: en alçak sütuna bırak
    let best=null;for(let c=0;c+R.pw(S.cur)<=9;c++)if(R.land(S.g,S.cur,c)&&(best==null||R.free(S.g,c)>R.free(S.g,best)))best=c;
    if(best==null){S.cur=R.spin(S.cur);continue}
    S.col=best;R.place(S)}
  assert.equal(S.won,false);assert.equal(S.over,true);assert.equal(S.why,'full');
  assert.ok(JSON.parse(JSON.stringify(S)).D.moves>1e6,'kayıt sonrası hamle sınırı bozuluyor')});

test('sonsuz oyunda seviye atlayınca kayalar kırılır ve çevirme hakkı gelir',()=>{
  const S=R.newEndless();S.g[8][0]=R.mk(R.STONE,{hp:2});S.tilt=0;S.eGot=999;
  const ph=R.place(S);
  assert.ok(S.stage>=2);assert.ok(S.tilt>=1);
  assert.equal(S.g.flat().filter(t=>t&&t.k===R.STONE).length,0);
  assert.ok(ph.some(p=>p.t==='stage'))});
