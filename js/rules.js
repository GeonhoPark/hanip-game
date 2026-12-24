// 난이도와 특수 규칙의 숫자를 모두 여기서 관리한다.
// BASE: 모든 게임의 기본값. TUNE: 특정 게임만 다르게 할 값 (적은 것만 덮어쓴다)
//   power/event/bonus: 종류별 기본값. 아이템 id로 적으면 그 아이템만 바뀐다. 예) kimbap:{hard:{oil:{last:3}}}
//   every: 나오는 간격(초), spread: 간격의 흔들림(±초), first: 첫 등장(초), last: 효과 지속(초), life: 안 먹으면 사라지는 시간(초)
const BASE={
  easy:{n:'Easy',d:'느긋하게 익히기 좋아요.',sp:.82,power:{every:15,last:6},event:{every:45,last:7},bonus:{every:22}},
  normal:{n:'Normal',d:'적당히 바쁜 주방이에요.',sp:1,power:{every:20,last:5},event:{every:36,last:7},bonus:{every:29}},
  hard:{n:'Hard',d:'주문이 밀린 주방! 아주 빨라요.',sp:1.25,power:{every:28,last:4},event:{every:28,last:7},bonus:{every:40}}};
const TUNE={
  // aim: 조준 시간, lock: 멈추는 시간, sweep: 베기 속도, from: 시작 단계, dual: 쌍칼 단계
  tofu:{
    easy:{d:'칼 하나로 천천히 시작해요.',aim:1,lock:1,sweep:1,from:0,dual:99,bean:{every:22,spread:4,first:10.8,life:8}},
    normal:{d:'더 빨라지고, 24초부터 쌍칼 등장!',aim:.86,lock:.9,sweep:1.15,from:1,dual:3,bean:{every:29,spread:5,first:14.4,life:8}},
    hard:{d:'처음부터 쌍칼로 십자 썰기까지!',aim:.72,lock:.78,sweep:1.3,from:3,dual:0,bean:{every:40,spread:6,first:20.4,life:8}}}};
export const MODES=BASE;
export const rules=id=>Object.fromEntries(Object.entries(BASE).map(([k,b])=>[k,{k,...b,...TUNE[id]?.[k]}]));
// 아이템 하나의 숫자: 종류 기본값에 아이템별 값을 덮어쓴다
export const numbers=(D,item)=>{const r={life:0,last:0,...D[item.kind],...D[item.id]};return{spread:r.every*.15,first:r.every*.6,...r}};
