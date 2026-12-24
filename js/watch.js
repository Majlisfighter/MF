// مشاهدة القتال المباشر: صاحب الغرفة يبث ضغطات اللاعبَين في غرفة منفصلة، وكل مشاهد يعيد حساب المباراة نفسها عنده
let MUTE=false;
const tvInt=v=>Number.isInteger(v)&&v>=0?v:0, tvNm=v=>String(v||'لاعب').replace(/[\u0000-\u001f<>]/g,'').slice(0,14);
// ضغط السجل: قيمة.تكرار_قيمة…
function tvEnc(L,s,lim){ let o='',i=s; while(i<L.length&&o.length<lim){ const v=L[i]; let k=i+1; while(k<L.length&&L[k]===v) k++; o+=(o?'_':'')+v.toString(36)+(k-i>1?'.'+(k-i).toString(36):''); i=k; } return [s,o,i]; }
function tvDec(c,B){ if(!Array.isArray(c)||typeof c[1]!=='string'||c[1].length>2400) return; let i=tvInt(c[0]); for(const q of c[1].split('_')){ const [v,k]=q.split('.').map(z=>parseInt(z,36)); if(!Number.isInteger(v)) return; const n=Number.isInteger(k)?k:1; for(let j=0;j<n&&i<45000;j++,i++) if(B[i]===undefined) B[i]=v&4194303; } }
/* ---- البث (من جهاز صاحب الغرفة) ---- */
const CAST={room:null,un:null,L:[],go:null,vw:0,qs:[],k:0,sent:-1,tk:0};
async function castStart(){ castStop(); const tk=++CAST.tk,code=NET.code; const base=await netRoom(); if(!base||tk!==CAST.tk) return; let r; try{ r=await base.join('mf-tv'+code); }catch(e){ return; } if(tk!==CAST.tk){ r.leave().catch(()=>{}); return; }
  CAST.room=r; r.presence({r:'c',go:CAST.go,n:0}).catch(()=>{}); CAST.un=r.onPeers(ch=>{ const V=ch.peers.filter(p=>!p.sameTab&&p.presence&&p.presence.r==='v'); CAST.qs=V.map(p=>p.presence.q).filter(q=>Array.isArray(q)&&CAST.go&&q[0]===CAST.go[0]&&Number.isInteger(q[1])&&q[1]>=0&&q[1]<CAST.L.length); if(V.length!==CAST.vw){ if(V.length>CAST.vw) CAST.sent=-1; CAST.vw=V.length; netSend({vw:CAST.vw}); } }); }
function castGo(g){ CAST.go=[...g.slice(0,5),lbNm(),tvNm(NET.data&&NET.data.nm),mvCl(g[5]),mvCl(g[6])]; CAST.L=[]; CAST.qs=[]; CAST.sent=-1; if(CAST.room) CAST.room.presence({r:'c',go:CAST.go,n:0,t:null,h:null}).catch(()=>{}); if(LB.on) lbPush(); }
function castFeed(n,a,b){ if(CAST.go&&n===CAST.L.length) CAST.L.push(a|b<<11); }
setInterval(()=>{ if(!CAST.room||!CAST.go||!CAST.vw||CAST.sent===CAST.L.length&&!CAST.qs.length) return; const L=CAST.L,o={n:L.length,h:null}; CAST.sent=L.length;
  for(const w of[360,200,90]){ const c=tvEnc(L,Math.max(0,L.length-w),1000); o.t=[c[0],c[1]]; if(c[2]>=L.length) break; }
  if(CAST.qs.length){ const q=CAST.qs[CAST.k++%CAST.qs.length],c=tvEnc(L,q[1],1200); o.h=[c[0],c[1]]; } CAST.room.presence(o).catch(()=>{}); },250);
function castStop(){ CAST.tk++; if(CAST.un) CAST.un(); if(CAST.room) CAST.room.leave().catch(()=>{}); CAST.room=CAST.un=CAST.go=null; CAST.L=[];CAST.qs=[];CAST.vw=0;CAST.sent=-1; }
// ما يظهر في الصالة عن مباراتي: [الرمز، صاحب الغرفة، المقاتلان، اسم الخصم، بدأ]
const tvInfo=()=>NET.on&&NET.other&&NET.code?[NET.code,NET.host?1:0,G.a,G.b,tvNm(NET.data&&NET.data.nm),MODE==='vs'||MODE==='fight'||MODE==='res'?1:0]:null;
const tvCln=t=>Array.isArray(t)&&/^\d{4,6}$/.test(t[0])?{c:t[0],h:!!t[1],a:tvInt(t[2])%NF,b:tvInt(t[3])%NF,o:tvNm(t[4]),on:!!t[5]}:null;
/* ---- المشاهدة ---- */
const WT={on:false,jn:false,room:null,un:null,code:null,host:null,m:0,buf:[],have:0,n:0,hold:true,ff:false,last:0,adv:0,q:null,nm:['',''],tm:0,tk:0};
async function watchOpen(t){ if(WT.jn) return; if(WT.code===t.c){ watchStop(); lbSay(''); lbDraw(); return; } watchStop(); if(LB.out) lbCancel(); const tk=++WT.tk; WT.code=t.c; WT.jn=true; lbSay('ندخل نشاهد القتال…'); lbDraw();
  const base=await netRoom(); let r=null; try{ r=base&&await base.join('mf-tv'+t.c); }catch(e){} WT.jn=false; if(tk!==WT.tk||MODE!=='net'){ if(r) r.leave().catch(()=>{}); if(tk===WT.tk) watchStop(); return; } if(!r){ watchStop(); lbSay('ما قدرنا نفتح البث. جرّب مرة ثانية.'); lbDraw(); return; }
  WT.room=r; WT.on=true; WT.last=performance.now(); r.presence({r:'v',q:null}).catch(()=>{}); WT.tm=setTimeout(()=>{ if(WT.on&&!WT.host) watchGone('القتال انتهى أو صاحبه قطع.'); },14000);
  WT.un=r.onPeers(ch=>{ if(!WT.on) return; const p=WT.host?ch.peers.find(q=>q.peer===WT.host):ch.peers.find(q=>!q.sameTab&&q.presence&&q.presence.r==='c'); if(WT.host&&ch.left.some(q=>q.peer===WT.host)){ if(MODE==='res'){ WT.host=null; return; } watchGone('القتال انتهى.'); return; } if(!p) return; const first=!WT.host; WT.host=p.peer; if(first||ch.updated.concat(ch.joined).includes(p)) watchData(p.presence||{}); }); }
function watchData(d){ WT.last=performance.now(); const g=d.go; if(!Array.isArray(g)||g.length<5||!g.slice(0,5).every(Number.isInteger)){ if(MODE==='net') lbSay('اللاعبان يختاران الحين… بيبدأ العرض أول ما يبدأ القتال.'); return; }
  if(g[0]!==WT.m){ if(!['net','vs','fight','res'].includes(MODE)) return; WT.m=g[0]; WT.buf=[];WT.have=WT.n=0;WT.hold=true;WT.ff=false;WT.q=null; WT.nm=[tvNm(g[5]),tvNm(g[6])]; dropClose(); lbHide(); S=null; paused=false; G.mode='watch';G.train=false;G.match=g[0];G.seed=g[1]|0;G.stage=tvInt(g[2])%NST;G.a=tvInt(g[3])%NF;G.b=tvInt(g[4])%NF;G.mv=[mvCl(g[7]),mvCl(g[8])]; lbSay(''); versus(); if(tvInt(d.n)>420) vsT=205; }
  tvDec(d.t,WT.buf); tvDec(d.h,WT.buf); const h0=WT.have; while(WT.buf[WT.have]!==undefined) WT.have++; if(WT.have>h0) WT.adv=performance.now(); WT.max=Math.max(tvInt(d.n),WT.have); watchAsk(); }
// نطلب الناقص من السجل فقط عند وجود فجوة
function watchAsk(){ if(!WT.room||!WT.m) return; const gap=WT.buf.length>WT.have||WT.max>WT.have, q=gap?WT.have:null; if(q!==WT.q){ WT.q=q; WT.room.presence({r:'v',q:q===null?null:[WT.m,q]}).catch(()=>{}); } }
function watchFrame(){ const av=()=>WT.have-WT.n, one=()=>{ const v=WT.buf[WT.n++]; return [v&2047,v>>11&2047]; };
  if(WT.ff||av()>210){ if(!WT.ff){ WT.ff=true; } MUTE=true; const t=performance.now(); while(av()>60&&MODE==='fight'&&S&&S.phase!=='over'&&performance.now()-t<11) step(...one()); MUTE=false; if(MODE!=='fight'||!S) return null; if(av()>60||WT.max-WT.n>300) { WT.last=performance.now()-(performance.now()-WT.adv>12000?13000:0); return null; } WT.ff=false; initR(); initCam(); BAN=KO=null; }
  if(WT.hold){ if(av()<Math.min(45,Math.max(1,WT.over?1:45))&&performance.now()-WT.adv<1400||av()<1) return null; WT.hold=false; }
  if(av()<1){ WT.hold=true; return null; } if(av()>115&&WT.n%4===0){ step(...one()); if(MODE!=='fight'||!S) return null; } return av()>0?one():null; }
function watchStop(){ WT.tk++; clearTimeout(WT.tm); if(WT.un) WT.un(); if(WT.room) WT.room.leave().catch(()=>{}); Object.assign(WT,{on:false,jn:false,room:null,un:null,code:null,host:null,m:0,buf:[],have:0,n:0,q:null,ff:false}); if(G.mode==='watch'){ G.mode='cpu'; G.seed=0; } MUTE=false; }
function watchGone(t){ const f=G.mode==='watch'; watchStop(); if(f){ S=null;paused=false; if(R3)R3.hideAll(); music('menu'); lobbyOpen(); } lbSay(t); lbDraw(); }
