// Devril oyun kuralları. Ekrandan bağımsızdır; tools/calibrate.js ve testler de bu dosyayı kullanır.
// CAL: her bölüm için [tepsi düzeni, hamle sınırı, 3 yıldız sınırı, 2 yıldız sınırı]. tools/calibrate.js üretir.
const CAL=/*CAL*/[[0,13,5,9],[0,12,5,7],[0,25,12,18],[0,20,9,14],[0,14,7,9],[0,12,5,7],[0,16,7,11],[0,18,8,13],[0,20,13,14],[0,32,17,26],[0,28,14,23],[1,21,10,19],[2,35,18,29],[0,16,7,11],[0,11,4,8],[0,1,0,0],[2,23,11,14],[0,1,0,0],[1,33,17,33],[3,32,22,26],[0,20,13,16],[1,37,19,33],[1,6,2,3],[0,23,11,23],[1,30,15,22],[0,35,18,30],[2,22,12,16],[0,30,15,26],[1,48,31,41],[2,36,27,33],[0,12,6,9],[1,25,16,21],[3,30,18,25],[1,23,14,19],[2,24,13,20],[0,19,10,15],[0,38,20,37],[0,20,13,16],[0,25,15,21],[0,40,22,40],[0,28,14,24],[0,24,14,20],[0,24,15,24],[0,31,18,27],[0,17,11,15],[0,29,18,25],[1,27,18,23],[0,28,20,25],[0,16,11,14],[1,30,24,27],[2,23,12,20],[2,28,20,26],[5,34,23,29],[4,37,28,35],[5,37,28,37],[2,33,22,33],[2,16,9,14],[5,34,22,34],[2,28,19,25],[0,45,35,45],[0,21,13,21],[1,34,25,32],[1,45,33,44],[0,29,20,28],[2,32,19,32],[0,30,20,27],[0,29,23,29],[2,29,23,27],[0,37,27,37],[0,44,33,44],[0,44,36,44],[0,22,15,22],[0,15,10,15],[1,42,32,42],[0,39,29,39],[11,71,57,71],[1,42,35,42],[0,12,7,12],[2,42,30,42],[0,43,37,43],[0,23,19,23],[0,43,33,43],[1,36,30,36],[2,34,29,34],[0,23,17,23],[4,33,25,33],[0,36,30,36],[3,24,19,24],[0,36,31,36],[3,45,41,45],[1,39,34,39],[0,51,42,51],[3,28,24,28],[0,39,32,39],[1,9,7,9],[1,28,24,28],[0,36,32,36],[0,39,33,39],[0,27,23,27],[5,44,40,44]]/*CALEND*/;
const R=(()=>{
const N=9,NEED=4,NZ_AT=6,STONE=8,NAZAR=9,CUP=10,KANDIL=11,MUHUR=12,MAXT=3,TEVERY=18;
const SPEC=t=>t&&(t.k===NAZAR||t.k===KANDIL||t.k===MUHUR);
let uid=1;
const mk=(k,o)=>Object.assign({id:uid++,k},o);
const empty=v=>Array.from({length:N},()=>Array(N).fill(v));
const cp=g=>g.map(r=>r.slice());
const adj=(r,c)=>[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N);
const isC=t=>t&&t.k<5;
function groups(g){
  const seen=empty(0),out=[];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const t=g[r][c];if(!isC(t)||seen[r][c])continue;
    const q=[[r,c]];seen[r][c]=1;
    for(let i=0;i<q.length;i++)for(const [a,b] of adj(...q[i])){const u=g[a][b];if(!seen[a][b]&&isC(u)&&u.k===t.k){seen[a][b]=1;q.push([a,b])}}
    if(q.length>=NEED)out.push(q)}
  return out}
// Bir patlama adımı. Grup: patlar (buz kırılır). Komşu: kaya hasar alır, buz kırılır, nazar patlar.
// Bir patlama adımı. Grup patlar (buz kırılır). Komşu: kaya hasar alır, buz kırılır, özel taş ateşlenir.
// seed: doğrudan vurulan kareler (çekiç, kutlama).
function pop(g,M,seed=[]){
  const gs=groups(g);if(!gs.length&&!seed.length)return null;
  const K=(r,c)=>r*N+c,G=new Set(),A=new Set(),B=new Set(),blast=[];
  for(const q of gs)for(const [r,c] of q)G.add(K(r,c));
  for(const q of gs)for(const [r,c] of q)for(const [a,b] of adj(r,c))if(!G.has(K(a,b))&&g[a][b])A.add(K(a,b));
  const most=()=>{const n=[0,0,0,0,0];for(const r of g)for(const t of r)if(isC(t))n[t.k]++;return n.indexOf(Math.max(...n))};
  const hit=(a,b)=>{const k=K(a,b);if(B.has(k))return;B.add(k);if(SPEC(g[a][b]))fire(a,b)};
  function fire(r,c,col){const k=g[r][c].k;blast.push([r,c,k]);
    if(k===NAZAR)for(let i=0;i<N;i++){hit(r,i);hit(i,c)}
    else if(k===KANDIL){for(let a=r-1;a<=r+1;a++)for(let b=c-1;b<=c+1;b++)if(a>=0&&b>=0&&a<N&&b<N)hit(a,b)}
    else{const cc=col??most();for(let a=0;a<N;a++)for(let b=0;b<N;b++){const t=g[a][b];if(isC(t)&&t.k===cc)hit(a,b)}}}
  for(const k of A){const r=k/N|0,c=k%N;if(SPEC(g[r][c])&&!B.has(k)){B.add(k);let col;for(const [a,b] of adj(r,c))if(G.has(K(a,b))){col=g[a][b].k;break}fire(r,c,col)}}
  for(const [r,c] of seed){const k=K(r,c);if(g[r][c]&&!B.has(k)){B.add(k);if(SPEC(g[r][c]))fire(r,c)}}
  const res={gone:[],crack:[],born:[],blast,groups:gs,col:[0,0,0,0,0],stones:0,ice:0,marks:0};
  const rm=(r,c)=>{const t=g[r][c];res.gone.push({r,c,k:t.k,id:t.id});if(t.k<5)res.col[t.k]++;if(t.k===STONE)res.stones++;if(t.ice)res.ice++;g[r][c]=null};
  const MK=new Set([...G,...[...B].filter(k=>g[k/N|0][k%N])]);for(const k of G)for(const [a,b] of adj(k/N|0,k%N))MK.add(K(a,b));
  for(const k of MK){const r=k/N|0,c=k%N;if(M[r][c]>0){M[r][c]--;res.marks++}}
  const melt=(r,c)=>{g[r][c]={...g[r][c],ice:0};res.ice++;res.crack.push([r,c,'ice'])};
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const t=g[r][c],k=K(r,c);if(!t)continue;
    if(B.has(k)){if(t.k!==CUP)rm(r,c)}
    else if(G.has(k)){t.ice?melt(r,c):rm(r,c)}
    else if(A.has(k)){if(t.k===STONE){if(t.hp>1){g[r][c]={...t,hp:t.hp-1};res.crack.push([r,c,'s'])}else rm(r,c)}else if(t.ice)melt(r,c)}}
  // 5 taş: kandil, 6: nazar, 7 ve fazlası: mühür
  for(const q of gs)if(q.length>=5){const e=q.filter(([r,c])=>!g[r][c]).sort((a,b)=>b[0]-a[0])[0];if(e){const kk=q.length>=7?MUHUR:q.length>=NZ_AT?NAZAR:KANDIL;g[e[0]][e[1]]=mk(kk);res.born.push([e[0],e[1],kk])}}
  return res}
function fall(g){const mv=[];for(let c=0;c<N;c++){let w=N-1;for(let r=N-1;r>=0;r--){const t=g[r][c];if(!t)continue;if(t.ice){w=r-1;continue}
  if(w!==r){g[w][c]=t;g[r][c]=null;mv.push({id:t.id,from:r,to:w})}w--}}return mv}
function collect(g){const o=[];for(let c=0;c<N;c++){const t=g[N-1][c];if(t&&t.k===CUP){o.push([N-1,c,t.id]);g[N-1][c]=null}}return o}
const turn=(g,d)=>g.map((_,r)=>g.map((_,c)=>d>0?g[N-1-c][r]:g[c][N-1-r]));
const free=(g,c)=>{let n=0;while(n<N&&!g[n][c])n++;return n};
const pw=p=>Math.max(...p.map(q=>q.x))+1;
const spin=p=>{const h=Math.max(...p.map(q=>q.y));return p.map(q=>({...q,x:h-q.y,y:q.x}))};
function land(g,p,c){if(c<0||c+pw(p)>N)return null;const used={},out=[];
  for(const q of [...p].sort((a,b)=>b.y-a.y)){const x=c+q.x,r=free(g,x)-1-(used[x]||0);if(r<0)return null;used[x]=(used[x]||0)+1;out.push({r,c:x,k:q.k,y:q.y})}
  return out}
function moves(g,p){const m=[];for(let o=0;o<4;o++){for(let c=0;c<N;c++){const l=land(g,p,c);if(l)m.push({o,c,l})}p=spin(p)}return m}
function piece(S){const n=S.D.colors,k=()=>Math.floor(Math.random()*n),p=[{x:0,y:0,k:k()},{x:1,y:0,k:k()}];
  if(Math.random()<S.D.triple){p.forEach(q=>q.y=1);p.push({x:0,y:0,k:k()})}return p}
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- 100 bölüm ---------- */
const CHN=['Lale bahçesi','Fincan çarşısı','Buz sarayı','Altın avlu','Taş ocağı','Fitil kulesi','Rüzgâr tepesi','Gece pazarı','Saray mutfağı','Sultan sofrası'];
const NEW={6:'stone',11:'cup',21:'ice',31:'mark',41:'hard',51:'fuse',61:'wind'};
const AT={stone:6,cup:11,ice:21,mark:31,hard:41,fuse:51,wind:61};
function level(L,v){
  const C=CAL[L-1]||[v||0,999,0,0];if(v==null)v=C[0];
  const r=rng(L*1013+v*7919+17),ri=(a,b)=>a+Math.floor(r()*(b-a+1)),d=(L-1)/99,ch=(L-1)/10|0,boss=L%10===0,has=k=>L>=AT[k],intro=NEW[L];
  const D={L,v,ch,boss,intro,colors:L<16?4:5,rows:L<31?3:4,tilt:boss?2:1,triple:L<4?0:Math.min(.35,.12+d*.3),stones:0,hard:0,ice:0,cups:0,marks:0,fuses:0,fuse:0,rain:0,wind:0,goals:[],moves:C[1],s3:C[2],s2:C[3]};
  const focus=['color','cup','ice','mark','stone'][ch],pool=['color','stone','cup','ice','mark'].filter(k=>k==='color'||has(k));
  const IG={stone:'stone',cup:'cup',ice:'ice',mark:'mark'};let kinds=[];
  if(IG[intro])kinds=[IG[intro]];
  else{const n=L<5?1:Math.min(3,(r()<.25+d*.55?2:1)+(boss&&L>20?1:0));
    if(focus&&focus!=='color'&&r()<.65)kinds.push(focus);
    while(kinds.length<n&&kinds.length<pool.length){const k=pool[ri(0,pool.length-1)];if(!kinds.includes(k))kinds.push(k)}}
  for(const k of kinds){
    if(k==='color')D.goals.push({t:'color',k:ri(0,D.colors-1),n:Math.round(7+d*9+(boss?3:0))});
    if(k==='cup')D.cups=Math.min(5,2+Math.floor(d*3)+(boss?1:0));
    if(k==='ice')D.ice=Math.min(10,3+Math.floor(d*6)+(boss?1:0));
    if(k==='mark')D.marks=Math.min(14,4+Math.floor(d*9)+(boss?2:0));
    if(k==='stone')D.stones=Math.min(10,3+Math.floor(d*6)+(boss?1:0));
  }
  if(has('stone')&&!kinds.includes('stone')&&r()<.6)D.stones=ri(2,3+Math.floor(d*5));
  if(has('ice')&&!kinds.includes('ice')&&r()<.35)D.ice=ri(2,5);
  if(has('hard'))D.hard=.3+.4*d;
  if(has('hard')&&(ch===4||r()<.35))D.rain=Math.max(5,8-Math.floor(d*3));
  if(ch===5||has('fuse')&&r()<.35){D.fuses=intro?1:ri(1,d>.7?2:1);D.fuse=Math.max(10,18-Math.floor(d*6))}
  if(ch===6||has('wind')&&r()<.4)D.wind=intro?6:ri(4,6);
  // Tepsi düzeni: 'alt' alttan dolu; 'duvar' bir kenarda yüksek yığın; 'kule' iki yüksek kule.
  // Duvar ve kulede hedefler yukarıda durur; onlara ulaşmanın asıl yolu tepsiyi çevirmektir.
  D.lay=L===3?'duvar':L>=8&&r()<Math.min(.75,.35+d*.5)?(r()<.6?'duvar':'kule'):'alt';
  if(D.lay!=='alt')D.tilt=Math.max(D.tilt,2);
  const g=empty(null),M=empty(0),F=[],U=[];   // F: dolu kareler; U: yığınların üst kısmı
  const fill=(y,c)=>{let n=0;do g[y][c]=mk(ri(0,D.colors-1));while(groups(g).length&&++n<50);F.push([y,c])};
  if(D.lay==='alt'){for(let y=N-D.rows;y<N;y++)for(let c=0;c<N;c++)fill(y,c)}
  else{
    const h=L===3?6:ri(6,7);let cols;
    if(D.lay==='duvar'){const w=L<20?2:3,left=r()<.5;cols=[...Array(w).keys()].map(i=>left?i:N-1-i)}
    else cols=r()<.5?[1,2,6,7]:[0,1,7,8];
    for(let c=0;c<N;c++)fill(N-1,c);
    for(const c of cols)for(let y=N-2;y>=N-h;y--){fill(y,c);if(y<=N-4)U.push([y,c])}}
  const take=(f,P=F)=>{for(let i=0;i<80;i++){const [y,c]=P[ri(0,P.length-1)];if(f(g[y][c],y,c))return[y,c]}return null};
  const G=U.length?U:F,gk=k=>kinds.includes(k);
  let n=0;for(let i=0;i<D.stones;i++){const p=take(t=>t.k<5,gk('stone')?G:F);if(p){g[p[0]][p[1]]=mk(STONE,{hp:r()<D.hard?2:1});n++}}D.stones=n;
  for(let i=0;i<D.ice;i++){const p=take(t=>t.k<5&&!t.ice,gk('ice')?G:F);if(p)g[p[0]][p[1]].ice=1}
  for(let i=0;i<D.fuses;i++){const p=take((t,y,c)=>t.k<5&&!t.ice&&!t.f&&(!y||!g[y-1][c]));if(p)g[p[0]][p[1]].f=D.fuse}
  if(D.lay==='alt'){const cs=[1,2,3,4,5,6,7];for(let i=0;i<D.cups;i++){const c=cs.splice(ri(0,cs.length-1),1)[0],y=N-D.rows+(i%2&&D.rows>3?1:0);g[y][c]=mk(CUP)}}
  else{let k=0;for(let i=0;i<D.cups;i++){const p=take(t=>t.k<5&&!t.ice&&!t.f,U);if(p){g[p[0]][p[1]]=mk(CUP);k++}}D.cups=k}
  let m=0;
  if(D.lay==='alt'){for(let i=0;i<300&&m<D.marks;i++){const y=ri(N-5,N-1),c=ri(1,4);if(M[y][c])continue;M[y][c]=M[y][N-1-c]=L>=71&&r()<.3?2:1;m+=c===4?1:2}}
  else{const P=[...U,...F.filter(([y])=>y===N-1)];for(let i=0;i<300&&m<Math.min(D.marks,P.length);i++){const [y,c]=P[ri(0,P.length-1)];if(M[y][c])continue;M[y][c]=L>=71&&r()<.3?2:1;m++}}
  if(kinds.includes('stone'))D.goals.push({t:'stone',n:D.stones});
  if(D.cups)D.goals.push({t:'cup',n:D.cups});
  if(kinds.includes('ice'))D.goals.push({t:'ice'});
  if(D.marks)D.goals.push({t:'mark'});
  D.g0=g;D.M0=M;return D}

/* ---------- Bir hamlenin akışı: her adım animasyon için kaydedilir ---------- */
const rem=S=>S.D.goals.map(q=>Math.max(0,q.t==='color'?q.n-S.got.col[q.k]:q.t==='cup'?q.n-S.got.cups:q.t==='stone'?q.n-S.got.stones:q.t==='ice'?S.g.flat().filter(t=>t&&t.ice).length:S.M.flat().reduce((a,b)=>a+b,0)));
const done=S=>!S.D.endless&&rem(S).every(n=>!n);
const snap=S=>({sc:S.score,rem:rem(S),tilt:S.tilt,charge:S.charge,st:S.stage,eg:S.eGot});
const points=(res,ch)=>(res.gone.length*10+res.ice*20+res.marks*20+res.groups.reduce((s,q)=>s+(q.length-NEED)*15,0))*ch;
function newGame(L,v){const D=level(L,v),S={L,D,g:D.g0,M:D.M0,score:0,used:0,tilt:D.tilt,charge:0,rainN:D.rain,windN:D.wind,windDir:1,got:{col:[0,0,0,0,0],cups:0,stones:0},chain:0,over:false,won:false,why:''};
  delete D.g0;delete D.M0;S.cur=piece(S);S.next=piece(S);S.col=Math.min(N>>1,N-pw(S.cur));return S}
function step(S,ph,ch,seed){const g0=cp(S.g),M0=cp(S.M),res=pop(S.g,S.M,seed);if(!res)return false;
  if(S.D.endless)S.eGot+=res.gone.length;
  const pt=points(res,ch);S.score+=pt;res.col.forEach((n,k)=>S.got.col[k]+=n);S.got.stones+=res.stones;
  S.charge+=res.gone.length;while(S.charge>=TEVERY){if(S.tilt>=MAXT){S.charge=TEVERY-1;break}S.charge-=TEVERY;S.tilt++}
  ph.push({t:'pop',g0,M0,g:cp(S.g),M:cp(S.M),res,ch,pt,at:seed&&seed[0],...snap(S)});return true}
function resolve(S,ph){let ch=0;
  for(let guard=0;guard<80;guard++){
    const mv=fall(S.g);if(mv.length)ph.push({t:'drop',mv,g:cp(S.g)});
    const cu=collect(S.g);if(cu.length){S.got.cups+=cu.length;S.score+=150*cu.length;ph.push({t:'cup',cells:cu,g:cp(S.g),...snap(S)});continue}
    if(!step(S,ph,ch+1))break;ch++}
  S.chain=Math.max(S.chain,ch);return ch}
function rotate(S,d,ph,auto){const p={t:'tilt',d,auto,g0:cp(S.g),M0:cp(S.M)};S.g=turn(S.g,d);S.M=turn(S.M,d);p.g=cp(S.g);p.M=cp(S.M);ph.push(p);resolve(S,ph)}
function check(S){if(S.over)return;if(done(S)){S.over=S.won=true;return}
  if(S.used>=S.D.moves){S.over=true;S.why='moves'}else if(!S.tilt&&!moves(S.g,S.cur).length){S.over=true;S.why='full'}}
function place(S){
  const l=!S.over&&land(S.g,S.cur,S.col);if(!l)return null;
  const ph=[],h=Math.max(...S.cur.map(q=>q.y))+1,mv=[];
  for(const q of l){const t=mk(q.k);S.g[q.r][q.c]=t;mv.push({id:t.id,from:q.y-h-.3,to:q.r})}
  S.used++;ph.push({t:'drop',mv,g:cp(S.g),place:1});
  S.cur=S.next;S.next=piece(S);S.col=Math.min(S.col,N-pw(S.cur));
  resolve(S,ph);
  if(!done(S)){
    if(S.D.rain&&--S.rainN<=0){S.rainN=S.D.rain;const cs=[...Array(N).keys()].filter(c=>free(S.g,c)>0),mv=[];
      for(let i=S.D.endless?1+Math.floor(S.stage/5):S.L>90?2:1;i--&&cs.length;){const c=cs.splice(Math.floor(Math.random()*cs.length),1)[0],y=free(S.g,c)-1,t=mk(STONE,{hp:Math.random()<S.D.hard?2:1});S.g[y][c]=t;mv.push({id:t.id,from:-1.3,to:y})}
      if(mv.length){ph.push({t:'drop',mv,g:cp(S.g),rain:1});resolve(S,ph)}}
    let boom=null,any=false;
    for(let y=0;y<N;y++)for(let c=0;c<N;c++){const t=S.g[y][c];if(t&&t.f){any=true;S.g[y][c]={...t,f:t.f-1};if(t.f<=1)boom=[y,c]}}
    if(any)ph.push({t:'tick',g:cp(S.g),boom});
    if(boom){S.over=true;S.why='fuse';return ph}
    if(S.D.wind&&--S.windN<=0){S.windN=S.D.wind;rotate(S,S.windDir,ph,1);S.windDir=-S.windDir}
  }
  stageUp(S,ph);check(S);return ph}
function tilt(S,d){if(S.over||!S.tilt)return null;S.tilt--;const ph=[];rotate(S,d,ph);stageUp(S,ph);check(S);return ph}
const stars=S=>S.used<=S.D.s3?3:S.used<=S.D.s2?2:1;
/* ---------- Güçlendiriciler ve kutlama ---------- */
function hammer(S,r,c){const t=S.g[r]&&S.g[r][c];if(S.over||!t||t.k===CUP)return null;const ph=[];step(S,ph,1,[[r,c]]);resolve(S,ph);check(S);return ph}
function shuffle(S){if(S.over)return null;const cells=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const t=S.g[r][c];if(isC(t)&&!t.ice)cells.push([r,c])}
  const g0=cp(S.g),ks=cells.map(([r,c])=>S.g[r][c].k);
  for(let i=0;i<60;i++){for(let j=ks.length-1;j>0;j--){const q=Math.random()*(j+1)|0;[ks[j],ks[q]]=[ks[q],ks[j]]}
    cells.forEach(([r,c],j)=>S.g[r][c]={...g0[r][c],k:ks[j]});if(!groups(S.g).length)break}
  const ph=[{t:'shuffle',g0,g:cp(S.g)}];resolve(S,ph);check(S);return ph}
function extra(S,n){if(S.why!=='moves')return false;S.D.moves+=n;S.over=false;S.why='';return true}
// Bölüm sonu: artan her hamle bir özel taşa dönüşür, sonra hepsi patlar.
function celebrate(S){const ph=[],left=Math.max(0,S.D.moves-S.used),n=Math.min(left,10);
  for(let i=0;i<n;i++){const cs=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const t=S.g[r][c];if(isC(t)&&!t.ice)cs.push([r,c])}
    if(!cs.length)break;const [r,c]=cs[Math.random()*cs.length|0],t=mk(i%3===2?NAZAR:KANDIL);S.g[r][c]=t;S.score+=50;
    ph.push({t:'spark',cell:[r,c,t.id],i,g:cp(S.g),left:left-i-1,...snap(S)})}
  S.score+=(left-n)*50;ph.push({t:'sync',left:0,...snap(S)});
  for(let guard=0;guard<40;guard++){let sp=null;for(let r=N-1;r>=0&&!sp;r--)for(let c=0;c<N;c++)if(SPEC(S.g[r][c])){sp=[r,c];break}
    if(!sp)break;step(S,ph,1,[sp]);resolve(S,ph)}
  return ph}
/* ---------- Sonsuz oyun: hamle sınırı yok, taş patlattıkça seviye atlanır, tepsi dolunca biter ---------- */
const eGoal=n=>30+n*10;                       // seviye atlamak için patlatılacak taş
function eRules(D,n){D.colors=n>=7?5:4;D.triple=n>=3?Math.min(.35,(n-2)*.05):0;D.rain=n>=3?Math.max(4,11-n):0;D.hard=n>=6?Math.min(.6,(n-5)*.1):0}
function newEndless(){
  const D={L:0,endless:true,ch:0,colors:4,rows:2,tilt:1,triple:0,stones:0,hard:0,ice:0,cups:0,marks:0,fuses:0,fuse:0,rain:0,wind:0,goals:[],moves:1e9,s3:0,s2:0};
  eRules(D,1);const g=empty(null),M=empty(0);
  for(let y=N-D.rows;y<N;y++)for(let c=0;c<N;c++){let n=0;do g[y][c]=mk(Math.random()*4|0);while(groups(g).length&&++n<50)}
  const S={L:0,D,g,M,score:0,used:0,tilt:D.tilt,charge:0,rainN:0,windN:0,windDir:1,got:{col:[0,0,0,0,0],cups:0,stones:0},chain:0,over:false,won:false,why:'',stage:1,eGot:0};
  S.cur=piece(S);S.next=piece(S);S.col=Math.min(N>>1,N-pw(S.cur));return S}
// Seviye atlayınca: oyun zorlaşır, bir çevirme hakkı gelir, tepsideki kayalar kırılır
function stageUp(S,ph){
  while(S.D.endless&&!S.over&&S.eGot>=eGoal(S.stage)){
    S.eGot-=eGoal(S.stage);S.stage++;eRules(S.D,S.stage);if(S.D.rain&&S.rainN<=0)S.rainN=S.D.rain;
    S.tilt=Math.min(MAXT,S.tilt+1);S.score+=100*S.stage;
    const st=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(S.g[r][c]&&S.g[r][c].k===STONE)st.push([r,c]);
    ph.push({t:'stage',n:S.stage,...snap(S)});if(st.length){step(S,ph,1,st);resolve(S,ph)}}}
return {newEndless,eGoal,N,STONE,NAZAR,CUP,KANDIL,MUHUR,hammer,shuffle,extra,celebrate,MAXT,TEVERY,CHN,NEW,mk,cp,groups,land,moves,spin,pw,free,level,newGame,place,tilt,rem,done,stars,setUid:n=>{uid=n}};
})();
