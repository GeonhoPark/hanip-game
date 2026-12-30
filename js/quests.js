// 퀘스트의 규칙: 일일, 주간, 월간. 화면은 questbook.js. 진행은 한입타운 글 안의 q 칸에 저장해서(plan.js) 보상 동전과 늘 함께 저장되고, 로그인하면 다른 휴대폰에서도 이어진다.
// 하루는 서울 0시, 한 주는 월요일, 한 달은 1일에 바뀐다. 다 하고 못 받은 동전은 바뀔 때 저절로 들어온다.
//  q: {d,w,m: 날, 주, 달 번호, D,W,M: 그동안 센 것, got: 받은 퀘스트, st: 이번 달 도장, due: 못 받고 지나간 달 선물}
//     ns: 새내기 퀘스트를 시작한 날, N: 그동안 센 것, iv: 초대해서 세 판을 마친 친구 수, iw: 내가 초대받아 세 판을 마쳤는지(1)
//  세는 것: 게임 이름(판 수), multi, best(최고 기록), n-<게임>(Easy가 아닌 데서 최고 기록), reap, plant, deco, fish, wave, trade, f-<물고기>, full(일일을 모두 한 날)
import {tr} from './lang.js';
import {all} from './games.js';
import {dayOf} from './farm/sea.js';
export const GOAL=30,PRIZE=2000;// 달 선물에 드는 도장, 그달 스킨이 없거나 이미 있을 때 대신 받는 동전
export const POOL=[['tofu','kimbap','shrimp','kart'],['pancake','mandu','fridge','chef'],['pang','tok','bento','sushi','fruit','bung']];
export const NAMES={d:tr('일일'),w:tr('주간'),m:tr('월간'),x:tr('한정')};
// 한정 퀘스트: 한 번만 할 수 있다. 새내기는 하루에 하나씩 열리고 LAST일 안에 끝낸다. 하루쯤 빠져도 따라잡을 수 있다
export const LAST=14,DAY1=100,WELCOME=1000;
// 초대한 친구 수와 보상. 숫자는 동전, 스킨 이름(_가 있는 글)은 그 스킨, 나머지 글은 아직 만들지 않은 선물이다. 선물이 생길 때까지 다 한 기록(iv, N)만 남는다
export const INVITE=[[1,1000],[3,'tofu_gold'],[5,3000],[10,tr('히든 카트 색')]];
const IDS=all.map(g=>g.id),OPEN=all.filter(g=>!g.off).map(g=>g.id),title=id=>all.find(g=>g.id==id).title,BIG={d:'D',w:'W',m:'M'};
export const weekOf=day=>Math.floor((day+3)/7);
export const monthOf=day=>{const t=new Date(day*864e5);return t.getUTCFullYear()*12+t.getUTCMonth()};
const num=(v,max)=>Number.isInteger(v)&&v>0?Math.min(v,max):0,counts=o=>{const r={};if(o&&typeof o=='object')for(const[k,v]of Object.entries(o).slice(0,80))if(/^[a-z]{1,10}(-[a-z]{2,10})?$/.test(k)&&num(v,9999))r[k]=num(v,9999);return r};
export function readQuests(raw,now){const d=raw&&typeof raw=='object'?raw:{},day=dayOf(now);return{d:num(d.d,1e6)||day,w:num(d.w,1e6)||weekOf(day),m:num(d.m,1e6)||monthOf(day),D:counts(d.D),W:counts(d.W),M:counts(d.M),got:Array.isArray(d.got)?[...new Set(d.got.filter(x=>/^([dwm]([1-6]|s)|n[1-7]|i(\d\d?|w))$/.test(x)))]:[],st:num(d.st,999),due:num(d.due,1e6),ns:num(d.ns,1e6)||day,N:counts(d.N),iv:num(d.iv,999),iw:num(d.iw,1)}}

// 그 기간의 퀘스트. n: 한 것, goal: 할 것, go: 하러 갈 곳. 항구를 열지 않은 사람에게는 한입타운에서 할 수 있는 것을 준다
export function listOf(k,q,sea){const c=q[BIG[k]],n=x=>c[x]||0,many=(ids,min=1,pre='')=>ids.filter(g=>n(pre+g)>=min).length,sum=ids=>ids.reduce((s,g)=>s+n(g),0),mk=(id,text,done,goal,coin,go)=>({id:k+id,text,n:Math.min(done,goal),goal,coin,go,ok:done>=goal,got:q.got.includes(k+id)});
  if(k=='d'){const[a,b,e]=POOL.map(l=>l[q.d%l.length]);return[
    mk(1,tr`${title(a)} 1판 하기`,n(a),1,30,a),mk(2,tr`${title(b)} 1판 하기`,n(b),1,30,b),mk(3,tr('퍼즐이나 맞추기 게임 1판 하기'),sum(POOL[2]),1,30,e),
    mk(4,tr('작물 5번 거두기'),n('reap'),5,40,'farm'),sea?mk(5,tr('낚시 3번 하거나 친구에게 손 흔들기'),n('wave')?3:n('fish'),3,40,'farm'):mk(5,tr('작물 5번 심기'),n('plant'),5,40,'farm')]}
  if(k=='w')return[
    mk(1,tr('서로 다른 게임 6가지 해보기'),many(OPEN),6,200,'games'),mk(2,tr('게임 20판 하기'),sum(IDS),20,200,'games'),mk(3,tr('내 최고 기록 1번 깨기'),n('best'),1,200,'games'),
    mk(4,tr('함께 하기 3판'),n('multi'),3,250,'multi'),mk(5,tr('작물 40번 거두기'),n('reap'),40,200,'farm'),sea?mk(6,tr('무역선 3번 보내기'),n('trade'),3,250,'farm'):mk(6,tr('한입타운 물건 5개 사서 놓기'),n('deco'),5,250,'farm')];
  return[mk(1,tr('모든 게임을 3판씩 하기'),many(OPEN,3),OPEN.length,1000,'games'),mk(2,tr('일일 퀘스트를 15일 모두 하기'),n('full'),15,1500,''),mk(3,tr('게임 3가지에서 최고 기록 깨기 (Easy 빼고)'),many(IDS,1,'n-'),3,1000,'games'),
    sea?mk(4,tr('물고기 8종류 잡기'),Object.keys(c).filter(x=>x.startsWith('f-')).length,8,1000,'farm'):mk(4,tr('작물 150번 거두기'),n('reap'),150,1000,'farm'),mk(5,tr('함께 하기 10판'),n('multi'),10,1000,'multi')]}
// 다 하면 받는 덤. 주간은 여섯 가운데 다섯만 해도 된다
export function bonusOf(k,q,sea){if(k=='m')return{id:'ms',text:tr`퀘스트 도장 ${GOAL}개 모으기`,n:Math.min(q.st,GOAL),goal:GOAL,ok:q.st>=GOAL,got:q.got.includes('ms')};
  const l=listOf(k,q,sea),goal=5,n=Math.min(goal,l.filter(x=>x.ok||x.got).length);return{id:k+'s',text:k=='d'?tr('일일 5개 모두 하기'):tr('주간 5개 이상 하기'),n,goal,coin:k=='d'?100:500,stamp:k=='d'?1:3,ok:n>=goal,got:q.got.includes(k+'s')}}

// 한정 퀘스트. day: 며칠째에 열리는지, lock: 아직 안 열림, gift: 아직 준비 중인 선물(받기 단추가 없다)
export function limitedOf(q){const n=x=>q.N[x]||0,many=IDS.filter(g=>n(g)).length,sum=IDS.reduce((s,g)=>s+n(g),0),at=q.d-q.ns+1,mk=(i,text,done,goal,go)=>({id:'n'+i,day:i,lock:at<i,text,n:Math.min(done,goal),goal,coin:DAY1,go,ok:at>=i&&done>=goal,got:q.got.includes('n'+i)});
  const list=[mk(1,tr('게임 1판 하기'),sum,1,'games'),mk(2,tr('작물 3번 심기'),n('plant'),3,'farm'),mk(3,tr('내 캐릭터에게 스킨 입히기'),n('wear'),1,'skins'),mk(4,tr('서로 다른 게임 3가지 하기'),many,3,'games'),mk(5,tr('한입 레이스 1판 하기'),n('kart'),1,'kart'),mk(6,tr('작물 5번 거두기'),n('reap'),5,'farm'),mk(7,tr('함께 하기 1판 하기'),n('multi'),1,'multi')],done=list.filter(x=>x.ok).length;
  // 기간이 끝나도 다 한 것은 받을 수 있다. 다 못 하고 끝났고 받을 것도 없으면 보이지 않는다
  const over=at>LAST;return{list,done,left:Math.max(0,LAST-at+1),over,hide:over&&done<list.length&&!list.some(x=>x.ok&&!x.got),
    invite:INVITE.map(([goal,p])=>({id:'i'+goal,goal,text:tr`친구 ${goal}명 초대하기`,n:Math.min(q.iv,goal),coin:+p||0,skin:/_/.test(p)?p:'',gift:+p||/_/.test(p)?'':p,ok:q.iv>=goal,got:q.got.includes('i'+goal)})),
    welcome:{id:'iw',coin:WELCOME,ok:!!q.iw,got:q.got.includes('iw')}}}

// rolled: 날이 바뀌어 저절로 새로 시작했다. 사용자가 한 일이 아니라고 알리며 저장한다
export function createQuests({get,now,sea,earn,done,rolled=done}){
  const every=k=>k=='x'?(l=>[...l.list,...l.invite,l.welcome].filter(x=>x.coin||x.skin))(limitedOf(get())):[...listOf(k,get(),sea()),bonusOf(k,get(),sea())];
  // 날이 바뀌었으면 새로 시작한다. 다 하고 안 받은 것은 먼저 넣어 준다
  function roll(){const q=get(),day=dayOf(now()),to={d:day,w:weekOf(day),m:monthOf(day)};let turned=false;
    for(const k of['d','w','m'])if(q[k]!=to[k]){turned=true;for(const x of every(k))if(x.ok&&!x.got){if(x.id=='ms')q.due=q.m;else{earn(x.coin);q.st+=x.stamp||0}}
      q[BIG[k]]={};q.got=q.got.filter(x=>x[0]!=k);if(k=='m')q.st=0}
    Object.assign(q,to);return turned}
  const fresh=()=>{if(roll())rolled();return get()},open=()=>['d','w','m','x'].flatMap(k=>every(k)).filter(x=>x.ok&&!x.got);
  return{
    // 센다. 저장은 부른 쪽이 한다. 이번에 새로 끝난 퀘스트를 돌려준다
    count(...keys){roll();const q=get(),was=new Set(open().map(x=>x.id));for(const k of keys)for(const b of'DWM')q[b][k]=Math.min(9999,(q[b][k]||0)+1);
      if(q.d-q.ns<LAST)for(const k of keys)if(IDS.includes(k)||['plant','reap','multi','wear'].includes(k))q.N[k]=Math.min(99,(q.N[k]||0)+1);
      if(!q.D.full&&bonusOf('d',q,sea()).ok){q.D.full=1;q.M.full=(q.M.full||0)+1}return open().filter(x=>!was.has(x.id))},
    list(k){const q=fresh();return{list:listOf(k,q,sea()),bonus:bonusOf(k,q,sea())}},
    get limited(){return limitedOf(fresh())},
    // 서버에서 센 초대(invites.js). 친구가 나중에 탈퇴해도 줄지 않는다
    know({n=0,me=false}){const q=get(),iv=Math.max(q.iv,num(n,999)),iw=me?1:q.iw;if(iv==q.iv&&iw==q.iw)return;q.iv=iv;q.iw=iw;rolled()},
    get stamps(){return fresh().st},get month(){return fresh().m},get due(){return fresh().due},
    // 받을 수 있는 것의 수
    ready(k){fresh();return k?every(k).filter(x=>x.ok&&!x.got).length+(k=='m'&&get().due?1:0):open().length+(get().due?1:0)},
    // 받는다. {coin, stamp}, 히든 스킨은 {skin}, 달 선물은 {month: 몇 번째 달}. 받을 수 없으면 null
    claim(id){const q=fresh();if(id=='due'){if(!q.due)return null;const month=q.due;q.due=0;done();return{month}}const k=/^[ni]/.test(id)?'x':id[0],x=NAMES[k]&&every(k).find(x=>x.id==id);if(!x?.ok||x.got)return null;q.got.push(id);if(id=='ms'){done();return{month:q.m}}if(x.skin){done();return{skin:x.skin}}earn(x.coin);q.st+=x.stamp||0;done();return{coin:x.coin,stamp:x.stamp||0}}}}
