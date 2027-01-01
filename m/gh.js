// نسفة الغترة مرسومة باليد: فتحة العقال، المرزام، والطيات، حسب صورة كل شخص
import {THREE} from './eng3d.js';
const v=new THREE.Vector3(),INK='#24130f';
// tl ميل، hw/hh نصف العرض والارتفاع، nb ضيق الأسفل، L/R لفة الطرفين
const GS={khashm:{c:'#f8f4ee',s:'#d8cdc4',tl:-.10,hh:.027,nb:.25},lawyer:{tl:.22,hh:.026,nb:.2},sambas:{c:'#f8f4ee',s:'#d8cdc4',tl:-.06,hh:.028,nb:.3},zalfan:{c:'#f8f4ee',s:'#d8cdc4',ring:1},aiban:{c:'#f8f4ee',s:'#d8cdc4',tl:-.04,hh:.029,nb:.62},stayer:{c:'#f8f4ee',s:'#d8cdc4',tl:-.05,hh:.030,nb:.12},jason:{c:'#6d5d44',s:'#4c4030',tl:0,hh:.027,nb:.1},taweel:{tl:.08,hh:.026,nb:.15}};
const NA=120,DY=.004;
export function ghData(ch){const w=ch.by.head.userData.w,lm=ch.face.lm,cz=(lm[234][2]+lm[454][2])/2-.01,y0=lm[152][1]-.04,NY=90,T=()=>new Float32Array(NA*NY),A=T(),B=T();const put=(m,R)=>{const P=m.geometry.attributes.position,I=m.geometry.index;const q=[];const add=(x,y,z)=>{const a=Math.atan2(x,z-cz),i=Math.round((a/6.2832+.5)*NA)%NA,j=Math.round((y-y0)/DY);if(j<0||j>=NY)return;const r=Math.hypot(x,z-cz),k=j*NA+i;if(r>R[k])R[k]=r;};for(let t=0;t<I.count;t+=3){const p=[0,1,2].map(e=>{const i=I.getX(t+e);return[P.getX(i),P.getY(i),P.getZ(i)];});for(let a=0;a<=5;a++)for(let b=0;b<=5-a;b++){const u=a/5,w_=b/5,c=1-u-w_;add(...[0,1,2].map(j=>p[0][j]*u+p[1][j]*w_+p[2][j]*c));}}};
 ch.meshes.ghutra.forEach(m=>put(m,A));ch.meshes.agal.forEach(m=>put(m,B));
 // ارتفاع العقال حسب الزاوية وحدود ظهوره
 const ay=[],vis=[];for(let i=0;i<NA;i++){let lo=1e9,hi=-1e9,n=0,t=0;for(let j=0;j<NY;j++){const k=j*NA+i;if(B[k]>0){lo=Math.min(lo,j);hi=Math.max(hi,j);t++;if(B[k]>A[k]+.0005)n++;}}ay[i]=y0+(lo+hi)/2*DY;vis[i]=t&&n/t>.45;}
 // سطح أملس حتى تبقى الخطوط نظيفة
 const Sf=new Float32Array(NA*NY);for(let k=0;k<NA*NY;k++)Sf[k]=Math.max(A[k],B[k]);for(let p=0;p<14;p++){const O=Sf.slice();for(let j=0;j<NY;j++)for(let i=0;i<NA;i++){let t=0,n=0;for(let d=-1;d<2;d++)for(let e=-1;e<2;e++){const q=j+d;if(q<0||q>=NY)continue;const r=O[q*NA+(i+e+NA)%NA];if(r>0){t+=r;n++;}}if(n)Sf[j*NA+i]=t/n;}}
 const mid=NA/2;let a=mid,b=mid;while(a>8&&vis[a-1])a--;while(b<NA-8&&vis[b+1])b++;const th=i=>(i/NA-.5)*6.2832;
 const at=(a,y)=>{const f=((a/6.2832+.5)*NA+NA)%NA,i=f|0,u=f-i,j=Math.max(0,Math.min(NY-1,Math.round((y-y0)/DY)));let best=0;const g=q=>{let r=0;for(let d=0;d<4&&!r;d++)for(const e of[j-d,j+d])if(e>=0&&e<NY)r=Math.max(r,Sf[e*NA+q%NA]);return r;};return g(i)*(1-u)+g(i+1)*u||.1;};
 return ch.gh={at,cz,a0:th(a),a1:th(b),ay:x=>{const f=(x/6.2832+.5)*NA,i=Math.floor(f);let t=0,n=0;for(let d=-3;d<=4;d++){const q=ay[i+d];if(q>0&&q<9){const w=1/(1+Math.abs(i+d-f));t+=q*w;n+=w;}}return n?t/n:0;},rim:lm[10][1],lm};}
function cr(P,n=6){const o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c;for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-e[j])*t2+(3*b[j]-a[j]-3*c[j]+e[j])*t3)));}}o.push(P[P.length-1]);return o;}
export function drawGh(g,N,ch,cam){const G=ch.gh||ghData(ch),S=GS[ch.id],hb=ch.by.head,M=hb.matrixWorld,o=hb.userData.w;g.clearRect(0,0,N,N);if(!S)return;const cp=new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld),n3=new THREE.Vector3();
 const pr=(a,y)=>{const r=G.at(a,y)+.001;v.set(Math.sin(a)*r,y,G.cz+Math.cos(a)*r).sub(o).applyMatrix4(M);n3.set(Math.sin(a),0,Math.cos(a)).transformDirection(M);const f=n3.dot(cp.clone().sub(v).normalize());v.project(cam);return[(v.x*.5+.5)*N,(.5-v.y*.5)*N,f];};
 const u0=pr(0,G.rim),u1=pr(0,G.rim+.01),PX=Math.hypot(u0[0]-u1[0],u0[1]-u1[1])*100;
 const line=(P,w,c=INK,t0=.3)=>{const Q=cr(P).map(q=>pr(...q));const L=[],R=[];for(let i=0;i<Q.length;i++){if(Q[i][2]<.30)continue;const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,t=i/(Q.length-1),k=w*PX/2*(t0+(1-t0)*Math.sin(Math.PI*Math.min(1,.12+.88*t)));L.push([Q[i][0]-dy/l*k,Q[i][1]+dx/l*k]);R.push([Q[i][0]+dy/l*k,Q[i][1]-dx/l*k]);}if(L.length<3)return;fill(L.concat(R.reverse()),c);};
 const fill=(P,c)=>{g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=c;g.fill();};
 const poly=(P,c)=>{const Q=P.map(q=>pr(...q));if(Q.every(q=>q[2]>-.15))fill(Q,c);};
 const rim=G.rim,ya=a=>G.ay(Math.max(G.a0,Math.min(G.a1,a)))||G.ay(0);
 // المرزام: كسرة وسط الجبين
 if(S.c){line([[-.20,rim+.016],[-.09,rim+.010],[-.012,rim-.002]],.0018,S.s);line([[.20,rim+.016],[.10,rim+.010],[.016,rim-.001]],.0018,S.s);}
 if(!S.ring&&S.c&&ch.id!=='jason'){const m=(G.a0+G.a1)/2,hw=(G.a1-G.a0)/2+.02,E=t=>{const c=Math.cos(t),q=Math.sin(t),k=Math.sign(c)*Math.pow(Math.abs(c),.80);return[m+k*hw*(1-(q<0?S.nb*q*q*.45:0)),ya(m+k*hw*.9)+q*S.hh*.80+k*S.tl*.05];};const el=[];for(let i=0;i<64;i++)el.push(E(i/64*6.2832));
  const yy=ya(m),bx=[];for(let i=0;i<64;i++){const t=i/64*6.2832,c=Math.cos(t),q=Math.sin(t),k=1/Math.max(Math.abs(c),Math.abs(q));bx.push([m+c*k*(hw+.20),ya(m+Math.max(-1,Math.min(1,c*k))*hw*.9)+q*k*.044]);}
  for(let i=0;i<64;i++){const k=(i+1)%64,k2=(i+2)%64,z=q=>[m+(q[0]-m)*.9,ya(m)+(q[1]-ya(m))*.8];poly([z(el[i]),bx[i],bx[k],bx[k2],z(el[k2])],S.c);}poly(el.map(q=>[q[0]-.02,q[1]+.0035]),S.s);poly(el,'#1b1820');line(el.concat([el[0]]),.0026,INK,1);
  line([.10,.3,.5,.7,.90].map(t=>{const a=m-hw+2*hw*t;return[a,ya(a)+(2*t-1)*S.tl*.05+.001];}),.0016,'#4a4654');
  for(const s of[-1,1]){const e=E(s>0?0:Math.PI);line([[e[0]+s*.10,e[1]+.010],[e[0]+s*.26,e[1]+.006],[e[0]+s*.44,e[1]-.020]],.0020,INK,.1);line([[e[0]+s*.06,e[1]-.020],[e[0]+s*.24,e[1]-.030],[e[0]+s*.38,e[1]-.060]],.0020,INK,.1);}}
 if(S.ring)for(const s of[-1,1]){line([[s*.45,rim+.022],[s*.70,rim+.010],[s*.95,rim-.030]],.0026,INK,.12);line([[s*.80,rim+.026],[s*1.05,rim+.004],[s*1.20,rim-.050]],.0024,INK,.12);}
}
