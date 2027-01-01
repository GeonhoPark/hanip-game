// 한입 비행대의 규칙: 붕어빵, 팥알, 주방 도구들의 움직임. 그림은 game.js와 foes.js가 그린다. x는 좌우, y는 화면 위아래다
import {STAGES,LAST} from './stages.js';
export const W=4.6,EDGE=4.1,MAXP=5,STOCK=3,BEAM=3.4;
// hp: 몇 대 맞아야 하는지, r: 크기, pts: 점수. one: 어느 스테이지에서나 한 방에 부서지는 기본 적
export const KIND={lid:{one:true,hp:1,r:.62,pts:30},fork:{one:true,hp:1,r:.5,pts:40},spoon:{one:true,hp:1,r:.5,pts:35},skewer:{one:true,hp:1,r:.45,pts:45},egg:{hp:7,r:.66,pts:120},timer:{hp:8,r:.62,pts:110},whisk:{hp:9,r:.72,pts:90},mill:{hp:17,r:.8,pts:140},kettle:{hp:40,r:1.15,pts:300}};
export const SUPER=2.7;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// D(): 지금 난이도. hp 적의 맷집, shot 적 총알의 빠르기, rate 쏘는 간격의 배수, gap 무리 사이의 시간(초)
// from: 시작하는 스테이지(0부터). 뒤에서 시작하면 팥알이 조금 세진 채로 시작한다
export function createWar(rand,D,from=0){
  const w={top:9,low:-9,me:{x:0,y:-5,tx:0,ty:-5,pow:1+Math.min(from>9?3:2,Math.floor(from/3)),wing:0,inv:0,vx:0},mine:[],shots:[],foes:[],items:[],warns:[],stage:from,won:false,ph:'rest',tm:1.6,n:0,boss:null,sup:0,front:-99,stock:2,kills:0,turn:0,beat:0,gauge:0,beam:0,busy:0,opt:0,last:'',ev:[],calm:false};
  const say=(type,o)=>w.ev.push({type,...o}),rnd=(a,b)=>a+rand()*(b-a),grow=()=>1+w.stage*.1,fast=()=>1+w.stage*.01;
  const foe=(k,x,y,o={})=>{const q=KIND[k],hp=q.one?.1:q.hp*D().hp*grow(),f={k,x,y,x0:x,t:0,hp,max:hp,r:q.r,pts:q.pts,cool:rnd(.5,1.4),hit:0,...o};w.foes.push(f);return f};
  const shoot=(x,y,a,v,k=0)=>{if(w.shots.length<300&&!(w.sup>0))w.shots.push({x,y,vx:Math.sin(a)*v,vy:-Math.cos(a)*v,k,r:[.15,.17,.36][k],t:0})};
  // 나를 향하는 각도. 0이 바로 아래
  const aim=f=>Math.atan2(w.me.x-f.x,f.y-w.me.y),fan=(f,n,wide,v,k=0,a=aim(f))=>{for(let i=0;i<n;i++)shoot(f.x,f.y-f.r*.5,a+(n>1?(i/(n-1)-.5)*wide:0),v,k)},ring=(f,n,v,a=0,k=0)=>{for(let i=0;i<n;i++)shoot(f.x,f.y,a+i/n*Math.PI*2,v,k)};
  // 옆에서 날아오는 꼬치. 지나갈 줄을 먼저 보여준다
  const side=(y,s)=>w.warns.push({x:0,y:cl(y,w.low+1.6,w.top-4),s,t:1.05,k:'skewer'});
  const later=[],at=(t,f)=>later.push({t,f});
  const drop=(x,y,k)=>w.items.push({k,x:cl(x,-W+.6,W-.6),y,vx:rand()<.5?-1:1,t:0}),bead=(x,y,n)=>{for(let i=0;i<n;i++)if(w.items.length<70)w.items.push({k:'bead',x:x+rnd(-.4,.4),y:y+rnd(-.3,.3),vx:rnd(-1.6,1.6),vy:rnd(1,4),t:0})};
  // ---- 무리. 하나씩 이어서 나온다. 스테이지마다 나오는 무리가 다르고(stages.js), 뒤로 갈수록 수가 는다
  const SETS={
    row(){const n=5;for(let r=0;r<1+(w.stage>2)+(w.stage>6);r++)for(let i=0;i<n;i++)at(i*.12+r*.7,()=>foe('lid',(i-2)*1.75*(r%2?-1:1),w.top+1,{go:'wave',v:2.5+w.stage*.08,amp:.7}))},
    vee(){for(let r=0;r<1+(w.stage>4);r++)for(let i=0;i<5;i++)at(Math.abs(i-2)*.3+r*1.1,()=>foe('lid',(i-2)*1.5,w.top+1,{go:'down',v:3.1+w.stage*.1}))},
    snake(){const s=rand()<.5?-1:1;for(const q of w.stage>3?[s,-s]:[s])for(let i=0;i<7;i++)at(i*.28+(q==s?0:.9),()=>foe('lid',q*(W+1),w.top-1.5,{go:'cross',s:q,v:3.6}))},
    // 국자가 옆에서 날아와 한 바퀴 돌고 나간다
    spoon(){const s=rand()<.5?-1:1,n=5+Math.min(3,w.stage>>1);for(let i=0;i<n;i++)at(i*.3,()=>foe('spoon',s*(W+1),w.top-3,{go:'loop',s}))},
    fork(){const n=2+Math.min(3,w.stage),free=[-3.8,-1.9,0,1.9,3.8].sort(()=>rand()-.5).slice(0,n);free.forEach((x,i)=>at(i*.22,()=>w.warns.push({x,t:.95,k:'fork'})))},
    whisk(){for(const s of[-1,1])at(s>0?.4:0,()=>foe('whisk',s*2.4,w.top+1,{go:'hover',at:rnd(2.4,4),leave:8}));if(w.stage)at(1.6,()=>foe('whisk',0,w.top+1,{go:'hover',at:1.9,leave:8}))},
    // 요리 시계는 째깍거리다가 터진다. 그 전에 부수면 된다
    timer(){const n=w.stage>6?3:2;for(let i=0;i<n;i++)at(i*.8,()=>foe('timer',(i-(n-1)/2)*3,w.top+1,{go:'hover',at:rnd(3,4.6),leave:99,fuse:4.6}))},
    skewer(){const n=2+(w.stage>14),s=rand()<.5?-1:1,H=w.top-w.low-6;for(let i=0;i<n;i++)at(i*.55,()=>side(w.low+2+((i+rnd(.1,.9))/n)*H,i%2?-s:s))},
    // 달걀 병사: 깨지면 노른자가 둘레로 튄다. 멀리 있을 때 깨는 것이 좋다
    egg(){const n=3+(w.stage>15);for(let i=0;i<n;i++)at(i*.35,()=>foe('egg',(i-(n-1)/2)*2.3,w.top+1,{go:'hover',at:2.4+i%2*1.7,leave:9}))},
    mill(){const x=rnd(-2.5,2.5);foe('mill',x,w.top+1,{go:'hover',at:3.6,leave:9});if(w.stage>4)at(1,()=>foe('mill',-x,w.top+1,{go:'hover',at:2.4,leave:9}))},
    kettle(){foe('kettle',rnd(-1.5,1.5),w.top+1.4,{go:'hover',at:3.2,leave:11,gift:true});for(let i=0;i<4+Math.min(4,w.stage>>1);i++)at(1.5+i*.5,()=>foe('lid',(i%2?1:-1)*(2.6+i%4*.3),w.top+1,{go:'down',v:3.2}))}};
  function wave(){const q=STAGES[w.stage],l=q.sets.filter(k=>k!=w.last),k=w.n==q.waves-1?'kettle':l[Math.floor(rand()*l.length)];w.last=k;SETS[k]();
    // 단계가 오르면 무리에 포크가 섞인다
    if(w.stage>1&&rand()<Math.min(.6,.2+.05*w.stage)&&k!='fork')at(1.1,()=>w.warns.push({x:cl(w.me.x+rnd(-1,1),-4,4),t:.95,k:'fork'}))}
  // 게이지: 적을 맞히는 동안 조금씩, 물리치면 더 찬다. 팥 광선을 쏘는 동안에는 안 찬다
  const fill=v=>{if(w.beam<=0&&w.gauge<1&&(w.gauge=Math.min(1,w.gauge+v))==1)say('full')};
  function dead(f,i){w.foes.splice(i,1);say('die',{f});w.kills++;fill(.022);if(f.k=='egg')ring(f,7,D().shot*.55,f.x,0);bead(f.x,f.y,f.k=='kettle'?8:f.k=='mill'?4:f.k=='whisk'?3:1);
    if(f.gift||w.kills>=9){w.kills=0;const k=['pow','wing','pow','star'][w.turn++%4];drop(f.x,f.y,k=='pow'&&w.me.pow>=MAXP?'star':k)}}
  // 마지막 대장까지 물리치면 이긴 것이다(won)
  function bossDead(){const b=w.boss;w.boss=null;w.shots.forEach(s=>say('pop',{x:s.x,y:s.y}));w.shots=[];w.warns=[];later.length=0;bead(b.x,b.y,24);w.won=w.stage>=LAST-1;if(!w.won){drop(b.x-1.2,b.y,'pow');drop(b.x+1.2,b.y,'wing');w.stage++}say('bossdown',{f:b,won:w.won});w.ph=w.won?'done':'rest';w.tm=4.2;w.n=0}
  function hurt(f,d){f.hp-=d;f.hit=.08;w.busy=.3}
  // ---- 대장. 맷집이 40% 아래로 내려가면 화가 나서 더 빨리 쏜다
  function boss(dt){const b=w.boss;b.t+=dt;b.hit-=dt;b.spin+=dt*(b.rage?2:1);const y=w.top-5.2;if(b.in<1){b.in=Math.min(1,b.in+dt/2);b.y=w.top+3-(w.top+3-y)*(1-(1-b.in)**2);return}
    b.rage=b.hp<b.max*.4;/* 빠르기가 바뀌어도 자리가 튀지 않게, 지난 시간에 곱하지 않고 조금씩 더해 간다 */b.v+=((b.rage?.85:.6)-b.v)*Math.min(1,dt*3);b.sway+=b.v*dt;b.bob+=1.3*dt;b.x=Math.sin(b.sway)*2.1;b.y=y+Math.sin(b.bob)*.35;const v=D().shot*fast(),q=D().rate*(b.rage?.75:1);if((b.cool-=dt)>0)return;b.n++;
    if((b.cool=ACT[b.k](b,v,b.rage)*q)<=0)b.cool=.1}
  // 대장마다 두세 가지 공격을 번갈아 한다. 돌려주는 값은 다음 공격까지의 시간(초)
  const curtain=(b,v)=>{const g=w.gapx=cl((w.gapx??0)+rnd(-1.6,1.6),-3.2,3.2);for(let x=-4.4;x<4.5;x+=.8)if(Math.abs(x-g)>1.15)shoot(x,b.y-1,0,v*.85,1)};
  const ACT={
    toaster(b,v,r){if(Math.floor(b.n/6)%2){for(const s of[-1,1])shoot(b.x+s*.8,b.y-.6,(rand()-.5)*.9,v*.95,2);return .42}fan(b,r?9:7,1.5,v,0);return 1.05},
    cooker(b,v,r){if(Math.floor(b.n/5)%2){fan(b,3,.3,v*1.35,1);return .38}ring(b,r?20:16,v*.8,b.n*.21,1);return .95},
    // 빈틈이 하나 있는 커튼
    mixer(b,v){if(Math.floor(b.n/34)%2){curtain(b,v);b.n+=6;return 1.15}for(let i=0;i<2;i++)shoot(b.x,b.y,b.n*.29+i*Math.PI,v*.9,0);return .085},
    // 달걀을 부치다가 프라이팬을 좌우로 휘두른다
    pan(b,v,r){const c=b.n%20;if(c<4){fan(b,r?4:3,1.1,v*.8,2);return .8}const s=Math.floor(b.n/20)%2?-1:1;shoot(b.x+s*1.4,b.y-.6,s*(1.15-(c-4)*.15),v,1);if(r)shoot(b.x-s*1.4,b.y-.6,-s*(1.15-(c-4)*.15),v*.8,0);return c==19?.8:.13},
    // 두 줄기 커피와 김
    coffee(b,v,r){const c=b.n%24;if(c<18){for(const s of[-1,1])shoot(b.x+s*1.25,b.y-1,Math.sin(b.n*.35)*.22*s,v*1.1,1);return .14}ring(b,r?18:13,v*.7,b.n*.3,0);return .7},
    // 얼음 조각 고리와 쏟아지는 눈
    freezer(b,v,r){const c=b.n%26;if(c<4){ring(b,r?22:18,v*(.6+c%2*.25),c*.17,0);return .75}shoot(rnd(-4.5,4.5),w.top+.3,rnd(-.18,.18),v*rnd(.55,.85),1);return r?.13:.19},
    // 네 갈래로 도는 전자파
    micro(b,v,r){const c=b.n%40;if(c<34){for(let i=0;i<4;i++)shoot(b.x,b.y,b.n*(r?.12:.085)+i*Math.PI/2,v*.75,1);return .16}fan(b,5,.9,v*1.1,0);return .5},
    // 와플 무늬로 내려오는 격자와 큰 조각
    waffle(b,v,r){const c=b.n%11;if(c<7){for(let x=-4.8+c%2*.8;x<4.9;x+=1.6)shoot(x,b.y-1,0,v*.62,0);return .95}fan(b,r?3:2,.6,v*1.05,2);return .55},
    // 불길이 지나갈 줄을 먼저 보여준다
    oven(b,v,r){const c=b.n%7;if(c<3){const n=r?3:2;for(let i=0;i<n;i++)w.warns.push({x:cl(i?rnd(-4,4):w.me.x,-4,4),t:1.05,k:'fire'});return 1.15}fan(b,c%2?6:5,1.3,v*.9,0);return .62},
    // 가마솥 대왕은 지친 만큼 다른 공격을 한다
    pot(b,v){const h=b.hp/b.max,c=b.n%30;if(h>.66){if(c%6<4){fan(b,5,.95,v,1);return .6}ring(b,20,v*.75,b.n*.2,0);return .8}if(h>.33){if(c<24){for(let i=0;i<3;i++)shoot(b.x,b.y,b.n*.17+i*2.094,v*.8,0);return .12}fan(b,3,.9,v*.9,2);return .55}if(c%5<2){curtain(b,v*.9);return 1.2}if(c%5==2)w.warns.push({x:cl(w.me.x,-4,4),t:1,k:'fire'});fan(b,4,.8,v,1);return .5},
    // 두 줄로 쏟아지는 큰 찐빵과 뜨거운 김
    steamer(b,v,r){const c=b.n%14;if(c<10){for(const s of[-1,1])shoot(b.x+s*1.3,b.y-.8,s*(-.1+c%5*.15),v*.72,2);return .42}ring(b,r?18:14,v*(.6+c%2*.2),b.n*.17,1);return .75},
    // 과즙이 세 갈래로 돌다가 방향을 바꾼다
    juicer(b,v,r){const c=b.n%44;if(c==43){fan(b,r?5:3,.8,v,2);return .9}for(let i=0;i<3;i++)shoot(b.x,b.y,Math.sin(b.n*.055)*5+i*2.094,v*.78,1);return .125},
    // 주둥이에서 찻물이 부채처럼 쓸고 지나간다
    teapot(b,v,r){const c=b.n%32,s=Math.floor(b.n/32)%2?-1:1;if(c<26){if(c%9>5)return .2;const a=s*(1.05-c*.08);shoot(b.x+s*1.7,b.y-.2,a,v*.72,1);if(r&&c%2)shoot(b.x+s*1.7,b.y-.2,a+s*.3,v*.55,0);return .17}fan(b,r?5:3,.7,v*.95,0);return .42},
    // 분수처럼 벌어졌다 모인다. 가운데가 비었다 막힌다
    fondue(b,v,r){const c=b.n%30;if(c<26){const u=c<13?c:26-c;for(const s of[-1,1]){shoot(b.x,b.y-.4,s*(.12+u*.085),v*.85,1);if(r)shoot(b.x,b.y-.4,s*(.3+u*.085),v*.65,0)}return .14}ring(b,14,v*.7,c*.2,2);return .8},
    // 비스듬히 흩날리는 얼음 줄. 줄마다 빈틈이 있다
    shaver(b,v,r){const c=b.n%9;if(c<6){const s=Math.floor(b.n/9)%2?-1:1,g=Math.floor(rnd(1,6));for(let i=-2;i<9;i++)if(i!=g&&i!=g+1)shoot(-4.6+i*1.25-s*2.2,w.top+.2,s*.24,v*.62,0);return r?.85:1.05}fan(b,r?6:4,1,v,1);return .55},
    // 여기저기서 팝콘이 터진다
    popcorn(b,v,r){if(b.n%8==7){fan(b,r?6:5,1.5,v*.8,2);return .8}ring({x:b.x+rnd(-2.4,2.4),y:b.y+rnd(-.8,.7)},r?10:8,v*.7,rnd(0,1),b.n%2);return .46},
    // 서로 반대로 도는 두 겹의 돌가루
    grinder(b,v,r){const n=r?9:8;ring(b,n,v*.68,b.n*.13,1);ring(b,n,v*.68,.3-b.n*.13,0);if(b.n%7==6){fan(b,3,.6,v*.95,2);return 1}return .62},
    // 돌풍에 실린 꼬치가 옆에서 날아온다
    hood(b,v,r){const c=b.n%12;if(c%6==0){const s=c?1:-1;side(w.me.y,s);side(w.me.y+rnd(2.4,3.6)*(rand()<.5?-1:1),-s);return 1}for(let i=0;i<2;i++)shoot(b.x,b.y,b.n*.62+i*Math.PI,v*.7,1);fan(b,r?4:3,.85,v*.95,0);return .34},
    // 무거운 쪽으로 기울면 그쪽이 막힌다. 반대쪽으로 피한다
    scale(b,v,r){const c=b.n%10,s=Math.floor(b.n/10)%2?-1:1;b.tip=c<8?s:0;if(c<8){for(let i=0;i<5;i++)shoot(s*(.75+i*.95),b.y-1,0,v*.8,1);if(c%3==2)fan(b,r?2:1,.5,v*.7,0);return .24}ring(b,r?18:14,v*.65,b.n,0);return 1.15},
    // 마지막 대장: 지친 만큼 다른 공격을 한다
    robot(b,v,r){const h=b.hp/b.max,c=b.n%36;if(h>.7){if(c%5<3){fan(b,5,1,v,1);return .5}ring(b,20,v*.72,b.n*.2,0);return .75}if(h>.4){if(c<26){for(let i=0;i<3;i++)shoot(b.x,b.y,Math.sin(b.n*.06)*5+i*2.094,v*.8,i==0?1:0);return .13}if(c==26||c==31)w.warns.push({x:cl(w.me.x,-4,4),t:1,k:'fire'});fan(b,3,.7,v*.9,2);return .5}if(c%6==0){side(w.me.y,c%12?1:-1);return .9}if(c%6==1){curtain(b,v*.9);return 1.15}ring({x:b.x+(c%2?1.7:-1.7),y:b.y},11,v*.75,b.n*.3,c%2);return .5}};
  function step(dt){const m=w.me,d=D();w.ev=[];
    // 붕어빵: 손가락이 간 만큼 따라간다
    const px=m.x,k=1-Math.exp(-dt*26);m.tx=cl(m.tx,-EDGE,EDGE);m.ty=cl(m.ty,w.low+1.5,w.top-2.6);m.x+=(m.tx-m.x)*k;m.y+=(m.ty-m.y)*k;m.vx+=((m.x-px)/Math.max(dt,.001)-m.vx)*Math.min(1,dt*12);m.inv-=dt;m.wing=Math.max(0,m.wing-dt);if((w.busy-=dt)>0)fill(dt/19);
    if(!w.calm&&(w.beat-=dt)<=0){w.beat+=.13;const p=m.pow,b=(x,a=0,g=1)=>w.mine.push({x:m.x+x,y:m.y+.9,vx:Math.sin(a)*22,vy:Math.cos(a)*22,d:g,k:0});if(p==1)b(0,0,1.5);else{b(-.2,0,1.1);b(.2,0,1.1);if(p>2){b(-.4,-.12,.8);b(.4,.12,.8)}if(p>3){b(-.5,-.26,.8);b(.5,.26,.8)}if(p>4)b(0,0,1.6)}say('shoot')}
    if(!w.calm&&m.wing>0&&(w.opt-=dt)<=0){w.opt=.2;for(const s of[-1,1])w.mine.push({x:m.x+s*1.25,y:m.y,vx:0,vy:20,d:1.2,k:1})}
    for(let i=later.length;i--;)if((later[i].t-=dt)<=0){const q=later[i];later.splice(i,1);q.f()}
    for(let i=w.warns.length;i--;){const q=w.warns[i];if((q.t-=dt)<=0){w.warns.splice(i,1);if(q.k=='fire'){const v=d.shot*2.4;for(let j=0;j<9;j++)at(j*.055,()=>shoot(q.x,w.top+.6,0,v,2))}else if(q.k=='skewer')foe('skewer',q.s*(W+1.6),q.y,{go:'dash',s:q.s,v:9+d.shot*.5});else foe('fork',q.x,w.top+1.2,{go:'dive',v:11+d.shot*.7})}}
    // 차례: 무리가 모두 지나가면 대장
    if(!w.calm){w.tm-=dt;if(w.ph=='rest'&&w.tm<=0){w.ph='wave';w.tm=0;w.n=0;say('stage')}
      if(w.ph=='wave'&&(w.tm<=0||w.n&&w.tm<d.gap*.6&&!w.foes.length&&!later.length&&!w.warns.length)){if(w.n>=STAGES[w.stage].waves){if(!w.foes.length){w.ph='boss';const k=STAGES[w.stage].boss,hp=230*d.hp*(1+w.stage*.22);w.boss={k,x:0,y:w.top+3,r:1.7,t:0,in:0,v:.6,sway:0,bob:0,spin:0,hp,max:hp,n:0,cool:.4,hit:0,pts:1000+w.stage*300};say('boss',{k})}}else{w.n++;wave();w.tm=d.gap}}
      if(w.boss)boss(dt)}
    // 필살기: 황금 붕어빵 떼가 아래에서 위로 쓸고 지나간다. 떠 있는 동안 새로 나온 것도 모두 부순다
    if(w.sup>0){w.sup-=dt;m.inv=Math.max(m.inv,.5);w.front=Math.min(w.top+4,w.front+dt*24);w.shots=w.shots.filter(s=>s.y>w.front||(say('pop',{x:s.x,y:s.y}),rand()<.4&&bead(s.x,s.y,1),false));w.warns=[];for(let i=w.foes.length;i--;)if(w.foes[i].y<w.front)dead(w.foes[i],i);if(w.boss&&w.boss.y<w.front){hurt(w.boss,w.boss.max*.3*dt/SUPER);if(w.boss.hp<=0){say('score',{n:w.boss.pts});bossDead()}}}
    // 팥 광선: 내 앞의 한 줄을 곧게 쏜다. 줄 안의 총알은 녹는다
    if(w.beam>0){w.beam-=dt;const X=m.x,hot=(70+m.pow*16+w.stage*9)*dt;w.busy=0;w.shots=w.shots.filter(s=>!(s.y>m.y&&Math.abs(s.x-X)<.72+s.r)||(say('pop',{x:s.x,y:s.y}),false));
      for(let i=w.foes.length;i--;){const f=w.foes[i];if(f.y>m.y&&f.y<w.top+.6&&Math.abs(f.x-X)<f.r+.6){f.hp-=hot;f.hit=.06;if(f.hp<=0)dead(f,i)}}
      const b=w.boss;if(b&&b.in>=1&&Math.abs(b.x-X)<b.r+.3){b.hp-=b.max*.17*dt/BEAM;b.hit=.05;if(b.hp<=0){say('score',{n:b.pts});bossDead()}}}
    // 적
    for(let i=w.foes.length;i--;){const f=w.foes[i];f.t+=dt;f.hit-=dt;
      if(f.go=='wave'){f.y-=f.v*dt;f.x=f.x0+Math.sin(f.t*2.2)*f.amp}else if(f.go=='down')f.y-=f.v*dt;else if(f.go=='dive')f.y-=f.v*dt;else if(f.go=='dash')f.x-=f.s*f.v*dt;
      else if(f.go=='loop'){const a=cl((f.t-1)/1.7,0,1);if(a<=0||a>=1)f.x-=f.s*4.4*dt;else{const q=a*Math.PI*2;f.x+=-f.s*Math.cos(q)*6.6*dt;f.y+=-Math.sin(q)*6.6*dt}}
      else if(f.go=='cross'){f.x-=f.s*f.v*dt;f.y=w.top-1.5-Math.sin(cl(f.t/2.9,0,1)*Math.PI)*3.6-f.t*.5}
      else{const y=w.top-f.at;if(f.t>f.leave)f.y-=(f.t-f.leave)*5*dt;else f.y+=(y-f.y)*(1-Math.exp(-dt*2));f.x=cl(f.x0+Math.sin(f.t*1.1+f.x0)*(f.k=='kettle'?1.2:.8),-W+.5,W-.5)}
      if(f.fuse&&f.t>f.fuse){ring(f,10+Math.min(8,w.stage),d.shot*.8,f.x,1);say('burst',{f});w.foes.splice(i,1);continue}
      if(f.y<w.low-1.5||Math.abs(f.x)>W+2.2){w.foes.splice(i,1);continue}
      if(f.go!='dash'&&f.y<w.top-.2&&f.y>m.y+1.6&&(f.cool-=dt)<=0){const v=d.shot*fast();
        if(f.k=='lid'||f.k=='spoon'){f.cool=rnd(2.6,4.4)*d.rate;if(rand()<.2+.16*Math.min(4,w.stage))fan(f,1,0,v)}
        else if(f.k=='egg'){f.cool=2.6*d.rate;fan(f,1,0,v*.9)}
        else if(f.k=='whisk'){f.cool=1.5*d.rate;fan(f,w.stage>1?3:1,.42,v)}
        else if(f.k=='mill'){f.a=(f.a||0)+.35;f.cool=1.5*d.rate;ring(f,8+Math.min(4,w.stage),v*.75,f.a,1)}
        else if(f.k=='kettle'){f.cool=1.7*d.rate;fan(f,5+Math.min(2,w.stage),1.15,v*.9)}else f.cool=9}
      if(m.inv<=0&&Math.hypot(f.x-m.x,f.y-m.y)<f.r*.72+.2){say('hurt');if(f.k!='kettle')dead(f,i)}}
    if(w.boss&&m.inv<=0&&Math.hypot(w.boss.x-m.x,w.boss.y-m.y)<1.7)say('hurt');
    // 내 팥알
    for(let i=w.mine.length;i--;){const s=w.mine[i];s.x+=s.vx*dt;s.y+=s.vy*dt;let gone=s.y>w.top+.8||Math.abs(s.x)>W+1.5;if(!gone){const b=w.boss;if(b&&b.in>=1&&Math.abs(s.x-b.x)<b.r&&Math.abs(s.y-b.y)<1.1){hurt(b,s.d);say('hit',{x:s.x,y:s.y});gone=true;if(b.hp<=0){say('score',{n:b.pts});bossDead()}}
        else for(let j=w.foes.length;j--;){const f=w.foes[j];if(f.y<w.top+.6&&Math.hypot(s.x-f.x,(s.y-f.y)*.8)<f.r+.14){hurt(f,s.d);gone=true;say('hit',{x:s.x,y:s.y});if(f.hp<=0)dead(f,j);break}}}
      if(gone)w.mine.splice(i,1)}
    // 적의 총알. 내가 맞는 자리는 보이는 것보다 훨씬 작다
    for(let i=w.shots.length;i--;){const s=w.shots[i];s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y<w.low-1||s.y>w.top+2||Math.abs(s.x)>W+2.5){w.shots.splice(i,1);continue}if(m.inv<=0&&Math.hypot(s.x-m.x,s.y-m.y)<s.r+.17){w.shots.splice(i,1);say('hurt')}}
    // 떨어진 것. 콩은 가까이 가면 끌려온다
    for(let i=w.items.length;i--;){const q=w.items[i],dx=m.x-q.x,dy=m.y-q.y,l=Math.hypot(dx,dy);q.t+=dt;if(q.k=='bead'){q.vy=Math.max(-3.2,q.vy-9*dt);q.vx*=Math.exp(-dt*2);if(l<2.3||w.sup>0||w.ph=='rest'){const u=16*dt/Math.max(l,.2);q.x+=dx*u;q.y+=dy*u}else{q.x+=q.vx*dt;q.y+=q.vy*dt}}else{q.x+=q.vx*1.2*dt;if(Math.abs(q.x)>W-.5)q.vx=-Math.sign(q.x);q.y-=(l<1.8?.4:1.7)*dt;if(l<1.8){q.x+=dx*dt*5;q.y+=dy*dt*5}}
      if(l<(q.k=='bead'?.55:.85)){w.items.splice(i,1);if(q.k=='pow')m.pow=Math.min(MAXP,m.pow+1);if(q.k=='wing')m.wing=14;if(q.k=='star')w.stock=Math.min(STOCK,w.stock+1);say('take',{k:q.k,x:q.x,y:q.y})}else if(q.y<w.low-1)w.items.splice(i,1)}
    return w.ev}
  return Object.assign(w,{step,foe,drop,bead,
    // 맞았다: 힘이 한 단계 줄고 둘레의 총알이 사라진다
    knock(){const m=w.me;m.inv=2.4;m.pow=Math.max(1,m.pow-1);w.shots=w.shots.filter(s=>Math.hypot(s.x-m.x,s.y-m.y)>3.2)},
    boom(){if(w.sup>0||w.stock<1)return false;w.stock--;w.sup=SUPER;w.front=w.low-1;return true},
    ray(){if(w.gauge<1||w.beam>0)return false;w.gauge=0;w.beam=BEAM;return true},
    // 자동 조종(시험과 영상): 총알을 피하면서 적의 아래로 간다
    bot(){const m=w.me,l=[...w.shots.map(s=>({x:s.x,y:s.y,vx:s.vx,vy:s.vy,r:s.r+.3})),...w.foes.map(f=>({x:f.x,y:f.y,vx:f.go=='dash'?-f.s*f.v:0,vy:f.go=='dive'?-f.v:f.go=='dash'?0:-2.5,r:f.r+.35})),...w.warns.map(q=>({x:q.s?m.x:q.x,y:q.s?q.y:m.y,vx:0,vy:0,r:.75}))].filter(s=>Math.abs(s.x-m.x)<4&&Math.abs(s.y-m.y)<6),goal=w.items.find(q=>q.k!='bead'&&q.y<w.top-3),prey=w.boss||w.foes.filter(f=>f.y>m.y+2).sort((a,b)=>a.y-b.y)[0],gx=goal?.x??prey?.x??0,gy=goal?cl(goal.y,w.low+2,2):w.low+3.4;let best=1e9,bx=m.x,by=m.y;
      for(let a=0;a<9;a++)for(const e of a?[.45,1.1]:[0]){const x=cl(m.x+Math.cos(a*.785)*e,-EDGE,EDGE),y=cl(m.y+Math.sin(a*.785)*e,w.low+1.5,w.top-3);let c=Math.abs(x-gx)*.12+Math.abs(y-gy)*.1;for(const s of l)for(const t of[.06,.16,.28,.42]){const q=Math.hypot(s.x+s.vx*t-x,s.y+s.vy*t-y)-s.r;if(q<.35)c+=(.35-q)*(9-t*14)}if(c<best){best=c;bx=x;by=y}}
      m.tx=m.x+cl(bx-m.x,-.7,.7);m.ty=m.y+cl(by-m.y,-.7,.7);return best}})}
