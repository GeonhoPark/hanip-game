// 한입타운의 건물: 목장, 음식공장, 한입식당. 규칙과 숫자는 모두 여기 있다. tests/town.mjs가 그대로 시험한다.
// 작물은 창고(sea.js의 crops)에서, 나머지 재료와 음식은 town.st에서 꺼내 쓴다. 오래 안 들어와도 잃는 것은 없다
import {tr} from '../lang.js';
export const HOLD=99,MAXLV=3,MIN=60e3;
// cost: 짓는 값, up: 2단계와 3단계로 키우는 값, after: 먼저 있어야 하는 건물
export const BUILD={ranch:{name:tr('목장'),cost:5000,up:[7000,14000]},mill:{name:tr('음식공장'),cost:12000,up:[15000,28000],after:'ranch'},diner:{name:tr('한입식당'),cost:30000,up:[32000,50000],after:'mill'}};
// 창고에 쌓이는 것. pay: 하나를 그냥 팔 때 받는 동전. 작물과 물고기는 거둘 때 이미 동전을 받아서 팔 수 없다
export const GOODS={fish:{name:tr('생선'),pay:0},egg:{name:tr('달걀'),pay:12},milk:{name:tr('우유'),pay:35},soy:{name:tr('두유'),pay:20},bread:{name:tr('빵'),pay:40},oden:{name:tr('어묵'),pay:70},cheese:{name:tr('치즈'),pay:110},pie:{name:tr('당근 케이크'),pay:160},pasta:{name:tr('토마토 파스타'),pay:65},shake:{name:tr('딸기 우유'),pay:90},chowder:{name:tr('옥수수 수프'),pay:100},porridge:{name:tr('호박죽'),pay:120}};
// 목장의 동물. n: 단계마다 몇 마리, eat: 한 마리가 먹는 작물, give: 한 마리가 주는 것
export const PENS={hen:{name:tr('닭'),n:[2,3,4],eat:'wheat',give:'egg',min:120},cow:{name:tr('소'),n:[1,2,3],eat:'carrot',give:'milk',min:240}};
// 음식공장에서 만드는 것. need: 재료, min: 걸리는 시간(분)
// lv: 재료 작물이 열리는 마을 레벨. 그 전에는 손님도 시키지 않는다
export const FOODS={soy:{need:{bean:4},min:30},bread:{need:{wheat:2,egg:1},min:60},oden:{need:{fish:2,wheat:1},min:90,sea:1},cheese:{need:{milk:2},min:120},pie:{need:{carrot:1,wheat:1,egg:2,milk:1},min:240},pasta:{need:{wheat:1,tomato:2},min:120,lv:2},shake:{need:{strawberry:2,milk:1},min:90,lv:4},chowder:{need:{corn:2,milk:1},min:120,lv:6},porridge:{need:{pumpkin:1,bean:3},min:180,lv:8}};
export const LINES=[2,3,4],SEATS=[3,4,5],WAIT=90;
// 식당 손님은 그냥 팔 때보다 RATE배에 팁을 더 낸다
export const RATE=3.4,TIP=45,GUESTS=['tofu','egg','kimbap','pancake','shrimp','mandu','fridge','pang','tok','bento','sushi','bung'];
const has=(o,k)=>Object.hasOwn(o,k),int=(v,a,b,d=a)=>Number.isInteger(v)&&v>=a&&v<=b?v:d;
const luck=n=>{let a=Math.imul((n^n>>>15)>>>0,0x2c1b3c6d);a=Math.imul(a^a>>>12,0x297a2d39);return((a^a>>>15)>>>0)/4294967296};
// 손님의 주문. 온 시각과 자리만으로 정해져서 새로고침해도 바뀌지 않는다
export function orderAt(t,i,sea,lv=99){const s=Math.floor(t/1000)*17+i*7919,l=Object.keys(FOODS).filter(k=>(sea||!FOODS[k].sea)&&(FOODS[k].lv||1)<=lv),who=GUESTS[Math.floor(luck(s+1)*GUESTS.length)],a=l[Math.floor(luck(s+2)*l.length)],need={[a]:1};
  // 싼 음식은 가끔 둘씩, 넷에 하나는 다른 음식도 함께 시킨다
  if(GOODS[a].pay<50&&luck(s+5)<.5)need[a]=2;if(luck(s+3)<.25){const b=l[Math.floor(luck(s+4)*l.length)];need[b]=(need[b]||0)+1}
  let pay=TIP;for(const k in need)pay+=GOODS[k].pay*RATE*need[k];return{who,need,pay:Math.round(pay/5)*5}}

// 저장된 것이 망가졌어도 읽을 수 있는 만큼 살린다
export function readTown(raw,now){const d=raw&&typeof raw=='object'?raw:{},s={st:{}},at=v=>Number.isFinite(v)&&v>=0?Math.min(v,now):0,lv=k=>int(d[k]?.lv,0,MAXLV);
  for(const k in GOODS)if(int(d.st?.[k],0,HOLD))s.st[k]=d.st[k];
  if(lv('ranch')){s.ranch={lv:lv('ranch')};for(const k in PENS){const v=d.ranch[k];s.ranch[k]=Array.isArray(v)&&int(v[1],0,9)&&Number.isFinite(v[0])?[at(v[0]),Math.min(v[1],PENS[k].n[MAXLV-1])]:0}}
  if(lv('mill')){const n=lv('mill'),l=Array.isArray(d.mill.line)?d.mill.line:[];s.mill={lv:n,line:Array.from({length:LINES[n-1]},(_,i)=>Array.isArray(l[i])&&typeof l[i][0]=='string'&&has(FOODS,l[i][0])&&Number.isFinite(l[i][1])?[l[i][0],at(l[i][1])]:0)}}
  // seat: 손님이 온(올) 시각
  if(lv('diner')){const n=lv('diner'),l=Array.isArray(d.diner.seat)?d.diner.seat:[];s.diner={lv:n,seat:Array.from({length:SEATS[n-1]},(_,i)=>Number.isFinite(l[i])&&l[i]>0?Math.min(l[i],now+WAIT*MIN):now-i*1000)}}
  return s}

export function createTown({get,crops,sea,items,now,poor,spend,earn,gain=()=>{},level=()=>99,done}){
  const need=n=>tr`동전이 ${n.toLocaleString()}개 필요해요. 작물을 거두거나 게임을 하면 모여요`,left=(t,min)=>Math.max(0,t+min*MIN-now());
  const isCrop=k=>!has(GOODS,k),amount=k=>(isCrop(k)?crops():get().st)[k]||0;
  const put=(k,n)=>{const o=isCrop(k)?crops():get().st,v=Math.min(HOLD,(o[k]||0)+n);if(v>0)o[k]=v;else delete o[k]};
  const enough=(l,x=1)=>Object.keys(l).every(k=>amount(k)>=l[k]*x),room=(k,n)=>amount(k)+n<=HOLD;
  const A={
    get any(){return!!get().ranch},amount,lv:k=>get()[k]?.lv||0,enough,
    // 지을 수 없는 까닭. 앞의 건물이 먼저 있어야 한다. 이미 지은 것이 땅에 없으면 그냥 다시 놓는다
    can(k){const b=BUILD[k];if(items().some(o=>o.k==k))return tr`${b.name}은 하나만 지을 수 있어요`;if(A.lv(k))return'';if(b.after&&!A.lv(b.after))return tr`${BUILD[b.after].name}을 먼저 지어 주세요`;return poor(b.cost)?need(b.cost):''},
    raise(k){if(A.lv(k))return;spend(BUILD[k].cost);get()[k]=readTown({[k]:{lv:1}},now())[k]},
    next(k){return BUILD[k].up[A.lv(k)-1]??null},
    grow(k){const s=get()[k],n=s&&A.next(k);if(!s)return tr('먼저 지어 주세요');if(n==null)return tr('끝까지 키웠어요');if(poor(n))return need(n);spend(n);s.lv++;if(k=='mill')s.line.push(0);if(k=='diner')s.seat.push(now());return done()},
    // ---- 목장. home 배고픔, out 만드는 중, back 다 됨
    pen(k){const v=get().ranch?.[k],n=PENS[k].n[A.lv('ranch')-1]||0;if(!v)return{st:'home',left:0,n};const l=left(v[0],PENS[k].min);return{st:l?'out':'back',left:l,n:v[1]}},
    // 작물이 모자라면 먹일 수 있는 만큼만 먹인다
    feed(k){const p=PENS[k],s=get().ranch;if(!s||s[k])return tr('지금은 먹이를 줄 수 없어요');const n=Math.min(p.n[s.lv-1],amount(p.eat));if(!n)return tr('먹이가 없어요. 밭에서 거두면 창고에 쌓여요');put(p.eat,-n);s[k]=[now(),n];return done()},
    // 받은 개수. 못 받으면 0
    collect(k){const q=A.pen(k),g=PENS[k].give;if(q.st!='back'||!room(g,q.n))return 0;put(g,q.n);get().ranch[k]=0;gain('care');done();return q.n},
    // ---- 음식공장
    get lines(){return(get().mill?.line||[]).map(l=>{if(!l)return{st:'home',left:0};const t=left(l[1],FOODS[l[0]].min);return{st:t?'out':'back',left:t,k:l[0]}})},
    cook(i,k){const l=get().mill?.line,f=has(FOODS,k)&&FOODS[k];if(!l||l[i]!==0||!f)return tr('지금은 만들 수 없어요');if(!enough(f.need))return tr('재료가 모자라요');for(const m in f.need)put(m,-f.need[m]);l[i]=[k,now()];return done()},
    // 꺼낸 음식. 못 꺼내면 빈 글
    take(i){const q=A.lines[i];if(q?.st!='back'||!room(q.k,1))return'';put(q.k,1);get().mill.line[i]=0;gain('cook');done();return q.k},
    // ---- 한입식당
    get seats(){const seen=new Set();return(get().diner?.seat||[]).map((t,i)=>{const l=Math.max(0,t-now());if(l)return{st:'out',left:l};const o=orderAt(t,i,sea(),level());/* 같은 친구가 두 자리에 앉지 않게 한다 */while(seen.has(o.who))o.who=GUESTS[(GUESTS.indexOf(o.who)+1)%GUESTS.length];seen.add(o.who);return{st:'back',left:0,...o,ready:enough(o.need)}})},
    // 대접하고 받은 동전. 못 하면 0
    serve(i){const q=A.seats[i];if(!q?.ready)return 0;for(const k in q.need)put(k,-q.need[k]);get().diner.seat[i]=now()+WAIT*MIN;earn(q.pay);gain('serve');done();return q.pay},
    // 만들 수 없는 주문이면 손님을 돌려보내고 다음 손님을 기다린다
    pass(i){if(A.seats[i]?.st!='back')return tr('지금은 손님이 없어요');get().diner.seat[i]=now()+WAIT*MIN/3;return done()},
    // ---- 창고
    sell(k,n=1){if(!has(GOODS,k)||!GOODS[k].pay||n<1||amount(k)<n)return 0;put(k,-n);earn(GOODS[k].pay*n);done();return GOODS[k].pay*n},
    store:put,
    // 건물마다 지금 할 일이 있는지(누르면 받을 것이 있거나 대접할 수 있다)와, 다음 일이 끝날 때까지 남은 시간
    state(k){const l=k=='ranch'?Object.keys(PENS).map(A.pen):k=='mill'?A.lines:A.seats,go=l.filter(q=>k=='diner'?q.ready:q.st=='back').length,wait=l.filter(q=>q.st=='out').map(q=>q.left);return{go,busy:wait.length,left:wait.length?Math.min(...wait):0}},
    get ready(){return Object.keys(BUILD).reduce((s,k)=>s+(A.lv(k)?A.state(k).go:0),0)}};
  return A}
