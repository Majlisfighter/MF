// محاكاة القتال: حتمية بالكامل (60 إطارًا/ثانية) حتى يتطابق الجهازان في اللعب الشبكي
const K={L:1,R:2,U:4,D:8,LP:16,HP:32,LK:64,HK:128,SP:256,SU:512,SX:1024};
const HPMAX=1000, MMAX=1000, M2=600, ROUND_SEC=120;
const ATK={ // s:تحضير a:فعّال r:رجوع — hb:[من x، إلى x، من y، إلى y]
  lp:{s:5,a:4,r:8, d:28,st:15,ps:5, hb:[30,214,-300,-220],w:'lpW',p:'lp'}, hp:{s:10,a:5,r:17,d:64,st:22,ps:11,hb:[30,240,-300,-205],w:'hpW',p:'hp',hv:1},
  lk:{s:7,a:4,r:10,d:34,st:16,ps:7, hb:[30,212,-190,-70], w:'lkW',p:'lk'}, hk:{s:12,a:5,r:19,d:74,st:24,ps:14,hb:[30,215,-360,-170],w:'hkW',p:'hk',hv:1},
  clp:{s:5,a:4,r:8,d:24,st:14,ps:5,hb:[30,208,-200,-120],w:'crouch',p:'clp',cr:1}, chk:{s:9,a:5,r:20,d:54,st:20,ps:9,hb:[30,222,-70,0],w:'crouch',p:'chk',cr:1,low:1,kd:1},
  jp:{s:5,a:14,r:6,d:52,st:20,ps:8,hb:[-10,195,-260,-120],w:'jumpD',p:'jp',air:1}, jk:{s:5,a:16,r:6,d:60,st:20,ps:8,hb:[-10,212,-180,-40],w:'jumpD',p:'jk',air:1},
  fb:{s:15,a:2,r:24,d:0,st:0,ps:0,hb:null,w:'fbW',p:'fb'}, up:{s:4,a:18,r:26,d:92,st:24,ps:7,hb:[0,178,-460,-150],w:'cuW',p:'cu',kd:1,hv:1}};
let S=null; let onFx=()=>{};                      // onFx يستقبل المؤثرات فقط، ولا يغيّر الحالة
const cl=(v,a,b)=>v<a?a:v>b?b:v, ez=(t,a,b)=>cl((t-a)/(b-a),0,1);
function newF(c,i){ return {c,i,x:WW/2+(i?170:-170),y:0,vx:0,vy:0,dir:i?-1:1,hp:HPMAX,red:HPMAX,m:0,st:'idle',t:0,atk:null,hit:0,wins:0,combo:0,cT:0,cD:0,buf:0,bT:0,hist:[],prev:0,hs:1,vis:1,ai:null,inv:0,mv:0,ax:0,tapT:-99,tapD:0,df:0,bh:0,gd:0}; }
function newMatch(ca,cb,seed,rounds=2,secs=ROUND_SEC){ S={f:[newF(ca,0),newF(cb,1)],pr:[],n:0,seed:seed|0,round:1,need:rounds,secs,phase:'intro',pt:0,time:secs*60,freeze:0,sup:null,slow:0,win:-1,noP:0,st:[0,1].map(()=>({hits:0,max:0,dmg:0,par:0,cnt:0,sup:0,esc:0,mv:0}))}; return S; }
function rnd(){ S.seed=(Math.imul(S.seed,1664525)+1013904223)|0; return (S.seed>>>0)/4294967296; }
function resetRound(){ for(const f of S.f){ Object.assign(f,{x:WW/2+(f.i?170:-170),y:0,vx:0,vy:0,dir:f.i?-1:1,hp:HPMAX,red:HPMAX,st:'idle',t:0,atk:null,combo:0,cT:0,buf:0,hs:1,vis:1,inv:0,df:0,bh:0,gd:0}); } S.pr=[];S.sup=null;S.time=S.secs*60;S.phase='intro';S.pt=0;S.win=-1; }
const setSt=(f,s)=>{f.st=s;f.t=0;}; const grounded=f=>f.y>=0; const free=f=>['idle','walk','crouch'].includes(f.st);
const half=()=>Math.min(1,(typeof VIEW!=='undefined'?1:1));

function motion(f){ // قراءة حركة الذراع: ربع دائرة / دراجون
  const h=f.hist, F=f.dir>0?K.R:K.L; let q=0,d=0;
  for(let i=Math.max(0,h.length-22);i<h.length;i++){ const D=h[i]&K.D, Fw=h[i]&F; if(q===0&&D&&!Fw) q=1; else if(q===1&&Fw&&!D) q=2; if(d===0&&Fw&&!D) d=1; else if(d===1&&D) d=2; else if(d===2&&Fw&&h.length-i<9) d=3; }
  return d===3?'up':q===2?'fb':null; }
function startAtk(f,k){ f.st='atk'; f.t=0; f.atk=k; f.hit=0; onFx('swing',f,ATK[k]); if(k==='up') f.inv=10; if(ATK[k].hv||k==='fb') onFx('grunt',f); }

function control(f,o,inp){
  const press=inp&~f.prev; f.prev=inp; f.hist.push(inp&15); if(f.hist.length>30) f.hist.shift();
  if(press>>4){ f.buf=press&~15; f.bT=press&160?22:9; } else if(f.bT>0&&--f.bT===0) f.buf=0;
  const F=f.dir>0?K.R:K.L, Bk=f.dir>0?K.L:K.R; f.back=!!(inp&Bk); f.down=!!(inp&K.D); f.bh=f.back?f.bh+1:0;
  // ضغطتان سريعتان = اندفاع للأمام أو قفزة للخلف
  const tp=press&(F|Bk); if(tp&&!(inp&(K.D|K.U))){ const D=tp&F?1:-1; if(free(f)&&grounded(f)&&f.tapD===D&&S.n-f.tapT<15){ setSt(f,'dash'); f.df=D; f.vx=(D>0?18:-17)*(f.c.spd*.4+.6)*f.dir; if(D<0) f.inv=7; f.tapT=-99; onFx('dash',f,D); return; } f.tapT=S.n; f.tapD=D; }
  const b=f.buf, can0=free(f), can=can0||(f.st==='dash'&&f.df>0&&f.t>4), cancel=f.st==='atk'&&f.hit===1&&!ATK[f.atk].air&&f.atk!=='fb'&&f.atk!=='up';
  if((b&(K.SU|K.SX))&&f.mv&&!S.sup&&(can||cancel||f.st==='jump')){ const v=mvPick(f,inp); if(v){ f.buf=0; f.m-=MVC[v-3]; startSuper(f,o,v); return; } }
  if((b&K.SU)&&f.m>=MMAX&&(can||cancel)&&!S.sup){ f.buf=0; f.m=0; startSuper(f,o,1); return; }
  if((b&K.SX)&&f.m>=M2&&(can||cancel)&&!S.sup){ f.buf=0; f.m-=M2; startSuper(f,o,2); return; }
  if((can||cancel)&&grounded(f)){
    const mo=(b&(K.LP|K.HP))?motion(f):null;
    if((b&K.SP)||mo){ const k=mo||((inp&K.D)?'up':'fb'); f.buf=0; if(k==='fb'&&S.pr.some(p=>p.o===f.i)){} else { startAtk(f,k); return; } }
    if(b&(K.LP|K.HP|K.LK|K.HK)){ const lo=inp&K.D; const k=b&K.HP?(lo?'clp':'hp'):b&K.HK?(lo?'chk':'hk'):b&K.LK?(lo?'chk':'lk'):(lo?'clp':'lp');
      if(can||(cancel&&!ATK[f.atk].hv&&(ATK[k].hv||k!==f.atk||f.atk==='lp'))){ f.buf=0; if(!can&&Math.abs(o.x-f.x)>205) f.x+=18*f.dir; startAtk(f,k); return; } } }
  if(f.st==='jump'&&(b&240)){ f.buf=0; const v=f.t; f.st='jatk'; f.atk=b&(K.LK|K.HK)?'jk':'jp'; f.t=0; f.hit=0; onFx('swing',f,ATK[f.atk]); return; }
  if(can0){ if(inp&K.U){ f.st='jump'; f.t=0; f.vy=-23; f.vx=(inp&F?7.4:inp&Bk?-6.2:0)*(f.c.spd*.5+.5)*f.dir; f.y=-1; onFx('jump',f); }
    else if(inp&K.D){ if(f.st!=='crouch') setSt(f,'crouch'); f.vx=0; }
    else if(inp&F){ if(f.st!=='walk') setSt(f,'walk'); f.vx=5.6*f.c.spd*f.dir; f.wd=1; } else if(inp&Bk){ if(f.st!=='walk') setSt(f,'walk'); f.vx=-4.4*f.c.spd*f.dir; f.wd=-1; }
    else { if(f.st!=='idle') setSt(f,'idle'); f.vx=0; } }
}
function canBlock(d,a){ if(!grounded(d)||!d.back||!(free(d)||d.st==='block')) return false; if(!a) return true; if(a.low&&!d.down) return false; if(a.air&&d.down) return false; return true; }
function meter(f,v){ if(!S.sup) f.m=Math.min(MMAX,f.m+v); }
function damage(a,d,v){ if(a.cT<=0) {a.combo=0;a.cD=0;} a.combo++; const k=a.combo>2?Math.max(.45,1-.1*(a.combo-2)):1; v=Math.round(v*(S.sup?1:k*(a.c.pow||1))); a.cD+=v; a.cT=46; d.hp=Math.max(0,d.hp-v); return v; }
function strike(a,d,A,x,y){ const dir=a.dir;
  if(canBlock(d,A)){ setSt(d,'block'); d.bs=A.hv?16:11; d.vx=dir*(A.ps*.9+2);
    // صد مثالي: ضغط الرجوع في لحظة الضربة نفسها
    if(d.bh<=7&&!(S.noP&(1<<d.i))){ d.vx=0; d.bs=7; d.gd=Math.max(0,d.gd-30); meter(d,120); S.st[d.i].par++; S.freeze=12; const at=S.f[1-d.i]; if(!A.sp&&grounded(at)&&at.st==='atk'){ setSt(at,'hurt'); at.hsT=26; at.lowHit=0; at.vx=-dir*8; } onFx('parry',d,x,y); return; }
    d.gd+=A.sp?26:A.hv?22:11; if(d.gd>=100){ d.gd=0; setSt(d,'dizzy'); d.vx=dir*9; S.freeze=14; onFx('gbreak',d,x,y); return; }
    d.hp=Math.max(1,d.hp-Math.round(A.d*(A.sp?.18:0))); meter(d,A.d*.5); meter(a,A.d*.5); S.freeze=5; onFx('block',d,x,y); return; }
  const cnt=d.st==='atk'&&ATK[d.atk]&&d.t<ATK[d.atk].s+ATK[d.atk].a&&!A.sp; damage(a,d,cnt?A.d*1.25:A.d); { const q=S.st[a.i]; q.hits++; q.dmg+=A.d; q.max=Math.max(q.max,a.combo); if(cnt) q.cnt++; } meter(a,A.d*1.7); meter(d,A.d*1.25); S.freeze=A.hv?11:6; d.vx=dir*A.ps;
  if(d.hp<=0||A.kd||!grounded(d)){ setSt(d,'air'); d.vy=d.hp<=0?-14:-11.5; d.vx=dir*(d.hp<=0?9:7); d.y=Math.min(d.y,-2); }
  else { setSt(d,'hurt'); d.hsT=A.st+(cnt?7:0); d.lowHit=A.hb&&A.hb[2]>-200; }
  if(cnt) S.freeze+=4; onFx('hit',d,x,y,A.hv?2:1,a,A,cnt); }
function moveBody(f){ // حركة وفيزياء الجسم
  f.t++; if(f.inv>0) f.inv--; if(f.cT>0) f.cT--; if(f.red>f.hp&&f.cT0!==0) f.red=Math.max(f.hp,f.red-6);
  const s=f.st;
  if(!grounded(f)||f.vy<0){ f.vy+=1.12; f.y+=f.vy; if(f.y>=0){ f.y=0; f.vy=0; if(s==='air'){ setSt(f,'lie'); f.vx*=.35; onFx('fall',f); } else if(s==='jump'||s==='jatk'){ setSt(f,'idle'); f.vx=0; onFx('land',f); } } }
  if(s==='atk'){ const A=ATK[f.atk]; f.vx*=.8; if(f.atk==='hp'&&f.t<A.s) f.x+=2.2*f.dir; if(f.atk==='up'){ if(f.t===A.s){f.vy=-17;f.y=-1;} if(f.t>A.s&&!grounded(f)) f.x+=3.2*f.dir; }
    if(f.atk==='fb'&&f.t===A.s){ S.pr.push({o:f.i,k:f.c.proj,x:f.x+f.dir*150,y:-232,vx:12.5*f.dir,t:0}); meter(f,40); onFx('proj',f); }
    if(f.t>=A.s+A.a+A.r&&grounded(f)) setSt(f,'idle'); }
  if(s!=='block'&&f.gd>0) f.gd=Math.max(0,f.gd-.35);
  if(s==='dash'){ f.vx*=.90; if(f.t>13){ setSt(f,'idle'); f.vx=0; } }
  if(s==='hurt'){ f.vx*=.86; if(f.t>f.hsT) setSt(f,'idle'); }
  if(s==='block'){ f.vx*=.82; if(f.t>f.bs) setSt(f,'idle'); }
  if(s==='lie'){ f.vx*=.8; if(f.t>34&&f.hp>0&&S.phase==='fight'){ setSt(f,'getup'); f.inv=30; } }
  if(s==='getup'&&f.t>16) setSt(f,'idle');
  if(s==='dizzy'&&f.t>60) setSt(f,'idle');
  f.x+=f.vx; }
function hitTest(a,d){ if(a.st!=='atk'&&a.st!=='jatk') return; const A=ATK[a.atk]; if(!A.hb||a.hit||a.t<A.s||a.t>=A.s+A.a) return; if(d.inv>0||['lie','getup','air'].includes(d.st)&&!(d.st==='air'&&a.combo&&a.atk==='up')) return;
  const L=a.dir>0?a.x+A.hb[0]:a.x-A.hb[1], R=a.dir>0?a.x+A.hb[1]:a.x-A.hb[0], T=a.y+A.hb[2], B=a.y+A.hb[3];
  const w=46*(d.c.bulk*.5+.5), h=(d.st==='crouch'||ATK[d.atk]?.cr&&d.st==='atk')?272:385; if(R<d.x-w||L>d.x+w||B<d.y-h||T>d.y) return;
  a.hit=1; const hx=a.dir>0?Math.min(R,d.x+12):Math.max(L,d.x-12); strike(a,d,A,hx-a.dir*14,cl((T+B)/2,d.y-h+40,d.y-24)); }

/* ============ الضربات الخارقة ============ */
function startSuper(a,o,v=1){ const y0=v===5?a.y:0; S.st[a.i].sup++; if(v>2) S.st[a.i].mv|=1<<(v-3); a.vx=0; a.y=y0; a.vy=0; setSt(a,'super'); a.dir=o.x>=a.x?1:-1; S.pr=[]; S.sup={i:a.i,v,cine:v===1||v===6?66:44,t:0,hits:0,blk:false,miss:0,x0:a.x,lx:o.x,y0}; S.freeze=0; onFx('super',a); }
// مدى كل خارقة بوحدات اللعبة: الرجوع للخلف أبعد من هذا قبل وصول الضربة = نجاة
const REACH={ras:430,khashm:400,lawyer:390,eyes:450,sambas:420,zalfan:410,aiban:430,sajjari:440,stayer:400,jason:440,banoosh:440,taweel:440,rayyes:390,jaber:420,muq:440,khalifa:420,qarm:470,ameen:470};
function whiff(a,d){ const u=S.sup; if(!u.miss){ u.miss=1; S.st[d.i].esc++; onFx('whiff',d,a); meter2(d,140); } }
const meter2=(f,v)=>{f.m=Math.min(MMAX,f.m+v);};
function supHit(a,d,dmg,o={}){ const u=S.sup; if(a.sx) dmg=Math.round(dmg*a.sx); if(u.miss) return; if(u.hits===0&&(Math.abs(d.x-a.x)>(o.reach??(u.v===2?9999:REACH[a.c.id]))||d.y<(o.air??-9999)||d.st==='lie'||d.st==='getup')){ whiff(a,d); return; } if(u.hits===0) u.blk=canBlock(d,null)&&!o.ub; u.hits++; const y=o.y??-230, x=d.x+(o.dx||0);
  if(u.blk){ d.hp=Math.max(1,d.hp-Math.round(dmg*.28)); if(d.hp<1)d.hp=1; setSt(d,'block'); d.bs=18; d.vx=a.dir*(o.last?8:2); S.freeze=4; onFx('block',d,x,y); return; }
  damage(a,d,dmg); S.freeze=o.fz??(o.last?14:4); d.y=Math.min(d.y,0);
  if(o.last){ setSt(d,'air'); d.y=-3; d.vy=o.vy??-17; d.vx=(o.vx??11)*(o.dir||a.dir); } else { setSt(d,'held'); d.vx=0; d.hold=o.hold||0; }
  onFx('suphit',d,x,y,o,a); }
const gap=(a,d)=>Math.abs(d.x-a.x), nearBy=(a,d,r)=>Math.abs(d.x-a.x)<=r;
const SUP={ // كل دالة ترجع true عند الانتهاء
  ras(t,a,d,u){ a.hs=t<38?1+2*ez(t,6,34):t<70?3:3-2*ez(t,72,90); if(t===6)onFx('snd','rise'); if(t===38)onFx('snd','swingH'); if(t>=38&&!u.hits&&t<72){ if(Math.abs(a.x-u.x0)<330) a.x+=a.dir*Math.min(34,Math.max(0,gap(a,d)-150)); else if(gap(a,d)>190) whiff(a,d); onFx('trail',a); if(gap(a,d)<=190&&d.y>-260) supHit(a,d,340,{last:1,fz:20,vx:15,y:-260,w:'راسسس!'}); } return t>94; },
  khashm(t,a,d,u){ u.len=Math.min(REACH.khashm,Math.max(230,gap(a,d)+30)); if(t===4)onFx('snd','rise'); if(t===42||t===74)onFx('snd','swingH'); if(t===48) supHit(a,d,150,{y:-330,w:'خشششم!'}); if(t===80) supHit(a,d,190,{last:1,y:-250,fz:18,w:'طراخ!'}); return t>104; },
  lawyer(t,a,d,u){ u.len=Math.min(REACH.lawyer,Math.max(200,gap(a,d))); if(t===36||t===70)onFx('snd','swingH'); if(t===44) {supHit(a,d,150,{y:-370,s:'gavel',w:'محكمة!'});} if(t===78) supHit(a,d,195,{last:1,y:-300,s:'gavel',fz:20,vy:-12,w:'مرفوض!'}); return t>106; },
  eyes(t,a,d,u){ if(t>=30&&t<=84&&t%9===3) {onFx('snd','laser'); supHit(a,d,t>=80?60:47,{last:t>=80,y:-250+(t%4)*20,burn:1,s:'laser',w:t>=80?'تششششش!':''});} return t>108; },
  sambas(t,a,d,u){ if(t>=16&&t<=58&&(t-16)%7===0)onFx('snd','throw'); if(t>=30&&t<=72&&(t-30)%7===0) supHit(a,d,t===72?131:36,{last:t===72,y:-170-(t*37%180),s:'crunch',crumbs:1,fz:t===72?18:4,w:t===72?'قررررمش!':''}); return t>100; },
  zalfan(t,a,d,u){ const T=[34,48,62,82]; if(T.includes(t+6))onFx('snd','whip'); const i=T.indexOf(t); if(i>=0) supHit(a,d,i===3?140:68,{last:i===3,y:-300+i*45,s:'hitH',w:['طش!','طق!','لسسس!','طراااق!'][i]}); return t>108; },
  aiban(t,a,d,u){ if(t===4)onFx('snd','rise'); if(t===18)onFx('snd','fire'); if(t>=18&&t<54&&!u.hits&&!u.miss){ if(Math.abs(a.x-u.x0)<400) a.x+=a.dir*Math.min(17,Math.max(0,gap(a,d)-130)); if(t%2===0)onFx('trail',a); if(t%6===0)onFx('snd','step'); if(gap(a,d)<=165) supHit(a,d,345,{last:1,y:-220,s:'boom',fz:24,vy:-15,vx:18,quake:1,burn:1,air:-170,w:'دُمممم!'}); else if(t===53) whiff(a,d); } return t>92; },
  sajjari(t,a,d,u){ if(t===4)onFx('snd','rise'); if(t===20){onFx('snd','throw');onFx('snd','swingH');} if(t===40){ if(gap(a,d)>REACH.sajjari) whiff(a,d); else supHit(a,d,345,{last:1,y:-240,s:'barrel',fz:22,vx:17,vy:-15,quake:1,air:-190,w:'برميييل!'}); } if(t===64&&u.miss)onFx('snd','barrel'); return t>84; },
  stayer(t,a,d,u){ if(t===24)onFx('snd','cloth'); if(t===40){ supHit(a,d,40,{y:-300,s:'cloth',ub:0}); if(!u.miss){ a.vis=0; a.x=cl(d.x-a.dir*80,70,WW-70); } } if(!u.blk&&t>44&&t<98&&t%8===0) supHit(a,d,34,{y:-150-(t*37%200),dx:(t*53%90)-45,fz:2,w:['طاخ!','بوف!','كفخ!','طق!'][(t/8|0)%4]}); if(t===100&&!u.miss){ a.vis=1; a.x=cl(d.x-a.dir*150,70,WW-70); supHit(a,d,85,{last:1,y:-260,s:'hitH',w:'سكّرنا!'}); onFx('snd','cloth'); } return t>122; },
  jason(t,a,d,u){ if(t>=26&&t<=68&&(t-26)%7===0)onFx('snd','swing'); if(t>=38&&t<=80&&(t-38)%7===0) supHit(a,d,32,{y:-180-(t*31%170),s:'pop',syrup:1,w:t===80?'لززززق!':''}); if(t===100) supHit(a,d,125,{last:1,y:-360,s:'boom',syrup:1,fz:18,w:'زلابيااا!'}); return t>124; },
  banoosh(t,a,d,u){ if(t===20)onFx('snd','shine'); if(t===36){ onFx('flash'); supHit(a,d,60,{y:-340,s:'shine',fz:10,w:'عيوني!'}); if(!u.blk) d.hold=2; } if(t>=54&&u.hits===1&&t<84&&!u.miss){ if(t===54)onFx('snd','swingH'); a.x+=a.dir*Math.min(36,Math.max(0,gap(a,d)-105)); onFx('trail',a); if(gap(a,d)<=130) supHit(a,d,285,{last:1,y:-330,fz:20,vx:14,w:'صلعااا!'}); } return t>104; },
  taweel(t,a,d,u){ if(t>=24&&t<=80&&(t-24)%7===0)onFx('snd','pop'); if(t>=36&&t<=92&&(t-36)%7===0) supHit(a,d,t===92?94:31,{last:t===92,y:-190-(t*29%160),s:t===92?'hitH':'hit',w:t===92?'سكسوكااااه!':''}); return t>116; },
  rayyes(t,a,d,u){ u.len=Math.min(REACH.rayyes,Math.max(210,gap(a,d))); if(t===34||t===72)onFx('snd','swingH'); if(t===42) supHit(a,d,130,{y:-220,s:'spoon',rice:1,w:'طننن!'}); if(t===80) supHit(a,d,215,{last:1,y:-370,s:'spoon',rice:1,fz:20,w:'عيييش!'}); return t>108; },
  jaber(t,a,d,u){ u.len=Math.min(REACH.jaber,Math.max(230,gap(a,d)+20)); if(t===4)onFx('snd','rise'); if(t===42||t===74)onFx('snd','swingH'); if(t===20)onFx('snd','cloth'); if(t===48) supHit(a,d,150,{y:-250,s:'crunch',crumbs:1,fz:10,w:'خذ شاورما!'}); if(t===80) supHit(a,d,195,{last:1,y:-260,s:'boom',crumbs:1,fz:20,vx:16,w:'شاوررررما!'}); return t>104; },
  // خيل تركض من وراه: تنجو إذا بعدت أو نطّيت فوقها
  muq(t,a,d,u){ if(t===4)onFx('snd','rise'); if(t>=16&&t<90&&t%5===0)onFx('snd','gallop'); if(t===38||t===72)onFx('snd','swingH'); if(t===44) supHit(a,d,130,{y:-300,s:'hk',fz:10,w:'حافررر!'}); if(t===62&&!u.miss) supHit(a,d,60,{y:-170,s:'hitH',fz:3,w:'دقدق دقدق!'}); if(t===78) supHit(a,d,158,{last:1,y:-310,s:'boom',fz:20,vx:17,w:'فزززعة!'}); return t>104; },
  khalifa(t,a,d,u){ u.len=Math.min(REACH.khalifa,Math.max(230,gap(a,d)+20)); if(t===4)onFx('snd','rise'); if(t===42||t===74)onFx('snd','swingH'); if(t===48) supHit(a,d,150,{y:-300,s:'splat',splash:1,fz:10,w:'طراااخ!'}); if(t===80) supHit(a,d,200,{last:1,y:-270,s:'boom',splash:1,fz:20,vx:16,w:'سمچااااة!'}); return t>104; },
  // الطير يروح ويرد على الخصم ثلاث مرات ثم ينقض من فوق
  qarm(t,a,d,u){ if(t===4)onFx('snd','rise'); if(t===18||t===76)onFx('snd','whip'); if([32,48,64].includes(t))onFx('snd','swingH'); if(t===38) supHit(a,d,72,{y:-300,s:'hk',fz:6,w:'خمش!'}); if(t===54||t===70) if(!u.miss) supHit(a,d,60,{y:t===54?-240:-320,s:'hitH',fz:5}); if(t===92&&!u.miss) supHit(a,d,160,{last:1,y:-330,s:'boom',fz:20,vx:14,vy:-15,w:'انقضّاااض!'}); return t>112; },
  // ثلاث كرات ورا بعض ثم شوتة نارية
  ameen(t,a,d,u){ if(t===4)onFx('snd','rise'); if([18,32,46].includes(t))onFx('snd','lk'); if(t===70){onFx('snd','hk');onFx('snd','fire');} if(t===32||t===46||t===60) supHit(a,d,60,{y:t===32?-300:t===46?-190:-260,s:'hitH',fz:5,w:t===32?'باص!':''}); if(t===84) supHit(a,d,178,{last:1,y:-290,s:'boom',burn:1,fz:20,vx:18,w:'قوووووول!'}); return t>106; }
};
/* ============ الخارقة الثانية ============ */
// أنماط: اندفاع، وابل، سقوط من فوق، موجة على الأرض، شعاع، طعنة، سحابة
const S2={ras:{k:'blow',n:'ضربة الفم المضغوط',w:'نفففخ!'},khashm:{k:'charge',n:'نطحة الاندفاع',w:'طاااخ!'},lawyer:{k:'sweep',n:'ركلة الدفاع',w:'القضية مرفوضة!'},eyes:{k:'blink',n:'اندفاعة الوميض',w:'رمشت؟ رحت!'},sambas:{k:'fly',n:'ركلة هوائية',w:'طيرااان!'},zalfan:{k:'spin',n:'ركلة الزلفان',w:'حلقناك!'},aiban:{k:'charge',n:'اندفاع عيبان',w:'وسّعوا!'},sajjari:{k:'upper',n:'لكمة البرق',w:'طررراخ!'},stayer:{k:'stab',n:'طعنة القلم',w:'وقّع هني!'},jason:{k:'sweep',n:'ركلة المباغتة',w:'كنسناك!'},banoosh:{k:'spin',n:'هجوم العباءة',w:'لفّة بشت!'},taweel:{k:'fly',n:'اندفاعة الحسم',w:'انحسمت!'},rayyes:{k:'sweep',n:'ركلة المباغتة',w:'شلناك!'},jaber:{k:'whip',n:'ضرب بالعقال',w:'لسسسعة!'},muq:{k:'fly',n:'اندفاعة الحافر',w:'دقدق دقدق!'},khalifa:{k:'sweep',n:'ركلة الساحل',w:'موجة شالتك!'},qarm:{k:'charge',n:'اندفاعة الصقر',w:'صقرناك!'},ameen:{k:'sweep',n:'ركلة الكرة',w:'شوووتة!'}};
// الحركة الخاصة من ورقة كل مقاتل. T: لحظات الإصابة، R: أبعد تقدّم
const M2_={upper:{T:[28,42],R:450,v:26,g:120},charge:{T:[34,42,50],R:470,v:20,g:120},blink:{T:[26,38,52],R:470,v:60,g:150},fly:{T:[36,50,66],R:450,v:19,g:165},spin:{T:[30,42,54,68],R:430,v:18,g:160},slam:{T:[48],R:420,v:14,g:110},sweep:{T:[28,48],R:430,v:26,g:165},stab:{T:[28,36,44,62],R:420,v:22,g:195},whip:{T:[26,40,56],R:330,v:20,g:225},blow:{T:[32,43,54,66],R:110,v:9,g:350}};
const spSnd={upper:'swingH',charge:'step',blink:'zap',fly:'swingH',spin:'swingH',slam:'rise',sweep:'swingH',stab:'pen',blow:'fire',whip:'whip'}, spHit={upper:'zap',charge:'hitH',blink:'zap',fly:'hk',spin:'hk',slam:'boom',sweep:'hk',stab:'pen',blow:'hitH',whip:'whip'};
function special(t,a,d,u,q){ const m=M2_[q.k],T=m.T,t0=T[0],n=T.length,L=T[n-1],st=q.k==='blink'?20:14; if(t===3)onFx('snd','rise');
  if(t>=st&&t<L-2&&!u.miss&&(t<t0||u.hits)){ const mv=Math.min(m.v,Math.max(0,gap(a,d)-m.g)); if(Math.abs(a.x-u.x0)<m.R) a.x+=a.dir*mv; if(mv>4&&t%2===0)onFx('trail',a); }
  if(q.k==='charge'&&t>=st&&t<L&&t%5===0)onFx('snd','step');
  if(q.k==='fly'&&!u.miss){ const p=T.find(v=>t<=v),i=T.indexOf(p),b=i>0?T[i-1]:st; a.y=p===undefined||t<st?0:-Math.sin(Math.PI*(t-b)/(p-b)*.86)*(i?60:125); if(t===L+1)onFx('land',a); } else if(q.k==='upper'){ a.y=t<26||t>62||u.miss&&t>44?0:-Math.sin(Math.PI*(t-26)/36)*120; if(t===62)onFx('land',a); } else if(q.k==='slam'){ a.y=t<16?0:t<34?-Math.sin((t-16)/18*1.5708)*430:t<48?-430*(1-((t-34)/14)*((t-34)/14)):0; } else a.y=0;
  if(T.includes(t+5))onFx('snd',spSnd[q.k]); const i=T.indexOf(t); if(i>=0){ const last=i===n-1,dm=n===1?238:last?112:Math.round(126/(n-1)); if(q.k==='slam')onFx('land2',a.x); if(i===0&&gap(a,d)>(q.k==='slam'?215:m.g+85)) whiff(a,d); else supHit(a,d,dm,{last,reach:m.g+110,air:q.k==='fly'||q.k==='upper'?-9999:-150,y:q.k==='slam'?-60:q.k==='blow'?-262:-300+(i*53%130),s:spHit[q.k],quake:q.k==='slam',fz:last?16:5,vx:q.k==='slam'?7:q.k==='blow'?20:14,vy:q.k==='slam'?-19:-14,w:last?q.w:''}); }
  if(u.miss&&q.k==='fly') a.y=Math.min(0,a.y+26); if(t>L+24) a.y=0; return t>L+24; }
// منطقة الخطر التي تُرسم على الأرض ليعرف الخصم أين يهرب

function dangerOf(u){ const a=S.f[u.i],d=S.f[1-u.i]; if(u.hits||u.miss) return null; if(u.v>2) return mvDanger(u); if(u.v===2){ const m=M2_[S2[a.c.id].k]; return {x:u.x0,l:m.R+m.g}; } if(a.c.id==='aiban') return {x:u.x0,l:565}; return {x:u.x0,l:a.c.id==='ras'?480:REACH[a.c.id]}; }
const runSup=(u,a,d)=>u.v>2?mvRun(u.t,a,d,u):u.v===2?special(u.t,a,d,u,S2[a.c.id]):SUP[a.c.id](u.t,a,d,u);
function superPose2(id,t){ const T=M2_[S2[id].k].T; return t<12?'crouch':t>T[T.length-1]+12?'idle':'hp'; }
function superPose(id,t,v){ if(v===2) return superPose2(id,t); const q=(a,b)=>t>=a&&t<b; switch(id){
  case'ras':return t<38?'buttW':t<74?'butt':'idle'; case'khashm':return t<42?'buttW':t<56?'charge':t<72?'buttW':t<94?'charge':'idle';
  case'lawyer':case'rayyes':return t<36?'overW':t<54?'over':t<72?'overW':t<94?'over':'idle'; case'eyes':return t<26?'charge':t<90?'beam':'idle';
  case'sambas':return t<36?'overW':t<56?'over':'idle'; case'zalfan':return [34,48,62,82].some(k=>t>=k-6&&t<k+4)?'beam':t<92?'buttW':'idle';
  case'aiban':return t<16?'crouch':t<80?'hp':'idle'; case'sajjari':return t<20?'win':t<62?'hp':'idle';
  case'stayer':return t<24?'hail':t<40?'over':t<100?'hp':t<114?'win2':'idle'; case'jason':return t<84?((t/7|0)%2?'overW':'over'):t<104?'hail':'idle';
  case'banoosh':return t<48?'hail':t<76?'butt':'idle'; case'jaber':return t<42?'zW':t<58?'z':t<74?'zW':t<94?'z':t<106?'zW':'idle'; case'muq':return t<74?'hail':t<92?'cross':'idle'; case'taweel':return t<20?'charge':t<98?'beam':'idle'; } return 'idle'; }

/* ============ خطوة زمنية ============ */
function step(ia,ib){ const [A,B]=S.f; S.n++;
  if(S.sup&&S.sup.cine>0){ S.sup.cine--; if(S.sup.cine===0) onFx('supgo',S.f[S.sup.i]); return; }
  if(S.freeze>0){ S.freeze--; for(const [f,i] of [[A,ia],[B,ib]]){ const pr=i&~f.prev; if(pr>>4){f.buf=pr&~15;f.bT=pr&416?22:9;} f.prev=i; } return; }
  S.pt++; const act=S.phase==='fight';
  if(S.phase==='intro'){ if(S.pt===1) onFx('round',S.round); if(S.pt===112) onFx('fight'); if(S.pt>=150){ S.phase='fight'; } }
  if(S.phase==='ko'){ if(S.pt===70&&S.win>=0){ const w=S.f[S.win]; if(grounded(w)&&w.st!=='super'){setSt(w,'win');w.vx=0;} onFx('winpose',S.win); } if(S.pt>=230){ if(S.f.some(f=>f.wins>=S.need)||S.round>=5){ S.phase='over'; const w=A.wins===B.wins?(A.hp>=B.hp?0:1):A.wins>B.wins?0:1; S.final=w; onFx('over',w); } else { S.round++; resetRound(); } return; } }
  for(const [f,o,i] of [[A,B,ia],[B,A,ib]]){ if(act&&!(S.sup&&S.sup.i===f.i)&&f.st!=='held') control(f,o,i); else { f.prev=i; f.back=!!(i&(f.dir>0?K.L:K.R)); f.down=!!(i&K.D); if(!act&&free(f)){f.vx=0;if(f.st!=='idle')setSt(f,'idle');} } }
  if(free(A)&&!S.sup) A.dir=B.x>=A.x?1:-1; if(free(B)&&!S.sup) B.dir=A.x>=B.x?1:-1;
  if(S.sup){ const u=S.sup,a=S.f[u.i],d=S.f[1-u.i]; u.t++; a.t++; const done=runSup(u,a,d); a.x=cl(a.x,60,WW-60); if(d.st==='held') d.t++; else moveBody(d); if(a.red>a.hp)a.red-=4;
    if(done){ a.hs=1;a.vis=1;a.y=0;a.vy=0;setSt(a,u.miss?'dizzy':'idle'); if(u.miss) a.t=26; if(d.st==='held'){setSt(d,'air');d.vy=-8;d.y=-2;d.vx=a.dir*5;} S.sup=null; } }
  else { moveBody(A);moveBody(B); }
  // تدافع وحدود
  if(!S.sup){ const dx=B.x-A.x, m=140+52*(A.c.bulk+B.c.bulk)/2; if(Math.abs(dx)<m&&A.y>-190&&B.y>-190&&A.st!=='lie'&&B.st!=='lie'){ const p=(m-Math.abs(dx))/2, s=dx>=0?1:-1; A.x-=p*s;B.x+=p*s; } }
  const mx=S.maxGap||780; const g=Math.abs(A.x-B.x); if(g>mx&&!S.sup){ const e=(g-mx)/2, s=B.x>A.x?1:-1; A.x+=e*s;B.x-=e*s; }
  A.x=cl(A.x,64,WW-64);B.x=cl(B.x,64,WW-64);
  if(act&&!S.sup){ if(S.n&1){hitTest(A,B);hitTest(B,A);} else {hitTest(B,A);hitTest(A,B);} }
  // المقذوفات
  for(const p of S.pr){ p.t++; p.x+=p.vx; const d=S.f[1-p.o]; const h=(d.st==='crouch')?272:385; if(!p.dead&&act&&!d.inv&&!['lie','getup','air'].includes(d.st)&&Math.abs(p.x-d.x)<62&&p.y>d.y-h&&p.y<d.y+4){ p.dead=1; const a=S.f[p.o]; strike({...a,dir:p.vx>0?1:-1,combo:a.combo,cT:a.cT},d,{d:62,st:20,ps:9,hv:1,sp:1,hb:[0,0,-260,-200]},p.x,p.y); meter(a,70); a.combo++;a.cT=46; onFx('burst',p.x,p.y,a); } }
  for(let i=0;i<S.pr.length;i++)for(let j=i+1;j<S.pr.length;j++){ const p=S.pr[i],q=S.pr[j]; if(p.o!==q.o&&!p.dead&&!q.dead&&Math.abs(p.x-q.x)<44){p.dead=q.dead=1;onFx('burst',(p.x+q.x)/2,p.y,A);} }
  S.pr=S.pr.filter(p=>!p.dead&&p.x>-100&&p.x<WW+100&&p.t<140);
  if(act){ S.time--; meter(A,.35);meter(B,.35); if(S.time%60===0&&S.time<=600&&S.time>0) onFx('tick');
    const ka=A.hp<=0,kb=B.hp<=0; if((ka||kb)&&!(S.sup&&S.sup.hits&&!['air','lie'].includes(S.f[1-S.sup.i].st))){ S.phase='ko';S.pt=0; S.win=ka&&kb?-1:ka?1:0; if(S.win>=0) S.f[S.win].wins++; else {A.wins++;B.wins++;} S.freeze=26; onFx('ko',S.win,S.win>=0&&S.f[S.win].hp===HPMAX); }
    else if(S.time<=0&&!S.sup){ S.phase='ko';S.pt=0; S.win=A.hp===B.hp?-1:A.hp>B.hp?0:1; if(S.win>=0) S.f[S.win].wins++; else {A.wins++;B.wins++;} onFx('timeup',S.win); } }
}
/* ============ ذكاء الخصم ============ */
const LEVELS=[{n:'خفيف',s:'حق الونّسة',think:34,agg:.38,blk:.12,sp:.10,sup:.012,anti:.1},{n:'وسط',s:'هوشة عادية',think:21,agg:.6,blk:.40,sp:.2,sup:.05,anti:.4},{n:'قوي',s:'شدّ حيلك',think:13,agg:.76,blk:.66,sp:.26,sup:.12,anti:.7},{n:'وحش',s:'الله يعينك',think:8,agg:.88,blk:.86,sp:.3,sup:.3,anti:.92}];
function aiInput(f,o,lv){ const L=LEVELS[lv]; const a=f.ai=f.ai||{t:0,h:0,b:0,g:0}; const F=f.dir>0?K.R:K.L,Bk=f.dir>0?K.L:K.R, g=gap(f,o);
  if(a.g>0) a.g--; else { // رد فعل دفاعي
    const thr=(o.st==='atk'||o.st==='jatk')&&o.t<4&&g<280; const pr=S.pr.find(p=>p.o!==f.i&&Math.abs(p.x-f.x)<240&&(p.vx>0)===(f.x>p.x)); if((thr||pr)&&!a.seen){ a.seen=1; if(rnd()<L.blk){ a.g=24; a.h=Bk|((ATK[o.atk]&&ATK[o.atk].low&&!pr)||(!pr&&o.st==='atk'&&rnd()<.4)?K.D:0); a.b=0; } } if(!thr&&!pr) a.seen=0;
    if(S.sup&&S.sup.i!==f.i&&!a.ss){ a.ss=1; if(rnd()<L.blk*.62){ a.g=110; a.h=rnd()<.35?Bk|K.U:Bk; a.b=0; } } if(!S.sup) a.ss=0; }
  if(a.g>0) return a.h;
  if(a.ds>0){ a.ds--; const D=a.dd>0?F:Bk; return a.ds===3||a.ds===2?0:D; } // اندفاع ذكي
  if(free(f)&&a.t<=1&&rnd()<L.agg*.16){ if(g>300&&g<620){ a.ds=6; a.dd=1; } else if(g<225&&o.st==='atk'&&rnd()<L.blk){ a.ds=6; a.dd=-1; } }
  if(--a.t<=0){ a.t=(L.think*(.6+rnd()*.9))|0; a.h=0; a.b=0; const r=rnd();
    if(f.mv&&f.m>=MVC[0]&&g<440&&grounded(f)&&!['lie','getup','air'].includes(o.st)&&rnd()<L.sup*(f.m>=MMAX?2.6:1.3)){ const c=[3]; if(f.mv>1) c.push(4); if(f.mv>3&&f.m>=MMAX) c.push(6,6); f.ax=c[rnd()*c.length|0]; a.b=K.SU; }
    else if(f.mv>2&&f.m>=MVC[2]&&f.st==='jump'&&f.y<-60&&g<430&&rnd()<L.sup*5) a.b=K.SU;
    else if(f.m>=MMAX&&rnd()<L.sup*4&&g<700&&!['lie','getup','air'].includes(o.st)) a.b=K.SU;
    else if(f.m>=M2&&f.m<MMAX*.93&&rnd()<L.sup*1.6&&g<430&&!['lie','getup','air'].includes(o.st)) a.b=K.SX;
    else if(!grounded(o)&&g<245&&o.y<-60&&rnd()<L.anti){ a.b=K.SP;a.h=K.D; }
    else if(g>430){ if(r<L.sp*1.3) a.b=K.SP; else if(r<.75) a.h=F; else if(r<.86) a.h=F|K.U; }
    else if(g>245){ if(r<L.agg) a.h=F; else if(r<L.agg+.1) a.h=F|K.U; else if(r<L.agg+.1+L.sp*.5) a.b=K.SP; else a.h=r>.94?0:Bk; }
    else if(r<L.agg){ const q=rnd(); a.b=q<.26?K.LP:q<.46?K.HP:q<.64?K.LK:q<.82?K.HK:K.HK; if(q>.82) a.h=K.D; if(f.st==='atk'&&f.hit&&rnd()<L.sp) a.b=K.SP; } else a.h=r>.9?Bk|K.U:Bk; if(f.st==='jump'&&a.b!==K.SU) a.b=rnd()<.7?K.HK:K.HP; a.p=0; }
  let out=a.h; if(a.b){ if(a.p++<3) out|=a.b; else if(f.st==='atk'&&f.hit===1&&a.p===6&&rnd()<L.agg*.7){ a.b=rnd()<.5?K.HP:K.HK; a.p=0; } } return out; }
