/* ---- الأوسمة: أهداف تعطي نقاطًا ترفع المستوى وتفتح الساحات ---- */
// d: بيانات النزال {on أونلاين، st إحصاءات الفائز، hp، lv، champ}
const MEDALS=[
 {id:'star2',  n:'أول فوز',        g:'افز بأول نزال',                         p:1, c:()=>[PL.w,1]},
 {id:'star',   n:'محترف السلاسل',  g:'٥ ضربات متتالية في نزال تفوز فيه',        p:1, c:()=>[PL.mx,5]},
 {id:'cup',    t:1,n:'كأس الثلاثة',    g:'٣ انتصارات ورا بعض',                     p:2, c:()=>[PL.bs,3]},
 {id:'shield', n:'بدون خدش',       g:'افز وباقي من صحتك ٨٠٪ أو أكثر',          p:2, c:()=>[PL.hp,1]},
 {id:'star3',  n:'سيد الصد',       g:'٣ صدّات مثالية في نزال تفوز فيه',         p:2, c:()=>[PL.pa,3]},
 {id:'fist',   n:'القبضة الذهبية', g:'اجمع ٥ انتصارات',                        p:2, c:()=>[PL.w,5]},
 {id:'glove',  n:'بطل الأونلاين',  g:'افز بأول نزال أونلاين',                  p:3, c:()=>[PL.ow,1]},
 {id:'dallah', n:'راعي الدلة',     g:'افز بخمسة مقاتلين مختلفين',              p:3, c:()=>[PL.fs.length,5]},
 {id:'cup2',   t:1,n:'كأس العشرة',     g:'اجمع ١٠ انتصارات',                       p:3, c:()=>[PL.w,10]},
 {id:'shield2',n:'قاهر الوحش',     g:'افز على الكمبيوتر بمستوى «وحش»',          p:3, c:()=>[PL.bt,1]},
 {id:'dallah2',n:'سلطان المجلس',   g:'٥ انتصارات أونلاين',                     p:4, c:()=>[PL.ow,5]},
 {id:'belt',   t:1,n:'حزام البطولة',   g:'خلّص البطولة وافز على كل الخصوم',        p:5, c:()=>[PL.ch,1]},
 {id:'cup5x',i:'s5', t:1,n:'كأس الخمسة',     g:'٥ انتصارات ورا بعض',                     p:4, c:()=>[PL.bs,5]},
 {id:'c25',  t:1,n:'كأس الخمسة والعشرين', g:'اجمع ٢٥ انتصارًا',                     p:4, c:()=>[PL.w,25]},
 {id:'c50',  t:1,n:'كأس الخمسين',      g:'اجمع ٥٠ انتصارًا',                       p:6, c:()=>[PL.w,50]},
 {id:'c100', t:1,n:'كأس المئة',        g:'اجمع ١٠٠ انتصار',                        p:10,c:()=>[PL.w,100]},
 {id:'c200', t:1,n:'كأس الألماس',      g:'اجمع ٢٠٠ انتصار',                        p:15,c:()=>[PL.w,200]},
 {id:'s10',  t:1,n:'كأس ما ينغلب',     g:'١٠ انتصارات ورا بعض',                    p:8, c:()=>[PL.bs,10]},
 {id:'l10',  t:1,n:'كأس المستوى العاشر',g:'وصّل المستوى ١٠',                        p:3, c:()=>[plv(),10]},
 {id:'l20',  t:1,n:'كأس بطل الفريج',   g:'وصّل المستوى ٢٠',                        p:5, c:()=>[plv(),20]},
 {id:'l30',  t:1,n:'كأس أسطورة المجلس',g:'وصّل المستوى ٣٠',                        p:5, c:()=>[plv(),30]},
 {id:'ch3',  t:1,n:'كأس التاج',        g:'خلّص البطولة ٣ مرات',                    p:8, c:()=>[PL.ch,3]},
 {id:'on10', t:1,n:'كأس الأونلاين',    g:'١٠ انتصارات أونلاين',                    p:6, c:()=>[PL.ow,10]},
 {id:'on25', t:1,n:'كأس الخليج',       g:'٢٥ انتصارًا أونلاين',                    p:10,c:()=>[PL.ow,25]},
 {id:'all',  t:1,n:'كأس كل اللاعبين',  g:'افز بالمقاتلين الخمسة عشر كلهم',          p:10,c:()=>[PL.fs.length,15]},
 {id:'fs10', n:'عشرة وجوه',       g:'افز بعشرة مقاتلين مختلفين',               p:4, c:()=>[PL.fs.length,10]},
 {id:'sup1', n:'أول الخوارق',     g:'استخدم الخارقة ١٠ مرات',                  p:1, c:()=>[PL.sp,10]},
 {id:'sup50',n:'ملك الخوارق',     g:'استخدم الخارقة ٥٠ مرة',                   p:3, c:()=>[PL.sp,50]},
 {id:'mv1',  n:'حركة جديدة',      g:'افز بنزال استخدمت فيه حركة مكتسبة',       p:2, c:()=>[PL.vw,1]},
 {id:'mv4',  n:'صاحب الحركات',    g:'استخدم الحركات الأربع المكتسبة في نزال تفوز فيه', p:5, c:()=>[PL.va,4]},
 {id:'leg',  n:'الضربة الأسطورية',g:'افز بنزال استخدمت فيه الحركة الأسطورية',  p:4, c:()=>[PL.lg,1]},
 {id:'esc',  n:'الزلق',           g:'اهرب من خارقتين في نزال تفوز فيه',        p:2, c:()=>[PL.em,2]},
 {id:'esc25',n:'محد يصيده',       g:'اهرب من ٢٥ خارقة',                        p:4, c:()=>[PL.et,25]},
 {id:'cb',   n:'الرجعة القوية',   g:'افز وباقي من صحتك ١٥٪ أو أقل',            p:3, c:()=>[PL.cb,1]},
 {id:'cl',   n:'جولتين نظيفتين',  g:'افز بدون ما تخسر أي جولة ٥ مرات',         p:3, c:()=>[PL.cl,5]},
 {id:'mx10', n:'سلسلة العشرة',    g:'١٠ ضربات متتالية في نزال تفوز فيه',       p:4, c:()=>[PL.mx,10]},
 {id:'par20',n:'جدار المجلس',     g:'اجمع ٢٠ صدًّا مثاليًا',                    p:3, c:()=>[PL.pt,20]},
 {id:'st5',  n:'رحّال الساحات',   g:'افز في ٥ ساحات مختلفة',                   p:2, c:()=>[PL.sg.length,5]},
 {id:'st11', n:'شيخ الساحات',     g:'افز في كل الساحات',                       p:5, c:()=>[PL.sg.length,NST]},
 {id:'bt5',  n:'صيّاد الوحوش',    g:'افز على الكمبيوتر بمستوى «وحش» ٥ مرات',   p:6, c:()=>[PL.bt,5]},
 {id:'ngt',  n:'سهران المجلس',    g:'افز بنزال بعد نص الليل',                  p:1, c:()=>[PL.ng,1]},
 {id:'dy3',  n:'وفي للمجلس',      g:'العب في ٣ أيام مختلفة',                   p:2, c:()=>[PL.dy.length,3]},
 {id:'dy7',  n:'راعي المجلس',     g:'العب في ٧ أيام مختلفة',                   p:4, c:()=>[PL.dy.length,7]}];
const mdOk=m=>!!PL.m[m.id], mdImg=m=>m.img||`st/md_${m.i||m.id}.webp`, ptTx=n=>n===1?'نقطة':n===2?'نقطتين':n>10?arN(n)+' نقطة':arN(n)+' نقاط';
const plPts=()=>PL.w+MEDALS.reduce((s,m)=>s+(mdOk(m)?m.p:0),0);
function mdCheck(){ const A=[]; for(let i=0;i<4;i++){ const N=MEDALS.filter(m=>{ if(mdOk(m)) return false; const [a,b]=m.c(); return a>=b; }); if(!N.length) break; for(const m of N){ PL.m[m.id]=1; A.push(m); } } plSave(); return A; }
// يُنادى عند نهاية كل نزال محسوب
function winDone(won,d){ const l0=plv(),s=d.st||{}; { const t=new Date(),k=t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate(); if(!PL.dy.includes(k)) PL.dy.push(k); if(won&&t.getHours()<4) PL.ng=1; } PL.sp+=s.sup|0; PL.et+=s.esc|0; PL.pt+=s.par|0;
  if(won){ PL.w++; PL.cs++; PL.bs=Math.max(PL.bs,PL.cs); if(d.on) PL.ow++; if(!PL.fs.includes(d.id)) PL.fs.push(d.id); if(d.sg&&!PL.sg.includes(d.sg)) PL.sg.push(d.sg); PL.mx=Math.max(PL.mx,s.max|0); PL.pa=Math.max(PL.pa,s.par|0); PL.em=Math.max(PL.em,s.esc|0); const v=s.mv|0,n=[0,1,2,3].filter(i=>v>>i&1).length; if(n) PL.vw++; PL.va=Math.max(PL.va,n); if(v&8) PL.lg++; if(d.hp>=HPMAX*.8) PL.hp=1; if(d.hp>0&&d.hp<=HPMAX*.15) PL.cb++; if(d.cl) PL.cl++; if(d.beast) PL.bt++; if(d.champ) PL.ch++; } else PL.cs=0;
  const N=mdCheck(),l1=plv(); return {N,up:l1>l0?l1:0,l0}; }
let mdQ=[]; const mdNext=()=>{ const m=mdQ.shift(),e=$('mdpop'); if(!m||MODE!=='res'){ mdQ=[]; e.hidden=true; return; } e.querySelector('img').src=mdImg(m); e.querySelector('h2').textContent=m.n; e.querySelector('p').textContent=m.g; e.querySelector('b').textContent=m.b||'+'+ptTx(m.p); e.querySelector('small').textContent=m.s||(m.t?'كأس جديد!':'وسام جديد!'); e.hidden=false; const k=e.firstElementChild; k.style.animation='none'; void k.offsetWidth; k.style.animation=''; sfx('shine'); buzz([60,50,90]); clearTimeout(mdNext.t); mdNext.t=setTimeout(mdNext,3000); };
// بعد الأوسمة تظهر الحركة التي انفتحت
const mvPop=(l0,l1,id)=>MVLV.map((l,i)=>[l,i]).filter(q=>q[0]>l0&&q[0]<=l1).map(([l,i])=>({img:`x/${id}${i>1?1:2}.webp`,n:MV[id][i].n,g:'الحركة '+arC[i+1]+' انفتحت لكل اللاعبين. طريقتها: '+MVHOW[i],s:'حركة جديدة!',b:'المستوى '+arN(l)}));
function mdShow(N){ if(N.length) setTimeout(()=>{ if(MODE==='res'){ mdQ=[...N]; mdNext(); } },1000); }
let mdTab='m';
const mdEl=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; };
function mdCard(m){ const d=mdEl('div','md'+(mdOk(m)?' ok':'')),i=new Image(),t=mdEl('div'),ok=mdOk(m),[c,z]=m.c(); i.alt='';i.loading='lazy';i.src=mdImg(m); t.append(mdEl('b','',m.n),mdEl('p','',m.g),mdEl('small','',ok?'حصلت عليه  +'+ptTx(m.p):(z>1?arN(Math.min(c,z))+' من '+arN(z)+' • ':'')+'الجائزة '+ptTx(m.p))); d.append(i,t); return d; }
function mdMoves(){ const n=mvN(),H=mdEl('div','mvh'); MVLV.forEach((l,i)=>{ const k=mdEl('div',i<n?'ok':''); k.append(mdEl('b','','الحركة '+arC[i+1]),mdEl('span','',MVHOW[i]),mdEl('small','',i<n?'مفتوحة':'تنفتح في المستوى '+arN(l))); H.append(k); });
  return [H,...ROSTER.map(f=>{ const d=mdEl('div','mvc'),i=new Image(),t=mdEl('div'); i.alt='';i.loading='lazy';i.src=`p/${f.id}.webp`; t.append(mdEl('b','',f.name),mdEl('p','',f.sup+' • '+S2[f.id].n)); MV[f.id].forEach((m,k)=>t.append(mdEl('span',k<n?'ok':'',arN(k+1)+'. '+m.n))); d.append(i,t); return d; })]; }
function mdLevels(){ const n=plv(); return WINS.map((p,k)=>{ const l=k+1,R=rwAt(l),d=mdEl('div','lv'+(l<=n?' ok':'')+(l===n?' me':'')+(R.length?' rw':'')); d.append(mdEl('b','',arN(l)),mdEl('span','',R.length?R.join(' • '):l===1?'البداية':'تقدّم'),mdEl('small','',l<=n?'وصلت':ptTx(p))); return d; }); }
function mdDraw(){ const n=plv(),x=rwNext(n),p=plPts(),a=WINS[n-1],b=WINS[n]??a,C=MEDALS.filter(m=>m.t),M=MEDALS.filter(m=>!m.t); $('mdAv').src=`p/${ROSTER[LB.av].id}.webp`; $('mdNm').textContent=lbNm()+' • '+rankOf(n); $('mdPt').textContent='النقاط '+arN(p)+' • الفوز '+arN(PL.w); $('mdLv').textContent='المستوى '+arN(n)+' من '+arN(LVMAX); $('mdNx').textContent=n<LVMAX?'باقي '+ptTx(b-p)+' للمستوى '+arN(n+1)+(x?' • الجائزة القادمة في المستوى '+arN(x[0])+': '+x[1][0]:''):'وصلت أعلى مستوى'; $('mdBar').firstElementChild.style.width=(n<LVMAX?Math.max(4,(p-a)/(b-a)*100):100)+'%';
  document.querySelectorAll('#mdTabs button').forEach(q=>{ const k=q.dataset.t; q.setAttribute('aria-pressed',k===mdTab); if(k==='m') q.firstChild.textContent='الأوسمة '+arN(M.filter(mdOk).length)+'/'+arN(M.length); if(k==='c') q.firstChild.textContent='الكؤوس '+arN(C.filter(mdOk).length)+'/'+arN(C.length); if(k==='v') q.firstChild.textContent='الحركات '+arN(mvN())+'/'+arN(4); q.onclick=()=>{ sfx('click'); mdTab=k; mdDraw(); }; });
  const g=$('mdGrid'); g.className='t'+mdTab; g.replaceChildren(...(mdTab==='v'?mdMoves():mdTab==='l'?mdLevels():(mdTab==='c'?C:M).map(mdCard))); g.scrollTop=0; if(mdTab==='l'){ const e=g.querySelector('.me'); if(e) g.scrollTop=Math.max(0,e.offsetTop-g.offsetTop-60); } }
function mdOpen(){ mdDraw(); show('medals'); }
$('mdpop').onclick=mdNext;
mdCheck();
