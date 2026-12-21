// Bölüm dengesi: her bölümü açgözlü bir botla defalarca oynatır, hamle sınırını ve yıldız eşiklerini hesaplar.
//
// Kullanım:
//   node tools/calibrate.js                     bütün bölümler, sonuçları yalnızca gösterir
//   node tools/calibrate.js --from 41 --to 50   bir aralık
//   node tools/calibrate.js --only 19,70 --variants 14
//   node tools/calibrate.js --write             sonuçları src/rules.js içindeki CAL dizisine yazar
//
// Seçenekler: --runs (bölüm başına oyun, varsayılan 24), --variants (denenecek tepsi düzeni, varsayılan 6), --variant (yalnızca bu düzen).
// Bot güçlendirici kullanmaz. Bütün bölümler iki çekirdekte birkaç dakika sürer.
const fs=require('fs'),path=require('path');
const RULES=path.join(__dirname,'../src/rules.js');
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]};
const from=+arg('from',1),to=+arg('to',100),runs=+arg('runs',24),variants=+arg('variants',6),write=process.argv.includes('--write');
const only=String(arg('only','')).split(',').filter(Boolean).map(Number);
const force=arg('variant',null)==null?null:+arg('variant');   // belirli bir tepsi düzenini dene

const src=fs.readFileSync(RULES,'utf8');
const R=new Function(src.replace(/\/\*CAL\*\/[\s\S]*?\/\*CALEND\*\//,'[]')+';return R')();
const CUR=JSON.parse(src.match(/\/\*CAL\*\/([\s\S]*?)\/\*CALEND\*\//)[1]||'[]');

const clone=S=>({...S,g:R.cp(S.g),M:R.cp(S.M),got:{...S.got,col:S.got.col.slice()}});
const W={color:10,cup:60,stone:25,ice:30,mark:15};
// Durumun ne kadar iyi olduğu: kalan hedefler, puan, komşu aynı desenler, yükseklik, fincanların derinliği, yanmak üzere olan fitiller
function val(S){
  if(S.won)return 1e7-S.used*10;
  if(S.over)return -1e7;
  const rm=R.rem(S);let v=0;S.D.goals.forEach((q,i)=>v-=rm[i]*W[q.t]);
  v+=S.score*.02;let a=0,h=0,cup=0,fz=0;const g=S.g,N=R.N;
  for(let c=0;c<N;c++)h=Math.max(h,N-R.free(g,c));
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const t=g[r][c];if(!t)continue;
    if(t.k<5){if(c<N-1&&g[r][c+1]&&g[r][c+1].k===t.k)a++;if(r<N-1&&g[r+1][c]&&g[r+1][c].k===t.k)a++}
    if(t.k===R.CUP)cup+=r;
    if(t.f&&t.f<10){fz+=(10-t.f)**2*3;for(const [p,q] of[[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(g[p]&&g[p][q]&&g[p][q].k===t.k)fz-=(10-t.f)*4}}
  return v+a*4-h*h*1.5+cup*6-fz+S.tilt*15}
// Bir hamle: bütün yerleşimleri ve iki çevirmeyi dener, en iyisini oynar
function bot(S,noTilt){
  let best=-Infinity,pick=null,p=S.cur;
  for(let o=0;o<4;o++){for(let c=0;c+R.pw(p)<=R.N;c++){if(!R.land(S.g,p,c))continue;const T=clone(S);T.cur=p;T.col=c;R.place(T);const v=val(T)+Math.random();if(v>best){best=v;pick={p,c}}}p=R.spin(p)}
  if(S.tilt&&(!noTilt||!pick))for(const d of[-1,1]){const T=clone(S);R.tilt(T,d);const v=val(T)-(pick?20:0)+Math.random();if(v>best){best=v;pick={d}}}
  if(!pick)return false;
  if(pick.d)R.tilt(S,pick.d);else{S.cur=pick.p;S.col=pick.c;R.place(S)}return true}
// Sınırsız hamleyle oynar; kazandıysa kaç hamlede bittiğini döndürür
function game(L,v,noTilt){const S=R.newGame(L,v);S.D.moves=999;let n=0;while(!S.over&&n++<300)if(!bot(S,noTilt))break;return S.won?S.used:Infinity}
// Botun kazanma oranı hedefi: 1. bölümde %93, 100. bölümde %50; her 10. bölüm biraz daha zor
const target=L=>Math.max(.45,.93-.43*(L-1)/99-(L%10===0?.08:0));

const out={},stat=[];
for(let L=from;L<=to;L++){if(only.length&&!only.includes(L))continue;
  let best=null;
  for(let v=force??0;v<(force==null?variants:force+1);v++){
    const r=[];for(let i=0;i<runs;i++)r.push(game(L,v));r.sort((x,y)=>x-y);
    const s=r.filter(isFinite).length/runs,md=r[Math.ceil(r.length/2)-1],t85=r[Math.ceil(r.length*.85)-1];
    const sc=s-(isFinite(t85)?Math.max(0,t85/md-2)*.1:.3);   // uzun kuyruklu düzenleri cezalandır
    if(!best||sc>best.sc)best={v,r,s,sc};if(s>=.9&&t85<=2*md+4)break}
  const {v,r,s}=best,q=p=>r[Math.min(r.length-1,Math.max(0,Math.ceil(p*r.length)-1))],fin=r.filter(isFinite);
  let lim=q(target(L));if(!isFinite(lim))lim=fin[fin.length-1]+2;
  lim=Math.min(Math.ceil(lim*(1.18-.12*(L-1)/99))+1,Math.ceil(q(.5)*1.7)+4);   // insan oyuncu için biraz pay, ama aşırı uzun değil
  const s2=Math.min(lim,q(.8)),s3=Math.min(s2,q(.5));
  out[L]=[v,lim,s3,s2];
  // Aynı sınırda tepsiyi yalnızca sıkışınca çeviren bot ne kadar kazanıyor?
  let nt=0;for(let i=0;i<runs;i++)if(game(L,v,true)<=lim)nt++;
  const wt=r.filter(x=>x<=lim).length;
  stat.push([L,wt/runs,nt/runs]);
  console.log(`Bölüm ${L} (${R.level(L,v).lay}): düzen ${v}, ortanca ${q(.5)} hamle → sınır ${lim}, yıldız ${s3}/${s2}; sınırda kazanma: çeviren %${Math.round(wt/runs*100)}, çevirmeyen %${Math.round(nt/runs*100)}`);
}
fs.writeFileSync(path.join(__dirname,`../dist/denge-${from}-${to}.json`),JSON.stringify(stat));
if(write){
  const cal=Array.from({length:100},(_,i)=>out[i+1]||CUR[i]);
  if(cal.some(c=>!c))throw new Error('Eksik bölüm var: önce bütün bölümleri çalıştırın');
  fs.writeFileSync(RULES,src.replace(/\/\*CAL\*\/[\s\S]*?\/\*CALEND\*\//,'/*CAL*/'+JSON.stringify(cal)+'/*CALEND*/'));
  console.log('src/rules.js güncellendi');
}
