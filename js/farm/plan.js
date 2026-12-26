// 농장의 규칙과 저장. 화면과 상관없이 돌아가서 tests/farm.mjs가 그대로 시험한다.
// 숫자(값, 시간)는 모두 여기 있다. save는 기기에 적고, 로그인했으면 account.js가 그 글을 그대로 서버에 올린다. 시계(clock)도 서버 것을 받는다.
export const SIZE=22,MAX=200,FIELDS=12,GIFT=20;
// cost: 씨앗 값, pay: 거두면 받는 동전, min: 자라는 시간(분)
export const CROPS={bean:{name:'콩',cost:0,pay:6,min:3},wheat:{name:'밀',cost:5,pay:20,min:30},carrot:{name:'당근',cost:15,pay:60,min:240}};
// n: 차지하는 칸(가로세로), cost: 가게 값. 값이 없으면 살 수도 가방에 넣을 수도 없다
export const THINGS={house:{name:'우리 집',n:3},field:{name:'밭',n:2,cost:50},tree:{name:'사과나무',n:1,cost:20},flower:{name:'꽃밭',n:1,cost:8},fence:{name:'울타리',n:1,cost:5},path:{name:'돌길',n:1,cost:2},lamp:{name:'등불',n:1,cost:25},pond:{name:'연못',n:2,cost:80},windmill:{name:'풍차',n:2,cost:150}};
const KEY='farm',MIN=60e3,int=(v,a,b,d=a)=>Number.isInteger(v)&&v>=a&&v<=b?v:d,has=(o,k)=>Object.hasOwn(o,k);
export const saved=store=>!!store.get(KEY);
export const span=ms=>{const m=Math.max(1,Math.ceil(ms/MIN)),h=Math.floor(m/60);return h?`${h}시간${m%60?` ${m%60}분`:''}`:`${m}분`};
// 받침에 맞춰 조사를 고른다. josa('콩','이','가') → 콩이
export const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-0xac00;return w+(c>=0&&c<11172&&c%28?a:b)};

function first(now){const L=[['house',6,5],['field',9,10],['field',12,10],['field',9,12],['pond',5,12],['tree',5,8],['tree',15,10],['tree',7,15],['flower',6,10],['flower',7,11],['flower',10,7],['lamp',7,13],['lamp',14,8]];
  for(let i=5;i<17;i++)L.push(['path',i,9]);for(let i=10;i<15;i++)L.push(['path',8,i]);for(let i=9;i<15;i++)L.push(['fence',i,14]);
  const items=L.map(([k,x,y])=>({k,x,y,r:0}));Object.assign(items[1],{c:'bean',t:now-3*MIN});Object.assign(items[2],{c:'wheat',t:now-14*MIN});return{coins:30,items,bag:{},day:'',done:[]}}

export function createPlan(store,clock=Date.now){
  let S,id=1;const map=new Int32Array(SIZE*SIZE),now=()=>clock();
  const cells=(k,x,y,f)=>{for(let j=0;j<THINGS[k].n;j++)for(let i=0;i<THINGS[k].n;i++)f((y+j)*SIZE+x+i)};
  function free(k,x,y,me=0){const n=THINGS[k].n;if(x<0||y<0||x+n>SIZE||y+n>SIZE)return false;let ok=true;cells(k,x,y,c=>{if(map[c]&&map[c]!=me)ok=false});return ok}
  const paint=()=>{map.fill(0);for(const o of S.items)cells(o.k,o.x,o.y,c=>{map[c]=o.id})};
  // 저장된 것이 망가졌어도 읽을 수 있는 만큼 살린다. 모르는 물건, 겹친 물건, 이상한 숫자는 버린다
  function read(){let d=null;try{d=JSON.parse(store.get(KEY))}catch{}
    const raw=d&&typeof d=='object'&&Array.isArray(d.items)?d:first(now()),bag={};S={coins:int(raw.coins,0,1e9),items:[],bag,day:String(raw.day||''),done:Array.isArray(raw.done)?raw.done.filter(x=>typeof x=='string').slice(0,99):[]};map.fill(0);let homes=0,fields=0;
    for(const o of raw.items){if(!o||!has(THINGS,o.k)||!Number.isInteger(o.x)||!Number.isInteger(o.y)||S.items.length>=MAX||!free(o.k,o.x,o.y)||o.k=='house'&&homes++||o.k=='field'&&fields++>=FIELDS)continue;
      const q={id:id++,k:o.k,x:o.x,y:o.y,r:int(o.r,0,3)};if(o.k=='field'&&has(CROPS,o.c)&&Number.isFinite(o.t)){q.c=o.c;q.t=Math.min(o.t,now())}S.items.push(q);cells(q.k,q.x,q.y,c=>{map[c]=q.id})}
    if(!homes){S.items=S.items.filter(o=>!(o.x<9&&o.x+THINGS[o.k].n>6&&o.y<8&&o.y+THINGS[o.k].n>5));S.items.unshift({id:id++,k:'house',x:6,y:5,r:0});paint()}
    for(const k in THINGS)if(THINGS[k].cost){const n=int(raw.bag?.[k],0,MAX);if(n)bag[k]=n}}
  const save=()=>store.set(KEY,JSON.stringify({v:1,coins:S.coins,items:S.items.map(({id,...o})=>o),bag:S.bag,day:S.day,done:S.done}));
  read();
  const get=id=>S.items.find(o=>o.id==id),left=o=>o.c?Math.max(0,o.t+CROPS[o.c].min*MIN-now()):0;
  const done=(why='')=>{if(!why)save();return why};
  // 고치는 함수는 안 되는 까닭을 글로 돌려준다. 빈 글이면 된 것이다
  const P={get coins(){return S.coins},get items(){return S.items},get bag(){return S.bag},get,free,left,save,
    // 0 빈 밭, 1 새싹, 2 자라는 중, 3 다 자람
    stage(o){if(!o.c)return 0;const l=left(o);return l<=0?3:l>CROPS[o.c].min*MIN*.6?1:2},
    at:(x,y)=>x<0||y<0||x>=SIZE||y>=SIZE?undefined:get(map[y*SIZE+x]),
    plant(id,c){const o=get(id);if(o?.k!='field'||!has(CROPS,c))return'밭이 아니에요';if(o.c)return'이미 자라고 있어요';if(S.coins<CROPS[c].cost)return'동전이 모자라요';S.coins-=CROPS[c].cost;o.c=c;o.t=now();return done()},
    // 거둔 동전을 돌려준다. 아직이면 0
    harvest(id){const o=get(id);if(!o?.c||left(o)>0)return 0;const n=CROPS[o.c].pay;S.coins+=n;delete o.c;delete o.t;done();return n},
    // 가방에 있으면 꺼내고, 없으면 산다
    add(k,x,y){const t=THINGS[k];if(!t?.cost)return'놓을 수 없어요';if(S.items.length>=MAX)return`농장에는 ${MAX}개까지 놓을 수 있어요`;if(k=='field'&&!S.bag.field&&S.items.filter(o=>o.k==k).length>=FIELDS)return`밭은 ${FIELDS}개까지 만들 수 있어요`;
      if(!S.bag[k]&&S.coins<t.cost)return`동전이 ${t.cost}개 필요해요. 작물을 거두거나 게임을 하면 모여요`;if(!free(k,x,y))return'그 자리에는 이미 다른 것이 있어요';
      if(S.bag[k]){if(!--S.bag[k])delete S.bag[k]}else S.coins-=t.cost;const o={id:id++,k,x,y,r:0};S.items.push(o);paint();return done()},
    move(id,x,y){const o=get(id);if(!o||!free(o.k,x,y,id))return'그 자리에는 이미 다른 것이 있어요';o.x=x;o.y=y;paint();return done()},
    turn(id){const o=get(id);if(o)o.r=(o.r+1)%4;return done()},
    keep(id){const o=get(id);if(!o||!THINGS[o.k].cost)return'집은 가방에 넣을 수 없어요. 옮기기만 돼요';if(o.c)return'작물이 있어요. 거둔 다음에 넣어 주세요';S.items=S.items.filter(q=>q!=o);S.bag[o.k]=(S.bag[o.k]||0)+1;paint();return done()},
    // 게임마다 하루 첫 판을 끝내면 동전을 준다. 받은 만큼 돌려준다
    gift(game){const d=new Date(now()),day=[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');if(S.day!=day){S.day=day;S.done=[]}if(S.done.includes(game))return 0;S.done.push(game);S.coins+=GIFT;done();return GIFT}};
  return P}

// 홈 화면에 보여줄 한 줄 소식
export function news(store,clock=Date.now){if(!saved(store))return{text:'나만의 농장이 생겼어요!',go:'구경하기',ripe:0};
  const p=createPlan(store,clock),f=p.items.filter(o=>o.k=='field'),ripe=f.filter(o=>p.stage(o)==3),grow=f.filter(o=>o.c&&p.left(o)>0).sort((a,b)=>p.left(a)-p.left(b))[0];
  if(ripe.length)return{text:`농장에서 ${josa(CROPS[ripe[0].c].name,'이','가')} 다 자랐어요!`,go:'거두기',ripe:ripe.length};
  if(f.some(o=>!o.c))return{text:'비어 있는 밭이 있어요',go:'심으러 가기',ripe:0};
  return grow?{text:`${span(p.left(grow))} 뒤에 ${josa(CROPS[grow.c].name,'이','가')} 다 자라요`,go:'농장 가기',ripe:0}:{text:'오늘은 농장을 꾸며 볼까요?',go:'꾸미러 가기',ripe:0}}
