// Devril ekranı: çizim, animasyon, harita, pencereler ve girdi. Kurallar rules.js içindedir.
{
const {N,STONE,NAZAR,CUP,KANDIL,MUHUR}=R,$=i=>document.getElementById(i);
const KEY='devril-v2',mem={};
const load=k=>{try{const v=localStorage.getItem(KEY+k);return v==null?mem[k]??null:JSON.parse(v)}catch(e){return mem[k]??null}};
const save=(k,v)=>{mem[k]=v;try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch(e){}};
let prog=load('prog');if(!prog||!prog.st)prog={st:Array(100).fill(0),sc:Array(100).fill(0)};if(prog.coin==null)prog.coin=150;
const PRICE={ham:30,shf:40,more:60};
let sound=load('snd')!==false,S=null,V=null,busy=false,hover=true;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=n=>n.toLocaleString('tr-TR');

/* ---------- Ses ---------- */
let ac;const SC=[0,2,4,7,9,12,14,16,19,21,24];
function note(i,when=0,type='triangle',vol=.16,len=.28){
  if(!sound)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{});
    const t=ac.currentTime+when,o=ac.createOscillator(),a=ac.createGain();o.type=type;
    o.frequency.value=294*2**(SC[Math.min(i,SC.length-1)]/12);
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(vol,t+.008);a.gain.exponentialRampToValueAtTime(.001,t+len);
    o.connect(a).connect(ac.destination);o.start(t);o.stop(t+len+.02)}catch(e){}}
function thud(f=170){
  if(!sound||!ac)return;
  const t=ac.currentTime,o=ac.createOscillator(),a=ac.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.35,t+.1);
  a.gain.setValueAtTime(.25,t);a.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+.14)}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};

/* ---------- Çizim: taşlar ve simgeler ---------- */
const COL_CINI=[['#2450c8','#16358f'],['#e0442f','#a62b1b'],['#f2b02e','#bf7d0c'],['#17a3ad','#0d727b'],['#7a2f74','#521a4e']];
const CNAME_CINI=['mavi yıldız','kırmızı lale','sarı çiçek','turkuaz yaprak','mor çintemani'];
const petal=(x,a,l,w)=>{x.save();x.rotate(a);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(w,-l*.55,0,-l);x.quadraticCurveTo(-w,-l*.55,0,0);x.fill();x.restore()};
const MOTIF_CINI=[
  (x,d)=>{for(const a of[0,Math.PI/4]){x.save();x.rotate(a);x.fillRect(-.21,-.21,.42,.42);x.restore()}x.fillStyle=d;x.beginPath();x.arc(0,0,.1,0,7);x.fill()},
  (x,d)=>{x.beginPath();x.moveTo(0,.31);x.bezierCurveTo(-.34,.28,-.32,-.1,-.23,-.31);x.quadraticCurveTo(-.14,-.16,-.09,-.14);x.quadraticCurveTo(-.04,-.2,0,-.35);x.quadraticCurveTo(.04,-.2,.09,-.14);x.quadraticCurveTo(.14,-.16,.23,-.31);x.bezierCurveTo(.32,-.1,.34,.28,0,.31);x.fill();x.fillStyle=d;x.translate(0,.2);petal(x,0,.32,.13)},
  (x,d)=>{for(let i=0;i<8;i++)petal(x,i*Math.PI/4,.35,.15);x.fillStyle=d;x.beginPath();x.arc(0,0,.09,0,7);x.fill()},
  (x,d)=>{x.rotate(.75);x.translate(0,.36);petal(x,0,.74,.42);x.strokeStyle=d;x.lineWidth=.05;x.lineCap='round';x.beginPath();x.moveTo(0,-.06);x.lineTo(0,-.56);for(const y of[-.2,-.35]){x.moveTo(0,y);x.lineTo(-.1,y-.1);x.moveTo(0,y);x.lineTo(.1,y-.1)}x.stroke()},
  (x,d)=>{for(const [a,b] of[[0,-.17],[-.18,.14],[.18,.14]]){x.fillStyle='#fff';x.beginPath();x.arc(a,b,.155,0,7);x.fill();x.fillStyle=d;x.beginPath();x.arc(a,b+.045,.075,0,7);x.fill()}}
];
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
/* ---------- Temalar: taşların rengi ve sembolü ---------- */
// Gezegen: uzay koyusu taşlarda parlak gezegenler; her renk ayrı bir şekil, renge bakmadan da ayırt edilir
function sphere(x,r,a,b,L){const g=x.createRadialGradient(-r*.4,-r*.45,r*.08,0,0,r);g.addColorStop(0,L);g.addColorStop(.55,a);g.addColorStop(1,b);x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill()}
const inside=(x,r,f)=>{x.save();x.beginPath();x.arc(0,0,r,0,7);x.clip();f();x.restore()};
const PLANET=[
  (x,a,b,L)=>{const r=.31;sphere(x,r,a,b,L);inside(x,r,()=>{x.fillStyle='#3ddc84';for(const [p,q,w,h,t] of[[-.12,-.08,.14,.09,.4],[.12,.1,.12,.08,-.3],[.15,-.15,.06,.05,0],[-.06,.19,.08,.05,.2]]){x.beginPath();x.ellipse(p,q,w,h,t,0,7);x.fill()}
    x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=.035;x.lineCap='round';x.beginPath();x.moveTo(-.24,.04);x.quadraticCurveTo(-.06,-.02,.08,.03);x.moveTo(-.03,-.21);x.quadraticCurveTo(.1,-.25,.21,-.18);x.stroke()})},
  (x,a,b,L)=>{const r=.31;sphere(x,r,a,b,L);inside(x,r,()=>{x.fillStyle=b;for(const [p,q,z] of[[-.1,-.04,.075],[.13,.07,.06],[0,.17,.045],[.15,-.12,.035],[-.16,.15,.03]]){x.beginPath();x.arc(p,q,z,0,7);x.fill()}
    x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.ellipse(0,-.31,.14,.07,0,0,7);x.fill()})},
  (x,a,b,L)=>{const r=.21;x.lineCap='round';x.lineWidth=.065;x.strokeStyle=L;x.beginPath();x.ellipse(0,0,.43,.12,-.35,Math.PI,2*Math.PI);x.stroke();
    sphere(x,r,a,b,L);inside(x,r,()=>{x.fillStyle='rgba(120,60,0,.18)';x.fillRect(-r,-.05,2*r,.05);x.fillRect(-r,.07,2*r,.035)});
    x.strokeStyle=L;x.beginPath();x.ellipse(0,0,.43,.12,-.35,0,Math.PI);x.stroke();x.strokeStyle=a;x.lineWidth=.025;x.beginPath();x.ellipse(0,0,.35,.095,-.35,.15,Math.PI-.15);x.stroke()},
  (x,a,b,L)=>{const r=.31;sphere(x,r,a,b,L);inside(x,r,()=>{x.fillStyle='rgba(0,50,20,.3)';for(const [q,h] of[[-.18,.035],[-.06,.045],[.07,.035],[.19,.04]]){x.beginPath();x.ellipse(0,q,.42,h,0,0,7);x.fill()}
    x.fillStyle='rgba(255,255,255,.4)';x.fillRect(-r,-.12,2*r,.025);x.fillStyle=L;x.beginPath();x.ellipse(.11,.13,.075,.045,0,0,7);x.fill()})},
  (x,a,b,L)=>{const r=.23;x.lineCap='round';x.lineWidth=.055;x.strokeStyle=L;x.beginPath();x.ellipse(0,0,.1,.43,.3,Math.PI/2,Math.PI*1.5);x.stroke();
    sphere(x,r,a,b,L);x.strokeStyle=L;x.beginPath();x.ellipse(0,0,.1,.43,.3,-Math.PI/2,Math.PI/2);x.stroke()}
];
const THEMES={
  cini:{name:'Çini',desc:'Lale, karanfil ve çintemani desenleri; kobalt mavisi zemin.',col:COL_CINI,motif:MOTIF_CINI,names:CNAME_CINI,frame:'#0c1f5c'},
  gezegen:{name:'Gezegen',desc:'Yıldızlı uzayda parlak gezegenler: Dünya, Mars, Satürn, Jüpiter, Uranüs.',frame:'#232a8f',board:'#0a0d2e',check:'#11164a',look:'space',
    col:[['#1e90ff','#0a3d9e','#a6d8ff'],['#ff3d2e','#9e1408','#ffb4a3'],['#ffd23a','#c47f00','#fff4b8'],['#2ee86a','#0a7a35','#b8ffd0'],['#b45cff','#5a12b8','#ead0ff']],
    motif:PLANET,names:['mavi Dünya','kırmızı Mars','sarı Satürn','yeşil Jüpiter','mor Uranüs']}};
let skin='cini',COL=COL_CINI,MOTIF=MOTIF_CINI,CNAME=CNAME_CINI;
function applySkin(k){skin=THEMES[k]?k:'cini';const t=THEMES[skin];COL=t.col;MOTIF=t.motif;CNAME=t.names;document.documentElement.dataset.skin=skin}
function art(x,key,s){ // merkez 0,0, kenar s
  x.save();x.scale(s,s);
  if(key===NAZAR){
    for(const [r,c,y] of[[.46,'#0f2a80',.02],[.43,'#1f4fd0',-.01],[.28,'#fff',-.01],[.18,'#4fc3e8',-.01],[.09,'#0c1440',-.01]]){x.fillStyle=c;x.beginPath();x.arc(0,y,r,0,7);x.fill()}
    x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(-.2,-.28,.1,.05,-.7,0,7);x.fill();
  }else if(key===CUP){
    x.fillStyle='#bf7d0c';x.beginPath();x.arc(0,.03,.46,0,7);x.fill();
    x.fillStyle='#f6c445';x.beginPath();x.arc(0,-.01,.45,0,7);x.fill();
    x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.arc(0,-.01,.37,3.6,5.6);x.lineTo(0,-.01);x.fill();
    x.fillStyle='#fff';x.beginPath();x.ellipse(0,.23,.33,.08,0,0,7);x.fill();
    x.strokeStyle='#fff';x.lineWidth=.065;x.beginPath();x.arc(.21,-.01,.1,-1.3,1.3);x.stroke();
    x.beginPath();x.moveTo(-.23,-.17);x.lineTo(.23,-.17);x.lineTo(.17,.15);x.quadraticCurveTo(0,.25,-.17,.15);x.closePath();x.fill();
    x.fillStyle='#e0442f';x.fillRect(-.21,-.07,.42,.075);
    x.fillStyle='#5a2d17';x.beginPath();x.ellipse(0,-.17,.22,.055,0,0,7);x.fill();
  }else if(key===KANDIL){
    x.fillStyle='#8c2214';x.beginPath();x.arc(0,.03,.46,0,7);x.fill();
    x.fillStyle='#e0442f';x.beginPath();x.arc(0,-.01,.45,0,7);x.fill();
    x.fillStyle='rgba(255,214,120,.4)';x.beginPath();x.arc(0,.02,.32,0,7);x.fill();
    x.fillStyle='#f6c445';x.fillRect(-.03,-.4,.06,.1);
    x.beginPath();x.moveTo(0,-.32);x.bezierCurveTo(.32,-.2,.27,.12,.12,.26);x.lineTo(-.12,.26);x.bezierCurveTo(-.27,.12,-.32,-.2,0,-.32);x.fill();
    x.fillStyle='#fff6d8';x.beginPath();x.moveTo(0,-.17);x.bezierCurveTo(.17,-.06,.14,.1,.07,.18);x.lineTo(-.07,.18);x.bezierCurveTo(-.14,.1,-.17,-.06,0,-.17);x.fill();
    x.fillStyle='#ff8a1f';x.beginPath();x.moveTo(0,-.1);x.quadraticCurveTo(.08,.05,0,.13);x.quadraticCurveTo(-.08,.05,0,-.1);x.fill();
    x.fillStyle='#bf7d0c';x.fillRect(-.14,.25,.28,.06);
  }else if(key===MUHUR){
    x.fillStyle='#0c1f5c';x.beginPath();x.arc(0,.03,.46,0,7);x.fill();
    x.fillStyle='#fff';x.beginPath();x.arc(0,-.01,.45,0,7);x.fill();x.translate(0,-.01);
    for(let i=0;i<6;i++){x.fillStyle=COL[i%5][0];petal(x,i*Math.PI/3,.4,.17)}
    x.fillStyle='#f6c445';x.beginPath();for(let i=0;i<12;i++){const r=i%2?.09:.17,a=i*Math.PI/6;x.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}x.fill();
  }else if(key==='coin'){
    x.fillStyle='#bf7d0c';x.beginPath();x.arc(0,.03,.44,0,7);x.fill();x.fillStyle='#f6c445';x.beginPath();x.arc(0,0,.42,0,7);x.fill();
    x.strokeStyle='#fff2c2';x.lineWidth=.05;x.beginPath();x.arc(0,0,.3,0,7);x.stroke();
    x.fillStyle='#bf7d0c';x.beginPath();x.moveTo(0,-.18);x.lineTo(.18,0);x.lineTo(0,.18);x.lineTo(-.18,0);x.fill();
  }else if(key==='ice'){
    x.fillStyle='rgba(214,243,255,.6)';rr(x,-.47,-.47,.94,.9,.18);x.fill();x.strokeStyle='#fff';x.lineWidth=.05;x.stroke();
    x.lineCap='round';x.lineWidth=.06;x.beginPath();x.moveTo(-.3,-.06);x.lineTo(-.08,-.3);x.moveTo(-.3,.14);x.lineTo(-.19,.03);x.moveTo(.17,.3);x.lineTo(.32,.14);x.stroke();
  }else if(key==='mark'){
    x.fillStyle='#e8a317';rr(x,-.46,-.46,.92,.92,.14);x.fill();x.fillStyle='#f6c445';rr(x,-.4,-.4,.8,.8,.1);x.fill();
    x.fillStyle='#fff';x.beginPath();x.moveTo(0,-.24);x.lineTo(.24,0);x.lineTo(0,.24);x.lineTo(-.24,0);x.fill();
  }else if(key==='wind'){
    x.strokeStyle='#fff';x.lineWidth=.09;x.lineCap='round';x.beginPath();
    x.moveTo(-.4,-.18);x.lineTo(.12,-.18);x.arc(.12,-.3,.12,Math.PI/2,-Math.PI*.9,true);
    x.moveTo(-.4,.02);x.lineTo(.26,.02);x.arc(.26,.16,.14,-Math.PI/2,Math.PI*.85);
    x.moveTo(-.3,.22);x.lineTo(-.02,.22);x.stroke();
  }else{
    const st=key==='s1'||key==='s2',[a,b]=key==='s2'?['#6b7486','#434b5b']:st?['#8d97a6','#5f6979']:COL[key],T=THEMES[skin];
    if(!st&&T.look==='space'){const L=COL[key][2];
      x.fillStyle='#05071c';rr(x,-.47,-.47,.94,.94,.18);x.fill();
      const g=x.createRadialGradient(0,-.03,.05,0,-.03,.6);g.addColorStop(0,a+'cc');g.addColorStop(.45,a+'55');g.addColorStop(1,'#0a0e35');x.fillStyle=g;rr(x,-.47,-.47,.94,.88,.18);x.fill();
      x.strokeStyle=L;x.globalAlpha=.9;x.lineWidth=.04;rr(x,-.44,-.44,.88,.82,.16);x.stroke();x.globalAlpha=1;
      x.fillStyle='#fff';for(const [p,q,z] of[[-.33,-.3,.018],[.32,-.33,.014],[.35,.26,.016],[-.36,.28,.012],[.05,-.38,.01]]){x.beginPath();x.arc(p,q,z,0,7);x.fill()}
      rr(x,-.45,-.45,.9,.84,.17);x.clip();x.translate(0,-.03);x.scale(1.2,1.2);MOTIF[key](x,a,b,L);x.restore();return}
    x.fillStyle=b;rr(x,-.47,-.47,.94,.94,.18);x.fill();
    x.fillStyle=a;
    rr(x,-.47,-.47,.94,.86,.18);x.fill();
    x.fillStyle='rgba(255,255,255,.28)';rr(x,-.37,-.42,.74,.07,.035);x.fill();
    x.translate(0,-.03);
    if(key==='s2'){x.fillStyle=b;for(const [p,q] of[[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]]){x.beginPath();x.arc(p,q,.07,0,7);x.fill()}x.fillStyle='#8d97a6';rr(x,-.3,-.05,.6,.1,.05);x.fill()}
    else if(st){x.strokeStyle=b;x.lineWidth=.06;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(-.28,-.2);x.lineTo(-.05,-.05);x.lineTo(-.14,.2);x.moveTo(-.05,-.05);x.lineTo(.2,-.14);x.moveTo(.1,.22);x.lineTo(.28,.1);x.stroke()}
    else{x.fillStyle='#fff';MOTIF[key](x,b,a)}
  }
  x.restore()}
function badge(x,f,d){
  x.fillStyle=f<=3?'#e0442f':'#0c1f5c';x.strokeStyle='#fff';x.lineWidth=Math.max(1.5,d*.05);
  x.beginPath();x.arc(d*.3,-d*.3,d*.21,0,7);x.fill();x.stroke();
  x.fillStyle='#fff';x.font=`800 ${Math.round(d*.27)}px "Nunito Sans",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(f,d*.3,-d*.28)}
const dprN=()=>Math.min(3,devicePixelRatio||1);
function ico(key,px){ // HTML içinde kullanılan küçük simge
  const c=document.createElement('canvas'),d=dprN(),s=Math.ceil(px*d),x=c.getContext('2d');c.width=c.height=s;c.style.width=c.style.height=px+'px';
  x.translate(s/2,s/2);
  if(key==='iceT'){art(x,3,s);art(x,'ice',s)}
  else if(key==='fuse'){art(x,1,s*.9);badge(x,5,s*.9)}
  else if(key==='wind'){x.fillStyle='#17a3ad';x.beginPath();x.arc(0,0,s*.46,0,7);x.fill();art(x,'wind',s*.8)}
  else art(x,key,s);
  return c}
const fillIcons=root=>root.querySelectorAll('[data-ic]').forEach(e=>{const k=e.dataset.ic,n=+k;e.replaceWith(ico(isNaN(n)?k:n,+e.dataset.px||34))});
const GICO={cup:CUP,stone:'s1',ice:'iceT',mark:'mark'};
const gIcon=q=>q.t==='color'?q.k:GICO[q.t];
const gText=q=>q.t==='color'?`${q.n} ${CNAME[q.k]} patlat`:q.t==='cup'?`${q.n} fincanı tepsinin dibine indir`:q.t==='stone'?`${q.n} kaya kır`:q.t==='ice'?'Bütün buzları kır':'Bütün altın kareleri temizle';
const EXTRA={
  2:[KANDIL,'Özel taşlar','5 taşlık eşleşme kandil, 6 taşlık nazar, 7 ve fazlası mühür doğurur. Yanlarında patlama olunca etkinleşirler.'],
  4:['coin','Güçlendiriciler','Bölüm kazandıkça altın biriktir. Çekiç bir taşı kırar, karıştır desenleri yeniden dağıtır, hamle bitince 5 hamle daha alabilirsin.']};
const INTRO={
  stone:['s1','Kaya','Eşleşmez, yerini tutar. Yanında patlama olunca kırılır.'],
  cup:[CUP,'Fincan','Tepsinin en alt sırasına inince toplanır. Tepsiyi çevirince “alt” da değişir!'],
  ice:['iceT','Buzlu taş','Yerinden oynamaz, düşmez. İçinde ya da yanında patlama olunca buzu kırılır.'],
  mark:['mark','Altın kare','Üstünde ya da hemen yanında patlama olunca temizlenir. Koyu olanlar iki kez ister.'],
  hard:['s2','Sert kaya','İki darbede kırılır. Ayrıca artık arada bir gökten kaya yağıyor.'],
  fuse:['fuse','Fitilli taş','Sayacı her hamlede azalır. Sıfıra inmeden onu bir eşleşmeye kat, yoksa bölüm biter.'],
  wind:['wind','Rüzgâr','Birkaç hamlede bir tepsiyi kendiliğinden çevirir. Alttaki sayacı izle.']};

/* ---------- Sahne ---------- */
const cv=$('cv'),x=cv.getContext('2d');
let cell=40,fr=14,top=90,W=300,H=400,dpr=1,spr={};
let ang=0,shake=0,parts=[],pops=[],off=new Map(),scl=new Map(),flash=[],px=4;
function size(){
  const b=$('stage').getBoundingClientRect();if(b.width<50)return;dpr=dprN();
  cell=Math.max(18,Math.floor(Math.min((b.width-28)/N,(b.height-32)/(N+2.05))));top=Math.round(cell*2.05);
  W=cell*N+fr*2;H=top+cell*N+fr*2;
  cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';
  spr={};for(const k of[0,1,2,3,4,'s1','s2',NAZAR,CUP,KANDIL,MUHUR,'ice']){const c=document.createElement('canvas');c.width=c.height=Math.ceil(cell*dpr);const y=c.getContext('2d');y.translate(c.width/2,c.width/2);art(y,k,c.width);spr[k]=c}
  drawNext()}
const keyOf=t=>t.k===STONE?(t.hp>1?'s2':'s1'):t.k;
function drawT(t,cx,cy,s=1,a=1,rot=0){if(s<=0)return;x.save();x.globalAlpha=a;x.translate(cx,cy);if(rot)x.rotate(rot);const d=cell*s;
  x.drawImage(spr[keyOf(t)],-d/2,-d/2,d,d);if(t.ice)x.drawImage(spr.ice,-d/2,-d/2,d,d);if(t.f)badge(x,t.f,d);x.restore()}
function drawNext(){
  const c=$('next'),y=c.getContext('2d');c.width=60*dpr;c.height=52*dpr;y.scale(dpr,dpr);if(!S)return;
  const p=S.next,h=Math.max(...p.map(q=>q.y))+1,s=22;
  for(const q of p){y.save();y.translate(30+(q.x-.5)*s,26+(q.y-(h-1)/2)*s);art(y,q.k,s);y.restore()}}
function will(){
  const l=land(S.g,S.cur,S.col);if(!l)return{l,hit:new Set()};
  const g=S.g.map(r=>r.slice());for(const q of l)g[q.r][q.c]={k:q.k};
  const hit=new Set();for(const q of R.groups(g))for(const [r,c] of q)hit.add(r*N+c);
  return{l,hit}}
const {land,pw}=R;
let last=0;
function frame(t){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(!S||$('app').hidden)return;
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  shake=Math.max(0,shake-dt*22);
  x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  const B=cell*N,cx=W/2,cy=top+fr+B/2,ready=!busy&&!S.over&&!ham,pre=ready&&hover?will():{l:null,hit:new Set()};
  const pulse=calm?.5:.5+.5*Math.sin(t/130),G=V.g,M=V.M;
  x.save();x.translate(cx,cy);const z=1/(Math.abs(Math.cos(ang))+Math.abs(Math.sin(ang)));x.scale(z,z);x.rotate(ang);
  const h=B/2+fr;
  x.fillStyle=THEMES[skin].frame;x.beginPath();x.roundRect(-h,-h,h*2,h*2,18);x.fill();
  x.fillStyle='#fff';for(let i=0;i<4;i++){x.save();x.rotate(i*Math.PI/2);for(let j=0;j<N*2-1;j++){const q=-B/2+cell/2*(j+1);x.beginPath();x.arc(q,-h+fr/2,j%2?2.6:1.5,0,7);x.fill()}x.restore()}
  x.fillStyle=THEMES[skin].board||'#f7faf8';x.beginPath();x.roundRect(-B/2,-B/2,B,B,8);x.fill();
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const m=M[r][c];x.fillStyle=m?(m>1?'#e8a317':'#f6c445'):(r+c)%2?(THEMES[skin].check||'#e3ecf1'):'';if(x.fillStyle&&(m||(r+c)%2))x.fillRect(-B/2+c*cell,-B/2+r*cell,cell,cell)}
  if(ready&&hover){x.fillStyle='rgba(36,80,200,.12)';x.fillRect(-B/2+S.col*cell,-B/2,pw(S.cur)*cell,B)}
  x.save();x.beginPath();x.rect(-B/2,-B/2-(ang?0:cell*3),B,B+(ang?0:cell*3));x.clip();
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const q=G[r][c];if(!q)continue;
    const y=off.has(q.id)?off.get(q.id):r,s=scl.has(q.id)?scl.get(q.id):1,hi=pre.hit.has(r*N+c);
    drawT(q,-B/2+(c+.5)*cell,-B/2+(y+.5)*cell,s*(hi?1+.07*pulse:1),1,-ang);
    if(hi){x.strokeStyle=`rgba(255,255,255,${.5+.5*pulse})`;x.lineWidth=3;x.beginPath();x.roundRect(-B/2+c*cell+4,-B/2+r*cell+4,cell-8,cell-8,cell*.15);x.stroke()}}
  x.restore();
  // altın kare köşeleri taşın üstünde görünür
  const k=cell*.26;x.lineCap='round';
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const m=M[r][c];if(!m||!G[r][c])continue;const a=-B/2+c*cell+3,b=-B/2+r*cell+3,e=cell-6;
    x.strokeStyle=m>1?'#bf7d0c':'#f6c445';x.lineWidth=m>1?5:4;x.beginPath();
    x.moveTo(a,b+k);x.lineTo(a,b);x.lineTo(a+k,b);x.moveTo(a+e-k,b);x.lineTo(a+e,b);x.lineTo(a+e,b+k);x.moveTo(a+e,b+e-k);x.lineTo(a+e,b+e);x.lineTo(a+e-k,b+e);x.moveTo(a+k,b+e);x.lineTo(a,b+e);x.lineTo(a,b+e-k);x.stroke()}
  if(pre.l)for(const q of pre.l){const gx=-B/2+q.c*cell,gy=-B/2+q.r*cell;drawT({k:q.k},gx+cell/2,gy+cell/2,.92,.38+.2*pulse);x.strokeStyle=THEMES[skin].board?COL[q.k][2]:COL[q.k][1];x.lineWidth=2.5;x.setLineDash([5,4]);x.beginPath();x.roundRect(gx+3,gy+3,cell-6,cell-6,cell*.16);x.stroke();x.setLineDash([])}
  for(const f of flash){f.t+=dt*3;const a=1-f.t;if(a<=0)continue;x.fillStyle=`rgba(255,255,255,${a*.9})`;const th=cell*a,fx=-B/2+(f.c+.5)*cell,fy=-B/2+(f.r+.5)*cell;
    if(f.k===KANDIL){x.fillStyle=`rgba(255,220,140,${a*.85})`;x.beginPath();x.roundRect(fx-cell*1.5,fy-cell*1.5,cell*3,cell*3,cell*.3);x.fill()}
    else if(f.k===MUHUR){x.strokeStyle=`rgba(255,255,255,${a})`;x.lineWidth=8*a;x.beginPath();x.arc(fx,fy,cell*(.5+f.t*5),0,7);x.stroke()}
    else{x.fillRect(-B/2,fy-th/2,B,th);x.fillRect(fx-th/2,-B/2,th,B)}}
  if(ham&&hamCell){const [r,c]=hamCell;x.strokeStyle='#e0442f';x.lineWidth=4;x.setLineDash([6,4]);x.beginPath();x.roundRect(-B/2+c*cell+2,-B/2+r*cell+2,cell-4,cell-4,cell*.18);x.stroke();x.setLineDash([])}
  flash=flash.filter(f=>f.t<1);
  x.restore();
  if(ready){px+=(S.col-px)*(calm?1:Math.min(1,dt*22));const ph=Math.max(...S.cur.map(q=>q.y))+1,bob=calm?0:Math.sin(t/350)*2;
    const pos=S.cur.map(q=>[fr+(px+q.x+.5)*cell,top-(ph-q.y-.5)*cell-3+bob]),cx=pos.reduce((a,p)=>a+p[0],0)/pos.length,cy=pos.reduce((a,p)=>a+p[1],0)/pos.length;
    // Döndürme: taş eski yerinden yeni yerine saat yönünde çeyrek tur döner
    let a=0,ox=0,oy=0,p=1;
    if(rotA){p=Math.min(1,(t-rotA.t)/(calm?1:320));if(p>=1)rotA=null;else{const e=1+2.4*(p-1)**3+1.4*(p-1)**2;a=-Math.PI/2*(1-e);ox=(rotA.o[0]-cx)*(1-e);oy=(rotA.o[1]-cy)*(1-e)}}
    const c=Math.cos(a),s=Math.sin(a);
    S.cur.forEach((q,i)=>{const dx=pos[i][0]-cx,dy=pos[i][1]-cy;drawT(q,cx+ox+dx*c-dy*s,cy+oy+dx*s+dy*c,1,1,a)});
  }
  for(const p of parts){p.t+=dt;p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=1-p.t/p.l;if(a<=0)continue;x.save();x.globalAlpha=Math.min(1,a*2);x.translate(p.x,p.y);x.rotate(p.t*p.w);x.fillStyle=p.c;x.beginPath();x.moveTo(0,-p.s);x.lineTo(p.s*.8,p.s*.6);x.lineTo(-p.s*.7,p.s*.5);x.fill();x.restore()}
  parts=parts.filter(p=>p.t<p.l);
  for(const p of pops){p.t+=dt;const a=1-p.t/1.1;if(a<=0)continue;const s=p.s*(p.t<.12&&!calm?.5+p.t/.12*.6:1.1-Math.min(.1,(p.t-.12)));
    x.save();x.globalAlpha=Math.min(1,a*2.5);x.font=`400 ${s}px Lalezar,sans-serif`;x.textAlign='center';x.textBaseline='middle';const w=x.measureText(p.s0).width/2+6,X=Math.max(w,Math.min(W-w,p.x)),Y=p.y-(calm?0:p.t*34);
    x.lineJoin='round';x.lineWidth=s*.24;x.strokeStyle='#0c1f5c';x.strokeText(p.s0,X,Y);x.fillStyle=p.c;x.fillText(p.s0,X,Y);x.restore()}
  pops=pops.filter(p=>p.t<1.1)}
const XY=(r,c)=>[fr+(c+.5)*cell,top+fr+(r+.5)*cell];
const PC={s1:['#8d97a6','#5f6979'],s2:['#6b7486','#434b5b'],[NAZAR]:['#1f4fd0','#fff'],[CUP]:['#f6c445','#fff'],[KANDIL]:['#e0442f','#f6c445'],[MUHUR]:['#f6c445','#17a3ad'],ice:['#d6f3ff','#fff']};
function burst(r,c,k,n=8){if(calm)return;const[a,b]=XY(r,c),col=PC[k]||COL[k]||PC.ice;
  for(let i=0;i<n;i++)parts.push({x:a,y:b,vx:(Math.random()-.5)*420,vy:-Math.random()*330,t:0,l:.5+Math.random()*.3,s:cell*(.07+Math.random()*.09),w:(Math.random()-.5)*20,c:i%4?col[i%2]:'#fff'})}
const say=(s0,r,c,s,col='#fff')=>{const[a,b]=XY(r,c);pops.push({s0,x:a,y:b,s,c:col,t:0})};
let spd=1;
const tween=(ms,f)=>new Promise(ok=>{ms*=spd;if(calm)ms=Math.min(ms,60);let s0;const st=t=>{s0??=t;const p=Math.min(1,(t-s0)/ms);f(p);p<1?requestAnimationFrame(st):ok()};requestAnimationFrame(st)});
const wait=ms=>tween(ms,()=>{});
const bounce=p=>p<.72?(p/.72)**2:1-.28*(1-((p-.86)/.14)**2)*.28;
async function drop(mv,heavy){
  if(!mv.length)return;
  const m=Math.max(...mv.map(v=>v.to-v.from)),D=130+60*Math.sqrt(m);
  for(const v of mv)off.set(v.id,v.from);
  let hit=false;
  await tween(D,p=>{for(const v of mv){const d=v.to-v.from,q=Math.min(1,p*D/(130+60*Math.sqrt(d)));off.set(v.id,v.from+d*bounce(q))}if(!hit&&p>.7){hit=true;thud(heavy?110:170);buzz(8);if(heavy&&!calm)shake=6}});
  off.clear()}

/* ---------- Adımları oynat ---------- */
async function run(ph){
  for(const p of ph){
    if(p.t==='drop'){V.g=p.g;await drop(p.mv,p.rain)}
    else if(p.t==='pop'){
      V.g=p.g0;V.M=p.M0;const ids=p.res.groups.flat().concat(p.at?[p.at]:[]).map(([r,c])=>p.g0[r][c]&&p.g0[r][c].id);
      await tween(130,q=>ids.forEach(i=>scl.set(i,1+.16*Math.sin(q*Math.PI))));scl.clear();
      V.g=p.g;V.M=p.M;const {res,ch}=p;
      for(const q of res.gone)burst(q.r,q.c,q.k===STONE?'s1':q.k);
      for(const [r,c,w] of res.crack)burst(r,c,w==='ice'?'ice':'s2',6);
      for(const [r,c,k] of res.blast)flash.push({r,c,k,t:0});
      if(!calm)shake=Math.min(14,2+ch*2+res.gone.length*.4+res.blast.length*4);
      res.groups.forEach((q,i)=>{note(ch-1+i);note(ch+1+i,.06)});if(res.blast.length)note(9,.1,'sine',.2,.6);if(res.crack.length)note(8,.04,'sine',.08,.15);
      buzz(Math.min(60,12*ch));
      if(!res.groups.length)note(4,0,'square',.06,.12);
      const m=res.groups[0],mid=m?m[m.length>>1]:p.at||[4,4];say('+'+p.pt,mid[0],mid[1],Math.min(54,24+ch*4));
      if(ch>1)say(ch+' zincir!',Math.max(1,mid[0]-1.2),N>>1,Math.min(64,32+ch*6),'#ffd23f');
      sync(p);
      for(const [r,c,k] of res.born)say({[KANDIL]:'Kandil!',[NAZAR]:'Nazar!',[MUHUR]:'Mühür!'}[k],r-.7,c,26,'#ffd23f');
      if(res.born.length){const bi=res.born.map(([r,c])=>p.g[r][c].id);bi.forEach(i=>scl.set(i,0));
        await tween(170,q=>bi.forEach(i=>scl.set(i,q<.7?q/.7*1.25:1.25-(q-.7)/.3*.25)));scl.clear()}
    }
    else if(p.t==='cup'){
      const ids=p.cells.map(q=>q[2]);await tween(220,q=>ids.forEach(i=>scl.set(i,1+.3*Math.sin(q*Math.PI))));scl.clear();
      V.g=p.g;for(const [r,c] of p.cells){burst(r,c,CUP,14);say('+150',r-.6,c,30,'#f6c445')}
      [4,7,9].forEach((i,j)=>note(i,j*.07,'sine',.15,.35));sync(p);await wait(120)}
    else if(p.t==='stage'){say('Seviye '+p.n,3,N>>1,58,'#ffd23f');[0,2,4,5,7].forEach((i,j)=>note(i,j*.08,'triangle',.14,.4));if(!calm)for(let i=0;i<N;i++)burst(0,i,i%5);sync(p);await wait(450)}
    else if(p.t==='spark'){V.g=p.g;const [r,c,id]=p.cell;scl.set(id,0);burst(r,c,2,8);note(Math.min(10,p.i));
      await tween(130,q=>scl.set(id,q<.6?q/.6*1.35:1.35-(q-.6)/.4*.35));scl.clear()}
    else if(p.t==='shuffle'){const ids=p.g0.flat().filter(t=>t&&t.k<5&&!t.ice).map(t=>t.id);let sw=false;note(2,0,'sine',.1,.2);note(5,.1,'sine',.1,.2);
      await tween(420,q=>{if(q>.5&&!sw){sw=true;V.g=p.g}ids.forEach(i=>scl.set(i,Math.abs(1-2*q)*.8+.2))});scl.clear();V.g=p.g}
    else if(p.t==='tilt'){
      V.g=p.g0;V.M=p.M0;note(3,0,'sine',.14,.3);note(6,.1,'sine',.12,.3);
      if(p.auto){say('Rüzgâr!',N/2-1,N>>1,44,'#bdf3f7');thud(90)}
      await tween(p.auto?520:380,q=>{ang=p.d*Math.PI/2*(q<.5?4*q**3:1-((2-2*q)**3)/2)});
      ang=0;V.g=p.g;V.M=p.M}
    else if(p.t==='tick'){V.g=p.g;
      if(p.boom){const [r,c]=p.boom;burst(r,c,1,24);flash.push({r,c,t:0});if(!calm)shake=18;thud(60);buzz(120);say('Fitil yandı!',r,c,40,'#ffd23f');await wait(500)}
      else note(0,0,'square',.03,.05)}
    if(p.left!=null)V.left=p.left;if(p.sc!=null)sync(p);
  }}
function sync(p){if(p&&p.sc!=null){if(p.tilt>V.tilt)gainFx(p.tilt);V.sc=p.sc;V.rem=p.rem;V.tilt=p.tilt;V.charge=p.charge;if(p.st!=null){V.st=p.st;V.eg=p.eg}}hud();
  const b=(prog.best||{}).sc||0;if(S&&S.D.endless&&!recSaid&&b&&V.sc>b){recSaid=true;say('Yeni rekor!',2,N>>1,44,'#ffd23f');[0,4,7,12].forEach((i,j)=>note(i,j*.07,'triangle',.12,.3))}}

/* ---------- Ekran bilgileri ---------- */
let msgT;
const msg=(s,ms)=>{clearTimeout(msgT);$('msg').textContent=s;if(ms)msgT=setTimeout(idle,ms)};
function idle(){
  if(!S||S.over)return;
  if(!R.moves(S.g,S.cur).length)return msg('Taşa yer kalmadı. Tepsiyi çevir!');
  const a=[],fz=S.g.flat().filter(t=>t&&t.f).map(t=>t.f);
  if(fz.length&&Math.min(...fz)<=3)a.push(`Fitil ${Math.min(...fz)} hamle sonra yanacak!`);
  if(S.D.wind)a.push(`Rüzgâr ${S.windN} hamle sonra ${S.windDir>0?'sağa':'sola'} çevirecek`);
  if(S.D.rain)a.push(S.rainN===1?'Bu hamleden sonra kaya yağacak':`${S.rainN} hamle sonra kaya yağacak`);
  if(!a.length&&S.L<3&&S.used<4)a.push('Taşı sürükle ve bırak. Aynı desenden dördü birleşince patlar.');
  if(!a.length&&S.L<3&&S.used<8)a.push('Sıkışınca tepsiyi çevir, taşlar yeni zemine düşer.');
  msg(a.join(' · '))}
function goalsUI(){
  const el=$('goals');el.innerHTML='';
  if(S.D.endless){el.innerHTML='<div class="eb2"><span id="eTx"></span><div class="bar"><i id="eBar"></i></div></div>';return}
  S.D.goals.forEach((q,i)=>{const d=document.createElement('div');d.className='gl';d.title=gText(q);d.append(ico(gIcon(q),30));const b=document.createElement('span');b.id='g'+i;d.append(b);el.append(d)})}
function hud(){
  if(!S)return;
  const E=S.D.endless;$('boost').hidden=E;$('mvL').textContent=E?'Seviye':'Hamle';
  $('lvT').textContent=E?'Sonsuz':'Bölüm '+S.L;$('lvC').textContent=E?'Rekorunu kır':R.CHN[S.D.ch];
  $('left').textContent=E?V.st:V.left;$('mvB').classList.toggle('low',!E&&V.left<=5);
  if(E&&$('eBar')){const G=R.eGoal(V.st),b=(prog.best||{}).sc||0;$('eBar').style.width=Math.min(100,V.eg/G*100)+'%';
    $('eTx').textContent=`Sonraki seviye ${Math.min(V.eg,G)}/${G}`+(b?` · Rekor ${fmt(Math.max(b,V.sc))}`:'')}
  $('score').textContent=fmt(V.sc);$('gold').innerHTML=coin(15)+fmt(prog.coin);
  $('bHam').className='bo'+(ham?' on':'')+(prog.coin<PRICE.ham?' no':'');$('bShf').className='bo'+(prog.coin<PRICE.shf?' no':'');
  V.rem.forEach((n,i)=>{const e=$('g'+i);if(!e)return;e.textContent=n?n:'✓';e.parentNode.classList.toggle('ok',!n)});
  [...$('pDots').children].forEach((e,i)=>e.classList.toggle('on',i<V.tilt));$('pDots').setAttribute('aria-label',`Çevirme hakkı: ${V.tilt}/${R.MAXT}`);
  const tb=$('tBar'),full=V.tilt>=R.MAXT,pc=full?100:Math.round(V.charge/R.TEVERY*100);
  if(!barLock){tb.firstChild.style.width=pc+'%';tb.classList.toggle('full',full);tb.setAttribute('aria-valuenow',pc)}
  const stuck=!S.over&&!busy&&!R.moves(S.g,S.cur).length;
  for(const b of['bL','bR']){const e=$(b);e.classList.toggle('off',!V.tilt);e.classList.toggle('need',!!V.tilt&&stuck);e.setAttribute('aria-disabled',!V.tilt)}}
const fromS=()=>({g:S.g,M:S.M,sc:S.score,rem:R.rem(S),tilt:S.tilt,charge:S.charge,left:S.D.moves-S.used,st:S.stage,eg:S.eGot});
let recSaid=false;

/* ---------- Oyun akışı ---------- */
async function play(){
  if(busy||!S||S.over)return;
  const ph=R.place(S);
  if(!ph){if(!calm)shake=6;note(0,0,'sine',.12,.12);msg('Buraya sığmıyor',1200);return}
  busy=true;V.left=S.D.moves-S.used;hud();
  await run(ph);finish()}
async function tiltIt(d){
  if(busy||!S||S.over)return;
  if(!S.tilt){msg('Çevirme hakkın yok. Taş patlattıkça dolar.',1600);return}
  busy=true;const ph=R.tilt(S,d);V.tilt=S.tilt;hud();await run(ph);finish()}
// Yeni çevirme hakkı: çubuk dolup parlar, yuva büyür, çevirme düğmeleri ışıldar. Hiçbir şeyi engellemez.
let barLock=false,barT;
function gainFx(n){
  const tb=$('tBar'),dot=$('pDots').children[Math.min(n,R.MAXT)-1];
  barLock=true;clearTimeout(barT);tb.firstChild.style.width='100%';
  for(const e of[tb,dot,$('bL'),$('bR')]){if(!e)continue;const c=e===tb?'gain':e===dot?'new':'glow';e.classList.remove(c);void e.offsetWidth;e.classList.add(c)}
  barT=setTimeout(()=>{barLock=false;tb.classList.add('nt');tb.classList.remove('gain');hud();requestAnimationFrame(()=>requestAnimationFrame(()=>tb.classList.remove('nt')))},calm?0:700);
  setTimeout(()=>{dot&&dot.classList.remove('new');$('bL').classList.remove('glow');$('bR').classList.remove('glow')},1400);
  say('+1 çevirme hakkı',.6,N>>1,30,'#8fe9ee');[4,7,11].forEach((i,j)=>note(i,j*.06,'sine',.1,.3));buzz([15,40,15])}
function finish(){busy=false;if(S.tilt>V.tilt)gainFx(S.tilt);Object.assign(V,fromS());hud();drawNext();idle();if(S.D.endless)save('endless',S.over?null:S);if(S.over)end()}
let rotA=null;
function handCenter(){const ph=Math.max(...S.cur.map(q=>q.y))+1,p=S.cur.map(q=>[fr+(px+q.x+.5)*cell,top-(ph-q.y-.5)*cell-3]);return[p.reduce((a,q)=>a+q[0],0)/p.length,p.reduce((a,q)=>a+q[1],0)/p.length]}
const rot=()=>{if(busy||!S||S.over)return;rotA={t:performance.now(),o:handCenter()};S.cur=R.spin(S.cur);S.col=Math.min(S.col,N-pw(S.cur));note(1,0,'sine',.07,.08);hover=true};
const move=d=>{if(!S)return;hover=true;S.col=Math.max(0,Math.min(N-pw(S.cur),S.col+d))};
async function end(){
  const L=S.L;
  if(S.D.endless){
    const best=prog.best||{sc:0,st:0},rec=S.score>best.sc,gain=Math.min(60,Math.floor(S.score/500));
    if(rec)prog.best={sc:S.score,st:S.stage};prog.coin+=gain;save('prog',prog);save('endless',null);hud();
    (rec?[0,4,7,12]:[5,4,2,0]).forEach((i,j)=>note(i,j*.14,'triangle',.14,.4));
    open(`<h2 id="dT">${rec?'Yeni rekor!':'Tepsi doldu'}</h2><div class="n" style="text-align:center">${fmt(S.score)}</div>
      <p style="text-align:center">Seviye ${S.stage}, ${S.used} hamle${S.chain>1?', en uzun zincir '+S.chain:''}.${!rec?'<br>Rekorun '+fmt(best.sc)+'.':''}</p>${gain?`<p class="gain">${coin(22)}+${gain} altın</p>`:''}`,
      [['Tekrar oyna',()=>begin(R.newEndless())],['Haritaya dön',showMap,1]]);return}
  if(S.won){
    busy=true;const st=R.stars(S);[0,4,7,12].forEach((i,j)=>note(i,j*.09,'triangle',.15,.4));say('Tamam!',3,N>>1,64,'#ffd23f');await wait(700);
    if(S.D.moves>S.used){msg('Kutlama! Artan hamleler patlıyor');spd=.55;await run(R.celebrate(S));spd=1;await wait(300)}
    V.left=0;V.sc=S.score;hud();msg('');busy=false;
    const gain=st*10+(prog.st[L-1]?0:20);prog.coin+=gain;
    prog.st[L-1]=Math.max(prog.st[L-1],st);prog.sc[L-1]=Math.max(prog.sc[L-1],S.score);save('prog',prog);hud();
    const last=L===100;
    open(`<h2 id="dT">${last?'Sultan sofrası tamam!':'Bölüm '+L+' tamam'}</h2><div class="stars">${[1,2,3].map(i=>star(i<=st)).join('')}</div>
      <div class="n" style="text-align:center">${fmt(S.score)}</div><p style="text-align:center">${last?'Bütün bölümleri bitirdin.':S.used+' hamlede bitirdin'+(S.chain>2?', en uzun zincir '+S.chain:'')+'.'}${st<3?'<br>Üç yıldız için daha az hamlede bitir.':''}</p><p class="gain">${coin(22)}+${gain} altın</p>`,
      last?[['Haritaya dön',showMap]]:[['Sonraki bölüm',()=>pre(L+1)],['Haritaya dön',showMap,1]]);
  }else{
    [5,4,2,0].forEach((i,j)=>note(i,j*.16,'triangle',.14,.4));
    const why={moves:'Hamle bitti',full:'Tepsi doldu',fuse:'Fitil yandı'}[S.why]||'Olmadı';
    const left=S.D.goals.map((q,i)=>[q,R.rem(S)[i]]).filter(a=>a[1]);
    open(`<h2 id="dT">${why}</h2><p class="sub">Bölüm ${L}</p><p>Kalan hedefler:</p><ul>${left.map(([q,n])=>`<li><i data-ic="${gIcon(q)}"></i>${q.t==='ice'?n+' buz':q.t==='mark'?n+' altın kare':q.t==='cup'?n+' fincan':q.t==='stone'?n+' kaya':n+' '+CNAME[q.k]}</li>`).join('')}</ul>`,
      S.why==='moves'&&prog.coin>=PRICE.more?[[`+5 hamle · ${PRICE.more} altın`,more],['Tekrar dene',()=>start(L),1],['Haritaya dön',showMap,1]]:[['Tekrar dene',()=>start(L)],['Haritaya dön',showMap,1]]);
    if(S.why==='moves'&&prog.coin<PRICE.more)$('card').querySelector('ul').insertAdjacentHTML('afterend',`<p>+5 hamle için ${PRICE.more} altın gerekir; sende ${prog.coin} var.</p>`)}}
function more(){if(!S||prog.coin<PRICE.more||!R.extra(S,5))return;prog.coin-=PRICE.more;save('prog',prog);V.left=S.D.moves-S.used;note(4);note(7,.08);hud();idle();cv.focus({preventScroll:true})}
const pay=k=>{if(prog.coin<PRICE[k])return false;prog.coin-=PRICE[k];save('prog',prog);return true};
async function useHam(r,c){const t=S.g[r]&&S.g[r][c];if(!t||t.k===CUP){msg(t?'Fincan kırılmaz, onu dibe indir.':'Bir taşa dokun.',1500);return}
  if(!pay('ham'))return;ham=false;hamCell=null;busy=true;thud(120);buzz(30);const ph=R.hammer(S,r,c);await run(ph);finish()}
async function useShf(){if(busy||!S||S.over)return;if(prog.coin<PRICE.shf){msg(`Karıştırmak için ${PRICE.shf} altın gerekir.`,1600);return}
  ham=false;pay('shf');busy=true;hud();await run(R.shuffle(S));finish()}
function toggleHam(){if(busy||!S||S.over)return;if(!ham&&prog.coin<PRICE.ham){msg(`Çekiç için ${PRICE.ham} altın gerekir.`,1600);return}
  ham=!ham;hamCell=null;hud();ham?msg('Kırmak istediğin taşa dokun. Vazgeçmek için çekice yeniden bas.'):idle()}
function start(L){begin(R.newGame(L))}
function begin(s){
  barLock=false;clearTimeout(barT);ham=false;hamCell=null;recSaid=false;S=s;V=fromS();busy=false;px=S.col;ang=0;parts=[];pops=[];off.clear();scl.clear();
  $('map').hidden=true;$('app').hidden=false;goalsUI();size();hud();drawNext();idle();cv.focus({preventScroll:true})}

/* ---------- Harita ---------- */
const coin=n=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12.6" r="10.4" fill="#bf7d0c"/><circle cx="12" cy="11.6" r="10" fill="#f6c445"/><circle cx="12" cy="11.6" r="6.8" fill="none" stroke="#fff2c2" stroke-width="1.3"/><path d="M12 7.6l4 4-4 4-4-4z" fill="#bf7d0c"/></svg>`;
const star=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="${on?'#f6c445':'#c9d3e3'}" stroke="${on?'#bf7d0c':'#aab8cf'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const CHI=[1,CUP,'iceT','mark','s2','fuse','wind',NAZAR,2,CUP];
const CHS=['Temel kurallar ve kaya','Fincanları dibe indir','Buzları kır','Altın kareleri temizle','Sert kaya ve kaya yağmuru','Fitiller yanmadan','Rüzgâr tepsiyi çeviriyor','Her şey bir arada','Daha az hamle, daha çok engel','Son on bölüm'];
const curL=()=>{const i=prog.st.findIndex(s=>!s);return i<0?100:i+1};
function showMap(keep){
  if(!keep)close();S=null;$('app').hidden=true;$('map').hidden=false;
  const c=curL(),tot=prog.st.reduce((a,b)=>a+b,0);
  $('tot').innerHTML=star(1).replace('<svg','<svg width="26" height="26"')+fmt(tot)+'/300';$('coins').innerHTML=coin(24)+fmt(prog.coin);
  $('chaps').innerHTML=R.CHN.map((n,ch)=>{
    const ord=[1,2,3,4,5,10,9,8,7,6].map(i=>ch*10+i);
    return `<section class="ch"><h2><i data-ic="${CHI[ch]}" data-px="38"></i>${ch+1}. ${n}</h2><p>${CHS[ch]}</p><div class="nodes"><i style="top:23px;left:10%;right:10%;height:8px"></i><i style="top:107px;left:10%;right:10%;height:8px"></i><i style="top:27px;height:84px;right:calc(10% - 4px);width:8px"></i>${ord.map(L=>{
      const s=prog.st[L-1],lk=L>c,cls=['nd',L%10?'':'boss',lk?'lk':'',L===c?'cur':''].join(' ');
      return `<button class="${cls}" data-l="${L}" ${lk?'aria-disabled="true"':''} aria-label="Bölüm ${L}${lk?', kilitli':s?', '+s+' yıldız':''}">${L}${s?`<span class="st">${[1,2,3].map(i=>star(i<=s)).join('')}</span>`:''}</button>`}).join('')}</div></section>`}).join('');
  fillIcons($('chaps'));
  const best=prog.best||{sc:0,st:0},sv=load('endless');
  $('mRec').textContent=sv?'Devam et':best.sc?'Rekor '+fmt(best.sc):'Rekorunu kır';
  const eb=$('mEnd');eb.querySelector('canvas')?.remove();eb.prepend(ico(NAZAR,34));
  const cur=$('chaps').querySelector('.cur');if(cur)cur.scrollIntoView({block:'center'});
  idleMsg=null}
let idleMsg=null;
$('chaps').onclick=e=>{const b=e.target.closest('.nd');if(!b||b.classList.contains('lk'))return;note(4,0,'sine',.08,.1);pre(+b.dataset.l)};
function skinPick(next){
  open(`<h2 id="dT">Tema seç</h2><p>Taşların görünüşünü seç. İstediğin zaman haritanın üstündeki Tema düğmesinden değiştirebilirsin.</p>
    <div class="themes">${Object.entries(THEMES).map(([k,t])=>`<button class="th${k===skin?' on':''}" data-k="${k}" aria-pressed="${k===skin}"><span class="pv" data-k="${k}"></span><b>${t.name}</b><small>${t.desc}</small></button>`).join('')}</div>`,
    [['Tamam',next]]);
  const cur=skin;
  for(const e of $('card').querySelectorAll('.pv')){applySkin(e.dataset.k);const c=document.createElement('canvas'),d=dprN(),s=34;c.width=5*s*d+4*6*d;c.height=s*d;c.style.width=(5*s+24)+'px';c.style.height=s+'px';
    const y=c.getContext('2d');for(let i=0;i<5;i++){y.save();y.translate((i*(s+6)+s/2)*d,s/2*d);art(y,i,s*d);y.restore()}e.append(c)}
  applySkin(cur);
  for(const b of $('card').querySelectorAll('.th'))b.onclick=()=>{setSkin(b.dataset.k);note(4,0,'sine',.08,.1);
    for(const o of $('card').querySelectorAll('.th')){o.classList.toggle('on',o===b);o.setAttribute('aria-pressed',o===b)}}}
function setSkin(k){applySkin(k);save('skin',skin);size();if(!$('map').hidden)showMap(true);if(S){goalsUI();hud();drawNext()}}
$('mSkin').onclick=()=>skinPick();
function endless(){
  const best=prog.best||{sc:0,st:0},sv=load('endless');
  open(`<h2 id="dT">Sonsuz oyun</h2><p>Hamle sınırı yok. Taş patlattıkça seviye atlarsın; her seviyede beşinci desen, kaya yağmuru ve üçlü taşlar gibi zorluklar gelir. Seviye atlayınca tepsideki kayalar kırılır ve bir çevirme hakkı kazanırsın. Tepsi dolunca oyun biter.</p>
    <p>Rekorlar eşit olsun diye güçlendiriciler bu modda kapalı. Oyun bitince puanına göre altın kazanırsın.</p>
    <div class="n" style="text-align:center">${fmt(best.sc)}</div><p style="text-align:center;margin-top:0">${best.sc?'Rekorun'+(best.st?', seviye '+best.st:''):'Henüz rekorun yok'}</p>`,
    sv&&sv.g?[[`Devam et · ${fmt(sv.score)} puan`,()=>resume(sv)],['Yeni oyun',()=>{save('endless',null);begin(R.newEndless())},1],['Kapat',null,1]]
            :[['Oyna',()=>begin(R.newEndless())],['Kapat',null,1]])}
function resume(s){R.setUid(1+Math.max(0,...s.g.flat().map(q=>q?q.id:0)));begin(s)}
$('mEnd').onclick=()=>{note(4,0,'sine',.08,.1);endless()};
function pre(L){
  if(L>100)return showMap();
  const D=R.level(L),I=INTRO[D.intro]||EXTRA[L];
  open(`<h2 id="dT">Bölüm ${L}</h2><p class="sub">${R.CHN[D.ch]}${D.boss?' · zor bölüm':''}</p>
    ${I?`<div class="new"><i data-ic="${I[0]}" data-px="48"></i><p><b>Yeni: ${I[1]}.</b> ${I[2]}</p></div>`:''}
    <ul>${D.goals.map(q=>`<li><i data-ic="${gIcon(q)}"></i>${gText(q)}</li>`).join('')}
    <li><b style="font:400 30px/1 Lalezar,sans-serif;width:34px;text-align:center;color:#c9351f">${D.moves}</b>hamle içinde</li></ul>
    ${D.fuses&&!D.intro?'<p>Fitilli taşlara dikkat.</p>':''}${D.wind&&!D.intro?'<p>Rüzgâr tepsiyi kendiliğinden çevirir.</p>':''}`,
    [['Başla',()=>start(L)],['Haritaya dön',showMap,1]]);
}

/* ---------- Pencereler ---------- */
function open(h,btns){
  $('card').innerHTML=h+'<div class="bt"></div>';fillIcons($('card'));
  const bt=$('card').querySelector('.bt');
  for(const [t,f,alt] of btns){const b=document.createElement('button');b.textContent=t;if(alt)b.className='alt';b.onclick=()=>{close();f&&f()};bt.append(b)}
  $('dlg').classList.add('on');bt.firstChild.focus({preventScroll:true})}
const close=()=>$('dlg').classList.remove('on');
const isOpen=()=>$('dlg').classList.contains('on');
function help(){
  const u=Math.max(curL(),S?S.L:0),items=Object.entries(INTRO).filter(([k])=>u>=({stone:6,cup:11,ice:21,mark:31,hard:41,fuse:51,wind:61})[k]);
  open(`<h2 id="dT">Nasıl oynanır</h2>
  <p><b>Bırak.</b> Taşı sütunun üstüne sürükleyip bırak. Süre yok, ama hamle sayın sınırlı.</p>
  <p><b>Birleştir.</b> Yan yana 4 aynı desen patlar. Daha büyük eşleşmeler özel taş doğurur; özel taş yanında patlama olunca etkinleşir:</p>
  <ul><li><i data-ic="${KANDIL}"></i><span><b>Kandil (5 taş).</b> Çevresindeki 3x3 alanı temizler.</span></li>
  <li><i data-ic="${NAZAR}"></i><span><b>Nazar (6 taş).</b> Satırını ve sütununu temizler.</span></li>
  <li><i data-ic="${MUHUR}"></i><span><b>Mühür (7 ve fazlası).</b> Yanında patlayan desenin tepsideki bütün taşlarını siler.</span></li></ul>
  <p><b>Güçlendiriciler.</b> Çekiç (${PRICE.ham} altın) dokunduğun taşı kırar. Karıştır (${PRICE.shf} altın) desenleri yeniden dağıtır. Hamle bitince ${PRICE.more} altına 5 hamle daha alabilirsin. Altın, bölüm kazandıkça gelir. Hiçbiri hamle saymaz.</p>
  <p><b>Çevir.</b> Tepsiyi sağa ya da sola yatır; taşlar yeni zemine düşer. Çevirmek hamle saymaz, ama hakkın sınırlı. Taş patlattıkça dolar.</p>
  <p><b>Yıldız.</b> Hedefleri az hamlede bitirirsen daha çok yıldız alırsın. Bölüm bitince artan her hamle bir özel taşa dönüşüp patlar.</p>
  ${items.length?'<ul>'+items.map(([,a])=>`<li><i data-ic="${a[0]}"></i><span><b>${a[1]}.</b> ${a[2]}</span></li>`).join('')+'</ul>':''}
  <p><b>Sonsuz oyun.</b> Haritanın altındaki düğmeden açılır. Hamle sınırı yok; seviye atladıkça zorlaşır, tepsi dolunca biter. Rekorun saklanır, yarım kalan oyununa sonra devam edebilirsin.</p>
  <p>Klavye: ok tuşları, boşluk ile bırak, Q ve E ile çevir.</p>`,[[S?'Oyuna dön':'Tamam']])}

/* ---------- Girdi ---------- */
let down=false,ham=false,hamCell=null;
const cellAt=e=>{const b=cv.getBoundingClientRect(),c=Math.floor((e.clientX-b.left-fr)/cell),r=Math.floor((e.clientY-b.top-top-fr)/cell);return r>=0&&c>=0&&r<N&&c<N?[r,c]:null};
const aim=e=>{if(!S)return false;const b=cv.getBoundingClientRect(),w=pw(S.cur);hover=true;S.col=Math.max(0,Math.min(N-w,Math.round((e.clientX-b.left-fr)/cell-w/2)));return e.clientY>b.top-40&&e.clientY<b.bottom+20};
cv.onpointerdown=e=>{if(e.button)return;down=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}if(ham)hamCell=cellAt(e);else aim(e)};
cv.onpointermove=e=>{if(ham){hamCell=cellAt(e);return}if(down||e.pointerType==='mouse')aim(e)};
cv.onpointerup=e=>{if(!down)return;down=false;if(ham){const q=cellAt(e);if(q&&!busy)useHam(...q);return}if(aim(e))play()};
cv.onpointercancel=()=>down=false;
cv.oncontextmenu=e=>{e.preventDefault();rot()};
$('bRot').onclick=rot;$('bHam').onclick=toggleHam;$('bShf').onclick=useShf;$('bL').onclick=()=>tiltIt(-1);$('bR').onclick=()=>tiltIt(1);$('bHelp').onclick=help;$('mHelp').onclick=help;
$('bMap').onclick=()=>{if(!busy)showMap()};
$('bNew').onclick=()=>{if(busy||!S)return;const again=()=>S.D.endless?(save('endless',null),begin(R.newEndless())):start(S.L);
  S.used?open(`<h2 id="dT">Baştan başla?</h2><p>${S.D.endless?'Bu oyun silinir; puanın rekora sayılmaz.':'Bu bölümdeki ilerlemen silinir.'}</p>`,[['Baştan başla',again],['Vazgeç',null,1]]):again()};
const snd=()=>document.querySelectorAll('.snd').forEach(b=>b.setAttribute('aria-pressed',sound));
document.querySelectorAll('.snd').forEach(b=>b.onclick=()=>{sound=!sound;save('snd',sound);snd();note(4)});
addEventListener('keydown',e=>{
  if(isOpen()){if(e.key==='Escape'&&!(S&&S.over))close();return}
  if(ham&&e.key==='Escape'){toggleHam();return}
  if(!S||$('app').hidden||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase(),btn=e.target.closest&&e.target.closest('button');
  if((k===' '||k==='enter')&&btn)return;
  const f={arrowleft:()=>move(-1),arrowright:()=>move(1),arrowup:rot,arrowdown:play,' ':play,enter:play,q:()=>tiltIt(-1),e:()=>tiltIt(1)}[k];
  if(f){e.preventDefault();if(e.repeat&&f===play)return;f()}});

/* ---------- Başlat ---------- */
applySkin(load('skin')||'cini');
function boot(d){
  snd();new ResizeObserver(size).observe($('stage'));requestAnimationFrame(frame);
  document.fonts&&document.fonts.load('20px Lalezar').then(()=>{size()}).catch(()=>{});
  const s=d&&d.S;
  if(s&&s.g&&s.g.length===N&&!s.over)resume(s)
  else{showMap();const first=()=>{if(!prog.st[0])pre(1)};load('skin')?first():skinPick(first)}}
const hot=window.claude&&window.claude.hot;
hot&&hot.snapshot&&hot.snapshot(()=>({S:S&&!S.over?S:null}));
window.__t={R,art,setSkin,skinPick,begin,endless,load,get S(){return S},get busy(){return busy},more,useHam,useShf,toggleHam,start,pre,showMap,prog,save,end,hud};
hot&&hot.ready?hot.ready(boot):boot(hot&&hot.data||{});
}

/* ---------- Kurulabilir sürüm (PWA): yalnızca manifest bağlıysa ---------- */
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&document.querySelector('link[rel=manifest]')&&!window.Capacitor)navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
