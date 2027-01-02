// 한입타운의 규칙과 저장. 화면과 상관없이 돌아가서 tests/farm.mjs가 그대로 시험한다.
// 숫자(값, 시간)는 모두 여기 있다. save는 기기에 적고, 로그인했으면 account.js가 그 글을 그대로 서버에 올린다. 시계(clock)도 서버 것을 받는다.
import {tr} from '../lang.js';
import {createSea,readSea,zone,NORTH,SHIFT} from './sea.js';
import {createTown,readTown,BUILD} from './town.js';
import {createQuests,readQuests} from '../quests.js';
import {good,GOODS,createTrial} from '../candy.js';
import {titleOf,readLevel,readBook,gain,isGold,needOf,prizeOf,GOLDPAY,XP} from './level.js';
// SIZE: 정사각형으로 커지는 땅의 끝. 그 뒤로는 바닷가를 따라 WIDE×DEEP칸까지 길어진다. LEFT: 칸 번호가 왼쪽으로 -LEFT까지 간다
export const SIZE=22,WIDE=44,DEEP=28,LEFT=(WIDE-SIZE)/2,MAX=600,FIELDS=20,GIFT=20,CAST=60;
// cost: 씨앗 값, pay: 거두면 받는 동전, min: 자라는 시간(분), lv: 열리는 마을 레벨, xp: 거두면 받는 경험치, gold: 황금 작물이 나올 정도
// 짧을수록 한 시간에 조금 더 벌고, 길수록 한 번에 많이 번다(콩 36개/시간 → 호박 15개/시간). 황금은 오래 키우는 것일수록 잘 나온다
export const CROPS={bean:{name:tr('콩'),cost:0,pay:6,min:10,lv:1,xp:1,gold:.008},wheat:{name:tr('밀'),cost:5,pay:20,min:30,lv:1,xp:2,gold:.015},carrot:{name:tr('당근'),cost:10,pay:38,min:60,lv:1,xp:3,gold:.02},tomato:{name:tr('토마토'),cost:20,pay:85,min:180,lv:2,xp:6,gold:.04},strawberry:{name:tr('딸기'),cost:30,pay:120,min:300,lv:4,xp:9,gold:.05},corn:{name:tr('옥수수'),cost:40,pay:170,min:480,lv:6,xp:13,gold:.07},pumpkin:{name:tr('호박'),cost:60,pay:245,min:720,lv:8,xp:18,gold:.09}};
// 걸리는 시간을 짧게 적는다: 10분, 1시간 반, 3시간
export const lasts=m=>m<60?tr`${m}분`:m%60?tr`${Math.floor(m/60)}시간 반`:tr`${m/60}시간`;
// 황금으로 모을 수 있는 것: 작물 일곱 가지와 황금 붕어빵
export const GOLDS=[...Object.keys(CROPS),'gold'];
// 꾸미기 탭의 종류. 새 물건은 THINGS에 한 줄, models.js에 모양 하나를 더하면 된다
export const CATS=[['tree',tr('나무')],['flower',tr('꽃')],['fence',tr('울타리')],['path',tr('길')],['deco',tr('장식')],['big',tr('큰 물건')],['build',tr('건물')],['sea',tr('바다')],['port',tr('항구')]];
// c: 종류, n: 차지하는 칸(가로세로), cost: 가게 값(없으면 살 수도 가방에 넣을 수도 없다), walk: 캐릭터가 지나갈 수 있다, wet: 물 위에만 놓는다, build: 한 채만 짓는 건물(town.js). 집처럼 옮기기만 되고 팔거나 가방에 넣을 수 없다
const t=(c,name,cost,n=1,more)=>({c,name,cost,n,...more}),W={walk:true};
export const THINGS={house:{name:tr('우리 집'),n:3},...Object.fromEntries(Object.entries(BUILD).map(([k,b])=>[k,{c:'build',name:b.name,build:b.cost,n:3}])),
  tree:t('tree',tr('사과나무'),20),pine:t('tree',tr('소나무'),15),orange:t('tree',tr('귤나무'),40),cherry:t('tree',tr('벚나무'),120),maple:t('tree',tr('단풍나무'),90),palm:t('tree',tr('야자나무'),150),bush:t('tree',tr('덤불'),6),
  flower:t('flower',tr('꽃밭'),8),tulip:t('flower',tr('튤립'),12),sunflower:t('flower',tr('해바라기'),20),lavender:t('flower',tr('라벤더'),20),rose:t('flower',tr('장미'),30),
  fence:t('fence',tr('하얀 울타리'),5),wood:t('fence',tr('나무 울타리'),4),hedge:t('fence',tr('풀 울타리'),10),stone:t('fence',tr('돌담'),15),gate:t('fence',tr('꽃문'),120,1,W),
  path:t('path',tr('돌길'),2,1,W),sand:t('path',tr('모랫길'),2,1,W),plank:t('path',tr('나무길'),3,1,W),brick:t('path',tr('벽돌길'),6,1,W),
  lamp:t('deco',tr('등불'),60),post:t('deco',tr('정원등'),50),bench:t('deco',tr('벤치'),80),scare:t('deco',tr('허수아비'),120),cart:t('deco',tr('꽃수레'),400,1,{lv:3}),arch:t('deco',tr('풍선 아치'),900,2,{lv:5}),topiary:t('deco',tr('토끼 나무'),1500,1,{lv:7}),statue:t('deco',tr('황금 콩 동상'),5500,2,{lv:10}),/* 황금 선물: 황금을 gift종 모으면 하나씩 받는다. 사고팔 수 없다 */gallery:t('deco',tr('황금 전시관'),1,3,{gift:1}),goldtree:t('deco',tr('황금 나무'),1,1,{gift:3}),goldfount:t('deco',tr('황금 분수'),1,2,{gift:5}),goldking:t('deco',tr('황금 두부 동상'),1,2,{gift:8}),mail:t('deco',tr('우체통'),70),barrel:t('deco',tr('나무통'),20),hay:t('deco',tr('건초'),10),sign:t('deco',tr('표지판'),20),
  field:t('big',tr('밭'),50,2),pond:t('big',tr('연못'),400,2),picnic:t('big',tr('돗자리'),150,2),well:t('big',tr('우물'),600,2),tent:t('big',tr('텐트'),900,2),windmill:t('big',tr('풍차'),2500,2),fountain:t('big',tr('분수'),3500,2),barn:t('big',tr('창고'),1800,2),
  parasol:t('sea',tr('파라솔'),200),lounger:t('sea',tr('비치 의자'),180),castle:t('sea',tr('모래성'),250),shell:t('sea',tr('조개'),40),starfish:t('sea',tr('불가사리'),40),beacon:t('sea',tr('꼬마 등대'),1500),
  tube:t('sea',tr('튜브'),120,1,{wet:true}),buoy:t('sea',tr('부표'),80,1,{wet:true}),duckboat:t('sea',tr('오리 배'),900,2,{wet:true}),sail:t('sea',tr('돛단배'),1600,2,{wet:true}),
  deck:t('port',tr('물 위 데크'),40,1,{wet:true}),float:t('port',tr('물 위 등불'),200,1,{wet:true}),gull:t('port',tr('갈매기 말뚝'),150,1,{wet:true}),yacht:t('port',tr('요트'),6000,2,{wet:true}),whale:t('port',tr('고래 분수'),8000,2,{wet:true}),seahut:t('port',tr('물 위 오두막'),12000,2,{wet:true}),
  crates:t('port',tr('생선 상자'),100),anchor:t('port',tr('닻'),250),flags:t('port',tr('깃발 줄'),400,2),netrack:t('port',tr('그물 걸이'),350,2),hammock:t('port',tr('해먹'),500,2),stall:t('port',tr('어묵 포장마차'),3000,2),
  // vip: 별사탕으로 사는 것(candy.js의 GOODS). 가진 수만큼 동전 없이 놓고 치운다. 사고팔거나 가방에 넣지 않는다. 모양은 vips.js
  ...Object.fromEntries(GOODS.filter(g=>g.kind=='deco').map(g=>[g.id,t(g.cat,g.name,1,g.size,{vip:true,max:g.max,most:g.most,...g.wet?{wet:true}:{},...g.walk?W:{}})]))};
// 값을 올리기 전(2026-12-28)의 값. 그때 산 것과 처음부터 있던 것은 이 값으로만 팔린다. 그래야 싸게 산 것을 비싸게 팔 수 없다. 값을 또 바꾸면 여기에 없는 물건은 바꾸기 전 값을 더한다
export const WAS={orange:25,cherry:35,maple:30,palm:40,tulip:10,sunflower:12,lavender:10,rose:15,hedge:7,stone:8,gate:30,brick:4,lamp:25,post:20,bench:25,scare:35,mail:20,barrel:10,hay:8,sign:10,pond:80,picnic:45,well:100,tent:120,windmill:150,fountain:200,barn:220,parasol:40,lounger:30,castle:35,shell:10,starfish:10,beacon:120,tube:20,buoy:15,duckboat:80,sail:100,deck:12,float:30,gull:25,yacht:250,whale:300,seahut:400,crates:20,anchor:35,flags:40,netrack:45,hammock:60,stall:180};
// 땅은 가운데에서 사방으로 한 칸씩 넓어지다가, 22칸부터는 바다 쪽은 그대로 두고 왼쪽, 오른쪽, 아래로 길어진다. [가로 칸, 값, 세로 칸(없으면 가로와 같다)]
export const LANDS=[[12,0],[14,150],[16,500],[18,1200],[20,2500],[22,5000],[28,8000,24],[36,14000,26],[44,22000,28]];
// 땅 크기마다 살 수 있는 밭의 수. 이미 더 많이 가진 밭은 그대로 둔다
export const fieldsAt=land=>Math.min(FIELDS,4+land*2);
const KEY='farm',MIN=60e3,int=(v,a,b,d=a)=>Number.isInteger(v)&&v>=a&&v<=b?v:d,has=(o,k)=>Object.hasOwn(o,k);
export const saved=store=>!!store.get(KEY);
// 서울 시각. 어느 나라에서 열어도, 휴대폰 시계가 어떻게 되어 있어도 같다
const SEOUL=9*36e5;export const seoulHour=t=>(t+SEOUL)/36e5%24;
// 남은 시간을 00:00:00(시:분:초)으로 적는다
export const span=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),t=n=>String(n).padStart(2,'0');return`${t(Math.floor(s/3600))}:${t(Math.floor(s/60)%60)}:${t(s%60)}`};
// 받침에 맞춰 조사를 고른다. josa('콩','이','가') → 콩이
export const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-0xac00;return w+(c>=0&&c<11172&&c%28?a:b)};

function first(now){const L=[['house',6,5],['field',9,10],['field',12,10],['field',9,12],['pond',5,12],['tree',5,8],['tree',15,10],['tree',7,15],['flower',6,10],['flower',7,11],['flower',10,7],['lamp',7,13],['lamp',14,8]];
  for(let i=5;i<17;i++)L.push(['path',i,9]);for(let i=10;i<15;i++)L.push(['path',8,i]);for(let i=9;i<15;i++)L.push(['fence',i,14]);
  const items=L.map(([k,x,y])=>({k,x,y,r:0}));Object.assign(items[1],{c:'bean',t:now-CROPS.bean.min*MIN});Object.assign(items[2],{c:'wheat',t:now-14*MIN});return{coins:30,land:0,items,bag:{},day:'',done:[]}}

export function createPlan(store,clock=Date.now){
  let S,id=1,lo=0,hi=SIZE,ly=0,hy=SIZE;const at=(x,y)=>(y+NORTH)*WIDE+x+LEFT,map=new Int32Array(WIDE*(DEEP+NORTH)),now=()=>clock();
  const cells=(k,x,y,f)=>{for(let j=0;j<THINGS[k].n;j++)for(let i=0;i<THINGS[k].n;i++)f(at(x+i,y+j))};
  const edge=()=>{const n=LANDS[S.land][0];lo=(SIZE-n)/2;hi=lo+n;ly=Math.max(0,lo);hy=ly+(LANDS[S.land][2]||n)},inside=(x,y)=>x>=lo&&y>=ly&&x<hi&&y<hy;
  // 바닷가의 왼쪽 끝과 오른쪽 끝
  const shore=()=>[Math.min(0,lo),Math.max(SIZE,hi)];
  // 바다 쪽에 놓을 수 있는 칸인지. 항구를 연 뒤에만 된다. 물에 뜨는 것은 물에, 집과 밭이 아닌 다른 것은 모래사장에
  const coast=(k,x,y)=>{const t=THINGS[k],want=t.wet?'water':'sand';if(!S.sea.on||!t.cost||k=='field')return false;for(let j=0;j<t.n;j++)for(let i=0;i<t.n;i++)if(zone(x+i,y+j,...shore())!=want)return false;return true};
  function free(k,x,y,me=0){const n=THINGS[k].n;if(y<0||THINGS[k].wet||x<lo||y<ly||x+n>hi||y+n>hy){if(!coast(k,x,y))return false}let ok=true;cells(k,x,y,c=>{if(map[c]&&map[c]!=me)ok=false});return ok}
  const paint=()=>{map.fill(0);for(const o of S.items)cells(o.k,o.x,o.y,c=>{map[c]=o.id})};
  // 내놓은 캐릭터들 [스킨, x, y]. 아직 한 번도 정하지 않았으면 null이고, 그때는 최근에 한 게임의 친구들이 놀러 온다
  const readCast=l=>{if(!Array.isArray(l))return null;const had=new Set();return l.filter(c=>Array.isArray(c)&&typeof c[0]=='string'&&/^[a-z]{2,10}(_[a-z]{2,10})?$/.test(c[0])&&!had.has(c[0])&&had.add(c[0])&&Number.isInteger(c[1])&&Number.isInteger(c[2])&&c[1]>=-LEFT&&c[1]<WIDE-LEFT&&c[2]>=0&&c[2]<DEEP).slice(0,CAST).map(c=>c.slice(0,3))};
  // 저장된 것이 망가졌어도 읽을 수 있는 만큼 살린다. 모르는 물건, 겹친 물건, 이상한 숫자는 버린다
  function read(){let d=null;try{d=JSON.parse(store.get(KEY))}catch{}
    if(Array.isArray(d?.items))for(const o of d.items)if(o&&has(THINGS,o.k)&&THINGS[o.k].wet&&Number.isInteger(o.y))o.y-=SHIFT;
    const raw=d&&typeof d=='object'&&Array.isArray(d.items)?d:first(now()),bag={};lo=-LEFT;hi=WIDE-LEFT;ly=0;hy=DEEP;S={coins:int(raw.coins,0,1e9),land:int(raw.land,0,LANDS.length-1),items:[],bag,sea:readSea(raw.sea,now(),CROPS),town:readTown(raw.town,now()),q:readQuests(raw.q,now()),cast:readCast(raw.cast),day:String(raw.day||''),done:Array.isArray(raw.done)?raw.done.filter(x=>typeof x=='string').slice(0,99):[]};map.fill(0);let homes=0,fields=0;const built=new Set();
    for(const o of raw.items){if(!o||!has(THINGS,o.k)||!Number.isInteger(o.x)||!Number.isInteger(o.y)||S.items.length>=MAX||!free(o.k,o.x,o.y)||o.k=='house'&&homes++||THINGS[o.k].build&&(!S.town[o.k]||built.has(o.k))||o.k=='field'&&fields++>=FIELDS)continue;
      built.add(o.k);const q={id:id++,k:o.k,x:o.x,y:o.y,r:int(o.r,0,3)};/* s: 별사탕으로 산 우리 집의 겉모습 */if(o.k=='house'&&typeof o.s=='string'&&good('house_'+o.s))q.s=o.s;if(o.k=='field'&&has(CROPS,o.c)&&Number.isFinite(o.t)){q.c=o.c;q.t=Math.min(o.t,now())}S.items.push(q);cells(q.k,q.x,q.y,c=>{map[c]=q.id})}
    if(!homes){S.items=S.items.filter(o=>!(o.x<9&&o.x+THINGS[o.k].n>6&&o.y<8&&o.y+THINGS[o.k].n>5));S.items.unshift({id:id++,k:'house',x:6,y:5,r:0});paint()}
    // 땅 넓히기가 생기기 전의 한입타운은 이미 놓은 물건이 다 들어가는 땅을 가진 것으로 본다
    while(edge(),S.items.some(o=>{const n=THINGS[o.k].n,[a,b]=shore();return o.y<0?o.x<a||o.x+n>b:o.x<lo||o.y<ly||o.x+n>hi||o.y+n>hy}))S.land++;
    S.vil=readLevel(raw.vil,S.land);S.book=readBook(raw.book,CROPS);S.w=raw.sea?.w==1;S.t=raw.sea?.t==1;S.g=raw.g==1;S.gr=int(raw.gr,0,1e6);S.gem={};for(const g of GOODS){const n=int(raw.gem?.[g.id],0,g.most||1);if(n)S.gem[g.id]=n}
    for(const k in THINGS)if(THINGS[k].cost&&!THINGS[k].vip){const n=int(raw.bag?.[k],0,MAX);if(n)bag[k]=n}
    // 값을 올리기 전에 산 것이 물건마다 몇 개인지. 적힌 적이 없으면 지금 가진 것이 모두 그렇다
    S.old={};for(const k in WAS){const n=count(k),o=raw.old&&typeof raw.old=='object'?int(raw.old[k],0,n,Math.min(n,+raw.old[k]>n?n:0)):n;if(o)S.old[k]=o}}
  const count=k=>S.items.filter(o=>o.k==k).length+(S.bag[k]||0);
  // 하나를 팔면 받는 동전. 새 값에 산 것부터 판다
  const worth=k=>S.old[k]&&count(k)<=S.old[k]?WAS[k]:THINGS[k].cost||0,sold=k=>{const n=worth(k);if(S.old[k]&&count(k)<=S.old[k]&&!--S.old[k])delete S.old[k];spend(-n);return n};
  // 보안 규칙이 글의 앞머리({"v":2,"sea":)를 보고 예전 화면이 항구를 지우지 못하게 한다. 순서를 바꾸지 않는다
  // 긴 땅, 항구 물건처럼 예전 화면이 모르는 것을 한 번이라도 쓰면 sea 맨 앞에 w를 적는다. 그 뒤로 규칙은 w가 없는 글을 받지 않는다
  const fresh=()=>S.land>5||S.items.length>400||S.items.filter(o=>o.k=='field').length>12||S.items.some(o=>THINGS[o.k].vip||THINGS[o.k].c=='port'||o.y<-4&&!THINGS[o.k].wet)||Object.keys(S.bag).some(k=>THINGS[k].c=='port');
  // 건물을 한 번이라도 지으면 그 뒤에 t를 적는다. t가 있으면 w도 늘 있다
  const save=(auto=false)=>{S.t||=town.any;S.w||=S.t||fresh();store.set(KEY,JSON.stringify({v:2,sea:S.w?{w:1,...S.t?{t:1}:{},...S.sea}:S.sea,coins:S.coins,land:S.land,items:S.items.map(({id,...o})=>THINGS[o.k].wet?{...o,y:o.y+SHIFT}:o),bag:S.bag,old:S.old,...S.cast?{cast:S.cast}:{},day:S.day,done:S.done,q:S.q,...S.t?{town:S.town}:{},vil:S.vil,book:S.book,...S.g?{g:1}:{},...S.gr?{gr:S.gr}:{},...Object.keys(S.gem).length?{gem:S.gem}:{}}),auto)};
  read();
  const get=id=>S.items.find(o=>o.id==id),left=o=>o.c?Math.max(0,o.t+CROPS[o.c].min*MIN-now()):0;
  const done=(why='')=>{if(!why)save();return why};
  // 고치는 함수는 안 되는 까닭을 글로 돌려준다. 빈 글이면 된 것이다
  const poor=n=>S.coins<n,spend=n=>{S.coins-=n};
  // 경험치. 레벨이 오르면 동전을 주고, 화면이 알려 줄 수 있게 ups에 적어 둔다
  const ups=[],grew=n=>{for(const l of gain(S.vil,n)){S.coins+=prizeOf(l);ups.push(l)}},hall=k=>THINGS[k]?.lv||1;
  const quest=createQuests({get:()=>S.q,now,sea:()=>!!S.sea.on,earn:n=>{S.coins+=n},done,rolled:()=>save(true)});
  const sea=createSea({count:(...k)=>{quest.count(...k);for(const x of k)grew(x.startsWith('f-')?XP.fish:x=='trade'?XP.trade:x=='wave'?XP.water:0)},get:()=>S.sea,now,poor,spend,earn:n=>{S.coins+=n},done,crops:CROPS,catches:(k,n)=>{if(town.any)town.store('fish',n)}});
  const town=createTown({gain:k=>grew(XP[k]),level:()=>S.vil.l,get:()=>S.town,crops:()=>S.sea.crops,sea:()=>!!S.sea.on,items:()=>S.items,now,poor,spend,earn:n=>{S.coins+=n},done});
  // 꾸미기 전 모습. 저장하지 않고 닫으면 여기로 되돌린다. 그 사이에 자란 작물과 친구에게 받은 동전은 지킨다
  const DECO=['coins','land','items','bag','old','cast','q','town','vil'],copy=()=>structuredClone(Object.fromEntries(DECO.map(k=>[k,S[k]])));let base=null;
  const P={/* 별사탕으로 산 것인지 */owns:k=>createTrial(store).has(k),/* 놓을 수 있는 수. 다른 기기에서 샀더라도 이미 놓은 것은 가진 것이다 */stock:k=>Math.max(createTrial(store).room(k),S.gem[k]||0,S.items.filter(o=>o.k==k).length),
    // 산 기록은 휴대폰에만 남으므로 한입타운 저장에도 적어 둔다. 둘 가운데 많은 쪽으로 맞춘다. wipe: 미리보기를 처음부터 다시
    settle(wipe=false){const w=createTrial(store);if(wipe)S.gem={};let ch=wipe;for(const g of GOODS){const n=Math.min(g.most||1,g.max?P.stock(g.id):Math.max(w.room(g.id),S.gem[g.id]||0,g.kind=='house'&&P.look==g.look?1:0));if(!n)continue;w.hold(g.id,n);if(S.gem[g.id]!=n){S.gem[g.id]=n;ch=true}}if(ch)save()},sea,town,quest,ups,get level(){return{l:S.vil.l,x:S.vil.x,need:needOf(S.vil.l)}},get book(){return S.book},get room(){return fieldsAt(S.land)},
    // 지금까지 찾은 황금의 종류, 칭호, 받을 수 있는 선물
    get golds(){return GOLDS.filter(k=>k=='gold'?S.sea.dex.gold:S.book[k]?.[1])},get title(){return titleOf(P.golds.length)},
    get prizes(){const n=P.golds.length;return Object.keys(THINGS).filter(k=>THINGS[k].gift).map(k=>({k,need:THINGS[k].gift,ok:n>=THINGS[k].gift,got:count(k)>0}))},
    claim(k){const g=P.prizes.find(p=>p.k==k);if(!g?.ok)return tr`황금 ${THINGS[k]?.gift||0}종을 모으면 받을 수 있어요`;if(g.got)return tr('이미 받았어요');S.bag[k]=1;return done()},
    // 친구들이 준 물. 자라고 있는 작물이 한 번에 1/10씩, 하루에 세 번까지 빨리 자란다. {got: 새로 받은 친구 번호, n: 빨라진 밭의 수}
    watered(l){const c0=S.coins,got=sea.thanks(l);if(base)base.coins+=S.coins-c0;let n=0;if(got.length){for(const o of S.items)if(o.c&&left(o)>0){o.t-=Math.min(3,got.length)*CROPS[o.c].min*MIN/10;n++}done()}return{got,n}},get coins(){return S.coins},get items(){return S.items},get bag(){return S.bag},get cast(){return S.cast},
    // 캐릭터를 내놓거나 자리를 옮기고, 가방에 넣는다. all: 지금 나와 있는 모두를 처음으로 적는다
    set cast(l){S.cast=readCast(l);done()},stand(s,x,y){const c=S.cast?.find(c=>c[0]==s);if(c){c[1]=x;c[2]=y}else(S.cast??=[]).push([s,x,y]);return done()},hide(s){S.cast=(S.cast||[]).filter(c=>c[0]!=s);return done()},get,free,left,save,inside,
    // 땅: 가로 칸(land), 세로 칸(deep), 시작 칸(lo, ly), 화면에서 가운데(cz), 다음에 넓힐 땅 [가로, 값, 세로]
    get land(){return hi-lo},get lo(){return lo},get ly(){return ly},get deep(){return hy-ly},get cz(){return(ly+hy-SIZE)/2},get shore(){return shore()},get next(){const l=LANDS[S.land+1];return l?[l[0],l[1],l[2]||l[0]]:null},
    widen(){const l=LANDS[S.land+1];if(!l)return tr('땅을 끝까지 넓혔어요');if(poor(l[1]))return tr`동전이 ${l[1].toLocaleString()}개 필요해요. 작물을 거두거나 게임을 하면 모여요`;spend(l[1]);S.land++;edge();return done()},
    // 0 빈 밭, 1 새싹, 2 자라는 중, 3 다 자람
    stage(o){if(!o.c)return 0;const l=left(o);return l<=0?3:l>CROPS[o.c].min*MIN*.6?1:2},
    at:(x,y)=>x<-LEFT||y<-NORTH||x>=WIDE-LEFT||y>=DEEP?undefined:get(map[at(x,y)]),
    plant(id,c){const o=get(id);if(o?.k!='field'||!has(CROPS,c))return tr('밭이 아니에요');if(o.c)return tr('이미 자라고 있어요');if(CROPS[c].lv>S.vil.l)return tr`마을 레벨 ${CROPS[c].lv}부터 심을 수 있어요`;if(poor(CROPS[c].cost))return tr('동전이 모자라요');spend(CROPS[c].cost);o.c=c;o.t=now();quest.count('plant');return done()},
    // 거둔 동전을 돌려준다. 아직이면 0. 황금 작물이면 P.gold가 참이 되고 값을 다섯 배로 받는다
    gold:false,
    harvest(id){const o=get(id);if(!o?.c||left(o)>0)return 0;const c=CROPS[o.c],b=S.book[o.c]??=[0,0];P.gold=isGold(o.t,o.x,o.y,c.gold);const n=c.pay*(P.gold?GOLDPAY:1);S.coins+=n;b[0]++;if(P.gold)b[1]++;grew(c.xp);if(S.sea.on||town.any)sea.store(o.c);quest.count('reap');delete o.c;delete o.t;done();return n},
    // 가방에 있으면 꺼내고, 없으면 산다
    // can은 자리와 상관없이 놓을 수 있는지만 본다
    can(k){const t=THINGS[k];if(t?.build)return S.items.length>=MAX?tr`한입타운에는 ${MAX}개까지 놓을 수 있어요`:town.can(k);if(!t?.cost)return tr('놓을 수 없어요');if(t.gift&&!S.bag[k]){const g=P.prizes.find(p=>p.k==k);return g.got?tr('이미 한입타운에 놓여 있어요'):g.ok?tr('마을 수첩의 황금 전시관에서 먼저 받아 주세요'):tr`황금 ${t.gift}종을 모으면 받을 수 있어요`}if(t.vip&&!P.stock(k))return tr('별사탕 상점에서 먼저 사야 놓을 수 있어요');if(t.vip){const n=P.stock(k);if(S.items.filter(o=>o.k==k).length>=n)return tr`${josa(t.name,tr('은'),tr('는'))} ${n}개까지 놓을 수 있어요`+(n<t.most?tr('. 한 번 더 사면 더 놓을 수 있어요'):'')}if(t.wet&&!sea.on)return tr('항구를 열면 바다에 놓을 수 있어요');if(S.items.length>=MAX)return tr`한입타운에는 ${MAX}개까지 놓을 수 있어요`;if(k=='field'){const n=S.items.filter(o=>o.k==k).length,lim=S.bag.field?FIELDS:fieldsAt(S.land);if(n>=lim)return lim<FIELDS?tr`지금 땅에서는 밭을 ${lim}개까지 만들 수 있어요. 땅을 넓히면 더 만들 수 있어요`:tr`밭은 ${FIELDS}개까지 만들 수 있어요`}if(!S.bag[k]&&hall(k)>S.vil.l)return tr`마을 레벨 ${hall(k)}부터 살 수 있어요`;
      if(!S.bag[k]&&poor(t.cost))return tr`동전이 ${t.cost.toLocaleString()}개 필요해요. 작물을 거두거나 게임을 하면 모여요`;return''},
    add(k,x,y,r=0){const why=P.can(k),t=THINGS[k];if(why)return why;if(!free(k,x,y))return tr('그 자리에는 이미 다른 것이 있어요');
      if(t.build)town.raise(k);else if(S.bag[k]){if(!--S.bag[k])delete S.bag[k]}else if(!t.vip){spend(t.cost);quest.count('deco')}const o={id:id++,k,x,y,r};S.items.push(o);paint();return done()},
    move(id,x,y){const o=get(id);if(!o||!free(o.k,x,y,id))return tr('그 자리에는 이미 다른 것이 있어요');o.x=x;o.y=y;paint();return done()},
    turn(id){const o=get(id);if(o)o.r=(o.r+1)%4;return done()},
    keep(id){const o=get(id);if(!o||!THINGS[o.k].cost)return tr`${josa(THINGS[o?.k]?.name||tr('집'),tr('은'),tr('는'))} 가방에 넣을 수 없어요. 옮기기만 돼요`;if(o.c)return tr('작물이 있어요. 거둔 다음에 넣어 주세요');S.items=S.items.filter(q=>q!=o);if(!THINGS[o.k].vip)S.bag[o.k]=(S.bag[o.k]||0)+1;paint();return done()},
    // 우리 집의 겉모습. 빈 글이면 처음 모습
    get look(){return S.items.find(o=>o.k=='house').s||''},style(k){const o=S.items.find(o=>o.k=='house');if(k&&!good('house_'+k))return tr('없는 모습이에요');if(k)o.s=k;else delete o.s;return done()},
    begin(){base=copy()},commit(){base=null},get touched(){return!!base&&JSON.stringify(copy())!=JSON.stringify(base)},
    undo(){if(!base)return;for(const o of base.items){const q=get(o.id);if(q?.c){o.c=q.c;o.t=q.t}}Object.assign(S,base);base=null;edge();paint();return done()},
    worth,
    // 팔면 산 값을 그대로 돌려받는다. 놓인 것은 sell, 가방에 있는 것은 vend
    sell(id){const o=get(id);if(THINGS[o?.k]?.vip)return tr('별사탕으로 산 것은 동전으로 팔 수 없어요');if(THINGS[o?.k]?.gift)return tr('선물로 받은 것은 팔 수 없어요');if(!o||!THINGS[o.k].cost)return tr`${josa(THINGS[o?.k]?.name||tr('집'),tr('은'),tr('는'))} 팔 수 없어요`;if(o.c)return tr('작물이 있어요. 거둔 다음에 팔아 주세요');sold(o.k);S.items=S.items.filter(q=>q!=o);paint();return done()},
    vend(k){if(THINGS[k]?.gift)return tr('선물로 받은 것은 팔 수 없어요');if(!S.bag[k])return tr('가방에 없어요');sold(k);if(!--S.bag[k])delete S.bag[k];return done()},
    // 누른 칸(cx,cy)을 덮으면서 놓을 수 있는 자리 가운데, 누른 곳(fx,fy)이 물건 가운데에 가장 가까운 자리
    seat(id,cx,cy,fx=cx+.5,fy=cy+.5){const o=get(id);if(!o)return null;const n=THINGS[o.k].n;let b=null;for(let y=cy-n+1;y<=cy;y++)for(let x=cx-n+1;x<=cx;x++)if(free(o.k,x,y,id)){const d=Math.hypot(x+n/2-fx,y+n/2-fy);if(!b||d<b[0])b=[d,x,y]}return b&&[b[1],b[2]]},
    // 한입타운 밖(스킨)에서 동전을 쓰고 받는다
    pay(n){if(poor(n))return tr('동전이 모자라요. 작물을 거두거나 게임을 하면 모여요.');spend(n);return done()},earn(n){S.coins+=n;done()},
    // 시험 계정의 동전을 n개로 맞춘다. 한 번만 하고, 했다고 g를 적는다
    // 별사탕 물건을 모두 비운다(testers.js의 ROUND). 이미 이번 회차에 비웠으면 아무것도 하지 않는다
    clear(round){if(S.gr>=round)return false;S.items=S.items.filter(o=>!THINGS[o.k].vip);delete S.items.find(o=>o.k=='house').s;for(const k in S.gem)if(good(k)?.kind!='kart')delete S.gem[k];S.gr=round;paint();done();return true},
    fund(n){if(S.g)return false;S.coins=n;S.g=true;done();return true},
    // 게임마다 하루 첫 판을 끝내면 동전을 준다. 받은 만큼 돌려준다
    gift(game){const d=new Date(now()+SEOUL),day=[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()].join('-');if(S.day!=day){S.day=day;S.done=[]}if(S.done.includes(game))return 0;S.done.push(game);S.coins+=GIFT;done();return GIFT},
    // 퀘스트에 세고 저장한다. 새로 끝난 퀘스트를 돌려준다
    did(...k){const l=quest.count(...k);done();return l}};
  return P}

// 홈 화면에 보여줄 한 줄 소식
// 자라고 있는 밭마다 남은 시간(ms). 휴대폰 알림(js/notify.js)이 쓴다
export function growing(store,clock=Date.now){if(!saved(store))return[];const p=createPlan(store,clock);return p.items.filter(o=>o.k=='field'&&o.c).map(p.left).filter(t=>t>0)}
export function news(store,clock=Date.now){if(!saved(store))return{text:tr('나만의 한입타운이 생겼어요!'),go:tr('구경하기'),ripe:0};
  const p=createPlan(store,clock),f=p.items.filter(o=>o.k=='field'),ripe=f.filter(o=>p.stage(o)==3),back=p.sea.on?p.sea.boats.filter(b=>b.st=='back').length:0,work=p.town.ready,grow=f.filter(o=>o.c&&p.left(o)>0).sort((a,b)=>p.left(a)-p.left(b))[0];
  if(ripe.length)return{text:tr`한입타운에서 ${josa(CROPS[ripe[0].c].name,tr('이'),tr('가'))} 다 자랐어요!`,go:tr('거두기'),ripe:ripe.length+back+work};
  if(back)return{text:tr('고깃배가 돌아왔어요!'),go:tr('물고기 받기'),ripe:back+work};
  if(work)return{text:p.town.lv('diner')&&p.town.state('diner').go?tr('한입식당에서 손님이 기다려요!'):p.town.state('mill').go?tr('음식공장에서 음식이 다 됐어요!'):tr('목장에서 받을 것이 있어요!'),go:tr('한입타운 가기'),ripe:work};
  if(f.some(o=>!o.c))return{text:tr('비어 있는 밭이 있어요'),go:tr('심으러 가기'),ripe:0};
  const wait=()=>grow.t+CROPS[grow.c].min*MIN-clock();
  // left: 남은 시간(ms), say: 그 시간을 넣은 글. 홈은 1초마다 이 둘만 다시 부른다
  const say=ms=>tr`${span(ms)} 뒤에 ${josa(CROPS[grow.c].name,tr('이'),tr('가'))} 다 자라요`;return grow?{text:say(wait()),left:wait,say,go:tr('한입타운 가기'),ripe:0}:{text:tr('오늘은 한입타운을 꾸며 볼까요?'),go:tr('꾸미러 가기'),ripe:0}}
