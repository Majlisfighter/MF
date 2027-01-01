// العرض: الساحة والأدوات ثلاثية الأبعاد بأسلوب مرسوم، والمقاتلون لقطات مرسومة (سبرايت)
import {THREE,U} from './eng.js'; import {Props} from './props.js'; import {Live} from './live.js?v=33559c9f';
export const WU=.00465; // متر لكل وحدة لعبة
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const D=6.7,HW=4.75,ZLO=-.60,ZHI=4.35,CY=1.3,TF=Math.tan(14*Math.PI/180);
export const LIGHT={majlis:{b:-3.6,s:6},hall:{b:-6.1,s:8.6},street:{b:-4.95,s:0},pitch:{b:-11.3,s:0},...Object.fromEntries(['riffa','bab','tent','avenues','muharraq','ritz','qalat','fj'].map(k=>[k,{b:-4.3,s:0}]))};
// خط الأفق بين السماء والبحر (من أسفل الصورة)
const HZ={fj:.49,qalat:.494,avenues:.495,ritz:.494,muharraq:.3,bab:.3,riffa:.1};
// حركة خلفيات الساحات: متوقفة بطلب صاحب اللعبة (true يرجعها)
const MOVE=false;
const BN={head:0,'hand.L':1,'hand.R':2,'toe.L':3,'toe.R':4,'f31.L':1,'f31.R':2};
const sprMat=t=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,uniforms:{t:{value:t},r:{value:new THREE.Vector4(0,0,1,1)},fl:{value:0},al:{value:1},gc:{value:new THREE.Color('#fff')},gk:{value:0},dk:{value:1}},vertexShader:'varying vec2 u;uniform vec4 r;void main(){u=vec2(r.x+uv.x*r.z,1.-(r.y+(1.-uv.y)*r.w));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float fl,al,gk,dk;uniform vec3 gc;void main(){vec4 c=texture2D(t,u);if(c.a<.01)discard;vec3 k=mix(c.rgb*dk,vec3(.90,.95,1.),fl);k=mix(k,gc*(.55+.6*dot(c.rgb,vec3(.33))),gk);gl_FragColor=vec4(k,c.a*al);}'});
export class R3D{
 constructor(canvas,o={}){this.cv=canvas;const r=this.r=new THREE.WebGLRenderer({canvas,antialias:!matchMedia('(pointer:coarse)').matches,alpha:!!o.alpha,powerPreference:'high-performance',preserveDrawingBuffer:!!o.keep});r.toneMapping=THREE.NoToneMapping;r.setClearColor(0,o.alpha?0:1);
  const s=this.s=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(28,1.6,.1,80);
  const bl=document.createElement('canvas');bl.width=128;bl.height=64;const g=bl.getContext('2d');g.fillStyle='rgba(10,6,14,.55)';g.beginPath();g.ellipse(64,32,60,28,0,0,7);g.fill();this.blob=new THREE.CanvasTexture(bl);
  this.geo=new THREE.PlaneGeometry(1,1);this.geo.translate(.5,.5,0);this.stage=new THREE.Group();s.add(this.stage);this.ch={};this.tx={};this.ps=new THREE.Scene();r.autoClear=false;this.props=new Props(this.ps,this);this.tl=new THREE.TextureLoader();this.stages={};this.dim={value:1};this.tint={value:new THREE.Color(1,1,1)};this.sT={value:0};this.sE={value:0};this.base=o.base||'';this.gh=[];}
 size(w,h,q){this.r.setPixelRatio(1);this.r.setSize(Math.round(w*q),Math.round(h*q),false);this.asp=w/h;}
 // ورقة اللقطات مشتركة حتى لو اختار اللاعبان الشخصية نفسها
 sheet(id){return this.tx[id]||(this.tx[id]=getSheet(this.base,id).then(S=>{const t=S.img.map(g=>{const t=new THREE.Texture(g);t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;this.r.initTexture(t);return t;});return {S,t};}).catch(e=>{delete this.tx[id];throw e;}));}
 async load(id,slot){const k=id+slot;if(this.ch[k]){this.ch[k].used=performance.now();return this.ch[k].p;}const e=this.ch[k]={id,slot,used:performance.now()};e.p=this.sheet(id).then(({S,t})=>{const root=new THREE.Group(),m=new THREE.Mesh(this.geo,sprMat(t[0]));m.renderOrder=8+slot;root.add(m);root.visible=false;const b=new THREE.Mesh(new THREE.PlaneGeometry(1.02,.26),new THREE.MeshBasicMaterial({map:this.blob,transparent:true,depthWrite:false,depthTest:false,opacity:.8}));b.renderOrder=4;b.visible=false;b.rotation.x=-.9;this.s.add(root,b);return e.c={id,S,F:S.meta.f,root,m,blob:b,t};}).catch(x=>{delete this.ch[k];throw x;});this.trim(k);return e.p;}
 trim(keep){const L=Object.entries(this.ch).filter(([k,e])=>k!==keep&&e.c&&!e.c.root.visible&&!(e.pin>performance.now())).sort((a,b)=>a[1].used-b[1].used);while(L.length>1){const [k,e]=L.shift();this.s.remove(e.c.root,e.c.blob);e.c.m.material.dispose();delete this.ch[k];if(!Object.values(this.ch).some(q=>q.id===e.id)){e.c.t.forEach(t=>t.dispose());delete this.tx[e.id];}}}
 get(id,slot){const e=this.ch[id+slot];if(e&&e.c){e.used=performance.now();return e.c;}return null;}
 hideAll(){for(const e of Object.values(this.ch))if(e.c){e.c.root.visible=false;e.c.blob.visible=false;}for(const g of this.gh)g.m.visible=false;}
 async setStage(id){this.stId=id;const L=LIGHT[id];if(!this.stages[id]){const t=await this.tl.loadAsync(this.base+`st/${id}.jpg`);t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;const q=MOVE?await this.tl.loadAsync(this.base+`st/${id}_m.jpg`).catch(()=>null):null;if(q){q.colorSpace=THREE.NoColorSpace;q.generateMipmaps=false;q.minFilter=q.magFilter=THREE.LinearFilter;}const m=new THREE.ShaderMaterial({uniforms:{t:{value:t},q:{value:q},dim:this.dim,tint:this.tint,T:this.sT,ex:this.sE,mo:{value:q?1:0},hz:{value:HZ[id]??-1}},side:THREE.DoubleSide,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`uniform sampler2D t,q;uniform float dim,T,hz,ex,mo;uniform vec3 tint;varying vec3 w;
// الصورة نفسها، والقناع يحدد ما يتحرك فيها: نخيل، جمهور، غيوم، بحر، أعلام، أنوار
void main(){float k=${D.toFixed(2)}/max(.2,${D.toFixed(2)}-w.z);vec2 p=vec2(w.x*k,${CY}+(w.y-${CY})*k);vec2 u=vec2((p.x+${HW})/${(2*HW).toFixed(2)},(p.y-(${ZLO}))/${(ZHI-ZLO).toFixed(3)});u=clamp(u,.002,.998);
if(mo<.5){gl_FragColor=vec4(texture2D(t,u).rgb*dim*tint,1.);return;}
vec3 a=texture2D(q,vec2(u.x,.502+u.y*.496)).rgb,b=texture2D(q,vec2(u.x,.002+u.y*.496)).rgb;a*=step(.025,a);b*=step(.025,b);vec2 o=vec2(0.);float l=1.;
float wd=.65+.35*sin(T*.37+u.x*2.);
o.x+=a.r*wd*(.0062*sin(T*1.25+u.x*9.)+.0024*sin(T*3.1+u.y*34.+u.x*40.));o.y+=a.r*.0034*sin(T*1.9+u.x*60.);
float ph=u.x*30.+sin(u.x*19.)*1.5;
float hp=.5+.5*sin(T*5.2+ph);o.y-=a.g*(.0068+.0085*ex)*hp*hp;o.x+=a.g*(.0026+.0012*ex)*sin(T*1.7+ph*.6);
o.x+=b.g*.0022*sin(T*5.2-u.x*190.+u.y*40.);o.y+=b.g*.0058*sin(T*5.6-u.x*230.);
o.y+=b.b*.0042*sin(T*1.35+u.x*48.);o.x+=b.b*.0032*sin(T*1.05+u.y*22.+u.x*9.);
vec3 c;
if(a.b>.01){if(u.y>hz){float f=fract(T*.022),g=fract(T*.022+.5);vec2 d=vec2(.030,.0022)*a.b;c=mix(texture2D(t,u+o-d*(g-.5)).rgb,texture2D(t,u+o-d*(f-.5)).rgb,1.-abs(2.*f-1.));l+=a.b*.030*sin(T*.55+u.x*5.);}
else{float z=(hz-u.y)*9.+.35;o+=a.b*vec2(.0030*sin(u.y*340./z+T*2.1)+.0018*sin(u.x*70.+T*1.3),.0034*sin(u.x*44.+u.y*130./z-T*1.9))*z;c=texture2D(t,u+o).rgb;float s=sin(u.x*210./z+T*1.1)*sin(u.y*640./z-T*2.3+sin(u.x*38.)*2.);c+=a.b*smoothstep(.72,1.,s)*.20;}}
else c=texture2D(t,clamp(u+o,.002,.998)).rgb;
float tw=sin(T*2.1+u.x*83.+u.y*57.)*.6+sin(T*5.3+u.x*131.)*.25+sin(T*13.+u.x*31.+u.y*19.)*.15;l+=b.r*(.17*tw+.03);
c=c*l+c*b.r*max(0.,tw)*vec3(.20,.15,.06);
gl_FragColor=vec4(c*dim*tint,1.);}`});
   const g=new THREE.Group(),P=(w,h,x,y,z,rx,ry)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);g.add(o);};const b=L.b,sw=L.s;P(40,12-b,0,0,(12+b)/2,-Math.PI/2,0);P(sw?sw*2:60,24,0,12,b,0,0);if(sw){for(const s of[-1,1])P(6-b,24,s*sw,12,(6+b)/2,0,Math.PI/2);const top={majlis:4.4,hall:6.4}[id];P(40,6-b,0,top,(6+b)/2,-Math.PI/2,0);}this.stages[id]=g;const lv=g.live=new Live(MOVE?id:'-');g.add(lv.g);}
  if(this.stId!==id)return;this.stage.clear();this.stage.add(this.stages[id]);this.live=this.stages[id].live;}
 cell(m,ch,n){const f=ch.F[n]||ch.F.idle0,W=ch.S.meta.W,[x,y,w,h,k,ox,oy,,pg]=f,H=ch.S.meta.H[pg||0];m.material.uniforms.t.value=ch.t[pg||0];m.material.uniforms.r.value.set(x/W,y/H,w/W,h/H);m.scale.set(w*k,h*k,1);m.position.set(ox,oy,0);return f;}
 // وضع لقطة المقاتل في العالم
 put(ch,n,o){const g=ch.root,x=o.x||0,y=o.y||0,s=o.s||1;g.visible=o.vis!==false;ch.f=this.cell(ch.m,ch,n);ch.n=n;ch.m.renderOrder=o.fr?8:7;g.position.set(x,y,.0);g.scale.set((o.dir||1)*s*(o.sx||1),s*(o.sy||1),1);g.rotation.set(0,0,o.rz||0);if(o.rz){const h=.62;g.position.x+=Math.sin(o.rz)*h;g.position.y+=h-Math.cos(o.rz)*h;}const u=ch.m.material.uniforms;u.fl.value=o.flash||0;u.dk.value=o.dark??1;u.al.value=o.al??1;ch.blob.visible=g.visible&&!o.noblob;ch.blob.position.set(x,.0,.0);const h=1+Math.max(0,y)*.5;ch.blob.scale.set((/^lie|^flop/.test(n)?1.5:1)*(o.bulk||1)*s/h,s/h,1);ch.blob.material.opacity=.8/h;}
 bone(ch,n,out=V()){const p=(ch.f||ch.F.idle0)[7][BN[n]??0],g=ch.root;return out.set(p[0]*g.scale.x,p[1]*g.scale.y,.1).add(g.position);}
 // ظلال متتابعة للحركة السريعة
 ghost(ch,col){let q=this.gh.find(q=>q.l<=0);if(!q){if(this.gh.length>9)return;q={m:new THREE.Mesh(this.geo,sprMat(ch.t[0]))};q.r=new THREE.Group();q.r.add(q.m);q.m.renderOrder=6;this.s.add(q.r);this.gh.push(q);}this.cell(q.m,ch,ch.n);q.r.position.copy(ch.root.position);q.r.scale.copy(ch.root.scale);q.r.rotation.copy(ch.root.rotation);q.m.material.uniforms.gc.value.set(col);q.m.material.uniforms.gk.value=.8;q.l=1;}
 ghosts(){for(const q of this.gh){q.l-=.07;q.m.visible=q.l>0;q.m.material.uniforms.al.value=Math.max(0,q.l*.55);}}
 view(cx,cy,h){this.cam.fov=28;this.cam.aspect=this.asp;this.cam.position.set(cx,cy,h/2/TF);this.cam.rotation.set(0,0,0);this.cam.updateProjectionMatrix();}
 render(){U.time.value+=.016;if(this.live&&this.stage.visible){const l=this.live,n=performance.now()/1000;l.cheer=(l.cheer||0)*.975;l.t0=l.t0??n;this.sT.value=(n-l.t0)%3600;this.sE.value+=(Math.min(1,l.cheer)-this.sE.value)*.12;l.update(n-l.t0,this.dim.value,l.cheer);}this.r.clear();this.r.render(this.s,this.cam);this.r.clearDepth();this.r.render(this.ps,this.cam);}
}
export {THREE};
