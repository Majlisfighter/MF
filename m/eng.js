// أدوات مشتركة للرسم
import * as THREE from 'three';
export {THREE};
export const WU=.00465;
export const U={time:{value:0}};
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c;};
export function tex(c,srgb,rep){const t=c.isTexture?c:new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.repeat.set(...rep);return t;}
export function normalFrom(h,w,hh,k){const o=new Uint8ClampedArray(w*hh*4);for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const g=(a,b)=>h[((b+hh)%hh)*w+(a+w)%w],dx=(g(x-1,y)-g(x+1,y))*k,dy=(g(x,y-1)-g(x,y+1))*k,l=1/Math.hypot(dx,dy,1),i=(y*w+x)*4;o[i]=(dx*l*.5+.5)*255;o[i+1]=(-dy*l*.5+.5)*255;o[i+2]=(l*.5+.5)*255;o[i+3]=255;}return cvs(w,hh,c=>c.putImageData(new ImageData(o,w,hh),0,0));}
// تلوين كرتوني للأدوات مع حد حبر
const LD='vec3(-.40,.62,.67)';
const hull=new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*.017*min(1.6,-p.z*.16);gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.07,.045,.06,1.);}'});
export function toonProp(root){const L=[];root.traverse(o=>{if(o.isMesh&&o.material&&!o.material.isShaderMaterial&&!o.material.isMeshBasicMaterial&&!o.userData.tn)L.push(o);});for(const o of L){o.userData.tn=1;const m=o.material;if(!m.userData.tn){m.userData.tn=1;m.envMapIntensity=0;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 N=normalize(normal),dc=pow(diffuseColor.rgb,vec3(.82))*1.1+emissive*.25;float nl=dot(N,normalize(${LD}));vec3 sh=mix(vec3(.45,.40,.55),vec3(.66,.66,.84),smoothstep(.1,.6,dot(dc,vec3(.33))));vec3 c=dc*mix(sh,vec3(1.),smoothstep(.02,.14,nl));c*=mix(vec3(.78),vec3(1.),smoothstep(-.5,-.36,nl));vec3 H=normalize(normalize(${LD})+normalize(vViewPosition));float sp=pow(saturate(dot(N,H)),mix(120.,14.,roughnessFactor));c=mix(c,vec3(1.,.98,.92),smoothstep(.45,.6,sp)*${m.metalness>.4||m.clearcoat>.5?'.85':'.25'});${m.metalness>.4?'float bd=sin(N.y*7.+N.x*3.);c=mix(c,c*1.35+vec3(.06),smoothstep(.55,.75,bd)*.7);c*=mix(1.,.72,smoothstep(.5,.8,-bd));':''}outgoingLight=c;}\n#include <opaque_fragment>`);};m.customProgramCacheKey=()=>'tp'+(m.metalness>.4)+(m.clearcoat>.5);m.needsUpdate=true;}
  if(!o.isInstancedMesh&&!m.transparent){const h=new THREE.Mesh(o.geometry,hull);h.userData.tn=1;h.renderOrder=(o.renderOrder||0);o.add(h);}}return root;}
