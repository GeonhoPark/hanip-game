// 고화질 그래픽: 주변이 비치는 빛, 자연스러운 색, 음식 질감. 게임 규칙에는 닿지 않는다.
// 무늬는 그림 파일 없이 그 자리에서 만들고, 다시 열 때는 만들어 둔 것을 쓴다.
// 느린 휴대폰에서는 createQuality가 한 단계씩 낮춘다. localStorage의 look을 'basic'이나 'rich'로 두면 고정된다.
import * as T from '../vendor/three.module.min.js';
const mix=(a,b,k)=>a+(b-a)*k,st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const rgb=c=>{const k=new T.Color(c).convertLinearToSRGB();return[k.r*255,k.g*255,k.b*255]},blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
// 가로세로로 이어지는 구름무늬 0~1
function noise(seed,nx,ny=nx){let a=seed;const R=()=>{a=a*16807%2147483647;return a/2147483647},G=[];const at=(o,w,h,x,y)=>{const g=G[o]??=Float32Array.from({length:w*h},R),i=Math.floor(x),j=Math.floor(y),u=st(0,1,x-i),v=st(0,1,y-j),q=(m,n)=>g[(n%h+h)%h*w+(m%w+w)%w];return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)};
  return(u,v,oct=4)=>{let s=0,k=.5,t=0;for(let o=0;o<oct;o++){const w=nx<<o,h=ny<<o;s+=k*at(o,w,h,u*w,v*h);t+=k;k*=.5}return s/t}}
// 화질 단계: 0 전부, 1 조금 낮춤, 2 많이 낮춤, 3 다음부터 기본 그래픽. 낮춘 단계는 그날만 기억한다
const day=()=>new Date().toDateString(),TOP=3;
export const wants=(store,top=TOP)=>{const k=store.get('look');if(k)return k!='basic';const[q,d]=(store.get('look-q')||'').split('|');return!(+q>=top&&d==day())};
// top은 단계 수. slow는 느리다고 볼 장면 간격(ms). 24면 초당 42장
export function createQuality(store,apply,top=TOP,slow=24){const fixed=!!store.get('look'),[s,d]=(store.get('look-q')||'').split('|');let q=!fixed&&d==day()?Math.min(+s||0,top-1):0,n=0,sum=0,skip=700,before=0,late=false,done=fixed;
  const set=(v,keep)=>{q=v;if(q<top)apply(q);if(keep)store.set('look-q',q+'|'+day());n=sum=0;skip=500};if(q)apply(q);
  // ms는 앞 장면과의 간격. 한 번 길게 멈춘 것은 다른 앱에 다녀온 것으로 보고 넘기고, 이어지면 정말 느린 것이다.
  // 초당 42장보다 느리면 낮추고, 낮춰도 그대로면(절전 모드의 30장 제한 등) 되돌리고 멈춘다
  return{get level(){return q},frame(ms){if(done||!(ms>0))return;const gap=ms>500&&!late;late=ms>500;if(gap)return;if(skip>0){skip-=ms;return}sum+=ms;n++;if(n<75&&(sum<2000||n<3))return;const a=sum/n;n=sum=0;
    if(a<=slow&&slow>24){before=0;return}
    if(before&&a<40&&a>before*.92){done=true;before=0;set(q-1,true);return}
    if(a<=slow){before=0;return}
    if(q>=top-1){if(a>Math.max(30,slow))store.set('look-q',top+'|'+day());done=true;return}
    before=a;set(q+1,true)}}}
export{noise,mix,st,rgb,blend};
const made=new Map(),PW=512;let sky=null;
function panorama(){const out=new Uint16Array(PW*PW/2*4),lin=(c,k)=>{const q=new T.Color(c);return[q.r*k,q.g*k,q.b*k]},H=T.DataUtils.toHalfFloat,up=new T.Vector3(0,1,0);
  const wall=lin('#efd3c6',.62),floor=lin('#c98a62',.5),L=[[9,11,'#fff4df',9,-11,8,5],[3,12,'#ffe6cf',5,11,5,7],[14,5,'#ffffff',3,0,14,-3]].map(([w,h,c,k,...p])=>{const P=new T.Vector3(...p),z=P.clone().normalize(),x=up.clone().cross(z).normalize();return{w:w/2,h:h/2,c:lin(c,k),P,D:P.lengthSq(),x,y:z.clone().cross(x)}}),d=new T.Vector3(),q=new T.Vector3();
  for(let j=0,i=0;j<PW/2;j++)for(let k=0;k<PW;k++,i+=4){const a=((k+.5)/PW-.5)*6.28319,b=((j+.5)/(PW/2)-.5)*3.14159;d.set(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b));let c=d.y<-.32?floor:wall;
    for(const l of L){const t=d.dot(l.P);if(t<=0)continue;q.copy(d).multiplyScalar(l.D/t).sub(l.P);if(Math.abs(q.dot(l.x))<l.w&&Math.abs(q.dot(l.y))<l.h){
      // 창살이 있는 창문. 윤기 나는 물건에 창문 모양으로 비친다
      const m=l==L[0]?Math.min(Math.abs(q.dot(l.x)),Math.abs(q.dot(l.y)-1)):9;c=m<.22?wall:l.c;break}}
    out[i]=H(c[0]);out[i+1]=H(c[1]);out[i+2]=H(c[2]);out[i+3]=H(1)}return out}
// f(u,v)는 색 [r,g,b]나 높이(0~1)를 돌려준다. 같은 게임을 다시 열면 만들어 둔 그림을 쓴다
export function painter(id){let count=0;return(w,h,f,rx=1,ry=1,color=true)=>{const key=id+count++;let c=made.get(key);if(!c){c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const p=f((x+.5)/w,1-(y+.5)/h),n=typeof p=='number'?[p*255,p*255,p*255]:p;d.data[i]=n[0];d.data[i+1]=n[1];d.data[i+2]=n[2];d.data[i+3]=n[3]??255}g.putImageData(d,0,0);made.set(key,c)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(color)t.colorSpace=T.SRGBColorSpace;return t}}
export function createLook(R,S,sun,hemi,id){
  R.debug.checkShaderErrors=false;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.14;
  // 비치는 주변: 따뜻한 방과 커다란 창문을 작은 파노라마로 직접 계산한다. 방을 3D로 그려서 찍는 것보다 훨씬 빨리 열린다
  const pan=new T.DataTexture(sky??=panorama(),PW,PW/2,T.RGBAFormat,T.HalfFloatType,T.EquirectangularReflectionMapping,T.RepeatWrapping,T.ClampToEdgeWrapping,T.LinearFilter,T.LinearFilter);pan.needsUpdate=true;
  const pm=new T.PMREMGenerator(R),env=pm.fromEquirectangular(pan);pm.dispose();pan.dispose();S.environment=env.texture;S.environmentIntensity=.36;
  hemi.intensity=.3;sun.intensity=3.5;sun.color.set('#fff0da');sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:9,bottom:-9,far:44});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;sun.shadow.intensity=.82;
  const paint=painter(id);
  const mats=[],keep=m=>(mats.push(m),m),food=(o)=>keep(new T.MeshStandardMaterial({roughness:.75,...o})),gloss=(c,o)=>keep(new T.MeshPhysicalMaterial({color:c,roughness:.3,clearcoat:1,clearcoatRoughness:.08,...o}));
  // 물건이 바닥에 닿는 곳의 은은한 그늘
  const soft=paint(128,128,(u,v)=>{const d=Math.hypot(u-.5,v-.5)*2;return[70,25,20,255*Math.pow(1-st(.25,1,d),1.4)]}),shade=(x,y,z,r,o=.5,p=S)=>{const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:soft,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=1;p.add(m);return m};
  const level=q=>{api.q=q;const s=[2048,1024,512][q];if(sun.shadow.mapSize.x!=s){sun.shadow.mapSize.set(s,s);sun.shadow.map?.dispose();sun.shadow.map=null}
    if(q>1)for(const m of mats){m.clearcoat=0;m.bumpMap=null;m.needsUpdate=true}};
  // 높은 탑처럼 넓은 장면에서는 그림자가 닿는 범위를 넓힌다. k배
  const reach=k=>{k=Math.round(k*4)/4;if(k==api.k)return;api.k=k;Object.assign(sun.shadow.camera,{left:-8*k,right:8*k,top:9*k,bottom:-9*k,far:44*k});sun.shadow.camera.updateProjectionMatrix()};
  const api={k:1,q:0,reach,level,paint,food,gloss,shade,noise,mix,st,rgb,blend,dispose(){env.dispose();soft.dispose()}};
  return api;
}
