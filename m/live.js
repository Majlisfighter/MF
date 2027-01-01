// حياة في خلفيات الساحات: المكان نفسه ثابت، وفوقه عناصر تتحرك
import {THREE} from './eng.js';
const D=6.7,CY=1.3,cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const soft=(()=>{let t;return()=>t||(t=(()=>{const c=cv(64,64),g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.6)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})());})();
const puff=(()=>{let t;return()=>t||(t=(()=>{const c=cv(96,96),g=c.getContext('2d');for(let i=0;i<18;i++){const a=i*2.4,r=4+i*1.3,x=48+Math.cos(a)*r,y=48+Math.sin(a)*r,R=12+i%5*3,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(255,255,255,.20)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,96,96);}return new THREE.CanvasTexture(c);})());})();
const add=(c,s,x,y,z,o=1,tx=soft(),bl=THREE.AdditiveBlending)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,color:c,transparent:true,opacity:o,depthWrite:false,blending:bl,toneMapped:false}));m.scale.setScalar(s);m.position.set(x,y,z);return m;};
// نقطة من صورة الساحة (نسبة من العرض والارتفاع) على الجدار الخلفي
const B={majlis:-3.6,hall:-6.1,street:-4.95,pitch:-11.3};
export class Live{
 constructor(id){this.id=id;this.zb=(B[id]||-4.3)+.03;this.g=new THREE.Group();this.u=[];(this[id]||(()=>{})).call(this);}
 P(u,v){const k=(D-this.zb)/D;return [(u*9.5-4.75)*k,CY+(4.35-v*4.95-CY)*k,this.zb,k];}
 mote(c,w,h,z,s=.028){const p=add(c,s,0,0,z,.4),a=Math.random()*99,b=Math.random()*99;this.g.add(p);this.u.push(t=>{p.position.set(Math.sin(t*.07+a)*w,.3+(Math.sin(t*.11+b)*.5+.5)*h,z+Math.sin(t*.13+a)*1.2);p.material.opacity=(.18+.18*Math.sin(t*1.1+b))*this.dim;});}
 motes(n,c,z=-1.6){for(let i=0;i<n;i++)this.mote(c,5.4,3,z);}
 steam(u,v,s=.4,n=3){const [x,y,z,k]=this.P(u,v);s*=k;for(let i=0;i<n;i++){const p=add('#fff6ea',.1,x,y,z,0,puff(),THREE.NormalBlending);this.g.add(p);this.u.push(t=>{const q=((t*.3+i/n)%1);p.position.set(x+Math.sin(t*1.3+i*2)*.1*q*s,y+q*.75*s,z);p.scale.setScalar((.12+q*.45)*s);p.material.opacity=.42*Math.sin(q*Math.PI)*this.dim;p.material.rotation=t*.3+i;});}}
 // طيور بعيدة في السماء
 birds(v0,v1,c='#33415a',n=5){const S=new THREE.Shape();S.moveTo(0,0);S.quadraticCurveTo(.10,.07,.22,.03);S.quadraticCurveTo(.10,.02,0,-.035);S.quadraticCurveTo(-.10,.02,-.22,.03);S.quadraticCurveTo(-.10,.07,0,0);const g=new THREE.ShapeGeometry(S,6),m=new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,transparent:true,opacity:.8});for(let i=0;i<n;i++){const b=new THREE.Mesh(g,m),f=i*1.7,v=v0+(v1-v0)*((i*.37)%1),sp=.018+(i%3)*.002,sz=.30+(i%3)*.06;this.g.add(b);this.u.push(t=>{const q=((t*sp+i*.045+(i>2?.5:0))%1.2)-.1,[x,y,z,k]=this.P(q,v+Math.sin(t*.5+f)*.008);b.position.set(x,y,z);b.scale.set(k*sz,k*sz*(.2+1.1*Math.sin(t*(7.5+i%2)+f)),1);});}}
 majlis(){this.motes(14,'#ffe2b0',-1.2);}
 hall(){this.motes(14,'#ffd79a',-2.4);this.steam(.113,.60,.34);this.steam(.875,.60,.34);}
 street(){this.motes(8,'#ffd79a');this.steam(.447,.585,.22);this.steam(.628,.60,.26);}
 pitch(){this.motes(16,'#eaf4ff',-2.4);}
 tent(){this.motes(18,'#ffd79a',-2.2);this.steam(.187,.625,.26);this.steam(.826,.625,.26);}
 fj(){this.birds(.17,.33,'#2c3a48');}
 qalat(){this.birds(.14,.26,'#2c3a48');this.motes(8,'#f0dcb0');}
 muharraq(){this.motes(16,'#ffd79a',-2.2);this.steam(.195,.60,.24);}
 avenues(){this.birds(.14,.27);}
 bab(){this.birds(.07,.17,'#2c3a48');this.motes(6,'#ffe2b0');}
 ritz(){this.birds(.13,.27);}
 riffa(){this.birds(.14,.27,'#1c1a33');this.motes(10,'#ffcf90');}
 update(t,dim){this.dim=dim;for(const f of this.u)f(t);}
}
