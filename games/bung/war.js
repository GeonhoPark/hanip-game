// 한입 비행대의 규칙: 붕어빵, 팥알, 주방 도구들의 움직임. 그림은 game.js와 foes.js가 그린다. x는 좌우, y는 화면 위아래다
export const W=4.6,EDGE=4.1,MAXP=5,STOCK=3,WAVES=9;
// hp: 몇 대 맞아야 하는지, r: 크기, pts: 점수
export const KIND={lid:{hp:3,r:.62,pts:30},fork:{hp:2,r:.5,pts:40},whisk:{hp:9,r:.72,pts:90},mill:{hp:17,r:.8,pts:140},kettle:{hp:40,r:1.15,pts:300}};
export const BOSS=['toaster','cooker','mixer'],SUPER=2.7;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// D(): 지금 난이도. hp 적의 맷집, shot 적 총알의 빠르기, rate 쏘는 간격의 배수, gap 무리 사이의 시간(초)
export function createWar(rand,D){
  const w={top:9,low:-9,me:{x:0,y:-5,tx:0,ty:-5,pow:1,wing:0,inv:0,vx:0},mine:[],shots:[],foes:[],items:[],warns:[],stage:0,ph:'rest',tm:1.6,n:0,boss:null,sup:0,front:-99,stock:2,kills:0,turn:0,beat:0,opt:0,last:'',ev:[],calm:false};
  const say=(type,o)=>w.ev.push({type,...o}),rnd=(a,b)=>a+rand()*(b-a),grow=()=>1+w.stage*.12,fast=()=>1+w.stage*.025;
  const foe=(k,x,y,o={})=>{const q=KIND[k],hp=q.hp*D().hp*grow(),f={k,x,y,x0:x,t:0,hp,max:hp,r:q.r,pts:q.pts,cool:rnd(.5,1.4),hit:0,...o};w.foes.push(f);return f};
  const shoot=(x,y,a,v,k=0)=>{if(w.shots.length<300&&!(w.sup>0))w.shots.push({x,y,vx:Math.sin(a)*v,vy:-Math.cos(a)*v,k,r:[.15,.17,.36][k],t:0})};
  // 나를 향하는 각도. 0이 바로 아래
  const aim=f=>Math.atan2(w.me.x-f.x,f.y-w.me.y),fan=(f,n,wide,v,k=0,a=aim(f))=>{for(let i=0;i<n;i++)shoot(f.x,f.y-f.r*.5,a+(n>1?(i/(n-1)-.5)*wide:0),v,k)},ring=(f,n,v,a=0,k=0)=>{for(let i=0;i<n;i++)shoot(f.x,f.y,a+i/n*Math.PI*2,v,k)};
  const later=[],at=(t,f)=>later.push({t,f});
  const drop=(x,y,k)=>w.items.push({k,x:cl(x,-W+.6,W-.6),y,vx:rand()<.5?-1:1,t:0}),bead=(x,y,n)=>{for(let i=0;i<n;i++)if(w.items.length<70)w.items.push({k:'bead',x:x+rnd(-.4,.4),y:y+rnd(-.3,.3),vx:rnd(-1.6,1.6),vy:rnd(1,4),t:0})};
  // ---- 무리. 하나씩 이어서 나온다. need: 이 단계부터
  const SETS=[
    {id:'row',need:0,run(){const n=5;for(let i=0;i<n;i++)at(i*.12,()=>foe('lid',(i-2)*1.75,w.top+1,{go:'wave',v:2.5,amp:.7}))}},
    {id:'vee',need:0,run(){for(let i=0;i<5;i++)at(Math.abs(i-2)*.3,()=>foe('lid',(i-2)*1.5,w.top+1,{go:'down',v:3.1}))}},
    {id:'snake',need:0,run(){const s=rand()<.5?-1:1;for(let i=0;i<7;i++)at(i*.28,()=>foe('lid',s*(W+1),w.top-1.5,{go:'cross',s,v:3.6}))}},
    {id:'fork',need:0,run(){const n=2+Math.min(3,w.stage),free=[-3.8,-1.9,0,1.9,3.8].sort(()=>rand()-.5).slice(0,n);free.forEach((x,i)=>at(i*.22,()=>w.warns.push({x,t:.95,k:'fork'})))}},
    {id:'whisk',need:0,run(){for(const s of[-1,1])at(s>0?.4:0,()=>foe('whisk',s*2.4,w.top+1,{go:'hover',at:rnd(2.4,4),leave:8}));if(w.stage)at(1.6,()=>foe('whisk',0,w.top+1,{go:'hover',at:1.9,leave:8}))}},
    {id:'mill',need:1,run(){const x=rnd(-2.5,2.5);foe('mill',x,w.top+1,{go:'hover',at:3.6,leave:9});if(w.stage>2)at(1,()=>foe('mill',-x,w.top+1,{go:'hover',at:2.4,leave:9}))}},
    {id:'kettle',need:0,run(){foe('kettle',rnd(-1.5,1.5),w.top+1.4,{go:'hover',at:3.2,leave:11,gift:true});for(let i=0;i<4;i++)at(1.5+i*.5,()=>foe('lid',(i%2?1:-1)*(2.6+i*.3),w.top+1,{go:'down',v:3.2}))}}];
  function wave(){const l=SETS.filter(s=>s.need<=w.stage&&s.id!=w.last&&(s.id!='kettle'||w.n>2)),s=w.n==WAVES-2?SETS.at(-1):l[Math.floor(rand()*l.length)];w.last=s.id;s.run();
    // 단계가 오르면 무리에 포크나 뚜껑이 섞인다
    if(w.stage>1&&rand()<.25+.1*w.stage&&s.id!='fork')at(1.1,()=>w.warns.push({x:cl(w.me.x+rnd(-1,1),-4,4),t:.95,k:'fork'}))}
  function dead(f,i){w.foes.splice(i,1);say('die',{f});w.kills++;bead(f.x,f.y,f.k=='kettle'?8:f.k=='mill'?4:f.k=='whisk'?3:1);
    if(f.gift||w.kills>=9){w.kills=0;const k=['pow','wing','pow','star'][w.turn++%4];drop(f.x,f.y,k=='pow'&&w.me.pow>=MAXP?'star':k)}}
  function bossDead(){const b=w.boss;w.boss=null;w.shots.forEach(s=>say('pop',{x:s.x,y:s.y}));w.shots=[];bead(b.x,b.y,24);drop(b.x-1.2,b.y,'pow');drop(b.x+1.2,b.y,'milk');say('bossdown',{f:b});w.stage++;w.ph='rest';w.tm=4.2;w.n=0}
  function hurt(f,d){f.hp-=d;f.hit=.08}
  // ---- 대장. 맷집이 40% 아래로 내려가면 화가 나서 더 빨리 쏜다
  function boss(dt){const b=w.boss;b.t+=dt;b.hit-=dt;const y=w.top-5.2;if(b.in<1){b.in=Math.min(1,b.in+dt/2);b.y=w.top+3-(w.top+3-y)*(1-(1-b.in)**2);return}
    b.rage=b.hp<b.max*.4;b.x=Math.sin((b.t-2)*(b.rage?.85:.6))*2.1;b.y=y+Math.sin(b.t*1.3)*.35;const v=D().shot*fast(),q=D().rate*(b.rage?.75:1);if((b.cool-=dt)>0)return;b.n++;
    if(b.k=='toaster'){const m=Math.floor(b.n/6)%2;if(m){for(const s of[-1,1])shoot(b.x+s*.8,b.y-.6,(rand()-.5)*.9,v*.95,2);b.cool=.42*q}else{fan(b,b.rage?9:7,1.5,v,0);b.cool=1.05*q}}
    else if(b.k=='cooker'){const m=Math.floor(b.n/5)%2;if(m){fan(b,3,.3,v*1.35,1);b.cool=.38*q}else{ring(b,b.rage?20:16,v*.8,b.n*.21,1);b.cool=.95*q}}
    else{const m=Math.floor(b.n/34)%2;if(m){/* 빈틈이 하나 있는 커튼 */const g=w.gapx=cl((w.gapx??0)+rnd(-1.6,1.6),-3.2,3.2);for(let x=-4.4;x<4.5;x+=.8)if(Math.abs(x-g)>1.15)shoot(x,b.y-1,0,v*.85,1);b.cool=1.15*q;b.n+=6}else{for(let i=0;i<2;i++)shoot(b.x,b.y,b.n*.29+i*Math.PI,v*.9,0);b.cool=.085*q}}}
  function step(dt){const m=w.me,d=D();w.ev=[];
    // 붕어빵: 손가락이 간 만큼 따라간다
    const px=m.x,k=1-Math.exp(-dt*26);m.tx=cl(m.tx,-EDGE,EDGE);m.ty=cl(m.ty,w.low+1.5,w.top-2.6);m.x+=(m.tx-m.x)*k;m.y+=(m.ty-m.y)*k;m.vx+=((m.x-px)/Math.max(dt,.001)-m.vx)*Math.min(1,dt*12);m.inv-=dt;m.wing=Math.max(0,m.wing-dt);
    if(!w.calm&&(w.beat-=dt)<=0){w.beat+=.13;const p=m.pow,b=(x,a=0,g=1)=>w.mine.push({x:m.x+x,y:m.y+.9,vx:Math.sin(a)*22,vy:Math.cos(a)*22,d:g,k:0});if(p==1)b(0,0,1.5);else{b(-.2,0,1.1);b(.2,0,1.1);if(p>2){b(-.4,-.12,.8);b(.4,.12,.8)}if(p>3){b(-.5,-.26,.8);b(.5,.26,.8)}if(p>4)b(0,0,1.6)}say('shoot')}
    if(!w.calm&&m.wing>0&&(w.opt-=dt)<=0){w.opt=.2;for(const s of[-1,1])w.mine.push({x:m.x+s*1.25,y:m.y,vx:0,vy:20,d:1.2,k:1})}
    for(let i=later.length;i--;)if((later[i].t-=dt)<=0){const q=later[i];later.splice(i,1);q.f()}
    for(let i=w.warns.length;i--;){const q=w.warns[i];if((q.t-=dt)<=0){w.warns.splice(i,1);foe('fork',q.x,w.top+1.2,{go:'dive',v:11+d.shot*.7})}}
    // 차례: 무리 아홉이 지나가면 대장
    if(!w.calm){w.tm-=dt;if(w.ph=='rest'&&w.tm<=0){w.ph='wave';w.tm=0;w.n=0;say('stage')}
      if(w.ph=='wave'&&(w.tm<=0||w.n&&w.tm<d.gap*.6&&!w.foes.length&&!later.length&&!w.warns.length)){if(w.n>=WAVES){if(!w.foes.length){w.ph='boss';const k=BOSS[w.stage%BOSS.length],hp=250*d.hp*(1+w.stage*.3);w.boss={k,x:0,y:w.top+3,r:1.7,t:0,in:0,hp,max:hp,n:0,cool:.4,hit:0,pts:1000+w.stage*300};say('boss',{k})}}else{w.n++;wave();w.tm=d.gap}}
      if(w.boss)boss(dt)}
    // 필살기: 황금 붕어빵 떼가 아래에서 위로 쓸고 지나간다. 떠 있는 동안 새로 나온 것도 모두 부순다
    if(w.sup>0){w.sup-=dt;m.inv=Math.max(m.inv,.5);w.front=Math.min(w.top+4,w.front+dt*24);w.shots=w.shots.filter(s=>s.y>w.front||(say('pop',{x:s.x,y:s.y}),rand()<.4&&bead(s.x,s.y,1),false));w.warns=[];for(let i=w.foes.length;i--;)if(w.foes[i].y<w.front)dead(w.foes[i],i);if(w.boss&&w.boss.y<w.front){hurt(w.boss,w.boss.max*.3*dt/SUPER);if(w.boss.hp<=0){say('score',{n:w.boss.pts});bossDead()}}}
    // 적
    for(let i=w.foes.length;i--;){const f=w.foes[i];f.t+=dt;f.hit-=dt;
      if(f.go=='wave'){f.y-=f.v*dt;f.x=f.x0+Math.sin(f.t*2.2)*f.amp}else if(f.go=='down')f.y-=f.v*dt;else if(f.go=='dive')f.y-=f.v*dt;
      else if(f.go=='cross'){f.x-=f.s*f.v*dt;f.y=w.top-1.5-Math.sin(cl(f.t/2.9,0,1)*Math.PI)*3.6-f.t*.5}
      else{const y=w.top-f.at;if(f.t>f.leave)f.y-=(f.t-f.leave)*5*dt;else f.y+=(y-f.y)*(1-Math.exp(-dt*2));f.x=cl(f.x0+Math.sin(f.t*1.1+f.x0)*(f.k=='kettle'?1.2:.8),-W+.5,W-.5)}
      if(f.y<w.low-1.5||Math.abs(f.x)>W+2.2){w.foes.splice(i,1);continue}
      if(f.y<w.top-.2&&f.y>m.y+1.6&&(f.cool-=dt)<=0){const v=d.shot*fast();
        if(f.k=='lid'){f.cool=rnd(2.6,4.4)*d.rate;if(rand()<.2+.16*Math.min(4,w.stage))fan(f,1,0,v)}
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
    // 자동 조종(시험과 영상): 총알을 피하면서 적의 아래로 간다
    bot(){const m=w.me,l=[...w.shots.map(s=>({x:s.x,y:s.y,vx:s.vx,vy:s.vy,r:s.r+.3})),...w.foes.map(f=>({x:f.x,y:f.y,vx:0,vy:f.go=='dive'?-f.v:-2.5,r:f.r+.35})),...w.warns.map(q=>({x:q.x,y:m.y,vx:0,vy:0,r:.7}))].filter(s=>Math.abs(s.x-m.x)<4&&Math.abs(s.y-m.y)<6),goal=w.items.find(q=>q.k!='bead'&&q.y<w.top-3),prey=w.boss||w.foes.filter(f=>f.y>m.y+2).sort((a,b)=>a.y-b.y)[0],gx=goal?.x??prey?.x??0,gy=goal?cl(goal.y,w.low+2,2):w.low+3.4;let best=1e9,bx=m.x,by=m.y;
      for(let a=0;a<9;a++)for(const e of a?[.45,1.1]:[0]){const x=cl(m.x+Math.cos(a*.785)*e,-EDGE,EDGE),y=cl(m.y+Math.sin(a*.785)*e,w.low+1.5,w.top-3);let c=Math.abs(x-gx)*.12+Math.abs(y-gy)*.1;for(const s of l)for(const t of[.06,.16,.28,.42]){const q=Math.hypot(s.x+s.vx*t-x,s.y+s.vy*t-y)-s.r;if(q<.35)c+=(.35-q)*(9-t*14)}if(c<best){best=c;bx=x;by=y}}
      m.tx=m.x+cl(bx-m.x,-.7,.7);m.ty=m.y+cl(by-m.y,-.7,.7);return best}})}
