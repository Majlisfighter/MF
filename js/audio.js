// الصوت: ضربات وموسيقى وتعليق مسجّلة مسبقًا في مجلد snd
const AU={v:{m:1,f:1},ctx:null,on:{music:true,sfx:true,voice:true},buf:{},wait:{}};
const LOOPS={"m_majlis": 51.2, "m_hall": 53.333333333333336, "m_street": 48.0, "m_pitch": 46.265060240963855, "m_menu": 55.65217391304348};
const VAR={lp:3,hp:3,lk:2,hk:2,sw:2,sh:2}, WAITF={}, V2={a:1,b:1,h:1,g:1};
// كل مجموعة أصوات في ملف واحد نقصّه عند التحميل
const whereIs=k=>/^x_[a-z]+[3-6]$/.test(k)?['mv_'+k.slice(2,-1),k]:/^x_(ras2|(jaber|khalifa|qarm|ameen)[12])$/.test(k)?[k]:SHEETS.moves&&SHEETS.moves[k]?['moves',k]:k.startsWith('m_')||k==='n_stayer'||/^n_(khashm|khalifa|qarm|ameen)$/.test(k)?[k]:k.startsWith('v/')?['v_'+k.slice(2,k.lastIndexOf('_')),k.slice(k.lastIndexOf('_')+1)]:SHEETS.call[k]?['call',k]:['sfx',k];
const fetchBuf=n=>WAITF[n]=WAITF[n]||fetch('snd/'+n+(n==='sfx'?'.wav':'.mp3')).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>new Promise((y,q)=>AU.ctx.decodeAudioData(b,y,q)));
function load(k){ if(AU.buf[k]) return Promise.resolve(AU.buf[k]); if(!AU.ctx) return Promise.reject(0); const [file,part]=whereIs(k); return fetchBuf(file).then(b=>{ if(AU.buf[k]) return AU.buf[k]; if(!part){ delete WAITF[file]; return AU.buf[k]=b; } for(const n in SHEETS[file]){ const [t,d]=SHEETS[file][n], sr=b.sampleRate, o=AU.ctx.createBuffer(1,Math.ceil(d*sr)+1,sr); o.copyToChannel(b.getChannelData(0).subarray(t*sr|0,(t*sr|0)+Math.ceil(d*sr)),0); AU.buf[file==='sfx'||file==='call'||file==='moves'||file.startsWith('mv_')?n:'v/'+file.slice(2)+'_'+n]=o; } return AU.buf[k]; }).catch(e=>{ delete WAITF[file]; throw e; }); }
function auInit(){ if(AU.ctx){ if(AU.ctx.state!=='running') AU.ctx.resume(); return; } const C=window.AudioContext||window.webkitAudioContext; if(!C) return; const x=AU.ctx=new C({latencyHint:'interactive'});
  const lim=x.createDynamicsCompressor(); lim.threshold.value=-5; lim.knee.value=4; lim.ratio.value=14; lim.attack.value=.002; lim.release.value=.12; lim.connect(x.destination); AU.out=lim;
  const g=v=>{const n=x.createGain();n.gain.value=v;n.connect(lim);return n;}; AU.mus=g(.40*AU.v.m); AU.fx=g(AU.v.f); AU.vo=g(1.15*AU.v.f);
  load('lp0').catch(()=>{}); load('ko').catch(()=>{});
  if(mWant) music(mWant); }
function play(k,{vol=1,rate=1,pan=0,out,when=0}={}){ if(!AU.ctx) return; const go=b=>{ const x=AU.ctx,s=x.createBufferSource(),g=x.createGain(); s.buffer=b; s.playbackRate.value=rate; g.gain.value=vol; s.connect(g); let n=g; if(pan&&x.createStereoPanner){ n=x.createStereoPanner(); n.pan.value=Math.max(-.8,Math.min(.8,pan)); g.connect(n); } n.connect(out||AU.fx); s.start(x.currentTime+when); return s; }; if(AU.buf[k]) return go(AU.buf[k]); load(k).then(go).catch(()=>{}); }
// ضربة: تنويع عشوائي في التسجيل والنغمة حتى لا يتكرر الصوت نفسه
const V9=new Set(['koBoom']);
const ALIAS={swing:'sw',swingH:'sh',hit:'lp',hitH:'hp',click:'tick',pop:'splat'};
function sfx(n,o={}){ if(!AU.ctx||!AU.on.sfx) return; n=ALIAS[n]||n; if(!V9.has(n)&&SHEETS.sfx[n]===undefined&&!VAR[n]) return; if(n==='koBoom'){ play('boom',{vol:1.2,rate:.72}); play('hk0',{vol:1}); return; } const k=VAR[n]?n+(Math.random()*VAR[n]|0):n; play(k,{vol:o.vol??({tick:.5,jump:.5,land:.6,crowd:.55,super:.9,sw:.7,sh:.85}[n]||1),rate:(o.rate||1)*(VAR[n]?.94+Math.random()*.12:1),pan:o.pan}); }
function duck(d,to=.13){ const g=AU.mus.gain,t=AU.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(to*AU.v.m,t,.04); g.setTargetAtTime(.40*AU.v.m,t+d,.35); }
function clip(k,vol=1.1){ if(!AU.ctx||!AU.on.voice) return; load(k).then(b=>{ play(k,{vol,out:AU.vo}); duck(b.duration*.85); }).catch(()=>{}); }
// أصوات المقاتل: in دخول، su خارقة، wi فوز، lo خسارة، a/b جهد، h/g ألم
const vLast={}; function voice(f,k,vol=1.05){ if(!AU.ctx||!AU.on.voice) return; const sh='abhg'.includes(k), now=performance.now(); if(sh&&Math.random()<.5) k+='2'; if(sh&&now-(vLast[f.id]||0)<260) return; vLast[f.id]=now; load(`v/${f.id}_${k}`).then(b=>{ play(`v/${f.id}_${k}`,{vol:sh?vol*.85:vol,out:AU.vo,rate:sh?.95+Math.random()*.1:1}); if(!sh) duck(b.duration*.9,.2); }).catch(()=>{}); }
function preVoice(...fs){ if(AU.ctx) fs.forEach(f=>load(`v/${f.id}_a`).catch(()=>{})); }
let mWant=null,mCur=null,mSrc=null,mG=null;
function music(id){ mWant=id; if(!AU.ctx||mCur===id) return; mCur=id; const old=mG,os=mSrc,x=AU.ctx; mSrc=mG=null; if(old){ old.gain.setTargetAtTime(0,x.currentTime,.12); setTimeout(()=>{try{os&&os.stop();}catch(e){}},900); } if(!id) return; const k='m_'+id; for(const q in AU.buf) if(q.startsWith('m_')&&q!==k&&q!=='m_menu') delete AU.buf[q];
  load(k).then(b=>{ if(mCur!==id) return; const s=x.createBufferSource(),g=x.createGain(); s.buffer=b; s.loop=true; s.loopStart=.15; s.loopEnd=.15+LOOPS[k]; g.gain.value=AU.on.music?1:0; s.connect(g).connect(AU.mus); s.start(x.currentTime+.05,.25); mSrc=s; mG=g; }).catch(()=>{ if(mCur===id) mCur=null; }); }
function musicVol(){ if(mG) mG.gain.setTargetAtTime(AU.on.music?1:0,AU.ctx.currentTime,.05); }
