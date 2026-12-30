// 한입 비행대: 붕어빵이 팥알을 쏘며 심술 난 주방 도구들을 물리친다. 규칙은 war.js, 적의 모습은 foes.js, 아래 풍경은 land.js
import {tr} from '../../js/lang.js';
import {createGame,T,cl,ease,seg} from '../../js/kit.js';
import {createParts} from '../../js/parts.js';
import {character} from '../../js/chars.js';
import {dressed} from '../../js/suit.js';
import {bake} from '../../js/bake.js';
import {createWar,W,EDGE,SUPER} from './war.js';
import {STAGES,NAME,LAST} from './stages.js';
import {createLobby} from './lobby.js';
import {createFoes} from './foes.js';
import {createLand} from './land.js';
const FAR=60;
export const mount=(root,env)=>createGame(root,env,{id:'bung',title:tr('한입 비행대'),bg:'#8fd3f5',ground:'#9ad672',rich:true,sharp:3,sunAt:[-5,9,15],film:{foc:[60,140],soft:0,dark:'#eef0ff',light:'#fffaf0',glow:.8,edge:.25,most:31e5},lives:3,life:['#f6b25c','#c9772a','50%'],endLen:3.4,camSpeed:7,
 how:[tr('화면을 끌면 날아요. 팥알은 저절로 나가요.'),tr('위험하면 필살기로 모두 쓸어버려요!')],
 ranks:[[0,tr('갓 구운 붕어빵')],[1500,tr('하늘을 나는 붕어빵')],[5000,tr('비행대원')],[12000,tr('비행대장')],[25000,tr('하늘의 영웅')],[50000,tr('전설의 붕어빵')]]},G=>{
 const{S,sfx,tone,hiss,calm,cam}=G,K=createParts(G,'bung'),land=createLand(G,K),foes=createFoes(G,K),lobby=createLobby({root,store:env.store,changed:i=>{if(G.mode=='menu')land.reset(i)}});
 Object.assign(G.sun.shadow.camera,{left:-15,right:15,top:17,bottom:-17,near:1,far:60});G.sun.shadow.camera.updateProjectionMatrix();
 // ---- 붕어빵
 const hero=G.group(0,0,0),[fish,look]=character(dressed('bung'),true);{const f=[];fish.traverse(o=>{if(o.name=='face')f.push(o)});bake(fish,f);fish.traverse(o=>{if(o.isMesh)o.castShadow=true})}const body=G.group(0,0,0,hero);body.add(fish);fish.position.y+=.42;const SC=.72;body.scale.setScalar(SC);
 const spot=new T.Mesh(new T.CircleGeometry(.13,24),G.glow('#fff',{transparent:true,depthTest:false,opacity:.95}));spot.renderOrder=22;const rim=new T.Mesh(new T.RingGeometry(.13,.2,24),G.glow('#ff2f55',{transparent:true,depthTest:false}));rim.renderOrder=22;S.add(spot,rim);
 // 꼬마 붕어빵 둘
 const kids=[-1,1].map(()=>{const[c]=character('bung',false);bake(c);const g=G.group(0,0,0);g.add(c);g.scale.setScalar(.3);g.visible=false;return g});
 // 황금 붕어빵 떼: 필살기
 const gold=(()=>{const[c]=character('bung',false),m=G.mat('#ffd200',{roughness:.3,metalness:.35,emissive:'#a87800',emissiveIntensity:.4});c.traverse(o=>{if(o.isMesh)o.material=m});bake(c);const mesh=c.children.find(o=>o.isMesh);c.updateMatrixWorld(true);const n=18,im=new T.InstancedMesh(mesh.geometry,m,n);im.frustumCulled=false;im.visible=false;S.add(im);return{im,n}})();
 // ---- 총알과 반짝임: 그림 한 장을 여러 번 그린다. 늘 맨 위에 그려서 무엇에도 가리지 않는다
 const draw=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t},M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),Z=new T.Vector3(),C=new T.Color();
 function swarm(n,w,h,t,order,o={}){const im=new T.InstancedMesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,...o}),n);im.frustumCulled=false;im.renderOrder=order;im.count=0;S.add(im);let i=0;return{im,begin(){i=0},put(x,y,z,a,s,sy=s){if(i<n)im.setMatrixAt(i++,M.compose(P.set(x,y,z),Q.setFromEuler(E.set(0,0,a)),Z.set(s,sy,1)))},tint(c,k){im.setColorAt(i-1,C.set(c).multiplyScalar(k))},end(){im.count=i;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}}}
 const rad=(g,x,y,r,...st)=>{const e=g.createRadialGradient(x,y,0,x,y,r);st.forEach(([a,c])=>e.addColorStop(a,c));g.fillStyle=e;g.fillRect(x-r,y-r,r*2,r*2)};
 const orb=(a,b,c)=>draw(128,128,g=>{rad(g,64,64,64,[0,c],[.55,c],[1,c.slice(0,7)+'00']);g.beginPath();g.arc(64,64,37,0,7);g.fillStyle=b;g.fill();g.beginPath();g.arc(64,64,31,0,7);g.fillStyle=a;g.fill();g.beginPath();g.arc(64,64,20,0,7);g.fillStyle='#fff';g.fill()});
 const bean=draw(96,160,g=>{g.filter='blur(7px)';g.fillStyle='#ffb45ad0';g.beginPath();g.ellipse(48,84,24,56,0,0,7);g.fill();g.filter='none';const e=g.createLinearGradient(20,0,76,0);e.addColorStop(0,'#8a1f2c');e.addColorStop(.45,'#ff5a4a');e.addColorStop(1,'#a5202e');g.fillStyle=e;g.beginPath();g.ellipse(48,72,19,42,0,0,7);g.fill();g.lineWidth=5;g.strokeStyle='#fff0c8';g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(41,56,5,14,.15,0,7);g.fill()});
 const mine=swarm(150,.5,.84,bean,12),shot=[swarm(300,.86,.86,orb('#ff4a2a','#6a0f14','#ff8a3cb0'),20),swarm(300,.9,.9,orb('#b04aff','#34105e','#c58affb0'),20),
  swarm(60,1,1,draw(160,160,g=>{g.shadowColor='#ff7a2a';g.shadowBlur=16;g.fillStyle='#8a3d10';g.beginPath();g.roundRect(24,24,112,112,34);g.fill();g.shadowBlur=0;g.fillStyle='#f6b45a';g.beginPath();g.roundRect(33,33,94,94,28);g.fill();g.fillStyle='#ffe9b8';g.beginPath();g.roundRect(44,44,72,72,22);g.fill()}),20)];
 const star=draw(128,128,g=>{rad(g,64,64,62,[0,'#fff'],[.3,'#fffc'],[1,'#fff0'])}),hoop=draw(256,256,g=>{g.lineWidth=16;g.strokeStyle='#fff';g.filter='blur(3px)';g.beginPath();g.arc(128,128,108,0,7);g.stroke()}),puffT=draw(128,128,g=>{for(const[x,y,r]of[[64,60,40],[40,72,28],[88,74,28],[62,86,30]])rad(g,x,y,r,[0,'#ffff'],[.7,'#fffd'],[1,'#fff0'])});
 const sparks=swarm(170,1,1,star,14,{blending:T.AdditiveBlending}),rings=swarm(24,1,1,hoop,13,{blending:T.AdditiveBlending}),puffs=swarm(110,1,1,puffT,6),beads=swarm(80,.46,.46,draw(96,96,g=>{rad(g,48,48,48,[0,'#ffe9a0'],[.55,'#ffd05ab0'],[1,'#ffd05a00']);g.fillStyle='#fff';g.strokeStyle='#e08a1a';g.lineWidth=5;g.lineJoin='round';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?15:32;g.lineTo(48+Math.cos(a)*r,48+Math.sin(a)*r)}g.closePath();g.fillStyle='#ffdf4a';g.fill();g.stroke()}),11),lanes=swarm(8,1,1,draw(128,128,g=>{const e=g.createLinearGradient(0,0,128,0);e.addColorStop(0,'#ff3b2400');e.addColorStop(.2,'#ff3b2426');e.addColorStop(.8,'#ff3b2426');e.addColorStop(1,'#ff3b2400');g.fillStyle=e;g.fillRect(0,0,128,128);g.lineJoin=g.lineCap='round';for(const[w,c]of[[25,'#7a0f0aa0'],[15,'#ff4a2e']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(40,44);g.lineTo(64,70);g.lineTo(88,44);g.stroke()}}),5),
  // 곧 내려올 것의 그림. 줄의 위쪽 끝에서 깜빡인다
  signs=['fork','fire'].map(k=>swarm(8,1,1,draw(160,160,g=>{g.lineJoin=g.lineCap='round';g.beginPath();g.moveTo(80,14);g.lineTo(150,136);g.lineTo(10,136);g.closePath();g.lineWidth=16;g.strokeStyle='#7a0f0a';g.stroke();g.fillStyle='#ffd23a';g.fill();g.lineWidth=6;g.strokeStyle='#fff3c0';g.stroke();g.translate(80,96);if(k=='fork'){g.strokeStyle='#5a1a10';g.lineWidth=8;g.beginPath();g.moveTo(0,-38);g.lineTo(0,-6);for(const x of[-14,0,14]){g.moveTo(x,-4);g.lineTo(x,24)}g.moveTo(-14,-4);g.lineTo(14,-4);g.stroke()}else{g.fillStyle='#e8341c';g.beginPath();g.moveTo(0,-42);g.bezierCurveTo(8,-20,28,-12,24,12);g.bezierCurveTo(20,32,-20,32,-24,12);g.bezierCurveTo(-26,-4,-12,-8,0,-42);g.fill();g.fillStyle='#fff0a0';g.beginPath();g.ellipse(0,14,9,12,0,0,7);g.fill()}}),21));
 const fx=[];const pop=(k,x,y,o)=>{if(fx.length<260)fx.push({k,x,y,z:.3,vx:0,vy:0,l:0,t:.4,s:1,g:0,c:'#fff',...o})};
 function burst(x,y,s,c='#ffb03a'){pop('ring',x,y,{t:.42,s:s*2.6,g:1,c});pop('spark',x,y,{t:.2,s:s*3,c:'#fff6d8'});const n=calm?4:7;for(let i=0;i<n;i++){const a=i/n*6.28+Math.random(),v=(2+Math.random()*4)*s;pop('spark',x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.35+Math.random()*.25,s:.45*s,c:i%2?c:'#fff0b0'});if(i<4)pop('puff',x,y,{vx:Math.cos(a)*v*.4,vy:Math.sin(a)*v*.4+.8,t:.6,s:s*.9,g:.7})}}
 function effects(dt){sparks.begin();rings.begin();puffs.begin();for(let i=fx.length;i--;){const q=fx[i];q.l+=dt;if(q.l>=q.t){fx.splice(i,1);continue}q.x+=q.vx*dt;q.y+=q.vy*dt;const u=q.l/q.t;if(q.k=='ring'){rings.put(q.x,q.y,q.z,0,q.s*(.2+.8*ease(u)));rings.tint(q.c,(1-u)*.9)}else if(q.k=='puff')puffs.put(q.x,q.y,-.6,q.x*3,q.s*(.5+u*q.g)*(1-u*u));else{sparks.put(q.x,q.y,q.z,0,q.s*(1-u*u));sparks.tint(q.c,1-u*.4)}}sparks.end();rings.end();puffs.end()}
 // ---- 떨어지는 아이템: items.js의 그림을 그대로 쓴다
 const drops=new Map();const icon=k=>G.badge(k,1.35);
 // ---- 필살기 단추
 const btn=document.createElement('button');btn.id='boom';btn.type='button';btn.setAttribute('aria-label',tr('필살기'));btn.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3c8 5 12 11 12 18 0 6-4 11-8 15l5 8-9-3-9 3 5-8c-4-4-8-9-8-15 0-7 4-13 12-18z" fill="#ffd23a" stroke="#7a3a08" stroke-width="3" stroke-linejoin="round"/><path d="M17 25q3.500 4 7 0 3.500 4 7 0M20 31q2 3 4 0 2 3 4 0" fill="none" stroke="#c9772a" stroke-width="2.500" stroke-linecap="round"/><circle cx="19.500" cy="16" r="2.300" fill="#2b1512"/><circle cx="28.500" cy="16" r="2.300" fill="#2b1512"/></svg><b></b>`;document.getElementById('hud').append(btn);const cnt=btn.querySelector('b');btn.onpointerdown=e=>{e.preventDefault();e.stopPropagation();boom()};btn.onclick=e=>{if(!e.detail)boom()};btn.oncontextmenu=e=>e.preventDefault();
 let w=createWar(G.rand,()=>G.D),rain=0,rainT=0,shownStock=-1,bossM=null,unit=.03,hop=0,cheer=0,flash=0,blink=0,last=null,best=0,downs=0,trail=0,chain=0;
 function boom(){if(G.mode!='play'||G.out||!w.boom()){return}flash=1;G.shake=.55;hiss(300,5000,1.1,.7);[392,523,659,784,1047].forEach((n,i)=>tone(n,n*1.5,.35,.3,'triangle',i*.07));G.say(tr('황금 붕어빵 떼!'));for(let i=0;i<14&&!calm;i++)pop('spark',w.me.x,w.me.y,{vx:Math.cos(i*.45)*9,vy:Math.sin(i*.45)*9,t:.6,s:1,c:'#ffcf3a'});pop('ring',w.me.x,w.me.y,{t:.7,s:16,c:'#ffd76a'});used=true}
 let used=false,ate=false,soon=0,told=env.store.get('bung-line')=='1';lanes.im.material.map.wrapT=T.RepeatWrapping;
 // ---- 화면에 보이는 만큼을 싸움터로
 const dist=()=>Math.max(20.6,(W*2+1.3)/(.8284*cam.aspect));
 function area(){const h=dist()*.4142;w.top=Math.min(12.5,h*.985);w.low=-h*.985;unit=h*2/innerHeight}
 // 필살기 단추와 겹치지 않게 처음 자리는 조금 위로
 const home=()=>w.low+4.6;
 function fresh(){for(const q of drops.values())q.removeFromParent();drops.clear();for(const f of w.foes)if(f.m)foes.put(f.m);if(bossM){foes.put(bossM);bossM=null}fx.length=0;w=createWar(G.rand,()=>G.D,G.tut?0:lobby.at);area();w.me.y=w.me.ty=home();rain=0;last=null;downs=0;used=ate=false;chain=0}
 function sync(dt){const m=w.me,t=G.clock;
  hero.position.set(m.x,m.y,0);const lean=cl(m.vx*.045,-.5,.5);body.rotation.set(.06,lean*1.1+Math.sin(t*2)*.04,-lean*.55+(calm?0:Math.sin(t*9)*.03));const sq=hop*.12;body.scale.set(SC*(1-sq),SC*(1+sq),SC);hop=Math.max(0,hop-dt*5);cheer-=dt;hero.visible=!(m.inv>0&&w.sup<=0&&Math.sin(t*34)<-.25);
  const sup=w.sup>0,shut=t%3.3<.11;const f=(G.lives==1&&cheer<0?'sad':cheer>0||sup?'happy':'idle')+(shut?1:0);if(f!=last){last=f;look(f.replace('1',''),shut)}
  spot.position.set(m.x,m.y,.6);rim.position.copy(spot.position);spot.visible=rim.visible=hero.visible&&!sup&&G.t>0;
  kids.forEach((k,i)=>{k.visible=m.wing>0&&!(m.wing<2.5&&Math.sin(t*22)<0);k.position.set(m.x+(i?1.25:-1.25),m.y-.1+Math.sin(t*6+i)*.1,0);k.rotation.z=-lean*.5});
  // 꼬리에서 나는 따끈한 김
  if((trail-=dt)<0&&!calm){trail=.05;pop('puff',m.x+(Math.random()-.5)*.25,m.y-.6,{vy:-5.5,vx:(Math.random()-.5)*.8,t:.38,s:.6,g:.9})}
  // 적
  for(const f of w.foes){f.m??=foes.get(f.k);const g=f.m.g,s=1+Math.max(0,f.hit)*1.7;g.position.set(f.x,f.y,0);g.scale.setScalar(s);g.rotation.set(.1,Math.sin(f.t*2+f.x)*.3,f.go=='cross'?-f.s*.35+Math.sin(f.t*5)*.1:Math.sin(f.t*3+f.x)*.09);if(f.k=='timer'){const u=f.t/f.fuse;f.m.part.rotation.z=Math.sin(t*(12+u*50))*(.05+u*.14);if(u>.6)g.scale.multiplyScalar(1+Math.abs(Math.sin(t*16))*.16)}else f.m.part.rotation.y=t*(f.k=='whisk'?16:3)}
  const b=w.boss;if(b){if(!bossM){bossM=foes.get(b.k)}const g=bossM.g,s=({mixer:.92,pan:.9,pot:.95}[b.k]||1)*(1+Math.max(0,b.hit)*.35);g.position.set(b.x,b.y,0);g.scale.setScalar(s);g.rotation.set(.1,Math.sin(t*1.4)*.22,Math.sin(t*(b.rage?16:2.2))*(b.rage?.05:.04));if(b.k=='toaster'||b.k=='waffle')bossM.part.position.y=b.in<1?0:Math.max(0,1-b.cool*2.4)*.45-.1;else if(b.k=='pan'){const u=t*1.1%1;bossM.part.position.y=Math.sin(u*Math.PI)*.9;bossM.part.rotation.x=u*6.283}else if(b.k=='oven')bossM.part.scale.y=1+Math.sin(t*17)*.2;else bossM.part.rotation.y=t*(b.rage?14:7);if(b.rage&&!calm&&Math.random()<dt*14)pop('puff',b.x+(Math.random()-.5)*2.6,b.y+1,{vy:2,t:.7,s:.8,g:1})}
  mine.begin();for(const s of w.mine)mine.put(s.x,s.y,.1,-Math.atan2(s.vx,s.vy),s.k?.72:s.d>1.4?1.15:.95);mine.end();
  for(const q of shot)q.begin();const big=1+Math.sin(t*16)*.06;for(const s of w.shots)shot[s.k].put(s.x,s.y,.5,s.k==2?s.t*5:0,big);for(const q of shot)q.end();
  beads.begin();for(const[q,v]of drops)if(!w.items.includes(q)){v.removeFromParent();drops.delete(q)}for(const q of w.items)if(q.k=='bead')beads.put(q.x,q.y,.2,q.t*4,1);else{let v=drops.get(q);if(!v){v=icon(q.k);v.material.depthTest=false;v.renderOrder=16;S.add(v);drops.set(q,v)}v.position.set(q.x,q.y+Math.sin(t*4)*.08,.4);v.scale.setScalar(1.35+Math.sin(t*7)*.08)}beads.end();
  // 빨간 줄은 위험을 미리 알리는 표시다. 줄 자체에는 다치지 않고, 잠시 뒤 그 자리로 포크나 불꽃이 내려온다
  {const H=w.top-w.low,m=lanes.im.material.map;m.repeat.y=H/1.15;m.offset.y=calm?0:t*2.2%1;lanes.begin();for(const q of signs)q.begin();for(const q of w.warns){const k=calm?1:.72+.28*Math.sin(t*13),z=signs[q.k=='fire'?1:0];lanes.put(q.x,(w.top+w.low)/2,-.8,0,1.15,H);lanes.tint('#ffffff',.75+k*.25);z.put(q.x,w.top-(G.tall?4.5:1.5),.5,0,1.35*(.86+.16*k))}lanes.end();for(const q of signs)q.end();
   if(w.warns.length&&!told&&!G.tut&&G.mode=='play'){told=true;env.store.set('bung-line',1);G.say(tr('빨간 줄을 피하세요!'))}}
  // 황금 붕어빵 떼
  gold.im.visible=sup;if(sup){const u=SUPER-w.sup,H=w.top-w.low;for(let i=0;i<gold.n;i++){const r=i*7%gold.n/gold.n,a=((u*1.15+r*.9)%1.05),x=((i%6)-2.5)*1.75+Math.sin(i*9+u*3)*.5,y=w.low-2+a*(H+5),k=(.62+i%3*.16)*Math.min(1,w.sup*2.5);gold.im.setMatrixAt(i,M.compose(P.set(x,y,1+i%3*.5),Q.setFromEuler(E.set(0,Math.sin(u*8+i)*.7,Math.sin(u*6+i)*.18)),Z.setScalar(k)));if(!calm&&Math.random()<dt*7)pop('spark',x,y-.7,{t:.4,s:.6,vy:-3,c:'#ffc93a'})}gold.im.instanceMatrix.needsUpdate=true}
  if(shownStock!=w.stock+(sup?.5:0)){shownStock=w.stock+(sup?.5:0);cnt.textContent=w.stock;btn.classList.toggle('has',w.stock>0);btn.classList.toggle('on',sup)}
  effects(dt)}
 const bar=()=>{const b=w.boss;G.extra(b&&!G.tut?`<div class="boss"><span>${NAME[b.k]}</span><i style="width:${Math.max(0,Math.ceil(b.hp/b.max*50)*2)}%"${b.rage?' class="low"':''}></i></div>`:'')};
 const PTS=k=>k*(G.items.active('rain')?2:1),NAMES={pow:tr('팥 가득!'),wing:tr('꼬마 붕어빵!'),star:tr('필살기 하나 더!'),milk:tr('따끈한 우유!')};
 // 끝나는 장면: 봉투에 쏙 들어간 붕어빵
 const bag=G.group(0,FAR,0);{const paper=K.food('#e9c48c',{roughness:.9,side:2}),dark=K.food('#b98a52',{roughness:1,side:2}),front=G.add(G.rbox(2.6,2.2,.14,.06),paper,0,-1.15,.75,bag),back=G.add(G.rbox(2.6,3,.14,.06),dark,0,-.75,-.75,bag);for(const s of[-1,1])G.add(G.rbox(.14,2.4,1.5,.06),paper,s*1.26,-1.05,0,bag);const lab=G.add(new T.CircleGeometry(.62,40),G.glow('#ffffff',{map:draw(256,256,g=>{g.fillStyle='#e2432c';g.fillRect(0,0,256,256);g.fillStyle='#fff6dc';g.beginPath();g.arc(128,128,104,0,7);g.fill();g.fillStyle='#e2432c';g.beginPath();g.moveTo(128,44);g.bezierCurveTo(190,80,186,150,150,172);g.lineTo(172,212);g.lineTo(128,196);g.lineTo(84,212);g.lineTo(106,172);g.bezierCurveTo(70,150,66,80,128,44);g.fill()})}),0,-1.1,.84,bag,false);const t=G.add(new T.CylinderGeometry(4,4.2,.4,60),K.wet('#fff3dc',.35),0,-2.5,0,bag);G.add(new T.PlaneGeometry(60,40),G.glow('#ffd9a0'),0,4,-9,bag,false);bag.visible=false}
 const FOES=foes.kinds;let ready=0,won=false;const small=FOES.filter(k=>!NAME[k]);
 return{hero:()=>[w.me.x,w.me.y,0,.35,5],get war(){return w},boom,get downs(){return downs},
  far:()=>w.stage/(LAST-1),stepBack:()=>G.mode=='menu'&&lobby.back(),tuned(){lobby.home();const b=root.querySelector('#dtext');b.textContent=tr('대장을 물리치면 다음 스테이지가 열려요.')+b.textContent.slice(G.D.d.length)},time:()=>0,
  tempo:()=>w.boss?[1.12,true]:[1,false],
  items:{rain:{start(){rain=1;rainT=0},end(){rain=0}}},
  reset(){fresh();land.reset(w.stage);for(const k of small)if(!ready)foes.warm(k);ready=1;won=false;foes.warm(STAGES[w.stage].boss);hero.visible=true;hero.scale.setScalar(1);bag.visible=false;w.calm=G.tut;btn.hidden=false;last=null;sync(.001);G.extra('')},
  idle(dt){area();land.step(dt);w.me.x=w.me.tx=Math.sin(G.clock*.9)*1.6;w.me.y=w.me.ty=(G.tall?1.5:-1.2)+Math.sin(G.clock*1.7)*.4;w.me.vx=Math.cos(G.clock*.9)*1.6;sync(dt);spot.visible=rim.visible=false;G.extra('')},
  status:()=>tr`${w.stage+1}스테이지`,
  down(e){this.px=e.clientX;this.py=e.clientY},move(e){if(this.px==null)return;const k=unit*1.18;w.me.tx=cl(w.me.tx+(e.clientX-this.px)*k,-EDGE,EDGE);w.me.ty=cl(w.me.ty-(e.clientY-this.py)*k,w.low+1.5,w.top-2.6);this.px=e.clientX;this.py=e.clientY},up(){this.px=null},
  key(c){if(c=='Space')boom()},
  step(dt){area();const m=w.me;if(G.ax||G.az){const key=this.px==null;if(key){m.tx=cl(m.tx+G.ax*11*dt,-EDGE,EDGE);m.ty=cl(m.ty-G.az*11*dt,w.low+1.5,w.top-2.6)}}
   land.step(dt,w.boss?2.6:w.ph=='rest'&&G.t>5?7:3.6);if(rain>0&&(rainT-=dt)<0){rainT=.16;w.items.push({k:'bead',x:(Math.random()*2-1)*W,y:w.top+.5,vx:0,vy:-2,t:0})}
   const list=w.foes.slice();
   for(const e of w.step(dt)){
    if(e.type=='die'){G.score+=PTS(e.f.pts);const s=e.f.r*1.25;burst(e.f.x,e.f.y,s,e.f.k=='lid'?'#ff7a4a':e.f.k=='whisk'?'#6fe0c4':'#ffb03a');if(e.f.m)foes.put(e.f.m);e.f.m=null;G.shake=Math.max(G.shake,e.f.pts>200?.35:.06);if(e.f.pts>200){sfx.thud();hiss(1200,120,.5,.5,'lowpass')}else{chain=(chain+1)%6;tone(200+chain*24,70,.12,.22,'triangle');hiss(2400,500,.09,.16)}}
    else if(e.type=='hit'){if(Math.random()<.5)pop('spark',e.x,e.y,{t:.12,s:.55,c:'#ffe7a8'})}
    else if(e.type=='pop')pop('spark',e.x,e.y,{t:.3,s:.8,c:'#ffd76a',vy:2});
    else if(e.type=='hurt'){if(m.inv<=0){burst(m.x,m.y,1.1,'#ff5a6a');w.knock();G.hurt(tr('앗, 뜨거워!'))}if(G.mode!='play')return}
    else if(e.type=='score')G.score+=PTS(e.n);
    else if(e.type=='take'){if(e.k=='bead'){G.score+=PTS(10);if(!(downs++%2))tone(1180+downs%8*70,1500+downs%8*70,.05,.1,'triangle')}else{G.score+=PTS(100);ate=true;hop=1;cheer=1.2;sfx.power();G.say(NAMES[e.k]);pop('ring',m.x,m.y,{t:.5,s:4,c:'#ffd76a'});if(e.k=='milk')G.lives=Math.min(3,G.lives+1)}}
    else if(e.type=='boss'){sfx.warn();G.say(tr`${NAME[e.k]} 등장!`)}
    else if(e.type=='bossdown'){const b=e.f;for(let i=0;i<9;i++)burst(b.x+(Math.random()-.5)*3,b.y+(Math.random()-.5)*2.2,.8+Math.random()*1.2,['#ff7a4a','#ffd24a','#fff'][i%3]);flash=.8;G.shake=.8;G.stop(.16);sfx.win();hiss(900,80,1,.7,'lowpass');cheer=3;if(bossM){foes.put(bossM);bossM=null}if(e.won){G.score+=3000;hop=1;if(!G.tut)dispatchEvent(new CustomEvent('flight',{detail:LAST+1}));G.say(tr('모든 스테이지를 지켜 냈어요!'))}else{const first=lobby.reach(w.stage+1);land.to(w.stage);G.say(first?tr`${w.stage+1}스테이지가 열렸어요!`:tr`${w.stage}스테이지 클리어!`);soon=1.6}}
    else if(e.type=='burst'){burst(e.f.x,e.f.y,1.3,'#ff5a4a');if(e.f.m)foes.put(e.f.m);e.f.m=null;sfx.thud()}
    else if(e.type=='stage'&&!G.tut)G.say(tr`${w.stage+1}스테이지: ${STAGES[w.stage].name}`)}
   // 다음 대장은 구름을 지나는 동안 미리 만들어 둔다. 마지막 대장을 물리치면 잠깐 기뻐한 다음 끝난다
   if(soon>0&&(soon-=dt)<=0)foes.warm(STAGES[w.stage].boss);if(w.won&&w.tm<1.4&&!won){won=true;G.end();return}
   for(const f of list)if(f.m&&!w.foes.includes(f)){foes.put(f.m);f.m=null}
   if(!G.tut)G.score+=dt*5;sync(dt);bar()},
  endStart(){for(const f of w.foes)if(f.m)foes.put(f.m);w.foes=[];w.shots=[];w.mine=[];w.items=[];w.warns=[];w.sup=0;if(bossM){foes.put(bossM);bossM=null}w.boss=null;kids.forEach(k=>k.visible=false);sync(.001);spot.visible=rim.visible=false;btn.hidden=true;bag.visible=true;G.snap=true;last=null;G.extra('')},
  ending(t,dt){effects(dt);const u=ease(seg(t,.2,1.1)),j=t>1.1?Math.exp(-(t-1.1)*4)*Math.cos((t-1.1)*16)*.12:0;hero.visible=true;hero.position.set(0,FAR+.05+(1-u)*7,.0);body.rotation.set(0,Math.sin(t*1.2)*.12,(1-u)*4);body.scale.set(SC*1.5*(1+j),SC*1.5*(1-j),SC*1.5);const hap=t>1.1,k=(hap?'happy':'sad');if(k!=last){last=k;look(k,false);if(hap){sfx.plop();sfx.win()}}},
  camera(m){if(m=='end'||m=='over'){const k=Math.min(G.wide,1.6);return[0,FAR+1.2,5.4+4.6*k,0,FAR-.4,0]}const d=dist();if(m=='menu')return[0,-5.2,d*.72,0,-.4,0];return[0,-d*.17,d*.985,0,0,0]},focus:()=>G.mode=='end'||G.mode=='over'?[0,FAR,0]:[0,0,-6],
  menuShift:null,
  stat:()=>won?tr('10스테이지까지 모두 깸'):tr`${w.stage+1}스테이지까지`,
  bot(){const c=w.bot();if(c>4.5&&w.me.inv<=0)boom();return{}},
  tut:[{text:tr('화면을 끌어 보세요(또는 방향키). 붕어빵이 손가락을 따라 날아요.'),hand:'drag',begin(){w.calm=true;this.s=0;this.x=w.me.x;this.y=w.me.y},done(){this.s+=Math.abs(w.me.x-this.x)+Math.abs(w.me.y-this.y);this.x=w.me.x;this.y=w.me.y;return this.s>4}},
   {text:tr('뚜껑 비행접시에 팥알을 맞혀 보세요!'),hand:'drag',begin(){w.calm=false;w.ph='wait';w.foes.push();for(const x of[-2,2])w.foe('lid',x,w.top+1,{go:'hover',at:4.5,leave:999,cool:999})},done(){w.ph='wait';return!w.foes.length}},
   {text:tr('떨어진 팥을 먹으면 팥알이 세져요.'),hand:'drag',begin(){w.calm=true;ate=false;w.drop(w.me.x>0?-2:2,w.me.y+5,'pow')},done(){if(!w.items.some(q=>q.k=='pow')&&!ate)w.drop(w.me.x>0?-2:2,w.top-3,'pow');return ate}},
   {text:tr('위험할 때는 필살기! 황금 단추를 눌러 보세요(또는 스페이스).'),hand:'',begin(){w.calm=true;used=false;w.stock=Math.max(1,w.stock);for(let i=0;i<5;i++)w.foe('lid',(i-2)*1.7,w.top+1,{go:'hover',at:3+i%2*1.4,leave:999,cool:999})},done(){return used&&w.sup<=0}}],
  level(q){land.level(q)},dispose(){btn.remove();land.dispose()}}});
