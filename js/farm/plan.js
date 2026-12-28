// 농장의 규칙과 저장. 화면과 상관없이 돌아가서 tests/farm.mjs가 그대로 시험한다.
// 숫자(값, 시간)는 모두 여기 있다. save는 기기에 적고, 로그인했으면 account.js가 그 글을 그대로 서버에 올린다. 시계(clock)도 서버 것을 받는다.
import {createSea,readSea,zone,NORTH} from './sea.js';
// SIZE: 정사각형으로 커지는 땅의 끝. 그 뒤로는 바닷가를 따라 WIDE×DEEP칸까지 길어진다. LEFT: 칸 번호가 왼쪽으로 -LEFT까지 간다
export const SIZE=22,WIDE=44,DEEP=28,LEFT=(WIDE-SIZE)/2,MAX=600,FIELDS=20,GIFT=20;
// cost: 씨앗 값, pay: 거두면 받는 동전, min: 자라는 시간(분)
export const CROPS={bean:{name:'콩',cost:0,pay:6,min:3},wheat:{name:'밀',cost:5,pay:20,min:30},carrot:{name:'당근',cost:15,pay:60,min:240}};
// 꾸미기 탭의 종류. 새 물건은 THINGS에 한 줄, models.js에 모양 하나를 더하면 된다
export const CATS=[['tree','나무'],['flower','꽃'],['fence','울타리'],['path','길'],['deco','장식'],['big','큰 물건'],['sea','바다'],['port','항구']];
// c: 종류, n: 차지하는 칸(가로세로), cost: 가게 값(없으면 살 수도 가방에 넣을 수도 없다), walk: 캐릭터가 지나갈 수 있다, wet: 물 위에만 놓는다
const t=(c,name,cost,n=1,more)=>({c,name,cost,n,...more}),W={walk:true};
export const THINGS={house:{name:'우리 집',n:3},
  tree:t('tree','사과나무',20),pine:t('tree','소나무',15),orange:t('tree','귤나무',25),cherry:t('tree','벚나무',35),maple:t('tree','단풍나무',30),palm:t('tree','야자나무',40),bush:t('tree','덤불',6),
  flower:t('flower','꽃밭',8),tulip:t('flower','튤립',10),sunflower:t('flower','해바라기',12),lavender:t('flower','라벤더',10),rose:t('flower','장미',15),
  fence:t('fence','하얀 울타리',5),wood:t('fence','나무 울타리',4),hedge:t('fence','풀 울타리',7),stone:t('fence','돌담',8),gate:t('fence','꽃문',30,1,W),
  path:t('path','돌길',2,1,W),sand:t('path','모랫길',2,1,W),plank:t('path','나무길',3,1,W),brick:t('path','벽돌길',4,1,W),
  lamp:t('deco','등불',25),post:t('deco','정원등',20),bench:t('deco','벤치',25),scare:t('deco','허수아비',35),mail:t('deco','우체통',20),barrel:t('deco','나무통',10),hay:t('deco','건초',8),sign:t('deco','표지판',10),
  field:t('big','밭',50,2),pond:t('big','연못',80,2),picnic:t('big','돗자리',45,2),well:t('big','우물',100,2),tent:t('big','텐트',120,2),windmill:t('big','풍차',150,2),fountain:t('big','분수',200,2),barn:t('big','창고',220,2),
  parasol:t('sea','파라솔',40),lounger:t('sea','비치 의자',30),castle:t('sea','모래성',35),shell:t('sea','조개',10),starfish:t('sea','불가사리',10),beacon:t('sea','꼬마 등대',120),
  tube:t('sea','튜브',20,1,{wet:true}),buoy:t('sea','부표',15,1,{wet:true}),duckboat:t('sea','오리 배',80,2,{wet:true}),sail:t('sea','돛단배',100,2,{wet:true}),
  deck:t('port','물 위 데크',12,1,{wet:true}),float:t('port','물 위 등불',30,1,{wet:true}),gull:t('port','갈매기 말뚝',25,1,{wet:true}),yacht:t('port','요트',250,2,{wet:true}),whale:t('port','고래 분수',300,2,{wet:true}),seahut:t('port','물 위 오두막',400,2,{wet:true}),
  crates:t('port','생선 상자',20),anchor:t('port','닻',35),flags:t('port','깃발 줄',40,2),netrack:t('port','그물 걸이',45,2),hammock:t('port','해먹',60,2),stall:t('port','어묵 포장마차',180,2)};
// 땅은 가운데에서 사방으로 한 칸씩 넓어지다가, 22칸부터는 바다 쪽은 그대로 두고 왼쪽, 오른쪽, 아래로 길어진다. [가로 칸, 값, 세로 칸(없으면 가로와 같다)]
export const LANDS=[[12,0],[14,150],[16,400],[18,900],[20,1800],[22,3000],[28,4500,24],[36,7000,26],[44,10000,28]];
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
  const items=L.map(([k,x,y])=>({k,x,y,r:0}));Object.assign(items[1],{c:'bean',t:now-3*MIN});Object.assign(items[2],{c:'wheat',t:now-14*MIN});return{coins:30,land:0,items,bag:{},day:'',done:[]}}

// endless: 시험하는 계정. 사도 동전이 줄지 않는다
export function createPlan(store,clock=Date.now,endless=false){
  let S,id=1,lo=0,hi=SIZE,ly=0,hy=SIZE;const at=(x,y)=>(y+NORTH)*WIDE+x+LEFT,map=new Int32Array(WIDE*(DEEP+NORTH)),now=()=>clock();
  const cells=(k,x,y,f)=>{for(let j=0;j<THINGS[k].n;j++)for(let i=0;i<THINGS[k].n;i++)f(at(x+i,y+j))};
  const edge=()=>{const n=LANDS[S.land][0];lo=(SIZE-n)/2;hi=lo+n;ly=Math.max(0,lo);hy=ly+(LANDS[S.land][2]||n)},inside=(x,y)=>x>=lo&&y>=ly&&x<hi&&y<hy;
  // 바닷가의 왼쪽 끝과 오른쪽 끝
  const shore=()=>[Math.min(0,lo),Math.max(SIZE,hi)];
  // 바다 쪽에 놓을 수 있는 칸인지. 항구를 연 뒤에만 된다. 물에 뜨는 것은 물에, 집과 밭이 아닌 다른 것은 모래사장에
  const coast=(k,x,y)=>{const t=THINGS[k],want=t.wet?'water':'sand';if(!S.sea.on||!t.cost||k=='field')return false;for(let j=0;j<t.n;j++)for(let i=0;i<t.n;i++)if(zone(x+i,y+j,...shore())!=want)return false;return true};
  function free(k,x,y,me=0){const n=THINGS[k].n;if(y<0||THINGS[k].wet||x<lo||y<ly||x+n>hi||y+n>hy){if(!coast(k,x,y))return false}let ok=true;cells(k,x,y,c=>{if(map[c]&&map[c]!=me)ok=false});return ok}
  const paint=()=>{map.fill(0);for(const o of S.items)cells(o.k,o.x,o.y,c=>{map[c]=o.id})};
  // 저장된 것이 망가졌어도 읽을 수 있는 만큼 살린다. 모르는 물건, 겹친 물건, 이상한 숫자는 버린다
  function read(){let d=null;try{d=JSON.parse(store.get(KEY))}catch{}
    const raw=d&&typeof d=='object'&&Array.isArray(d.items)?d:first(now()),bag={};lo=-LEFT;hi=WIDE-LEFT;ly=0;hy=DEEP;S={coins:int(raw.coins,0,1e9),land:int(raw.land,0,LANDS.length-1),items:[],bag,sea:readSea(raw.sea,now(),CROPS),day:String(raw.day||''),done:Array.isArray(raw.done)?raw.done.filter(x=>typeof x=='string').slice(0,99):[]};map.fill(0);let homes=0,fields=0;
    for(const o of raw.items){if(!o||!has(THINGS,o.k)||!Number.isInteger(o.x)||!Number.isInteger(o.y)||S.items.length>=MAX||!free(o.k,o.x,o.y)||o.k=='house'&&homes++||o.k=='field'&&fields++>=FIELDS)continue;
      const q={id:id++,k:o.k,x:o.x,y:o.y,r:int(o.r,0,3)};if(o.k=='field'&&has(CROPS,o.c)&&Number.isFinite(o.t)){q.c=o.c;q.t=Math.min(o.t,now())}S.items.push(q);cells(q.k,q.x,q.y,c=>{map[c]=q.id})}
    if(!homes){S.items=S.items.filter(o=>!(o.x<9&&o.x+THINGS[o.k].n>6&&o.y<8&&o.y+THINGS[o.k].n>5));S.items.unshift({id:id++,k:'house',x:6,y:5,r:0});paint()}
    // 땅 넓히기가 생기기 전의 농장은 이미 놓은 물건이 다 들어가는 땅을 가진 것으로 본다
    while(edge(),S.items.some(o=>{const n=THINGS[o.k].n,[a,b]=shore();return o.y<0?o.x<a||o.x+n>b:o.x<lo||o.y<ly||o.x+n>hi||o.y+n>hy}))S.land++;
    S.w=raw.sea?.w==1
    for(const k in THINGS)if(THINGS[k].cost){const n=int(raw.bag?.[k],0,MAX);if(n)bag[k]=n}}
  // 보안 규칙이 글의 앞머리({"v":2,"sea":)를 보고 예전 화면이 항구를 지우지 못하게 한다. 순서를 바꾸지 않는다
  // 긴 땅, 항구 물건처럼 예전 화면이 모르는 것을 한 번이라도 쓰면 sea 맨 앞에 w를 적는다. 그 뒤로 규칙은 w가 없는 글을 받지 않는다
  const fresh=()=>S.land>5||S.items.length>400||S.items.filter(o=>o.k=='field').length>12||S.items.some(o=>THINGS[o.k].c=='port')||Object.keys(S.bag).some(k=>THINGS[k].c=='port');
  const save=()=>store.set(KEY,JSON.stringify({v:2,sea:(S.w||=fresh())?{w:1,...S.sea}:S.sea,coins:S.coins,land:S.land,items:S.items.map(({id,...o})=>o),bag:S.bag,day:S.day,done:S.done}));
  read();
  const get=id=>S.items.find(o=>o.id==id),left=o=>o.c?Math.max(0,o.t+CROPS[o.c].min*MIN-now()):0;
  const done=(why='')=>{if(!why)save();return why};
  // 고치는 함수는 안 되는 까닭을 글로 돌려준다. 빈 글이면 된 것이다
  const poor=n=>!endless&&S.coins<n,spend=n=>{if(!endless)S.coins-=n};
  const sea=createSea({get:()=>S.sea,now,poor,spend,earn:n=>{S.coins+=n},done,crops:CROPS});
  const P={sea,get coins(){return endless?Infinity:S.coins},get items(){return S.items},get bag(){return S.bag},get,free,left,save,inside,
    // 땅: 가로 칸(land), 세로 칸(deep), 시작 칸(lo, ly), 화면에서 가운데(cz), 다음에 넓힐 땅 [가로, 값, 세로]
    get land(){return hi-lo},get lo(){return lo},get ly(){return ly},get deep(){return hy-ly},get cz(){return(ly+hy-SIZE)/2},get shore(){return shore()},get next(){const l=LANDS[S.land+1];return l?[l[0],l[1],l[2]||l[0]]:null},
    widen(){const l=LANDS[S.land+1];if(!l)return'땅을 끝까지 넓혔어요';if(poor(l[1]))return`동전이 ${l[1].toLocaleString()}개 필요해요. 작물을 거두거나 게임을 하면 모여요`;spend(l[1]);S.land++;edge();return done()},
    // 0 빈 밭, 1 새싹, 2 자라는 중, 3 다 자람
    stage(o){if(!o.c)return 0;const l=left(o);return l<=0?3:l>CROPS[o.c].min*MIN*.6?1:2},
    at:(x,y)=>x<-LEFT||y<-NORTH||x>=WIDE-LEFT||y>=DEEP?undefined:get(map[at(x,y)]),
    plant(id,c){const o=get(id);if(o?.k!='field'||!has(CROPS,c))return'밭이 아니에요';if(o.c)return'이미 자라고 있어요';if(poor(CROPS[c].cost))return'동전이 모자라요';spend(CROPS[c].cost);o.c=c;o.t=now();return done()},
    // 거둔 동전을 돌려준다. 아직이면 0
    harvest(id){const o=get(id);if(!o?.c||left(o)>0)return 0;const n=CROPS[o.c].pay;S.coins+=n;sea.store(o.c);delete o.c;delete o.t;done();return n},
    // 가방에 있으면 꺼내고, 없으면 산다
    // can은 자리와 상관없이 놓을 수 있는지만 본다
    can(k){const t=THINGS[k];if(!t?.cost)return'놓을 수 없어요';if(t.wet&&!sea.on)return'항구를 열면 바다에 놓을 수 있어요';if(S.items.length>=MAX)return`농장에는 ${MAX}개까지 놓을 수 있어요`;if(k=='field'&&!S.bag.field&&S.items.filter(o=>o.k==k).length>=FIELDS)return`밭은 ${FIELDS}개까지 만들 수 있어요`;
      if(!S.bag[k]&&poor(t.cost))return`동전이 ${t.cost}개 필요해요. 작물을 거두거나 게임을 하면 모여요`;return''},
    add(k,x,y,r=0){const why=P.can(k),t=THINGS[k];if(why)return why;if(!free(k,x,y))return'그 자리에는 이미 다른 것이 있어요';
      if(S.bag[k]){if(!--S.bag[k])delete S.bag[k]}else spend(t.cost);const o={id:id++,k,x,y,r};S.items.push(o);paint();return done()},
    move(id,x,y){const o=get(id);if(!o||!free(o.k,x,y,id))return'그 자리에는 이미 다른 것이 있어요';o.x=x;o.y=y;paint();return done()},
    turn(id){const o=get(id);if(o)o.r=(o.r+1)%4;return done()},
    keep(id){const o=get(id);if(!o||!THINGS[o.k].cost)return'집은 가방에 넣을 수 없어요. 옮기기만 돼요';if(o.c)return'작물이 있어요. 거둔 다음에 넣어 주세요';S.items=S.items.filter(q=>q!=o);S.bag[o.k]=(S.bag[o.k]||0)+1;paint();return done()},
    // 팔면 가게 값을 그대로 돌려받는다. 놓인 것은 sell, 가방에 있는 것은 vend
    sell(id){const o=get(id);if(!o||!THINGS[o.k].cost)return'집은 팔 수 없어요';if(o.c)return'작물이 있어요. 거둔 다음에 팔아 주세요';S.items=S.items.filter(q=>q!=o);spend(-THINGS[o.k].cost);paint();return done()},
    vend(k){if(!S.bag[k])return'가방에 없어요';if(!--S.bag[k])delete S.bag[k];spend(-THINGS[k].cost);return done()},
    // 누른 칸(cx,cy)을 덮으면서 놓을 수 있는 자리 가운데, 누른 곳(fx,fy)이 물건 가운데에 가장 가까운 자리
    seat(id,cx,cy,fx=cx+.5,fy=cy+.5){const o=get(id);if(!o)return null;const n=THINGS[o.k].n;let b=null;for(let y=cy-n+1;y<=cy;y++)for(let x=cx-n+1;x<=cx;x++)if(free(o.k,x,y,id)){const d=Math.hypot(x+n/2-fx,y+n/2-fy);if(!b||d<b[0])b=[d,x,y]}return b&&[b[1],b[2]]},
    // 농장 밖(스킨)에서 동전을 쓰고 받는다
    pay(n){if(poor(n))return'동전이 모자라요. 작물을 거두거나 게임을 하면 모여요.';spend(n);return done()},earn(n){S.coins+=n;done()},
    // 게임마다 하루 첫 판을 끝내면 동전을 준다. 받은 만큼 돌려준다
    gift(game){const d=new Date(now()+SEOUL),day=[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()].join('-');if(S.day!=day){S.day=day;S.done=[]}if(S.done.includes(game))return 0;S.done.push(game);S.coins+=GIFT;done();return GIFT}};
  return P}

// 홈 화면에 보여줄 한 줄 소식
export function news(store,clock=Date.now){if(!saved(store))return{text:'나만의 농장이 생겼어요!',go:'구경하기',ripe:0};
  const p=createPlan(store,clock),f=p.items.filter(o=>o.k=='field'),ripe=f.filter(o=>p.stage(o)==3),back=p.sea.on?p.sea.boats.filter(b=>b.st=='back').length:0,grow=f.filter(o=>o.c&&p.left(o)>0).sort((a,b)=>p.left(a)-p.left(b))[0];
  if(ripe.length)return{text:`농장에서 ${josa(CROPS[ripe[0].c].name,'이','가')} 다 자랐어요!`,go:'거두기',ripe:ripe.length+back};
  if(back)return{text:'고깃배가 돌아왔어요!',go:'물고기 받기',ripe:back};
  if(f.some(o=>!o.c))return{text:'비어 있는 밭이 있어요',go:'심으러 가기',ripe:0};
  const wait=()=>grow.t+CROPS[grow.c].min*MIN-clock();
  // left: 남은 시간(ms), say: 그 시간을 넣은 글. 홈은 1초마다 이 둘만 다시 부른다
  const say=ms=>`${span(ms)} 뒤에 ${josa(CROPS[grow.c].name,'이','가')} 다 자라요`;return grow?{text:say(wait()),left:wait,say,go:'농장 가기',ripe:0}:{text:'오늘은 농장을 꾸며 볼까요?',go:'꾸미러 가기',ripe:0}}
