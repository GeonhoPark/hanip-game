// 항구 규칙: 열기, 배, 무역선, 낚시, 도감, 부두, 손 흔들기, 바다 칸, 저장, 망가진 저장
import {createPlan,news,CROPS,THINGS,LANDS,SIZE,WIDE,DEEP,LEFT} from '../js/farm/plan.js';import {OPEN,DOCKS,TRIPS,ORDER,FISH,CASTS,WAVE,fishAt,orderOf,dayOf,zone,NORTH} from '../js/farm/sea.js';
let bad=0,now=Date.UTC(2026,11,27,3);const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)},box=(m={})=>({m,get:k=>m[k]??null,set:(k,v)=>{m[k]=String(v)}}),T=()=>now,min=n=>{now+=n*60e3},rich=(coins,more={})=>box({farm:JSON.stringify({v:2,coins,land:0,items:[{k:'house',x:6,y:5}],...more})});
{const s=box(),p=createPlan(s,T);o('처음에는 닫힘',!p.sea.on&&/1,500개/.test(p.sea.open())&&p.coins==30&&p.sea.cast()!=''&&p.sea.send(0,0)!=''&&p.sea.widen()!=''&&p.sea.trade()==0&&!p.free('tube',2,-8)&&!p.free('shell',2,-3)&&/항구/.test(p.can('tube')));
 p.harvest(p.items.find(x=>x.k=='field').id);o('열기 전에는 창고에 안 쌓임',!Object.keys(p.sea.crops).length);p.save();o('저장 앞머리',s.m.farm.startsWith('{"v":2,"sea":{'))}
const s=rich(90000),p=createPlan(s,T);o('열기',p.sea.open()==''&&p.coins==90000-OPEN&&p.sea.on&&createPlan(s,T).sea.on&&p.sea.open()!=''&&p.sea.boats.length==1);
// 바다 칸
o('물건 놓을 자리',p.free('tube',2,-8)&&!p.free('tube',2,-3)&&p.free('shell',2,-3)&&!p.free('shell',2,-8)&&p.free('palm',2,-3)&&!p.free('field',2,-3)&&!p.free('house',2,-4)&&!p.free('tube',14,-8)&&!p.free('shell',14,-3)&&!p.free('shell',2,-1)&&!p.free('sail',2,-5)&&p.free('sail',2,-6)&&!p.free('tube',8,8));
{let n=0;for(let y=-NORTH;y<0;y++)for(let x=0;x<SIZE;x++)if(zone(x,y))n++;let land=0;for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(zone(x,y))land++;o('땅과 겹치지 않음',land==0&&n>80,n)}
o('바다에 놓고 옮기고 팔기',p.add('sail',2,-7)==''&&p.at(3,-6)?.k=='sail'&&p.move(p.items.at(-1).id,4,-8)==''&&p.move(p.items.at(-1).id,4,4)!=''&&createPlan(s,T).items.at(-1).y==-8&&createPlan(s,T).land==12&&p.sell(p.items.at(-1).id)==''&&!p.at(4,-8));p.add('shell',2,-3);
{const c=p.coins;for(const l of LANDS.slice(1))p.widen();o('끝까지 넓혀도 바다 물건은 그대로',p.land==WIDE&&p.items.at(-1).k=='shell'&&createPlan(s,T).items.at(-1).y==-3&&p.coins<c)}
{const n=(lo,hi)=>{let n=0;for(let y=-NORTH;y<0;y++)for(let x=-LEFT-2;x<WIDE;x++)if(zone(x,y,lo,hi))n++;return n};o('땅이 길어지면 바닷가도 길어짐',n(...p.shore)==n(0,22)+22*10&&p.free('tube',-LEFT,-8)&&p.free('hammock',WIDE-LEFT-2,-3)&&!p.free('tube',-LEFT-1,-8)&&!p.free('tube',WIDE-LEFT,-8));
 p.add('tube',-LEFT,-8);o('먼 바닷가의 물건도 그대로 열림',createPlan(s,T).at(-LEFT,-8)?.k=='tube')}
// 예전 화면이 모르는 것을 쓰면 표시가 붙고, 치워도 남는다
{const s=rich(9000,{sea:{on:1}}),p=createPlan(s,T),w=()=>s.m.farm.startsWith('{"v":2,"sea":{"w":1,"on":1');p.add('tube',3,-8);const a=w();p.add('deck',4,-8);const b=w();p.sell(p.items.at(-1).id);o('새 한입타운 표시',!a&&b&&w(),s.m.farm.slice(0,40));const q=createPlan(s,T);q.save();o('다시 열어도 표시가 남음',w()&&q.sea.on)}
// 배
{const c=p.coins;o('배 보내기',p.sea.send(0,0)==''&&p.coins==c-TRIPS[0].bait&&p.sea.send(0,1)!=''&&p.sea.boat(0).st=='out'&&p.sea.unload(0)==null&&p.sea.send(1,0)!='');min(29);o('아직',p.sea.boat(0).st=='out');min(1);const had=p.coins,n=news(s,T);o('돌아온 소식',p.sea.boat(0).st=='back'&&n.ripe==1&&/고깃배/.test(n.text),n.text);
 const twin=createPlan(box({...s.m}),T).sea.unload(0),r=p.sea.unload(0);o('물고기 받기',Object.values(r.fish).reduce((a,b)=>a+b)==TRIPS[0].n&&p.coins==had+r.coins&&r.fresh.length&&JSON.stringify(r)==JSON.stringify(twin)&&p.sea.unload(0)==null&&p.sea.boat(0).st=='home',r)}
o('부두 키우기',p.sea.next==DOCKS[1]&&p.sea.widen()==''&&p.sea.widen()==''&&p.sea.boats.length==3&&p.sea.next==null&&/끝까지/.test(p.sea.widen())&&createPlan(s,T).sea.dock==3);
// 벌이: 밭 하나보다 조금 많고, 미끼 값보다는 늘 넉넉하다
for(const[w,t]of TRIPS.entries()){let sum=0;const N=20000;for(let i=0;i<N;i++)sum+=FISH[fishAt(i*31+7,t.w,i%3==0)].pay;const net=sum/N*t.n-t.bait;o('벌이 '+t.name,net/t.min*60>10&&net/t.min*60<60,net.toFixed(1))}
{const c={};for(let i=0;i<40000;i++){const k=fishAt(i*97+3,0,true);c[k]=(c[k]||0)+1}o('황금 붕어빵은 드묾',c.gold>200&&c.gold<1500&&!c.tuna,c.gold);let night=false;for(let i=0;i<5000;i++)if(FISH[fishAt(i,3,false)].night)night=true;o('낮에는 밤 물고기가 없음',!night);const all=new Set;for(let i=0;i<20000;i++)all.add(fishAt(i,3,true)).add(fishAt(i,0,true));o('모두 잡을 수 있음',all.size==Object.keys(FISH).length,all.size)}
{const g=ORDER.map(i=>{const t=TRIPS[i];let s=0;for(let k=0;k<20000;k++)s+=FISH[fishAt(k*31+7,t.w,k%3==0)].pay;return s/20000*t.n-t.bait});o('배 일곱 가지: 짧은 것부터, 길수록 한 번에 많이',ORDER.map(i=>TRIPS[i].min).join()=='10,30,60,180,300,480,720'&&g.every((v,i)=>!i||v>g[i-1])&&g.every((v,i)=>!i||v/TRIPS[ORDER[i]].min<=g[i-1]/TRIPS[ORDER[i-1]].min*1.15),g.map(v=>v.toFixed(0)).join())}
// 무역선
{const q=p.sea.order;o('오늘의 주문',Object.keys(q.need).length==2&&!q.done&&!q.ready&&p.sea.trade()==0,q);const L=[];for(let d=20000;d<20400;d++){const r=orderOf(d,CROPS),v=Object.entries(r.need).reduce((s,[k,n])=>s+n*CROPS[k].pay,0);L.push(r.pay>v&&Object.values(r.need).every(n=>n>=1&&n<=6))}o('주문 값은 늘 작물 값보다 많음',L.every(Boolean));
 p.add('field',12,12);const f=p.items.at(-1).id;for(const k in q.need)for(let i=0;i<q.need[k];i++){p.plant(f,k);p.get(f).t=0;p.harvest(f)}const c=p.coins;o('주문 보내기',p.sea.order.ready&&p.sea.trade()==q.pay&&p.coins==c+q.pay&&p.sea.order.done&&p.sea.trade()==0&&!Object.keys(p.sea.crops).length);now+=864e5;o('다음 날 새 주문',!p.sea.order.done&&createPlan(s,T).sea.order.pay==p.sea.order.pay)}
// 낚시
{let n=0;while(p.sea.cast()=='')n++;o('하루 다섯 번',n==CASTS&&p.sea.casts==0&&/내일/.test(p.sea.cast()));p.quest.ready();const c=p.coins,r=p.sea.reel();o('낚기',p.coins==c+r.pay&&p.sea.dex[r.k]>0,r);now+=864e5;o('다음 날 다시',p.sea.casts==CASTS)}
// 손 흔들기
{const t=dayOf(now),c=p.coins;o('손 흔들기',p.sea.wave('kabc')==WAVE&&p.sea.wave('kabc')==0&&p.coins==c+WAVE&&createPlan(s,T).sea.waved('kabc'));o('받은 인사',p.sea.thanks([['kabc',t],['b',t-9],['c',t-1],['d',0],['e',t+5]]).join()=='kabc,c'&&p.coins==c+WAVE*3&&!p.sea.thanks([['kabc',t],['c',t-1]]).length&&p.sea.waved('kabc'));now+=864e5;o('다음 날 또 흔들기',p.sea.wave('kabc')==WAVE&&p.sea.thanks([['kabc',t+1]]).length==1)}
for(const[n,v]of Object.entries({없음:undefined,글자:'x',배열:[],이상한값:{on:1,dock:99,boats:[['__proto__',1],[1,'a']],crops:{bean:-1,x:3},dex:{gold:'a',constructor:4},casts:77,hi:{'<b>':[1,1],ok:'x'}}})){const a=createPlan(rich(5,{sea:v}),T).sea;o('망가진 항구: '+n,a.dock==1&&a.boats.length==1&&a.boats[0].st=='home'&&!Object.keys(a.dex).length&&!Object.keys(a.crops).length&&a.casts<=CASTS&&a.on==(n=='이상한값'))}
{const a=createPlan(rich(5,{sea:{on:1,dock:1,boats:[[0,9e15]]}}),T);o('앞날에 떠난 배는 지금 떠난 것으로',a.sea.boat(0).left<=30*60e3)}
process.exit(bad?1:0);
