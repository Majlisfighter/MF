/* ---- الأوسمة: أهداف تعطي نقاطًا ترفع المستوى وتفتح الساحات ---- */
// d: بيانات النزال {on أونلاين، st إحصاءات الفائز، hp، lv، champ}
const MEDALS=[
 {id:'star2',  n:'أول فوز',        g:'افز بأول نزال',                         p:1, c:()=>[PL.w,1]},
 {id:'star',   n:'محترف السلاسل',  g:'٥ ضربات متتالية في نزال تفوز فيه',        p:1, c:()=>[PL.mx,5]},
 {id:'cup',    n:'كأس الثلاثة',    g:'٣ انتصارات ورا بعض',                     p:2, c:()=>[PL.bs,3]},
 {id:'shield', n:'بدون خدش',       g:'افز وباقي من صحتك ٨٠٪ أو أكثر',          p:2, c:()=>[PL.hp,1]},
 {id:'star3',  n:'سيد الصد',       g:'٣ صدّات مثالية في نزال تفوز فيه',         p:2, c:()=>[PL.pa,3]},
 {id:'fist',   n:'القبضة الذهبية', g:'اجمع ٥ انتصارات',                        p:2, c:()=>[PL.w,5]},
 {id:'glove',  n:'بطل الأونلاين',  g:'افز بأول نزال أونلاين',                  p:3, c:()=>[PL.ow,1]},
 {id:'dallah', n:'راعي الدلة',     g:'افز بخمسة مقاتلين مختلفين',              p:3, c:()=>[PL.fs.length,5]},
 {id:'cup2',   n:'كأس العشرة',     g:'اجمع ١٠ انتصارات',                       p:3, c:()=>[PL.w,10]},
 {id:'shield2',n:'قاهر الوحش',     g:'افز على الكمبيوتر بمستوى «وحش»',          p:3, c:()=>[PL.bt,1]},
 {id:'dallah2',n:'سلطان المجلس',   g:'٥ انتصارات أونلاين',                     p:4, c:()=>[PL.ow,5]},
 {id:'belt',   n:'حزام البطولة',   g:'خلّص البطولة وافز على كل الخصوم',        p:5, c:()=>[PL.ch,1]}];
const mdOk=m=>!!PL.m[m.id], mdImg=m=>`st/md_${m.id}.webp`, ptTx=n=>n===1?'نقطة':n===2?'نقطتين':arN(n)+' نقاط';
const plPts=()=>PL.w+MEDALS.reduce((s,m)=>s+(mdOk(m)?m.p:0),0);
function mdCheck(){ const N=MEDALS.filter(m=>{ if(mdOk(m)) return false; const [a,b]=m.c(); return a>=b; }); for(const m of N) PL.m[m.id]=1; plSave(); return N; }
// يُنادى عند نهاية كل نزال محسوب
function winDone(won,d){ const l0=plv(); if(won){ PL.w++; PL.cs++; PL.bs=Math.max(PL.bs,PL.cs); if(d.on) PL.ow++; if(!PL.fs.includes(d.id)) PL.fs.push(d.id); if(d.st){ PL.mx=Math.max(PL.mx,d.st.max|0); PL.pa=Math.max(PL.pa,d.st.par|0); } if(d.hp>=HPMAX*.8) PL.hp=1; if(d.beast) PL.bt=1; if(d.champ) PL.ch=1; } else PL.cs=0;
  const N=mdCheck(),l1=plv(); return {N,up:l1>l0?l1:0,l0}; }
let mdQ=[]; const mdNext=()=>{ const m=mdQ.shift(),e=$('mdpop'); if(!m||MODE!=='res'){ mdQ=[]; e.hidden=true; return; } e.querySelector('img').src=mdImg(m); e.querySelector('h2').textContent=m.n; e.querySelector('p').textContent=m.g; e.querySelector('b').textContent='+'+ptTx(m.p); e.hidden=false; const k=e.firstElementChild; k.style.animation='none'; void k.offsetWidth; k.style.animation=''; sfx('shine'); buzz([60,50,90]); clearTimeout(mdNext.t); mdNext.t=setTimeout(mdNext,3000); };
function mdShow(N){ if(N.length) setTimeout(()=>{ if(MODE==='res'){ mdQ=[...N]; mdNext(); } },1000); }
function mdDraw(){ const n=plv(),x=STAGES.find(s=>s.lv===n+1),p=plPts(),a=WINS[n-1],b=WINS[n]??a; $('mdAv').src=`p/${ROSTER[LB.av].id}.webp`; $('mdNm').textContent=lbNm(); $('mdPt').textContent='النقاط '+arN(p)+' • الفوز '+arN(PL.w)+' • الأوسمة '+arN(MEDALS.filter(mdOk).length)+' من '+arN(MEDALS.length); $('mdLv').textContent='المستوى '+arN(n); $('mdNx').textContent=x?'باقي '+ptTx(b-p)+' وتنفتح '+x.name:'كل الساحات مفتوحة'; $('mdBar').firstElementChild.style.width=(x?Math.max(4,(p-a)/(b-a)*100):100)+'%';
  $('mdGrid').replaceChildren(...MEDALS.map(m=>{ const d=document.createElement('div'),i=new Image(),t=document.createElement('div'),h=document.createElement('b'),g=document.createElement('p'),s=document.createElement('small'),ok=mdOk(m),[c,z]=m.c(); d.className='md'+(ok?' ok':''); i.alt='';i.src=mdImg(m); h.textContent=m.n; g.textContent=m.g; s.textContent=ok?'حصلت عليه  +'+ptTx(m.p):(z>1?arN(Math.min(c,z))+' من '+arN(z)+' • ':'')+'الجائزة '+ptTx(m.p); t.append(h,g,s); d.append(i,t); return d; })); }
function mdOpen(){ mdDraw(); show('medals'); }
$('mdpop').onclick=mdNext;
mdCheck();
