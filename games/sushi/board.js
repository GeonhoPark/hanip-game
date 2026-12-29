// 한입 초밥의 가게 규칙. 화면은 모른다. 벨트 두 줄, 나무판 네 개, 손님 세 자리
import {tr} from '../../js/lang.js';
// 뒤로 갈수록 나중에 나온다. 앞의 넷은 색이 가장 뚜렷이 다르다
export const KINDS=[['salmon',tr('연어')],['egg',tr('계란')],['roll',tr('오이말이')],['roe',tr('연어알')],['tuna',tr('참치')],['shrimp',tr('새우')],['squid',tr('오징어')],['eel',tr('장어')]];
export const LANES=2,TRAYS=4,SEATS=3,SET=3,STEP=1.62;
// edge(): 벨트의 반 길이. D(): 난이도 숫자(kinds, belt, wait, gap, two)
export function createShop(rand,D,edge){
  const lanes=[...Array(LANES)].map(()=>[]),trays=[...Array(TRAYS)].map(()=>({k:-1,n:0})),seats=Array(SEATS).fill(null),since=KINDS.map(()=>0);let id=0,t=0,wait=0,tea=false,last=-1,hold=false;
  const kinds=()=>Math.max(3,Math.min(KINDS.length,D().kinds)),wants=()=>seats.flatMap(g=>g&&!g.gone?g.want.filter(w=>!w.done).map(w=>w.k):[]);
  // 손님이 시켰는데 아직 덜 모인 초밥을 더 자주 낸다. 여섯 접시 안에는 꼭 나온다
  function draw(){const need=wants().filter(k=>!trays.some(q=>q.k==k&&q.n>=SET));need.sort((a,b)=>since[b]-since[a]);let k;if(need.length&&since[need[0]]>=6)k=need[0];else if(need.length&&rand()<.6)k=need[Math.floor(rand()*need.length)];else k=Math.floor(rand()*kinds());for(let i=0;i<since.length;i++)since[i]++;since[k]=0;return k}
  // 한 줄은 왼쪽으로, 한 줄은 오른쪽으로 돈다. x는 가운데가 0
  const dir=l=>l?1:-1;
  function feed(l){const L=lanes[l],e=edge(),d=dir(l),end=L.at(-1);if(end&&(end.x+e*d)*d<STEP)return;const x=end?end.x-d*STEP:-d*e;L.push({id:id++,l,x:Math.abs(x)>e+STEP?-d*e:x,k:tea?(tea=false,'tea'):draw()})}
  function fillUp(){const e=edge();for(let l=0;l<LANES;l++){const d=dir(l);lanes[l].length=0;for(let x=e;x>=-e;x-=STEP)lanes[l].push({id:id++,l,x:x*d,k:draw()})}}
  // 새 손님. 남은 손님과 다른 것을 되도록 시킨다
  function come(i,want){const busy=wants(),n=want?want.length:rand()<D().two?2:1,l=want?[...want]:[];for(let j=0;l.length<n&&j<40;j++){const k=Math.floor(rand()*kinds());if(!l.includes(k)&&(!busy.includes(k)||j>14))l.push(k)}
    let who=0;do who=Math.floor(rand()*8);while(seats.some(g=>g?.who==who)||who==last);last=who;const max=D().wait*(l.length>1?1.45:1);return seats[i]={who,want:l.map(k=>({k,done:false})),left:max,max,age:0,gone:0,happy:false}}
  // 셋이 모인 나무판을 가장 급한 손님에게 낸다
  function serve(){const out=[];trays.forEach((q,i)=>{if(q.n<SET||q.fly>0)return;const g=seats.filter(g=>g&&!g.gone&&g.age>.4&&g.want.some(w=>w.k==q.k&&!w.done)).sort((a,b)=>a.left-b.left)[0];if(!g)return;g.want.find(w=>w.k==q.k&&!w.done).done=true;const all=g.want.every(w=>w.done);if(all){g.gone=1e-3;g.happy=true}else g.left=Math.min(g.max,g.left+g.max*.35);out.push({type:'serve',tray:i,k:q.k,seat:seats.indexOf(g),all,rest:g.left/g.max});q.k=-1;q.n=0});return out}
  return{lanes,trays,seats,serve,come,fillUp,wants,
    tea(){tea=true},calm(){for(const g of seats)if(g&&!g.gone)g.left=g.max},set hold(v){hold=v},
    // 벨트에서 집는다. 놓을 나무판의 번호, 놓을 데가 없으면 -1. 같은 초밥이 있는 판, 없으면 빈 판
    take(p){const L=lanes[p.l],i=L.indexOf(p);if(i<0)return -1;if(p.k=='tea'){p.off=true;return 9}let q=trays.findIndex(q=>q.k==p.k&&q.n<SET);if(q<0)q=trays.findIndex(q=>q.n==0);if(q<0)return -1;p.off=true;trays[q].k=p.k;trays[q].n++;return q},
    dump(i){const q=trays[i],n=q.n;q.k=-1;q.n=0;return n},
    step(dt){t+=dt;const out=[],e=edge();for(let l=0;l<LANES;l++){const d=dir(l),L=lanes[l];for(const p of L)p.x+=d*D().belt*dt*(l?.86:1);while(L.length&&L[0].x*d>e+STEP*.6)L.shift();feed(l)}
      for(let i=0;i<SEATS;i++){const g=seats[i];if(!g)continue;g.age+=dt;if(g.gone){g.gone+=dt;if(g.gone>1.1)seats[i]=null;continue}if(hold)continue;g.left-=dt;if(g.left<=0){g.left=0;g.gone=1e-3;out.push({type:'leave',seat:i})}}
      if(!hold&&(wait-=dt)<=0){const free=seats.map((g,i)=>g?-1:i).filter(i=>i>=0);if(free.length){come(free[Math.floor(rand()*free.length)]);wait=D().gap*(seats.filter(Boolean).length<2?.45:1)}}
      out.push(...serve());return out}}}
