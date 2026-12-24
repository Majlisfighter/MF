// اللعب بين جهازين: كل جهاز يحسب المباراة نفسها، ونتبادل ضغطات الأزرار فقط
const NET={room:null,host:false,on:false,other:null,mine:{},theirs:{},D:7,n:0,last:0,match:0,arr:[],unsub:[],started:false};
async function netRoom(){ if(!window.claude||!claude.use) return null; return Promise.race([claude.use('room'),new Promise(r=>setTimeout(()=>r(null),12000))]).catch(()=>null); }
async function netJoin(code,host,ui){ const base=await netRoom(); if(!base){ ui('تعذّر الاتصال. تأكد من الإنترنت وجرّب مرة ثانية.',1); return false; }
  try{ NET.room=await base.join('mf-'+code); }catch(e){ ui('ما قدرنا ندخل الغرفة. جرّب مرة ثانية.',1); return false; }
  NET.code=code;NET.vw=0;NET.host=host;NET.on=true;NET.other=null;NET.started=false;NET.match=0;NET.data={}; netSend({role:host?'h':'g',nm:lbNm(),vw:0,ch:null,mv:mvN(),st:null,go:null,rm:0,i:null});
  NET.unsub.push(NET.room.onPeers(ch=>{ const want=host?'g':'h'; let p=NET.other&&ch.peers.find(q=>q.peer===NET.other); if(!p&&!NET.other){ p=ch.peers.find(q=>!q.sameTab&&q.presence&&q.presence.role===want); if(p){NET.other=p.peer;NET.last=performance.now();netEvent('peer');} }
    if(NET.other&&ch.left.some(q=>q.peer===NET.other)){ NET.other=null; netEvent('left'); return; } if(p&&ch.updated.concat(ch.joined).includes(p)||p&&!NET.data.seen){ NET.data=Object.assign({seen:1},p.presence); NET.last=performance.now(); netData(NET.data); } }));
  return true; }
let netEvent=()=>{}, netData=()=>{};
function netSend(o){ if(NET.room) NET.room.presence(o).catch(()=>{}); }
function netLeave(){ castStop(); NET.unsub.forEach(f=>f()); NET.unsub=[]; if(NET.room) NET.room.leave().catch(()=>{}); NET.room=null;NET.on=false;NET.other=null; }
function netStart(m){ NET.mine={};NET.theirs={};NET.n=0;NET.arr=[];NET.match=m; for(let i=0;i<NET.D;i++){NET.mine[i]=0;NET.theirs[i]=0;} NET.last=performance.now(); }
function netFeed(i){ if(!Array.isArray(i)||i[0]!==NET.match||!Array.isArray(i[2])||i[2].length>80) return; const b=i[1]|0; i[2].forEach((v,k)=>{ if(NET.theirs[b+k]===undefined) NET.theirs[b+k]=(v|0)&2047; }); }
// يرجع مدخلات الإطار الحالي أو null إذا لم تصل بعد
function netFrame(local){ const n=NET.n, t=n+NET.D; if(NET.mine[t]===undefined){ NET.mine[t]=local; const a=[],s=Math.max(0,t-44); for(let k=s;k<=t;k++) a.push(NET.mine[k]||0); NET.pk=[NET.match,s,a]; if(t%2===0){ NET.sent=t; netSend({i:NET.pk}); } }
  if(NET.theirs[n]===undefined){ NET.st=(NET.st||0)+1; if((NET.st===2&&NET.sent!==t||NET.st%20===0)&&NET.pk){ NET.sent=t; NET.pk[3]=NET.st; netSend({i:NET.pk}); } return null; } NET.st=0; const me=NET.mine[n]||0, o=NET.theirs[n]; delete NET.theirs[n-120]; delete NET.mine[n-120]; NET.n++; if(NET.host) castFeed(n,me,o); return NET.host?[me,o]:[o,me]; }
