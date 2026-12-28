// 화면 곳곳에서 살아 움직이는 음식 캐릭터. WebGL 화면 하나로 그려서 각 캔버스에 옮긴다.
// actor(canvas,id) → {hop(), poke(), mood:'idle'|'happy'|'sad'}. 화면에 안 보이거나 문서에서 빠지면 저절로 쉰다.
import * as T from '../vendor/three.module.min.js';
import {calm} from './prefs.js';
import {DRESS} from './dress.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let S;
const mat=(k,o)=>new T.MeshStandardMaterial({color:k,roughness:.6,...o}),glow=k=>new T.MeshBasicMaterial({color:k});
const add=(g,m,x=0,y=0,z=0,p=S)=>{const o=new T.Mesh(g,typeof m=='string'?mat(m):m);o.position.set(x,y,z);p.add(o);return o},grp=(x,y,z,p=S)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
let low=false;const sph=r=>new T.SphereGeometry(r,low?18:32,low?12:22),cyl=(a,b,h)=>new T.CylinderGeometry(a,b,h,low?28:48),V=a=>a.map(p=>new T.Vector2(...p));
function rbox(w,h,d,r){const g=new T.BoxGeometry(1,1,1,9,9,9),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2];for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],v=[],e=[];for(let k=0;k<3;k++){const j=Math.round((a[k]+.5)*9),q=j<5?-H[k]+r*j/4:H[k]-r*(9-j)/4;v[k]=cl(q,-H[k]+r,H[k]-r);e[k]=q-v[k]}const l=Math.hypot(...e)||1;p.setXYZ(i,v[0]+e[0]/l*r,v[1]+e[1]/l*r,v[2]+e[2]/l*r);n.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}return g}
function face(p,x,y,z,k,rx=0){const g=grp(x,y,z,p);g.name='face';g.scale.setScalar(k);g.rotation.x=rx;const ink=glow('#2b1512'),open=[],smile=[],brow=[];
  for(const s of[-1,1]){const e=add(sph(.115),ink,s*.28,0,0,g);e.scale.z=.4;add(sph(.04),glow('#fff'),.035,.045,.11,e);open.push(e);
    for(const q of[-1,1]){const m=add(new T.CapsuleGeometry(.026,.12,4,8),ink,s*.28+q*.045,0,.02,g);m.rotation.z=q*.85;smile.push(m)}
    const b=add(new T.CapsuleGeometry(.024,.13,4,8),ink,s*.29,.2,.02,g);b.rotation.z=Math.PI/2-s*.45;brow.push(b);
    const c=add(sph(.11),glow('#ff9d8a'),s*.42,-.17,-.02,g);c.scale.set(1.1,.65,.15)}
  const lip=add(sph(.1),'#a8261a',0,-.19,0,g);add(sph(.06),glow('#ff8a7a'),0,-.03,.07,lip).scale.set(1,.6,.3);
  return(mood,shut)=>{open.forEach(e=>{e.visible=mood!='happy';e.scale.y=shut?.1:mood=='sad'?.8:1});smile.forEach(e=>e.visible=mood=='happy');brow.forEach(b=>b.visible=mood=='sad');mood=='sad'?lip.scale.set(.8,.38,.4):lip.scale.set(1,mood=='happy'?1.05:.8,.4)}}
const MAKE={
  tofu(){const g=grp(0,.1,0);add(rbox(1.7,1.5,1.6,.2),mat('#fffdf6',{roughness:.45}),0,0,0,g);for(const s of[-1,1])add(sph(.2),'#fffdf6',s*.45,-.78,.42,g).scale.y=.7;g.rotation.set(.12,-.38,.05);return face(g,0,.08,.82,1.15)},
  egg(){const g=grp(0,0,0);add(sph(.95),mat('#fff0d6',{roughness:.4}),0,0,0,g).scale.y=1.2;g.rotation.set(.05,-.25,-.14);return face(g,0,.1,.93,1.15,-.06)},
  kimbap(){const g=grp(0,0,0),r=(a,h,k)=>add(cyl(a,a,h),k,0,0,0,g).rotation.x=Math.PI/2;r(1.12,.95,mat('#1d3527',{roughness:.5}));r(1.02,.97,'#fffdf5');[['#ff8a2b',-.42,.45],['#ffdc3a',.42,.45],['#3f9b3f',-.6,-.28],['#ff9aa8',.6,-.28],['#a8703c',0,-.62]].forEach(([k,x,y])=>add(rbox(.42,.42,1.03,.1),k,x,y,0,g).rotation.z=x);g.rotation.set(.1,-.35,.06);return face(g,0,.02,.53,.85)},
  pancake(){const g=grp(0,-.25,0);for(let i=0;i<4;i++){const e=.13,h=.42,r=1.15-i*.05,x=[0,.07,-.06,.03][i];add(new T.LatheGeometry(V([[0,0],[r-e,0],[r-.03,.07],[r,h/2],[r-.03,h-.07],[r-e,h],[0,h]]),48),'#ffdf9c',x,-.8+i*h,0,g);add(cyl(r-.06,r-.06,.03),'#cc7c30',x,-.8+(i+1)*h,0,g)}const s=mat('#a34a0c',{roughness:.15});add(cyl(.8,.8,.05),s,0,.92,0,g);for(const[a,l]of[[.95,.7],[-.6,.45],[1.5,.5],[2.9,.6]])add(new T.CapsuleGeometry(.12,l,6,14),s,Math.sin(a)*1.02,.86-l/2,Math.cos(a)*1.02,g);add(rbox(.6,.28,.6,.08),mat('#ffe45c',{roughness:.3}),0,1.06,0,g).rotation.y=.5;g.rotation.set(.2,-.12,0);return face(g,-.03,.08,1.13,1)},
  tteok(){const g=grp(0,0,0);add(new T.CapsuleGeometry(.68,1.2,14,36),mat('#fffaf0',{roughness:.35}),0,0,0,g);const s=mat('#e2371a',{roughness:.2});add(new T.SphereGeometry(.7,36,18,0,6.29,1.75,1.4),s,0,-.6,0,g);for(const[a,y]of[[0,-.62],[.9,-.5],[-.8,-.45],[1.9,-.55],[-1.9,-.5]])add(sph(.2),s,Math.sin(a)*.53,y-.02,Math.cos(a)*.53,g);g.rotation.set(.05,-.25,.2);return face(g,0,.42,.66,1.05)},
  shrimp(){const g=grp(.02,.05,0),co=mat('#ff8a5c',{roughness:.4}),pa=mat('#ffd2b8',{roughness:.4}),r=.95,e=2.86;for(let i=0;i<9;i++){const a=-.5+i*.42;add(sph(.56-i*.043),i%2?pa:co,-Math.cos(a)*r+.1,Math.sin(a)*r*.95+.05,0,g)}
    for(const s of[-1,0,1]){const f=add(sph(.27),'#e8452a',.1-Math.cos(e+.45)*r+s*.2,Math.sin(e+.5)*.9-.05-(s?0:.12),0,g);f.scale.set(.55,1.25,.4);f.rotation.z=s*.5}g.scale.setScalar(.95);g.rotation.set(.05,.1,.1);return face(g,-.52,-.24,.58,.82)},
  mandu(){const g=grp(0,-.1,0),m=mat('#fff0d2',{roughness:.42}),q=new T.SphereGeometry(1.08,64,40),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i)/1.08,h=cl((y-.05)/.9,0,1),e=h*h*(3-2*h),a=Math.atan2(z,x)+e*1.3,r=Math.hypot(x,z)*(1+Math.cos(a*11)*.085*e*(1-e*.35))*(y<0?1.06:1-e*.16);p.setXYZ(i,Math.cos(a)*r,y<0?y*.8:y*.9+cl((y-.72)/.28,0,1)*.26,Math.sin(a)*r)}q.computeVertexNormals();add(q,m,0,0,0,g);add(sph(.17),m,0,1.08,0,g);for(const s of[-1,1])add(sph(.22),m,s*.42,-.72,.38,g).scale.y=.65;g.rotation.set(.12,-.25,.05);return face(g,0,-.05,1.05,1.12)},
  fridge(){const g=grp(0,-.05,0);add(new T.LatheGeometry(V([[0,-.85],[.98,-.85],[1.06,-.78],[1.04,-.62],[.8,.52],[.74,.62],[0,.62]]),56),mat('#ffe07a',{roughness:.3}),0,0,0,g);add(new T.LatheGeometry(V([[.86,.28],[.8,.55],[.72,.7],[.5,.76],[0,.76]]),56),mat('#a3500f',{roughness:.15}),0,0,0,g);for(const[a,l]of[[-.85,.3],[.75,.42],[2,.3],[3.4,.4],[4.5,.3]])add(new T.CapsuleGeometry(.12,l,6,14),mat('#a3500f',{roughness:.15}),Math.sin(a)*.84,.3-l/2,Math.cos(a)*.84,g).rotation.x=0;add(sph(.24),mat('#fffaf0',{roughness:.5}),0,.84,0,g).scale.set(1.5,.6,1.5);add(sph(.2),mat('#e5301f',{roughness:.2}),0,1.08,0,g);const k=add(new T.CapsuleGeometry(.025,.4,4,8),'#4f7a2a',.08,1.38,0,g);k.rotation.z=-.35;g.rotation.set(.12,-.22,.05);return face(g,0,-.2,.96,1.08,-.18)},
  chef(){const g=grp(0,-.32,0),w=mat('#ffffff',{roughness:.7});add(rbox(1.6,1.35,1.5,.2),mat('#fffdf6',{roughness:.45}),0,0,0,g);for(const s of[-1,1])add(sph(.2),'#fffdf6',s*.45,-.72,.42,g).scale.y=.7;add(cyl(.56,.52,.42),w,0,.85,0,g);for(const[x,z,r,y]of[[0,0,.52,1.3],[.4,.1,.36,1.18],[-.4,.1,.36,1.2],[0,-.38,.36,1.18],[.1,.4,.34,1.16]])add(sph(r),w,x,y,z,g);const k=grp(1,.02,.6,g);k.scale.setScalar(.82);g.scale.setScalar(.93);add(rbox(.5,.85,.07,.03),mat('#d5dde6',{roughness:.25,metalness:.3}),0,.38,0,k);add(cyl(.085,.085,.5),'#3a1a10',-.12,-.26,0,k);k.rotation.z=-.22;g.rotation.set(.1,-.3,.03);return face(g,0,.05,.77,1.08)},
  // 도시락 통: 칸마다 밥, 계란말이, 브로콜리, 소시지가 담겨 있다
  pang(){const g=grp(0,-.22,0),red=mat('#e2432c',{roughness:.28}),gold=mat('#ffcf4a',{roughness:.3});add(rbox(2.05,1.25,1.5,.24),red,0,-.1,0,g);add(rbox(2.13,.13,1.58,.06),gold,0,.5,0,g);add(rbox(1.86,.1,1.32,.04),'#5a2a18',0,.54,0,g);
    add(rbox(.86,.42,1.12,.17),mat('#fffdf6',{roughness:.7}),-.46,.64,0,g);add(sph(.15),mat('#d9203a',{roughness:.2}),-.46,.86,.1,g);for(const z of[-.32,.02,.36]){const r=add(cyl(.2,.2,.36),'#ffd84a',.24,.7,z,g);r.rotation.z=Math.PI/2;add(cyl(.09,.09,.38),'#fff3b8',.24,.7,z,g).rotation.z=Math.PI/2}
    for(const[x,z,r]of[[.72,-.35,.2],[.62,-.12,.17],[.82,-.08,.17]])add(sph(r),mat('#4fae3c',{roughness:.8}),x,.78,z,g);const w=add(new T.CapsuleGeometry(.15,.26,8,18),mat('#ff7a55',{roughness:.3}),.72,.74,.34,g);w.rotation.z=.25;for(const s of[-1,1])add(sph(.2),red,s*.55,-.72,.35,g).scale.y=.6;g.rotation.set(.2,-.24,.03);return face(g,0,-.1,.77,1.15)},
  // 동글동글한 주먹밥: 김 띠를 두르고 깨를 뿌렸다
  tok(){const g=grp(0,-.05,0),r=mat('#fffdf6',{roughness:.6}),n=mat('#1d3527',{roughness:.45});add(sph(1.08),r,0,0,0,g).scale.set(1.04,.98,.95);const b=add(new T.SphereGeometry(1.1,40,14,0,6.29,1.98,.72),n,0,0,0,g);b.scale.set(1.04,.98,.95);for(const[x,y,z,a]of[[-.42,.78,.55,.5],[.1,.92,.42,-.4],[.5,.72,.58,.9],[-.1,.7,.76,1.3],[.3,.99,.05,.2],[-.4,.95,.1,-.8]]){const s=add(sph(.07),'#c98a3a',x,y,z,g);s.scale.set(.7,1.2,.6);s.rotation.z=a}
    add(sph(.2),mat('#e2304a',{roughness:.2}),0,1.08,-.02,g).scale.y=.8;for(const s of[-1,1])add(sph(.22),r,s*.42,-.95,.35,g).scale.y=.6;g.rotation.set(.12,-.25,.04);return face(g,0,.1,1.0,1.1,-.04)},
  // 김밥 바퀴를 단 빨간 카트에 앉은 두부
  kart(){const g=grp(0,-.1,0),red=mat('#ff4b3a',{roughness:.25}),milk=mat('#fff3da',{roughness:.45}),gold=mat('#ffcf4a',{roughness:.3});add(rbox(1.75,.5,2,.2),red,0,-.52,0,g);add(rbox(1.5,.42,.5,.18),red,0,-.58,1.05,g);add(rbox(1.86,.14,1.9,.06),milk,0,-.28,-.05,g);for(const s of[-1,1]){add(sph(.15),mat('#fff3b0',{roughness:.2}),s*.45,-.5,1.28,g);for(const z of[-.72,.72])for(const[k,r,w]of[['#1d3527',.42,.3],['#fffdf5',.34,.34],['#ff8a2b',.14,.38]])add(cyl(r,r,w),k,s*1.0,-.72,z,g).rotation.z=Math.PI/2}
    add(rbox(1.15,1.05,1.05,.17),mat('#fffdf6',{roughness:.45}),0,.35,-.12,g);const w=add(new T.TorusGeometry(.26,.06,10,26),'#43200f',0,-.02,.62,g);w.rotation.x=-.9;add(cyl(.05,.05,.5),gold,.0,-.2,.7,g).rotation.x=-.9;add(rbox(1.2,.2,1.1,.09),red,0,.84,-.12,g);g.rotation.set(.16,-.42,.02);return face(g,0,.42,.43,.82)}};
// 스킨 이름(tofu_bee)이면 그 캐릭터를 만든 다음 입힌다. 모르는 스킨이면 기본 모습
function make(id){const look=MAKE[id.split('_')[0]]();if(Object.hasOwn(DRESS,id))DRESS[id](S.children.at(-1),{add,grp,rbox,sph,cyl,mat});return look}
// 스킨의 옷만 g에 얹는다(suit.js). 스킨이 아니면 false
export function dressInto(id,g,fine){if(!Object.hasOwn(DRESS,id))return false;low=!fine;try{DRESS[id](g,{add,grp,rbox,sph,cyl,mat});g.scale.setScalar(1);return true}finally{low=false}}
// 농장에서도 같은 재료와 캐릭터를 쓴다. f 안에서 add한 것을 한 묶음으로 돌려준다. 멀리서 작게 보여서 덜 촘촘하게 만든다
export{add,grp,rbox};
export function model(f,fine=false){const was=S,g=S=new T.Group();low=!fine;try{return[g,f()]}finally{S=was;low=false}}
export const character=(id,fine)=>model(()=>make(id),fine);
// 캐릭터마다 다른 몸짓: 말랑함, 뒤뚱거림, 도는 정도, 점프 높이
const WAY={tofu:{sq:1.35,wob:0,spin:0,hop:1},egg:{sq:.5,wob:1,spin:0,hop:.8},kimbap:{sq:.7,wob:.2,spin:1,hop:.9},pancake:{sq:1.2,wob:.35,spin:0,hop:.7},tteok:{sq:1.1,wob:.3,spin:0,hop:1.25},shrimp:{sq:.6,wob:.5,spin:0,hop:1.1,flap:1},mandu:{sq:1.4,wob:.45,spin:0,hop:1},fridge:{sq:1.9,wob:.25,spin:0,hop:.8},chef:{sq:1.1,wob:.2,spin:0,hop:1},pang:{sq:1,wob:.4,spin:0,hop:.95},tok:{sq:1.5,wob:.3,spin:0,hop:1.15},kart:{sq:.5,wob:.35,spin:0,hop:.8}};
let R,cam,MAX=600,raf=0,last=0;const all=new Set(),seen=new Map();
const io=new IntersectionObserver(es=>{for(const e of es){const a=seen.get(e.target);if(a)a.on=e.isIntersecting}wake()});
function boot(){if(R)return;const c=document.createElement('canvas');R=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true});R.setSize(MAX,MAX,false);R.setClearColor(0,0);cam=new T.PerspectiveCamera(30,1,.1,60);cam.position.set(0,.5,5.9);cam.lookAt(0,0,0)}
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(loop)}
document.addEventListener('visibilitychange',wake);
function loop(n){raf=0;const dt=Math.min(.05,(n-last)/1000||0);last=n;let busy=false;for(const a of[...all]){if(!a.el.isConnected){if((a.gone=(a.gone||0)+1)>60){all.delete(a);seen.delete(a.el);io.unobserve(a.el);a.dead=true;a.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}busy=true;continue}a.gone=0;if(a.on){a.tick(dt);if(!calm.matches||a.t<.3)busy=true}}if(busy&&!document.hidden)raf=requestAnimationFrame(loop)}
export function actor(el,id,mood='idle'){boot();
  const scene=S=new T.Scene();S.add(new T.HemisphereLight('#fff6e8','#f4e4da',2.3));const d=new T.DirectionalLight('#fff1d6',2.3);d.position.set(-4,7,6);S.add(d);const q=S.children.length,look=make(id),body=new T.Group();body.add(...S.children.slice(q));S.add(body);
  // 모자나 날개로 커진 스킨은 발은 그대로 두고 조금 줄여서 화면에 다 들어오게 한다
  if(id.includes('_')){const b=new T.Box3().setFromObject(body),k=Math.min(1,2.2/(b.max.y-b.min.y),1.55/Math.max(b.max.x,-b.min.x)),o=new T.Group();o.scale.setScalar(k);o.position.y=b.min.y*(1-k);o.add(body);S.add(o)}
  const w=WAY[id.split('_')[0]],ctx=el.getContext('2d');
  const a={el,scene,mood,on:false,t:0,h:-1,j:0,big:1,joy:0,wait:1+Math.random()*2,ph:Math.random()*6,
    hop(big=1){if(calm.matches){a.t=0;wake();return}if(a.h<0){a.h=0;a.big=big;a.joy=Math.max(a.joy,1.1)}},
    poke(){a.joy=1.5;a.j=.5;a.jv=0;if(calm.matches){a.t=0;wake()}else setTimeout(()=>a.hop(.8),190)},
    set(m){if(a.mood!=m){a.mood=m;a.t=0;wake()}},
    tick(dt){a.t+=dt;a.joy-=dt;const t=a.t+a.ph;let up=0,pre=0,u=0;
      if(a.h>=0){a.h+=dt/.62;const p=a.h;if(p<.2)pre=Math.sin(p/.2*Math.PI);else{u=(p-.2)/.8;up=Math.sin(cl(u,0,1)*Math.PI)*a.big*w.hop}if(p>=1){a.h=-1;a.jv=(a.jv||0)+4.6*a.big}}
      // 착지와 콕 찌르기의 말랑한 떨림
      a.jv=(a.jv||0)+(-230*a.j-9*(a.jv||0))*dt;a.j=cl(a.j+a.jv*dt,-.6,.6);
      if(a.mood=='happy'&&(a.wait-=dt)<0){a.wait=.5+Math.random()*.5;a.hop(.6)}else if(a.mood=='idle'&&(a.wait-=dt)<0){a.wait=2.6+Math.random()*3;a.hop(.45)}
      const m=calm.matches?0:1,sad=a.mood=='sad',br=Math.sin(t*(sad?2.2:5.2))*.02*m,sy=1+br+up*.07-pre*.15-a.j*.22*w.sq*m-(sad?.06:0);
      body.rotation.y=(Math.sin(t*1.7)*.2+(w.spin&&u?u*u*(3-2*u)*6.283:0))*m;body.rotation.z=(Math.sin(t*2.6)*.07*w.wob+Math.sin(t*9)*w.wob*.12*cl(a.joy,0,1)+(w.flap?Math.sin(t*20)*.07*(up>0?1:cl(a.joy,0,.4)):0))*m;body.rotation.x=sad?.16:0;
      look(sad?'sad':a.mood=='happy'||a.joy>0?'happy':'idle',(t%3.4)<.12&&m);
      const W=Math.min(MAX,Math.round(el.clientWidth*Math.min(devicePixelRatio||1,2)));if(!W)return;if(el.width!=W)el.width=el.height=W;
      R.setViewport(0,0,W,W);R.render(scene,cam);ctx.clearRect(0,0,W,W);ctx.drawImage(R.domElement,0,MAX-W,W,W,0,0,W,W);el.classList.add('live');
      el.style.transform=`translateY(${-up*15}%) scale(${1/Math.sqrt(sy)},${sy})`}};
  all.add(a);seen.set(el,a);io.observe(el);wake();return a}
