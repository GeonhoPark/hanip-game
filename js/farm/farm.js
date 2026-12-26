// 농장 화면. 3D 농장을 그리고, 심고 거두고 꾸민다. 규칙과 저장은 plan.js, 모양은 models.js에 있다.
// 같은 물건은 종류마다 한 번에 그린다(InstancedMesh). 그래서 물건이 늘어도 그리는 횟수는 거의 같다.
import * as T from '../../vendor/three.module.min.js';
import {createLook,createQuality,wants} from '../look.js';
import {shapes,friend} from './models.js';
import {createPlan,CROPS,THINGS,SIZE,MAX,span,josa} from './plan.js';
const H=SIZE/2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),PITCH=.68,FOV=30,TAN=Math.tan(FOV*Math.PI/360);
const PAL={tofu:'두부',egg:'계란',kimbap:'김밥',pancake:'팬케이크',tteok:'떡',shrimp:'새우',mandu:'만두',fridge:'푸딩',chef:'셰프 두부'};
const STAGE=o=>o.k!='field'?o.k:['soil','sprout','young',o.c][o.st||0];
const SVG=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const HTML=`<canvas id="fview" aria-label="내 농장. 끌어서 둘러보고 두 손가락으로 확대하거나 돌려요"></canvas>
<header><h1></h1><p class="fcoin" aria-label="동전"><i></i><b></b></p></header><p class="fhint" role="status"></p>
<nav aria-label="보기"><button class="fwhole" aria-label="전체 보기">${SVG('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')}</button><button class="fturn" aria-label="농장 돌리기">${SVG('M20 12a8 8 0 1 1-2.5-5.8M20 3v5h-5')}</button><button class="fnight" aria-label="밤으로 바꾸기">${SVG('M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z')}</button></nav>
<div class="fbar"><button class="go freap" hidden></button><button class="go fedit">꾸미기</button></div>
<section class="fseeds" aria-label="씨앗 고르기" hidden><div class="frow"><strong>무엇을 심을까요?</strong><button class="mini2 fclose">닫기</button></div><div class="ftray"></div></section>
<section class="fdeco" aria-label="꾸미기" hidden><div class="frow"><strong></strong><button class="mini2 fspin">돌리기</button><button class="mini2 fkeep">가방에 넣기</button></div><div class="ftray"></div><button class="go fdone">다 꾸몄어요</button></section>`;

export function mount(el,{store,nick,pals:want=[],clock}){
  el.innerHTML=HTML;const $=q=>el.querySelector(q),off=new AbortController(),on=(t,e,f,o)=>t.addEventListener(e,f,{signal:off.signal,...o}),plan=createPlan(store,clock),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,C=$('#fview');
  $('h1').textContent=nick+'네 농장';let hush=0;const say=(t,ms=4500)=>{$('.fhint').textContent=t;$('.fhint').hidden=!t;clearTimeout(hush);if(t&&ms)hush=setTimeout(()=>{$('.fhint').hidden=true},ms)};
  let R;try{R=new T.WebGLRenderer({canvas:C,antialias:true,powerPreference:'high-performance'})}catch(e){console.warn(e);say('이 기기에서는 3D 농장을 열 수 없어요',0);return{destroy(){off.abort();clearTimeout(hush);el.replaceChildren()}}}
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1,1,400),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight('#fff6e8','#cfe6b0',1);sun.position.set(-6,26,19);sun.castShadow=true;S.add(sun,sun.target,hemi);
  const L=createLook(R,S,sun,hemi,'farm');L.reach(2);
  // ---- 땅
  const slab=(w,h,c,y)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,w),new T.MeshStandardMaterial({color:c,roughness:.9}));m.position.y=y;S.add(m)};slab(SIZE+1.4,.7,'#ecd29a',-.4);slab(SIZE+.5,1,'#a8683a',-1.1);
  const flat=(w,m)=>{const o=new T.Mesh(new T.PlaneGeometry(w,w),m);o.rotation.x=-Math.PI/2;S.add(o);return o};
  flat(SIZE,new T.MeshStandardMaterial({map:L.paint(128,128,(u,v)=>(u<.5)==(v<.5)?[169,216,106]:[158,207,95],H,H),roughness:.95})).receiveShadow=true;
  const grid=new T.GridHelper(SIZE,SIZE,'#fffef8','#fffef8');grid.position.y=.02;grid.material.transparent=true;grid.material.opacity=.55;grid.visible=false;S.add(grid);
  const mark=flat(1,new T.MeshBasicMaterial({color:'#ffc93d',transparent:true,opacity:.6,depthWrite:false,depthTest:false}));mark.renderOrder=3;mark.visible=false;
  // ---- 물건
  const G=shapes(),M={},mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.62}),bulb=new T.MeshBasicMaterial({color:'#fff3c4'}),coinMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.35,emissive:'#7a4a00',emissiveIntensity:.5}),Q=new T.Object3D();
  for(const k in G){const m=M[k]=new T.InstancedMesh(G[k],k=='bulb'?bulb:k=='coin'?coinMat:mat,MAX);m.count=0;m.list=[];m.castShadow=!['bulb','path','coin'].includes(k);m.receiveShadow=k!='bulb'&&k!='coin';S.add(m)}
  const glow=new T.InstancedMesh(new T.PlaneGeometry(4.4,4.4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:L.paint(64,64,(u,v)=>{const d=1-cl(Math.hypot(u-.5,v-.5)*2,0,1);return[255,205,110,255*d*d]}),transparent:true,depthWrite:false,blending:T.AdditiveBlending}),MAX);glow.count=0;glow.renderOrder=2;S.add(glow);
  const pop=new Map(),SOLID=Object.keys(G).filter(k=>!['bulb','blades','coin'].includes(k));let drag=null,sel=0,editing=false,hand='',night=false,dirty=true,spin=0;
  const mid=(k,x,y)=>[x+THINGS[k].n/2-H,y+THINGS[k].n/2-H],spot=o=>drag&&drag.id==o.id?[...mid(o.k,drag.x,drag.y),.3]:[...mid(o.k,o.x,o.y),0];
  function place(now){let again=false;const c={};for(const k in M)c[k]=0;
    for(const o of plan.items){const[x,z,y]=spot(o),t0=pop.get(o.id);let s=1;if(t0){const t=(now-t0)/380;if(t>=1)pop.delete(o.id);else{s=1+Math.sin(t*9.4)*.22*(1-t);again=true}}
      Q.position.set(x,y,z);Q.rotation.set(0,o.r*Math.PI/2,0);Q.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));Q.updateMatrix();const k=STAGE(o),m=M[k];m.list[c[k]]=o.id;m.setMatrixAt(c[k]++,Q.matrix);
      if(o.k=='lamp'){M.bulb.setMatrixAt(c.bulb,Q.matrix);Q.position.y=.06;Q.scale.setScalar(1);Q.updateMatrix();glow.setMatrixAt(c.bulb++,Q.matrix)}}
    for(const k in M){if(k=='blades'||k=='coin')continue;M[k].count=c[k];M[k].instanceMatrix.needsUpdate=true;if(c[k])M[k].computeBoundingSphere()}
    glow.count=c.bulb;glow.instanceMatrix.needsUpdate=true;if(c.bulb)glow.computeBoundingSphere();dirty=again}
  // 늘 움직이는 것: 풍차 날개, 거둘 밭 위의 동전
  const moving=(k,l,f)=>{const m=M[k];l.forEach((o,i)=>{Q.scale.setScalar(1);f(o,...spot(o));Q.updateMatrix();m.setMatrixAt(i,Q.matrix)});Q.rotation.order='XYZ';m.count=l.length;m.instanceMatrix.needsUpdate=true;if(l.length)m.computeBoundingSphere()};
  function spinAll(now){moving('blades',plan.items.filter(o=>o.k=='windmill'),(o,x,z,y)=>{const a=o.r*Math.PI/2;Q.position.set(x+Math.sin(a)*.64,1.7+y,z+Math.cos(a)*.64);Q.rotation.set(0,a,spin,'YXZ')});
    moving('coin',editing?[]:plan.items.filter(o=>o.st==3),(o,x,z)=>{Q.position.set(x,1.5+(calm?0:Math.sin(now/300+o.id)*.12),z);Q.rotation.set(0,V.a+(calm?0:Math.sin(now/500)*.6),0)})}

  // ---- 화면 글자와 버튼
  let ripe=-1;function grow(){let n=0,ch=false;for(const o of plan.items)if(o.k=='field'){const s=plan.stage(o);if(s!=o.st){Object.defineProperty(o,'st',{value:s,writable:true,configurable:true,enumerable:false});ch=true}if(s==3)n++}if(ch)dirty=true;if(n!=ripe){ripe=n;$('.freap').hidden=n<2;$('.freap').textContent=`모두 거두기 ${n}`}}
  const coins=()=>{$('.fcoin b').textContent=plan.coins.toLocaleString();for(const b of trays)b.draw()},hop=id=>{pop.set(id,performance.now());dirty=true},trays=[];
  const changed=()=>{grow();dirty=true;coins();settle()};
  function choose(id){sel=id||0;const o=plan.get(sel);$('.fdeco strong').textContent=o?THINGS[o.k].name:'무엇을 놓을까요?';$('.fspin').hidden=!o;$('.fkeep').hidden=!o||!THINGS[o.k].cost}
  function seeds(open,id=0){$('.fseeds').hidden=!open;$('.fbar').hidden=open;sel=open?id:0;if(!open)hand='';for(const b of trays)b.draw()}
  function sow(id,c){const why=plan.plant(id,c);if(why){say(why=='동전이 모자라요'?`동전이 ${CROPS[c].cost}개 필요해요. 콩은 공짜로 심을 수 있어요`:why);return}hand=c;hop(id);changed();const more=plan.items.some(o=>o.k=='field'&&!o.c);say(`${josa(CROPS[c].name,'을','를')} 심었어요. ${span(CROPS[c].min*60e3)} 뒤에 자라요`+(more?'. 다른 빈 밭도 눌러 보세요':''));if(!more)seeds(false);else sel=0}
  function deco(v){editing=v;el.classList.toggle('deco',v);$('.fdeco').hidden=!v;seeds(false);$('.fbar').hidden=v;grid.visible=v;$('h1').textContent=v?'농장 꾸미기':nick+'네 농장';choose(0);say(v?'물건을 끌어서 옮겨 보세요':'멋진 농장이 됐어요!');wide=false;Object.assign(W,near())}
  function add(k){let b=null;const n=THINGS[k].n,cx=W.x+H,cy=W.z+H;for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(plan.free(k,x,y)){const d=Math.hypot(x+n/2-cx,y+n/2-cy);if(!b||d<b[0])b=[d,x,y]}
    const why=b?plan.add(k,b[1],b[2]):'빈 땅이 없어요. 다른 것을 먼저 치워 주세요';if(why)return say(why);const o=plan.items.at(-1);choose(o.id);hop(o.id);changed();say(`${josa(THINGS[k].name,'을','를')} 놓았어요. 끌어서 옮겨 보세요`)}
  $('.fedit').onclick=()=>deco(true);$('.fdone').onclick=()=>deco(false);$('.fclose').onclick=()=>seeds(false);
  $('.freap').onclick=()=>{let n=0;for(const o of plan.items)if(o.c){const c=plan.harvest(o.id);if(c){n+=c;hop(o.id)}}changed();if(n)say(`모두 거뒀어요! 동전 +${n}`)};
  $('.fspin').onclick=()=>{plan.turn(sel);hop(sel)};$('.fkeep').onclick=()=>{const why=plan.keep(sel);if(why)return say(why);choose(0);changed();say('가방에 넣었어요. 언제든 다시 꺼낼 수 있어요')};
  $('.fwhole').onclick=()=>{wide=!wide;Object.assign(W,wide?far():near())};$('.fturn').onclick=()=>{W.a+=Math.PI/2};$('.fnight').onclick=()=>dusk(!night);
  function dusk(v){night=v;$('.fnight').setAttribute('aria-label',v?'낮으로 바꾸기':'밤으로 바꾸기');$('.fnight').classList.toggle('on',v);S.background=new T.Color(v?'#23406b':'#8ed8e8');sun.color.set(v?'#9db8ff':'#fff0da');sun.intensity=v?.9:3.5;hemi.intensity=v?.35:.3;S.environmentIntensity=v?.16:.36;glow.visible=v;bulb.color.set(v?'#ffe9a0':'#fff3c4')}
  // 가방과 씨앗 그림은 실제 3D 모양을 찍어서 쓴다
  function trayOf(){const w=144;R.setPixelRatio(1);R.setSize(w,w,false);R.setClearColor('#dff0b8');const s=new T.Scene(),c=new T.PerspectiveCamera(26,1,.1,50),l=new T.DirectionalLight('#fff0da',3),m2=new T.MeshStandardMaterial({vertexColors:true,roughness:.62});l.position.set(-2,5,4);s.add(l,new T.HemisphereLight('#fff','#dfe8c8',1.4));
    const shot=k=>{const m=new T.Group();m.add(new T.Mesh(G[k],m2));if(k=='lamp')m.add(new T.Mesh(G.bulb,bulb));if(k=='windmill'){const b=new T.Mesh(G.blades,m2);b.position.set(0,1.7,.64);m.add(b)}s.add(m);G[k].computeBoundingSphere();const o=G[k].boundingSphere,d=o.radius*4.9;c.position.set(d*.45,o.center.y+d*.5,d*.74);c.lookAt(0,o.center.y,0);R.render(s,c);s.remove(m);return C.toDataURL()};
    const tile=(box,k,name,go,draw)=>{const b=document.createElement('button'),i=new Image(),n=document.createElement('span'),q=document.createElement('small');b.type='button';b.dataset.k=k;i.alt='';i.src=shot(k);i.draggable=false;n.textContent=name;b.append(i,n,q);b.onclick=go;b.draw=()=>draw(b,q);box.append(b);trays.push(b)};
    for(const k in CROPS){const c=CROPS[k];tile($('.fseeds .ftray'),k,c.name,()=>{hand=k;const o=plan.get(sel);if(o?.k=='field'&&!o.c)sow(sel,k);else say('심을 빈 밭을 눌러 주세요');for(const b of trays)b.draw()},(b,q)=>{q.textContent=`${span(c.min*60e3)} · +${c.pay}`;b.title=c.cost?`씨앗 ${c.cost}`:'씨앗 공짜';b.setAttribute('aria-pressed',hand==k);b.classList.toggle('poor',plan.coins<c.cost)});
      const f=document.createElement('em');f.textContent=c.cost?c.cost:'공짜';$('.fseeds .ftray').lastChild.append(f)}
    for(const k of['tree','flower','fence','path','lamp','field','pond','windmill']){tile($('.fdeco .ftray'),k=='field'?'soil':k,THINGS[k].name,()=>add(k),(b,q)=>{const n=plan.bag[k]||0;q.textContent=n?`가방에 ${n}개`:`동전 ${THINGS[k].cost}`;q.classList.toggle('own',!!n);b.classList.toggle('poor',!n&&plan.coins<THINGS[k].cost)})}m2.dispose()}

  // ---- 캐릭터: 빈 칸과 돌길을 콩콩 뛰어다닌다. 최근에 한 게임의 친구들이 놀러 온다
  const pals=[...new Set(['tofu',...want,'egg','pancake','mandu'])].filter(k=>PAL[k]).slice(0,5).map((id,i)=>{const f=friend(id),m=new T.Mesh(f[0],mat);m.castShadow=m.receiveShadow=true;S.add(m);const[x,y]=[[9,9],[12,8],[8,12],[13,13],[11,7]][i];return{id,f,m,x,y,fx:x,fy:y,t:1,wait:1+i*.7,joy:0,a:.5,ph:i}});
  const walk=(x,y)=>{if(x<0||y<0||x>=SIZE||y>=SIZE)return false;const o=plan.at(x,y);return!o||o.k=='path'},busy=(p,x,y)=>pals.some(q=>q!=p&&q.x==x&&q.y==y);
  // 서 있던 자리에 물건이 놓이면 가까운 빈 칸으로 비켜난다
  function settle(){for(const p of pals){if(walk(p.x,p.y))continue;let b=null;for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(walk(x,y)&&!busy(p,x,y)){const d=Math.hypot(x-p.x,y-p.y);if(!b||d<b[0])b=[d,x,y]}if(b){p.fx=p.x;p.fy=p.y;[,p.x,p.y]=b;p.t=0}}}
  function step(p,dt,now){p.joy-=dt;if(p.t>=1&&(p.wait-=dt)<0&&!calm){const o=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>walk(p.x+a,p.y+b)&&!busy(p,p.x+a,p.y+b));p.wait=.15+Math.random()*(Math.random()<.4?3:.5);p.fx=p.x;p.fy=p.y;if(o.length){const[a,b]=o[Math.floor(Math.random()*o.length)];p.x+=a;p.y+=b;p.t=0;p.goal=Math.atan2(a,b)}}
    p.t=Math.min(1,p.t+dt/.5);const u=p.t,up=Math.sin(u*Math.PI)*(p.joy>0?.9:.4),e=u*u*(3-2*u);let d=(p.t<1&&p.goal!=null&&p.joy<=0?p.goal:p.wait>.35||p.joy>0?V.a-.3:p.a)-p.a;d=Math.atan2(Math.sin(d),Math.cos(d));p.a+=d*Math.min(1,dt*9);const s=1+(calm?0:Math.sin(now/190+p.ph)*.025)+up*.12;
    p.m.position.set(p.fx+(p.x-p.fx)*e+.5-H,up+.02,p.fy+(p.y-p.fy)*e+.5-H);p.m.rotation.y=p.a+.3;p.m.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));p.m.geometry=p.f[p.joy>0?2:!calm&&(now/1000+p.ph)%3.4<.12?1:0]}

  // ---- 카메라
  let W0=1,H0=1,wide=false,sharp=2;const V={x:0,z:0,d:34,a:.7},W={...V};
  const near=()=>({x:-.4,z:.8,d:cl(20/Math.min(1,W0/H0*1.35),24,46),a:W.a}),far=()=>({x:0,z:0,d:cl(18/TAN/1.12/Math.min(1,W0/H0),64,190),a:W.a}),bound=()=>{W.x=cl(W.x,-H,H);W.z=cl(W.z,-H,H);W.d=cl(W.d,12,190)};
  function size(){W0=innerWidth;H0=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,sharp));R.setSize(W0,H0,false);cam.aspect=W0/H0;cam.setViewOffset(W0,H0,0,H0*.08,W0,H0);cam.updateProjectionMatrix()}
  function camera(dt){const k=1-Math.exp(-dt*12);for(const i in V)V[i]+=(W[i]-V[i])*k;const h=Math.cos(PITCH)*V.d;cam.position.set(V.x+Math.sin(V.a)*h,Math.sin(PITCH)*V.d,V.z+Math.cos(V.a)*h);cam.near=V.d*.3;cam.far=V.d+60;cam.updateProjectionMatrix();cam.lookAt(V.x,0,V.z);cam.updateMatrixWorld()}

  // ---- 손가락: 한 손가락은 둘러보기나 물건 옮기기, 두 손가락은 확대와 돌리기
  const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0),pt=new T.Vector2(),hp=new T.Vector3(),fingers=new Map();let g=null;
  const aim=(X,Y)=>{pt.set(X/W0*2-1,1-Y/H0*2);ray.setFromCamera(pt,cam)},floor=(X,Y)=>{aim(X,Y);return ray.ray.intersectPlane(ground,hp)?{x:hp.x+H,y:hp.z+H}:null};
  function pick(X,Y){aim(X,Y);const h=ray.intersectObjects([...pals.map(p=>p.m),...SOLID.map(k=>M[k]).filter(m=>m.count)],false)[0];if(h){const p=pals.find(p=>p.m==h.object);return p?{pal:p}:{id:h.object.list[h.instanceId]}}const f=floor(X,Y);return{id:f&&plan.at(Math.floor(f.x),Math.floor(f.y))?.id}}
  const pair=()=>{const[a,b]=[...fingers.values()];return{l:Math.hypot(a[0]-b[0],a[1]-b[1]),r:Math.atan2(b[1]-a[1],b[0]-a[0])}};
  on(C,'pointerdown',e=>{try{C.setPointerCapture(e.pointerId)}catch{}if(fingers.size>1)return;fingers.set(e.pointerId,[e.clientX,e.clientY]);
    if(fingers.size==1){const h=pick(e.clientX,e.clientY),f=floor(e.clientX,e.clientY),o=plan.get(h.id);g={X:e.clientX,Y:e.clientY,h,moved:false,turn:e.button==2||e.shiftKey,a:W.a};if(o&&f){g.dx=f.x-o.x;g.dy=f.y-o.y}}else{if(drag){drag=null;dirty=true}g={two:pair(),d:W.d,a:W.a}}});
  on(C,'pointermove',e=>{const q=fingers.get(e.pointerId);if(!q)return;const px=e.clientX-q[0],py=e.clientY-q[1];fingers.set(e.pointerId,[e.clientX,e.clientY]);if(!g)return;
    if(g.two){if(fingers.size<2)return;const p=pair();W.d=g.d*g.two.l/Math.max(20,p.l);const r=p.r-g.two.r;W.a=g.a+Math.atan2(Math.sin(r),Math.cos(r));bound();return}
    if(!g.moved&&Math.hypot(e.clientX-g.X,e.clientY-g.Y)<7)return;g.moved=true;if(g.turn){W.a=g.a-(e.clientX-g.X)*.008;return}
    const o=editing&&plan.get(g.h.id);if(o){const f=floor(e.clientX,e.clientY);if(!f)return;const m=SIZE-THINGS[o.k].n,x=cl(Math.round(f.x-g.dx),0,m),y=cl(Math.round(f.y-g.dy),0,m);drag={id:o.id,x,y,ok:plan.free(o.k,x,y,o.id)};if(sel!=o.id)choose(o.id);dirty=true;return}
    const s=2*TAN*V.d/H0,dx=-px*s,dz=-py*s/Math.sin(PITCH);W.x+=Math.cos(V.a)*dx+Math.sin(V.a)*dz;W.z+=-Math.sin(V.a)*dx+Math.cos(V.a)*dz;bound();V.x=W.x;V.z=W.z});
  function lift(e){if(!fingers.delete(e.pointerId))return;const G0=g;g=null;if(fingers.size||!G0||G0.two)return;
    if(drag){const d=drag,up=e.type=='pointerup';drag=null;dirty=true;if(!up)return;const o=plan.get(d.id);if(o.x==d.x&&o.y==d.y)return;const why=plan.move(d.id,d.x,d.y);if(!why){hop(d.id);settle()}say(why||'좋아요! 자리를 옮겼어요');return}
    if(!G0.moved&&e.type=='pointerup')tap(G0.h)}
  on(C,'pointerup',lift);on(C,'pointercancel',lift);on(C,'contextmenu',e=>e.preventDefault());on(C,'wheel',e=>{e.preventDefault();W.d*=Math.exp(e.deltaY*.0015);bound()},{passive:false});
  function tap({pal,id}){if(pal){pal.joy=1.6;if(pal.t>=1){pal.fx=pal.x;pal.fy=pal.y;pal.t=0}say(PAL[pal.id]+': 안녕!');return}
    const o=plan.get(id);if(editing){choose(id);if(o)hop(id);return}
    if(o?.k!='field'){if(!$('.fseeds').hidden)seeds(false);if(o)hop(id);if(o?.k=='house')say(nick+'네 집이에요');return}
    hop(id);if(o.c){const c=CROPS[o.c],n=plan.harvest(id);if(n){changed();say(`${josa(c.name,'을','를')} 거뒀어요! 동전 +${n}`)}else say(`${josa(c.name,'이','가')} 자라는 중이에요. ${span(plan.left(o))} 남았어요`);return}
    if(hand)sow(id,hand);else{seeds(true,id);say('')}}

  // ---- 반복. 8초 동안 만지지 않으면 배터리를 아끼려고 절반만 그린다
  let raf=0,last=0,touched=performance.now(),tick=0,skip=false,shown=false;const awake=()=>{touched=performance.now()};for(const n of['pointerdown','pointermove','keydown','wheel'])on(window,n,awake,{passive:true,capture:true});on(window,'resize',()=>{size();awake()});on(document,'visibilitychange',()=>{last=0;awake()});
  const Qy=createQuality(store,q=>{sharp=[2,1.6,1.25][q];L.level(q);sun.castShadow=q<2;size()});
  function frame(now){raf=requestAnimationFrame(frame);const idle=!editing&&now-touched>8000;if(idle&&(skip=!skip))return;const ms=last?now-last:0;last=now;const dt=Math.min(.05,ms/1000);if(!idle&&shown)Qy.frame(ms);
    if((tick-=ms)<=0){tick=1000;grow()}camera(dt);if(!calm)spin+=dt*1.1;if(dirty)place(now);spinAll(now);for(const p of pals)step(p,dt,now);
    const o=plan.get(drag?.id||sel);mark.visible=!!o&&(editing||!o.c);if(mark.visible){const n=THINGS[o.k].n,[x,z]=mid(o.k,drag?.x??o.x,drag?.y??o.y);mark.position.set(x,.03,z);mark.scale.set(n,n,1);mark.material.color.set(drag&&!drag.ok?'#ff3d2a':'#ffc93d')}
    R.render(S,cam);shown=true}
  trayOf();const hour=new Date().getHours();dusk(hour<6||hour>=19);if(!wants(store)){sharp=1.25;sun.castShadow=false}size();Object.assign(W,near());Object.assign(V,W);const fresh=!store.get('farm-seen');store.set('farm-seen','1');plan.save();changed();choose(0);
  say(ripe?(fresh?'나만의 농장이에요! 동전이 떠 있는 콩밭을 눌러 거둬 보세요':'다 자란 밭이 있어요. 눌러서 거둬 보세요'):'어서 와요! 빈 밭을 누르면 씨앗을 심을 수 있어요',fresh?9000:4500);
  raf=requestAnimationFrame(frame);
  window.myFarm={plan,pals,W,V,info:R.info,get editing(){return editing},project(x,y){const v=new T.Vector3(x-H,.1,y-H).project(cam);return[(v.x+1)/2*W0,(1-v.y)/2*H0]}};
  return{gift:()=>changed(),destroy(){cancelAnimationFrame(raf);clearTimeout(hush);off.abort();S.traverse(o=>{o.dispose?.();o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});for(const p of pals)for(const f of p.f)f.dispose();L.dispose();R.dispose();R.forceContextLoss();delete window.myFarm;el.classList.remove('deco');el.replaceChildren()}}}
