/* ============ فصول القصة: التوتر والخسائر والمحلات والحوارات والنهايات ============ */
const NG=PLC.length, TNL=65, BTH=id=>ROSTER.find(r=>r.id===id);
const CHP=[
 {id:'ch1',fi:'sajjari',n:'دوار الساعة في الرفاع',ti:'بداية الفتنة عند دوار الساعة',hq:[8,10],t:1,hp:800,sp:2.7,mv:['combo','throw','charge'],pr:'barrel',
  sh:[['ركن الكرك',0],['بوابة المجلس',-1]],calm:'خلّنا نفضّها بالكلمة قبل لا يبرد الكرك عند دوار الساعة.',tense:'كسّرت الطاولة ورفعت صوتك؟ اليوم بنشوف مين يثبت في الرفاع.',af:'أهل الفريج سكروا ركن الكرك مؤقتًا، والكل يترقّب وش بيصير في المحرق.'},
 {id:'ch2',fi:'lawyer',n:'ليالي المحرق',ti:'كمين أزقة المحرق',hq:[14,1],t:2,hp:1000,sp:2.6,mv:['combo','slam','leap'],
  sh:[['محل الحلوى',1],['خياط الأزقة',-2]],calm:'أزقة المحرق لها أصول، بس لا تلمس محلات الناس.',tense:'أخبار الرفاع وصلتني… المحاضر جاهزة والقبضة أجهز.',af:'بعض محلات الحلوى والأزقة قفلت أبوابها بعد الهوشة.'},
 {id:'ch3',fi:'jaber',n:'شارع المطاعم الجفير',ti:'تصفية حساب شارع المطاعم',hq:[14,3],t:3,hp:1300,sp:2.3,mv:['combo','charge','slam','spin'],
  sh:[['مشاوي الجفير',2]],calm:'شارع المطاعم مفتوح للجميع، بس اليوم حسابك معي.',tense:'حتى المشاوي ما سلمت منك؟ تعال خلّنا ننهيها.',af:'الشارع هدأ بصعوبة بعد الاشتباك، والأنظار اتجهت للمنامة.'},
 {id:'ch4',fi:'rayyes',n:'الأفنيوز وسيتي سنتر',ti:'حسم المنامة والأبراج',hq:[9,3],t:4,hp:1600,sp:2.9,mv:['combo','leap','spin','throw3'],pr:'jar',
  sh:[['واجهة الرتز',-2],['ساحة الأبراج',-2]],calm:'وصلت للأفنيوز والأبراج وأنت محافظ على هيبة المجلس.',tense:'المدينة كلها تحكي عن خسائرك… اليوم آخر جولة.',af:'انكتب الفصل الأخير في سجل Majlis Fighter.'}];
const HUE={sajjari:[215,.6,1],lawyer:[225,.35,.8],jaber:[168,.7,1],rayyes:[48,.85,1.2]};
CHP.forEach((h,i)=>{ const f=BTH(h.fi); PLC.push({id:h.id,ch:i+1,n:h.n,g:'ربع '+f.name,x:0,y:0,t:h.t,b:{fi:h.fi,n:f.name,arm:HUE[h.fi],suit:[230,.12,.7],wep:null,s:.57,bw:1,hp:h.hp,sp:h.sp,mv:h.mv,pr:h.pr,say:h.calm,lose:f.lose}}); });
// الفصل الحالي (من صفر)، وإذا خلصت كلها يرجع عددها
const chN=()=>{ let n=0; while(n<CHP.length&&sbOk(NG+n)) n++; return n; }, plSee=k=>k<NG||k-NG<=chN(), chT=i=>'الفصل '+arN(i+1)+': '+CHP[i].ti;
/* ---- التوتر والخسائر: من تكسير اللاعب نفسه فقط ---- */
const MT={wood:[15,3],clay:[12,3],plastic:[8,2],metal:[20,4],glass:[30,6]}, MTO={crate:'wood',barrel:'wood',table:'wood',fruit:'wood',sack:'plastic',jar:'clay',chair:'plastic',cone:'plastic',drum:'metal',block:'metal',sign:'wood',vit:'glass'}, MTP={wood:1,clay:1,plastic:1.25,metal:.46,glass:.7};
let OBY=0; const tnL=()=>PL.tn>=TNL;
function tnAdd(v){ const a=tnL(); PL.tn=cl(PL.tn+v,0,100); if(!a&&tnL()&&BF){ BF.msg=['المحلات سكّرت أبوابها!','التوتر ارتفع، هدّي التكسير شوي']; BF.msT=190; sfx('crowd'); for(const q of BF.pp){ q.run=1;q.d=q.x>BF.P.x?1:-1;q.v=R(5,6.6);q.t=170; } } shSync(); }
function obCost(o){ const m=MT[MTO[o.k]]; if(!m||!OBY) return; PL.dm+=m[0]; tnAdd(m[1]); }
/* ---- المحلات: تسكّر من القصة أو من التوتر ---- */
const SHQ={}; CHP.forEach((h,i)=>{ SHQ[h.hq.join()]=i; });
// الرقم: -1 ما يسكّر أبدًا، -2 يسكّر بالتوتر فقط، وغيره رقم الفصل اللي يسكّره
const shShut=f=>f>=0&&sbOk(NG+f)||f!==-1&&tnL(), shWhyC=f=>f>=0&&sbOk(NG+f)?'مغلق بعد الهوشة':'مغلق مؤقتًا';
let shK=''; function shSync(){ const k=(tnL()?1:0)+'.'+(PL.sb>>NG); if(k===shK) return; shK=k; for(const q in SHQ) delete CHK[q]; }
function shopFront(c,x,base,w,h,nm,f,r){ const sh=shShut(f),I=fimg(sh?'shut':'shop'); if(ok(I)) c.drawImage(I,0,0,I.naturalWidth,I.naturalHeight,x,base-h,w,h); c.strokeStyle='#2a1c14';c.lineWidth=4;c.strokeRect(x,base-h,w,h);
  const W=w*.86,H=h*.25,X=x+w*.05,Y=base-h+4; c.fillStyle=sh?'#4a4650':['#a8262c','#1d5f8a','#1c6e4c'][r()*3|0];c.fillRect(X,Y,W,H);c.strokeStyle='#1d1512';c.strokeRect(X,Y,W,H);c.strokeStyle=sh?'#8d8894':'#f2dfae';c.lineWidth=5;c.strokeRect(X+8,Y+8,W-16,H-16); txt(c,nm,X+W/2,Y+H/2+2,Math.min(56,W/Math.max(5,nm.length*.52)),sh?'#c9c4d0':'#fff6d8',{st:'#2a1012',lw:6});
  const t=sh?shWhyC(f):'مفتوح',bw=sh?190:104,bx_=x+w*(sh?.32:.3)-bw/2,by=base-h*(sh?.40:.25); c.save();c.translate(bx_+bw/2,by);c.rotate(sh?-.06:0);c.fillStyle=sh?'#b3202a':'#1d8a44';c.strokeStyle='#14101c';c.lineWidth=4;c.beginPath();c.roundRect(-bw/2,-21,bw,42,7);c.stroke();c.fill();txt(c,t,0,2,27,'#fff',{st:'#1a0a10',lw:4});c.restore(); }
/* ---- الحوار حسب التوتر ---- */
const chSay=i=>tnL()?CHP[i].tense:CHP[i].calm;
function chEnd(){ return PL.dm<720&&PL.tn<45?['كبير المجلس','حسمت المواجهات بأقل خسائر في المحلات وكسبت احترام الفريج.']:PL.tn>=75||PL.dm>=1680?['زلزال الشوارع','أثبتّ قوتك في كل منطقة، لكن أثر التكسير بقى واضح على المحلات.']:['حكاية البحرين','توازن بين القوة والهيبة، واسمك صار علامة من الرفاع للمنامة.']; }
function chPlace(k){ const i=k-NG,h=CHP[i],p=PLC[k],dn=sbOk(k),f=BTH(h.fi); getSheet('',h.fi).catch(()=>{}); port(f);
  stCard(chT(i),[p.n+' • الخصم: '+p.b.n,'«'+chSay(i)+'»',dn?h.af:'التوتر '+arN(Math.round(PL.tn))+'٪ • الخسائر '+arN(PL.dm)],[[dn?'أعِد الفصل':'ابدأ الفصل',()=>hqStart(k),1],['بعدين',null]],chPic(f)); }
const chPic=f=>(g,w,h)=>{ g.save();g.fillStyle=lg(g,0,0,0,h,[0,f.color],[1,'#1a0a24']);rr(g,0,0,w,h,16);g.fill();g.clip();const W=wart(f),J=ok(W)?W:port(f); if(ok(J)){ const q=Math.max(w/J.naturalWidth,h/J.naturalHeight);g.drawImage(J,(w-J.naturalWidth*q)/2,0,J.naturalWidth*q,J.naturalHeight*q); } g.restore(); };
function chWin(k,nw,r){ const i=k-NG,h=CHP[i],B=BF,L=[h.af,'طيّحت '+arN(B.ko)+' • جمعت '+arN(B.co)+' عملة']; if(r.up) L.push('وصلت المستوى '+arN(r.up)+'!'); r.N.forEach(m=>L.push((m.t?'كأس جديد: ':'وسام جديد: ')+m.n)); shSync();
  const last=nw&&chN()===CHP.length; if(nw&&!last) L.push('الجاي: '+chT(i+1)+' في '+CHP[i+1].n+'.'); SM.goal=null;
  const go=last?()=>{ const e=chEnd(); stCard(e[0],[e[1],'الخسائر '+arN(PL.dm)+' • التوتر '+arN(Math.round(PL.tn))+'٪','باقي زعماء العصابات والوكر، كمّل عليهم!'],[['كمّل',wFree,1]],chPic(B.P.c)); sfx('shine'); }:wFree;
  stCard(nw?'خلص الفصل '+arN(i+1)+'!':'فزت مرة ثانية!',L,[[last?'شوف النهاية':'كمّل',go,1]],chPic(B.P.c)); sfx('shine'); }
/* ---- خصم الفصل: المقاتل نفسه بصوره الأصلية ---- */
const FAN={punch:'lp',bat:'hp',kick:'hk',sweep:'hk'};
function fiFrame(e){ const id=e.fi,S_=(SHT[id]||{}).v; if(!S_) return null; const has=n=>n in S_.meta.f,t=e.t,a=e.a; let n='idle'+((T/(STY[id].tempo*.24)|0)%12); const wk=()=>'walk'+((((e.wp||0)*10|0)%14+14)%14);
  if(e.hp<=0&&e.st==='ko') n=t<34?'dizzy'+((t/9|0)%4):'hurt3'; else if(e.st==='lie') n='lie0'; else if(e.st==='air') n='air'+(e.vh>6?0:e.vh>2?1:e.vh>-3?2:e.vh>-7?3:4); else if(e.st==='up') n='getup'+Math.min(4,t/8|0); else if(e.st==='hurt') n='hurt'+Math.min(3,t/5|0); else if(e.st==='dizzy') n='dizzy'+((t/10|0)%4); else if(e.st==='intro') n=e.an==='walk'?wk():'win'+[0,1,2,3,4,5,4,3,2,1][(T/6|0)%10];
  else if(e.st==='atk'&&a){ const E=EAT[a.k]; if(E){ const p=FAN[a.k]; n=p+(t<E.h?Math.min(4,t/E.h*5|0):t<E.h+5?5:t<E.h+9?6:t<E.e-8?7:8); n=shF(id,n,has); } else if(a.k==='leap') n=t<16?'crouch0':t<=52?(e.h>260&&has('sp0')?'sp0':'jump'+(t<28?1:t<40?2:3)):t<76&&has('su0')?'su0':'getup3'; else if(a.k==='slam') n=t<30?'fb'+Math.min(3,t/8|0):t<70&&has('su0')?'su0':'fb8'; else if(a.k==='throw'||a.k==='throw3') n='fb'+(t<27?Math.min(4,t/5.4|0):t<40?5:8); else if(a.k==='spin') n=t<22?'hk1':t<92?shF(id,'hk5',has):'hk8'; else if(e.an==='run') n='walk'+((T/2.4|0)%14); }
  else if(e.an==='walk') n=wk(); return has(n)?n:'idle0'; }
function drawFi(c,e){ const n=fiFrame(e); if(!n) return; const art=/^(s[kpu]\d|vi0)$/.test(n); if(n!==e.fn){ if(art!==/^(s[kpu]\d|vi0)$/.test(e.fn||'')) e.fp={n:e.fn,a:1}; e.fn=n; } const jit=BF.stop>0&&e.flash>0?R(-6,6):0,x=e.x+jit,y=e.z-e.h,rz=e.st==='ko'?Math.sin(e.t*.16)*.05:0; if(e.st==='lie') shd(c,e.x,e.z,110);
  c.save();c.translate(x,y);c.rotate(rz); if(e.fp&&e.fp.n&&e.fp.a>0&&e.hp>0){ e.fp.a-=.22; if(e.fp.a>0) drawSpr(c,e.fi,e.fp.n,0,0,200,e.dir,{nosh:1,al:e.fp.a*.55}); } if(e.flash>3) c.filter='brightness(1.6)'; drawSpr(c,e.fi,n,0,0,200,e.dir,{nosh:1}); c.restore();
  if(e.hp>0&&e.st!=='intro') txt(c,e.n,e.x,e.z-e.h-428,34,'#ffb0a0',{st:INK,lw:8}); if(e.hp<=0&&e.st==='lie'&&e.t>12&&e.t<620) for(let i=0;i<3;i++){ const a=T*.07+i*2.09;txt(c,'★',e.x+Math.cos(a)*44-e.dir*130,e.z-110+Math.sin(a)*11,23,'#ffd23a',{st:INK,lw:5}); }
  if(e.st==='atk'&&e.a&&e.t<20) txt(c,'!',e.x,y-470,62,'#ff3a2a',{st:'#fff',lw:10}); if(e.st==='dizzy') for(let i=0;i<3;i++){ const a=T*.09+i*2.1;txt(c,'★',e.x+Math.cos(a)*46,e.z-400+Math.sin(a)*12,26,'#ffd23a',{st:INK,lw:5}); } }
/* ---- شريط التوتر والخسائر تحت الخريطة الصغيرة ---- */
function tnBar(c,x,y,w){ const v=PL.tn,C=v>70?'#ef4444':v>35?'#f59e0b':'#22c55e'; stBox(c,x-4,y,w+8,58,'#12061f',9); c.fillStyle='#3a3448';rr(c,x+5,y+35,w-10,14,5);c.fill(); if(v>1){ c.fillStyle=C;rr(c,x+5,y+35,Math.max(8,(w-10)*v/100),14,5);c.fill(); } c.fillStyle='rgba(255,255,255,.7)';c.fillRect(x+5+(w-10)*TNL/100,y+32,2.5,20); txt(c,'التوتر '+arN(Math.round(v))+'٪',x+w-6,y+18,19,'#fff',{al:'right'}); txt(c,'خسائر '+arN(PL.dm),x+6,y+18,18,'#ffd9a0',{al:'left'}); }
function msDraw(c,V){ const B=BF; if(!(B.msT>0)) return; B.msT--; const a=Math.min(1,(190-B.msT)/12)*Math.min(1,B.msT/24); c.save();c.globalAlpha=a;metal(c,B.msg[0],V/2,300,Math.min(70,V*.05),'red');txt(c,B.msg[1],V/2,360,30,'#fff',{st:INK,lw:8});c.restore(); }
// يهدأ التوتر لحاله إذا ما فيه هوشة: درجة كل ست ثواني
function chStep(){ if(PL.tn>0&&!BF.hot&&!BF.lock&&T%360===0){ PL.tn--; shSync(); } if(T%30===0) shSync(); }
