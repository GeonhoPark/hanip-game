// 한입 카트 시안. 실제 사이트에는 올라가지 않는다. stage.sh로 캐릭터와 three.js를 옆에 모아서 연다
import * as T from './vendor/three.module.min.js';
import {character,model,add,rbox} from './js/chars.js';
const $=id=>document.getElementById(id),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const LAPS=2,TOP=35,HALF=7.4,EDGE=11.5;
const CAST=[['tofu','두부','#ff5a4a'],['mandu','만두','#ff9d2e'],['shrimp','새우튀김','#2f8cf0'],['pancake','팬케이크','#8a5be0'],['kimbap','김밥','#f0579a'],['tok','주먹밥','#22a06b']];
// ---- 화면
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene();S.background=new T.Color('#9fdcf4');S.fog=new T.Fog('#bfe8f5',110,330);const cam=new T.PerspectiveCamera(68,1,.3,600);
S.add(new T.HemisphereLight('#fff8ec','#d8e0b0',2.3));const sun=new T.DirectionalLight('#fff0d0',2.3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:130});sun.shadow.bias=-.0008;sun.shadow.normalBias=.05;S.add(sun,sun.target);
const paint=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const lam=(k,o)=>new T.MeshLambertMaterial({color:k,...o});
// ---- 길: 점을 이은 곡선 하나로 길, 연석, 지도, 상대의 운전까지 모두 만든다
const PTS=[[-60,0,100],[20,0,104],[95,0,92],[130,3,45],[105,7,2],[55,6,-5],[38,2,-45],[80,0,-85],[60,0,-125],[-10,0,-128],[-62,4,-100],[-64,8,-50],[-22,5,-18],[-30,0,32],[-90,0,30],[-132,0,60],[-112,0,96]];
const curve=new T.CatmullRomCurve3(PTS.map(p=>new T.Vector3(...p)),true,'centripetal'),N=Math.round(curve.getLength()),raw=curve.getSpacedPoints(N).slice(0,N),off=raw.reduce((b,p,i)=>Math.hypot(p.x+20,p.z-103)<Math.hypot(raw[b].x+20,raw[b].z-103)?i:b,0);
const P=raw.map((_,i)=>raw[(i+off)%N]),at=i=>P[(i%N+N)%N],F=P.map((p,i)=>{const a=at(i-1),b=at(i+1),l=Math.hypot(b.x-a.x,b.z-a.z);return{x:(b.x-a.x)/l,z:(b.z-a.z)/l,up:(b.y-a.y)/l,h:Math.atan2(b.x-a.x,b.z-a.z)}}),dir=i=>F[(i%N+N)%N];
const spot=(i,d,y=0)=>{const p=at(i),f=dir(i);return new T.Vector3(p.x-f.z*d,p.y+y,p.z+f.x*d)};
function strip(a,b,ya,yb,m,color,flatA,flatB){const v=[],u=[],k=[],c=new T.Color();for(let i=0;i<N;i++){const q=[spot(i,a,ya),spot(i,b,yb),spot(i+1,a,ya),spot(i+1,b,yb)];if(flatA)q[0].y=q[2].y=ya;if(flatB)q[1].y=q[3].y=yb;for(const j of[0,1,2,1,3,2]){v.push(q[j].x,q[j].y,q[j].z);u.push(j%2,(i+(j>1))/14);if(color){c.set(color(i));k.push(c.r,c.g,c.b)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));if(color)g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;S.add(o);return o}
const cloth=(a,b,c,r)=>paint(64,64,x=>{x.fillStyle=a;x.fillRect(0,0,64,64);x.fillStyle=b;x.fillRect(0,0,32,64);x.fillRect(0,0,64,32);x.fillStyle=c;x.fillRect(0,0,32,32)},r,r);
const wood=paint(256,512,x=>{x.fillStyle='#d99a5b';x.fillRect(0,0,256,512);for(let i=0;i<4;i++){x.fillStyle=['#e0a566','#d59352','#dea05f','#d08e4e'][i];x.fillRect(i*64,0,64,512);x.fillStyle='#b8753a';x.fillRect(i*64,0,3,512)}x.strokeStyle='#c4814655';x.lineWidth=2;for(let i=0;i<46;i++){const X=rnd()*256,Y=rnd()*512;x.beginPath();x.moveTo(X,Y);x.bezierCurveTo(X+5,Y+30,X-5,Y+60,X+2,Y+60+rnd()*70);x.stroke()}x.fillStyle='#b8753a';x.fillRect(0,0,256,3)});
const ground=new T.Mesh(new T.PlaneGeometry(900,900),lam('#fff',{map:cloth('#a6dd74','#8fd05c','#79c247',56)}));ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;S.add(ground);
strip(-HALF,HALF,.06,.06,lam('#fff',{map:wood}));const curb=lam('#fff',{vertexColors:true}),cc=i=>i%8<4?'#ff4a36':'#fff6e6';strip(-HALF-.9,-HALF,.16,.1,curb,cc);strip(HALF,HALF+.9,.1,.16,curb,cc);
const verge=lam('#a2dd6c');strip(-EDGE-1,-HALF-.9,.04,.04,verge);strip(HALF+.9,EDGE+1,.04,.04,verge);const side=lam('#8bcb58');strip(-EDGE-6,-EDGE-1,-.1,.04,side,0,1);strip(EDGE+1,EDGE+6,.04,-.1,side,0,0,1);
// ---- 소품: 같은 것을 여러 개 놓아도 한 번에 그린다
const std=(k,r=.6)=>new T.MeshStandardMaterial({color:k,roughness:r}),sp=(r,w=14,h=10)=>new T.SphereGeometry(r,w,h),cy=(a,b,h,n=24)=>new T.CylinderGeometry(a,b,h,n),shift=(g,x,y,z)=>(g.translate(x,y,z),g);
function many(parts,places,cast=true){for(const[g,m]of parts){const o=new T.InstancedMesh(g,m,places.length),e=new T.Object3D();places.forEach((p,i)=>{e.position.set(p.x,p.y||0,p.z);e.rotation.set(0,p.r||0,0);e.scale.setScalar(p.s||1);e.updateMatrix();o.setMatrixAt(i,e.matrix)});o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;S.add(o)}}
const clear=(x,z,r)=>P.every((p,i)=>i%4||Math.hypot(p.x-x,p.z-z)>r),used=[];
function scatter(n,near,far,pad,s0,s1){const l=[];for(let t=0;l.length<n&&t<n*60;t++){const i=Math.floor(rnd()*N),d=(rnd()<.5?-1:1)*(near+rnd()*(far-near)),q=spot(i,d),s=s0+rnd()*(s1-s0);if(!clear(q.x,q.z,near-1)||used.some(u=>Math.hypot(u.x-q.x,u.z-q.z)<(u.w+pad)*1))continue;used.push({x:q.x,z:q.z,w:pad});l.push({x:q.x,z:q.z,r:rnd()*6.3,s})}return l}
const leaf=std('#4aa83e',.9),leaf2=std('#5fbf4c',.9);
many([[shift(new T.TorusGeometry(2.1,.45,10,26,Math.PI),0,0,0).rotateZ(-Math.PI/2).translate(4,4,0),std('#ff6f61',.3)],[shift(cy(4,3.5,8,36),0,4,0),std('#ff6f61',.3)],[shift(cy(3.6,3.6,.2,36),0,8,0),std('#6b3a1e',.2)]],scatter(7,27,60,10,1,1.7));
many([[shift(cy(7,5,1.1,40),0,.55,0),std('#fff',.3)],[shift(cy(4.8,4.8,1.5,36),0,1.9,0),std('#f0b765')],[shift(cy(4.7,4.7,1.5,36),.3,3.5,0),std('#f5c47a')],[shift(cy(4.5,4.5,1.5,36),-.1,5.1,.2),std('#f0b765')],[shift(cy(3.6,3.9,.35,36),0,6,0),std('#a34a0c',.15)],[shift(new T.BoxGeometry(2,1,2),0,6.6,0),std('#ffe45c',.3)]],scatter(6,28,64,11,1,1.6));
many([[shift(new T.CylinderGeometry(6,6,4,3),0,2,0),std('#ffcf3f',.5)],[shift(sp(1),2.6,4,.6),std('#eab22a')],[shift(sp(.7),-1.4,4,1.6),std('#eab22a')]],scatter(6,25,58,9,.9,1.5));
many([[shift(cy(.9,1.2,4,12),0,2,0),std('#a9d67c')],[shift(sp(2.1),0,5.2,0),leaf],[shift(sp(1.6),1.7,4.6,.4),leaf2],[shift(sp(1.6),-1.5,4.7,.6),leaf2],[shift(sp(1.5),.1,4.6,-1.6),leaf],[shift(sp(1.3),.2,6.6,.3),leaf2]],scatter(80,17.5,62,4.5,.8,1.5));
many([[shift(sp(1.3,16,12).scale(1,1.15,1),0,1.3,0),std('#ee2f3c',.3)],[shift(new T.ConeGeometry(1,.6,7),0,2.9,0),leaf]],scatter(44,17,50,3,.7,1.3));
// 길가의 이쑤시개 울타리와 출발 문
{const l=[];for(let i=0;i<N;i+=7)for(const s of[-1,1]){const q=spot(i,s*(EDGE+.6));l.push({x:q.x,y:q.y,z:q.z})}many([[shift(cy(.13,.13,1.5,6),0,.75,0),std('#f2cf96')],[shift(sp(.34,10,8),0,1.6,0),std('#ff5a4a',.3)]],l,false)}
{const f=dir(0),g=new T.Group(),p=at(0);g.position.copy(p);g.rotation.y=f.h;S.add(g);const stick=std('#c23a22',.4);for(const s of[-1,1]){const o=new T.Mesh(cy(.42,.3,13,14),stick);o.position.set(s*9.4,6,0);o.castShadow=true;g.add(o)}
  const t=paint(1024,176,x=>{x.fillStyle='#fff6e2';x.fillRect(0,0,1024,176);for(let i=0;i<32;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#43200f':'#fff';x.fillRect(i*32,j?152:0,32,24)}x.fillStyle='#e23c20';x.font='900 104px "Black Han Sans","Noto Sans KR",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('한입 카트',512,92)});
  const b=new T.Mesh(new T.BoxGeometry(20,3.4,.3),[stick,stick,stick,stick,new T.MeshBasicMaterial({map:t}),new T.MeshBasicMaterial({map:t})]);b.position.y=10.4;b.castShadow=true;g.add(b);
  const line=new T.Mesh(new T.PlaneGeometry(HALF*2,2.4),lam('#fff',{map:paint(64,8,x=>{for(let i=0;i<16;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#43200f':'#fff';x.fillRect(i*4,j*4,4,4)}})}));line.material.map.magFilter=T.NearestFilter;line.rotation.x=-Math.PI/2;line.position.y=.1;line.receiveShadow=true;g.add(line)}
// ---- 빨라지는 판과 아이템 꾸러미
const arrow=paint(64,64,x=>{x.fillStyle='#ffcf2e';x.fillRect(0,0,64,64);x.fillStyle='#ff5a2a';for(const y of[4,36]){x.beginPath();x.moveTo(6,y+24);x.lineTo(32,y);x.lineTo(58,y+24);x.lineTo(58,y+12);x.lineTo(32,y-12);x.lineTo(6,y+12);x.fill()}});
const PADS=[[.13,-3],[.36,3],[.52,0],[.71,3.4],[.9,-3]].map(([u,d])=>({i:Math.round(u*N),d}));for(const b of PADS){const o=new T.Mesh(new T.PlaneGeometry(4.6,7),new T.MeshBasicMaterial({map:arrow})),q=spot(b.i,b.d,.13),f=dir(b.i);o.rotation.x=-Math.PI/2;const h=new T.Group();h.position.copy(q);h.rotation.order='YXZ';h.rotation.y=f.h+Math.PI;h.rotation.x=Math.atan(f.up);h.add(o);S.add(h)}
const wrapM=std('#7a4fe0',.4),knot=std('#ffd23f',.4),bg=new T.BoxGeometry(1.5,1.4,1.5),BOX=[];for(const u of[.09,.29,.46,.63,.82])for(const d of[-4.8,-1.6,1.6,4.8]){const i=Math.round(u*N),g=new T.Group(),m=new T.Mesh(bg,wrapM);m.castShadow=true;g.add(m);for(const s of[-1,1]){const k=new T.Mesh(sp(.36,10,8),knot);k.scale.set(1.3,.7,.7);k.position.set(s*.42,.85,0);g.add(k)}const b=new T.Mesh(new T.BoxGeometry(1.54,.24,1.54),knot);g.add(b);g.position.copy(spot(i,d,1.3));S.add(g);BOX.push({g,wait:0})}
// ---- 카트: 김밥 바퀴를 단 도시락 통
const wheel=x=>[['#1d3527',.5,.42],['#fffdf5',.42,.46],['#ff8a2b',.17,.5]].map(([k,r,w])=>{const m=add(cy(r,r,w,18),k,0,0,0,x);m.rotation.z=Math.PI/2});
function build(id,color){const g=new T.Group(),[body,wheels]=model(()=>{const gg=add(rbox(1.9,.62,2.9,.22),color,0,.72,0).parent;add(rbox(2.05,.2,3.05,.08),'#fff3da',0,1,0);add(rbox(1.5,.4,.7,.15),color,0,.7,1.5);add(rbox(1.5,.6,.3,.12),color,0,1.25,-1.3);for(const s of[-1,1]){const e=add(cy(.13,.17,.9,10),'#c98a4a',s*.5,.95,-1.6);e.rotation.x=1.2;add(sp(.17),'#fff8cf',s*.52,.78,1.86)}
    return[[-1.08,1.02],[1.08,1.02],[-1.08,-.98],[1.08,-.98]].map(([x,z])=>{const w=new T.Group();w.position.set(x,.5,z);gg.add(w);wheel(w);return w})});
  const[c,look]=character(id);c.scale.setScalar(.72);c.position.set(0,1.85,-.15);c.rotation.y=.3;body.add(c);const lid=new T.Mesh(new T.SphereGeometry(2.5,24,14),new T.MeshStandardMaterial({color:'#9fdcff',transparent:true,opacity:.34,roughness:.1,depthWrite:false}));lid.position.y=1.6;lid.visible=false;body.add(lid);
  body.traverse(o=>{if(o.isMesh&&o!=lid)o.castShadow=true});g.add(body);S.add(g);look?.('idle');return{g,body,c,look,wheels,lid}}
// ---- 튀는 알갱이
const DOT=140,dots=new T.InstancedMesh(sp(.16,6,5),new T.MeshBasicMaterial({color:'#fff'}),DOT),D=Array.from({length:DOT},()=>({l:0})),E=new T.Object3D(),KC=new T.Color();dots.frustumCulled=false;for(let i=0;i<DOT;i++)dots.setColorAt(i,KC.set('#fff'));S.add(dots);let dn=0;
function puff(x,y,z,k,n=1,v=3){for(;n--;){const i=dn++%DOT;Object.assign(D[i],{x,y,z,a:(Math.random()-.5)*v,b:Math.random()*v,c:(Math.random()-.5)*v,l:.5});dots.setColorAt(i,KC.set(k))}dots.instanceColor.needsUpdate=true}
// ---- 아이템
const ITEM={chili:['매운 고추','<path d="M9 5c8 2 10 10 5 17-1-5-6-6-7-11-.5-3 0-5 2-6z" fill="#e8301c"/><path d="M9 6c-1-2 0-4 2-5" stroke="#3b8f2f" stroke-width="2.4" fill="none" stroke-linecap="round"/>'],oil:['참기름','<path d="M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z" fill="#d9921c"/><path d="M9 15a3 3 0 0 0 3 3" stroke="#ffe9a8" stroke-width="2" fill="none" stroke-linecap="round"/>'],pea:['완두콩','<path d="M2 14c5 7 16 6 20-5-6 4-13 6-20 5z" fill="#2f8a35"/><circle cx="8" cy="13" r="3" fill="#8fdc56"/><circle cx="14" cy="11.500" r="3" fill="#8fdc56"/>'],lid:['냄비 뚜껑','<path d="M2 16a10 9 0 0 1 20 0z" fill="#7f95ab"/><rect x="1" y="15.500" width="22" height="3.500" rx="1.700" fill="#566b80"/><circle cx="12" cy="6" r="2.400" fill="#43200f"/>']};
const oilM=new T.MeshStandardMaterial({color:'#c07a12',roughness:.08}),peaM=std('#7fd048',.3);let traps=[],shots=[];
function useItem(k){const it=k.item;if(!it||k.spin>0)return;k.item='';if(it=='chili')k.boost=Math.max(k.boost,1.7);if(it=='lid')k.guard=6;
  if(it=='oil'){const o=new T.Mesh(cy(1.7,1.7,.06,22),oilM);o.position.set(k.x-Math.sin(k.h)*4,k.y+.14,k.z-Math.cos(k.h)*4);S.add(o);traps.push({o,by:k,t:.4,l:25})}
  if(it=='pea'){const o=new T.Mesh(sp(.75,16,12),peaM);o.castShadow=true;S.add(o);shots.push({o,by:k,i:k.i+3,d:k.d,l:3.2})}}
function hit(k){if(k.guard>0){k.guard=0;puff(k.x,k.y+2,k.z,'#9fdcff',12,7);return}if(k.spin>0||k.safe>0)return;k.spin=1.1;k.boost=0;k.drift=0;k.charge=0;puff(k.x,k.y+1.5,k.z,'#ffd23f',14,8);if(k.me)say('빙글!',900)}
// ---- 경주
let K=[],me,mode='menu',time=0,wait=0,auto=false,mine='tofu',shown=0,rank=[],done=0;let axis=0;const keys={l:0,r:0,d:0};
function say(t,ms=1300,big){const e=$('say');e.textContent=t;e.className='out'+(big?' count':'');clearTimeout(say.t);if(ms)say.t=setTimeout(()=>e.textContent='',ms)}
function grid(){for(const k of K)S.remove(k.g);for(const t of traps)S.remove(t.o);for(const s of shots)S.remove(s.o);traps=[];shots=[];const l=CAST.filter(c=>c[0]!=mine);l.push(CAST.find(c=>c[0]==mine));
  K=l.map(([id,name,col],n)=>{const i=-(5+n*4.2),d=n%2?3.4:-3.4,j=Math.round(i),q=spot(j,d);return{...build(id,col),id,name,me:n==5,i:j,p:j,d,x:q.x,y:q.y,z:q.z,h:dir(j).h,v:0,steer:0,drift:0,charge:0,boost:0,spin:0,safe:0,guard:0,item:'',hold:0,lane:(n-2)*1.9,skill:.945+n*.011,end:0,yaw:0,hopY:0}});me=K[5];for(const b of BOX){b.wait=0;b.g.visible=true}K.forEach(k=>pose(k,0));rank=[...K]}
function pilot(k,dt){const a=k.i+9+k.v*.3,t=spot(Math.round(a),cl(k.lane,-5,5)),w=wrap(Math.atan2(t.x-k.x,t.z-k.z)-k.h);k.lane+=Math.sin(time*.5+k.skill*900)*dt*1.2;for(const o of traps)if(Math.hypot(o.o.position.x-t.x,o.o.position.z-t.z)<6)k.lane+=dt*9*(k.lane>0?-1:1);k.lane=cl(k.lane,-5,5);
  const bend=wrap(dir(Math.round(a)+8).h-dir(k.i).h);if(k.me&&!k.drift&&Math.abs(bend)>.62&&k.v>26)k.drift=-Math.sign(bend);if(k.me&&k.drift&&(Math.abs(bend)<.25||k.charge>1.7))free(k);
  if(k.item&&(k.hold-=dt)<0){const n=rank.indexOf(k);if(k.item!='pea'||n>0)useItem(k);else k.hold=2}return cl(-w*3.2,-1,1)}
function free(k){if(k.charge>1.5)k.boost=Math.max(k.boost,1.35);else if(k.charge>.65)k.boost=Math.max(k.boost,.75);k.drift=0;k.charge=0}
function drive(k,dt){const human=k.me&&!auto&&!k.end;let s;
  if(human){s=keys.r-keys.l||axis;if(keys.d&&!k.drift&&Math.abs(s)>.25&&k.v>17){k.drift=Math.sign(s);k.hopY=.5}if(k.drift&&!keys.d)free(k)}else s=pilot(k,dt);
  k.steer+=(s-k.steer)*Math.min(1,dt*9);const gap=me.p-k.p,rub=k.me?1:cl(1+gap*.0014,.9,1.1);let top=TOP*(k.me?1:k.skill*rub)*(k.end?.6:1),out=Math.abs(k.d)>HALF+.8;if(out&&k.boost<=0)top*=.55;if(k.boost>0){k.boost-=dt;top*=1.36}
  if(k.spin>0){k.spin-=dt;top=6;if(k.spin<=0)k.safe=1.5}k.safe-=dt;k.guard-=dt;k.v+=(top-k.v)*Math.min(1,dt*(k.v>top?2.6:k.boost>0?3.4:1.15));
  let turn=k.drift?k.drift*1.12+k.steer*.72:k.steer*1.5;if(k.spin>0)turn=0;k.h-=turn*Math.min(1,k.v/15)*dt;
  const f0=dir(k.i);if(human&&!k.drift&&k.spin<=0){const e=1-Math.min(1,Math.abs(s)*1.3);k.h+=e*(wrap(dir(k.i+6).h-k.h)*Math.min(1,dt*3.2)+cl(k.d*.03,-.2,.2)*dt*2)}
  k.x+=Math.sin(k.h)*k.v*dt;k.z+=Math.cos(k.h)*k.v*dt;
  // 가장 가까운 길 위치
  let b=k.i,bd=1e9;for(let j=k.i-6;j<=k.i+9;j++){const p=at(j),q=(p.x-k.x)**2+(p.z-k.z)**2;if(q<bd){bd=q;b=j}}k.i=b;const p=at(b),f=dir(b),al=(k.x-p.x)*f.x+(k.z-p.z)*f.z;k.p=b+al;k.d=(k.x-p.x)*-f.z+(k.z-p.z)*f.x;k.y=p.y+al*f.up+.06;k.up=f.up;
  if(Math.abs(k.d)>EDGE-.8){const o=k.d-Math.sign(k.d)*(EDGE-.8);k.x+=f.z*o;k.z-=f.x*o;k.d-=o;k.h+=wrap(f.h-k.h)*Math.min(1,dt*7);k.v*=1-dt*1.4}
  if(k.drift&&k.spin<=0){k.charge+=dt;if(Math.random()<dt*50)puff(k.x-Math.sin(k.h)*1.4+Math.cos(k.h)*k.drift,k.y+.3,k.z-Math.cos(k.h)*1.4-Math.sin(k.h)*k.drift,k.charge>1.5?'#ff8a1f':k.charge>.65?'#38a8ff':'#fff3da',1,5)}
  if(k.boost>0&&Math.random()<dt*60)puff(k.x-Math.sin(k.h)*2.1,k.y+.9,k.z-Math.cos(k.h)*2.1,Math.random()<.5?'#ff5a2a':'#ffd23f',1,3);if(out&&Math.random()<dt*25)puff(k.x,k.y+.2,k.z,'#79c247',1,4);
  const m=(b%N+N)%N;for(const q of PADS)if(Math.abs(m-q.i)<3.6&&Math.abs(k.d-q.d)<2.9)k.boost=Math.max(k.boost,.8);
  for(const q of BOX)if(q.wait<=0&&Math.hypot(q.g.position.x-k.x,q.g.position.z-k.z)<2.1){q.wait=5;q.g.visible=false;puff(k.x,k.y+1.5,k.z,'#a88bff',10,6);if(!k.item){const n=rank.indexOf(k),l=n<1?['oil','lid','oil']:n<3?['pea','oil','chili','lid']:['chili','pea','chili'];k.item=l[Math.floor(Math.random()*l.length)];k.hold=.8+Math.random()*2.5;if(k.me)say(ITEM[k.item][0]+'!',900)}}
  if(!k.end&&k.p>=N*LAPS){k.end=time;if(k.me){say(rank.indexOf(k)+1+'등!',0);keys.l=keys.r=keys.d=0;done=2.6}}}
function pose(k,dt){k.g.position.set(k.x,k.y+(k.hopY=Math.max(0,k.hopY-dt*2.6)),k.z);k.yaw+=((-k.drift*.42)-k.yaw)*Math.min(1,dt*9);k.g.rotation.order='YXZ';k.g.rotation.y=k.h+k.yaw+(k.spin>0?k.spin*11.4:0);k.g.rotation.x=-Math.atan(k.up||0)*Math.cos(k.yaw);k.body.rotation.z=k.steer*.07+k.drift*.05;k.c.rotation.z=k.steer*.16;k.c.position.y=1.85+Math.sin(time*13+k.skill*50)*.03*Math.min(1,k.v/9);k.lid.visible=k.guard>0&&mode=='race';
  k.wheels.forEach((w,i)=>{w.rotation.order='YXZ';w.rotation.x+=k.v*dt*2;if(i<2)w.rotation.y=-k.steer*.42})}
function step(dt){if(wait>0){const a=Math.ceil(wait);wait-=dt;const b=Math.ceil(wait);if(wait<=0){say('출발!',900,1)}else if(a!=b)say(String(b),0,1);K.forEach(k=>pose(k,dt));return}
  time+=dt;for(const k of K)drive(k,dt);
  for(let a=0;a<6;a++)for(let b=a+1;b<6;b++){const p=K[a],q=K[b],x=q.x-p.x,z=q.z-p.z,l=Math.hypot(x,z)||1;if(l<2.5){const o=(2.5-l)/2;p.x-=x/l*o;p.z-=z/l*o;q.x+=x/l*o;q.z+=z/l*o}}
  for(const b of BOX){b.wait-=dt;if(b.wait<=0)b.g.visible=true;b.g.rotation.y+=dt*1.6}
  traps=traps.filter(t=>{t.t-=dt;t.l-=dt;for(const k of K)if((t.by!=k||t.t<-2)&&t.l>0&&Math.hypot(t.o.position.x-k.x,t.o.position.z-k.z)<2.3){hit(k);t.l=0}if(t.l<=0)S.remove(t.o);return t.l>0});
  shots=shots.filter(s=>{s.l-=dt;s.i+=62*dt;const next=K.filter(k=>k!=s.by&&k.p>s.i-2&&k.p<s.i+45).sort((a,b)=>a.p-b.p)[0];if(next)s.d+=cl(next.d-s.d,-9*dt,9*dt);const j=Math.floor(s.i);s.o.position.copy(spot(j,s.d,.8)).lerp(spot(j+1,s.d,.8),s.i-j);s.o.rotation.x+=dt*14;for(const k of K)if(k!=s.by&&s.l>0&&Math.hypot(s.o.position.x-k.x,s.o.position.z-k.z)<2.2){hit(k);s.l=0}if(s.l<=0)S.remove(s.o);return s.l>0});
  rank=[...K].sort((a,b)=>a.end&&b.end?a.end-b.end:a.end?-1:b.end?1:b.p-a.p);K.forEach(k=>pose(k,dt));if(done>0&&(done-=dt)<=0)finish()}
// ---- 보기
const eye=new T.Vector3(),aim=new T.Vector3(),w1=new T.Vector3(),w2=new T.Vector3();let fov=68,ch=0,snap=true;
function look(dt,now){const tall=innerHeight>innerWidth;if(mode!='race'){const a=me.h+.55+(calm?0:Math.sin(now/2600)*.3),r=mode=='over'?9.500:8.2;w1.set(me.x+Math.sin(a)*r,me.y+3.1,me.z+Math.cos(a)*r);w2.set(me.x,me.y+(tall?mode=='over'?-1.6:-.4:1.4),me.z);if(!tall){w2.x+=Math.cos(a)*2.6;w2.z-=Math.sin(a)*2.6}eye.copy(w1);aim.copy(w2);fov=tall?52:46;snap=true}
  else{const t=me.h+me.yaw*.35;if(snap)ch=t;ch+=wrap(t-ch)*Math.min(1,dt*6);const r=tall?8.600:7.6,b=me.boost>0&&!calm?1:0;w1.set(me.x-Math.sin(ch)*r,me.y+(tall?5.2:4.1)-(me.up||0)*r*.8,me.z-Math.cos(ch)*r);w2.set(me.x+Math.sin(ch)*7,me.y+1.3+(me.up||0)*6,me.z+Math.cos(ch)*7);eye.lerp(w1,snap?1:Math.min(1,dt*14));aim.lerp(w2,snap?1:Math.min(1,dt*16));snap=false;fov+=((tall?74:62)+b*9-fov)*Math.min(1,dt*5)}
  cam.position.copy(eye);cam.lookAt(aim);if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}sun.target.position.set(me.x+Math.sin(me.h)*14,me.y,me.z+Math.cos(me.h)*14);sun.position.copy(sun.target.position).add(w1.set(26,58,18))}
const mc=$('map').getContext('2d'),mx=x=>104+x*.66,mz=z=>98+z*.72;
function hud(){const n=rank.indexOf(me)+1;if($('pos').dataset.n!=n){$('pos').dataset.n=n;$('pos').innerHTML=n+'<small>등</small>'}const l=`${cl(Math.floor(me.p/N)+1,1,LAPS)}/${LAPS} 바퀴`;if($('lap').textContent!=l){if(l[0]=='2'&&shown<2){shown=2;say('마지막 바퀴!')}$('lap').textContent=l}
  const I=$('I');if(I.dataset.i!=me.item){I.dataset.i=me.item;I.classList.toggle('has',!!me.item);I.innerHTML=me.item?`<svg viewBox="0 0 24 24">${ITEM[me.item][1]}</svg>`:'';I.setAttribute('aria-label',me.item?ITEM[me.item][0]+' 쓰기':'아이템 없음')}
  const b=$('bar').firstChild;b.style.width=cl(me.charge/1.5,0,1)*100+'%';b.style.background=me.charge>1.5?'#ff8a1f':'#38a8ff';$('D').classList.toggle('on',!!me.drift);
  mc.clearRect(0,0,208,208);mc.lineJoin='round';for(const[w,c]of[[17,'#43200f'],[10,'#fff']]){mc.lineWidth=w;mc.strokeStyle=c;mc.beginPath();for(let i=0;i<N;i+=6)mc.lineTo(mx(P[i].x),mz(P[i].z));mc.closePath();mc.stroke()}for(const k of[...K.filter(k=>k!=me),me]){mc.fillStyle=k.me?'#e23c20':CAST.find(c=>c[0]==k.id)[2]+'aa';mc.beginPath();mc.arc(mx(k.x),mz(k.z),k.me?12:7,0,7);mc.fill();if(k.me){mc.lineWidth=4;mc.strokeStyle='#fff';mc.stroke()}}}
function dust(dt){for(let i=0;i<DOT;i++){const d=D[i];if(d.l>0){d.l-=dt;d.x+=d.a*dt;d.y+=d.b*dt;d.z+=d.c*dt;d.b-=9*dt}E.position.set(d.x||0,d.l>0?d.y:-50,d.z||0);E.scale.setScalar(Math.max(.01,d.l*2));E.updateMatrix();dots.setMatrixAt(i,E.matrix)}dots.instanceMatrix.needsUpdate=true}
// ---- 흐름: 고르기 → 달리기 → 결과
function menu(){letgo();mode='menu';grid();$('menu').hidden=false;$('over').hidden=$('hud').hidden=true;for(const b of $('who').children)b.setAttribute('aria-pressed',b.dataset.id==mine)}
function race(a){auto=a;grid();time=0;shown=done=0;letgo();wait=3.6;mode='race';snap=true;$('menu').hidden=$('over').hidden=true;$('hud').hidden=false;$('pad').hidden=a;say(a?'자동 운전이에요':'준비!',0)}
function finish(){mode='over';$('hud').hidden=true;$('over').hidden=false;const n=rank.indexOf(me)+1;me.lid.visible=false;me.look?.(n<4?'happy':'sad');$('won').textContent=n==1?'1등이에요!':n+'등으로 들어왔어요';$('rank').innerHTML=rank.map((k,i)=>{const t=k.end||time+(N*LAPS-k.p)/33;return`<li${k.me?' class="me"':''}><b>${i+1}</b><img alt="" src="art/f_${k.id}.webp"><span>${k.name}${k.me?' (나)':''}</span><span>${t.toFixed(1)}초</span></li>`}).join('')}
$('who').innerHTML=CAST.map(([id,n])=>`<button data-id="${id}" aria-label="${n}"><img alt="" src="art/f_${id}.webp"></button>`).join('');$('who').onclick=e=>{const b=e.target.closest('button');if(b){mine=b.dataset.id;menu()}};
$('how').textContent=matchMedia('(pointer:coarse)').matches?'앞으로는 저절로 가요. 화면을 누르고 좌우로 밀면 돌아요.  돌 때 "미끄럼"을 누르고 있다가 떼면 빨라져요.':'앞으로는 저절로 가요. ← → 방향, Shift를 누르고 돌다가 떼면 빨라져요. 스페이스로 아이템을 써요.';
$('start').onclick=()=>race(false);$('watch').onclick=()=>race(true);$('again').onclick=()=>race(auto);$('back').onclick=$('quit').onclick=menu;
for(const[id,k]of[['D','d']]){const b=$(id),f=v=>e=>{e.preventDefault();keys[k]=v;b.classList.toggle('on',!!v)};b.onpointerdown=e=>{try{b.setPointerCapture(e.pointerId)}catch{}f(1)(e)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=f(0)}$('I').onpointerdown=()=>wait<=0&&useItem(me);
// 조이스틱: 두부 살려처럼 화면 아무 데나 누른 곳에 생긴다. 많이 밀수록 많이 돌고, 손가락이 멀리 가면 따라와서 반대로 바로 꺾을 수 있다
const REACH=46;let jid=null,ox=0,oy=0;const stick=$('stick'),letgo=()=>{jid=null;axis=0;stick.classList.remove('on');stick.style.cssText='';$('knob').style.transform=''};
$('c').addEventListener('pointerdown',e=>{if(mode!='race'||auto||jid!==null)return;e.preventDefault();jid=e.pointerId;ox=e.clientX;oy=e.clientY;try{$('c').setPointerCapture(jid)}catch{}stick.classList.add('on');stick.style.left=ox+'px';stick.style.bottom=innerHeight-oy+'px'});
addEventListener('pointermove',e=>{if(e.pointerId!==jid)return;let x=e.clientX-ox;const y=cl(e.clientY-oy,-REACH,REACH);if(Math.abs(x)>REACH){ox+=x-Math.sign(x)*REACH;x=Math.sign(x)*REACH;stick.style.left=ox+'px'}const a=Math.max(0,Math.abs(x)-5)/(REACH-5);axis=Math.sign(x)*a**1.25;$('knob').style.transform=`translate(${x}px,${y*.6}px)`});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId===jid)letgo()});
const KEY={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ShiftLeft:'d',ShiftRight:'d'};addEventListener('keydown',e=>{if(mode!='race')return;if(KEY[e.code]){keys[KEY[e.code]]=1;e.preventDefault()}if(e.code=='Space'&&!e.repeat){e.preventDefault();if(wait<=0&&!auto)useItem(me)}});addEventListener('keyup',e=>{if(KEY[e.code])keys[KEY[e.code]]=0});addEventListener('blur',()=>{keys.l=keys.r=keys.d=0;letgo()});addEventListener('contextmenu',e=>e.preventDefault());
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',size);size();menu();
let last=0;R.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(mode!='menu')for(let r=dt;r>0;r-=.017)step(Math.min(r,.017));look(dt,now);dust(dt);if(mode=='race')hud();R.render(S,cam)});
window.kart={get me(){return me},get K(){return K},get mode(){return mode},get rank(){return rank},get time(){return time},N,R,step,keys,hit,dir,get axis(){return axis}};
