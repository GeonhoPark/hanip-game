// 난이도와 특수 규칙의 숫자를 모두 여기서 관리한다.
// BASE: 모든 게임의 기본값. TUNE: 특정 게임만 다르게 할 값. all은 모든 난이도에, easy/normal/hard는 그 난이도에만 덮어쓴다 (적은 것만 바뀐다)
//   power/event/bonus/prank: 종류별 기본값. 아이템 id로 적으면 그 아이템만 바뀐다. 예) kimbap:{hard:{oil:{last:3}}}
//   every: 나오는 간격(초), spread: 간격의 흔들림(±초), first: 첫 등장(초), last: 효과 지속(초), uses: 시간 대신 쓰는 횟수, life: 안 먹으면 사라지는 시간(초), cap: 횟수로 쓰는 아이템도 이 시간(초)이 지나면 끝난다, even: true면 뒤처진 사람도 똑같이 받는다
import {tr} from './lang.js';
const BASE={
  easy:{n:'Easy',d:tr('느긋하게 익히기 좋아요.'),sp:.82,power:{every:15,last:6},event:{every:45,last:7},bonus:{every:22},prank:{every:18,first:14,last:5}},
  normal:{n:'Normal',d:tr('적당히 바쁜 주방이에요.'),sp:1,power:{every:20,last:5},event:{every:36,last:7},bonus:{every:29},prank:{every:18,first:14,last:5}},
  hard:{n:'Hard',d:tr('주문이 밀린 주방! 아주 빨라요.'),sp:1.25,power:{every:28,last:4},event:{every:28,last:7},bonus:{every:40},prank:{every:18,first:14,last:5}}};
const TUNE={
  // aim: 조준 시간, lock: 멈추는 시간, sweep: 베기 속도, from: 시작 단계, dual: 쌍칼 단계
  tofu:{
    all:{bean:{life:7},ice:{uses:1,cap:10,even:true,life:7},chili:{life:7,last:8},dark:{last:7.5}},
    easy:{d:tr('칼 하나로 천천히 시작해요.'),aim:1,lock:1,sweep:1,from:0,dual:99,bean:{every:22,spread:4,first:10.8}},
    normal:{d:tr('더 빨라지고, 24초부터 쌍칼 등장!'),aim:.86,lock:.9,sweep:1.15,from:1,dual:3,bean:{every:29,spread:5,first:14.4}},
    hard:{d:tr('처음부터 쌍칼로 십자 썰기까지!'),aim:.72,lock:.78,sweep:1.3,from:3,dual:0,bean:{every:40,spread:6,first:20.4}}},
  // 한 판이 짧은 게임은 조금 일찍 나온다
  egg:{all:{butter:{first:7},stomp:{first:18,last:5.4}}},
  kimbap:{all:{rain:{last:5}}},
  // slide: 처음 빠르기(from)와 한 장마다 빨라지는 정도(grow)
  pancake:{all:{syrup:{first:7,uses:3},choco:{every:15,first:4},berry:{every:18,first:11},wind:{first:16,every:26,last:6}},
    easy:{slide:{from:2.46,grow:.09}},normal:{slide:{from:2.7,grow:.075}},hard:{slide:{from:3.1,grow:.09}}},
  tteok:{all:{cheese:{last:5}}},
  // late: 이 칸부터(from) 발판이 한 칸마다 더 작아지고(thin) 더 빨라진다(fast)
  shrimp:{all:{coat:{uses:1},gold:{every:22,first:11},late:{from:90,thin:.0015,fast:.006}},easy:{late:{from:60,thin:.002,fast:.01}}},
  // foes: 처음 만두 수(from), 가장 많을 때(most), 하나씩 느는 간격 초(every), chase: 나를 노리는 정도, rush: 돌진하는 정도, push: 미는 힘, wind: 돌진하기 전에 움츠리는 시간(초) (모두 혼자 할 때만 쓴다)
  mandu:{all:{king:{first:6,life:8},chili:{first:13,every:19,spread:3,last:6,life:8},sticks:{first:18,every:30},oil:{life:8}},
    easy:{d:tr('만두가 한둘만 나와요. 밀치기를 익히기 좋아요.'),foes:{from:1,most:2,every:40},chase:.45,rush:.8,push:.6,wind:.55},normal:{d:tr('만두가 셋까지 늘어나요.'),foes:{from:1,most:3,every:30},chase:.55,rush:1.3,push:.72,wind:.45},hard:{d:tr('젓가락도 만두도 정신없이 빨라요!'),foes:{from:1,most:4,every:18},chase:.6,rush:1.4,push:.74,wind:.42}},
  fridge:{all:{foil:{first:7,last:5},berry:{every:9,first:3},rage:{first:20,every:32}},
    easy:{d:tr('셰프가 느긋하게 뒤돌아봐요.'),trick:0},normal:{d:tr('가끔 속임수도 써요. 조심!'),trick:.24},hard:{d:tr('셰프가 눈치 백단이에요!'),trick:.24}},
  // flee: 두부가 칼을 피해 달아나는 빠르기, react: 알아차리는 데 걸리는 시간의 배수 (혼자 할 때만 쓴다)
  chef:{all:{bean:{first:7,life:7,last:5},rush:{first:18,every:30},glue:{life:7}},
    easy:{d:tr('두부들이 느긋해요. 시원하게 썰어요.'),flee:2.54,react:1.22},normal:{d:tr('두부들이 눈치가 빨라져요.'),flee:3.1,react:1},hard:{d:tr('두부들이 정말 빠르고 날쌔요!'),flee:3,react:.95}},
  // kinds: 나오는 친구 수, window: 콤보가 이어지는 시간(초), pts: 하나에 받는 점수
  pang:{all:{fire:{first:20,every:60,last:8}},
    easy:{d:tr('친구가 다섯만 나와서 맞추기 쉬워요.'),kinds:5,window:3.4,pts:10},normal:{d:tr('친구가 여섯! 콤보를 조금 더 서둘러요.'),kinds:6,window:2.8,pts:14},hard:{d:tr('친구가 일곱! 한눈에 찾아야 해요.'),kinds:7,window:2.4,pts:20}},
  // kinds: 나오는 친구 수, start: 처음 줄 수, row: 새 줄이 내려오는 간격(초), quick: 줄마다 간격이 줄어드는 비율, guide: 겨누는 점선의 길이, pts: 하나에 받는 점수
  tok:{all:{fever:{first:25,every:45,last:9}},
    easy:{d:tr('친구가 넷만 나오고 점선이 끝까지 보여요.'),kinds:4,start:4,row:14,quick:.955,guide:99,pts:10},normal:{d:tr('친구가 다섯! 줄이 더 자주 내려와요.'),kinds:5,start:5,row:11.5,quick:.95,guide:99,pts:14},hard:{d:tr('친구가 여섯! 점선이 짧아서 눈대중이 필요해요.'),kinds:6,start:5,row:10,quick:.945,guide:5.5,pts:20}},
  // spin: 음식이 돌려진 채 나오는 비율, more: 도시락 하나를 채우면 늘어나는 시간(초), pts: 한 칸에 받는 점수
  bento:{all:{rush:{first:30,every:50,last:14}},easy:{spin:.25,more:17,pts:10},normal:{spin:.6,more:14.5,pts:14},hard:{spin:1,more:12,pts:18}},
  // kinds: 나오는 초밥 종류, belt: 벨트의 빠르기, wait: 손님이 기다리는 시간(초), gap: 다음 손님이 오기까지(초), two: 두 접시를 시키는 비율, pts: 한 접시 점수
  sushi:{all:{tea:{first:16,every:26,spread:4,life:0},full:{first:30,every:48,last:10}},easy:{kinds:4,belt:1.35,wait:21,gap:3,two:0,pts:60},normal:{kinds:6,belt:1.9,wait:12,gap:2,two:.35,pts:80},hard:{kinds:8,belt:2.5,wait:7,gap:1.2,two:.6,pts:100}},
  // hp: 적의 맷집, shot: 적 총알의 빠르기, rate: 적이 쏘는 간격의 배수, gap: 적 무리 사이의 시간(초)
  bung:{all:{rain:{first:26,every:45,last:9}},easy:{hp:1,shot:3.6,rate:1.15,gap:4},normal:{hp:1.35,shot:4.9,rate:.85,gap:3.2},hard:{hp:1.8,shot:6.4,rate:.6,gap:2.5}},
  // most: 손에 나오는 가장 큰 음식(0부터), pts: 점수의 배수
  fruit:{all:{sweet:{first:30,every:50,last:10}},easy:{most:2,pts:1},normal:{most:3,pts:1.2},hard:{most:4,pts:1.4}},
  // top: 내 빠르기, foe: 상대의 빠르기(나를 1로), laps: 바퀴 수, use: 상대가 아이템을 쓰기까지 기다리는 시간(초)
  kart:{easy:{d:tr('느긋하게 달려요. 상대도 조금 천천히 가요.'),top:33,foe:.92,laps:2,use:3},normal:{d:tr('더 빨라지고, 길도 길고 구불구불해져요.'),top:36,foe:.965,laps:2,use:2},hard:{d:tr('아주 빨라요! 가장 길고 복잡한 길을 세 바퀴 달려요.'),top:39,foe:.99,laps:3,use:1.2}}};
export const MODES=BASE;
// 난이도를 고르지 않는 게임. 쉽게 시작해서 하는 만큼 저절로 Hard까지 어려워진다. 순위와 최고 기록도 하나다
// 함께 하기에서는 모두 같은 규칙이어야 하므로 늘 Normal로 한다
export const SINGLE=['tofu','kimbap','pancake','shrimp','fridge','tok','bento','sushi','fruit','bung'];
export const single=id=>SINGLE.includes(id),modesOf=id=>single(id)?['one']:Object.keys(BASE),modeName=k=>BASE[k]?.n||'';
// 세 난이도를 잇는 것으로 모자라 따로 정하는 값
const ONE={tofu:{from:0,dual:4},pancake:{slide:{from:2.46,grow:.12}},shrimp:{late:{from:60,thin:.002,fast:.008}}};
const over=(a,b)=>{const r={...a};for(const k in b||{})r[k]=b[k]&&typeof b[k]=='object'?{...a[k],...b[k]}:b[k];return r};
export const rules=id=>Object.fromEntries(Object.entries(BASE).map(([k,b])=>[k,{k,...over(over(b,TUNE[id]?.all),TUNE[id]?.[k])}]));
// 혼자 할 때의 난이도 목록
export const soloRules=id=>single(id)?{one:climb(id,0)}:rules(id);
// p: 얼마나 왔는지(0 Easy, .5 Normal, 1 Hard). 숫자는 그 사이를 부드럽게 잇고, 아이템이 나오는 때는 Normal을 따른다
export function climb(id,p){const{easy:a,normal:b,hard:c}=rules(id),r={...b},t=Math.max(0,Math.min(1,p))*2;for(const k in b)if(typeof b[k]=='number')r[k]=t<1?a[k]+(b[k]-a[k])*t:b[k]+(c[k]-b[k])*(t-1);
  if(r.kinds)r.kinds=Math.floor(r.kinds+1e-6);if(r.guide)r.guide=t<1?b.guide:15+(c.guide-15)*(t-1);return{...r,...ONE[id],k:'one',n:'',d:tr('쉽게 시작해서 할수록 점점 어려워져요.')}}
// 아이템 하나의 숫자: 종류 기본값에 아이템별 값을 덮어쓴다
export const numbers=(D,item)=>{const r={life:0,last:0,uses:0,cap:0,...D[item.kind],...D[item.id]};return{spread:r.every*.15,first:r.every*.6,...r}};
// 결과 화면의 칭호. 게임마다 적어 둔 점수 기준에 난이도별 배수(easy, normal, hard)를 곱한다. 어느 난이도든 비슷한 실력이면 비슷한 칭호를 받는다
const GRADE={tofu:[1,1,.6],kimbap:[2,1.3,.8],pancake:[1.3,1,.7],shrimp:[3,2.4,1.6],mandu:[4,1.6,.9],fridge:[2.6,2,1.2],chef:[1.2,.65,.55],pang:[1,1,.85],tok:[1,.85,.7],bento:[1,1,1],sushi:[1,1,1],fruit:[1,1,1],bung:[1,1,1],kart:[1,1,1]},GRADE1={kimbap:1.3,shrimp:2.4,fridge:2,tok:.85};
export const titleOf=(id,k,ranks,s)=>{const q=(k=='one'?GRADE1[id]:GRADE[id]?.[Object.keys(BASE).indexOf(k)])??1;return ranks.filter(r=>s>=Math.round(r[0]*q/10)*10).pop()[1]};
// 순위에 올릴 수 있는 가장 큰 점수. firestore.rules의 top과 같아야 한다 (tests/rank-rules.mjs가 확인)
export const TOP={tofu:100000,egg:40000,kimbap:100000,pancake:30000,tteok:40000,shrimp:30000,mandu:40000,fridge:60000,chef:60000,pang:200000,tok:200000,bento:200000,sushi:200000,fruit:200000,bung:200000,kart:20000,kartspeed:20000,kartice:20000,kartspeedice:20000,kartkitchen:20000,kartspeedkitchen:20000,kartvolcano:20000,kartspeedvolcano:20000,kartcloud:20000,kartspeedcloud:20000,kartgalaxy:20000,kartspeedgalaxy:20000,kartsea:20000,kartspeedsea:20000};
// 규칙이 크게 바뀌면 시즌을 올려 순위와 최고 기록을 새로 시작한다. 예전 기록은 지우지 않는다. firestore.rules에도 시즌을 추가해야 한다
const SEASON='s2';
export const board=(id,k)=>`${id}-${k}-${SEASON}`,bestKey=(id,k)=>`${id}-best-${k}-${SEASON}`;
// 지금까지의 모든 시즌. 탈퇴할 때 순위를 빠짐없이 지우는 데 쓴다. 시즌을 올리면 여기에도 더한다
const SEASONS=['','-s2'];
export const allBoards=ids=>ids.flatMap(id=>[...Object.keys(BASE),'one'].flatMap(k=>SEASONS.map(s=>`${id}-${k}${s}`)));
// 난이도가 셋이던 때의 최고 기록에서 가장 높은 것 하나만 남긴다. 옛 이름은 계정에서 받은 기록에도 있을 수 있다
export const oldKeys=id=>Object.keys(BASE).map(k=>bestKey(id,k));
export function fold(store){for(const id of SINGLE){const l=oldKeys(id),old=Math.max(...l.map(k=>+store.get(k)||0));if(!old)continue;const k=bestKey(id,'one');if(old>(+store.get(k)||0))store.set(k,String(old));for(const x of l)if(store.get(x))store.set(x,'')}}
