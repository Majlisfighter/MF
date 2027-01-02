// المقاتلون الخمسة عشر — الترتيب مطابق لترتيب الصور
// w: عرض الوجه (t جبهة، e وجنات، j فك، c ذقن، u ارتفاع علوي، l ارتفاع سفلي)
// ey: العين (type, w, h, y, gap)، bw: الحاجب، nz: الأنف، mt: الفم، ms: الشارب
// b: البنية — sh كتف، ch صدر، wa خصر، be كرشة، ar ذراع، th فخذ، nk رقبة، hd رأس، hn قبضة
// pow قوة، spd سرعة
const ROSTER = [
 {id:'ras', en:'Bu Ras', name:'بو راس', sup:'نطحة الرأس العملاق', color:'#e0672e', skin:'#e3ae85', head:'cap', outfit:'hoodie',
  w:{t:1.08,e:1.1,j:1.2,c:1.22,u:.98,l:1.03}, ey:{type:'hood',w:14,h:8,y:0,col:'#6b6a58',bag:1}, bw:{t:7,arch:4,ang:3}, nz:{l:1.08,w:1.06,type:'straight'}, mt:{w:.95,f:.8}, beard:'bigfull', ms:'thick', greyless:1,
  b:{sh:1.2,ch:1.24,wa:1.2,be:20,ar:1.25,th:1.16,nk:1.35,hd:1.14,hn:1.18}, bulk:1.2, tall:.99, pow:1.12, spd:.9, main:'#a3a7ad', inner:'#5b4a45', legs:'#b3b6ba', shoe:'#f1f1ee', proj:'cap',
  intro:'وسّعوا الدرب! الراس داش!', supLine:'خذها من راس كبير!', win:'قلت لك وسّع الدرب!', lose:'آخ… دوّرت لي راسي!'},
 {id:'khashm', en:'Khashman', name:'خشمان', sup:'هجمة الخشم العملاقة', color:'#8f8a3c', skin:'#c98f64', head:'ghutra', cloth:'#f7f6f2', tail:'long', outfit:'thobe',
  w:{t:.98,e:1,j:1,c:1,u:1,l:1.02}, ey:{type:'almond',w:14,h:9,y:0,col:'#3a2416'}, bw:{t:5.5,arch:7,ang:4}, nz:{l:1.34,w:1.16,type:'hook'}, mt:{w:.95,f:.85}, beard:'full', ms:'thick',
  b:{sh:1.04,ch:1.04,wa:1,be:4,ar:1.02,th:1,nk:1.04,hd:1.02,hn:1.05}, bulk:1.02, tall:1, pow:1.08, spd:1, main:'#6f6350', legs:'#ece8df', shoe:'sandal', pen:1, wrap:'#e8dcc0', proj:'bukhoor',
  intro:'أشم ريحة خسارة… من صوبك!', supLine:'شمّيت خوفك من البسيتين!', win:'شمّيت الفوز من أول جولة!', lose:'طقّيت خشمي! هذا وقف!'},
 {id:'lawyer', en:'The Lawyer', name:'المحامي', sup:'مطرقة القانون', color:'#3f6fb8', skin:'#cf9a70', head:'shemagh', tail:'mid', outfit:'thobe',
  w:{t:.95,e:.98,j:.84,c:.8,u:.98,l:1.06}, ey:{type:'smile',w:13,h:7.5,y:0,col:'#2e1c12'}, bw:{t:4.6,arch:5,ang:0}, nz:{l:.98,w:.95,type:'straight'}, mt:{w:1.05,f:.8,type:'grin'}, beard:'circle', ms:'mid', glasses:'rimless',
  b:{sh:.95,ch:.92,wa:.88,be:0,ar:.86,th:.88,nk:.92,hd:1,hn:.98}, bulk:.94, tall:.94, pow:0.93, spd:1.06, main:'#565d68', legs:'#e9e6df', shoe:'#8d8377', beads:'#d9b23c', proj:'paper',
  intro:'عندي قضية… وانت المتهم!', supLine:'حكمت المحكمة عليك بالطراق!', win:'رُفعت الجلسة… وانت الخسران!', lose:'بستأنف الحكم!'},
 {id:'eyes', en:'Bu Eynain', name:'بوعينين', sup:'أشعة الليزر الخارقة', color:'#b7e000', skin:'#d8a37b', head:'hair', earOut:1.25, outfit:'sport',
  w:{t:1,e:.96,j:.95,c:.92,u:1.04,l:1.12}, ey:{type:'round',w:17,h:12.5,y:1,col:'#1c110a',dark:1}, bw:{t:8.5,arch:3,ang:2}, nz:{l:1.2,w:.98,type:'long'}, mt:{w:1.05,f:.8,type:'grin'}, beard:'jaw', ms:'mid',
  b:{sh:1.1,ch:1.02,wa:.8,be:0,ar:1.04,th:1.02,nk:1.05,hd:.99,hn:1.02}, bulk:.96, tall:1.03, pow:1.0, spd:1.14, main:'#d3f215', legs:'#1d1e22', shoe:'#17181b', proj:'ball',
  intro:'حاطّك في عيني… لا ترمش!', supLine:'عيني عليك باردة؟ لا… حارقة!', win:'طحت من أول نظرة!', lose:'غمضت ثانية بس!'},
 {id:'sambas', en:'Sambas', name:'سمبس', sup:'قذائف السمبوسة', color:'#f0a02c', skin:'#b97d50', head:'ghutra', cloth:'#ffffff', tail:'back', earOut:1, outfit:'thobe',
  w:{t:.92,e:.88,j:.78,c:.74,u:1.02,l:1.1}, ey:{type:'almond',w:12.5,h:8.5,y:-1,col:'#33200f'}, bw:{t:4.4,arch:9,ang:-1}, nz:{l:1.05,w:.88,type:'straight'}, mt:{w:.85,f:.9}, beard:'chin', ms:'thin',
  b:{sh:.84,ch:.78,wa:.72,be:0,ar:.72,th:.76,nk:.84,hd:.95,hn:.9}, bulk:.82, tall:1.05, pow:0.97, spd:1.2, main:'#f5f6fa', legs:'#e4e4e8', shoe:'sandal', sash:'#f0a02c', proj:'samosa',
  intro:'جبن ولا لحم؟ اختار ضربتك!', supLine:'سمبوسة حارّة من الطاوة… عليك!', win:'كليتك وانت حار!', lose:'بردت السمبوسة…'},
 {id:'zalfan', en:'Zalfan', name:'زلفان', sup:'سوط العوارض', color:'#7a4fc9', skin:'#efc6a4', head:'ghutraHigh', cloth:'#ffffff', tail:'mid', outfit:'thobe',
  w:{t:.97,e:.97,j:.88,c:.84,u:1,l:1}, ey:{type:'almond',w:14.5,h:10.5,y:1,col:'#3b2a1e'}, bw:{t:6,arch:5,ang:4}, nz:{l:1.02,w:.9,type:'straight'}, mt:{w:.9,f:1.35,col:'#c65f63'}, beard:'stubble', ms:'pencil', burns:1,
  b:{sh:1.08,ch:1,wa:.84,be:0,ar:.98,th:.92,nk:.98,hd:.98,hn:1}, bulk:.95, tall:1.01, pow:.97, spd:1.08, main:'#fbfbfd', legs:'#e8e8ec', shoe:'sandal', pen:1, sash:'#7a4fc9', proj:'comb',
  intro:'لا تلمس العوارض… توّها متعدّلة!', supLine:'هاك طراق العوارض!', win:'العوارض سليمة… وانت اللي انحلقت!', lose:'خرّبت التحديدة!'},
 {id:'aiban', en:'Eyban', name:'عيبان', sup:'الاندفاع المدمّر', color:'#c79a4a', skin:'#855236', head:'ghutra', cloth:'#ffffff', tail:'wrap', outfit:'thobe',
  w:{t:1.1,e:1.16,j:1.24,c:1.3,u:.92,l:.92}, ey:{type:'droop',w:13.5,h:7.5,y:2,col:'#1f120a',bag:1}, bw:{t:5,arch:3,ang:-2}, nz:{l:.98,w:1.06,type:'wide'}, mt:{w:.98,f:1.1}, beard:'box', ms:'mid',
  b:{sh:1.2,ch:1.32,wa:1.5,be:80,ar:1.32,th:1.36,nk:1.6,hd:1.1,hn:1.22}, bulk:1.36, tall:.97, pow:1.1, spd:.76, main:'#fdfdfd', legs:'#e8e8ea', shoe:'sandal', beads:'#e8b64a', phone:1, watch:1, proj:'dates',
  intro:'توّني متغدّي… وعندي طاقة!', supLine:'استلم يا خوي! القطار جاي!', win:'قوم يا ولد… العشا على حسابك!', lose:'جوعان… ما فيني حيل.'},
 {id:'sajjari', en:'Al-Sajjari', name:'السجَّاري', sup:'رمية البرميل', color:'#3a78d8', skin:'#cf9870', head:'taqiyah', earOut:1.05, outfit:'thobe',
  w:{t:1.06,e:1.14,j:1.16,c:1.12,u:.94,l:.94}, ey:{type:'smile',w:13.5,h:8,y:0,col:'#2b1a10'}, bw:{t:6,arch:4,ang:-1}, nz:{l:.94,w:1.08,type:'bulb'}, mt:{w:1.25,f:1,type:'grin'}, beard:'full', ms:'mid', glasses:'thick',
  b:{sh:1.12,ch:1.18,wa:1.28,be:42,ar:1.16,th:1.2,nk:1.3,hd:1.1,hn:1.12}, bulk:1.22, tall:.93, pow:0.96, spd:.88, main:'#fafafc', legs:'#e6e6ea', shoe:'sandal', oil:1, proj:'smoke',
  intro:'وين رحت أنا؟ هني! لا… هناك!', supLine:'امسك! وصل النفط!', win:'عطيتك من وراك وما حسّيت!', lose:'خلص البانزين…'},
 {id:'stayer', en:'Bu Faisal', name:'بو فيصل', sup:'مباغتة الستار', color:'#a8324a', skin:'#d29d76', head:'ghutra', cloth:'#ffffff', tail:'side', sideHair:1, outfit:'thobe',
  w:{t:1,e:1,j:1.02,c:.96,u:1,l:1.12}, ey:{type:'almond',w:13,h:8,y:-1,col:'#6b7480'}, bw:{t:4.6,arch:4,ang:1}, nz:{l:1.16,w:1.02,type:'long'}, mt:{w:1.05,f:.8,type:'smile'}, beard:'trim', ms:'thick', glasses:'rect',
  b:{sh:1.02,ch:1,wa:1.02,be:9,ar:.96,th:1,nk:1,hd:1.02,hn:1}, bulk:1.02, tall:1.05, pow:1, spd:.98, main:'#f3f5fb', legs:'#e4e6ee', shoe:'sandal', collar:1, tape:1, phone:1, proj:'ring',
  intro:'مقاسك عندي… عرضين وطول!', supLine:'سكّر الستارة! بدا الطراق!', win:'سكّرنا الستارة… انتهى العرض!', lose:'طاح السلك فوق راسي!'},
 {id:'jason', en:'Bu Jason', name:'بو جيسن', sup:'وابل الزلابية', color:'#e58a12', skin:'#dba67f', head:'ghutra', cloth:'#7b6a4f', tail:'long', earOut:1, outfit:'thobe',
  w:{t:1.02,e:1.02,j:1.08,c:.98,u:.96,l:1.08}, ey:{type:'sharp',w:15,h:8.5,y:0,col:'#7a5a2c'}, bw:{t:8.5,arch:4,ang:6}, nz:{l:1.06,w:1,type:'straight'}, mt:{w:.9,f:1.05}, beard:'long', ms:'big',
  b:{sh:1.32,ch:1.28,wa:.94,be:0,ar:1.4,th:1.14,nk:1.4,hd:1.02,hn:1.2}, bulk:1.2, tall:1.05, pow:1.1, spd:.94, main:'#23262b', legs:'#1b1d21', shoe:'#17181b', wrap:'#c9341f', sleeveless:1, sash:'#e58a12', proj:'zalabia',
  intro:'سكّرك مضبوط؟ بنرفعه لك الحين!', supLine:'زلابيا حارّة! افتح حلجك!', win:'طحت طيحة الزلابيا في الشيرة!', lose:'لزّقت في الشيرة!'},
 {id:'banoosh', en:'Banoosh', name:'بانوش', sup:'وميض الصلعة المعمي', color:'#d6d9df', skin:'#c18a63', head:'bald', earOut:1.15, outfit:'bisht',
  w:{t:1.12,e:.98,j:.92,c:.88,u:1.1,l:1.02}, ey:{type:'down',w:13.5,h:9,y:2,col:'#2b1a10'}, bw:{t:5.5,arch:5,ang:2}, nz:{l:1.14,w:1.02,type:'straight'}, mt:{w:.88,f:1.1}, beard:'trim2', ms:'thick', glasses:'round',
  b:{sh:.98,ch:.92,wa:.82,be:0,ar:.88,th:.9,nk:.96,hd:1.04,hn:1}, bulk:.94, tall:1.06, pow:.96, spd:1.02, main:'#4e454a', inner:'#151517', legs:'#23232a', shoe:'#17181b', proj:'star',
  intro:'البس نظّارتك الشمسية… أنصحك!', supLine:'طفّوا الليتات! النور عندي!', win:'طفّوا الليتات… لمعتي تكفي!', lose:'غيّمت الدنيا…'},
 {id:'taweel', en:'Taweel Al-Omr', name:'طويل العمر', sup:'سياط السكسوكة', color:'#c8102e', skin:'#b97f56', head:'shemagh', tail:'long', outfit:'thobe',
  w:{t:.94,e:.86,j:.74,c:.72,u:1,l:.98}, ey:{type:'round',w:12,h:8.5,y:0,col:'#24150c'}, bw:{t:4,arch:7,ang:-2}, nz:{l:.92,w:1.02,type:'bulb'}, mt:{w:1.05,f:1,type:'grin'}, beard:'goatee', ms:'mid',
  b:{sh:.8,ch:.74,wa:.68,be:0,ar:.66,th:.7,nk:.76,hd:.9,hn:.88}, bulk:.78, tall:1.14, pow:0.98, spd:1.1, main:'#f2f2f2', legs:'#e4e4e8', shoe:'#2b2320', jacket:'#25344f', proj:'dallah',
  intro:'حيّاك الله… تفضّل على الطراق!', supLine:'سكسوكة! وراها سكسوكة!', win:'طال عمرك… بس قصر نفَسك!', lose:'ما هقيتها منك يا ولد!'},
 {id:'rayyes', en:'Al-Rayyes', name:'الريِّس', sup:'ضربة الملاس الكبير', color:'#f2d12b', skin:'#ecbb95', head:'beanie', outfit:'vest',
  w:{t:1.08,e:1.12,j:1.04,c:.92,u:1.02,l:.98}, ey:{type:'hood',w:16,h:9.5,y:1,col:'#8fa3a8'}, bw:{t:4.4,arch:8,ang:7}, nz:{l:1.1,w:1.08,type:'straight'}, mt:{w:.9,f:1.1,col:'#cc6a5e'}, beard:'soul', ms:'droop',
  b:{sh:1.1,ch:1.12,wa:1.12,be:16,ar:1.14,th:1.08,nk:1.16,hd:1.08,hn:1.08}, bulk:1.1, tall:.97, pow:1.05, spd:1, main:'#1f2023', inner:'#dfe34a', legs:'#33363d', shoe:'#e9e9e4', wrap:'#f5f5f0', proj:'rice',
  intro:'الغدا جاهز… وانت الإيدام!', supLine:'ملعقة عيش! بالهنا والعافية!', win:'الغدا خلص… وانت كنت الإيدام!', lose:'احترق العيش!'},
 {id:'jaber', en:'Bu Jaber', name:'بو جابر', sup:'ضربة الشاورما', color:'#1fa58a', bulk:1.26, tall:.99, pow:1.12, spd:.9, proj:'dove',
  intro:'جرّب زندي… لو فيك حيل!', supLine:'خذ لك شاورما على الطاير!', win:'الشاورما ما تكذب يا خوي.', lose:'آخ… زندي تعب!'},
 {id:'muq', en:'Al-Muqamba', name:'المقمبع', sup:'ركلة حوافر الخيل', color:'#4a55c8', bulk:.76, tall:1.04, pow:.96, spd:1.14, proj:'shoe',
  intro:'اسمع… هذي خيلي جايّة!', supLine:'يا الخيل… فزعتكم!', win:'اللي وراه خيل ما يخسر.', lose:'الخيل راحت وخلّتني!'},
 {id:'khalifa', en:'Bu Khalifa', name:'بو خليفة', sup:'ضربة السمكة', color:'#1fb6c9', bulk:1.0, tall:1.0, pow:1.06, spd:1.04, proj:'fish',
  intro:'تعال بطرقع لك القولني!', supLine:'خذها طرية من البحر!', win:'طرقعت لك القولني… مجانًا!', lose:'آخ… صدتوني أنا!'},
 {id:'qarm', en:'Al-Qarmoosha', name:'القرموشة', sup:'القرموشة المشاكسة', color:'#8b5fd8', bulk:.84, tall:1.02, pow:.97, spd:1.15, proj:'feath',
  intro:'ببركنك نفس سيايير الڤاليه!', supLine:'هدّيت الطير… انتبه لراسك!', win:'بركنتك زين… خلّك مكانك!', lose:'طار الطير… وطحت أنا!'},
 {id:'ameen', en:'Ameen', name:'أمين', sup:'قذيفة كرة القدم', color:'#3fae4a', bulk:.88, tall:1.0, pow:1.02, spd:1.08, proj:'ball2',
  intro:'تعال نادي الشرقي براويك!', supLine:'شوتة من نص الملعب!', win:'قوووول! هذا لعب الشرقي!', lose:'الحكم ظلمني!'},
];
const STAGES = [
 {id:'majlis', name:'المجلس'}, {id:'hall', name:'صالة الأعراس'},
 {id:'street', name:'شارع الچاي'}, {id:'pitch', name:'ملعب الفريج'},
 // ساحات مقفلة: lv = المستوى الذي تنفتح عنده، mu = موسيقاها
 {id:'tent', name:'خيمة الأعراس', lv:2, mu:'hall'}, {id:'fj', name:'ساحل FJ', lv:3, mu:'pitch'},
 {id:'qalat', name:'قلعة البحرين', lv:4, mu:'majlis'},
 {id:'muharraq', name:'ليالي المحرق', lv:5, mu:'street'}, {id:'avenues', name:'الأفنيوز', lv:6, mu:'pitch'},
 {id:'bab', name:'باب البحرين', lv:7, mu:'street'}, {id:'ritz', name:'شاطئ الريتز كارلتون', lv:8, mu:'pitch'},
 {id:'riffa', name:'برج ساعة الرفاع', lv:9, mu:'street'}];
/* ---- مستوى اللاعب: لكل مستوى تحدٍّ، عدد نزالات وعدد انتصارات فيها، ويبدأ العدّ من جديد بعد كل مستوى ---- */
const NST=STAGES.length, LVMAX=30, CHW=l=>5+(l-1>>1), CHF=l=>CHW(l)+3; // المستوى 1: 8 نزالات و5 انتصارات، ثم يزيد
// الحركات المكتسبة تنفتح عند هذه المستويات، والألقاب بينها
const MVLV=[3,7,12,18], RANKS=[[1,'مبتدئ'],[4,'هاوي'],[8,'متمرّس'],[11,'محترف'],[15,'خبير الهوشات'],[20,'بطل الفريج'],[25,'شيخ المجلس'],[30,'أسطورة المجلس']];
const mvCl=v=>Number.isInteger(v)?Math.max(0,Math.min(4,v)):0, mvN=()=>MVLV.filter(l=>plv()>=l).length, rankOf=n=>RANKS.filter(r=>r[0]<=n).at(-1)[1], arC=['','الأولى','الثانية','الثالثة','الرابعة'];
const rwAt=n=>{ const L=[]; STAGES.forEach(s=>s.lv===n&&L.push('ساحة '+s.name)); const i=MVLV.indexOf(n); if(i>=0) L.push('الحركة المكتسبة '+arC[i+1]+' لكل لاعب'); if(n>1) RANKS.forEach(r=>r[0]===n&&L.push('لقب «'+r[1]+'»')); return L; }, rwNext=n=>{ for(let i=n+1;i<=LVMAX;i++){ const L=rwAt(i); if(L.length) return [i,L]; } return null; };
const PL={L:0,cf:0,cw:0,fn:0,w:0,ow:0,cs:0,bs:0,mx:0,pa:0,hp:0,bt:0,ch:0,sp:0,vw:0,va:0,lg:0,em:0,et:0,cb:0,cl:0,pt:0,ng:0,sb:0,sk:0,so:0,co:0,gm:0,tr:0,cr:0,px:0,pz:0,tn:0,dm:0,sh:{o:{},s:{},w:'',c:'',g:''},fs:[],sg:[],dy:[],m:{}};
// mfx2: بداية جديدة للجميع من المستوى الأول
const PL0=JSON.stringify(PL);
function plRead(o){ if(o&&typeof o==='object'){ for(const k in PL) if(typeof PL[k]==='number') PL[k]=Math.max(0,Math.min(1e6,o[k]|0)); if(Array.isArray(o.fs)) PL.fs=o.fs.filter(x=>ROSTER.some(r=>r.id===x)); if(Array.isArray(o.sg)) PL.sg=o.sg.filter(x=>STAGES.some(r=>r.id===x)); if(Array.isArray(o.dy)) PL.dy=o.dy.filter(x=>typeof x==='string').slice(-40); if(o.m&&typeof o.m==='object') PL.m=o.m; if(o.sh&&typeof o.sh==='object'){ const q={o:{},s:{},w:'',c:'',g:''},L=(a,b)=>{ if(a&&typeof a==='object') for(const k in a) if(/^[a-z_]{1,9}$/.test(k)){ const v=a[k]|0; if(v>0) b[k]=Math.min(5,v); } }; L(o.sh.o,q.o); L(o.sh.s,q.s); for(const k of['w','c','g']) if(typeof o.sh[k]==='string'&&q.o[o.sh[k]]) q[k]=o.sh[k]; PL.sh=q; } } }
try{ plRead(JSON.parse(localStorage.mfx2||'null')); }catch(e){}
// تبديل الحساب: نرجع للبداية ثم نقرأ التقدم المحفوظ
function plLoad(o){ Object.assign(PL,JSON.parse(PL0)); plRead(o); PL.L=Math.max(1,Math.min(LVMAX,PL.L)); }
const chUp=()=>{ if(PL.L<LVMAX&&PL.cf>=CHF(PL.L)&&PL.cw>=CHW(PL.L)){ PL.L++; return true; } return false; };
// حساب قديم بلا تحديات: توزَّع انتصاراته على المستويات بالترتيب
if(!PL.L){ PL.L=1; PL.fn=PL.cf=PL.cw=PL.w; for(let l=1;chUp();l=PL.L){ PL.cf-=CHF(l); PL.cw=Math.min(PL.cf,PL.cw-CHW(l)); } }
PL.L=Math.min(LVMAX,PL.L);
const plSave=()=>{ try{ localStorage.mfx2=JSON.stringify(PL); }catch(e){} if(window.AC0) acDirty(); };
const plv=()=>PL.L, stOpen=i=>!!STAGES[i]&&plv()>=(STAGES[i].lv||1), stOpenL=()=>STAGES.map((_,i)=>i).filter(stOpen);
const arN=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
// نص التحدي وما بقي منه
const fzTx=n=>n===1?'نزال واحد':n===2?'نزالين':n>10?arN(n)+' نزالًا':arN(n)+' نزالات', wzTx=n=>n===1?'فوز واحد':n===2?'فوزين':n>10?arN(n)+' انتصارًا':arN(n)+' انتصارات';
const chTx=l=>'خض '+fzTx(CHF(l))+' وافز في '+arN(CHW(l))+' منها', chLeft=()=>{ const k=Math.max(0,CHW(PL.L)-PL.cw),r=Math.max(k,CHF(PL.L)-PL.cf); return 'باقي لك '+(k===r?wzTx(k):fzTx(r)+(k?'، منها '+wzTx(k):'')); };
