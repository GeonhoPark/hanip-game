import {tr} from '../../js/lang.js';
import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
import {createParts,st,rgb,blend} from '../../js/parts.js';
import {createChef,createKnife} from '../../js/chef.js';
import {touch as skinned} from '../../js/touch.js';
import {createLiving} from '../../js/living.js';
import {outfit,dressed} from '../../js/suit.js';
// 셰프는 바로 너! 혼자면 내가 셰프가 되어 두부를 썰고, 함께 하면 차례로 셰프가 된다
const TURNS=n=>n<=2?4:n==3?6:n;
const def={id:'chef',title:tr('셰프는 바로 너!'),bg:'#7fcdd6',ground:'#b0764a',rich:true,multi:{limit:n=>TURNS(n)*15,free:true},stick:true,act:tr('썰기!'),endLen:4.4,camSpeed:4,
 how:[tr('끌어서 칼을 옮기고, 썰기!로 내리쳐요.'),tr('좌우로 끌면 세로, 위아래는 가로 썰기.'),tr('파란 언두부는 두 번 쳐야 깨져요.')],
 ranks:[[0,tr('칼 잡은 초보')],[600,tr('보조 요리사')],[1500,tr('두부 요리사')],[3000,tr('수석 요리사')],[5000,tr('총주방장')],[8000,tr('전설의 칼잡이')]]};
const BX=5.2,BZ=3.6,ROUND=60;
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,glow,cyl,sph,rbox,box,sfx}=G,MP=G.mp;if(MP)root.querySelectorAll('#count p').forEach((p,i)=>i?p.remove():p.textContent=tr('돌아가며 셰프가 돼요. 셰프는 썰기!, 두부는 빨간 줄을 피해 구르기!'));
const K=createParts(G,'chef'),{L,food,wet,lathe,proto,M,prop}=K;L?.reach(1.5);S.fog=new T.Fog(def.bg,40,85);
// ---- 부엌: 앞 조리대와 도마, 셰프 뒤로 가스불과 창문이 있는 뒤 조리대
const V=createLiving(G,K),TY=-.72,deco=group(),stone=V.stoneM(9,4,'#f7efe2','#dccbb0','#a99478');G.live=dt=>V.live(dt);
{const top=add(rbox(44,.55,17.9,.16),stone,0,TY-.275,4.05,S,false),p=top.geometry.attributes.position,u=top.geometry.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/44+.5,p.getZ(i)/17.9+.5);
 const teal=food('#2f7f86',{roughness:.6}),tealD=food('#25686f',{roughness:.6}),knob=wet('#ffcf4a',.2);add(box(43.6,8,17),teal,0,-5.2,4.05,S,false);const fl=add(new T.PlaneGeometry(60,14),M.tile('#cf8a5c','#bd774b','#8c5234',16,4),0,-6.6,-7,S,false);fl.rotation.x=-Math.PI/2;
 add(box(44,8,2.9),teal,0,-4.1,-10.95,S,false);for(let x=-15;x<=15;x+=3){add(rbox(2.7,2.5,.12,.05),tealD,x,-1.6,-9.48,deco,false);add(sph(.11,12),knob,x+1,-.75,-9.38,deco,false)}
 const b=add(rbox(44,.4,3.3,.12),stone,0,.05,-10.9,S,false);b.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=i%2?v*.2:v);
 add(box(44,30,.5),V.brickM('#8fd0cc','#79bfbd','#e9f5f0',9,6.2),0,5,-12.9,S,false)}
// 도마: 결을 따라 홈이 파인 두툼한 나무
add(rbox(BX*2+1.3,.7,BZ*2+1.2,.22),M.wood('#cf9455',.55),0,-.36,0,deco);[-1,1].forEach(s=>add(rbox(.5,.72,BZ*2+1.22,.2),M.wood('#9c5f32',.5),s*(BX+.55),-.36,0,deco));V.board(BX*2+.55,BZ*2+.9).position.y=-.006;
if(L){L.shade(0,TY+.014,.15,1,.8).scale.set(8.4,6.2,1);L.shade(0,TY+.012,-3.7,1,.4).scale.set(3.6,1.7,1)}
// 뒤 조리대
V.stove(S,-4.75,.25,-10.8,{s:1.04,mist:.62});V.rail(S,-4.6,6.6,-12.45,6.2,[['ladle',-1.9],['turner',-.55],['whisk',.75],['mitt',2.05]]);
V.pane(S,5.15,6.1,-12.6,{w:3.9,h:4.1,dot:'#ff8f5c'});{const g=group(4.5,.25,-10.7,deco);for(let i=0;i<4;i++)K.bowl(.98,.62,['#e8573f','#fffaf2','#f2b632','#fffaf2'][i],g,i*.2)}V.bottle(S,6.6,.25,-11,{l:tr('참기름'),c:'#7a3a10',cap:'#f2b632',s:.7,ry:-.2});
V.pan(S,9.9,.25,-10.8,{ry:.5});V.shelf(S,-11,5.6,-12,5.4,[['jar',-1.9,'#e8c274',tr('콩')],['jar',-.6,'#c8361f',tr('고추')],['jar',.7,'#f7ecd2',tr('깨')],['plant',1.95,.75,'#fffaf0',1]]);V.shelf(S,12.4,6.4,-12,4.6,[['bowl',-1.4,'#2f5fe0'],['book',-.2],['plant',1.5,.8]]);
[['bowls',-9.4,-2.9,1.1],['milk',9.6,-2.4,1.1],['eggs',-9.8,1.9,1.05],['fruit',9.2,2.2,1]].forEach(([k,x,z,s])=>{const p=prop[k]();p.position.set(x,TY,z);p.scale.setScalar(s);p.rotation.y=x>0?-.4:.4;S.add(p);if(L)L.shade(0,.012,0,1.9,.55,p)});
// 앞쪽 가까이: 행주, 송송 썬 파, 당근, 마늘과 고추
V.towel(S,-3.2,TY,6.45,{c:'#2f7fbf'});V.scallion(S,3.15,TY,6.15,{s:.92});V.garlic(S,-.2,TY,6.1,{s:.85});V.carrot(S,-1.9,TY,9.3,{s:.95});V.leek(S,7.9,TY,5.6,{ry:.5});V.leek(S,-8.4,TY,5.4,{ry:-.2});V.bottle(S,-7.4,TY,-2.6,{ry:.4});
V.motes(S,2,5,-6,[13,9,8],22);K.bake(deco);
const chef=createChef(G,K,{legs:false});chef.g.position.set(0,-1.1,-7.2);
// ---- 두부: 두 쪽으로 갈라졌다가 다시 착 붙는다
const milk=skinned(wet('#fffefb',.42,.35,{bumpMap:M.crumb,bumpScale:.25}),'tofu'),iceM=wet('#9fdcff',.08,1,{emissive:'#1f6fae',emissiveIntensity:.18}),
 // 한 번 맞아 금이 간 언두부
 crackM=wet('#fff',.12,1,{emissive:'#1f6fae',emissiveIntensity:.12,map:G.tex(256,256,g=>{g.fillStyle='#9fdcff';g.fillRect(0,0,256,256);g.lineCap='round';for(const[c,w]of[['#3f8fc4',11],['#ffffff',6]]){g.strokeStyle=c;g.lineWidth=w;for(let i=0;i<7;i++){const a=i*.9+.3;let x=128,y=110;g.beginPath();g.moveTo(x,y);for(let k=1;k<5;k++){x+=Math.cos(a+(k%2?.45:-.45))*34;y+=Math.sin(a+(k%2?.45:-.45))*34;g.lineTo(x,y)}g.stroke()}}})}),goldM=wet('#ffd75a',.15,1,{emissive:'#a86a00',emissiveIntensity:.4}),halfG=rbox(.62,1.06,1.2,.13);
// 함께 하기에서 두부를 맡은 사람은 자기 두부 스킨을 입는다
function tofu(color,m=milk,suit){const o=outfit(suit),dye=o?.dye('#fffdf6');if(dye){m=m.clone();m.color.set(dye)}const g=group(),b=group(0,0,0,g),h=[-1,1].map(s=>add(halfG,m,s*.3,.6,0,b)),f=G.face(b,.62,.88,.68);f.g.rotation.x=-.12;[-1,1].forEach(s=>{const k=add(sph(.15,12),m,s*.3,.08,.26,b);k.scale.y=.7});const r=add(new T.RingGeometry(.86,1.02,4,1,Math.PI/4),glow(color,{transparent:true,opacity:.85,depthWrite:false}),0,.03,0,g,false);r.rotation.x=-Math.PI/2;r.visible=!!color;if(o){o.box(1.22,1.06,1.2);o.root.position.y=.6;b.add(o.root)}return{g,b,h,f,r,o,sq:0,sv:0,cut:0}}
const paint=(v,m)=>v.b.children.forEach(o=>{if(o.isMesh)o.material=m});
function pose(v,b,dt){v.sv+=(-250*v.sq-12*v.sv)*dt;v.sq=cl(v.sq+v.sv*dt,-.4,.45);const c=b.stun>0?1:0;if(v.was&&!c){v.sv+=9;sfx.plop()}v.was=c;v.cut+=(c-v.cut)*Math.min(1,dt*18);v.h.forEach((m,i)=>{m.position.set((i?1:-1)*(.3+v.cut*.4),.6+v.cut*.1,0);m.rotation.z=(i?-1:1)*v.cut*.36});v.f.g.visible=v.cut<.4||b.dizzy;if(v.o)v.o.body.visible=v.cut<.06;
 const sp=Math.hypot(b.vx||0,b.vz||0),w=G.clock*14,k=Math.min(1,sp/4)*(b.roll>0?0:1),s=1-v.sq*.5;v.g.position.set(b.x,Math.abs(Math.sin(w))*.2*k+(b.roll>0?Math.sin(cl(b.roll/.34,0,1)*3.14)*.7:0),b.z);v.b.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));v.b.rotation.set(b.roll>0?(1-b.roll/.34)*6.283*Math.sign(b.vz||1):0,Math.sin(b.dir||0)*.8,Math.sin(w)*.08*k+(b.roll>0?-(1-b.roll/.34)*0:0));v.f.mood(b.stun>0?1:b.fear>0?1:0)}
const me=tofu(MP?'#ffffff':null,milk,MP&&dressed('tofu')),P={x:0,z:1.5,vx:0,vz:0,dir:0,stun:0,inv:0,roll:0,cool:0,hn:0,by:-1};
// ---- 칼과 조준선
const knives=[0,1].map(()=>{const g=createKnife(G,K,7.6);S.add(g);g.userData.y=4;return g});
const strip=(w,o,c='#ff1f0f')=>{const g=new T.PlaneGeometry(1,w);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,glow(c,{transparent:true,opacity:o,depthWrite:false}));m.visible=false;S.add(m);return m};
const aimL=[0,1].map(()=>strip(.1,.75)),warnL=[...Array(8)].map(()=>({a:strip(1.3,.28),b:strip(.14,.95)})),scars=[...Array(20)].map(()=>strip(.05,.55,'#8a5222'));let scarI=0;
// 칼이 지나간 자리의 번쩍임
const flashT=K.pic(4,64,(u,v)=>[255,255,255,255*Math.pow(1-v,2.2)]),flash=[0,1].map(()=>{const m=add(new T.PlaneGeometry(1,2.6),glow('#fff',{map:flashT,transparent:true,opacity:0,depthWrite:false,side:2}),0,1.32,0,S,false);m.receiveShadow=false;m.visible=false;return m});let fl=0,nod=0;
const lay=(m,ax,c,y)=>{m.rotation.y=ax?0:Math.PI/2;m.scale.x=(ax?BX:BZ)*2+.5;ax?m.position.set(0,y,c):m.position.set(c,y,0);m.visible=true};
// 칼질 하나: ax 0이면 x=cx 세로줄, 1이면 z=cz 가로줄, tw면 둘 다. at 시각에 떨어진다
let cuts=[];const A={x:0,z:0,ax:0,cool:0,stun:0,cn:0,last:null,hold:0};
const linesOf=c=>c.tw?[[0,c.x],[1,c.z]]:[[c.ax,c.ax?c.z:c.x]],REACH=.74;
const over=(c,b)=>Math.min(...linesOf(c).map(([ax,v])=>Math.abs((ax?b.z:b.x)-v)));
let g3={},foes=[],combo=0,sliced=0,left=ROUND,wait=0,made=0,items=[],turn=-1,chefSlot=MP?-1:0,order=[],robot=[],len=15;
const isChef=()=>!MP||chefSlot==MP.slot,rush=()=>G.items.active('rush'),nick=s=>MP?.roster.find(p=>p.slot==s)?.nick||'';
const local=()=>G.t-turn*len;
function swing(){if(A.cool>0||A.stun>0||(MP&&(local()<1.8||local()>len-.9)))return;const lead=MP?.82/Math.sqrt(G.D.sp):.4,c={ax:A.ax,x:A.x,z:A.z,at:G.t+lead,tw:G.items.active('bean'),by:MP?MP.slot:0};A.cool=(MP?1:.72)*(rush()?.5:1);cuts.push(c);A.cn++;A.last=c;MP?.push();G.hiss(500,2200,.2,.4);if(G.tut)c.at=G.clock+lead}
const now=()=>G.tut?G.clock:G.t;
function land(c){c.done=.3;fl=1;linesOf(c).forEach(([ax,v],i)=>{const m=flash[i];m.scale.x=(ax?BX:BZ)*2+.4;m.rotation.y=ax?0:Math.PI/2;m.position.set(ax?0:v,1.32,ax?v:0);m.userData.on=!G.calm});if(!c.tw)flash[1].userData.on=false;sfx.thud();G.hiss(2600,500,.09,.6);G.shake=Math.max(G.shake,.22);for(const[ax,v]of linesOf(c)){lay(scars[scarI++%20],ax,v,.012+scarI%20*.0006);for(let i=0;i<4;i++)G.spray(ax?rnd(-BX,BX):v,.1,ax?v:rnd(-BZ,BZ),2,'#e8c088',2.5)}
 if(MP){if(isChef()||G.out)grab(c);else if(P.stun<=0&&P.inv<=0){const d=over(c,P);if(d<REACH){if(G.items.active('bean')){clang(P);G.say(tr('탱! 막았다'))}else{P.stun=1.5;P.inv=2.7;P.hn++;P.by=c.by;me.sv+=9;MP.push();sfx.bad();G.shake=.4;G.spray(P.x,.8,P.z,16,'#fffdf6',5);G.say(tr('싹둑!'))}}else if(d<1.35){G.score+=10;G.say(tr('아슬아슬! +10'));sfx.good()}}return}
 let n=0;for(const b of foes){if(b.stun>0||b.gone||over(c,b)>=REACH*(b.k=='mini'?.82:1))continue;if(b.k=='ice'&&!b.crack){b.crack=true;b.life=Math.max(b.life,6);paint(b.v,crackM);b.v.sv+=6;clang(b);A.stun=.7;combo=0;G.say(tr('쩍! 한 번 더!'));continue}
  if(b.k=='ice'){clang(b);G.spray(b.x,.9,b.z,16,'#9fdcff',6)}n++;b.stun=9;b.gone=.75;V.poof(b.x,.5,b.z,'#fffdf4',4,.8);b.v.sv+=9;combo++;sliced++;const p=Math.round((b.k=='mini'?100:50)*Math.min(3,1+Math.floor(combo/4)*.5))*(rush()?2:1);if(!G.tut)G.score+=p;G.spray(b.x,.8,b.z,14,'#fffdf6',5);sfx.good();G.say(n>1?tr`${n}모 한 번에! +${p}`:combo>3?tr`연속 ${combo}모! +${p}`:'+'+p)}
 if(!n&&A.stun<=0)combo=0;grab(c)}
const clang=b=>{G.tone(1900,1500,.3,.35,'triangle');G.tone(2700,2300,.2,.2);G.spray(b.x,1.1,b.z,14,'#bfe9ff',6);G.shake=.35};
// ---- 아이템: 셰프는 썰고 두부는 먹는다
function put(k){const o={k,x:(G.items.rand()*2-1)*(BX-1),z:(G.items.rand()*2-1)*(BZ-.9),t:7,b:G.badge(k,1.5)};S.add(o.b);items.push(o)}
const got=o=>{G.spray(o.x,1,o.z,16,'#ffd447',5);G.items.take(o.k);S.remove(o.b);o.t=-1};
const grab=c=>{if(!G.out)items.forEach(o=>{if(o.t>0&&over(c,o)<REACH)got(o)});items=items.filter(o=>o.t>0)};
function loot(dt){for(const o of items){o.t-=dt;o.b.position.set(o.x,.95+Math.sin(G.clock*4)*.12,o.z);o.b.visible=o.t>2||Math.sin(G.clock*18)>-.3;if(!isChef()&&!G.out&&P.stun<=0&&o.t>0&&Math.hypot(P.x-o.x,P.z-o.z)<1.15)got(o);else if(o.t<=0)S.remove(o.b)}items=items.filter(o=>o.t>0)}
// ---- 혼자 할 때의 두부들
function foe(k){made++;const r=Math.random(),s=G.D.sp;k??=made>7&&r<(s>1.1?.13:s<1?.05:.08)&&foes.filter(b=>b.k=='ice').length<(s>1.1?2:1)?'ice':made>8&&r>.84?'mini':'plain';let x,z,n=0;do{x=rnd(-BX+.8,BX-.8);z=rnd(-BZ+.7,BZ-.7)}while(n++<12&&foes.some(b=>Math.hypot(b.x-x,b.z-z)<1.5));const v=tofu(null,k=='ice'?iceM:k=='mini'?goldM:milk);v.g.scale.setScalar(.01);foes.push({k,x,z,vx:0,vz:0,dir:0,stun:0,roll:0,t:0,go:0,tx:x,tz:z,life:k=='ice'?rnd(6,9):99,react:rnd(.1,.34)*G.D.react,v})}
function brain(b,dt){b.t+=dt;const z0=b.k=='mini'?.68:1;b.v.g.scale.setScalar(z0*(b.gone?1:cl(b.t*4,0.01,1)));if(b.gone){b.gone-=dt;if(b.gone<.25)b.v.g.scale.setScalar(Math.max(.01,z0*b.gone*4));pose(b.v,b,dt);return b.gone>0}
 b.life-=dt;if(b.life<0){b.gone=.25;return true}
 const c=cuts.find(c=>!c.done&&over(c,b)<1.05);let ax=0,az=0,sp=1.5*G.D.sp*(b.k=='mini'?1.7:1);if(c&&!G.tut&&b.k!='ice'){b.w=(b.w||0)+dt;if(b.w>b.react){const l=linesOf(c).sort((p,q)=>Math.abs((p[0]?b.z:b.x)-p[1])-Math.abs((q[0]?b.z:b.x)-q[1]))[0],e=l[0]?b.z-l[1]:b.x-l[1],lim=l[0]?BZ:BX,s=(l[0]?b.z:b.x)*Math.sign(e||1)>lim-1?-Math.sign(e||1):Math.sign(e||1);l[0]?az=s:ax=s;sp=G.D.flee;b.fear=.3}}else{b.w=0;b.go-=dt;if(b.go<=0){b.go=rnd(.8,2.6);b.tx=rnd(-BX+.7,BX-.7);b.tz=rnd(-BZ+.6,BZ-.6)}const dx=b.tx-b.x,dz=b.tz-b.z,l=Math.hypot(dx,dz);if(l>.2&&!G.tut){ax=dx/l;az=dz/l}}
 b.fear=(b.fear||0)-dt;const f=Math.min(1,dt*9);b.vx+=(ax*sp-b.vx)*f;b.vz+=(az*sp-b.vz)*f;b.x=cl(b.x+b.vx*dt,-BX+.55,BX-.55);b.z=cl(b.z+b.vz*dt,-BZ+.5,BZ-.5);b.dir=Math.atan2(b.vx,Math.abs(b.vz)+.6);pose(b.v,b,dt);return true}
// ---- 셰프의 손
function aim(dt){A.cool-=dt;A.stun-=dt;const s=7.4*(G.items.active('glue')?.4:1);if(A.stun>0)return;const busy=A.last&&!A.last.done;if(!busy){A.x=cl(A.x+G.ax*s*dt,-BX+.3,BX-.3);A.z=cl(A.z+G.az*s*.8*dt,-BZ+.3,BZ-.3);const h=Math.abs(G.ax)-Math.abs(G.az);if(Math.hypot(G.ax,G.az)>.3){A.hold=h>.15?A.hold<0?0:A.hold+dt:h<-.15?A.hold>0?0:A.hold-dt:A.hold;if(A.hold>.07)A.ax=0;else if(A.hold<-.07)A.ax=1}}}
function runner(dt){P.inv-=dt;P.cool-=dt;P.roll-=dt;if(P.stun>0){P.stun-=dt;P.vx=P.vz=0;return}
 if(P.roll<=0){const s=4.7*(G.items.active('glue')?.45:1),f=Math.min(1,dt*11);P.vx+=(G.ax*s-P.vx)*f;P.vz+=(G.az*s-P.vz)*f}P.x=cl(P.x+P.vx*dt,-BX+.55,BX-.55);P.z=cl(P.z+P.vz*dt,-BZ+.5,BZ-.5);if(Math.hypot(P.vx,P.vz)>.3)P.dir=Math.atan2(P.vx,Math.abs(P.vz)+.6);
 if(local()>1.8)G.score+=dt*8*(rush()?2:1)}
// 다른 친구가 셰프일 때 보이는 조준
const far={x:0,z:0,ax:0};
const kp=new T.Vector3(),kv=new T.Vector3(),hl=new T.Vector3(),hr=new T.Vector3();
function draw(dt){const mine=isChef()&&!G.out,q=mine?A:far,tw=mine?G.items.active('bean'):far.tw,next=cuts.find(c=>!c.done),last=cuts.findLast(c=>c.done>0),rest=MP&&(turn<0||local()<1.8);
 aimL.forEach((m,i)=>{m.visible=false;const ax=i?1-q.ax:q.ax;if((!i||tw)&&!next&&!rest&&(A.stun<=0||!mine))lay(m,ax,ax?q.z:q.x,.03);m.material.opacity=mine?.75:.3});
 warnL.forEach(w=>w.a.visible=w.b.visible=false);let wi=0;for(const c of cuts)if(!c.done)for(const[ax,v]of linesOf(c)){const w=warnL[wi++];if(!w)break;lay(w.a,ax,v,.02);lay(w.b,ax,v,.034)}
 fl=Math.max(0,fl-dt*6.5);flash.forEach(m=>{m.visible=fl>.02&&!!m.userData.on;m.material.opacity=fl*.8});nod+=((last?1:next?-.5:0)-nod)*Math.min(1,dt*18);chef.step(G.clock,dt,!!next);
 knives.forEach((g,i)=>{const c=next||last,s=c||q,show=!i||(c?c.tw:tw);g.visible=show;const ax=(i?1-(c?c.ax:q.ax):(c?c.ax:q.ax)),u=c&&!c.done?cl((c.at-now())/.12,0,1):0,y=c?c.done?.02:u*4.1+(1-u)*.02:2.5+Math.sin(G.clock*3+i)*.12;const f=c&&(c.done||u<1)?1:Math.min(1,dt*16);kv.set(ax?s.x*.25:s.x,y,ax?s.z:s.z*.12);if(A.stun>0&&mine)kv.x+=Math.sin(G.clock*60)*.08;g.position.lerp(kv,f);const ry=ax?0:-Math.PI/2;g.rotation.y+=(ry-g.rotation.y)*Math.min(1,dt*18)});
 const k0=knives[0],hv=v=>{v.set(-4.7,1.15,0).applyAxisAngle(kp.set(0,1,0),k0.rotation.y).add(k0.position)};hv(hr);const lim=v=>{v.sub(chef.g.position);v.x=cl(v.x,-4.2,4.2);v.z=cl(v.z,.6,4.4);v.y=cl(v.y,.6,5.6);return v};lim(hr);hl.set(-2.2,1.3,1.6);if(knives[1].visible){hl.set(-3,2.6,3)}
 // 칼이 있는 쪽 손이 칼을 따라간다
 hr.x=Math.max(hr.x,.6);chef.hands(hl,hr);chef.g.position.x+=((q.x||0)*.3-chef.g.position.x)*Math.min(1,dt*4);chef.head.rotation.y=(q.x-chef.g.position.x)*.12;chef.head.rotation.x=.3+(G.calm?0:nod*.16);chef.look(0,-.6);chef.mood(rush()?.7:A.stun>0&&mine?.2:.1,mine&&combo>2);chef.head.rotation.z=A.stun>0&&mine?Math.sin(G.clock*30)*.1:0;
 if(MP){me.g.visible=!mine&&!G.out&&!(P.inv>0&&P.stun<=0&&Math.sin(G.clock*36)<-.3)&&turn>=0;if(me.gold!=(G.items.active('bean')&&!mine)){me.gold=G.items.active('bean')&&!mine;paint(me,me.gold?goldM:milk)}pose(me,P,dt)}}
// ---- 함께 하기: 차례, 소식
const seen={};
if(MP)MP.onMove=(slot,v)=>{const q=seen[slot]??={cn:0,hn:0};if((v[4]||0)>q.cn){q.cn=v[4];if(slot==chefSlot)cuts.push({ax:v[5],x:v[6],z:v[7],at:Math.max(v[8],G.t+.3),tw:v[9]>.5,by:slot})}if((v[10]||0)>q.hn){q.hn=v[10];if(v[11]==MP.slot&&!G.out){sliced++;const p=40*(rush()?2:1);G.score+=p;sfx.good();G.say(tr`${nick(slot)} 썰었다! +${p}`)}}};
function turns(){const i=Math.min(TURNS(MP.roster.length)-1,Math.floor(G.t/len));if(i!=turn){turn=i;chefSlot=order[i%order.length];cuts=[];items.forEach(o=>S.remove(o.b));items=[];Object.assign(A,{x:0,z:0,ax:0,cool:0,stun:0,last:null});const k=MP.roster.findIndex(p=>p.slot==MP.slot),a=k/MP.roster.length*6.283;Object.assign(P,{x:Math.cos(a)*3,z:Math.sin(a)*2,vx:0,vz:0,stun:0,inv:2,roll:0});
  const R=G.fork(500+i);robot=[...Array(10)].map((_,j)=>({at:2.9+j*1.25,ax:R()<.5?0:1,x:(R()*2-1)*(BX-.6),z:(R()*2-1)*(BZ-.5),tw:R()<.2,by:-2}));if(!G.out)G.say(isChef()?tr('내가 셰프다!'):tr`${nick(chefSlot)} 셰프!`);sfx.power();G.label(isChef()?tr('썰기!'):tr('구르기'))}
 // 셰프 차례인 친구가 나갔으면 정해진 순서로 칼이 저절로 움직인다
 if(chefSlot!=MP.slot?MP.isOut(chefSlot):G.out)for(const r of robot)if(!r.on&&local()>r.at-.85){r.on=true;if(r.at-local()>.3)cuts.push({...r,at:r.at+turn*len})}
 if(!isChef()){const v=MP.sample(chefSlot),w=MP.raw(chefSlot);if(v&&v.length>13){far.x=v[12];far.z=v[13];far.ax=w[5]||0;far.tw=w[14]>.5}}}
G.ghosts(p=>{const m=tofu(p.color,milk,p.suit('tofu')),b={x:0,z:0};return{g:m.g,solid:true,top:2.1,v0:[0,0,0,0],draw(v,dt){const c=chefSlot==p.slot;m.g.traverse(o=>{if(o!=m.g&&o.isMesh)o.layers.set(c?1:0)});if(c){m.g.position.set(chef.g.position.x,7.6,-7);return}b.vx=(v[0]-b.x)/Math.max(dt,.005);b.vz=(v[1]-b.z)/Math.max(dt,.005);b.x=v[0];b.z=v[1];b.dir=v[2]||0;b.stun=v[3]>.5?1:0;b.roll=0;pose(m,b,dt)}}},.8);
// 엔딩: 두부 한 접시
const din=group(0,0,0);{K.dish(3.3,din,'#2f5fe0');for(let i=0;i<9;i++){const m=add(rbox(.5,1.05,1.35,.08),milk,(i-4)*.52,.62,0,din);m.rotation.z=-.22}const r=wet('#d8341c',.15);for(let i=0;i<9;i++){const m=add(K.lump(sph(.3,12),.14,6,i),r,(i-4)*.52+.1,1.16,Math.sin(i*2)*.2,din,false);m.scale.set(.9,.35,1.2)}K.rings([...Array(16)].map((_,i)=>[(i%8-3.5)*.58,1.24,(i%3-1)*.36,i,0,i,1]),din);K.sesame([...Array(24)].map((_,i)=>[Math.sin(i*2.4)*2.1,1.26,Math.cos(i*1.7)*.42]),din);const s=prop.sauce();s.position.set(3.9,0,1.6);din.add(s)}
const wipe=()=>{foes.forEach(b=>S.remove(b.v.g));foes=[];items.forEach(o=>S.remove(o.b));items=[];cuts=[]};
return{P,A,swing,get foes(){return foes},get cuts(){return cuts},get chefSlot(){return chefSlot},get turn(){return turn},order:()=>order,
 net:()=>[P.x,P.z,P.dir,P.stun>0?1:0,A.cn,A.last?.ax||0,A.last?.x||0,A.last?.z||0,A.last?.at||0,A.last?.tw?1:0,P.hn,P.by,A.x,A.z,G.items.active('bean')?1:0],
 act(){if(isChef())swing();else if(P.cool<=0&&P.stun<=0){let x=G.ax,z=G.az,l=Math.hypot(x,z);if(l<.1){x=Math.sin(P.dir);z=0;l=Math.abs(x)||1;if(Math.abs(x)<.1)x=l=1}P.vx=x/l*10;P.vz=z/l*10;P.roll=.34;P.cool=1.1;sfx.hop()}},
 items:{bean:{spawn:()=>put('bean'),start(){},end(){P.inv=Math.max(P.inv,.4)}},rush:{start(){},end(){}},glue:{spawn:()=>put('glue'),start(){}}},
 reset(){wipe();combo=sliced=made=wait=0;left=ROUND;turn=-1;chefSlot=MP?-1:0;Object.assign(A,{x:0,z:0,ax:0,cool:0,stun:0,cn:0,last:null,hold:0});Object.assign(P,{x:0,z:1.5,vx:0,vz:0,dir:0,stun:0,inv:0,roll:0,cool:0,hn:0,by:-1});if(MP){len=MP.limit/TURNS(MP.roster.length);order=MP.roster.map(p=>p.slot);const R=G.fork(9);for(let i=order.length;i-->1;){const j=Math.floor(R()*(i+1));[order[i],order[j]]=[order[j],order[i]]}}scars.forEach(m=>m.visible=false);din.visible=false;me.g.visible=false;chef.g.visible=true;chef.g.position.set(0,-1.1,-7.2);knives.forEach(k=>k.position.set(0,2.5,0));if(!MP&&!G.tut)for(let i=0;i<4;i++)foe('plain');draw(.02)},
 idle(dt){A.x=Math.sin(G.clock*.7)*2.6;A.ax=0;cuts=[];foes=foes.filter(b=>brain(b,dt)||S.remove(b.v.g)&&0);draw(dt)},
 pose(){draw(.016)},
 status:()=>tr`${Math.ceil(left)}초 남음`,
 step(dt){if(MP)turns();if(!G.out)isChef()?aim(dt):runner(dt);for(const c of cuts){if(c.done)c.done-=dt;else if(now()>=c.at)land(c)}cuts=cuts.filter(c=>c.done===undefined||c.done>0);if(A.last&&!cuts.includes(A.last)&&A.last.done!==undefined)A.last.done=A.last.done||.0001;
  if(!MP){foes=foes.filter(b=>{if(brain(b,dt))return true;S.remove(b.v.g);return false});if(!G.tut){left-=dt;wait-=dt;const n=Math.min(8,4+Math.floor(G.t/14));if(foes.filter(b=>!b.gone&&b.k!='ice').length<n&&wait<=0){foe();wait=.45/G.D.sp}if(left<=5&&left>0&&Math.ceil(left)!=Math.ceil(left+dt))G.tone(700,690,.12,.3,'square');if(left<=0){left=0;draw(dt);G.end();return}}}
  loot(dt);draw(dt)},
 endStart(){wipe();me.g.visible=false;aimL.forEach(m=>m.visible=false);warnL.forEach(w=>w.a.visible=w.b.visible=false);scars.forEach(m=>m.visible=false);G.rivals?.list.forEach(x=>x.g.visible=false);knives.forEach(k=>k.visible=false);G.say(tr('주문하신 두부 나왔습니다!'))},
 ending(t){din.visible=true;const u=ease(seg(t,.2,1.1));din.position.set(0,.05+(1-u)*7,.6);if(u>=1&&!this.w){this.w=1;sfx.thud();G.spray(0,.5,.6,20,'#ffd447',6)}if(t<.2)this.w=0;chef.mood(0,true);chef.step(G.clock,.016);chef.head.rotation.set(.2,0,Math.sin(G.clock*4)*.08);chef.g.position.x*=.95;hl.set(-2.4,3.4+Math.sin(G.clock*6)*.2,1.6);hr.set(2.4,3.4+Math.cos(G.clock*6)*.2,1.6);chef.hands(hl,hr);if(t>2.2&&this.w==1){this.w=2;sfx.win();G.say(tr('두부 한 접시 완성!'))}},
 camera(m){const w=G.wide;if(m=='end'||m=='over'){const k=Math.min(w,1.65);return[0,1.5+5*k,1.5+7*k,0,1.1,-.6]}if(m=='menu')return[0,7.4*w,11*w,0,1.2,-2];return G.tall?[0,12.4*w,9.6*w,0,0,-.5]:[0,12.6*w,12*w,0,.4,-1.5]},
 stat:()=>tr`두부 ${sliced}모`,
 bot(){if(isChef()){const t=(MP?MP.others.filter(o=>!MP.isOut(o.slot)).map(o=>MP.sample(o.slot)).filter(Boolean).map(v=>({x:v[0],z:v[1]})):foes.filter(b=>!b.gone&&b.k!='ice')).sort((a,b)=>Math.abs(a.x-A.x)-Math.abs(b.x-A.x))[0];if(!t)return{x:G.tut?1:0,z:0};if(G.tut&&g3.n===0){if(A.ax!=1||Math.abs(t.z-A.z)>.3)return{x:0,z:Math.sign(t.z-A.z)||1};this.act();return{x:0,z:0}}const d=t.x-A.x;if(Math.abs(d)<.3){this.act();return{x:0,z:0}}return{x:Math.sign(d),z:0}}
  const c=cuts.find(c=>!c.done&&over(c,P)<1.1);if(!c)return{x:Math.sin(G.clock),z:Math.cos(G.clock*.7)};const[ax,v]=linesOf(c)[0],e=ax?P.z-v:P.x-v,l=ax?BZ:BX,s=Math.abs(ax?P.z:P.x)>l-1?-Math.sign(ax?P.z:P.x):Math.sign(e||1);return ax?{x:0,z:s}:{x:s,z:0}},
 tut:[{text:tr('화면을 좌우로 끌어서(또는 방향키) 칼을 옮겨 보세요.'),hand:'side',begin(){this.x=A.x;this.d=0},done(){this.d=Math.max(this.d,Math.abs(A.x-this.x));return this.d>2}},
  {text:tr('두부 위에서 썰기! 버튼(또는 스페이스)을 누르세요.'),hand:'',begin(){wipe();sliced=0;foe('plain')},done(){return sliced>0}},
  {text:tr('이번엔 위아래로 끌면 칼이 가로로 돌아가요. 가로로 썰어 보세요!'),hand:'',begin(){g3=this;wipe();this.n=0;sliced=0;foe('plain');foe('plain')},done(){const c=cuts.find(c=>c.done);if(c&&c.ax==1)this.n=1;if(!foes.length&&!this.n)return'retry';return!!this.n}}]};
});
