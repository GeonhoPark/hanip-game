// 홈 화면의 3D 거리. 게임마다 건물이 하나씩 서 있고, 그 앞의 무대에 큰 캐릭터가 선다. 옆으로 밀면 다음 게임으로 걸어간다.
// 화면에 보이지 않으면 그리지 않고, 가만히 있을 때는 초당 30장만 그려서 배터리를 아낀다
import {createPace} from './pace.js';
import * as T from '../vendor/three.module.min.js';
import {createLook,createQuality,wants} from './look.js';
import {model,character} from './chars.js';
import {some} from './farm/models.js';
import {createSkin} from './farm/skin.js';
import {parts} from './houses.js';
import {createStreet,hue} from './street.js';
import {dressed} from './skins.js';
import {myKart} from '../games/kart/garage.js';
const GAP=8.5,TREES=['cherry','tree','maple','orange'],FLOWERS=['tulip','rose','lavender','flower'];
// 하늘 시각마다 [안개, 해 색, 해 세기, 하늘빛, 주변빛]
const SKY={day:['#d3eefa','#ffeccd',3.5,.55,.24],dawn:['#ffd9cc','#ffbf9c',3,.55,.22],eve:['#ffc391','#ff9f5c',3.2,.5,.2],night:['#3c4c8e','#9db4ff',1.35,.6,.16]};
// still: 움직임을 줄였는지 알려주는 함수. foot: 무대를 둘 곳 [가로 자리(0~1), 무대 앞 끝의 높이(px)]. moved: 손으로 넘겼을 때 부른다
export function createLobby(cv,{store,still,foot,moved}){
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setClearColor(0,0);R.shadowMap.type=T.PCFSoftShadowMap;
  const rich=wants(store),S=new T.Scene(),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight('#fff6e8','#cfe6b0',1);sun.castShadow=true;S.add(sun,sun.target,hemi);const L=createLook(R,S,sun,hemi,'lobby');L.reach(1.25);S.fog=new T.Fog('#d3eefa',38,80);
  let low=!rich,sharp=rich?2:1.25,fit=null;R.shadowMap.enabled=rich;
  // 느리면 한 단계씩 낮춘다. 게임의 화질 기억(look-q)과는 따로 둔다
  const Q=rich?createQuality({get:k=>store.get(k=='look-q'?'look-q-home':k),set:(k,v)=>store.set(k+'-home',v)},q=>{sharp=[2,1.5,1.2][q];L.level(q);low=q>1;fit?.()},3,46):null;
  const H=parts(false),{m,sp}=H,SK=createSkin(false),vm=SK.grain(new T.MeshStandardMaterial({vertexColors:true,roughness:.65})),G=some(['cherry','tree','maple','orange','tulip','rose','lavender','flower','bush','lamp','bulb','pine']),W=some(['pine'],true);
  const ST=createStreet(S,{H,m,GAP,still}),discs=[];const put=(g,x,z,s=1,r=0,mt=vm)=>{const o=new T.Mesh(g,mt);o.position.set(x,0,z);o.scale.setScalar(s);o.rotation.y=r;o.castShadow=o.receiveShadow=true;S.add(o);return o};
  const shine=g=>g.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.receiveShadow=true}});
  // 큰 캐릭터에는 그림자를 그리지 않는다(발밑의 은은한 그늘만). 밤의 푸른빛에 회색으로 보이지 않게 제 색으로 조금 밝힌다
  let dark=false;const WARM=new T.Color(.55,.42,.26),glowed=k=>{k.emissive.copy(k.userData.own);if(dark)k.emissive.add(WARM.clone().multiply(k.color))},each=(o,f)=>o.traverse(q=>{if(q.isMesh)f(q)}),
    bright=o=>each(o,q=>{q.castShadow=q.receiveShadow=false;for(const k of[q.material].flat())if(k.isMeshStandardMaterial){k.userData.own??=k.emissive.clone();glowed(k)}});
  // ---- 거리
  const bulb=new T.MeshBasicMaterial({color:'#fff3c4'}),lamp=new T.PointLight('#ffb878',0,11,1.5);S.add(lamp);let built=0;
  function street(n){if(built==n)return;built=n;const mid=(n-1)*GAP/2,wide=n*GAP+60,flat=(w,h,x,z,y,mt)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h).rotateX(-Math.PI/2),mt);o.position.set(x,y,z);o.receiveShadow=true;S.add(o)},no=L.noise(5,6),n2=L.noise(23,40);
    flat(wide,72,mid,-14,0,m('#fff',{map:L.paint(384,384,(u,v)=>{const a=no(u,v,4),b=n2(u,v,2),k=.9+b*.2;return L.blend(L.blend([112,170,70],[150,196,92],L.st(.3,.7,a)),[96,152,62],L.st(.62,.8,n2(u+.4,v+.2,3))*.45).map(x=>x*k)},wide/9,8),roughness:.95}));flat(wide,5.8,mid,3.7,.012,m('#d9b876',{roughness:.95}));// 동글동글한 돌을 깐 길
    const cell=(u,v)=>{const y=v*6,r=Math.floor(y),x=u*6+(r%2)*.5,c=Math.floor(x)%6,a=x%1-.5,b=y%1-.5,k=(r*7+c*3)%5/5,q=Math.pow(Math.pow(Math.abs(a),2.6)+Math.pow(Math.abs(b),2.6),1/2.6);return[1-L.st(.34,.46,q+(no(u,v,3)-.5)*.05),k]},sand=[222,190,134],stone=[[246,226,184],[238,212,166],[250,234,200],[232,206,168],[243,219,190]],road=m('#fff',{roughness:.92,map:L.paint(384,384,(u,v)=>{const[q,k]=cell(u,v);return L.blend(sand,stone[Math.round(k*5)],q)},wide/5.4,1),bumpMap:L.paint(256,256,(u,v)=>cell(u,v)[0],wide/5.4,1,false),bumpScale:1.4}),path=road.clone();for(const k of['map','bumpMap']){path[k]=road[k].clone();path[k].repeat.set(.4,1.1);path[k].needsUpdate=true}flat(wide,5.4,mid,3.7,.024,road);
    for(let i=0;i<Math.ceil(wide/9);i++){const h=new T.Mesh(sp(6+i%3*1.5),m(i%2?'#79b253':'#8bbf62',{roughness:1}));h.position.set(mid-wide/2+i*9,-3.6,-30-i%2*5);h.scale.y=.75;S.add(h)}
    for(let i=0;i<(n+3)*2;i++)put(i%2?G.pine:W.pine,(Math.floor(i/2)-1.5)*GAP+(i%2?1.2:-1.2),-12-i%3*1.5,i%2?2.1:3,i);
    for(let i=0;i<n;i++){const x=i*GAP,k=x+GAP/2;flat(2.2,6,x,-1.2,.02,path);put(G[TREES[i%4]],k,-5.4,1.9,i);put(G.flower,k,-1,1.2);
      for(const s of[-1,1]){put(G.lamp,x+s*2.75,-.1,1.35);put(G.bulb,x+s*2.75,-.1,1.35,0,bulb).castShadow=false;put(G[FLOWERS[(i+(s>0))%4]],x+s*3.7,.2,1.25);put(G.bush,x+s*3.4,-1.7,1)}
      const d=new T.Mesh(new T.CylinderGeometry(1.5,1.62,.24,64),m('#fffaf0',{roughness:.6})),r=new T.Mesh(new T.CylinderGeometry(1.32,1.32,.05,64),m('#ffc93d',{roughness:.5}));d.position.set(x,.13,4);r.position.set(x,.26,4);d.castShadow=d.receiveShadow=r.receiveShadow=true;S.add(d,r);discs[i]=r}
    // 풀과 들꽃
    const blade=new T.ConeGeometry(.045,.34,4).translate(0,.17,0),tuft=new T.InstancedMesh(blade,m('#6aad43',{roughness:.9}),n*96),bud=new T.InstancedMesh(sp(.085,8,6),m('#fff',{roughness:.7}),n*26),M=new T.Matrix4(),E=new T.Euler(),P=new T.Vector3(),q=new T.Quaternion(),z1=new T.Vector3(),c=new T.Color(),rn=i=>Math.abs(Math.sin(i*12.9898)*43758.5453)%1,spot=i=>{const a=rn(i+1)*GAP-GAP/2,b=rn(i+77);return[(Math.abs(a)<1.35?Math.sign(a||1)*(1.35+Math.abs(a)):a)+Math.floor(i/1000)*GAP,b<.62?-4.6+b/.62*5:6.8+(b-.62)*7]};
    for(let i=0;i<n;i++){for(let k=0;k<32;k++){const[x,z]=spot(i*1000+k);for(let j=0;j<3;j++)tuft.setMatrixAt(i*96+k*3+j,M.compose(P.set(x+(j-1)*.05,0,z+j%2*.05),q.setFromEuler(E.set((rn(k+j)-.5)*.5,0,(1-j)*.42)),z1.setScalar(.8+rn(k)*.7)))}for(let k=0;k<26;k++){const[x,z]=spot(i*1000+400+k),s=.8+rn(k)*.6;bud.setMatrixAt(i*26+k,M.makeScale(s,s*.7,s).setPosition(x,.09,z));bud.setColorAt(i*26+k,c.set(['#ffffff','#ffd84a','#ff9ab8','#c7a2ff'][k%4]))}}tuft.receiveShadow=true;tuft.frustumCulled=bud.frustumCulled=false;S.add(tuft,bud)}
  // ---- 게임 하나: 건물과 캐릭터. 한 번 만들면 자리만 옮겨 쓴다
  const made=new Map();let ids=[],at=0,cx=0,to=0;
  // 캐릭터는 지금 입은 스킨으로 만든다
  const suitOf=id=>{if(id!='kart')return dressed(id);const k=myKart();return[dressed(k.who),k.ride,k.color,k.look].join()};
  function person(id,g){const suit=suitOf(id),[c,look]=character(id=='kart'?id:suit,rich);look('idle',false);const x=new T.Box3().setFromObject(c),h=x.max.y-x.min.y,o=new T.Group();c.position.y-=x.min.y;o.add(c);const s=id=='kart'?1.08:2.15/Math.max(h,1.9);/* 카트는 모자가 커도 차 크기를 그대로 */o.scale.setScalar(s);o.position.set(0,.29,4);bright(o);g.add(o);return{o,look,s,suit,face:''}}
  function build(id){let q=made.get(id);if(q)return q;const g=new T.Group(),[b]=model(H.B[id]);b.position.z=-6.4;b.scale.setScalar(id=='fridge'?1.05:id=='chef'?1.06:id=='pang'?1.02:id=='tok'?1.04:id=='bento'||id=='sushi'||id=='fruit'||id=='bung'?.88:id=='kart'?1.02:1.2);shine(b);g.add(b);L.shade(0,.03,-6.4,3.9,.35,g);
    L.shade(0,.3,4,1.35,.5,g);S.add(g);made.set(id,q={g,...person(id,g),h:-1,joy:0,wait:2});return q}
  let later=0;function fill(){clearTimeout(later);const i=ids.map((_,i)=>i).sort((a,b)=>Math.abs(a-at)-Math.abs(b-at)).find(i=>!made.has(ids[i]));if(i==null)return;
    if(Math.abs(i-at)<2){seat(i);fill()}else later=setTimeout(()=>{seat(i);fill()},180)}
  const seat=i=>{build(ids[i]).g.position.x=i*GAP;ST.front(ids[i],i*GAP);ST.lamps();discs[i]?.material.color.set(hue(ids[i])[0]).lerp(new T.Color(hue(ids[i])[1]),.35)};
  // ---- 카메라: 무대 앞 끝이 게임 이름 바로 위에 오게 맞춘다. 화면이 작아도 글자가 얼굴을 가리지 않는다
  const cam=new T.PerspectiveCamera(30,1,1,120),A=.25;let D=19,unit=60,w=0,h=0;
  const place=()=>{cam.position.set(cx,1.55+Math.sin(A)*D,4+Math.cos(A)*D);cam.lookAt(cx,1.55,4)};
  function size(){w=cv.clientWidth;h=cv.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio||1,sharp));R.setSize(w,h,false);cam.aspect=w/h;D=19*Math.max(1,.462/cam.aspect);unit=h/(2*Math.tan(Math.PI/12)*D);cam.clearViewOffset();cam.updateProjectionMatrix();place();cam.updateMatrixWorld();
    const y=(1-new T.Vector3(cx,.1,5.3).project(cam).y)/2*h;const[fx,fy]=foot();cam.setViewOffset(w,h,(.5-fx)*w,y-fy+4,w,h);cam.updateProjectionMatrix();wake()}
  // 전에 낮춰 둔 화질은 카메라를 만들기 전에 알려 온다. 그때는 크기를 맞추지 않는다
  fit=size;new ResizeObserver(size).observe(cv);
  // ---- 그리기
  const due=createPace();let raf=0,last=0,drawn=0,on=false,once=2;const io=new IntersectionObserver(e=>{on=e.at(-1).isIntersecting;if(on)size()});io.observe(cv);
  const wake=(n=2)=>{once=Math.max(once,n);if(!raf&&on&&!document.hidden)raf=requestAnimationFrame(loop)};document.addEventListener('visibilitychange',()=>wake());
  function loop(now){raf=0;if(!on||document.hidden||!ids.length){last=0;return}const calm=still(),q0=made.get(ids[at]),busy=Math.abs(to-cx)>.01||drag||q0?.h>=0;
    // 빨리 움직일 때만 모든 장면을 그린다
    if(!due(now)||!busy&&once<=0&&now-drawn<30){raf=requestAnimationFrame(loop);return}
    const gap=last?now-last:0,dt=Math.min(.05,gap/1000);last=drawn=now;once--;if(gap)Q?.frame(gap);
    cx=calm?to:cx+(to-cx)*(1-Math.exp(-dt*9));if(Math.abs(to-cx)<.004)cx=to;sun.position.set(cx-7,17,13);sun.target.position.set(cx,0,0);lamp.position.set(cx,2.6,-2.4);place();
    ids.forEach((id,i)=>{const q=made.get(id);if(!q)return;q.g.visible=Math.abs(i*GAP-cx)<GAP*1.6;if(!q.g.visible)return;q.joy-=dt;let up=0,sq=calm?0:Math.sin(now/260+i)*.018;if(i==at&&!calm&&!low&&(q.wait-=dt)<0){q.wait=3+(i*1.7)%3;if(q.h<0)q.h=0,q.big=.35}
      if(q.h>=0){q.h+=dt/.6;up=Math.sin(Math.min(1,q.h)*Math.PI)*1.1*q.big;sq+=up*.06;if(q.h>=1)q.h=-1}q.o.position.y=.29+up;const y=1+sq;q.o.scale.set(q.s/Math.sqrt(y),q.s*y,q.s/Math.sqrt(y));q.o.rotation.y=calm?0:Math.sin(now/900+i)*.16;const blink=!calm&&(now/1000+i)%3.4<.12,f=(q.joy>0?'happy':'idle')+blink;if(q.face!=f){q.face=f;q.look(q.joy>0?'happy':'idle',blink)}});
    if(!calm)SK.tick(now);ST.step(dt,cx,ids[at],low);R.render(S,cam);cv.classList.add('live');if(!calm||busy||once>0||q0?.joy>0)raf=requestAnimationFrame(loop)}
  const hop=(big=1)=>{const q=made.get(ids[at]);if(!q)return;if(q.h<0&&!still()){q.h=0;q.big=big}q.joy=1.3;wake()};
  // ---- 손으로 넘기기
  let drag=null;cv.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,c:to,t:e.timeStamp};try{cv.setPointerCapture(e.pointerId)}catch{}wake()});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const x=drag.c-(e.clientX-drag.x)/unit;to=Math.max(-GAP*.3,Math.min((ids.length-.7)*GAP,x));wake()});
  const drop=e=>{if(!drag)return;const d=e.clientX-drag.x,fast=e.timeStamp-drag.t<260?16:46;drag=null;if(e.type=='pointercancel'||Math.abs(d)<8){to=at*GAP;if(e.type!='pointercancel'){const b=cv.getBoundingClientRect();if(!ST.tap(cam,(e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2)){hop();if(!still())ST.love(at*GAP)}wake()}return}const i=Math.max(0,Math.min(ids.length-1,at+(d<-fast?1:d>fast?-1:0)));if(i==at){to=at*GAP;wake()}else moved(i)};cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
  return{hop,size,
    set(list,i){ids=list;street(list.length);at=i;to=cx=i*GAP;for(const[id,q]of made){const k=list.indexOf(id);q.g.visible=k>=0;if(k>=0)q.g.position.x=k*GAP}ST.set(list);for(let k=0;k<list.length;k++)if(made.has(list[k]))seat(k);fill();wake()},
    // 스킨이나 카트가 바뀐 캐릭터만 새로 만든다
    dress(){for(const[id,q]of made)if(q.suit!=suitOf(id)){q.o.removeFromParent();q.o.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});Object.assign(q,person(id,q.g))}wake()},
    go(i){at=i;to=i*GAP;fill();const q=made.get(ids[i]);if(q)q.wait=2.5;wake()},
    sky(name){const[f,c,a,b,e]=SKY[name]||SKY.day,n=name=='night';S.fog.color.set(f);sun.color.set(c);sun.intensity=a;hemi.intensity=b;S.environmentIntensity=e;lamp.intensity=n?18:0;bulb.color.set(n||name=='eve'?'#ffe9a0':'#fff3c4');H.glow(n||name=='eve');ST.sky(name);dark=n;for(const q of made.values())bright(q.o);wake()}};
}
