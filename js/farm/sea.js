// 항구의 규칙: 고깃배, 무역선, 낚시, 도감, 부두 키우기, 친구 밭에 물 주기(코드 이름은 예전의 손 흔들기 wave 그대로). 화면과 상관없이 돌아간다(tests/sea.mjs).
// 값과 시간, 물고기는 모두 여기 있다. 저장은 한입타운 글 안의 sea 칸에 함께 들어간다(plan.js).
import {tr} from '../lang.js';
const MIN=60e3,SEOUL=9*36e5,int=(v,a,b,d=a)=>Number.isInteger(v)&&v>=a&&v<=b?v:d;
// OPEN: 항구 여는 값, DOCKS: 배를 1, 2, 3척으로 늘리는 값, CASTS: 하루 낚시 횟수, WAVE: 손 흔들면 둘 다 받는 동전, HOLD: 창고에 쌓이는 작물 수
export const OPEN=1500,DOCKS=[0,3000,7000],CASTS=5,WAVE=10,HOLD=99;
// 저장에는 차례 번호가 남으므로 순서를 바꾸지 않고 뒤에만 더한다. 화면에는 ORDER 차례(짧은 것부터)로 나온다. w: 어느 바다의 물고기가 나오는지(FISH의 w)
export const TRIPS=[{name:tr('가까운 바다'),min:30,bait:10,n:4,w:1},{name:tr('먼바다'),min:180,bait:25,n:7,w:2},{name:tr('깊은 바다'),min:480,bait:45,n:9,w:3},{name:tr('갯바위 앞'),min:10,bait:8,n:2,w:1},{name:tr('섬 둘레'),min:60,bait:15,n:7,w:1},{name:tr('산호 바다'),min:300,bait:35,n:9,w:2},{name:tr('별빛 바다'),min:720,bait:60,n:12,w:3}],ORDER=[3,0,4,1,5,2,6];
// pay: 한 마리 값, night: 밤에만 잡힘, w: 나올 정도 [낚시, 가까운 바다, 먼바다, 깊은 바다]
export const FISH={
  anchovy:{name:tr('멸치'),pay:4,w:[6,8,3,0]},flounder:{name:tr('가자미'),pay:8,w:[6,6,5,1]},mackerel:{name:tr('고등어'),pay:10,w:[5,5,6,3]},crab:{name:tr('꽃게'),pay:12,w:[5,3,5,4]},
  salmon:{name:tr('연어'),pay:16,w:[2,1,4,6]},octopus:{name:tr('문어'),pay:18,w:[2,0,3,6]},puffer:{name:tr('복어'),pay:22,w:[2,0,2,5]},tuna:{name:tr('참치'),pay:35,w:[0,0,1,5]},
  jelly:{name:tr('해파리'),pay:10,night:1,w:[4,3,2,1]},squid:{name:tr('오징어'),pay:15,night:1,w:[3,2,4,4]},cutlass:{name:tr('갈치'),pay:22,night:1,w:[2,0,2,5]},
  gold:{name:tr('황금 붕어빵'),pay:150,rare:1,w:[.6,.1,.3,.6]}};
export const dayOf=t=>Math.floor((t+SEOUL)/864e5);
const dark=t=>{const h=(t+SEOUL)/36e5%24;return h>=20||h<5};
// 같은 씨앗이면 늘 같은 값. 배를 받기 전에 새로고침해도 잡은 물고기가 바뀌지 않는다
const luck=n=>{let a=Math.imul((n^n>>>15)>>>0,0x2c1b3c6d);a=Math.imul(a^a>>>12,0x297a2d39);return((a^a>>>15)>>>0)/4294967296};
export function fishAt(seed,way,night){const l=Object.entries(FISH).filter(([,f])=>f.w[way]&&(night||!f.night));let r=luck(seed)*l.reduce((s,[,f])=>s+f.w[way],0);for(const[k,f]of l)if((r-=f.w[way])<0)return k;return l[0][0]}
// 오늘 무역선이 사고 싶어 하는 작물 두 가지. 모두에게 같다
const WANT={bean:[3,6],wheat:[2,4],carrot:[1,3]};
export function orderOf(day,crops){const l=Object.keys(WANT),skip=Math.floor(luck(day*3+1)*l.length),need={};let pay=20;for(const[i,k]of l.entries()){if(i==skip)continue;const[a,b]=WANT[k];need[k]=a+Math.floor(luck(day*3+i*77+2)*(b-a+1));pay+=need[k]*crops[k].pay*1.2}return{need,pay:Math.round(pay/5)*5}}
// 친구 번호를 짧은 표시로 바꾼다. 저장하는 글이 길어지지 않게 한다
export const tagOf=id=>{let h=5381;for(const c of String(id))h=Math.imul(h,33)^c.charCodeAt(0);return(h>>>0).toString(36)};

// 저장된 것이 망가졌어도 읽을 수 있는 만큼 살린다
export function readSea(raw,now,crops){const d=raw&&typeof raw=='object'?raw:{},s={on:d.on?1:0,dock:int(d.dock,1,DOCKS.length),boats:[],crops:{},day:int(d.day,0,1e6),ok:d.ok?1:0,casts:int(d.casts,0,CASTS),dex:{},hi:{}};
  for(let i=0;i<s.dock;i++){const b=Array.isArray(d.boats)&&d.boats[i];s.boats.push(Array.isArray(b)&&Number.isInteger(b[0])&&TRIPS[b[0]]&&Number.isFinite(b[1])?[b[0],Math.min(b[1],now)]:0)}
  for(const k in crops)if(int(d.crops?.[k],0,HOLD))s.crops[k]=d.crops[k];for(const k in FISH)if(int(d.dex?.[k],0,1e6))s.dex[k]=d.dex[k];
  if(d.hi&&typeof d.hi=='object')for(const[k,v]of Object.entries(d.hi).slice(0,99))if(/^[0-9a-z]{1,8}$/.test(k)&&Array.isArray(v)&&Math.max(int(v[0],0,1e6),int(v[1],0,1e6))>dayOf(now)-30)s.hi[k]=[int(v[0],0,1e6),int(v[1],0,1e6)];return s}

// get: 지금의 sea 칸, poor/spend/earn: 동전, done: 저장
export function createSea({count=()=>{},catches=()=>{},get,now,poor,spend,earn,done,crops}){
  const need=n=>tr`동전이 ${n.toLocaleString()}개 필요해요. 작물을 거두거나 게임을 하면 모여요`;
  const today=()=>{const s=get(),d=dayOf(now());if(s.day!=d){s.day=d;s.ok=0;s.casts=0}return s},tally=k=>{const s=get(),fresh=!s.dex[k];s.dex[k]=(s.dex[k]||0)+1;count('f-'+k);return fresh};
  const A={get on(){return!!get().on},get dock(){return get().dock},get crops(){return get().crops},get dex(){return get().dex},get casts(){return CASTS-today().casts},
    open(){if(get().on)return tr('이미 열었어요');if(poor(OPEN))return need(OPEN);spend(OPEN);get().on=1;return done()},
    get next(){return DOCKS[get().dock]??null},
    widen(){const n=A.next;if(!A.on)return tr('항구를 먼저 열어 주세요');if(n==null)return tr('부두를 끝까지 키웠어요');if(poor(n))return need(n);spend(n);get().dock++;get().boats.push(0);return done()},
    // 배: home 쉬는 중, out 나가 있음, back 돌아옴
    boat(i){const b=get().boats[i];if(!b)return{st:'home',left:0};const left=Math.max(0,b[1]+TRIPS[b[0]].min*MIN-now());return{st:left?'out':'back',left,way:b[0]}},
    get boats(){return get().boats.map((b,i)=>A.boat(i))},
    send(i,way){const s=get(),t=TRIPS[way];if(!s.on||s.boats[i]!==0||!t)return tr('지금은 보낼 수 없어요');if(poor(t.bait))return need(t.bait);spend(t.bait);s.boats[i]=[way,now()];return done()},
    // 돌아온 배에서 물고기를 내린다. {fish:{이름:몇 마리}, coins, fresh:[처음 잡은 것]}. 아직이면 null
    unload(i){const s=get(),b=s.boats[i];if(!b||A.boat(i).left)return null;const t=TRIPS[b[0]],night=[0,.5,1].some(k=>dark(b[1]+t.min*MIN*k)),out={fish:{},coins:0,fresh:[]};
      for(let n=0;n<t.n;n++){const k=fishAt(Math.floor(b[1]/1000)*31+i*7+n*1013,t.w,night);out.fish[k]=(out.fish[k]||0)+1;out.coins+=FISH[k].pay;if(tally(k))out.fresh.push(k)}s.boats[i]=0;for(const k in out.fish)catches(k,out.fish[k]);earn(out.coins);done();return out},
    // 무역선. 밭에서 거둔 작물은 항구를 열거나 목장을 지은 뒤부터 창고에도 하나씩 쌓인다
    store(c){const s=get();s.crops[c]=Math.min(HOLD,(s.crops[c]||0)+1)},
    get order(){const s=today(),o=orderOf(s.day,crops);return{...o,done:!!s.ok,ready:Object.keys(o.need).every(k=>(s.crops[k]||0)>=o.need[k])}},
    // 보내고 받은 동전. 못 보내면 0
    trade(){const s=today(),o=A.order;if(!s.on||o.done||!o.ready)return 0;for(const k in o.need)if(!(s.crops[k]-=o.need[k]))delete s.crops[k];s.ok=1;earn(o.pay);count('trade');done();return o.pay},
    // 낚시. 던질 때 한 번을 쓰고, 제때 당기면 reel로 물고기를 받는다
    cast(){const s=today();if(!s.on)return tr('항구를 먼저 열어 주세요');if(s.casts>=CASTS)return tr('오늘은 다 했어요. 내일 또 낚시해요');s.casts++;return done()},
    reel(){const s=today(),k=fishAt(Math.floor(now()/1000)*13+s.casts,0,dark(now())),fresh=tally(k);count('fish');catches(k,1);earn(FISH[k].pay);done();return{k,pay:FISH[k].pay,fresh}},
    // 친구 한입타운에서 손 흔들기. 친구마다 하루 한 번
    waved:id=>get().hi[tagOf(id)]?.[0]==dayOf(now()),
    wave(id){if(A.waved(id))return 0;const h=get().hi,k=tagOf(id);h[k]=[dayOf(now()),h[k]?.[1]||0];earn(WAVE);count('wave');done();return WAVE},
    // 친구가 흔들어 준 손. l: [[친구 번호, 마지막으로 흔든 날]]. 일주일 안의 것만 한 번씩 받는다. 새로 받은 친구 번호를 돌려준다
    thanks(l){const h=get().hi,t=dayOf(now()),got=[];for(const[id,day]of l){const k=tagOf(id);if(!Number.isInteger(day)||day<t-7||day>t+1||day<=(h[k]?.[1]||0))continue;h[k]=[h[k]?.[0]||0,day];got.push(id)}if(got.length){earn(WAVE*got.length);done()}return got}};
  return A}

// ---- 바다 쪽 칸. 가장 큰 땅(0부터 21까지)보다 위쪽이라서 땅을 끝까지 넓혀도 겹치지 않는다
// y -7부터 -2까지는 모래사장, -14부터 -8까지는 물. 부두, 배, 가게, 등대, 무역선 자리에는 놓을 수 없다
// SHIFT: 모래사장을 두 배로 넓히면서(2027-01-01) 바다가 물러난 칸 수. 저장에는 물 위의 물건을 물러나기 전의 칸으로 적는다. 그래서 예전 저장도 그대로 열린다
export const SHIFT=3,NORTH=14,SAND=[-7,-2],WATER=[-14,-8];
const FULL=[[13,-7,14,-2],[11,-14,19,-8],[10,-7,12,-5],[19,-9,21,-5]];
// lo, hi: 바닷가의 왼쪽 끝과 오른쪽 끝(그 칸은 빼고). 땅이 22칸보다 길어지면 함께 길어진다
export const zone=(x,y,lo=0,hi=22)=>x<lo||x>=hi||FULL.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d)?'':y>=SAND[0]&&y<=SAND[1]?'sand':y>=WATER[0]&&y<=WATER[1]?'water':'';
