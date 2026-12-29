// 건물 규칙: 짓는 순서, 목장, 음식공장, 한입식당, 창고, 키우기, 저장, 망가진 저장, 예전 화면 보호. bal을 붙이면 하루 수입을 잰다
import {createPlan,news,CROPS,THINGS} from '../js/farm/plan.js';import {BUILD,GOODS,PENS,FOODS,LINES,SEATS,WAIT,HOLD,GUESTS,orderAt} from '../js/farm/town.js';import {FISH,fishAt,TRIPS} from '../js/farm/sea.js';
let bad=0,now=Date.UTC(2026,11,30,3);const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)},box=(m={})=>({m,get:k=>m[k]??null,set:(k,v)=>{m[k]=String(v)}}),T=()=>now,min=n=>{now+=n*60e3},rich=(coins,more={})=>box({farm:JSON.stringify({v:2,coins,land:2,items:[{k:'house',x:6,y:5}],...more})}),put=(p,k)=>{for(let y=3;y<18;y++)for(let x=3;x<18;x++)if(p.free(k,x,y))return p.add(k,x,y);return'자리 없음'};
const s=rich(300000),p=createPlan(s,T),t=p.town;
o('처음에는 표시가 없음',(p.save(),!/"t":1|town/.test(s.m.farm))&&!t.any&&!t.ready);
o('짓는 순서',/목장/.test(p.can('mill'))&&/음식공장/.test(p.can('diner'))&&/5,000개/.test(createPlan(rich(4999),T).can('ranch')));
{const c=p.coins;o('목장 짓기',put(p,'ranch')==''&&p.coins==c-5000&&t.lv('ranch')==1&&p.can('ranch')!=''&&put(p,'ranch')!='')}
{const i=p.items.find(x=>x.k=='ranch');o('팔거나 가방에 못 넣고 옮기기만',p.sell(i.id)!=''&&p.keep(i.id)!=''&&!p.bag.ranch&&p.move(i.id,...p.seat(i.id,i.x+4,i.y+6))=='')}
o('새 표시가 앞머리에',s.m.farm.startsWith('{"v":2,"sea":{"w":1,"t":1,'));
// 목장
o('먹이가 없으면',/먹이가/.test(t.feed('hen')));const f=()=>p.items.find(x=>x.k=='field');p.add('field',15,15);for(const[k,n]of[['wheat',9],['carrot',6],['bean',9]])for(let i=0;i<n;i++){p.plant(f().id,k);p.get(f().id).t=0;p.harvest(f().id)}
o('거둔 작물이 창고에',t.amount('wheat')==9&&t.amount('carrot')==6&&!p.sea.on);
o('먹이 주기',t.feed('hen')==''&&t.amount('wheat')==7&&t.feed('hen')!=''&&t.collect('hen')==0&&t.pen('hen').st=='out');min(PENS.hen.min-1);o('아직',t.pen('hen').st=='out'&&!t.ready);min(1);o('달걀 받기',t.ready==1&&/목장/.test(news(s,T).text)&&t.collect('hen')==2&&t.amount('egg')==2&&t.pen('hen').st=='home');
{const c=p.coins;o('팔기',t.sell('egg',3)==0&&t.sell('egg',1)==GOODS.egg.pay&&p.coins==c+GOODS.egg.pay&&t.sell('wheat')==0&&t.sell('fish')==0&&t.sell('constructor')==0&&t.sell('egg',-1)==0)}
// 음식공장
o('공장 짓기',put(p,'mill')==''&&t.lines.length==LINES[0]);o('재료가 모자라면',/재료/.test(t.cook(0,'cheese'))&&t.cook(0,'constructor')!=''&&t.cook(9,'soy')!='');
o('만들기',t.cook(0,'soy')==''&&t.amount('bean')==5&&t.cook(0,'soy')!=''&&t.cook(1,'bread')==''&&t.take(0)=='');min(30);o('하나만 됨',t.lines[0].st=='back'&&t.lines[1].st=='out'&&t.take(0)=='soy'&&t.amount('soy')==1&&t.take(0)=='');min(30);t.take(1);
// 식당
o('식당 짓기',put(p,'diner')==''&&t.seats.length==SEATS[0]&&t.seats.every(q=>q.st=='back'));{const a=JSON.stringify(t.seats),b=JSON.stringify(createPlan(s,T).town.seats);o('새로고침해도 같은 주문',a==b,a);o('손님은 모두 다른 친구',new Set(t.seats.map(q=>q.who)).size==t.seats.length)}
{const q=t.seats[0];for(const k in GOODS)t.store(k,-HOLD);o('음식이 없으면 못 냄',!t.seats[0].ready&&t.serve(0)==0);for(const k in q.need)t.store(k,q.need[k]);const c=p.coins;o('대접하기',t.seats[0].ready&&t.serve(0)==q.pay&&p.coins==c+q.pay&&t.seats[0].st=='out'&&t.serve(0)==0&&Object.keys(q.need).every(k=>!t.amount(k)));min(WAIT);o('다음 손님',t.seats[0].st=='back'&&JSON.stringify(t.seats[0])!=JSON.stringify(q));o('다음 손님 부르기',t.pass(1)==''&&t.seats[1].st=='out'&&t.pass(1)!='')}
{const n={};let ok=true;for(let i=0;i<6000;i++){const q=orderAt(1.7e12+i*61e3,i%4,true);let v=0;for(const k in q.need){v+=GOODS[k].pay*q.need[k];n[k]=(n[k]||0)+1;ok&&=!!FOODS[k]&&q.need[k]<=3}ok&&=q.pay>v*1.4&&GUESTS.includes(q.who)&&!orderAt(1.7e12+i*61e3,i%4,false).need.oden}o('주문은 늘 그냥 팔 때보다 비싸고 고루 나옴',ok&&Object.values(n).every(x=>x>900),n)}
o('만든 음식은 재료보다 비쌈',Object.entries(FOODS).every(([k,f])=>GOODS[k].pay>Object.entries(f.need).reduce((s,[m,n])=>s+n*(GOODS[m]?.pay||0),0)));
// 키우기
o('키우기',Object.keys(BUILD).every(k=>t.grow(k)==''&&t.grow(k)==''&&t.next(k)==null&&/끝까지/.test(t.grow(k)))&&t.lines.length==LINES[2]&&t.seats.length==SEATS[2]&&t.pen('cow').n==3);
for(const k in GOODS)t.store(k,500);o('창고는 99개까지, 넘치면 안 받음',t.amount('egg')==HOLD&&(t.store('wheat',9),t.feed('hen'),min(120),t.collect('hen')==0)&&t.pen('hen').st=='back');
{const q=createPlan(s,T);o('다시 열어도 그대로',['ranch','mill','diner'].every(k=>q.town.lv(k)==3&&q.items.filter(x=>x.k==k).length==1)&&q.town.amount('egg')==HOLD&&JSON.stringify(q.town.seats)==JSON.stringify(t.seats))}
{const d=JSON.parse(s.m.farm);d.items=d.items.filter(x=>x.k!='mill');const q=createPlan(box({farm:JSON.stringify(d)}),T),c=q.coins;o('땅에서 사라진 건물은 그냥 다시 놓음',q.can('mill')==''&&put(q,'mill')==''&&q.coins==c&&q.town.lv('mill')==3)}
{const d=JSON.parse(s.m.farm);d.town=undefined;const q=createPlan(box({farm:JSON.stringify(d)}),T);o('짓지 않은 건물은 땅에 못 둠',!q.items.some(x=>THINGS[x.k].build)&&!q.town.any);q.save()}
for(const[n,v]of Object.entries({글자:'x',배열:[],이상한값:{ranch:{lv:9},mill:{lv:2,line:[['__proto__',1],['soy','a'],7]},diner:{lv:3,seat:[9e15,-4,'x']},st:{egg:-1,x:3,milk:1e9}},빈단계:{ranch:{lv:1,hen:[9e15,99],cow:'a'}}})){let ok=true,q;try{q=createPlan(rich(5,{town:v}),T);q.save();for(const k in BUILD)q.town.state(k);q.town.seats;news(rich(5,{town:v}),T);ok=q.town.lines.every(l=>l.st=='home')&&q.town.seats.every(x=>x.left<=WAIT*60e3)&&q.town.pen('hen').left<=PENS.hen.min*60e3&&!q.town.amount('egg')}catch(e){ok=e.message}o('망가진 저장 '+n,ok===true,ok)}
// 하루 수입: 하루 네 번(8, 12, 18, 23시) 들르는 사람. 작물과 물고기는 넉넉하다고 본다
export function day(lv,days=30){const s=rich(3e6),p=createPlan(s,T),t=p.town;p.sea.open();for(const[k,n]of Object.entries(lv)){if(n)put(p,k);for(let i=1;i<n;i++)t.grow(k)}const c0=p.coins;
  for(let d=0;d<days;d++)for(const gap of[4,6,5,9]){min(gap*60);for(const k in CROPS)t.store(k,40);t.store('fish',10);for(const k in PENS){t.collect(k);t.feed(k)}t.lines.forEach((_,i)=>t.take(i));
    if(lv.diner){t.seats.forEach((q,i)=>{if(q.ready)t.serve(i)})}
    const want={};t.seats.forEach(q=>{for(const k in q.need||{})want[k]=(want[k]||0)+q.need[k]});for(const k in want)want[k]-=t.amount(k);
    t.lines.forEach((l,i)=>{if(l.st!='home')return;/* 주문받은 음식의 재료는 다른 데 쓰지 않고 모은다 */const can=Object.keys(FOODS).filter(k=>t.enough(FOODS[k].need)),save=Object.keys(want).filter(k=>want[k]>0).flatMap(k=>Object.keys(FOODS[k].need)).filter(m=>GOODS[m]&&m!='fish'),k=can.filter(k=>want[k]>0)[0]||can.filter(k=>!Object.keys(FOODS[k].need).some(m=>save.includes(m))).sort((a,b)=>GOODS[b].pay-GOODS[a].pay)[0];if(k){t.cook(i,k);want[k]--}});
    for(const k in GOODS){const keep=k=='egg'||k=='milk'?(lv.mill?6:0):lv.diner?2:0;if(t.amount(k)>keep)t.sell(k,t.amount(k)-keep)}}
  return Math.round((p.coins-c0)/days)}
{const R={};for(const[n,l]of Object.entries({목장:{ranch:1},공장:{ranch:1,mill:1},식당:{ranch:1,mill:1,diner:1},모두2:{ranch:2,mill:2,diner:2},모두3:{ranch:3,mill:3,diner:3}}))R[n]=day(l);
  const a=R.목장,b=R.공장-R.목장,c=R.식당-R.공장;o('하루 수입과 본전 뽑는 날',a>200&&a<450&&b>400&&b<1000&&c>700&&c<2000,R,`본전 ${(5000/a).toFixed(0)}일 ${(12000/b).toFixed(0)}일 ${(30000/c).toFixed(0)}일`)}
process.exit(bad?1:0);
