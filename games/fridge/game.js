import {tr,SIGN} from '../../js/lang.js';
import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
import {createParts,st,rgb,blend} from '../../js/parts.js';
import {createChef} from '../../js/chef.js';
import {createLiving} from '../../js/living.js';
import {createCrowd} from '../../js/crowd.js';
import {createTraps} from './traps.js';
import {outfit,dressed} from '../../js/suit.js';
// 냉장고 습격. 녹기 전에 냉장고로 돌아가려는 푸딩이 셰프 몰래 부엌을 건넌다
const def={id:'fridge',title:tr('냉장고 습격'),bg:'#3d3478',ground:'#5b4b96',rich:true,film:{foc:[26,70],soft:.6,dark:'#e2e6ff',light:'#fff8ee',glow:.75},times:[{at:20,bg:'#2b2f78',sun:'#bcd0ff',k:.95,sky:'#8fb0ff'},{at:40,bg:'#8a5aa0',sun:'#ffd0c4',k:1.2,env:1.1,sky:'#ffc4e4'},{at:60,bg:'#ffc79a',sun:'#fff0cc',k:1.45,env:1.35,sky:'#fff0d6'}],multi:{limit:90,free:true},lives:3,life:['#ffe07a','#e9a92a','45% 45% 20% 20%'],stick:true,endLen:4.4,camSpeed:6,tipLift:.1,
 how:[tr('위로 끌면 달리고, 손을 떼면 멈춰요.'),tr('셰프가 돌아보면 꼼짝 마세요!'),tr('큰 상자 뒤 초록 자리에 숨으면 안 들켜요.'),tr('가시와 레이저에 닿으면 뒤로 튕겨요. 셰프가 볼 때면 들켜요!')],
 ranks:[[0,tr('말랑 푸딩')],[500,tr('우유 푸딩')],[1300,tr('커스터드 푸딩')],[2600,tr('캐러멜 푸딩')],[4500,tr('황금 푸딩')],[7500,tr('냉장고의 주인')]]};
const LEN=32,HW=3.3;
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,glow,cyl,sph,rbox,sfx}=G,MP=G.mp,K=createParts(G,'fridge'),{L,food,wet,lathe,proto,M,prop}=K;L?.reach(1.5);S.fog=new T.Fog(def.bg,40,85);const V=createLiving(G,K);G.live=dt=>V.live(dt);
// ---- 밤의 부엌 한 칸. 냉장고에 들어가면 다음 칸의 처음으로 옮겨 온다
const room=group(),flT=M.tile('#8f86d6','#7a70c4','#b9b2ee',7,18),floor=add(new T.PlaneGeometry(HW*2+1.2,LEN+22),flT,0,0,-LEN/2+9,room,false);floor.rotation.x=-Math.PI/2;
const wood=M.wood('#7d5bb0',.5),top=M.stone('#cfc6f2'),wallM=food('#6a5cb4',{roughness:.9}),deco=group(0,0,0,room);
[-1,1].forEach(s=>{for(let i=0;i<9;i++){const z=8-i*5.2;add(rbox(3,2.2,5.1,.1),wood,s*(HW+1.9),1.1,z,deco);add(rbox(.1,1.6,2.2,.04),food('#8e6cc4'),s*(HW+.38),1.05,z-1.2,deco,false);add(rbox(.1,1.6,2.2,.04),food('#8e6cc4'),s*(HW+.38),1.05,z+1.25,deco,false);[-.2,.3].forEach(q=>add(sph(.1,10),wet('#ffcf4a',.2),s*(HW+.3),1.35,z+q,deco,false))}add(rbox(3.3,.26,LEN+20,.08),top,s*(HW+1.85),2.32,-LEN/2+9,deco)});
['bowls','fruit','','eggs','flour','milk','bowls','','fruit','eggs'].forEach((k,i)=>{if(!k){const s=i%2?1:-1;V.stove(room,s*(HW+1.95),2.45,4-i*3.5,{s:.74,ry:-s*Math.PI/2,kind:i>5?'red':'doen'});return}const p=prop[k]();p.position.set((i%2?1:-1)*(HW+2),2.45,4-i*3.5);p.scale.setScalar(.95);p.rotation.y=(i%2?-1:1)*.5;room.add(p)});
// 끝 벽: 달이 보이는 창, 커다란 냉장고
const EZ=-LEN-1.4;add(new T.PlaneGeometry(40,26),wallM,0,13,EZ-.2,deco,false);
V.pane(room,-7.1,8.6,EZ,{w:4.4,h:4.8,night:true,frame:'#efe9ff',cur:'#c9b8ff',dot:'#ffe07a'});V.rail(room,6.9,9.6,EZ+.35,5.6,[['pan',-1.7],['ladle',-.45],['turner',.8],['garlic',1.9]]);V.shelf(room,7,5.2,EZ+.75,5,[['jar',-1.7,'#e8c274',tr('콩')],['jar',-.45,'#c8361f',tr('고추')],['plant',1.1,.75,'#ffcf4a',1]]);V.clock(room,-3.2,10.4,EZ,.95,'#ffb547');
[[-1,-1.4,'towel'],[1,-4.6,'garlic'],[-1,-8.6,'scallion'],[1,-15.2,'scallion'],[-1,-19,'garlic']].forEach(([s,z,k])=>V[k](room,s*(HW+1.55),2.46,z,{s:.72,ry:s*.4}));V.bottle(room,HW+2.3,2.45,-1.6,{s:.62,ry:-.7});V.bottle(room,-HW-2.3,2.45,-5.4,{s:.62,l:tr('참기름'),c:'#7a3a10',cap:'#f2b632',ry:.7});V.plant(room,-HW-2.2,2.45,2.4,{s:.8,pot:'#ffcf4a'});V.plant(room,HW+2.2,2.45,-11.5,{s:.8,kind:1});V.motes(S,0,4,-8,[12,7,18],30,'#d9ccff');
K.bake(deco);
const FX=1.35,fr=group(FX,0,EZ+.9,room),mint=wet('#8fe0d4',.22,1),mintD=wet('#5fc0b4',.3,1),chrome=K.steel(.2);
add(rbox(5,8.6,2.2,.35),mintD,0,4.4,-.6,fr);const inside=add(new T.PlaneGeometry(4.3,5.1),glow('#eafcff'),0,2.95,.53,fr,false);
{const g=group(0,0,.56,fr);[1.5,3,4.4].forEach(y=>add(rbox(4.2,.08,.3,.03),glow('#bfe9f2'),0,y,.05,g,false));[['#ffe07a',-1.2,.75],['#ff7a6b',.1,.7],['#9fd46a',1.2,.7],['#fff',-1.3,2.1],['#ffb54d',0,2],['#ff9ac0',1.3,2.1],['#8ecbff',-.7,3.5],['#ffe07a',.9,3.45]].forEach(([c,x,y],i)=>add(i%2?sph(.42,14):rbox(.7,.95,.3,.1),wet(c,.3),x,y,.1,g,false));K.bake(g)}
const door=group(-2.4,0,.6,fr);{add(rbox(4.8,5.6,.5,.3),mint,2.4,3,0,door);add(rbox(.22,2.2,.3,.1),chrome,4.35,3.4,.4,door);const u=add(rbox(4.8,2.5,.5,.3),mint,2.4,7.3,.0,fr);u.position.x=0;u.position.z=.6;add(rbox(.22,1.1,.3,.1),chrome,1.95,7.1,1,fr);const l=add(new T.PlaneGeometry(1.5,.7),food('#fff',{map:K.label(tr('차가움'),'#2f7fae','#e9fbff')}),2.1,4.6,.27,door,false);l.rotation.z=.06}
const chillL=G.calm?null:add(new T.PlaneGeometry(6,9),glow('#eafcff',{transparent:true,opacity:0,depthWrite:false}),0,.06,3.4,fr,false);if(chillL)chillL.rotation.x=-Math.PI/2;
// 살짝 열린 문틈으로 새어 나오는 빛줄기. 문이 열리면 활짝 퍼진다
const rayT=V.pic('ray',64,128,(u,v)=>[255,255,255,255*Math.pow(v,1.3)*st(0,.34,Math.min(u,1-u))*.9]),rayG=(a,b,h,y0,y1)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-a,y0,0,a,y0,0,-b,y1,h,b,y1,h],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,2,1,1,2,3]);return g},rays=[[.7,3,13,.05,.05,.34],[.5,2.4,10,5.4,.6,.17],[.5,2,9,3.4,.4,.15]].map(([a,b,h,y0,y1,o])=>{const m=add(rayG(a,b,h,y0,y1),glow('#d5f6ff',{map:rayT,transparent:true,opacity:o,depthWrite:false,side:2,blending:T.AdditiveBlending}),-.6,0,1,fr,false);m.receiveShadow=false;m.renderOrder=4;m.userData.o=o;return m}),cold=new T.PointLight('#cdf4ff',L?26:8,15,1.6);cold.position.set(-.6,2.6,3);fr.add(cold);
// 조리대 위에서 몰래 응원하는 친구들
G.crowd=createCrowd(G,[['tok',-1,-7.6],['egg',1,-10.2],['tteok',-1,-13],['mandu',1,-17.6],['tofu',-1,-22.4],['kimbap',1,-26]].map(([id,s,z])=>[id,s*(HW+1),2.46,z,-s*.75,.74]),{p:room});
// 셰프: 냉장고 앞에서 야식을 고르느라 콧노래를 부른다
const chef=createChef(G,K),CS=.74;chef.g.scale.setScalar(CS);chef.g.position.set(-2.7,4.05*CS,EZ+3.2);room.add(chef.g);
// 셰프의 손전등: 돌아보면 켜지고 바닥을 훑는다
const torch=group(0,0,0,room),beam=add(new T.CylinderGeometry(.16,3.1,1,32,1,true).translate(0,-.5,0).rotateX(-Math.PI/2),glow('#ffe9a8',{map:V.pic('beam',8,64,(u,v)=>[255,255,255,255*v*v*.9],1,1),transparent:true,opacity:0,depthWrite:false,side:2,blending:T.AdditiveBlending}),0,0,0,torch,false),spotM=add(new T.CircleGeometry(1,40).rotateX(-Math.PI/2),glow('#fff0b8',{map:V.pic('spot',64,64,(u,v)=>[255,255,255,255*Math.pow(1-st(.2,1,Math.hypot(u-.5,v-.5)*2),1.2)]),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}),0,.05,0,room,false),lampG=group(0,0,0,room);beam.receiveShadow=spotM.receiveShadow=false;add(cyl(.2,.2,.8,16),K.steel(.3,{color:'#3a4150'}),0,0,.2,lampG).rotation.x=Math.PI/2;add(cyl(.34,.22,.34,20),wet('#e2402c',.3),0,0,.72,lampG).rotation.x=Math.PI/2;add(new T.CircleGeometry(.3,20),glow('#fff6cc'),0,0,.9,lampG,false);let lum=0;const tA=new T.Vector3(),tB=new T.Vector3();const HL=new T.Vector3(-2.1,1,.9),HR=new T.Vector3(2.1,1,.9),h1=new T.Vector3(),h2=new T.Vector3();
const glare=add(new T.PlaneGeometry(HW*2+1.2,LEN+20),glow('#ff1f0f',{transparent:true,opacity:0,depthWrite:false}),0,.035,-LEN/2+8,room,false);glare.rotation.x=-Math.PI/2;
const mark=(t,c)=>{const s=new T.Sprite(new T.SpriteMaterial({map:G.tex(128,128,g=>{g.font=`104px ${SIGN},sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=20;g.strokeStyle='#fff';g.strokeText(t,64,70);g.fillStyle=c;g.fillText(t,64,70)}),transparent:true,depthTest:false}));s.scale.setScalar(3.4);s.visible=false;room.add(s);return s},bang=mark('!','#ff1f0f'),notes=[0,1,2].map(()=>{const s=mark('♪','#ffcf33');s.scale.setScalar(2.1);return s});
// ---- 푸딩
const cus=wet('#ffe07a',.2,1),car=wet('#a3500f',.08,1);if(L)cus.defines.JELLY=car.defines.JELLY='';
// 스킨을 입으면 살과 캐러멜의 색이 바뀐다
const pudOf=(cus,car)=>proto(g=>{add(lathe([[0,0],[.66,0],[.73,.05],[.74,.12],[.56,.98],[.5,1.04],[0,1.04]],40),cus,0,0,0,g);add(lathe([[.6,.8],[.575,.98],[.51,1.08],[.36,1.12],[0,1.12]],40),car,0,0,0,g);[[-.9,.22],[.8,.32],[2,.2],[3.3,.3],[4.4,.24]].forEach(([a,l])=>add(new T.CapsuleGeometry(.085,l,5,12),car,Math.sin(a)*.6,.82-l/2,Math.cos(a)*.6,g));add(sph(.17,18),wet('#fffaf0',.4),0,1.16,0,g).scale.set(1.5,.6,1.5);add(sph(.14,18),wet('#e5301f',.12),0,1.32,0,g);const s=add(K.stalk([[0,1.42,0],[.04,1.56,0],[.14,1.68,0]],.018,()=>1,6,6),K.green,0,0,0,g);s.castShadow=false}),pudT=pudOf(cus,car),dyed=(m,c)=>{if(!c)return m;m=m.clone();m.color.set(c);if(L)m.defines={...m.defines,JELLY:''};return m};
const foilM=K.steel(.32,{color:'#dfe8f2',metalness:.8}),foilG=K.lump(new T.SphereGeometry(.95,18,12),.09,7);
function pudding(id){const g=group(),b=group(0,0,0,g),o=outfit(id);b.add((o?pudOf(dyed(cus,o.dye('#ffe07a')),dyed(car,o.dye('#a3500f'))):pudT)());if(o){o.root.scale.setScalar(.7);o.root.position.y=.595;b.add(o.root)}const f=G.face(b,-.72,.8,.42);f.g.rotation.set(.2,Math.PI,0,'YXZ');const w=add(foilG,foilM,0,.72,0,b);w.scale.set(1,1,1);w.visible=false;
 // 뒤에서 봐도 표정이 보이게 머리 위쪽에 눈을 하나 더 단다
 const e=G.face(b,.72,.8,.42);e.g.rotation.x=-.2;return{g,b,f,e,w,sq:0,sv:0,sh:0,sw:0}}
const me=pudding(dressed('fridge')),P={x:0,d:0,v:0,vx:0,best:0,stage:0,stun:0,inv:0,jolt:0,jx:0,safe:0,from:0,enter:0,slide:0,melt:1,hid:false};let bonus=0,entered=0;
const jelly=(v,dt,sp,ax)=>{v.sv+=(-190*v.sq-7*v.sv)*dt;v.sq=cl(v.sq+v.sv*dt,-.4,.45);v.sw+=((ax||0)*.12-v.sh)*150*dt-v.sw*6*dt;v.sh=cl(v.sh+v.sw*dt,-.35,.35);const w=G.clock*15,h=Math.abs(Math.sin(w))*Math.min(1,sp/4),s=1-v.sq*.45+h*.05;v.b.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));v.b.rotation.set(-Math.min(.2,sp*.035)+v.sq*.12,0,-v.sh+Math.sin(w)*.06*Math.min(1,sp/3));return h*.22};
// ---- 장애물: 숨는 상자와 쏟은 우유. 칸마다 따로 정한 난수라서 누가 먼저 가도 똑같다
const boxT=proto(g=>{const c=food('#d9a263',{roughness:.9,bumpMap:M.crumb,bumpScale:.4}),d=food('#c18a4c',{roughness:.9});add(rbox(1.9,2,1.2,.06),c,0,1,0,g);add(rbox(.3,2.02,1.22,.03),food('#efd9a8'),0,1,0,g,false);add(new T.PlaneGeometry(.95,.6),food('#fff',{map:K.label(tr('감자'),'#8a4a1c','#f6e2b8'),roughness:.9}),-.38,1.1,.612,g,false).position.x=-.42;[-1,1].forEach(s=>{const f=add(rbox(.9,.05,1.2,.02),d,s*1.02,2.12,0,g);f.rotation.z=s*.5})});
const cartT=proto(g=>{const m=prop.milk();m.scale.set(1.35,1,.9);g.add(m)}),puddleM=wet('#fdfbff',.05,1),puddleG=(()=>{const g=new T.CircleGeometry(1.25,40),p=g.attributes.position;for(let i=1;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i)),k=1+Math.sin(a*3)*.12+Math.sin(a*5+1)*.09;p.setXY(i,p.getX(i)*k,p.getY(i)*k*.8)}return g})(),safeM=glow('#58e08a',{transparent:true,opacity:.55,depthWrite:false});
let obs=[];const clearObs=()=>{obs.forEach(o=>K.free(o.g));obs=[]};
function layout(k){clearObs();traps.clear();const R=G.fork(1000+k),n=4+Math.min(2,k>>1),x3=[-2.1,0,2.1];for(let i=0;i<n;i++){const d=6.5+i*(LEN-12)/(n-1||1),r=R(),q=Math.floor(R()*3),j=R();if(G.tut&&i!=1)continue;
  const put=(t,x,dd)=>{const g=group(x,0,-dd,room);if(t=='puddle'){const m=add(puddleG,puddleM,0,.025,0,g,false);m.rotation.x=-Math.PI/2}else{g.add(t=='box'?boxT():cartT());const m=add(new T.RingGeometry(.62,.8,32),safeM,0,.045,1.45,g,false);m.rotation.x=-Math.PI/2;if(L)L.shade(0,.012,.1,1.5,.5,g)}obs.push({t,x,d:dd,g})};
  put(j<.6?'box':'cart',x3[q],d);if(r<.62&&!G.tut)put('puddle',x3[(q+1+Math.floor(r*20)%2)%3],d+(r-.3)*3)}
  // 칸이 올라갈수록 가시와 레이저가 늘어난다. 상자 줄과 줄 사이에 놓는다
  if(!G.tut)traps.lay(k,G.fork(2000+k),obs.filter(o=>o.t!='puddle'))}
const traps=createTraps(G,K,room,HW);
const base=()=>P.stage*LEN,loc=()=>P.d-base();
// ---- 셰프의 눈치. 시간과 공통 난수로만 정한다
const W={ph:'back',tm:2.4,t:0,n:0,fake:false};let turn=1,notesT=0;
const looking=()=>W.ph=='look';
function watch(dt){W.tm-=dt;W.t+=dt;const s=G.D.sp,rage=G.items.active('rage');if(W.tm<=0&&!G.tut){if(W.ph=='back'){W.ph='warn';W.fake=G.rand()<G.D.trick&&G.t>10;W.tm=Math.max(.42,.8-G.t*.003)/s;sfx.warn()}
   else if(W.ph=='warn'){if(W.fake){W.ph='back';W.tm=G.rnd(.5,1.4)/s;if(!G.out)G.say(tr('휴, 속았다!'))}else see()}
   else{W.ph='back';W.tm=G.rnd(1.7,3.7)/s*(rage?.45:1);W.n++}W.t=0}
 const goal=W.ph=='look'?0:W.ph=='warn'?(W.fake&&W.t>.25?.72:.9):1;turn+=(goal-turn)*Math.min(1,dt*(W.ph=='look'?22:9));const c=G.clock,lk=looking(),a=lk?1:0;
 chef.g.rotation.y=Math.PI*turn+(W.ph=='warn'?Math.sin(c*32)*.06:0);chef.g.position.y=4.05*CS+(W.ph=='back'?Math.abs(Math.sin(c*4.4))*.12:0);chef.head.rotation.set(lk?.34:.1,lk?Math.sin(c*2.4)*.32:0,W.ph=='back'?Math.sin(c*4.4)*.12:0);chef.eyes(a);chef.step(G.clock,dt,lk);chef.mood(lk?.55:rage?.4:0,false);
 h1.copy(HL);h2.copy(HR);if(W.ph=='back'){h1.set(-1.3,1.6+Math.sin(c*4.4)*.2,1.7);h2.set(1.5,2.1,1.6)}else if(lk){h1.set(-2.15,1.35,.3);h2.set(2.15,1.35,.3)}chef.hands(h1,h2);
 lum+=((lk?1:0)-lum)*Math.min(1,dt*12);tA.copy(h2).multiplyScalar(CS).applyAxisAngle(G.cam.up,chef.g.rotation.y).add(chef.g.position);tB.set(Math.sin(c*1.7)*2.5,0,-10-Math.sin(c*1.1)*5);torch.position.copy(tA);lampG.position.copy(tA);torch.lookAt(room.localToWorld(h1.copy(tB)));lampG.lookAt(h1);lampG.visible=lk||W.ph=='warn';beam.scale.set(1,1,tA.distanceTo(tB));beam.material.opacity=lum*.3;spotM.position.set(tB.x,.05,tB.z);spotM.scale.set(4.4,1,6);spotM.material.opacity=lum*.62;
 glare.material.opacity+=((lk?.2:0)-glare.material.opacity)*Math.min(1,dt*14);bang.visible=W.ph=='warn'&&(G.calm||Math.sin(c*22)>-.4);bang.position.set(-.2,8.6,EZ+4);
 notes.forEach((s,i)=>{const k=(c*.5+i/3)%1;s.visible=W.ph=='back';s.position.set(-.6+Math.sin(k*6+i)*.5,6.8+k*3,EZ+4);s.material.opacity=Math.sin(k*3.14)});
 if(W.ph=='back'&&(notesT-=dt)<0){notesT=.27;const f=[392,440,494,440,392,330,392,0][W.n*3+Math.floor(c*3.7)&7];if(f)G.tone(f,f,.12,.05,'triangle')}}
function see(){W.ph='look';W.t=0;W.tm=G.rnd(1,1.9)*(G.items.active('rage')?.75:1);sfx.hit();G.shake=Math.max(G.shake,.12);if(!G.out)G.say(tr('멈춰!'))}
// ---- 아이템. 내 앞쪽에 놓이고 저마다 따로 먹는다
let items=[];function put(k){const x=(G.items.rand()*2-1)*2.4,a=5+G.items.rand()*5,d=Math.min(LEN-3,loc()+a),b=G.badge(k,k=='berry'?1.15:1.5);room.add(b);items.push({k,x,d,b,s:P.stage})}
const wipe=()=>{items.forEach(o=>o.b.removeFromParent());items=[]};
function loot(){items=items.filter(o=>{o.b.position.set(o.x,.9+Math.sin(G.clock*4+o.d)*.1,-o.d);const hit=!G.out&&P.stun<=0&&P.enter<=0&&Math.hypot(P.x-o.x,loc()-o.d)<1;if(hit){G.spray(o.x,.9,-P.d,14,o.k=='berry'?'#ff5a6e':'#ffd447',4);G.items.take(o.k);if(o.k=='berry'){if(!G.tut)bonus+=50;G.say('+50')}}if(hit||loc()-o.d>4){o.b.removeFromParent();return false}return true})}
// ---- 움직임
const bill=()=>{if(!G.tut)G.score=P.best*10+bonus};
function sting(msg){V.poof(P.x,.6,-P.d,'#fff1c4',5,.9);P.v=P.vx=0;P.stun=1.25;P.from=P.d;P.to=Math.max(base()+.2,P.d-9);me.sv+=9;G.spray(P.x,.7,-P.d,14,'#ffe07a',5);if(MP){G.shake=.4;sfx.bad();G.say(msg);return false}return G.hurt(msg)}
function run(dt){P.inv-=dt;P.slide-=dt;
 if(P.enter>0){P.enter-=dt;const k=1-P.enter/.95;P.x+=(FX-P.x)*Math.min(1,dt*7);P.d=base()+LEN-2.2+k*2.6;door.rotation.y=AJAR-ease(cl(k*2.4,0,1))*1.7;if(P.enter<=0)next();return}
 if(P.stun>0){P.stun-=dt;const k=1-cl(P.stun/1.25,0,1),u=ease(cl(k/.75,0,1));P.d=P.from+(P.to-P.from)*u;P.y=Math.sin(u*3.14)*2.4;if(P.stun<=0){P.y=0;P.inv=1;me.sv+=8;sfx.plop()}return}
 P.y=0;const l=loc(),wet1=obs.some(o=>o.t=='puddle'&&Math.hypot(P.x-o.x,(l-o.d)*1.25)<1.3);if(wet1)P.slide=Math.max(P.slide,.25);P.jolt-=dt;const slip=P.slide>0||G.items.active('banana'),V=5.3*Math.sqrt(G.D.sp),go=-G.az*V,gx=G.ax*V*.8,acc=slip?3.2:20;
 P.v+=cl(go-P.v,-acc*dt,(slip?9:20)*dt);P.vx+=cl(gx-P.vx,-acc*dt*1.3,acc*dt*1.3);P.v=Math.max(P.v,-2.6);
 // 가시나 레이저에 닿으면 깜짝 놀라 뒤로 튕긴다. 셰프가 보고 있으면 움직인 것이라 들킨다
 if(P.jolt>0){P.v=-7*P.jolt/JOLT-1;P.vx=P.jx*3.4*P.jolt/JOLT}else if(P.inv<=0&&P.safe<=0&&traps.hit(P.x,l)){P.jolt=JOLT;P.safe=JOLT+.9;P.jx=P.x>1.2?-1:P.x<-1.2?1:Math.sin(P.d*7)>0?1:-1;me.sv+=10;sfx.bad();G.stop(.06);G.shake=Math.max(G.shake,.3);G.spray(P.x,.7,-P.d,12,'#ffe07a',5);if(!G.out)G.say(tr('앗 따가워!'))}P.safe-=dt;
 let nd=Math.max(base(),P.d+P.v*dt),nx=cl(P.x+P.vx*dt,-HW+.4,HW-.4);P.hid=false;
 for(const o of obs){if(o.t=='puddle')continue;const a=nd-base()-o.d,b=nx-o.x;if(Math.abs(a)<1.12&&Math.abs(b)<1.5){if(1.12-Math.abs(a)<1.5-Math.abs(b)){nd=base()+o.d+Math.sign(a||-1)*1.12;P.v=0}else{nx=o.x+Math.sign(b||1)*1.5;P.vx=0}}const c=o.d-(nd-base());if(c>.4&&c<2.5&&Math.abs(nx-o.x)<1.05)P.hid=true}
 P.d=nd;P.x=nx;const sp=Math.hypot(P.v,P.vx);
 if(P.d>P.best){if(G.items.active('rage')&&!G.tut)bonus+=(P.d-P.best)*10;P.best=P.d}bill();
 if(looking()&&W.t>.3&&sp>.75&&!P.hid&&P.inv<=0&&!G.items.active('foil')){if(sting(tr('들켰다!')))return}
 if(!MP&&!G.tut){P.melt-=dt*G.D.sp/Math.max(17,34-P.stage*2.2);if(P.melt<=0){P.melt=.6;if(sting(tr('녹아버렸다!')))return}}
 if(loc()>LEN-2.3){P.enter=.95;P.jolt=0;P.inv=2;P.v=P.vx=0;sfx.power();if(!G.tut){const b=150+Math.min(P.stage,6)*50;bonus+=b;G.say(tr`시원하다! +${b}`)}entered++}}
function next(){P.stage++;P.d=base()+.4;P.x=0;P.best=Math.max(P.best,P.d);P.melt=1;door.rotation.y=AJAR;wipe();if(!G.tut)layout(P.stage);room.position.z=-base();flash=1;G.snap=true;bill()}
const AJAR=-.2,JOLT=.45;let flash=0;const white=document.createElement('div');white.style.cssText='position:absolute;inset:0;background:#f2fdff;opacity:0;pointer-events:none';root.querySelector('#cv').after(white);
function show(dt,sp){traps.step(dt);const h=jelly(me,dt,sp,P.vx/4);me.g.position.set(P.x,(P.y||0)+h,-P.d);me.g.visible=!G.out&&!(P.inv>0&&P.enter<=0&&P.stun<=0&&Math.sin(G.clock*36)<-.3);const foil=G.items.active('foil');me.w.visible=foil;const m=P.stun>0?1:looking()?1:P.hid?2:0;me.f.mood(m);me.e.mood(m);me.b.rotation.y=P.stun>0?G.clock*14:P.vx*-.09;
 if(flash>0){flash-=dt*2;white.style.opacity=cl(flash,0,1)}else if(white.style.opacity!='0')white.style.opacity=0;{const o=Math.max(0,-door.rotation.y);rays.forEach((m,i)=>{m.scale.x=1+o*1.3;m.material.opacity=m.userData.o*(1+o*.7)*(G.calm?1:.93+.07*Math.sin(G.clock*2+i*2))});cold.intensity=(L?26:8)*(1+o)}if(chillL)chillL.material.opacity=Math.max(0,-door.rotation.y)*.22;
 if(!MP&&!G.tut)G.extra(`<div class="air" role="img" aria-label="${tr('녹기까지 남은 시간')}"><i style="width:${Math.round(P.melt*50)*2}%"${P.melt<.3?' class="low"':''}></i></div>`);else G.extra('')}
G.ghosts(p=>{const m=pudding(p.suit('fridge')),b={d:0,x:0};return{g:m.g,top:2.1,v0:[0,.4,0,0],draw(v,dt){const sp=Math.hypot(v[1]-b.d,v[0]-b.x)/Math.max(dt,.005);if(sp<20){b.s=(b.s||0)+(sp-(b.s||0))*.2}b.d=v[1];b.x=v[0];const h=jelly(m,dt,b.s||0,0);m.g.position.set(v[0],(v[2]||0)+h,-v[1]);m.b.rotation.y=v[2]>.1?G.clock*14:0;m.w.visible=v[3]>.5;m.f.mood(0);m.e.mood(v[2]>.1?1:0)}}},.8);
// 엔딩: 냉장고 선반 위에서 시원하게
const din=group(0,0,0);{const gl=wet('#dff6fb',.1,1);add(rbox(11,.3,5,.1),gl,0,-.15,0,din);add(new T.PlaneGeometry(24,16),glow('#c9f0f7'),0,5,-2.8,din,false);add(rbox(11,.3,5,.1),gl,0,5.2,-.6,din);[['milk',-3.4,-.6,1.15],['fruit',3.3,-.5,1]].forEach(([k,x,z,s])=>{const p=prop[k]();p.position.set(x,0,z);p.scale.setScalar(s);din.add(p)});for(let i=0;i<2;i++){const m=pudding();m.g.position.set(i?1.5:-1.6,0,-.9);m.g.scale.setScalar(.85);m.f.mood(2);m.e.mood(2);din.add(m.g)}}
return{hero:()=>[P.x,.7,-P.d,0,3.6],time:()=>P.stage*20,far:()=>Math.max(G.t/80,P.stage/5),P,W,see,traps,get obs(){return obs},
 net:()=>[P.x,P.d,P.y||0,G.items.active('foil')?1:0],
 items:{foil:{spawn:()=>put('foil'),start(){},end(){P.inv=Math.max(P.inv,.5)}},berry:{spawn:()=>put('berry')},rage:{start(){},end(){}},banana:{spawn:()=>put('banana'),start(){G.spray(P.x,.3,-P.d,14,'#ffdc3a',4)}}},
 reset(){wipe();Object.assign(P,{x:0,y:0,d:0,v:0,vx:0,best:0,stage:0,stun:0,inv:0,jolt:0,safe:0,enter:0,slide:0,melt:1,hid:false});if(MP)P.x=(MP.roster.findIndex(p=>p.slot==MP.slot)+.5)/MP.roster.length*5-2.5;Object.assign(W,{ph:'back',tm:2.4,t:0,n:0,fake:false});turn=1;bonus=entered=flash=0;me.f.mine=me.e.mine=true;room.position.z=0;room.visible=me.g.visible=true;din.visible=false;door.rotation.y=AJAR;me.g.scale.setScalar(1);me.b.rotation.set(0,0,0);layout(0);show(.01,0);glare.material.opacity=0},
 idle(dt){W.tm=9;watch(dt);me.g.position.y=0;if(G.clock%2.2<dt)me.sv+=7;jelly(me,dt,0,Math.sin(G.clock*2));me.f.mood(0);me.e.mood(0);G.extra('')},
 pose(){watch(.016);show(.016,0)},
 status:()=>entered?tr`냉장고 ${entered}번 도착`:tr('냉장고까지 몰래!'),
 step(dt){watch(dt);if(!G.out)run(dt);if(G.mode!='play')return;loot();show(dt,P.stun>0||P.enter>0?0:Math.hypot(P.v,P.vx))},
 endStart(){wipe();white.style.opacity=0;room.visible=false;me.g.visible=true;me.w.visible=false;G.rivals?.list.forEach(x=>x.g.visible=false);G.say(tr('냉장고 도착!'))},
 ending(t,dt){din.visible=true;const d=ease(seg(t,.3,1));me.g.position.set(0,(1-d)*6,.7);if(d>=1&&!this.w){this.w=1;me.sv+=11;sfx.plop()}if(t<.3)this.w=0;jelly(me,dt,0,0);me.b.rotation.y=0;me.f.mood(d>=1?2:1);me.e.mood(d>=1?2:1);me.g.scale.setScalar(1.25);if(t>2&&this.w==1){this.w=2;sfx.win();G.say(tr('아이 시원해!'))}},
 camera(m){const w=G.wide,z=-P.d;if(m=='end'||m=='over'){const k=Math.min(w,1.65);return[0,1.2+2.2*k,1.5+5.6*k,0,1.1,0]}if(m=='menu')return[0,3.4*w,7.4*w,0,2.2,-4];return[P.x*.5,1.8+4.2*w,z+6.9*w,P.x*.4,2.7,z-7]},focus:()=>G.mode=='end'||G.mode=='over'?0:-P.d-2,
 stat:()=>tr`냉장고 ${entered}번 도착`,
 bot(){const l=loc(),o=obs.filter(o=>o.t!='puddle'&&o.d-l>-1&&o.d-l<4).find(o=>Math.abs(o.x-P.x)<1.6),x=o?G.tut?cl(o.x-P.x,-1,1):o.x>=0?-1:1:0;const wait=W.ph=='back'&&traps.wait(P.x,l);return W.ph!='back'?{x:0,z:0}:{x,z:wait?0:-1}},
 tut:[{text:tr('화면을 위로 끌어서(또는 위쪽 방향키) 달려 보세요.'),hand:'drag',begin(){this.d=P.d},done(){return P.d-this.d>3}},
  {text:tr('셰프가 돌아보면 멈춰야 해요. 손을 떼고 기다리세요!'),hand:'',brief:2.2,begin(){this.t=0;W.ph='warn';W.t=0;W.fake=false;W.tm=99;this.s=0},done(dt){this.t+=dt;if(this.t>2.4&&!this.s){this.s=1;see();W.tm=99}if(G.failed){W.ph='back';return'retry'}if(this.t>4.4){W.ph='back';W.tm=99;return true}return false}},
  {text:tr('상자 뒤 초록 자리에 숨으면 셰프가 봐도 안 들켜요. 가 보세요!'),hand:'drag',begin(){W.ph='back';W.tm=99;P.inv=0},done(){return P.hid}}]};
});
