// 고화질 그래픽: 주변이 비치는 빛, 자연스러운 색, 음식 질감. 게임 규칙에는 닿지 않는다.
// 무늬는 그림 파일 없이 그 자리에서 만든다. 끄려면 localStorage의 look을 'basic'으로 둔다.
import * as T from '../vendor/three.module.min.js';
const mix=(a,b,k)=>a+(b-a)*k,st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const rgb=c=>{const k=new T.Color(c).convertLinearToSRGB();return[k.r*255,k.g*255,k.b*255]},blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
// 가로세로로 이어지는 구름무늬 0~1
function noise(seed,nx,ny=nx){let a=seed;const R=()=>{a=a*16807%2147483647;return a/2147483647},G=[];const at=(o,w,h,x,y)=>{const g=G[o]??=Float32Array.from({length:w*h},R),i=Math.floor(x),j=Math.floor(y),u=st(0,1,x-i),v=st(0,1,y-j),q=(m,n)=>g[(n%h+h)%h*w+(m%w+w)%w];return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)};
  return(u,v,oct=4)=>{let s=0,k=.5,t=0;for(let o=0;o<oct;o++){const w=nx<<o,h=ny<<o;s+=k*at(o,w,h,u*w,v*h);t+=k;k*=.5}return s/t}}
export function createLook(R,S,sun,hemi){
  R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.14;
  // 비치는 주변: 따뜻한 방과 커다란 창문
  const room=new T.Scene(),lit=(c,k)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:2}),panel=(w,h,c,k,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),lit(c,k));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)};
  room.add(new T.Mesh(new T.SphereGeometry(20,24,16),lit('#efd3c6',.62)));panel(9,11,'#fff4df',9,-11,8,5);panel(3,12,'#ffe6cf',5,11,5,7);panel(14,5,'#fff',3,0,14,-3);const fl=new T.Mesh(new T.CircleGeometry(18,24),lit('#c98a62',.5));fl.rotation.x=-Math.PI/2;fl.position.y=-6;room.add(fl);
  const pm=new T.PMREMGenerator(R),env=pm.fromScene(room,.03);pm.dispose();room.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});S.environment=env.texture;S.environmentIntensity=.36;
  hemi.intensity=.3;sun.intensity=3.5;sun.color.set('#fff0da');sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:9,bottom:-9,far:44});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;sun.shadow.intensity=.82;
  // f(u,v)는 색 [r,g,b]나 높이(0~1)를 돌려준다
  const paint=(w,h,f,rx=1,ry=1,color=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const p=f((x+.5)/w,1-(y+.5)/h),n=typeof p=='number'?[p*255,p*255,p*255]:p;d.data[i]=n[0];d.data[i+1]=n[1];d.data[i+2]=n[2];d.data[i+3]=n[3]??255}g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(color)t.colorSpace=T.SRGBColorSpace;return t};
  const food=(o)=>new T.MeshStandardMaterial({roughness:.75,...o}),gloss=(c,o)=>new T.MeshPhysicalMaterial({color:c,roughness:.3,clearcoat:1,clearcoatRoughness:.08,...o});
  // 물건이 바닥에 닿는 곳의 은은한 그늘
  const soft=paint(128,128,(u,v)=>{const d=Math.hypot(u-.5,v-.5)*2;return[70,25,20,255*Math.pow(1-st(.25,1,d),1.4)]}),shade=(x,y,z,r,o=.5,p=S)=>{const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:soft,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=1;p.add(m);return m};
  return{paint,food,gloss,shade,noise,mix,st,rgb,blend,dispose(){env.dispose();soft.dispose()}};
}
