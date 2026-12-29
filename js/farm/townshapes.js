// 목장, 음식공장, 한입식당과 동물, 음식의 3D 모양. 건물은 세 칸(가로세로 3)이고 앞은 +z 쪽이다. 단계마다 하나씩 있다
import {add,grp,model} from '../chars.js';
import * as T from '../../vendor/three.module.min.js';
import {merge,ball,rod,cone,bx,rb,hash,pick,turn,big,link,foliage,gable,wedge,pane,door,WHITE,STONE,PLANK,GREEN} from './models.js';
const INK='#2b1512',RED=['#d9412c','#c93a26'],torus=(r,t,a=8,b=18,q=6.2832)=>new T.TorusGeometry(r,t,a,b,q),cap=(r,l)=>new T.CapsuleGeometry(r,l,4,10);
const plot=(c,edge)=>{add(rb(2.92,.1,2.92,.04),edge,0,.03,0);add(rb(2.76,.05,2.76,.02),c,0,.075,0)};
// 널빤지 벽으로 된 상자. s: 앞뒤와 옆의 색
const wall=(w,h,d,x,y,z,s,p)=>{add(bx(w-.04,h,d-.04),s[1],x,y+h/2,z,p);const n=Math.round(w/.13),m=Math.round(d/.13);for(let i=0;i<n;i++)for(const q of[-1,1])add(bx(w/n*.95,h,.04),s[i%2],x+(i-(n-1)/2)*w/n,y+h/2,z+q*d/2,p);for(let i=0;i<m;i++)for(const q of[-1,1])add(bx(.04,h,d/m*.95),s[i%2],x+q*w/2,y+h/2,z+(i-(m-1)/2)*d/m,p);for(const a of[-1,1])for(const b of[-1,1])add(rb(.09,h+.02,.09,.02),WHITE,x+a*w/2,y+h/2,z+b*d/2,p)};
const rail=(x,z,l,side)=>{const g=grp(x,.1,z);if(side)g.rotation.y=Math.PI/2;for(const y of[.18,.36])add(rb(l,.06,.04,.012),'#f7ecd4',0,y,0,g);const n=Math.round(l/.34);for(let i=0;i<=n;i++)add(rb(.08,.5,.08,.02),WHITE,(i/n-.5)*l,.25,0,g)};
function ranch(lv){
  plot('#c9b06a','#a98a4c');for(let i=0;i<46;i++)turn(add(bx(.13,.012,.018),pick(['#e8cf82','#f3dd97','#b89a55'],i),(hash(i)-.5)*2.5,.105,(hash(i+50)-.5)*2.5),0,hash(i+9)*3);
  rail(0,-1.38,2.76);rail(-1.38,0,2.76,1);rail(1.38,0,2.76,1);rail(-.86,1.38,1.04);rail(.86,1.38,1.04);for(const s of[-1,1]){add(rb(.12,1.1,.12,.02),PLANK[0],s*.33,.6,1.38);add(ball(.07,9,7),'#ffc93d',s*.33,1.2,1.38)}add(rb(.86,.2,.07,.02),PLANK[2],0,1.03,1.38);big(add(ball(.07,9,7),WHITE,0,1.03,1.43),.8,1.1,.4);
  // 외양간
  wall(1.3,.82,1,-.6,.1,-.76,RED);add(wedge(.65,.62,.96),RED[1],-.6,.92,-.76);{const g=grp(-.6,0,-.76);gable(.8,1.24,.86,.76,5,6,['#7a4a3a','#8a5644','#6b3f30','#946050'],WHITE,g)}door(-.6,.42,-.25,.54,.62,undefined,['#8f2a1c','#a5321f']);add(rb(.3,.26,.05,.015),WHITE,-.6,1.14,-.25);add(bx(.22,.18,.07),'#4a2418',-.6,1.14,-.25);for(let i=0;i<6;i++)turn(add(cone(.012,.15,4),'#ffd75c',-.6+(i-2.5)*.032,1.08,-.2),1.2);
  // 닭장
  for(const a of[-1,1])for(const b of[-1,1])add(rod(.035,.035,.34,7),PLANK[1],.78+a*.3,.24,-.86+b*.22);wall(.78,.46,.6,.78,.36,-.86,['#ffd46a','#f7c552']);{const g=grp(.78,0,-.86);gable(.5,.78,.8,.34,3,4,['#4fa0c9','#3f8cb5','#63b1d6','#357ba1'],WHITE,g)}big(add(rod(.12,.12,.05,14),INK,.78,.58,-.55),1,1,1).rotation.x=Math.PI/2;turn(add(rb(.2,.03,.52,.01),PLANK[2],.78,.22,-.34),.62);for(let i=0;i<4;i++)add(bx(.2,.025,.025),PLANK[0],.78,.32-i*.065,-.46+i*.095);
  // 여물통과 건초
  add(rb(.62,.16,.24,.03),PLANK[1],-1.0,.2,.25);add(rb(.52,.05,.15,.01),'#e8b93f',-1.0,.28,.25);turn(add(rod(.17,.17,.32,14),'#e8c85e',1.1,.28,.98),0,.4,Math.PI/2);turn(add(rod(.172,.172,.05,14),'#c9a53f',1.1,.28,.98),0,.4,Math.PI/2);
  if(lv>1){add(rod(.3,.32,1.5,18),'#dfe5e8',.18,.85,-1.0);for(let i=0;i<4;i++)add(rod(.325,.325,.04,18),'#a9b5bb',.18,.35+i*.36,-1.0);add(new T.SphereGeometry(.31,18,8,0,6.2832,0,1.571),RED[0],.18,1.6,-1.0);add(ball(.05,8,6),'#ffc93d',.18,1.93,-1.0);turn(add(rod(.15,.15,.3,14),'#e8c85e',.86,.27,1.12),0,.9,Math.PI/2)}
  if(lv>2){for(let i=0;i<4;i++){const a=i*1.571+.785;link([1.16+Math.cos(a)*.2,.1,-.2+Math.sin(a)*.2],[1.16+Math.cos(a)*.06,1.75,-.2+Math.sin(a)*.06],.022,WHITE)}for(const y of[.6,1.1])add(rb(.24-y*.09,.03,.24-y*.09,.01),WHITE,1.16,y,-.2);for(let i=0;i<8;i++){const a=i*.785,m=turn(add(bx(.1,.3,.015),i%2?'#ff6a5a':WHITE,1.16+Math.sin(a)*.24,1.8+Math.cos(a)*.24,-.08),0,.25,-a)}add(ball(.06,9,7),'#ffc93d',1.16,1.8,-.06);foliage(-1.22,.18,1.12,.14,16,GREEN,GREEN[0],.07);foliage(-.95,.16,1.18,.11,14,GREEN,GREEN[1],.07);for(const x of[-1.2,-.98,-1.1])add(ball(.035,7,5),'#ff7a9c',x,.32,1.2)}
}
function mill(lv){const B=['#f4d9b0','#efcf9f'],R=['#4f86b8','#4478a8','#5e96c8','#3a6a97'];
  plot('#d9d3c6','#a9a393');for(let i=0;i<6;i++)for(let j=0;j<3;j++)add(rb(.42,.03,.42,.01),pick(['#cfc8b9','#e0dacd','#c4bdad'],i*3+j),(i-2.5)*.45,.1,.52+j*.42);
  // 톱니 지붕 공장
  add(rb(2.44,.2,1.5,.03),'#a59f8f',0,.18,-.56);wall(2.34,1,1.4,0,.26,-.56,B);for(let i=0;i<3;i++){const x=(i-1)*.78,s=new T.Shape([new T.Vector2(-.39,0),new T.Vector2(.39,0),new T.Vector2(.39,.46)]),g=new T.ExtrudeGeometry(s,{depth:1.44,bevelEnabled:false});add(g,B[0],x,1.26,-1.28);const m=turn(add(rb(.94,.07,1.56,.02),R[i],x-.01,1.52,-.56),0,0,.533);for(let k=0;k<5;k++)turn(add(rb(.94,.05,.05,.01),R[(i+1)%4],x-.03,1.56,-.56+(k-2)*.33),0,0,.533);add(rb(.05,.34,1.2,.01),'#8fd4f3',x+.4,1.47,-.56)}
  for(const x of[-.78,0])pane(x,.86,.15,undefined,{w:.38,h:.36});door(.76,.66,.15,.46,.78,undefined,['#ff8a4a','#f57a38']);
  // 톱니바퀴 간판
  turn(add(rod(.24,.24,.07,18),'#ffc93d',-.39,1.52,.2),Math.PI/2);for(let i=0;i<8;i++){const a=i*.785;turn(add(rb(.1,.1,.07,.015),'#ffc93d',-.39+Math.cos(a)*.27,1.52+Math.sin(a)*.27,.2),0,0,a)}turn(add(rod(.14,.14,.09,16),WHITE,-.39,1.52,.21),Math.PI/2);big(add(ball(.075,9,7),'#d9924a',-.39,1.52,.26),1.2,.8,.5);
  // 굴뚝
  const stack=(x,z,h)=>{for(let i=0;i<Math.round(h/.16);i++)add(rod(.15-i*.003,.155-i*.003,.15,14),i%4==3?WHITE:RED[i%2],x,1.2+i*.16,z);add(rod(.18,.17,.09,14),'#7a4a3a',x,1.2+h,z)};stack(.86,-1.0,1.25);
  // 컨베이어와 나온 빵
  add(rb(1.5,.07,.36,.02),'#5b6470',-.38,.42,.86);for(let i=0;i<7;i++)turn(add(rod(.045,.045,.38,9),'#9aa5b0',-1.02+i*.215,.4,.86),Math.PI/2);for(const x of[-1,.24])for(const z of[.72,1])add(rod(.03,.03,.36,7),'#5b6470',x,.24,z);for(let i=0;i<4;i++){big(add(ball(.1,10,8),pick(['#e0a050','#ffd75c','#f2b77a'],i),-.95+i*.36,.54,.86),1.2,.75,.8)}
  add(rb(.4,.34,.4,.03),PLANK[0],.92,.27,.98);for(const y of[.18,.36])add(rb(.42,.05,.42,.012),PLANK[2],.92,y,.98);for(let i=0;i<4;i++)add(ball(.085,9,7),'#e0a050',.92+(i%2-.5)*.17,.48,.98+(i>1?.09:-.09));
  if(lv>1){stack(.5,-1.06,.86);add(rod(.27,.27,.95,18),'#cfd9de',-1.12,.72,.42);for(const y of[.4,.72,1.05])add(rod(.28,.28,.04,18),'#94a3ab',-1.12,y,.42);add(new T.SphereGeometry(.27,18,8,0,6.2832,0,1.571),'#e4ecef',-1.12,1.19,.42);link([-1.12,1.42,.42],[-1.12,1.62,-.1],.035,'#ff8a4a')}
  if(lv>2){add(rb(.9,.6,.8,.03),B[0],-.72,1.85,-.7);add(rb(1.02,.09,.92,.03),R[0],-.72,2.19,-.7);pane(-.72,1.9,-.3,undefined,{w:.5,h:.28});for(let i=0;i<5;i++)add(ball(.05,8,6),['#ff5a45','#ffc93d','#8fcb3a'][i%3],-1.12+i*.2,2.27,-.27);add(new T.SphereGeometry(.26,18,9,0,6.2832,0,1.571),'#e0a050',-.72,2.23,-.75);big(add(ball(.07,8,6),'#ffe08a',-.72,2.5,-.75),1,.7,1)}
}
function diner(lv){const W=['#fff3dc','#fde7c4'],R=['#e4472f','#f0553f','#d8402b','#f66a52'];
  plot(PLANK[2],PLANK[1]);for(let i=0;i<11;i++)add(bx(2.74,.012,.02),'#8f5a2c',0,.105,(i-5)*.25);
  add(rb(2.3,.14,1.44,.03),'#a59f8f',0,.17,-.6);wall(2.2,.98,1.34,0,.24,-.6,W);
  // 줄무늬 차양과 큰 창
  add(rb(1.16,.5,.05,.02),'#ffd98a',-.38,.76,.09);for(const x of[-.76,-.38,0])add(bx(.035,.5,.08),WHITE,x,.76,.1);add(rb(1.3,.08,.2,.02),PLANK[0],-.38,.48,.16);door(.68,.66,.09,.46,.8,undefined,['#3fa070','#358f62']);
  for(let i=0;i<11;i++){const c=i%2?WHITE:R[1];turn(add(rb(.207,.04,.56,.012),c,(i-5)*.207,1.22,.32),.42);big(add(ball(.104,9,6),c,(i-5)*.207,1.1,.57),1,.8,.3)}
  // 지붕과 커다란 접시 뚜껑
add(wedge(1.1,.74,1.3),W[0],0,1.22,-.6);{const g=grp(0,0,-.6);gable(1.27,1.62,1.16,.86,6,7,R,WHITE,g)}
  add(rb(1.12,.34,.09,.03),'#3a2218',0,1.52,.12);add(rb(1.02,.25,.1,.02),'#ffc93d',0,1.52,.13);{const x=-.36;add(rb(.035,.18,.03,.01),INK,x,1.48,.19);for(const q of[-.035,0,.035])add(bx(.014,.08,.03),INK,x+q,1.59,.19);big(add(ball(.045,8,6),INK,x+.18,1.58,.19),.8,1.1,.4);add(rb(.03,.16,.03,.01),INK,x+.18,1.47,.19)}for(const[i,c]of['#ff5a45','#3fa070','#4f86b8'].entries())big(add(ball(.075,10,8),c,-.0+i*.2,1.52,.19),1,1,.5);
  const table=(x,z,c)=>{add(rod(.24,.24,.05,18),WHITE,x,.46,z);add(rod(.035,.05,.38,8),PLANK[0],x,.27,z);for(const s of[-1,1]){add(rod(.1,.1,.05,12),c,x+s*.36,.31,z);add(rod(.025,.03,.24,7),PLANK[0],x+s*.36,.19,z)}add(rod(.09,.06,.03,12),'#8fd4f3',x-.06,.5,z);big(add(ball(.06,8,6),'#e0a050',x-.06,.53,z),1,.7,1)};table(-.95,.98,R[1]);
  for(const s of[-1,1]){add(rod(.12,.09,.18,12),'#c8643a',s*1.28,.2,.3);foliage(s*1.28,.42,.3,.17,22,GREEN,GREEN[1],.07)}
  if(lv>1){table(.98,.98,'#4f86b8');for(const x of[-1.32,1.32])add(rod(.025,.03,1.25,7),PLANK[0],x,.7,1.32);let p=[-1.32,1.3,1.32];for(let i=1;i<=9;i++){const t=i/9,q=[-1.32+2.64*t,1.3-.22*Math.sin(t*Math.PI),1.32];link(p,q,.009,'#5b3a1a');if(i<9)add(ball(.05,9,7),['#ffe08a','#ff9a6a','#9fe0c8'][i%3],q[0],q[1]-.05,q[2]);p=q}}
  if(lv>2){add(rod(.46,.5,.3,18),W[0],.62,1.85,-.75);add(rod(.52,.52,.06,18),R[0],.62,2.02,-.75);add(rod(.42,.42,.05,20),'#dfe5e8',.62,2.08,-.75);add(new T.SphereGeometry(.36,20,10,0,6.2832,0,1.571),'#eef3f5',.62,2.1,-.75);add(ball(.06,9,7),'#ffc93d',.62,2.5,-.75);const s=new T.Shape();for(let i=0;i<10;i++){const a=i*.6283+1.571,r=i%2?.085:.19;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}add(new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}),'#ffc93d',.62,2.7,-.77)}
}
const LV={ranch,mill,diner};
export const BUILDS=Object.fromEntries(Object.entries(LV).flatMap(([k,f])=>[1,2,3].map(n=>[k+n,()=>f(n)])));
// 밤에 환해지는 창문
const LITS={
  lit_ranch(){add(bx(.22,.18,.08),'#ffffff',-.6,1.14,-.25);turn(add(rod(.12,.12,.06,14),'#ffffff',.78,.58,-.55),Math.PI/2)},
  lit_mill(){for(const x of[-.78,0])add(bx(.36,.34,.1),'#ffffff',x,.86,.155);for(let i=0;i<3;i++)add(bx(.07,.3,1.16),'#ffffff',(i-1)*.78+.4,1.47,-.56)},
  lit_diner(){add(bx(1.1,.44,.07),'#ffffff',-.38,.76,.09);add(bx(.98,.21,.08),'#ffffff',0,1.52,.143)}};
const ANIMAL={
  // 머리는 +z 쪽
  hen(){big(add(ball(.15,14,11),WHITE,0,.17,0),.9,.95,1.15);add(ball(.095,12,9),WHITE,0,.33,.11);for(const s of[-1,1]){big(add(ball(.08,9,7),'#f1e6d2',s*.12,.18,-.02),.4,.8,1.2);add(ball(.017,7,5),INK,s*.05,.355,.19);big(add(ball(.022,7,5),'#ffb3a0',s*.075,.32,.175),1,.7,.5);add(rod(.012,.012,.07,5),'#ff9a2a',s*.05,.035,0);add(bx(.045,.012,.07),'#ff9a2a',s*.05,.008,.015)}turn(add(cone(.03,.06,8),'#ff9a2a',0,.325,.215),Math.PI/2);for(const[i,z]of[.15,.105,.06].entries())add(ball(.03-i*.003,8,6),'#e8402c',0,.43-i*.006,z);add(ball(.022,7,5),'#e8402c',0,.285,.2);turn(big(add(ball(.09,9,7),WHITE,0,.26,-.17),.5,1.1,.7),-.5)},
  cow(){big(add(ball(.27,18,14),WHITE,0,.37,-.04),.9,.85,1.25);for(const[x,y,z,s]of[[.17,.45,-.12,.12],[-.19,.4,.07,.1],[.08,.55,-.22,.09],[-.12,.5,-.25,.08]])big(add(ball(s,10,8),'#4a3228',x,y,z),1,.8,1.1);for(const a of[-1,1])for(const b of[-1,1]){add(rod(.055,.06,.2,9),WHITE,a*.13,.13,-.04+b*.18);add(rod(.062,.065,.05,9),'#4a3228',a*.13,.025,-.04+b*.18)}
    big(add(ball(.19,16,12),WHITE,0,.56,.3),1,.95,.9);big(add(ball(.12,14,10),'#ffb9ad',0,.49,.42),1.15,.75,.75);for(const s of[-1,1]){add(ball(.016,6,5),'#a85a4c',s*.045,.5,.505);add(ball(.027,8,6),INK,s*.085,.61,.445);big(add(ball(.075,9,7),s>0?'#4a3228':WHITE,s*.2,.63,.27),1.2,.55,.6);turn(add(cone(.03,.09,8),'#efdcb0',s*.09,.75,.27),0,0,-s*.35)}big(add(ball(.1,9,7),'#4a3228',.08,.64,.38),.8,.8,.5);link([0,.45,-.36],[0,.25,-.44],.014,WHITE);add(ball(.03,7,5),'#4a3228',0,.23,-.445);add(torus(.09,.016,6,16),'#e8402c',0,.42,.29);add(ball(.035,8,6),'#ffc93d',0,.36,.39)}};
const ICON={
  egg(){for(const[x,z,r]of[[-.13,.02,.2],[.14,.06,-.2],[.0,-.14,0]]){const m=big(add(ball(.15,16,12),x<0?'#ffe3c4':'#fff3e2',x,.18,z),.88,1.15,.88);m.rotation.z=r}for(let i=0;i<16;i++){const a=i*.393;turn(add(cone(.022,.3,4),pick(['#e8c85e','#f3dd97','#c9a53f'],i),Math.cos(a)*.27,.06,Math.sin(a)*.27),Math.cos(a)*1.2,a,1.1)}},
  milk(){add(rod(.16,.17,.36,18),WHITE,0,.2,0);add(rod(.075,.16,.13,18),WHITE,0,.44,0);add(rod(.075,.075,.08,16),WHITE,0,.53,0);add(rod(.09,.09,.06,16),'#4f9bd1',0,.59,0);add(rod(.166,.171,.15,18),'#8fcdf0',0,.2,0);big(add(ball(.05,9,7),WHITE,0,.2,.16),1,1,.3)},
  soy(){add(rb(.3,.4,.24,.03),'#bfe08a',0,.21,0);add(wedge(.15,.13,.23),'#a8d06c',0,.41,0);add(rb(.3,.06,.04,.01),WHITE,0,.55,0);add(rb(.31,.16,.25,.02),WHITE,0,.19,0);for(const x of[-.05,.05])big(add(ball(.045,9,7),'#e8b45c',x,.19,.13),1,1.2,.4)},
  bread(){big(add(ball(.2,18,12),'#d9924a',0,.17,0),1.5,.85,.95);big(add(ball(.19,18,12),'#f0c07e',0,.12,0),1.5,.7,.97);for(const x of[-.15,0,.15])turn(big(add(cap(.018,.16),'#ffe6b8',x,.325,.02),1,1,.6),Math.PI/2-.1,.4)},
  oden(){for(const[x,c]of[[-.13,0],[.13,1]]){add(rod(.012,.012,.62,6),'#d9b877',x,.31,0);for(let i=0;i<3;i++){const y=.2+i*.15;big(add(ball(.085,12,9),c?'#f2c68c':'#e8b070',x,y,0),1.15,.8,.8);if(c)add(rb(.17,.02,.1,.005),'#d9924a',x,y,.03)}}},
  cheese(){const s=new T.Shape([new T.Vector2(-.28,-.17),new T.Vector2(.28,0),new T.Vector2(-.28,.17)]),g=new T.ExtrudeGeometry(s,{depth:.26,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2});g.rotateX(-Math.PI/2);g.rotateY(-.5);add(g,'#ffd04a',0,.04,0);for(const[x,y,z,r]of[[-.05,.17,.17,.05],[.1,.1,.17,.035],[-.16,.1,.13,.035],[-.05,.31,0,.05],[.09,.31,.07,.03]])add(ball(r,9,7),'#e8a92a',x,y,z)},
  pie(){add(rod(.27,.27,.12,22),'#c9793a',0,.09,0);add(rod(.275,.275,.045,22),WHITE,0,.17,0);add(rod(.27,.27,.1,22),'#d9894a',0,.24,0);add(rod(.285,.28,.06,22),WHITE,0,.32,0);for(let i=0;i<6;i++)add(ball(.045,8,6),WHITE,Math.cos(i*1.047)*.2,.36,Math.sin(i*1.047)*.2);turn(add(cone(.055,.2,10),'#ff7a1c',0,.4,.02),1.9,0,.3);for(let i=0;i<3;i++)turn(add(cone(.012,.1,4),'#5aa53c',-.02+(i-1)*.03,.45,-.09),-1.1,0,(i-1)*.4)}};
let made=null;const all=(o,t)=>Object.fromEntries(Object.entries(o).map(([k,f])=>[k,merge(model(f)[0],t,t)]));
// solid: 땅에 놓이는 것, lit: 불 켜진 창, icon: 창에 그림으로만 쓰는 것
export const townShapes=()=>made??={solid:{...all(BUILDS,true),...all(ANIMAL,true)},lit:all(LITS,false),icon:all(ICON,true)};
